package com.starquant.app

import android.net.Uri
import android.content.Intent
import android.app.PendingIntent
import android.content.BroadcastReceiver
import android.content.Context
import android.content.pm.PackageInstaller
import android.os.Build
import android.os.Bundle
import android.webkit.JavascriptInterface
import android.webkit.WebChromeClient
import android.webkit.WebView
import android.webkit.WebViewClient
import androidx.activity.ComponentActivity
import androidx.activity.result.contract.ActivityResultContracts
import com.google.mediapipe.tasks.genai.llminference.LlmInference
import org.json.JSONArray
import org.json.JSONObject
import java.io.File
import java.net.HttpURLConnection
import java.net.URL
import java.util.concurrent.Executors

class MainActivity : ComponentActivity() {
    private lateinit var web: WebView
    private val worker = Executors.newSingleThreadExecutor()
    @Volatile private var llm: LlmInference? = null
    private val modelFile by lazy { File(filesDir, MODEL_NAME) }
    private val tempFile by lazy { File(filesDir, "$MODEL_NAME.part") }
    private var pickerCallback: String? = null

    companion object {
        private const val MODEL_NAME = "starquant-qwen2.5-0.5b-q8.task"
        private const val MODEL_URL = "https://huggingface.co/litert-community/Qwen2.5-0.5B-Instruct/resolve/main/Qwen2.5-0.5B-Instruct_multi-prefill-seq_q8_ekv1280.task?download=true"
        private const val MIN_MODEL_BYTES = 400L * 1024L * 1024L
        private const val RELEASE_API = "https://api.github.com/repos/xxiaobao4-wq/StarQuant-Android/releases/latest"
        private const val INSTALL_ACTION = "com.starquant.app.INSTALL_STATUS"
    }

    private val modelPicker = registerForActivityResult(ActivityResultContracts.OpenDocument()) { uri: Uri? ->
        val cb = pickerCallback
        pickerCallback = null
        if (uri == null) {
            cb?.let { resolve(it, JSONObject().put("ok", false).put("error", "已取消模型导入")) }
            return@registerForActivityResult
        }
        worker.execute {
            try {
                val importTemp = File(filesDir, "model-import.part")
                contentResolver.openInputStream(uri).use { input ->
                    requireNotNull(input) { "无法读取所选文件" }.use { src ->
                        importTemp.outputStream().use { dst -> src.copyTo(dst) }
                    }
                }
                require(importTemp.length() >= MIN_MODEL_BYTES) { "模型文件太小。请选用兼容的 MediaPipe .task 模型（建议约 500MB 以上）。" }
                replaceAndLoadModel(importTemp)
                runOnUiThread { cb?.let { resolve(it, JSONObject().put("ok", true).put("installed", true)) } }
            } catch (e: Exception) {
                File(filesDir, "model-import.part").delete()
                runOnUiThread { cb?.let { resolve(it, JSONObject().put("ok", false).put("error", e.message ?: "模型导入失败")) } }
            }
        }
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        web = WebView(this)
        setContentView(web)
        web.settings.javaScriptEnabled = true
        web.settings.domStorageEnabled = true
        web.settings.allowFileAccess = true
        web.settings.allowContentAccess = false
        web.settings.javaScriptCanOpenWindowsAutomatically = false
        web.settings.setSupportZoom(false)
        web.webChromeClient = WebChromeClient()
        web.webViewClient = WebViewClient()
        web.addJavascriptInterface(LocalAiBridge(), "StarQuantAndroidBridge")
        web.loadUrl("file:///android_asset/index.html")
    }

    private fun notifyProgress(percent: Int, message: String) {
        val safeMessage = JSONObject.quote(message)
        runOnUiThread {
            if (::web.isInitialized) {
                web.evaluateJavascript("window.__sqDownloadProgress && window.__sqDownloadProgress($percent, $safeMessage);", null)
            }
        }
    }

