// Home page motion: the mark splits into three promises and joins again, then the four chapters play on scroll.
(function () {
  const D = 'M356.0 87.4A196 196 0 0 1 425.7 354.0A81 81 0 0 1 285.4 273.0L285.7 272.5 286.1 272.0 286.4 271.5 286.7 271.0 287.0 270.5 287.3 270.0 287.7 269.4 288.0 268.9 288.4 268.4 288.8 267.9 289.1 267.4 289.5 266.9 289.9 266.4 290.3 265.8 290.7 265.3 291.1 264.8 291.5 264.2 292.0 263.6 292.4 263.1 292.8 262.5 293.3 261.9 293.7 261.3 294.2 260.7 294.7 260.1 295.2 259.4 295.6 258.8 296.1 258.1 296.6 257.4 297.1 256.7 297.6 256.0 298.1 255.3 298.6 254.5 299.1 253.7 299.6 252.9 300.1 252.1 300.7 251.3 301.2 250.5 301.7 249.6 302.2 248.7 302.7 247.8 303.2 246.8 303.7 245.9 304.2 244.9 304.6 243.9 305.1 242.8 305.6 241.8 306.0 240.7 306.5 239.6 306.9 238.5 307.4 237.3 307.8 236.1 308.2 234.9 308.6 233.7 308.9 232.4 309.3 231.1 309.6 229.8 310.0 228.5 310.3 227.1 310.5 225.8 310.8 224.4 311.0 222.9 311.2 222.0A10 10 0 0 1 314.9 215.5A95 95 0 0 0 341.8 100.3A10 10 0 0 1 356.0 87.4Z', COL = [['#ff6a5c', '#f0384a'], ['#5a9bff', '#2f6bff'], ['#ffd84d', '#ffb612']];
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = x => Math.max(0, Math.min(1, x)), span = (p, a, b) => clamp((p - a) / (b - a)), lerp = (a, b, k) => a + (b - a) * k;
  const smooth = x => x * x * (3 - 2 * x);
  $$('.hx').forEach(box => ['contextmenu', 'dragstart', 'selectstart', 'copy', 'cut'].forEach(e => box.addEventListener(e, ev => ev.preventDefault())));

  // the mark: whole for the last screen, three separate blades on the first
  const blade = (i, id) => `<defs><linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="250" y1="60" x2="440" y2="340"><stop offset="0" stop-color="${COL[i][0]}"/><stop offset="1" stop-color="${COL[i][1]}"/></linearGradient></defs><g><path d="${D}" fill="url(#${id})" transform="translate(256 256) scale(1.29) translate(-256 -256) rotate(${i * 120} 256 256)"/></g>`;
  const endLogo = $('#end .logo'); if (endLogo) endLogo.innerHTML = [0, 1, 2].map(i => blade(i, 'hx-end' + i)).join('');
  const arc = (r, from, len, c) => `<g><circle cx="200" cy="200" r="${r}" fill="none" stroke="${c}" stroke-width="1.6" stroke-linecap="round" pathLength="360" stroke-dasharray="${len} ${360 - len}" stroke-dashoffset="${-from}"/><circle cx="200" cy="200" r="${r}" fill="none" stroke="rgba(255,255,255,.07)"/></g>`;
  $$('.hx .ring').forEach(svg => { svg.innerHTML = arc(138, 0, 110, '#f0384a') + arc(164, 130, 90, '#2f6bff') + arc(192, 250, 75, '#ffb612'); });

  const blades = [0, 1, 2].map(i => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', '0 0 512 512'); s.setAttribute('class', 'blade'); s.setAttribute('aria-hidden', 'true'); s.innerHTML = blade(i, 'hx-piece' + i); $('#blades').appendChild(s); return s; });
  // where each blade's middle sits inside the whole mark, as a fraction of its size
  const MID = blades.map((s, i) => { const b = $('path', s).getBBox(), a = i * Math.PI * 2 / 3, x = b.x + b.width / 2 - 256, y = b.y + b.height / 2 - 256; return [(x * Math.cos(a) - y * Math.sin(a)) * 1.29 / 512, (x * Math.sin(a) + y * Math.cos(a)) * 1.29 / 512]; });
  const cols = $$('.hx .col');

  function hero(p) {
    const w = $('#hx-hero .pin').clientWidth, h = $('#hx-hero .pin').clientHeight, narrow = innerWidth <= 900;
    const inner = 'inner' in $('#hx-hero').dataset;
    const split = smooth(span(p, .1, .32)), join = smooth(span(p, .68, .86)), apart = split * (1 - join);
    const size = inner ? (narrow ? Math.min(w * .46, h * .2) : Math.min(w * .2, h * .27)) : narrow ? Math.min(w * .66, h * .3) : Math.min(w * .26, h * .4);
    const cx = w / 2, cy = lerp(h * (inner ? (narrow ? .24 : .26) : narrow ? .31 : .34), h * .38, join);
    blades.forEach((b, i) => {
      const small = narrow ? Math.min(w * .42, h * .18) : Math.min(w * .2, h * .3);
      const tx = narrow ? w * .15 : w * [.19, .5, .81][i], ty = narrow ? 92 + (h - 100) / 3 * (i + .5) : h * .27;
      const s = lerp(size, small, apart) / size;
      const x = lerp(cx, tx - MID[i][0] * size * s, apart), y = lerp(cy, ty - MID[i][1] * size * s, apart);
      b.style.width = b.style.height = size + 'px';
      b.style.transform = `translate(${x - size / 2}px,${y - size / 2}px) scale(${s}) rotate(${(split + join) * 360}deg)`;
      b.style.filter = `drop-shadow(0 0 ${lerp(22, 14, apart)}px ${COL[i][1]}77)`;
    });
    const around = size * 1.58, rings = $('#rings');
    rings.style.width = rings.style.height = around + 'px';
    rings.style.transform = `translate(${cx - around / 2}px,${cy - around / 2}px) scale(${1 + apart * .9 + Math.sin(span(p, .84, .94) * Math.PI) * .14})`;
    rings.style.opacity = 1 - apart;
    $$('#hx-hero .pool').forEach((e, i) => {   // yellow, blue, red: each light follows its blade
      const d = size * 1.7, a = i * Math.PI * 2 / 3 - Math.PI / 2;
      const x = lerp(cx + Math.cos(a) * size * .42, narrow ? w * .12 : w * [.81, .5, .19][i], apart), y = lerp(cy + Math.sin(a) * size * .42, narrow ? 92 + (h - 100) / 3 * (2.5 - i) : h * .27, apart);
      e.style.width = e.style.height = d + 'px'; e.style.transform = `translate(${x - d / 2}px,${y - d / 2}px) scale(${lerp(1, .62, apart)})`;
    });
    cols.forEach((c, i) => {
      const from = .24 + i * .07, on = span(p, from, from + .1) * (1 - span(p, .64, .72)), rowH = (h - 100) / 3;
      const x = narrow ? w * .33 : w * [.19, .5, .81][i] - c.offsetWidth / 2, y = narrow ? 92 + rowH * (i + .5) - c.offsetHeight / 2 : h * .43;
      c.style.transform = `translate(${x}px,${y + (1 - smooth(span(p, from, from + .1))) * 36}px)`; c.style.opacity = on; c.style.visibility = on < .02 ? 'hidden' : 'visible';
      $('u', c).style.transform = `scaleX(${smooth(span(p, from, from + .14))})`;
      $$('li', c).forEach((li, n) => { const k = smooth(span(p, from + .05 + n * .028, from + .11 + n * .028)); li.style.opacity = k; li.style.transform = `translateX(${(1 - k) * 18}px)`; });
    });
    const show = (id, o, y) => { const e = $(id); if (!e) return; e.style.opacity = o; e.style.translate = `0 ${y}px`; e.style.visibility = o < .03 ? 'hidden' : 'visible'; };
    const gone = span(p, .06, .16), back = smooth(span(p, .83, .93));
    show('#hx-h1', 1 - gone, -gone * 50);
    show('#hx-h3', back, (1 - back) * 50);
    if ($('.hx .cue')) $('.hx .cue').style.opacity = 1 - span(p, 0, .05);
  }

  const ROWS = [['IP ADDRESS', '203.0.113.24', 'Your proxy'], ['TIME ZONE', 'Where you are', 'London'], ['DEVICE', 'Your phone', 'Chrome on a PC'], ['WEBRTC', 'Can reveal IP', 'Hidden'], ['TRACKERS', 'Listening', 'Blocked']];
  if ($('.hx .pass')) $('.hx .pass').innerHTML = ROWS.map(([k, a, b]) => `<div class="r">${k}<div class="v"><div><span>${a}</span><span class="new">${b}</span></div></div></div>`).join('');
  if ($('.hx .fan')) $('.hx .fan').innerHTML = [['W', 'Work', '#2f6bff'], ['S', 'Shopping', '#ffb612'], ['P', 'Personal', '#f0384a']].map(([l, n, c]) => `<div class="pane" style="--c:${c}"><div class="dot">${l}</div><b>${n}</b><small>Signed in</small><u></u><u style="width:70%"></u><u style="width:85%"></u><u style="width:55%"></u></div>`).join('');
  const ln = w => `<u style="width:${w}%"></u>`, junk = l => `<div class="junk">${l}</div>`;
  if ($('.hx .paper')) $('.hx .paper').innerHTML = `<h4>The morning story</h4>${junk('ADVERTISEMENT')}${ln(100) + ln(94) + ln(97)}${junk('POP-UP')}${ln(100) + ln(88) + ln(72)}${junk('SPONSORED')}${ln(96) + ln(100) + ln(84) + ln(92) + ln(60) + ln(100) + ln(90) + ln(78) + ln(96) + ln(66)}<div class="scan"></div>`;
  const ticks = Array.from({ length: 90 }, (_, i) => `<line x1="200" y1="14" x2="200" y2="${i % 5 ? 24 : 30}" transform="rotate(${i * 4} 200 200)"/>`).join('');
  if ($('.hx .dial')) $('.hx .dial svg').innerHTML = `<defs><linearGradient id="hx-dg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffb612"/><stop offset=".5" stop-color="#f0384a"/><stop offset="1" stop-color="#2f6bff"/></linearGradient></defs><g stroke="rgba(255,255,255,.16)" stroke-width="1.5">${ticks}</g><circle cx="200" cy="200" r="150" fill="none" stroke="rgba(255,255,255,.08)" stroke-width="10"/><circle class="arc" cx="200" cy="200" r="150" fill="none" stroke="url(#hx-dg)" stroke-width="10" stroke-linecap="round" pathLength="100" stroke-dasharray="100" stroke-dashoffset="100" transform="rotate(-90 200 200)"/><g class="wave" stroke="url(#hx-dg)" stroke-width="4" stroke-linecap="round">${Array.from({ length: 23 }, (_, i) => `<line x1="${112 + i * 8}" x2="${112 + i * 8}" y1="270" y2="270"/>`).join('')}</g>`;

  const state = (sec, text, good) => { const e = $('.state', sec); if (e.textContent !== text) { e.textContent = text; e.classList.toggle('good', good); } };
  const ART = {
    pass(sec, p) {
      let done = 0;
      $$('.pass .r', sec).forEach((r, i) => { const k = smooth(span(p, .16 + i * .12, .28 + i * .12)); $('.v > div', r).style.transform = `translateY(${-24 * k}px)`; if (k > .5) done++; });
      state(sec, done < 5 ? 'Visible to the site' : 'On your terms', done === 5);
    },
    fan(sec, p, t) {
      const k = smooth(span(p, .14, .7)), panes = $$('.pane', sec), fan = $('.fan', sec), off = Math.min(240, fan.clientWidth * .39), gap = Math.min(124, fan.clientHeight * .33);
      panes.forEach((e, i) => {
        const side = [-1, 1, 0][i], float = Math.sin(t / 1500 + i * 2) * 6 * k, turn = (1 - k) * (i - 1) * 4;
        e.style.transform = innerWidth <= 900
          ? `translate3d(${(1 - k) * side * 8}px,${side * gap * k + (1 - k) * (i - 1) * 8 + float * .5}px,${i * 2}px) rotate(${turn}deg)`
          : `translate3d(${side * off * k + (1 - k) * (i - 1) * 9}px,${float}px,${side ? -140 * k : 30 * k + i * 2}px) rotateY(${-side * 26 * k}deg) rotate(${turn}deg)`;
      });
      state(sec, k < .6 ? 'All in one pile' : 'Each in its own space', k >= .6);
    },
    paper(sec, p) {
      const box = $('.paper', sec), y = span(p, .16, .76) * box.clientHeight, scan = $('.scan', box);
      scan.style.transform = `translateY(${y}px)`; scan.style.opacity = p > .16 && p < .78 ? 1 : 0;
      $$('.junk', box).forEach((j, i) => { const k = smooth(span(p, .24 + i * .15, .38 + i * .15)); j.style.height = 76 * (1 - k) + 'px'; j.style.marginBottom = 14 * (1 - k) + 'px'; j.style.opacity = 1 - k; });
      state(sec, p < .6 ? 'Buried under ads' : 'Just the story', p >= .6);
    },
    dial(sec, p, t) {
      const off = p > .4 && p < .62, v = Math.round(p < .4 ? span(p, .1, .4) * 64 : p < .62 ? 64 : lerp(64, 100, span(p, .62, .84)));
      const ring = $('.arc', sec); ring.style.strokeDashoffset = 100 - v; ring.style.opacity = off ? .35 : 1;
      $('.n b', sec).textContent = v + '%'; $('.n small', sec).textContent = off ? 'No network' : v === 100 ? 'Complete' : 'Downloading';
      $$('.wave line', sec).forEach((l, i) => { const a = off ? 1 : 3 + Math.abs(Math.sin(t / 230 + i * .7) * Math.sin(i * .37 + 1)) * 22; l.setAttribute('y1', 278 - a); l.setAttribute('y2', 278 + a); });
      state(sec, off ? 'Waiting at 64%, nothing lost' : v >= 64 && p >= .62 ? 'Carried on from 64%' : 'On its way', p >= .62);
    }
  };

  // one clock drives everything that is on screen
  const eased = new Map(), tall = $$('.hx .tall, .hx .short'), top = $('.hx'), end = $('#end');
  function frame(t) {
    for (const sec of tall) {
      const r = sec.getBoundingClientRect(); if (r.bottom < -100 || r.top > innerHeight + 100) continue;
      const goal = sec.classList.contains('short') ? 0 : clamp(-r.top / Math.max(1, r.height - innerHeight)), was = eased.has(sec) ? eased.get(sec) : goal, p = was + (goal - was) * .12;
      eased.set(sec, p);
      if (sec.id === 'hx-hero') hero(p);
      else { ART[sec.dataset.art](sec, p, t); $('.meter b', sec).style.transform = `scaleX(${p})`; }
    }
    // the phone download bar would cover these scenes
    document.body.classList.toggle('no-dlbar', top.getBoundingClientRect().bottom > innerHeight * .4 || !!end && end.getBoundingClientRect().top < innerHeight);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  if ($('.hx .dots')) $('.hx .dots').innerHTML = Array.from({ length: 10 }, (_, i) => `<i style="animation-delay:${i * .16}s">&bull;</i>`).join('');
  $$('.hx .ghost-list span').forEach((s, i) => s.style.animationDelay = i * .25 + 's');
  const seen = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.remove('wait'); e.target.classList.add('in'); seen.unobserve(e.target); } }), { threshold: .2 });
  $$('.hx .cell').forEach((c, i) => { c.classList.add('wait'); c.style.animationDelay = (i % 3) * .08 + 's'; seen.observe(c); c.onpointermove = e => { const r = c.getBoundingClientRect(); c.style.setProperty('--x', e.clientX - r.left + 'px'); c.style.setProperty('--y', e.clientY - r.top + 'px'); }; });
  const how = $('.hx [data-go]'); if (how) how.onclick = e => { e.preventDefault(); $('.hx .chapter').scrollIntoView({ behavior: 'smooth' }); };
})();
