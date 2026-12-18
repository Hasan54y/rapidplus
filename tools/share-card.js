// The picture shown when the home page is shared: light and quiet, the app icon with what it offers round it.
// Used by og.js for assets/og/home.jpg and assets/og-image.png.
'use strict';

const chip = (label, colour, x, y) => `<div class="chip" style="left:${x}px;top:${y}px"><i style="background:${colour}"></i>${label}</div>`;

module.exports = icon => `<!doctype html><html><head><meta charset="utf-8">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@500;600;700;800&display=block">
<style>
*{margin:0;padding:0;box-sizing:border-box}
body{width:1200px;height:630px;overflow:hidden;position:relative;color:#16121c;font-family:'Plus Jakarta Sans',Segoe UI,sans-serif;
  background:radial-gradient(620px 460px at 76% 48%,rgba(255,120,60,.14),transparent 70%),linear-gradient(180deg,#fffdfb,#fff3ea)}
.orbit{position:absolute;left:0;top:0}
.brand{position:absolute;left:84px;top:66px;display:flex;align-items:center;gap:13px;font-size:28px;font-weight:800;letter-spacing:-.6px}
.brand img{width:46px;height:46px;border-radius:13px}
b{color:#ff5a3c}
.copy{position:absolute;left:84px;top:196px;width:600px}
h1{font-size:70px;line-height:1.1;letter-spacing:-2.6px;font-weight:800}
p{margin-top:24px;font-size:24px;line-height:1.55;font-weight:500;color:#6d6877;width:520px}
.url{position:absolute;left:84px;bottom:60px;font-size:20px;font-weight:600;color:#9a95a3}
.icon{position:absolute;left:792px;top:197px;width:236px;height:236px;border-radius:58px;box-shadow:0 44px 70px -30px rgba(240,80,50,.45),0 0 0 14px rgba(255,255,255,.75),0 0 0 15px rgba(22,18,28,.05)}
.chip{position:absolute;display:flex;align-items:center;gap:11px;padding:13px 22px 13px 18px;border-radius:99px;background:#fff;border:1px solid #f0e2d6;
  font-size:19px;font-weight:700;box-shadow:0 18px 30px -20px rgba(60,20,10,.22)}
.chip i{width:11px;height:11px;border-radius:50%}
</style></head><body>
<svg class="orbit" width="1200" height="630" viewBox="0 0 1200 630" fill="none" stroke="#ff7a3c">
  <circle cx="910" cy="315" r="204" stroke-opacity=".18" stroke-width="1.5"/><circle cx="910" cy="315" r="292" stroke-opacity=".09" stroke-width="1.5"/></svg>
<img class="icon" src="${icon}">
${chip('Profiles', '#e4472f', 706, 118)}${chip('Ad blocker', '#f08a1c', 968, 150)}${chip('Your proxy', '#d9a007', 690, 466)}${chip('Passwords', '#c2410c', 964, 492)}
<div class="brand"><img src="${icon}"><span>Rapid<b>+</b></span></div>
<div class="copy"><h1>Browse faster.<br>Stay <b>private</b>.</h1><p>A free browser for Android and Windows, with a separate profile for every account.</p></div>
<div class="url">rapidplusbrowser.online</div>
</body></html>`;
