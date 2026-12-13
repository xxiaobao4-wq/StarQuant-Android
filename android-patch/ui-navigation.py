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

if 'id="sq-v32-chat-app-fit"' not in s:
    chat_style = r"""
<style id="sq-v32-chat-app-fit">
/* StarQuant chat: compact dark exchange-app layout */
#sqIGOverlay{background:#070c14!important;color:#eaf1fc!important}
#sqIGOverlay .sq-ig-header{height:52px!important;min-height:52px!important;padding:0 13px!important;background:#0b1421!important;border-bottom:1px solid rgba(130,166,216,.16)!important}
#sqIGOverlay .sq-ig-logo{font-size:20px!important;letter-spacing:.02em!important}
#sqIGOverlay .sq-ig-iconbtn{width:38px!important;height:38px!important;font-size:24px!important}
#sqIGOverlay .sq-ig-top-tabs{flex:0 0 48px!important;min-height:48px!important;gap:5px!important;padding:5px 8px!important;background:#0c1726!important;border-bottom:1px solid rgba(130,166,216,.15)!important}
#sqIGOverlay .sq-ig-top-tabs button{padding:0 10px!important;border-radius:10px!important;font-size:12px!important;background:#122238!important;border-color:#263b56!important;color:#aebed4!important}
#sqIGOverlay .sq-ig-top-tabs button.active{background:linear-gradient(135deg,#24558c,#463c79)!important;border-color:#547db5!important;color:#fff!important}
#sqIGOverlay .sq-ig-stories{flex:0 0 78px!important;min-height:78px!important;gap:9px!important;padding:7px 10px!important;background:#0a121e!important}
#sqIGOverlay .sq-ig-stories .sq-v26-story{flex:0 0 58px!important;width:58px!important;min-width:58px!important;font-size:9px!important;gap:3px!important}
#sqIGOverlay .sq-ig-stories .sq-v26-story i{width:42px!important;height:42px!important}
#sqIGOverlay .sq-ig-content{background:#080f19!important}
#sqIGOverlay #sqChatMessages,#sqIGOverlay #sqChatGroupFeed,#sqIGOverlay #sqFriendFeed{padding:9px 10px 12px!important;gap:7px!important;overscroll-behavior:contain!important}
#sqIGOverlay #sqChatMessages .sq-chat-row,
#sqIGOverlay #sqFriendFeed .sq-chat-row{gap:7px!important;margin:0 0 8px!important;align-items:flex-end!important}
#sqIGOverlay #sqChatMessages .sq-chat-mini,
#sqIGOverlay #sqFriendFeed .sq-chat-mini{width:32px!important;height:32px!important;min-width:32px!important;border-radius:10px!important;font-size:12px!important}
#sqIGOverlay #sqChatMessages .sq-chat-bubble-wrap,
#sqIGOverlay #sqFriendFeed .sq-chat-bubble-wrap{width:calc(100% - 40px)!important;max-width:calc(100% - 40px)!important}
#sqIGOverlay #sqChatMessages .sq-chat-name,
#sqIGOverlay #sqFriendFeed .sq-chat-name{font-size:10px!important;margin:0 0 3px 3px!important}
#sqIGOverlay #sqChatMessages .sq-chat-bubble,
#sqIGOverlay #sqFriendFeed .sq-chat-bubble{padding:8px 10px!important;font-size:12px!important;line-height:1.42!important;border-radius:7px 12px 12px 12px!important}
#sqIGOverlay #sqChatMessages .sq-chat-time,
#sqIGOverlay #sqFriendFeed .sq-chat-time{font-size:9px!important;margin-top:3px!important}
#sqIGOverlay #sqChatGroupFeed .sq-group-msg{gap:7px!important;margin:0 0 8px!important;align-items:flex-start!important}
#sqIGOverlay #sqChatGroupFeed .sq-group-avatar{width:32px!important;height:32px!important;min-width:32px!important;border-radius:10px!important;font-size:12px!important}
#sqIGOverlay #sqChatGroupFeed .sq-group-bubble,
#sqIGOverlay #sqChatGroupFeed .sq-group-msg.me .sq-group-bubble{width:calc(100% - 40px)!important;max-width:calc(100% - 40px)!important;padding:8px 10px!important;font-size:12px!important;line-height:1.42!important;border-radius:7px 12px 12px 12px!important}
#sqIGOverlay #sqChatGroupFeed .sq-group-bubble b{font-size:10px!important;margin-bottom:3px!important}
#sqIGOverlay #sqChatGroupFeed .sq-group-text{font-size:12px!important;line-height:1.42!important}
#sqIGOverlay #sqChatGroupFeed .sq-group-meta small,
#sqIGOverlay #sqChatGroupFeed .sq-group-meta button{font-size:9px!important}
#sqIGOverlay .sq-chat-compose,
#sqIGOverlay .sq-group-compose,
#sqIGOverlay .sq-friend-compose{padding:8px 9px calc(8px + env(safe-area-inset-bottom))!important;gap:6px!important;background:#0c1725!important;border-top:1px solid rgba(130,166,216,.16)!important}
#sqIGOverlay .sq-chat-compose input,
#sqIGOverlay .sq-group-compose input,
#sqIGOverlay .sq-friend-compose input{min-height:38px!important;padding:8px 10px!important;font-size:12px!important;border-radius:10px!important;background:#101f31!important;color:#edf4ff!important}
#sqIGOverlay .sq-chat-compose button,
#sqIGOverlay .sq-group-compose button,
#sqIGOverlay .sq-friend-compose button{min-height:36px!important;padding:7px 11px!important;border-radius:10px!important;font-size:11px!important}
#sqIGOverlay .sq-chat-staff-select{gap:5px!important;padding:7px 9px!important;background:#0c1725!important;border-bottom:1px solid rgba(130,166,216,.13)!important}
#sqIGOverlay .sq-chat-staff-select>span{font-size:10px!important}
#sqIGOverlay .sq-chat-staff-select button{padding:5px 8px!important;border-radius:9px!important;font-size:10px!important}
#sqIGOverlay .sq-chat-staff-select button small{font-size:9px!important}
#sqIGOverlay .sq-chat-quick{padding:6px 9px 2px!important;gap:5px!important;background:#0c1725!important}
#sqIGOverlay .sq-chat-quick button{padding:5px 8px!important;font-size:9px!important;background:#12243a!important;border-color:#29415e!important;color:#b8cce6!important}
#sqIGOverlay #sqSocialFeedList>.sq-social-post{margin-bottom:8px!important;padding-bottom:8px!important;background:#0d1724!important;border-bottom:1px solid rgba(130,166,216,.13)!important}
#sqIGOverlay .sq-social-post-top{min-height:46px!important;padding:7px 10px!important;gap:8px!important}
#sqIGOverlay .sq-social-post-avatar{width:34px!important;height:34px!important;min-width:34px!important;font-size:13px!important}
#sqIGOverlay .sq-social-post-top b{font-size:12px!important}
#sqIGOverlay .sq-social-post-top small,#sqIGOverlay .sq-social-post-tag{font-size:9px!important}
#sqIGOverlay .sq-social-post-text{padding:0 10px!important;font-size:12px!important;line-height:1.45!important}
#sqIGOverlay .sq-social-post-actions{padding:6px 10px!important;font-size:10px!important}
@media(max-width:600px){
 #sqIGOverlay{width:100vw!important;height:100dvh!important;inset:0!important;border-radius:0!important}
 #sqIGOverlay .sq-ig-header{padding-left:max(10px,env(safe-area-inset-left))!important;padding-right:max(10px,env(safe-area-inset-right))!important}
 #sqIGOverlay .sq-ig-top-tabs button{font-size:11px!important;padding:0 8px!important}
 #sqIGOverlay .sq-ig-stories{flex-basis:70px!important;min-height:70px!important}
}
@media(min-width:601px){
 #sqIGOverlay{width:min(900px,calc(100vw - 48px))!important;height:min(850px,calc(100dvh - 48px))!important;inset:50% auto auto 50%!important;transform:translate(-50%,-50%)!important;border:1px solid rgba(130,166,216,.2)!important;border-radius:18px!important;box-shadow:0 28px 100px #000b!important}
}
</style>
"""
    if '</body>' not in s: raise SystemExit('Could not find body close for chat style')
    s=s.replace('</body>',chat_style+'\n</body>',1)
