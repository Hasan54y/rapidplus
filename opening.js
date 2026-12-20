// The home page opening: a fine line draws the logo, colour settles in, then the logo glides to its place in the header.
(function () {
  var root = document.documentElement;
  if (!root.classList.contains('opening')) return;
  var D = 'M356.0 87.4A196 196 0 0 1 425.7 354.0A81 81 0 0 1 285.4 273.0L285.7 272.5 286.1 272.0 286.4 271.5 286.7 271.0 287.0 270.5 287.3 270.0 287.7 269.4 288.0 268.9 288.4 268.4 288.8 267.9 289.1 267.4 289.5 266.9 289.9 266.4 290.3 265.8 290.7 265.3 291.1 264.8 291.5 264.2 292.0 263.6 292.4 263.1 292.8 262.5 293.3 261.9 293.7 261.3 294.2 260.7 294.7 260.1 295.2 259.4 295.6 258.8 296.1 258.1 296.6 257.4 297.1 256.7 297.6 256.0 298.1 255.3 298.6 254.5 299.1 253.7 299.6 252.9 300.1 252.1 300.7 251.3 301.2 250.5 301.7 249.6 302.2 248.7 302.7 247.8 303.2 246.8 303.7 245.9 304.2 244.9 304.6 243.9 305.1 242.8 305.6 241.8 306.0 240.7 306.5 239.6 306.9 238.5 307.4 237.3 307.8 236.1 308.2 234.9 308.6 233.7 308.9 232.4 309.3 231.1 309.6 229.8 310.0 228.5 310.3 227.1 310.5 225.8 310.8 224.4 311.0 222.9 311.2 222.0A10 10 0 0 1 314.9 215.5A95 95 0 0 0 341.8 100.3A10 10 0 0 1 356.0 87.4Z';
  var cv = document.createElement('canvas'), c = cv.getContext('2d');
  if (!c || !window.Path2D) { root.classList.remove('opening'); return; }
  cv.setAttribute('aria-hidden', 'true');
  cv.style.cssText = 'position:fixed;left:0;top:0;width:100%;height:100%;z-index:2147483647;touch-action:none';

  var BLADE = new Path2D(D), TAU = Math.PI * 2, LENGTH = 2.95;
  var FACE = [['#ff6a5c', '#f0384a'], ['#5a9bff', '#2f6bff'], ['#ffd84d', '#ffb612']], LINE = ['255,80,90', '70,140,255', '255,196,40'];
  var clamp = function (x) { return Math.max(0, Math.min(1, x)); };
  var span = function (t, a, b) { return clamp((t - a) / (b - a)); };
  var lerp = function (a, b, k) { return a + (b - a) * k; };
  var smooth = function (x) { return x * x * x * (x * (x * 6 - 15) + 10); };
  var out3 = function (x) { return 1 - Math.pow(1 - x, 3); }, out5 = function (x) { return 1 - Math.pow(1 - x, 5); };

  var path = document.createElementNS('http://www.w3.org/2000/svg', 'path'); path.setAttribute('d', D);
  var len = path.getTotalLength(), pts = [];
  for (var k = 0; k <= 600; k++) { var q = path.getPointAtLength(len * k / 600); pts.push([q.x - 256, q.y - 256]); }

  function blade(i, x, y, R, alpha, turn, shine) {
    c.save(); c.globalAlpha = alpha; c.translate(x, y); c.rotate(turn); c.scale(R / 196, R / 196); c.rotate(i * TAU / 3); c.translate(-256, -256);
    var g = c.createLinearGradient(250, 60, 440, 340); g.addColorStop(0, FACE[i][0]); g.addColorStop(1, FACE[i][1]);
    c.fillStyle = g; c.fill(BLADE);
    if (shine !== null) {
      c.clip(BLADE);
      var p = -200 + shine * 900, l = c.createLinearGradient(p, 0, p + 170, 90);
      l.addColorStop(0, 'rgba(255,255,255,0)'); l.addColorStop(.5, 'rgba(255,255,255,.7)'); l.addColorStop(1, 'rgba(255,255,255,0)');
      c.fillStyle = l; c.fillRect(0, 0, 512, 512);
    }
    c.restore();
  }

  function draw(t) {
    var px = Math.min(window.devicePixelRatio || 1, 2), w = Math.round(cv.clientWidth * px), h = Math.round(cv.clientHeight * px);
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    c.clearRect(0, 0, w, h);
    var cx = w / 2, mid = h * .45, R = Math.min(h * .17, w * .2);
    var go = smooth(span(t, 2.15, 2.95)), away = span(t, 2.2, 2.85);

    c.save(); c.globalAlpha = 1 - smooth(away);   // the dark sheet thins away to show the page
    c.fillStyle = '#100c0b'; c.fillRect(0, 0, w, h);
    var gr = Math.min(w, h) * .75, g = c.createRadialGradient(cx, mid, 0, cx, mid, gr), a0 = .2 * smooth(span(t, 0, 1.4));
    g.addColorStop(0, 'rgba(120,74,52,' + a0 + ')'); g.addColorStop(1, 'rgba(120,74,52,0)');
    c.fillStyle = g; c.fillRect(cx - gr, mid - gr, gr * 2, gr * 2);
    c.restore();

    var mark = document.querySelector('.brand img'), r = mark && mark.getBoundingClientRect();
    var home = r && r.width ? { x: (r.left + r.width / 2) * px, y: (r.top + r.height / 2) * px, R: r.width * px * .494 } : { x: cx, y: mid, R: R };
    var x = lerp(cx, home.x, go), y = lerp(mid, home.y, go), rad = lerp(R, home.R, go);
    var turn = -(1 - out5(span(t, 0, 2))) * 1.05;

    var drawn = smooth(span(t, .1, 1.15)), line = 1 - smooth(span(t, 1.05, 1.55));
    if (drawn > 0 && line > 0) for (var i = 0; i < 3; i++) {
      var ang = i * TAU / 3 + turn, ca = Math.cos(ang), sa = Math.sin(ang), u = rad / 196;
      c.beginPath();
      for (var n = 0; n <= Math.round(drawn * 600); n++) {
        var qx = x + (pts[n][0] * ca - pts[n][1] * sa) * u, qy = y + (pts[n][0] * sa + pts[n][1] * ca) * u;
        if (n) c.lineTo(qx, qy); else c.moveTo(qx, qy);
      }
      c.lineCap = c.lineJoin = 'round'; c.strokeStyle = 'rgba(' + LINE[i] + ',' + line + ')'; c.lineWidth = 1.7 * px; c.stroke();
    }
    var fill = smooth(span(t, .85, 1.55));
    if (fill > 0) for (var j = 0; j < 3; j++) blade(j, x, y, rad, fill, turn, t > 1.45 && t < 2.15 ? smooth(span(t, 1.45, 2.15)) : null);

    var a = smooth(span(t, 1.15, 1.75)) * (1 - smooth(span(t, 2.1, 2.4)));
    if (a > 0) {
      var size = R * .3, text = 'Rapid+ Browser', gap = size * (.02 + .16 * (1 - out3(span(t, 1.15, 2.1)))), total = -gap, m;
      c.save(); c.globalAlpha = a; c.font = '700 ' + size + 'px "Plus Jakarta Sans", system-ui, sans-serif'; c.textBaseline = 'middle'; c.textAlign = 'left';
      for (m = 0; m < text.length; m++) total += c.measureText(text[m]).width + gap;
      var tx = cx - total / 2, ty = mid + R * 1.62 + (1 - a) * size * .35;
      for (m = 0; m < text.length; m++) { c.fillStyle = text[m] === '+' ? '#ff6a00' : '#f7f1ec'; c.fillText(text[m], tx, ty); tx += c.measureText(text[m]).width + gap; }
      c.restore();
    }
  }

  var frame, safety, over = false, events = ['pointerdown', 'keydown', 'wheel', 'touchmove'];
  function headerLogo(show) { var m = document.querySelector('.brand img'); if (m) m.style.visibility = show ? '' : 'hidden'; }
  function end() {
    if (over) return; over = true;
    cancelAnimationFrame(frame); clearTimeout(safety); headerLogo(true); cv.remove();
    events.forEach(function (e) { window.removeEventListener(e, skip, true); });
  }
  function skip() {   // one tap, key or scroll: fade out at once
    cancelAnimationFrame(frame); headerLogo(true);
    cv.style.transition = 'opacity .2s'; cv.style.opacity = '0'; cv.style.pointerEvents = 'none';
    setTimeout(end, 220);
  }
  function start() {
    if (performance.now() > 3800) return root.classList.remove('opening');   // very slow connection: show the page, not a show
    try {
      document.body.appendChild(cv); draw(0); headerLogo(false); root.classList.remove('opening');
      if (document.fonts) document.fonts.load('700 40px "Plus Jakarta Sans"', 'Rapid+ Browser').catch(function () {});
      events.forEach(function (e) { window.addEventListener(e, skip, { capture: true, passive: true }); });
      var t0 = null;
      var step = function (now) {
        if (t0 === null) { t0 = now; safety = setTimeout(end, 5000); }
        var t = (now - t0) / 1000;
        if (t >= LENGTH) return end();
        draw(Math.max(0, t)); frame = requestAnimationFrame(step);
      };
      frame = requestAnimationFrame(step);
    } catch (e) { root.classList.remove('opening'); end(); }
  }
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
})();
