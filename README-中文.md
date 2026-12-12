# StarQuant Android + 本地 AI（手机可操作工程包）

## 这个版本做了什么
- 把你上传的完整 StarQuant HTML 放进 Android App 的 assets。
- 使用 Android WebView 打开原界面，保留网页本地存储。
- 增加原生本地 AI 桥接层，接入 MediaPipe LLM Inference。
- AI 设置按钮会打开 Android 文件选择器，导入兼容的 `.task` 模型。
- 模型导入后由手机本机推理，不需要 API Key，也不按聊天次数收费。
- 提供 GitHub Actions 自动构建 APK 的工作流。

## 重要说明
这份工程不是已经编译好的 APK，也没有把大模型权重塞进压缩包。模型文件通常很大，而且必须是 MediaPipe LLM Inference 兼容的 `.task` 格式。普通 GGUF 文件不能直接导入。不同手机的 RAM、芯片和模型格式兼容性会影响运行效果。

目前工程已接上真实的原生推理 API，但必须导入兼容模型并在你的手机上实测后，才能确认该机型能稳定运行。不要把网页预览中的“本地 AI”提示当作模型已安装。

## 用手机生成 APK
1. 把整个 ZIP 解压到手机。
2. 把里面所有文件上传到你自己的 GitHub 仓库根目录，保留文件夹结构。
3. 打开仓库的 **Actions** 标签。
4. 选择 **Build StarQuant APK**，点 **Run workflow**。
5. 构建完成后进入该次运行页面，在 Artifacts 下载 `StarQuant-debug-apk`。
6. 解压 Artifact，安装 `app-debug.apk`。首次安装可能需要允许浏览器/文件管理器安装未知应用。

## 安装后导入模型
1. 打开 StarQuant App。
2. 打开 StarQuant AI，点右上角齿轮。
3. 选择你已下载的 MediaPipe LLM Inference `.task` 模型。
4. 等待导入和初始化完成，再发送消息。

## 目前限制
- 还没有自动下载模型，因为不能安全地假设一个固定模型链接、格式和设备兼容性。
- 需要选择明确支持 MediaPipe LLM Inference 的 `.task` 模型。
- 首次导入会复制模型到 App 私有目录，占用额外存储空间。
- 这是 debug APK 构建配置，未签名发布版。