    private fun latestRelease(): JSONObject {
        val connection = (URL(RELEASE_API).openConnection() as HttpURLConnection).apply {
            connectTimeout = 20000
            readTimeout = 30000
            setRequestProperty("Accept", "application/vnd.github+json")
            setRequestProperty("User-Agent", "StarQuant-Android")
        }
        try {
            require(connection.responseCode in 200..299) { "无法检查更新（HTTP ${connection.responseCode}）" }
            val body = connection.inputStream.bufferedReader().use { it.readText() }
            val release = JSONObject(body)
            val assets = release.optJSONArray("assets") ?: JSONArray()
            var apk: JSONObject? = null
            for (i in 0 until assets.length()) {
                val item = assets.optJSONObject(i) ?: continue
                if (item.optString("name").endsWith(".apk", true)) { apk = item; break }
            }
            requireNotNull(apk) { "最新版本暂时没有可下载的 APK" }
            return JSONObject()
                .put("version", release.optString("tag_name"))
                .put("url", apk!!.optString("browser_download_url"))
                .put("notes", release.optString("body").take(1200))
        } finally { connection.disconnect() }
    }

    private fun checkUpdate(callbackId: String) {
        worker.execute {
            try {
                val latest = latestRelease()
                val current = packageManager.getPackageInfo(packageName, 0).versionName ?: ""
                val remote = latest.optString("version").removePrefix("v")
                val available = remote != current
                runOnUiThread {
                    resolve(callbackId, JSONObject().put("ok", true).put("available", available)
                        .put("currentVersion", current).put("latestVersion", remote)
                        .put("url", latest.optString("url")).put("notes", latest.optString("notes")))
                }
            } catch (e: Exception) {
                runOnUiThread { resolve(callbackId, JSONObject().put("ok", false).put("error", e.message ?: "检查更新失败")) }
            }
        }
    }

    private fun installLatestUpdate(callbackId: String) {
        worker.execute {
            var sessionId = -1
            try {
                val release = latestRelease()
                val apkFile = File(cacheDir, "starquant-update.apk")
                notifyProgress(0, "正在下载 StarQuant 更新…")
                val connection = (URL(release.optString("url")).openConnection() as HttpURLConnection).apply {
                    connectTimeout = 30000
                    readTimeout = 60000
                    instanceFollowRedirects = true
                    setRequestProperty("User-Agent", "StarQuant-Android")
                }
                try {
                    require(connection.responseCode in 200..299) { "APK 下载失败（HTTP ${connection.responseCode}）" }
                    val total = connection.contentLengthLong
                    connection.inputStream.use { input ->
                        apkFile.outputStream().buffered().use { output ->
                            val buffer = ByteArray(256 * 1024)
                            var done = 0L
                            while (true) {
                                val count = input.read(buffer)
                                if (count < 0) break
                                output.write(buffer, 0, count)
                                done += count
                                if (total > 0) notifyProgress((done * 100 / total).toInt().coerceIn(0, 99), "正在下载更新：${(done * 100 / total).toInt()}%")
                            }
                        }
                    }
                } finally { connection.disconnect() }
                require(apkFile.length() > 10L * 1024L * 1024L) { "下载的 APK 文件不完整" }
                notifyProgress(100, "下载完成，正在交给 Android 安装程序…")
                val installer = packageManager.packageInstaller
                val params = PackageInstaller.SessionParams(PackageInstaller.SessionParams.MODE_FULL_INSTALL)
                sessionId = installer.createSession(params)
                installer.openSession(sessionId).use { session ->
                    apkFile.inputStream().use { input ->
                        session.openWrite("starquant-update.apk", 0, apkFile.length()).use { output ->
                            input.copyTo(output)
                            session.fsync(output)
                        }
                    }
                    val intent = Intent(this, InstallStatusReceiver::class.java).setAction(INSTALL_ACTION)
                    val pending = PendingIntent.getBroadcast(
                        this, sessionId, intent,
                        PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_MUTABLE
                    )
                    session.commit(pending.intentSender)
                }
                apkFile.delete()
                runOnUiThread { resolve(callbackId, JSONObject().put("ok", true).put("started", true).put("version", release.optString("version"))) }
            } catch (e: Exception) {
                if (sessionId >= 0) try { packageManager.packageInstaller.abandonSession(sessionId) } catch (_: Exception) {}
                runOnUiThread { resolve(callbackId, JSONObject().put("ok", false).put("error", e.message ?: "安装更新失败")) }
            }
        }
    }

