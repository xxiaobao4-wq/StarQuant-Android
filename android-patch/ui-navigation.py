from pathlib import Path
import sys
root=Path(sys.argv[1])
p=root/'app/src/main/assets/index.html'
s=p.read_text()
if 'id="sqWorldNavEntry"' not in s:
    old='''    <button class="page-tab" data-page-target="admin" id="adminTab" style="display:none">行情实验室</button>'''
    new=old+'''\n    <button class="page-tab" id="sqWorldNavEntry" type="button" style="display:none">✦ 市场世界</button>\n    <button class="page-tab" id="sqAINavEntry" type="button" style="display:none">✦ StarQuant AI</button>'''
    if old not in s: raise SystemExit('Could not find main navigation insertion point')
    s=s.replace(old,new,1)
if 'id="sq-v32-normal-nav-entry-routing"' not in s:
    patch='''\n<style id="sq-v32-normal-nav-entry-style">\n#sqV28Launcher,#sqV31AILaunch{display:none!important}\n#sqWorldNavEntry,#sqAINavEntry{white-space:nowrap}\n</style>\n<script id="sq-v32-normal-nav-entry-routing">\n(()=>{\n const worldBtn=document.getElementById('sqWorldNavEntry');\n const aiBtn=document.getElementById('sqAINavEntry');\n const authProfile=document.getElementById('authProfile');\n const isLoggedIn=()=>!!(authProfile && getComputedStyle(authProfile).display!=='none');\n const sync=()=>{const show=isLoggedIn();if(worldBtn)worldBtn.style.display=show?'':'none';if(aiBtn)aiBtn.style.display=show?'':'none';};\n worldBtn?.addEventListener('click',()=>{if(!isLoggedIn())return;document.getElementById('sqV28Launcher')?.click();});\n aiBtn?.addEventListener('click',()=>{if(!isLoggedIn())return;document.getElementById('sqV31AILaunch')?.click();});\n if(authProfile&&window.MutationObserver)new MutationObserver(sync).observe(authProfile,{attributes:true,attributeFilter:['style','class']});\n sync();setTimeout(sync,250);setTimeout(sync,900);\n})();\n</script>\n'''
    if '</body>' not in s: raise SystemExit('Could not find body close')
    s=s.replace('</body>',patch+'</body>',1)
p.write_text(s)
print('Normal navigation entries installed; floating launchers hidden; login visibility guarded.')
