from pathlib import Path
import sys
import re

root = Path(sys.argv[1])
html_file = root / "app/src/main/assets/index.html"
html = html_file.read_text(encoding="utf-8")

patch = r"""
<style id="sq-v323-login-ai-fix">
/* Login screen must contain authentication only. */
body.sq-auth-only #sqV28Launcher,
body.sq-auth-only #sqV31AILaunch,
body.sq-auth-only #sqWorldNavEntry,
body.sq-auth-only #sqAINavEntry,
body.sq-auth-only .sq-home-quick-item,
body.sq-auth-only .sq-home-quick,
body.sq-auth-only .sq-quick-actions,
body.sq-auth-only .quick-actions,
body.sq-auth-only .shortcut-grid,
body.sq-auth-only .sq-shortcut,
body.sq-auth-only [data-shortcut],
body.sq-auth-only [data-page-target],
body.sq-auth-only .sq-promo-card {display:none!important}
#authCard .sq-home-quick-item,
#authCard .sq-home-quick,
#authCard .sq-quick-actions,
#authCard .quick-actions,
#authCard .shortcut-grid,
#authCard .sq-shortcut,
#authCard [data-shortcut],
#authCard [data-page-target] {display:none!important}
#sqV31AIStatus{display:block!important;min-height:22px!important;line-height:1.45!important;overflow-wrap:anywhere!important}
</style>
<script id="sq-v323-login-ai-fix">
(()=> {
 const authVisible=()=>{
  const card=document.getElementById('authCard');
  return !!card && getComputedStyle(card).display!=='none' && card.getBoundingClientRect().height>0;
 };
 const sync=()=>{
  const loggedOut=authVisible();
  document.body.classList.toggle('sq-auth-only',loggedOut);
  if(loggedOut){
   ['sqV28Launcher','sqV31AILaunch','sqWorldNavEntry','sqAINavEntry'].forEach(id=>{
    const el=document.getElementById(id); if(el) el.style.setProperty('display','none','important');
   });
   document.querySelectorAll('#authCard button,#authCard a,#authCard [role="button"]').forEach(el=>{
    const t=((el.innerText||el.textContent||'')+' '+(el.getAttribute('aria-label')||'')).trim();
    if(/快捷|shortcut|quick\s*action|市场世界|starquant\s*ai|\bV\s*\d{1,2}\b|版本\s*\d+/i.test(t)){
      const parent=el.closest('.sq-home-quick-item,.sq-home-quick,.sq-quick-actions,.quick-actions,.shortcut-grid,.sq-shortcut')||el;
      parent.style.setProperty('display','none','important');
    }
   });
  }
 };
 const start=()=>{
  sync();
  const observer=new MutationObserver(sync);
  observer.observe(document.documentElement,{subtree:true,childList:true,attributes:true,attributeFilter:['style','class','hidden']});
  setInterval(sync,700);
 };
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();

 const wireAI=()=>{
  const button=document.getElementById('sqV31AIConfig');
  const status=document.getElementById('sqV31AIStatus');
  if(!button||button.dataset.sq323Wired==='1')return;
  button.dataset.sq323Wired='1';
  button.addEventListener('click',async()=>{
   const api=window.StarQuantLocalAI;
   if(!api){if(status)status.textContent='本地 AI 引擎未连接。请确认安装的是 StarQuant Android APK，而不是网页预览版。';return;}
   try{
    const state=await api.getStatus();
    if(state.installed){
     if(status)status.textContent=state.loaded?'AI 已就绪，可以离线聊天。':'模型已存在，正在初始化 AI…';
     return;
    }
    if(!confirm('下载免费的 Qwen2.5 本地 AI 模型吗？约 547 MB，建议使用 Wi-Fi。下载完成后可离线使用。'))return;
    button.disabled=true;
    if(status)status.textContent='正在连接模型服务器…';
    await api.downloadModel();
    if(status)status.textContent='AI 模型下载并安装成功，可以开始聊天！';
   }catch(error){
    if(status)status.textContent='AI 下载失败：'+(error&&error.message?error.message:'未知错误')+'。请检查网络后重试。';
   }finally{button.disabled=false;}
  },{capture:true});
 };
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',wireAI,{once:true});else wireAI();
 setTimeout(wireAI,500);setTimeout(wireAI,1500);
})();
</script>
"""
if 'id="sq-v323-login-ai-fix"' not in html:
    if "</body>" not in html:
        raise SystemExit("Missing </body>")
    html = html.replace("</body>", patch + "\n</body>", 1)
html_file.write_text(html, encoding="utf-8")

manifests = list((root / "app/src/main").rglob("AndroidManifest.xml"))
if not manifests:
    raise SystemExit("AndroidManifest.xml not found")
manifest = manifests[0]
text = manifest.read_text(encoding="utf-8")
if "android.permission.INTERNET" not in text:
    text = re.sub(r"(<manifest\b[^>]*>)", r'\1\n    <uses-permission android:name="android.permission.INTERNET" />', text, count=1)
manifest.write_text(text, encoding="utf-8")
print("Applied strict auth-only login cleanup, AI download UI recovery, and INTERNET permission.")