    private fun downloadModel(callbackId: String) {
        worker.execute {
            try {
                if (modelFile.exists() && modelFile.length() >= MIN_MODEL_BYTES) {
                    if (llm == null) initializeModel()
                    runOnUiThread { resolve(callbackId, JSONObject().put("ok", true).put("installed", true).put("alreadyInstalled", true)) }
                    return@execute
                }
                tempFile.delete()
                notifyProgress(0, "正在连接模型仓库…")
                val connection = (URL(MODEL_URL).openConnection() as HttpURLConnection).apply {
                    connectTimeout = 30000
                    readTimeout = 60000
                    instanceFollowRedirects = true
                    setRequestProperty("User-Agent", "StarQuant-Android/32")
                }
                try {
                    connection.connect()
                    val code = connection.responseCode
                    require(code in 200..299) { "模型下载服务器返回 HTTP $code" }
                    val total = connection.contentLengthLong
                    connection.inputStream.use { input ->
                        tempFile.outputStream().buffered().use { output ->
                            val buffer = ByteArray(1024 * 1024)
                            var read: Int
                            var done = 0L
                            var lastPercent = -1
                            while (input.read(buffer).also { read = it } != -1) {
                                output.write(buffer, 0, read)
                                done += read
                                val percent = if (total > 0) ((done * 100) / total).toInt().coerceIn(0, 99) else -1
                                if (percent != lastPercent && (percent < 0 || percent % 2 == 0)) {
                                    lastPercent = percent
                                    val label = if (total > 0) "正在下载 AI 模型：$percent%（${done / 1024 / 1024} / ${total / 1024 / 1024} MB）" else "已下载 ${done / 1024 / 1024} MB…"
                                    notifyProgress(percent.coerceAtLeast(0), label)
                                }
                            }
                        }
                    }
                } finally {
                    connection.disconnect()
                }
                require(tempFile.length() >= MIN_MODEL_BYTES) { "下载文件不完整（${tempFile.length() / 1024 / 1024} MB），请重试并使用稳定 Wi-Fi。" }
                notifyProgress(99, "下载完成，正在验证并初始化 AI…")
                replaceAndLoadModel(tempFile)
                notifyProgress(100, "AI 模型已安装，可以开始聊天。")
                runOnUiThread { resolve(callbackId, JSONObject().put("ok", true).put("installed", true)) }
            } catch (e: Exception) {
                tempFile.delete()
                notifyProgress(-1, "模型下载或初始化失败")
                runOnUiThread { resolve(callbackId, JSONObject().put("ok", false).put("error", e.message ?: "模型下载失败")) }
            }
        }
    }

    private fun replaceAndLoadModel(source: File) {
        val backup = File(filesDir, "$MODEL_NAME.backup")
        llm?.close()
        llm = null
        backup.delete()
        if (modelFile.exists()) check(modelFile.renameTo(backup)) { "无法备份旧模型文件" }
        try {
            if (source.absolutePath != modelFile.absolutePath) {
                if (modelFile.exists()) modelFile.delete()
                check(source.renameTo(modelFile)) { "无法保存模型文件，请检查手机剩余空间" }
            }
            initializeModel()
            backup.delete()
        } catch (e: Exception) {
            modelFile.delete()
            if (backup.exists()) backup.renameTo(modelFile)
            llm = null
            throw IllegalStateException("模型格式不兼容或手机内存不足：${e.message ?: "初始化失败"}", e)
        }
    }

    private fun initializeModel() {
        if (!modelFile.exists() || modelFile.length() < MIN_MODEL_BYTES) {
            throw IllegalStateException("尚未安装有效的 AI 模型。请先下载模型。")
        }
        llm?.close()
        val options = LlmInference.LlmInferenceOptions.builder()
            .setModelPath(modelFile.absolutePath)
            .setMaxTokens(512)
            .build()
        llm = LlmInference.createFromOptions(this, options)
    }

    private fun resolve(id: String, result: JSONObject) {
        val safe = JSONObject.quote(id)
        web.evaluateJavascript(
            "window.__sqResolve && window.__sqResolve($safe, ${JSONObject.quote(result.toString())});",
            null
        )
    }

