/* StarQuant V27.7 Premium Android enhancements */
(()=>{'use strict';
if(window.__SQ_V277_PREMIUM__)return;window.__SQ_V277_PREMIUM__=true;
const $=id=>document.getElementById(id);
const feedIds=['sqChatMessages','sqChatGroupFeed','sqFriendFeed','sqSocialFeedList'];
const nearBottom=new WeakMap(),touchY=new WeakMap(),programmatic=new WeakMap();

const isNearBottom=el=>el.scrollHeight-el.scrollTop-el.clientHeight<84;
function goBottom(el){if(!el)return;programmatic.set(el,true);el.scrollTop=el.scrollHeight;requestAnimationFrame(()=>programmatic.set(el,false));nearBottom.set(el,true);}
function watchFeed(el){
 if(!el||el.dataset.sqFollowWatch)return;
 el.dataset.sqFollowWatch='1';
 nearBottom.set(el,isNearBottom(el));
 el.addEventListener('scroll',()=>{if(programmatic.get(el))return;nearBottom.set(el,isNearBottom(el));},{passive:true});
 el.addEventListener('touchstart',e=>{touchY.set(el,e.touches&&e.touches[0]?e.touches[0].clientY:0);},{passive:true});
 el.addEventListener('touchmove',e=>{const y=e.touches&&e.touches[0]?e.touches[0].clientY:0,prev=touchY.get(el)||0;if(y>prev+3)nearBottom.set(el,false);touchY.set(el,y);},{passive:true});
 el.addEventListener('wheel',e=>{if(e.deltaY<0)nearBottom.set(el,false);},{passive:true});
 new MutationObserver(()=>{if(nearBottom.get(el))requestAnimationFrame(()=>{if(nearBottom.get(el))goBottom(el);});}).observe(el,{childList:true,subtree:true,characterData:true});
}
function bindFeeds(){feedIds.map($).filter(Boolean).forEach(watchFeed);}
bindFeeds();
let feedBindQueued=false;new MutationObserver(()=>{if(feedBindQueued)return;feedBindQueued=true;requestAnimationFrame(()=>{feedBindQueued=false;bindFeeds();});}).observe(document.documentElement,{childList:true,subtree:true});
document.addEventListener('submit',e=>{
 const f=e.target;if(!f||!f.matches('#sqChatForm,#sqChatGroupForm,#sqFriendForm'))return;
 const id=f.id==='sqChatForm'?'sqChatMessages':f.id==='sqChatGroupForm'?'sqChatGroupFeed':'sqFriendFeed';
 const el=$(id);if(!el)return;
 nearBottom.set(el,true);
 requestAnimationFrame(()=>goBottom(el));
 requestAnimationFrame(()=>requestAnimationFrame(()=>goBottom(el)));
},true);
const css=document.createElement('style');css.id='sq-v277-premium-native';
css.textContent=':root{--sq-accent:#77aaff}html,body{overscroll-behavior-y:none;scroll-behavior:auto}button,.btn,[role=button]{-webkit-tap-highlight-color:transparent;touch-action:manipulation;transition:transform .16s,filter .16s,box-shadow .16s}button:active,.btn:active,[role=button]:active{transform:scale(.965);filter:brightness(1.15)}input,textarea,select{font-size:16px!important;scroll-margin-bottom:140px}:focus-visible{outline:2px solid rgba(119,170,255,.85)!important;outline-offset:2px}#sqChatPanel,.sq-chat-panel{height:min(760px,calc(100dvh - 76px))!important;max-height:calc(100dvh - 76px)!important;border:1px solid rgba(126,169,226,.24)!important;box-shadow:0 28px 90px rgba(0,0,0,.58),inset 0 1px rgba(255,255,255,.06)!important}#sqChatPanel .sq-chat-compose input{border-radius:15px!important;background:#0a1422!important;border:1px solid #344b68!important}#sqChatPanel .sq-chat-send{border-radius:13px!important;background:linear-gradient(135deg,#438de0,#685ee0)!important;box-shadow:0 7px 18px #2866b044!important}#sqChatPanel .sq-chat-messages,#sqChatPanel .sq-chat-group-feed,#sqChatPanel #sqFriendFeed{overflow-anchor:none!important;scroll-behavior:auto!important;overscroll-behavior:contain!important}';
document.head.appendChild(css);

/* Consistent identity avatars across every conversation surface */
(()=>{try{
 const avatarStyle=document.createElement('style');avatarStyle.id='sq-v277-avatar-system';
 avatarStyle.textContent=`
 .sq-chat-mini,.sq-group-avatar,.sq-friend-avatar,.sq-social-avatar,.sq-avatar,.sq-chat-avatar{display:inline-flex!important;align-items:center!important;justify-content:center!important;flex:0 0 34px!important;width:34px!important;height:34px!important;min-width:34px!important;border-radius:12px!important;border:1px solid rgba(190,211,244,.24)!important;background:linear-gradient(145deg,#294e78,#55477e 65%,#a47b50)!important;color:#f4f7ff!important;font-size:12px!important;font-weight:850!important;box-shadow:0 5px 16px rgba(0,0,0,.22),inset 0 1px rgba(255,255,255,.24)!important;overflow:hidden!important}
 .sq-chat-row.user .sq-chat-mini,.sq-chat-row.user .sq-chat-avatar{background:linear-gradient(145deg,#1d6e77,#28528b)!important}
 .sq-chat-name,.sq-group-bubble b{font-weight:750!important;letter-spacing:.01em!important}
 .sq-chat-row,.sq-group-msg,.sq-friend-message,.sq-social-message{align-items:flex-end!important}
 .sq-chat-bubble,.sq-group-bubble,.sq-friend-bubble{box-shadow:0 5px 18px rgba(0,0,0,.14)!important;border:1px solid rgba(155,185,225,.10)!important}
 `;
 document.head.appendChild(avatarStyle);
 const initials=t=>{const s=String(t||'AI').trim();return Array.from(s.replace(/[·•].*$/,'').trim())[0]||'AI';};
 const decorate=()=>{
  document.querySelectorAll('#sqChatMessages .sq-chat-row,#sqChatGroupFeed .sq-group-msg,#sqFriendFeed .sq-friend-message,#sqSocialFeedList .sq-social-message').forEach(row=>{
   if(row.querySelector('.sq-chat-mini,.sq-group-avatar,.sq-friend-avatar,.sq-social-avatar,.sq-avatar,.sq-chat-avatar'))return;
   const label=row.querySelector('.sq-chat-name,.sq-group-bubble b,.sq-friend-name,.sq-social-name');
   const name=label?label.textContent.trim():(row.classList.contains('user')||row.classList.contains('me')?'你':'AI伙伴');
   const av=document.createElement('span');av.className='sq-chat-avatar';av.textContent=initials(name);av.setAttribute('aria-label',name+'头像');
   const bubble=row.querySelector('.sq-chat-bubble-wrap,.sq-group-bubble,.sq-friend-bubble,.sq-social-bubble')||row.lastElementChild;
   if(!bubble)return;
   if(row.classList.contains('user')||row.classList.contains('me'))row.appendChild(av);else row.insertBefore(av,bubble);
  });
 };
 decorate();
 let avatarDecorateQueued=false;new MutationObserver(()=>{if(avatarDecorateQueued)return;avatarDecorateQueued=true;requestAnimationFrame(()=>{avatarDecorateQueued=false;try{decorate();}catch(e){}});}).observe(document.documentElement,{childList:true,subtree:true});
}catch(e){console.warn('StarQuant avatar enhancement skipped',e);}})();

/* Full mobile-first exchange and messenger layout */
const authCss=document.createElement('style');authCss.id='sq-v277-auth-premium';authCss.textContent=`#authCard{position:relative!important;width:min(100% - 22px,520px)!important;margin:clamp(24px,7vh,76px) auto 28px!important;padding:clamp(22px,5vw,36px)!important;border:1px solid rgba(133,169,224,.24)!important;border-radius:26px!important;background:linear-gradient(155deg,rgba(18,32,55,.98),rgba(8,15,28,.985) 58%,rgba(24,20,43,.98))!important;box-shadow:0 32px 90px rgba(0,0,0,.58)!important;overflow:hidden!important}#authCard .auth-field input{min-height:54px!important;border-radius:14px!important;background:rgba(4,11,21,.82)!important;color:#f0f5ff!important;font-size:16px!important}#authCard #authSubmit{width:100%!important;min-height:54px!important;border-radius:14px!important;background:linear-gradient(110deg,#2867a7,#5156a2 68%,#80619d)!important;color:#fff!important;font-weight:850!important}@media(max-width:600px){#authCard{width:calc(100% - 22px)!important;margin:24px auto 22px!important;padding:23px 19px!important;border-radius:22px!important}}`;document.head.appendChild(authCss);const mobileCss=document.createElement('style');mobileCss.id='sq-v277-mobile-premium';
mobileCss.textContent=`
:root{color-scheme:dark;--sq-bg:#070d17;--sq-panel:#101c2c;--sq-border:rgba(143,174,216,.17);--sq-blue:#4c9be8;--sq-gold:#d9b66f}
html,body{width:100%;max-width:100%;overflow-x:hidden;min-height:100%;padding-bottom:env(safe-area-inset-bottom)}
body{font-family:Inter,Roboto,"Noto Sans SC","PingFang SC",system-ui,sans-serif!important}
.app{width:100%;max-width:1180px;margin:0 auto;padding-left:clamp(9px,2.4vw,22px)!important;padding-right:clamp(9px,2.4vw,22px)!important}
.topbar{min-width:0;gap:10px}
.topbar-right,.brand-txt{min-width:0}
.page-nav{max-width:100%;overflow-x:auto;overscroll-behavior-x:contain;scrollbar-width:none}
.page-nav::-webkit-scrollbar,.sq-ig-top-tabs::-webkit-scrollbar,.sq-ig-stories::-webkit-scrollbar{display:none}
.card,.page-card{min-width:0;max-width:100%;overflow:hidden}
input,textarea,select,button{max-width:100%;font-family:inherit}
#sqIGOverlay{width:100vw!important;height:100dvh!important;min-height:0!important;inset:0!important;border-radius:0!important;padding-top:env(safe-area-inset-top)!important;padding-bottom:env(safe-area-inset-bottom)!important}
#sqIGOverlay .sq-ig-header{height:52px!important;min-height:52px!important;padding:0 12px!important}
#sqIGOverlay .sq-ig-logo{font-size:20px!important;letter-spacing:.04em!important}
#sqIGOverlay .sq-ig-iconbtn{width:38px!important;height:38px!important;font-size:24px!important}
#sqIGOverlay .sq-ig-top-tabs{flex:0 0 44px!important;min-height:44px!important;overflow-x:auto!important;overflow-y:hidden!important;white-space:nowrap!important;gap:5px!important;padding:5px 8px!important}
#sqIGOverlay .sq-ig-top-tabs button{flex:0 0 auto!important;padding:0 10px!important;font-size:11px!important;border-radius:9px!important}
#sqIGOverlay .sq-ig-stories{flex:0 0 66px!important;min-height:66px!important;padding:5px 9px!important;gap:8px!important}
#sqIGOverlay .sq-ig-stories .sq-v26-story{width:48px!important;min-width:48px!important;flex-basis:48px!important;font-size:8px!important}
#sqIGOverlay .sq-ig-stories .sq-v26-story i{width:34px!important;height:34px!important}
#sqIGOverlay .sq-ig-content{flex:1 1 auto!important;min-height:0!important;overflow:hidden!important}
#sqChatMessages,#sqChatGroupFeed,#sqFriendFeed,#sqSocialFeedList{min-height:0!important;overscroll-behavior:contain!important;-webkit-overflow-scrolling:touch!important;scrollbar-width:thin!important}
#sqIGOverlay #sqChatMessages,#sqIGOverlay #sqChatGroupFeed,#sqIGOverlay #sqFriendFeed{padding:8px 9px 12px!important;gap:6px!important}
#sqIGOverlay .sq-chat-row{gap:6px!important;margin:0 0 7px!important;align-items:flex-end!important}
#sqIGOverlay .sq-chat-mini{width:30px!important;height:30px!important;min-width:30px!important;border-radius:9px!important;font-size:11px!important}
#sqIGOverlay .sq-chat-bubble-wrap{max-width:min(84%,520px)!important}
#sqIGOverlay .sq-chat-name{font-size:9px!important;margin:0 0 2px 3px!important}
#sqIGOverlay .sq-chat-bubble{padding:7px 9px!important;font-size:12px!important;line-height:1.4!important;border-radius:7px 11px 11px 11px!important;overflow-wrap:anywhere!important}
#sqIGOverlay .sq-chat-time{font-size:8px!important;margin-top:2px!important}
#sqIGOverlay .sq-group-msg{gap:6px!important;margin:0 0 7px!important}
#sqIGOverlay .sq-group-avatar{width:30px!important;height:30px!important;min-width:30px!important;border-radius:9px!important;font-size:11px!important}
#sqIGOverlay .sq-group-bubble,#sqIGOverlay .sq-group-msg.me .sq-group-bubble{max-width:min(86%,560px)!important;padding:7px 9px!important;border-radius:7px 11px 11px 11px!important}
#sqIGOverlay .sq-group-bubble b{font-size:9px!important;margin-bottom:2px!important}
#sqIGOverlay .sq-group-text{font-size:12px!important;line-height:1.4!important;overflow-wrap:anywhere!important}
#sqIGOverlay .sq-group-meta small,#sqIGOverlay .sq-group-meta button{font-size:8px!important}
#sqIGOverlay .sq-chat-compose,#sqIGOverlay .sq-group-compose,#sqIGOverlay .sq-friend-compose{flex:none!important;padding:7px 8px calc(7px + env(safe-area-inset-bottom))!important;gap:6px!important}
#sqIGOverlay .sq-chat-compose input,#sqIGOverlay .sq-group-compose input,#sqIGOverlay .sq-friend-compose input{min-width:0!important;min-height:40px!important;font-size:16px!important;padding:8px 10px!important;border-radius:12px!important}
#sqIGOverlay .sq-chat-compose button,#sqIGOverlay .sq-group-compose button,#sqIGOverlay .sq-friend-compose button{min-height:38px!important;padding:7px 11px!important;border-radius:11px!important}
#sqIGOverlay .sq-chat-quick{max-height:58px!important;overflow-x:auto!important;overflow-y:hidden!important;flex-wrap:nowrap!important;padding:5px 8px!important;gap:5px!important}
#sqIGOverlay .sq-chat-quick button{flex:0 0 auto!important;font-size:9px!important;padding:5px 8px!important}
#sqChatPanel{width:min(100vw,520px)!important;max-width:100vw!important;height:min(88dvh,780px)!important;max-height:calc(100dvh - env(safe-area-inset-top) - 12px)!important;inset:auto 0 0 auto!important;border-radius:18px 18px 0 0!important}
#sqChatPanel .sq-chat-messages{min-height:0!important;overflow-y:auto!important;-webkit-overflow-scrolling:touch!important;overscroll-behavior:contain!important}
#sqChatPanel .sq-chat-bubble{font-size:12px!important;line-height:1.42!important}
@media(min-width:700px){#sqIGOverlay{width:min(900px,calc(100vw - 40px))!important;height:min(850px,calc(100dvh - 40px))!important;inset:50% auto auto 50%!important;transform:translate(-50%,-50%)!important;border:1px solid var(--sq-border)!important;border-radius:18px!important;box-shadow:0 28px 100px #000b!important}}
@media(max-width:390px){.app{padding-left:7px!important;padding-right:7px!important}.topbar{gap:7px!important;padding:10px!important}.brand-name{font-size:13px!important}.bal-v{font-size:16px!important}.page-tab{padding:7px 8px!important;font-size:10px!important}#sqIGOverlay .sq-ig-top-tabs button{padding:0 8px!important;font-size:10px!important}}
`;
document.head.appendChild(mobileCss);

let serial=0;const pending=new Map();
window.__sqResolve=(id,raw)=>{const p=pending.get(id);if(!p)return;pending.delete(id);try{p(JSON.parse(raw));}catch(e){p({ok:false,error:'AI 返回格式错误'});}};
window.__sqDownloadProgress=(pct,msg)=>{const s=$('sqNativeAiStatus');if(s)s.textContent=msg;const b=$('sqNativeAiButton');if(b&&pct>=0)b.textContent=pct>=100?'AI 模型已就绪':'下载中 '+pct+'%';const f=$('sqNativeAiProgressFill');if(f&&pct>=0)f.style.width=Math.max(0,Math.min(100,pct))+'%';};
function callNative(method,...args){return new Promise((resolve,reject)=>{const bridge=window.StarQuantAndroidBridge;if(!bridge||typeof bridge[method]!=='function'){reject(new Error('Android 本地 AI 引擎不可用'));return;}const id='sqai_'+Date.now()+'_'+(++serial);pending.set(id,r=>r&&r.ok?resolve(r):reject(new Error(r&&r.error||'本地 AI 操作失败')));try{bridge[method](...args,id);}catch(e){pending.delete(id);reject(e);}});}
function status(){try{return window.StarQuantAndroidBridge?JSON.parse(window.StarQuantAndroidBridge.getStatus()):null;}catch(e){return null;}}
function installUpdatePanel(){const page=$('sqSettingsPage'),grid=page&&page.querySelector('.sq-settings-grid');if(!grid||$('sqUpdatePanel'))return;const p=document.createElement('section');p.id='sqUpdatePanel';p.className='sq-settings-panel sq-settings-wide';p.style.cssText='border:1px solid rgba(111,163,226,.28);background:linear-gradient(145deg,#142640,#0a1423);border-radius:16px;padding:16px;margin:0 0 12px';p.innerHTML='<h3>⬆️ 应用更新</h3><p class=\"sq-settings-desc\">检查 StarQuant 新版本。覆盖安装不会主动清除账号、聊天记录或本地 AI 模型。</p><div class=\"sq-setting-row\"><span>当前版本</span><b id=\"sqCurrentVersion\">检查中…</b></div><p id=\"sqUpdateStatus\" style=\"font-size:12px;color:#9eb2ce;line-height:1.5\">点击检查更新以获取最新版本。</p><button type=\"button\" id=\"sqCheckUpdate\" class=\"btn btn-primary btn-lg\" style=\"width:100%;border-radius:12px\">检查更新</button><button type=\"button\" id=\"sqInstallUpdate\" class=\"btn btn-lg\" style=\"display:none;width:100%;margin-top:8px;border-radius:12px\">下载并安装更新</button>';grid.insertBefore(p,grid.firstChild);const check=$('sqCheckUpdate'),install=$('sqInstallUpdate'),statusText=$('sqUpdateStatus'),version=$('sqCurrentVersion');check.addEventListener('click',async()=>{check.disabled=true;statusText.textContent='正在检查 GitHub 最新版本…';try{const r=await callNative('checkUpdate');version.textContent=r.currentVersion||'未知';if(r.available){statusText.textContent='发现新版本：'+r.latestVersion+'。安装时 Android 会要求你确认。';install.style.display='block';}else{statusText.textContent='目前已经是最新版本。';install.style.display='none';}}catch(e){statusText.textContent='检查失败：'+e.message;}finally{check.disabled=false;}});install.addEventListener('click',async()=>{install.disabled=true;install.textContent='正在下载…';statusText.textContent='正在下载更新，请保持应用开启。';try{const r=await callNative('installUpdate');statusText.textContent='下载完成，已交给 Android 安装程序。请在系统弹窗中确认安装。';install.textContent='已提交安装';}catch(e){statusText.textContent='更新失败：'+e.message;install.disabled=false;install.textContent='重试下载并安装';}});}
function installSettingsAiPanel(){
  const page=$('sqSettingsPage');
  const grid=page&&page.querySelector('.sq-settings-grid');
  if(!grid)return;
  let panel=$('sqNativeAiSettings');
  if(!panel){
    panel=document.createElement('section');
    panel.id='sqNativeAiSettings';
    panel.className='sq-settings-panel sq-settings-wide';
    panel.style.cssText='border:1px solid rgba(111,163,226,.35);background:linear-gradient(145deg,rgba(20,39,64,.96),rgba(10,20,35,.98));border-radius:16px;padding:16px;margin:0 0 12px';
    panel.innerHTML='<h3 style="display:flex;align-items:center;gap:8px">🤖 本地 AI 模型 <span style="margin-left:auto;font-size:9px;color:#8fb9ee;letter-spacing:.1em">ON-DEVICE AI</span></h3><p class="sq-settings-desc">下载模型后即可在 StarQuant 聊天中使用本地 AI。模型保存在本机，无需 API Key。首次下载约 500MB，请连接 Wi-Fi 并保持应用开启。</p><div class="sq-setting-row"><span>模型状态</span><b id="sqNativeAiStatus">正在检查…</b></div><div id="sqNativeAiProgress" style="height:6px;border-radius:99px;background:#24364e;overflow:hidden;margin:10px 0 13px"><i id="sqNativeAiProgressFill" style="display:block;width:0%;height:100%;background:linear-gradient(90deg,#4b9ce8,#8d80ed);border-radius:99px;transition:width .2s"></i></div><button type="button" id="sqNativeAiButton" class="btn btn-primary btn-lg" style="width:100%;border-radius:12px">下载 AI 模型</button><small style="display:block;margin-top:9px;color:#91a5c2;line-height:1.5">模型下载完成后，返回聊天窗口即可使用 AI。若下载中断，可再次点击继续重试。</small>';
    grid.insertBefore(panel,grid.firstChild);
  }
  if(panel.dataset.sqAiBound==='1')return;
  panel.dataset.sqAiBound='1';
  const button=$('sqNativeAiButton'),label=$('sqNativeAiStatus'),fill=$('sqNativeAiProgressFill');
  if(!button||!label)return;
  const refresh=()=>{
    const st=status();
    if(!st){label.textContent='本地 AI 引擎不可用';button.textContent='当前设备暂不支持';button.disabled=true;}
    else if(st.installed){label.textContent='已安装，可在聊天中使用';button.textContent='AI 模型已就绪';button.disabled=true;if(fill)fill.style.width='100%';}
    else{label.textContent='尚未下载模型（约 500MB）';button.textContent='下载 AI 模型';button.disabled=false;}
  };
  button.addEventListener('click',async()=>{
    button.disabled=true;button.textContent='正在启动下载…';label.textContent='正在连接模型服务器，请保持应用开启';
    try{await callNative('downloadModel');label.textContent='模型安装完成，可返回聊天使用';button.textContent='AI 模型已就绪';if(fill)fill.style.width='100%';}
    catch(e){label.textContent='下载失败：'+e.message;button.textContent='重新下载 AI 模型';button.disabled=false;}
  });
  refresh();
}
/* Market-aware local AI context: only read the simulator's own data, never invent quotes. */
function marketContext(){
  const out=[];
  try{
    const rows=typeof window.__GET_MARKET==='function'?window.__GET_MARKET():[];
    if(Array.isArray(rows)&&rows.length){
      out.push('StarQuant应用内模拟行情（非真实交易所实时行情）：');
      rows.slice(0,24).forEach(x=>{
        const price=Number(x.price),pct=Number(x.changePct??x.change);
        out.push([String(x.name||x.id||'标的'),String(x.id||''),Number.isFinite(price)?'RM '+price.toFixed(4):'价格未知',Number.isFinite(pct)?(pct>=0?'+':'')+pct.toFixed(2)+'%':'涨跌幅未知'].filter(Boolean).join(' | '));
      });
    }
  }catch(e){}
  try{
    const news=window.__STARQUANT_NEWS?(typeof window.__STARQUANT_NEWS.getFeed==='function'?window.__STARQUANT_NEWS.getFeed():typeof window.__STARQUANT_NEWS.getLatest==='function'?window.__STARQUANT_NEWS.getLatest():null):null;
    if(news){const list=Array.isArray(news)?news.slice(0,6):[news];list.forEach(n=>{if(n&&n.title)out.push('应用事件：'+String(n.title).slice(0,180)+(n.up===true?'（模拟利好）':n.up===false?'（模拟利空）':''));});}
  }catch(e){}
  try{
    const ev=document.querySelector('#sqEventList,#eventList,#sqEventsList,[data-sq-event-list]');
    if(ev&&ev.innerText)out.push('页面可见事件：'+ev.innerText.slice(0,900));
  }catch(e){}
  return out.length?out.join('\n'):'当前没有读取到明确的行情或事件数据。请用户提供股票名称/代码，不能自行编造价格或事件。';
}
window.__SQ_BUILD_MARKET_CONTEXT=marketContext;

window.__SQ_NATIVE_AI_REPLY=async(question,conversation)=>{const st=status();if(!st||!st.installed)throw new Error('尚未安装本地 AI 模型');const history=(conversation||[]).slice(-11,-1).map(x=>({role:x.role==='user'?'user':'assistant',content:String(x.text||'').slice(0,1800)}));const enriched='【当前StarQuant应用上下文】\\n'+marketContext()+'\\n\\n【用户问题】\\n'+String(question||'');const r=await callNative('generate',enriched,JSON.stringify(history));if(!r.reply)throw new Error('AI 没有返回内容');return r.reply;};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>{installSettingsAiPanel();installUpdatePanel();},{once:true});else{installSettingsAiPanel();installUpdatePanel();}let settingsPanelQueued=false;new MutationObserver(()=>{if(settingsPanelQueued)return;settingsPanelQueued=true;requestAnimationFrame(()=>{settingsPanelQueued=false;if(!$('sqNativeAiSettings'))installSettingsAiPanel();if(!$('sqUpdatePanel'))installUpdatePanel();});}).observe(document.documentElement,{childList:true,subtree:true});


/* V27.7 mobile scroll repair: restore document scrolling and correctly size nested chat/feed scrollers. */
(()=>{
 const style=document.createElement('style');style.id='sq-v277-mobile-scroll-repair';
 style.textContent=`
 html,body{height:auto!important;min-height:100%!important;overflow-x:hidden!important;overflow-y:auto!important;-webkit-overflow-scrolling:touch!important;touch-action:pan-y!important;overscroll-behavior-y:auto!important}
 body{position:relative!important;touch-action:pan-y!important}
 .app{height:auto!important;min-height:100dvh!important;overflow:visible!important;overflow-x:clip!important;touch-action:pan-y!important}
 .app.authenticated{min-height:100dvh!important}
 #sqIGOverlay{touch-action:pan-y!important}
 #sqIGOverlay .sq-ig-content{height:auto!important;min-height:0!important;flex:1 1 0!important;overflow:hidden!important}
 #sqIGOverlay #sqSocialFeedView,#sqIGOverlay #sqChatSupportView,#sqIGOverlay #sqChatGroupView,#sqIGOverlay #sqChatFriendsView{min-height:0!important;min-width:0!important;flex:1 1 0!important}
 #sqIGOverlay #sqSocialFeedList,#sqIGOverlay #sqChatMessages,#sqIGOverlay #sqChatGroupFeed,#sqIGOverlay #sqFriendFeed{height:auto!important;min-height:0!important;max-height:none!important;flex:1 1 0!important;display:flex!important;flex-direction:column!important;align-items:stretch!important;justify-content:flex-start!important;overflow-x:hidden!important;overflow-y:auto!important;-webkit-overflow-scrolling:touch!important;overscroll-behavior-y:contain!important;touch-action:pan-y!important;pointer-events:auto!important}
 #sqIGOverlay #sqChatMessages>.sq-chat-row,#sqIGOverlay #sqFriendFeed>.sq-chat-row,#sqIGOverlay #sqChatGroupFeed>.sq-group-msg,#sqIGOverlay #sqSocialFeedList>.sq-social-post{flex:0 0 auto!important}
 @media(max-width:700px){html,body,.app{overscroll-behavior-y:auto!important}#sqIGOverlay #sqSocialFeedList,#sqIGOverlay #sqChatMessages,#sqIGOverlay #sqChatGroupFeed,#sqIGOverlay #sqFriendFeed{-webkit-overflow-scrolling:touch!important;touch-action:pan-y!important}}
 `;
 document.head.appendChild(style);
})();

/* V27.7 Premium overall polish: exchange rows, hierarchy, touch targets and safe-area layout. */
(()=>{
 const style=document.createElement('style');style.id='sq-v277-overall-upgrade';
 style.textContent=`
 #marketList .mkt{padding:12px 9px!important;margin:5px 0!important;border:1px solid rgba(132,166,211,.13)!important;border-radius:14px!important;background:linear-gradient(110deg,rgba(21,37,58,.72),rgba(11,20,33,.52))!important;gap:9px!important;min-height:64px!important;transition:background .18s,border-color .18s,transform .18s!important}
 #marketList .mkt:active{transform:scale(.992)!important;background:rgba(49,83,125,.28)!important}
 #marketList .mkt .logo{width:40px!important;height:40px!important;border-radius:13px!important;font-size:15px!important}
 #marketList .mkt .mkt-name{font-size:13px!important;font-weight:760!important;letter-spacing:.01em!important}
 #marketList .mkt .mkt-code{font-size:10px!important;opacity:.86}
 #marketList .mkt .mkt-price{width:92px!important}
 #marketList .mkt .mkt-p{font-size:13px!important;font-weight:820!important;letter-spacing:-.015em}
 #marketList .mkt .mkt-c{font-size:10px!important;font-weight:650!important}
 #marketList .mkt .mkt-spark{width:62px!important;opacity:.92}
 #marketList .mkt .market-trade-entry{min-height:36px!important;padding:7px 10px!important;border-radius:10px!important;font-size:11px!important}
 .page-card.is-visible,.sq-settings-panel{animation:sqPanelIn .22s ease-out both}
 @keyframes sqPanelIn{from{opacity:.72;transform:translateY(5px)}to{opacity:1;transform:translateY(0)}}
 .card,.sq-settings-panel,.sq-chat-panel{backface-visibility:hidden}
 .page-tab,.sq-ig-top-tabs button,.sq-chat-compose button,.sq-group-compose button,.sq-friend-compose button{min-height:40px!important}
 #authCard .auth-tabs button{min-height:42px!important}
 #sqIGOverlay .sq-chat-compose input,#sqIGOverlay .sq-group-compose input,#sqIGOverlay .sq-friend-compose input{min-height:44px!important;padding:10px 12px!important}
 #sqIGOverlay .sq-chat-send,#sqIGOverlay .sq-group-compose .sq-chat-send,#sqIGOverlay .sq-friend-compose .sq-chat-send{min-width:54px!important;min-height:42px!important;font-weight:760!important}
 .sq-settings-panel h3{font-size:14px!important;letter-spacing:.01em}
 .sq-settings-panel button{min-height:44px!important;font-weight:740!important}
 .sq-setting-row{min-height:34px!important}
 @media(max-width:420px){#marketList .mkt{gap:7px!important;padding:10px 7px!important}#marketList .mkt .mkt-spark{display:none!important}#marketList .mkt .mkt-price{width:88px!important}#marketList .mkt .market-trade-entry{padding:6px 8px!important}}
 @media(prefers-reduced-motion:reduce){.page-card.is-visible,.sq-settings-panel{animation:none!important}button,.btn{transition:none!important}}
 `;
 document.head.appendChild(style);
})();

/* V27.7 tactile feedback + premium virtual top-up checkout */
(()=>{
 const style=document.createElement('style');style.id='sq-v277-tactile-checkout';
 style.textContent=`
 button,.btn,[role="button"],.amt-item,.pay-item,.page-tab,.sq-home-quick-item{-webkit-tap-highlight-color:transparent;touch-action:manipulation;transition:transform .14s cubic-bezier(.2,.8,.2,1),filter .14s,box-shadow .14s,border-color .14s!important}
 button:active,.btn:active,[role="button"]:active,.amt-item:active,.pay-item:active,.page-tab:active,.sq-home-quick-item:active{transform:scale(.975)!important;filter:brightness(1.13)!important}
 button:focus-visible,.btn:focus-visible{outline:2px solid rgba(111,174,255,.9)!important;outline-offset:3px}
 #payMask .modal{max-width:460px!important;width:min(460px,calc(100vw - 24px))!important;padding:clamp(17px,4vw,24px)!important;border:1px solid rgba(126,174,236,.28)!important;border-radius:24px!important;background:radial-gradient(ellipse at 12% 0%,rgba(61,125,190,.2),transparent 42%),linear-gradient(155deg,#14243a,#0a1220 72%)!important;box-shadow:0 30px 100px rgba(0,0,0,.68),inset 0 1px rgba(255,255,255,.08)!important}
 #payMask .pay-head{padding-bottom:14px!important;border-bottom:1px solid rgba(157,185,224,.13)!important}
 #payMask .pay-ico{width:48px!important;height:48px!important;border-radius:15px!important;box-shadow:0 9px 24px rgba(0,0,0,.24),inset 0 1px rgba(255,255,255,.3)!important}
 #payMask .pay-title{font-size:16px!important;font-weight:850!important;letter-spacing:.01em}
 #payMask .pay-subtitle{font-size:10px!important;letter-spacing:.08em!important}
 #payMask .pay-amount{margin:15px 0 10px!important;padding:14px 15px!important;border:1px solid rgba(103,161,229,.2)!important;border-radius:16px!important;background:linear-gradient(120deg,rgba(57,120,190,.16),rgba(100,86,181,.11))!important}
 #payMask .pay-amount>b{font-size:26px!important;letter-spacing:-.03em!important;color:#d9eaff!important}
 #sqPayOrderSummary{display:grid;gap:0;margin:10px 0 13px;padding:4px 13px;border:1px solid rgba(142,173,216,.15);border-radius:14px;background:rgba(255,255,255,.025)}
 #sqPayOrderSummary .sq-pay-row{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:10px 0;border-bottom:1px solid rgba(142,173,216,.09);font-size:11px;color:#91a6c3}
 #sqPayOrderSummary .sq-pay-row:last-child{border-bottom:0}
 #sqPayOrderSummary b{color:#e4edfb;font-size:11px;text-align:right;overflow-wrap:anywhere}
 #sqPayOrderSummary .sq-pay-local{display:flex;align-items:center;gap:7px;padding:10px 0 8px;color:#8edcc6;font-size:10px;line-height:1.5}
 #sqPayOrderSummary .sq-pay-local i{width:7px;height:7px;border-radius:50%;background:#49c99d;box-shadow:0 0 10px #49c99d;flex:none}
 #payMask .qr-wrap{margin:10px auto 12px!important;width:min(100%,250px)!important;padding:10px!important;border-radius:18px!important;border:1px solid rgba(143,177,224,.18)!important;background:linear-gradient(145deg,#f8fbff,#dfe9f6)!important;box-shadow:0 12px 34px rgba(0,0,0,.22)!important}
 #payMask #payQrArt{width:100%!important;height:auto!important;max-width:220px!important;border-radius:9px!important}
 #payMask .pay-meta{display:flex!important;justify-content:space-between!important;gap:10px!important;flex-wrap:wrap!important;margin:10px 0 14px!important;font-size:10px!important;color:#91a6c3!important}
 #payMask .pay-meta b{color:#dce8f8!important;font-variant-numeric:tabular-nums}
 #payMask #payConfirm{min-height:50px!important;border-radius:14px!important;font-size:14px!important;font-weight:850!important;letter-spacing:.02em!important;background:linear-gradient(110deg,#247fc0,#477fe0 58%,#7567d8)!important;box-shadow:0 12px 28px rgba(50,112,197,.25),inset 0 1px rgba(255,255,255,.22)!important}
 #payMask #payCancel{min-height:44px!important;border-radius:13px!important}
 #payMask .pay-state{border-radius:12px!important}
 .page-card[data-pages~="deposit"] .balance-line{padding:16px!important;border-radius:16px!important;background:radial-gradient(circle at 90% 10%,rgba(100,174,245,.2),transparent 42%),linear-gradient(120deg,rgba(50,112,173,.18),rgba(105,84,176,.12))!important}
 .page-card[data-pages~="deposit"] #btnRecharge{min-height:50px!important;border-radius:14px!important;font-size:14px!important;font-weight:850!important;letter-spacing:.02em!important}
 .page-card[data-pages~="deposit"] .amt-item{border-radius:14px!important;min-height:62px!important}
 .page-card[data-pages~="deposit"] .amt-item.active{box-shadow:0 0 0 1px rgba(104,168,255,.55),0 12px 26px rgba(50,113,196,.16)!important}
 @media(prefers-reduced-motion:reduce){button,.btn,[role="button"],.amt-item,.pay-item,.page-tab,.sq-home-quick-item{transition:none!important}}
 `;
 document.head.appendChild(style);
 // Short Android haptic tick on deliberate taps; silently skip unsupported devices.
 let lastPulse=0;
 document.addEventListener('pointerdown',e=>{
  const target=e.target&&e.target.closest&&e.target.closest('button,.btn,[role="button"],.amt-item,.pay-item,.page-tab,.sq-home-quick-item');
  if(!target||target.disabled||target.getAttribute('aria-disabled')==='true')return;
  const now=Date.now();if(now-lastPulse<65)return;lastPulse=now;
  try{if(navigator.vibrate)navigator.vibrate(9);}catch(_){}
 },{capture:true,passive:true});
 const mask=document.getElementById('payMask');
 if(mask){
  const enhance=()=>{
   if(!mask.classList.contains('show'))return;
   const amount=document.getElementById('payAmount'),name=document.getElementById('payTipName'),order=document.getElementById('payOrderNo');
   const method=document.getElementById('payName');
   const modal=mask.querySelector('.modal');
   if(!modal||!amount)return;
   let summary=document.getElementById('sqPayOrderSummary');
   if(!summary){summary=document.createElement('section');summary.id='sqPayOrderSummary';amount.parentElement.insertAdjacentElement('afterend',summary);}
   const methodName=(method&&method.textContent.trim())||(name&&name.textContent.trim())||'已选支付方式';
   const orderNo=order&&order.textContent.trim()||'生成中';
   const amt=amount.textContent.trim()||'RM 0.00';
   summary.innerHTML='<div class="sq-pay-row"><span>支付渠道</span><b></b></div><div class="sq-pay-row"><span>本次金额</span><b></b></div><div class="sq-pay-row"><span>订单编号</span><b></b></div><div class="sq-pay-local"><i></i><span>本地虚拟充值体验 · 不会连接银行、不会真实扣款</span></div>';
   const vals=summary.querySelectorAll('.sq-pay-row b');if(vals[0])vals[0].textContent=methodName.replace(/收银台/g,'').trim();if(vals[1])vals[1].textContent=amt;if(vals[2])vals[2].textContent=orderNo;
   const confirm=document.getElementById('payConfirm');if(confirm&&!confirm.disabled)confirm.textContent='确认并入账 · 虚拟体验';
  };
  new MutationObserver(enhance).observe(mask,{attributes:true,attributeFilter:['class']});
  const payName=document.getElementById('payName'),payAmount=document.getElementById('payAmount'),payOrder=document.getElementById('payOrderNo');
  [payName,payAmount,payOrder].filter(Boolean).forEach(el=>new MutationObserver(enhance).observe(el,{childList:true,subtree:true,characterData:true}));
  enhance();
 }
})();

})();