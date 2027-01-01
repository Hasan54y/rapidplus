/* New Year 2027 special: fireworks and a footer greeting.
   Temporary. It switches itself off on 8 January 2027 (00:00, Bangladesh time),
   so nothing has to be removed by hand for it to stop. */
(function () {
  'use strict';
  var END = Date.UTC(2027, 0, 7, 18, 0, 0); // 8 Jan 2027, 00:00 in UTC+6
  if (Date.now() >= END) return;

  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- footer greeting ---------- */
  var css = document.createElement('style');
  css.textContent =
    '.nyg{display:flex;align-items:center;justify-content:center;gap:14px;flex-wrap:wrap;text-align:center;margin:0 auto 34px;padding:16px 22px;border-radius:999px;' +
    'background:linear-gradient(#0d0d10,#060607);border:1px solid rgba(255,255,255,.12);box-shadow:inset 0 1px 0 rgba(255,255,255,.08);max-width:760px}' +
    '.nyg b{font-size:20px;font-weight:800;letter-spacing:-.02em;background:linear-gradient(90deg,#f0384a,#ffb612 50%,#5a9bff);-webkit-background-clip:text;background-clip:text;color:transparent}' +
    '.nyg span{font-size:14.5px;color:#a3a3aa}' +
    '.nyg i{width:7px;height:7px;border-radius:50%;background:#ffb612;box-shadow:0 0 12px 2px rgba(255,182,18,.7);animation:nytw 2.4s ease-in-out infinite}' +
    '.nyg i:nth-of-type(2){background:#5a9bff;box-shadow:0 0 12px 2px rgba(90,155,255,.7);animation-delay:1.2s}' +
    '@keyframes nytw{0%,100%{opacity:.35;transform:scale(.7)}50%{opacity:1;transform:scale(1.15)}}' +
    '@media(max-width:560px){.nyg{border-radius:22px;padding:16px;gap:8px 12px}.nyg b{font-size:18px}}' +
    '@media(prefers-reduced-motion:reduce){.nyg i{animation:none}}' +
    '#nyhello{position:fixed;inset:0;display:flex;align-items:center;justify-content:center;pointer-events:none;z-index:2147482999;animation:nyin .7s cubic-bezier(.2,.8,.2,1) both;text-align:center;padding:0 16px}' +
    '#nyhello div{display:flex;flex-direction:column;align-items:center;gap:6px}' +
    '#nyhello b{font-size:clamp(40px,9vw,118px);font-weight:900;letter-spacing:-.04em;line-height:1;background:linear-gradient(180deg,#fff,#a9a9b3);-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 6px 40px rgba(0,0,0,.9))}' +
    '#nyhello span{font-size:clamp(34px,7vw,92px);font-weight:900;letter-spacing:-.03em;line-height:1;background:linear-gradient(90deg,#f0384a,#ffb612 50%,#5a9bff);-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 6px 40px rgba(0,0,0,.9))}' +
    '#nyhello.out{animation:nyout .9s ease forwards}' +
    '@keyframes nyin{from{opacity:0;transform:scale(.92) translateY(14px)}to{opacity:1;transform:none}}' +
    '@keyframes nyout{to{opacity:0;transform:scale(1.04)}}' +
    '#nyfx{position:fixed;left:0;top:0;width:100%;height:100%;pointer-events:none;z-index:2147483000}';
  document.head.appendChild(css);

  function greet() {
    var w = document.querySelector('footer.ft > .wrap, footer.bfoot > .wrap');
    if (!w || w.querySelector('.nyg')) return;
    var d = document.createElement('div');
    d.className = 'nyg';
    d.innerHTML = '<i aria-hidden="true"></i><b>Happy New Year 2027</b><span>Thank you for browsing with Rapid+. Here is to a safe and private year.</span><i aria-hidden="true"></i>';
    w.insertBefore(d, w.firstChild);
  }
  greet();

  if (reduce) return;

  /* ---------- fireworks ---------- */
  var cv = document.createElement('canvas');
  cv.id = 'nyfx';
  cv.setAttribute('aria-hidden', 'true');
  document.body.appendChild(cv);
  var cx = cv.getContext('2d');
  var W = 0, H = 0, dpr = 1;
  function size() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = innerWidth; H = innerHeight;
    cv.width = W * dpr; cv.height = H * dpr;
    cx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  size();
  addEventListener('resize', size);

  var COLORS = ['#f0384a', '#5a9bff', '#ffb612', '#ffffff', '#ffd76a', '#ff7a88', '#8fc0ff'];
  var small = W < 700;
  var rockets = [], sparks = [];
  var running = false, stopAt = 0, timer = 0;

  function rnd(a, b) { return a + Math.random() * (b - a); }
  function pick(a) { return a[(Math.random() * a.length) | 0]; }

  function launch(x) {
    rockets.push({
      x: x == null ? rnd(W * 0.12, W * 0.88) : x,
      y: H + 10,
      ty: rnd(H * 0.12, H * 0.5),
      vy: -rnd(H * 0.014, H * 0.019) - 4,
      color: pick(COLORS)
    });
    kick();
  }

  function burst(x, y, color) {
    var n = small ? 46 : 78, kind = Math.random();
    var c2 = Math.random() < 0.5 ? pick(COLORS) : color;
    var speed = rnd(2.4, 4.6) * (small ? 0.8 : 1);
    for (var i = 0; i < n; i++) {
      var a = (i / n) * Math.PI * 2, s = speed;
      if (kind > 0.45) s = speed * rnd(0.25, 1);            // full sphere
      else s = speed * (i % 2 ? 1 : 0.62);                  // two rings
      sparks.push({
        x: x, y: y, vx: Math.cos(a) * s, vy: Math.sin(a) * s,
        life: 1, decay: rnd(0.009, 0.016),
        color: i % 3 === 0 ? c2 : color, r: rnd(1.1, 2.1)
      });
    }
  }

  function frame() {
    cx.globalCompositeOperation = 'destination-out';
    cx.fillStyle = 'rgba(0,0,0,0.22)';
    cx.fillRect(0, 0, W, H);
    cx.globalCompositeOperation = 'lighter';

    for (var i = rockets.length - 1; i >= 0; i--) {
      var r = rockets[i];
      r.y += r.vy; r.vy *= 0.985;
      cx.fillStyle = r.color;
      cx.beginPath(); cx.arc(r.x, r.y, 2, 0, 6.3); cx.fill();
      if (r.y <= r.ty || r.vy > -1.2) { burst(r.x, r.y, r.color); rockets.splice(i, 1); }
    }
    for (var j = sparks.length - 1; j >= 0; j--) {
      var p = sparks[j];
      p.vx *= 0.985; p.vy = p.vy * 0.985 + 0.045;
      p.x += p.vx; p.y += p.vy; p.life -= p.decay;
      if (p.life <= 0) { sparks.splice(j, 1); continue; }
      cx.globalAlpha = p.life;
      cx.fillStyle = p.color;
      cx.beginPath(); cx.arc(p.x, p.y, p.r, 0, 6.3); cx.fill();
    }
    cx.globalAlpha = 1;

    if (rockets.length || sparks.length) requestAnimationFrame(frame);
    else { running = false; cx.clearRect(0, 0, W, H); }
  }
  function kick() {
    if (running || document.hidden) return;
    running = true; requestAnimationFrame(frame);
  }

  // opening show: fireworks and a big greeting, once per visit, then everything vanishes
  var seen = false;
  try { seen = sessionStorage.getItem('rp-ny27') === '1'; sessionStorage.setItem('rp-ny27', '1'); } catch (e) {}

  function intro() {
    var o = document.createElement('div');
    o.id = 'nyhello';
    o.setAttribute('aria-hidden', 'true');
    o.innerHTML = '<div><b>Happy New Year</b><span>2027</span></div>';
    document.body.appendChild(o);
    var t0 = Date.now(), total = 5200;
    (function next() {
      var age = Date.now() - t0;
      if (age > total - 900 || document.hidden) return;
      launch();
      if (Math.random() < 0.6) setTimeout(launch, 180);
      setTimeout(next, rnd(380, 720));
    })();
    setTimeout(function () { o.classList.add('out'); }, total - 900);
    setTimeout(function () { if (o.parentNode) o.parentNode.removeChild(o); }, total);
  }
  if (!seen) setTimeout(intro, 500);

  // after that, a click or tap anywhere makes fireworks burst right under the cursor
  addEventListener('pointerdown', function (e) {
    if (e.target.closest && e.target.closest('input,textarea,select')) return;
    burst(e.clientX, e.clientY, pick(COLORS));
    kick();
  }, { passive: true });

  document.addEventListener('visibilitychange', function () {
    if (!document.hidden && (rockets.length || sparks.length)) kick();
  });
})();