    inner class LocalAiBridge {
        @JavascriptInterface fun getStatus(): String {
            val valid = modelFile.exists() && modelFile.length() >= MIN_MODEL_BYTES
            return JSONObject()
                .put("installed", valid)
                .put("loaded", llm != null)
                .put("modelBytes", if (modelFile.exists()) modelFile.length() else 0)
                .put("modelName", "Qwen2.5-0.5B-Instruct Q8")
                .put("engine", "MediaPipe LLM Inference")
                .toString()
        }

        @JavascriptInterface fun downloadModel(callbackId: String) { this@MainActivity.downloadModel(callbackId) }\n        @JavascriptInterface fun checkUpdate(callbackId: String) { this@MainActivity.checkUpdate(callbackId) }\n        @JavascriptInterface fun installUpdate(callbackId: String) { this@MainActivity.installLatestUpdate(callbackId) }

        @JavascriptInterface fun pickModel(callbackId: String) {
            pickerCallback = callbackId
            runOnUiThread { modelPicker.launch(arrayOf("application/octet-stream", "*/*")) }
        }

        @JavascriptInterface fun generate(message: String, historyJson: String, callbackId: String) {
            worker.execute {
                try {
                    if (llm == null) initializeModel()
                    val history = try { JSONArray(historyJson) } catch (_: Exception) { JSONArray() }
                    val prompt = StringBuilder()
                    prompt.append("<|im_start|>system\n你是 StarQuant 的中文聊天 AI，擅长自然多轮聊天、解释股票基础知识、技术指标、模拟行情和用户提供的持仓记录。必须使用简体中文，输出完整通顺的中文句子，绝不输出乱码、无意义字符或随机拉丁字母。语气像真实聊天伙伴，先回应用户的问题，再解释。可使用应用传入的模拟行情上下文，但必须说明这是模拟数据，不是实时行情。没有提供的数据不得编造价格、新闻或账户状态；不确定时明确说明。<|im_end|>\n")
                    val start = (history.length() - 8).coerceAtLeast(0)
                    for (i in start until history.length()) {
                        val item = history.optJSONObject(i) ?: continue
                        val role = if (item.optString("role") == "assistant") "assistant" else "user"
                        val content = item.optString("content").take(1800)
                        prompt.append("<|im_start|>").append(role).append('\n').append(content).append("<|im_end|>\n")
                    }
                    prompt.append("<|im_start|>user\n").append(message.take(3000)).append("<|im_end|>\n<|im_start|>assistant\n")
                    val answer = llm!!.generateResponse(prompt.toString()).trim()
                    require(answer.isNotBlank()) { "模型没有生成回答，请稍后重试。" }
                    runOnUiThread { resolve(callbackId, JSONObject().put("ok", true).put("reply", answer)) }
                } catch (e: Exception) {
                    runOnUiThread { resolve(callbackId, JSONObject().put("ok", false).put("error", e.message ?: "本地推理失败")) }
                }
            }
        }
    }

    override fun onBackPressed() {
        if (::web.isInitialized && web.canGoBack()) web.goBack() else super.onBackPressed()
    }

    override fun onDestroy() {
        llm?.close()
        llm = null
        worker.shutdownNow()
        if (::web.isInitialized) web.destroy()
        super.onDestroy()
    }
}

@Suppress("DEPRECATION")
private fun legacyInstallConfirmIntent(intent: Intent): Intent? = intent.getParcelableExtra(Intent.EXTRA_INTENT) as? Intent

class InstallStatusReceiver : BroadcastReceiver() {
    override fun onReceive(context: Context, intent: Intent) {
        when (intent.getIntExtra(PackageInstaller.EXTRA_STATUS, PackageInstaller.STATUS_FAILURE)) {
            PackageInstaller.STATUS_PENDING_USER_ACTION -> {
                val confirm = if (Build.VERSION.SDK_INT >= 33) {
                    intent.getParcelableExtra(Intent.EXTRA_INTENT, Intent::class.java)
                } else {
                    legacyInstallConfirmIntent(intent)
                }
                confirm?.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                if (confirm != null) context.startActivity(confirm)
            }
        }
    }
}
