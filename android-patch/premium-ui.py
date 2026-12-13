from pathlib import Path
import sys

root = Path(sys.argv[1])
html_file = root / "app" / "src" / "main" / "assets" / "index.html"
html = html_file.read_text(encoding="utf-8")

if 'id="sq-v32-premium-redesign"' not in html:
    css = r"""
<style id="sq-v32-premium-redesign">
:root{
 --sq-ink:#09111e;--sq-panel:#101c2c;--sq-panel2:#142238;--sq-line:rgba(146,174,213,.17);
 --sq-text:#e8f0fb;--sq-muted:#8fa2bc;--sq-blue:#4d9cff;--sq-cyan:#55d7cb;
 --sq-green:#20c997;--sq-red:#f16d82;--sq-gold:#e8c27a;
}
*{box-sizing:border-box}
html{background:#07101b!important}
body{background:radial-gradient(ellipse at 50% -12%,#1b3553 0%,#0b1625 42%,#070d16 100%)!important;color:var(--sq-text)!important;font-family:Inter,"SF Pro Display",Roboto,"Noto Sans SC",sans-serif!important;letter-spacing:.01em}
header,.topbar,.app-header{background:rgba(8,17,29,.94)!important;border-bottom:1px solid var(--sq-line)!important;box-shadow:0 8px 30px #02071155!important;backdrop-filter:blur(18px)}
.brand-name,.sq-auth-brand-name{letter-spacing:.08em!important;font-weight:850!important}
.brand-logo,.sq-auth-emblem{background:linear-gradient(145deg,#397fbd,#6455a8)!important;box-shadow:0 8px 26px #397fbd40!important}
.brand-sub,.sq-auth-brand-en{letter-spacing:.14em!important;color:#8faed1!important}
.card,.page-card,.sqg-panel,.sq-settings-panel,.v9-panel,.detail-info-panel,.detail-chart-card,.sq-event-feature{
 background:linear-gradient(155deg,rgba(20,35,55,.96),rgba(12,23,38,.97))!important;
 border:1px solid var(--sq-line)!important;border-radius:16px!important;
 box-shadow:0 14px 36px rgba(0,0,0,.18),inset 0 1px rgba(255,255,255,.025)!important;
 color:var(--sq-text)!important
}
.card-title,.sq-panel-title,.v9-panel-head b,.detail-panel-title,.sqg-panel-head b{color:#edf4ff!important;font-weight:750!important;letter-spacing:.015em}
small,.muted,.sq-settings-desc,.detail-chart-heading span,.sq-page-intro-kicker{color:var(--sq-muted)!important}
input,select,textarea,.input{
 background:#0b1727!important;border:1px solid rgba(139,169,210,.22)!important;
 color:#edf4ff!important;border-radius:11px!important;min-height:42px;
 box-shadow:inset 0 1px 2px #0003!important
}
input::placeholder,textarea::placeholder{color:#7186a2!important}
input:focus,select:focus,textarea:focus{outline:none!important;border-color:#5ba4ed!important;box-shadow:0 0 0 3px #4c9bea20!important}
button,.btn{font-family:inherit!important;transition:background .18s ease,border-color .18s ease,transform .18s ease,box-shadow .18s ease}
button:active,.btn:active{transform:translateY(1px)}
.btn-primary,.btn-main,.primary,.sqg-btn{
 background:linear-gradient(135deg,#277ec0,#5368c8)!important;border:1px solid #74a9e6!important;
 color:#fff!important;border-radius:11px!important;box-shadow:0 8px 22px #2d77bf30!important
}
.btn-ghost,.btn-sm,.page-tab{border-radius:10px!important}
#pageNav,.page-nav{
 background:rgba(9,18,31,.97)!important;border:1px solid var(--sq-line)!important;
 border-radius:15px!important;box-shadow:0 18px 50px #0008!important
}
.page-tab{background:transparent!important;color:#9eb1ca!important;border:1px solid transparent!important;padding:9px 12px!important}
.page-tab.active{background:linear-gradient(135deg,#1d4168,#30345f)!important;border-color:#527eae!important;color:#fff!important}
#authCard{
 max-width:520px;margin:26px auto 20px!important;padding:22px!important;
 background:linear-gradient(150deg,rgba(18,34,54,.98),rgba(9,19,32,.99))!important;
 border:1px solid rgba(121,163,214,.28)!important;border-radius:20px!important;
 box-shadow:0 24px 70px #0006,inset 0 1px #ffffff0b!important
}
#authCard .sq-auth-brand{padding:4px 2px 20px!important;border-bottom:1px solid var(--sq-line)!important;margin-bottom:18px!important}
#authCard .sq-auth-secure{font-size:9px!important;letter-spacing:.14em!important;color:#8faed1!important}
#authCard .auth-tabs{background:#0b1727!important;border:1px solid var(--sq-line)!important;border-radius:12px!important;padding:4px!important}
#authCard .auth-tab{border-radius:9px!important;color:#91a6c1!important}
#authCard .auth-tab.active{background:#1d4168!important;color:white!important;box-shadow:0 4px 12px #0003!important}
#authCard .auth-field{margin:10px 0!important}
#authCard #authSubmit{width:100%!important;min-height:46px!important;font-weight:800!important;letter-spacing:.08em!important}
#authCard .auth-row{color:#90a4bd!important}
.sq-promo-card{border:1px solid rgba(127,169,218,.22)!important;border-radius:18px!important;box-shadow:0 16px 38px #0003!important}
.sq-promo-card:first-child{background:linear-gradient(115deg,#102d49,#174d6c 62%,#273c67)!important}
.sq-promo-card.alt{background:linear-gradient(115deg,#1b294b,#36305f 62%,#243e5b)!important}
.sq-promo-title{font-weight:850!important;letter-spacing:.015em!important}
.sq-home-quick-item{background:rgba(18,34,54,.88)!important;border:1px solid var(--sq-line)!important;border-radius:13px!important}
.sq-home-quick-item b{color:#dce9fa!important}
.mkt,.market-row,.sq-market-row{border-bottom:1px solid rgba(143,169,205,.11)!important}
.mkt:hover,.market-row:hover{background:rgba(70,132,195,.09)!important}
.trade-name,.detail-asset-name{color:#edf4ff!important}
.detail-quote-price{color:#f4f8ff!important;font-variant-numeric:tabular-nums}
.detail-chart-card{background:linear-gradient(155deg,#0d1a2b,#0a1422)!important}
.detail-action{border:1px solid rgba(255,255,255,.08)!important;box-shadow:0 8px 24px #0003!important}
.detail-action.buy{background:linear-gradient(135deg,#087e69,#13a987)!important}
.detail-action.sell{background:linear-gradient(135deg,#a83250,#d84e6c)!important}
.sqg-hero{border:1px solid #79a9df35!important;box-shadow:0 15px 38px #0003!important}
.sqg-kpis>div,.sqg-panel,.v9-kpi,.v9-index{background:rgba(15,29,47,.88)!important;border-color:var(--sq-line)!important;color:#e8f0fb!important}
.sqg-kpis b,.v9-kpi b,.v9-index b,.sqg-news-item b,.sqg-list-item b{color:#e8f0fb!important}
.sqg-ai-text,.sqg-news-item p{color:#a7b8cd!important}
.sq-settings-panel label,.sq-setting-row span,.sq-settings-panel h3{color:#dce8f7!important}
table{border-color:var(--sq-line)!important}
th{color:#9fb5d0!important;background:#12243a!important}
td{border-color:rgba(143,169,205,.12)!important;color:#dce8f7!important}
hr,.divider{border-color:var(--sq-line)!important}
.sq-pl-up,.news-up,.up{color:var(--sq-green)!important}
.sq-pl-down,.news-down,.down{color:var(--sq-red)!important}
.badge,.tag,.pill{border-radius:999px!important}
@media(max-width:600px){
 body{padding-bottom:env(safe-area-inset-bottom)!important}
 #authCard{margin:16px 0 14px!important;padding:17px!important;border-radius:17px!important}
 .sq-promo-card{min-height:145px!important}
 .page-card,.card{border-radius:14px!important}
 .btn,.page-tab{min-height:38px}
}
@media(prefers-reduced-motion:reduce){*,*::before,*::after{animation-duration:.01ms!important;transition-duration:.01ms!important;scroll-behavior:auto!important}}
</style>
<script id="sq-v32-login-cleanup">
(()=> {
 const clean=()=>{
  const auth=document.getElementById('authCard');
  if(!auth)return;
  auth.querySelectorAll('button,a,[role="button"]').forEach(el=>{
   const label=((el.innerText||el.textContent||'')+' '+(el.getAttribute('aria-label')||'')).trim();
   if(/\bV\s*\d{1,2}\b|版本\s*\d+|快捷键|快捷入口/i.test(label))el.remove();
  });
 };
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',clean,{once:true});else clean();
})();
</script>
"""
    if "</body>" not in html:
        raise SystemExit("Missing body close; refusing to patch")
    html = html.replace("</body>", css + "\n</body>", 1)
    html_file.write_text(html, encoding="utf-8")
    print("Applied StarQuant premium dark-finance visual system and login cleanup.")
else:
    print("Premium visual patch already present; no duplicate injected.")
