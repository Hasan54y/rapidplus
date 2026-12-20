// Inner page animations: every page has its own, none is used twice. Openings are SVG in a 400 x 300 box
// (scenes.css moves them); the scroll chapters register themselves for home.js in window.HXART.
(function () {
  const R = '#ff6a5c', B = '#5a9bff', Y = '#ffd84d';
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = x => Math.max(0, Math.min(1, x)), span = (p, a, b) => clamp((p - a) / (b - a)), smooth = x => x * x * (3 - 2 * x);
  const text = (x, y, s, cls = '', more = '') => `<text x="${x}" y="${y}" class="${cls}" ${more}>${s}</text>`;
  const rect = (x, y, w, h, r, cls = '', more = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" class="${cls}" ${more}/>`;
  const dot = (x, y, r, c, cls = '', more = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" class="${cls}" ${more}/>`;
  const draw = (d, c = '#fff', delay = 0, cls = '') => `<path d="${d}" pathLength="1" class="draw ${cls}" stroke="${c}" style="--d:${delay}s"/>`;
  const logo = (x, y, w, cls = '', more = '') => `<image href="/assets/logo.png" x="${x - w / 2}" y="${y - w / 2}" width="${w}" height="${w}" class="${cls}" ${more}/>`;
  const g = (inner, cls = '', delay = 0, css = '') => `<g class="${cls}" style="--d:${delay}s;${css}">${inner}</g>`;
  const run = (path, c, dur, begin, r = 4) => `<circle r="${r}" fill="${c}" opacity="0"><animateMotion dur="${dur}s" begin="${begin}s" repeatCount="indefinite" path="${path}"/><animate attributeName="opacity" dur="${dur}s" begin="${begin}s" repeatCount="indefinite" values="0;1;1;0" keyTimes="0;.12;.85;1"/></circle>`;

  const SCENES = {
    // features: everything circles the browser
    orbit() {
      const names = [['Profiles', B], ['Ad blocker', R], ['Passwords', Y], ['Proxy', B], ['Reader view', R], ['Translate', Y]];
      return `<circle cx="200" cy="150" r="122" class="hair"/><circle cx="200" cy="150" r="72" class="hair"/>
        ${g([0, 1, 2].map(i => { const a = i * 2.094; return dot(200 + 72 * Math.cos(a), 150 + 72 * Math.sin(a), 4, [R, B, Y][i]); }).join(''), 'spin rev')}
        ${g(names.map(([n, c], i) => { const a = i * Math.PI / 3, x = 200 + 122 * Math.cos(a), y = 150 + 122 * Math.sin(a); return g(rect(x - 46, y - 14, 92, 28, 14, 'chip', `stroke="${c}"`) + text(x, y + 4, n, 'sm'), 'unspin', 0, `transform-origin:${x}px ${y}px`); }).join(''), 'spin')}
        ${logo(200, 150, 84, 'beat')}`;
    },
    // multiple profiles: one browser branches into three lives that never touch
    branch() {
      const P = [['Work', 'W', B, 80], ['Personal', 'P', R, 200], ['Shopping', 'S', Y, 320]];
      return `${logo(200, 52, 68, 'pop')}
        ${P.map(([n, l, c, x], i) => draw(`M200 92 C200 140 ${x} 120 ${x} 160`, c, .3 + i * .15) + g(
          `<circle cx="${x}" cy="202" r="42" class="chip" stroke="${c}"/>` + text(x, 211, l, 'big', `fill="${c}"`) +
          g(dot(x, 160, 5, c) + dot(x - 36, 223, 3.5, c) + dot(x + 36, 223, 3.5, c), 'spin', 0, `transform-origin:${x}px 202px;animation-duration:${6 + i * 2}s`) +
          text(x, 272, n, 'md'), 'pop', 1 + i * .2)).join('')}`;
    },
    // proxy: the same visit, sent straight and then through your own proxy
    route() {
      const direct = 'M70 180 L312 180', via = 'M70 180 C100 80 160 62 200 62 S300 80 312 180';
      return `${g(`<path d="${direct}" class="dash"/>` + run(direct, '#8d8d93', 2.2, 0) + run(direct, '#8d8d93', 2.2, 1.1), 'phase a')}
        ${g(`<path d="${via}" class="wire" stroke="${R}"/>` + run(via, Y, 2.4, 0, 5) + run(via, B, 2.4, .8, 5) + run(via, R, 2.4, 1.6, 5), 'phase b')}
        <circle cx="200" cy="62" r="28" class="chip" stroke="${B}"/>${logo(200, 62, 34)}${text(200, 20, 'Your proxy', 'md')}
        ${rect(34, 148, 36, 64, 9, 'chip', 'stroke="#fff"')}${text(52, 234, 'You', 'md')}
        ${rect(314, 152, 60, 56, 10, 'chip', 'stroke="#fff"')}<path d="M314 167h60" class="hair"/>${text(344, 234, 'Website', 'md')}
        ${text(200, 258, 'The website sees', 'sm mute')}
        ${g(text(200, 286, '203.0.113.24 · your address', 'md'), 'phase a')}
        ${g(text(200, 286, '198.51.100.7 · the proxy', 'md', `fill="${R}"`), 'phase b')}`;
    },
    // user agent: one outline becomes another device
    morph() {
      const a = (name, v) => `<animate attributeName="${name}" dur="9s" repeatCount="indefinite" calcMode="spline" keyTimes="0;.28;.36;.61;.69;.94;1" keySplines="0 0 1 1;.6 0 .2 1;0 0 1 1;.6 0 .2 1;0 0 1 1;.6 0 .2 1" values="${[0, 0, 1, 1, 2, 2, 0].map(i => v[i]).join(';')}"/>`;
      return `<rect x="152" y="36" width="96" height="190" rx="18" class="chip" stroke="${Y}" stroke-width="2.5">${a('x', [152, 74, 154])}${a('y', [36, 52, 30])}${a('width', [96, 252, 92])}${a('height', [190, 158, 198])}${a('rx', [18, 10, 30])}</rect>
        <rect x="185" y="46" width="30" height="7" rx="3.5" fill="#fff">${a('x', [185, 140, 180])}${a('y', [46, 222, 40])}${a('width', [30, 120, 40])}${a('height', [7, 6, 12])}</rect>
        ${logo(200, 131, 64)}
        ${[['Your Android phone', ''], ['Chrome on a PC', 'alt s2'], ['iPhone 17', 'alt s3']].map(([n, c], i) => g(text(200, 272, n, 'lg'), 'turn3 ' + c, i * 3)).join('')}`;
    },
    // download: both screens get the browser
    devices() {
      return `${draw('M52 62h208a8 8 0 0 1 8 8v122a8 8 0 0 1-8 8H52a8 8 0 0 1-8-8V70a8 8 0 0 1 8-8z', B)}${draw('M156 200v30M116 232h80', B, .5)}
        ${draw('M306 92h52a12 12 0 0 1 12 12v116a12 12 0 0 1-12 12h-52a12 12 0 0 1-12-12V104a12 12 0 0 1 12-12z', R, .3)}
        ${logo(156, 131, 62, 'drop', 'style="--d:1.1s"')}${logo(332, 162, 44, 'drop', 'style="--d:1.5s"')}
        ${g(text(156, 270, 'Windows', 'md'), 'pop', 1.6)}${g(text(332, 270, 'Android', 'md'), 'pop', 1.9)}`;
    },
    // Android: install, then it is there
    install() {
      return `${draw('M160 22h80a20 20 0 0 1 20 20v216a20 20 0 0 1-20 20h-80a20 20 0 0 1-20-20V42a20 20 0 0 1 20-20z', '#fff')}
        ${logo(200, 122, 58, 'beat')}
        <circle cx="200" cy="122" r="44" class="hair"/><circle cx="200" cy="122" r="44" pathLength="1" class="load" stroke="${Y}" transform="rotate(-90 200 122)"/>
        ${g(text(200, 208, 'Installing', 'md mute'), 'phase a')}
        ${g(`<circle cx="200" cy="200" r="13" fill="${B}"/><path d="M194 200l4 4 8-8" class="tick"/>` + text(200, 238, 'Ready', 'md'), 'phase b')}`;
    },
    // Windows: a window opens and lands on the taskbar
    frame() {
      return `${draw('M62 30h276a12 12 0 0 1 12 12v178a12 12 0 0 1-12 12H62a12 12 0 0 1-12-12V42a12 12 0 0 1 12-12z', '#fff')}
        ${[B, R, Y].map((c, i) => g(rect(66 + i * 76, 42, 68, 20, 7, 'chip', `stroke="${c}"`) + dot(78 + i * 76, 52, 3.5, c), 'slide', .9 + i * .25)).join('')}
        ${g(rect(66, 72, 268, 22, 11, 'fill'), 'slide', 1.7)}
        ${[0, 1, 2, 3].map(i => g(rect(66, 112 + i * 24, [220, 260, 180, 240][i], 8, 4, 'fill'), 'slide', 2 + i * .18)).join('')}
        ${rect(30, 248, 340, 36, 12, 'chip', 'stroke="rgba(255,255,255,.2)"')}
        ${[130, 160, 240, 270].map(x => rect(x - 9, 257, 18, 18, 5, 'fill')).join('')}${logo(200, 266, 28, 'drop', 'style="--d:2.6s"')}`;
    },
    // releases: each version a step up
    steps4() {
      const V = [['1.6.2', 50, 232], ['1.7.3', 150, 184], ['1.8.0', 250, 136], ['1.9.2', 350, 76]];
      return `${draw('M20 262 C40 250 40 232 50 232 C100 232 100 184 150 184 S200 136 250 136 S300 76 350 76', B, 0, 'slow')}
        ${V.map(([v, x, y], i) => g(dot(x, y, i === 3 ? 13 : 9, [B, Y, B, R][i]) + text(x, y + 34, v, 'md'), 'pop', .5 + i * .55)).join('')}
        <circle cx="350" cy="76" r="13" class="ping" stroke="${R}"/>${g(text(350, 46, 'Latest', 'sm', `fill="${R}"`), 'pop', 2.4)}`;
    },
    // FAQ: a question, then its short answer
    answers() {
      return [['Is it free?', 'Yes', B], ['Do I need an account?', 'No', R], ['Do you sell proxies?', 'No', Y], ['Android and Windows?', 'Both', B]].map(([q, a, c], i) =>
        g(rect(24, 24 + i * 68, 250, 48, 24, 'chip', 'stroke="rgba(255,255,255,.18)"') + text(48, 53 + i * 68, q, 'md start'), 'slide', i * .5) +
        g(rect(292, 24 + i * 68, 84, 48, 24, '', `fill="${c}"`) + text(334, 53 + i * 68, a, 'md ink'), 'pop', .6 + i * .5)).join('');
    },
    // help: three ways to reach an answer
    ways() {
      const W = [['Manual', 72, 62, B], ['FAQ', 328, 62, Y], ['Email', 200, 250, R]];
      return `${W.map(([n, x, y, c], i) => draw(`M200 142 L${x} ${y}`, c, .2 + i * .25) + run(`M200 142 L${x} ${y}`, c, 2.4, 1.2 + i * .8, 5) +
        g(rect(x - 50, y - 24, 100, 48, 16, 'chip', `stroke="${c}"`) + text(x, y + 6, n, 'md'), 'pop', .9 + i * .25)).join('')}
        <circle cx="200" cy="142" r="30" class="ping" stroke="#fff"/><circle cx="200" cy="142" r="30" class="chip" stroke="#fff"/>${text(200, 148, 'You', 'md')}`;
    },
    // manual: walk the chapters in order
    walk() {
      const p = 'M50 70 C130 20 190 120 140 160 S130 270 220 230 S260 80 350 110';
      const N = [['Install', 50, 70, B], ['First launch', 140, 160, R], ['Profiles', 220, 230, Y], ['Proxy', 350, 110, B]];
      return `<path d="${p}" class="dash"/>${draw(p, '#fff', 0, 'slow')}${run(p, Y, 6, 1.6, 7)}
        ${N.map(([n, x, y, c], i) => g(dot(x, y, 19, c) + text(x, y + 6, i + 1, 'md ink') + text(x, y + 42, n, 'sm'), 'pop', .3 + i * .55)).join('')}`;
    },
    // pricing: what you pay, and what there isn't
    zero() {
      return `<defs><linearGradient id="hx-z" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffb612"/><stop offset=".5" stop-color="#f0384a"/><stop offset="1" stop-color="#2f6bff"/></linearGradient></defs>
        ${[0, 1, 2].map(i => `<circle cx="200" cy="112" r="70" class="ping" stroke="${[Y, R, B][i]}" style="--d:${i}s"/>`).join('')}
        ${g(text(200, 154, '$0', 'huge', 'fill="url(#hx-z)"'), 'pop', .2)}
        ${[['Subscription', 74], ['Trial', 200], ['Account', 320]].map(([n, x], i) => g(text(x, 262, n, 'md mute'), 'pop', .8 + i * .2) + draw(`M${x - [50, 24, 34][i]} 257h${[100, 48, 68][i]}`, R, 1.7 + i * .5, 'thick')).join('')}`;
    },
    // privacy: it moves around, and stays inside
    vault() {
      const box = 'M110 28h180a34 34 0 0 1 34 34v176a34 34 0 0 1-34 34H110a34 34 0 0 1-34-34V62a34 34 0 0 1 34-34z';
      const paths = ['M100 60 L290 110 L150 240 L100 130 Z', 'M290 70 L110 190 L250 245 L300 150 Z', 'M190 50 L300 230 L100 220 L170 110 Z'];
      return `${draw(box, B)}${[R, Y, B, R, Y, B].map((c, i) => `<circle r="6" fill="${c}" opacity=".85"><animateMotion dur="${9 + i}s" begin="-${i * 2.3}s" repeatCount="indefinite" path="${paths[i % 3]}"/></circle>`).join('')}
        ${['History', 'Passwords', 'Bookmarks'].map((n, i) => g(rect(134, 82 + i * 48, 132, 34, 17, 'chip', 'stroke="rgba(255,255,255,.22)"') + text(200, 104 + i * 48, n, 'md'), 'pop', .8 + i * .3)).join('')}
        ${text(200, 296, 'On your device', 'md', `fill="${B}"`)}`;
    },
    // terms: read, then agree
    sign() {
      return `${draw('M128 20h104l48 48v200a12 12 0 0 1-12 12H128a12 12 0 0 1-12-12V32a12 12 0 0 1 12-12z', '#fff')}${draw('M232 20v36a12 12 0 0 0 12 12h36', '#fff', .6)}
        ${[0, 1, 2, 3, 4, 5].map(i => draw(`M140 ${102 + i * 24}h${[112, 120, 80, 116, 96, 60][i]}`, i % 3 === 0 ? Y : '#5c5c62', .9 + i * .3, 'thick')).join('')}
        ${g(`<circle cx="270" cy="234" r="34" fill="${B}"/><path d="M254 235l11 11 21-22" class="tick big"/>`, 'stamp', 3)}`;
    },
    // delete account: look on our side, there is nothing
    empty() {
      return `${rect(48, 66, 92, 160, 18, 'chip', 'stroke="#fff"')}
        ${[[76, 108, R], [112, 124, B], [80, 150, Y], [110, 172, R], [78, 188, B]].map(([x, y, c], i) => dot(x, y, 8, c, 'float', `style="--d:-${i}s"`)).join('')}
        ${text(94, 262, 'Your data', 'md')}
        ${[0, 1, 2].map(i => rect(246, 74 + i * 52, 118, 42, 10, 'chip', 'stroke="rgba(255,255,255,.28)" stroke-dasharray="5 5"') + dot(264, 95 + i * 52, 3.5, '#444')).join('')}
        ${text(305, 262, 'Our servers: empty', 'md mute')}
        <path d="M148 146h90" class="dash"/>
        ${g(`<circle cx="300" cy="122" r="28" class="lens" stroke="${Y}"/><path d="M320 143l22 22" class="lens" stroke="${Y}"/>`, 'sweep')}`;
    },
    // sign-in: the form that isn't there
    nokey() {
      return `${g(rect(108, 40, 184, 220, 22, 'chip', 'stroke="rgba(255,255,255,.25)"') + rect(132, 70, 136, 34, 10, 'fill') + text(146, 92, 'Email', 'sm start mute') + rect(132, 118, 136, 34, 10, 'fill') + text(146, 140, 'Password', 'sm start mute') + rect(132, 178, 136, 40, 12, '', 'fill="#3a3a40"') + text(200, 203, 'Sign in', 'md'), 'vanish')}
        ${g(logo(200, 130, 96) + text(200, 232, 'Just open it', 'lg'), 'appear')}`;
    },
    // extensions: switches coming on one by one
    switches() {
      return ['Night light', 'Grayscale', 'Reader view', 'Stop autoplay', 'Larger text'].map((n, i) => {
        const y = 14 + i * 56, c = [B, R, Y, B, R][i];
        return g(rect(50, y, 300, 46, 14, 'chip', 'stroke="rgba(255,255,255,.14)"') + text(72, y + 29, n, 'md start') + rect(280, y + 11, 48, 24, 12, 'track', `style="--c:${c};--d:${.8 + i * .7}s"`) + `<circle cx="292" cy="${y + 23}" r="9" fill="#fff" class="knob" style="--d:${.8 + i * .7}s"/>`, 'slide', i * .12);
      }).join('');
    },
    // 404: looking for a page that is not there
    search() {
      return `${text(200, 172, '404', 'huge ghost')}
        <path d="M40 60h60M300 250h60M320 50h40M50 236h70" class="dash"/>
        ${g(`<circle cx="200" cy="140" r="46" class="lens" stroke="#fff"/><path d="M233 173l36 36" class="lens" stroke="${R}"/>`, 'roam')}
        ${text(200, 276, 'Nothing at this address', 'md mute')}`;
    }
  };
  $$('.scene[data-scene]').forEach(el => { el.innerHTML = `<svg viewBox="0 0 400 300">${SCENES[el.dataset.scene]()}</svg>`; });

  // ---- scroll chapters: each draws its card once, then follows the scroll position p (0 to 1) ----
  const state = (sec, s, good) => { const e = $('.state', sec); if (e.textContent !== s) { e.textContent = s; e.classList.toggle('good', good); } };
  const fill = (cls, html) => $$('.hx .' + cls).forEach(e => e.innerHTML = html);

  fill('lockbox', `<svg viewBox="0 0 200 220"><path class="shackle" d="M62 92V66a38 38 0 0 1 76 0v26"/><rect class="body" x="38" y="90" width="124" height="106" rx="22"/>
    <g class="print">${['M80 172c5-10 6-20 6-30a14 14 0 0 1 28 0c0 16-2 24-6 36', 'M100 142c0 16-3 28-9 38', 'M70 158c3-7 3-12 3-17a27 27 0 0 1 48-16', 'M126 134c2 12 1 24-3 36', 'M74 122a34 34 0 0 1 44-7'].map(d => `<path pathLength="1" d="${d}"/><path class="on" pathLength="1" d="${d}"/>`).join('')}</g></svg>`);
  fill('form', `<b>Sign in</b><div class="f"><small>Email</small><span class="mail"></span></div><div class="f"><small>Password</small><span class="pass-dots"></span></div><div class="go">Sign in</div>`);
  const LINES = [['El tiempo hoy es soleado.', 'The weather today is sunny.'], ['La ciudad abre un nuevo parque.', 'The city opens a new park.'], ['Los trenes salen a tiempo.', 'Trains are leaving on time.'], ['El mercado cierra a las seis.', 'The market closes at six.']];
  fill('lang', `<h4>Morning news</h4>${LINES.map(([a, b]) => `<div class="ln"><span>${a}</span><span>${b}</span></div>`).join('')}`);
  const WHO = [['Work', B, 'team@company.example', ['Project board', 'Inbox', 'Calendar']], ['Personal', R, 'me@home.example', ['Family photos', 'Messages', 'Recipes']], ['Shopping', Y, 'deals@shop.example', ['Your cart', 'Wishlist', 'Order status']]];
  fill('switcher', `<div class="seg"><i></i>${WHO.map(([n]) => `<span>${n}</span>`).join('')}</div><div class="slides"><div class="track">${WHO.map(([n, c, m, tabs]) => `<div class="slide" style="--c:${c}"><div class="who"><em>${n[0]}</em><div><b>${n}</b><small>${m}</small></div></div>${tabs.map(t => `<p>${t}</p>`).join('')}</div>`).join('')}</div></div>`);
  fill('setup', `<b>Proxy &amp; VPN mode</b><div class="types"><span>SOCKS5</span><span>HTTP</span></div><div class="f"><small>Host</small><span class="host"></span></div><div class="f"><small>Port</small><span class="port"></span></div><div class="vpn">Enable VPN mode<i></i></div>`);
  const UA = [['Default', 'Android phone · Chrome'], ['Chrome on a PC', 'Windows computer · Chrome'], ['Firefox on a PC', 'Windows computer · Firefox'], ['Safari on a Mac', 'Mac computer · Safari'], ['iPhone 17', 'iPhone · Safari']];
  fill('agents', `<div class="list"><i></i>${UA.map(([n]) => `<span>${n}</span>`).join('')}</div><div class="reads"><small>The website reads</small><b></b></div>`);

  const type = (el, s, k) => { const v = s.slice(0, Math.round(s.length * k)); if (el.textContent !== v) el.textContent = v; };
  window.HXART = {
    lock(sec, p) {
      const k = span(p, .15, .6);
      $$('.print .on', sec).forEach((e, i) => e.style.strokeDashoffset = 1 - smooth(span(k, i * .14, i * .14 + .44)));
      $('.lockbox', sec).classList.toggle('unlocked', p > .66);
      state(sec, p > .66 ? 'Open, because it is you' : k > 0 ? 'Checking' : 'Locked', p > .66);
    },
    autofill(sec, p) {
      type($('.mail', sec), 'you@example.com', span(p, .18, .42));
      type($('.pass-dots', sec), '••••••••••••', span(p, .46, .64));
      $('.go', sec).classList.toggle('lit', p > .68);
      state(sec, p > .68 ? 'Filled for you' : 'Saved on your device', p > .68);
    },
    translate(sec, p) {
      let n = 0;
      $$('.ln', sec).forEach((l, i) => { const k = smooth(span(p, .2 + i * .13, .34 + i * .13)); l.children[0].style.opacity = 1 - k; l.children[0].style.transform = `translateY(${-14 * k}px)`; l.children[1].style.opacity = k; l.children[1].style.transform = `translateY(${14 * (1 - k)}px)`; if (k > .5) n++; });
      $('h4', sec).textContent = n > 1 ? 'Morning news · English' : 'Morning news · Español';
      state(sec, n === 4 ? 'In your language' : 'Translating', n === 4);
    },
    switcher(sec, p) {
      const at = smooth(span(p, .25, .4)) + smooth(span(p, .58, .73));
      $('.seg i', sec).style.transform = `translateX(${at * 100}%)`; $('.seg i', sec).style.background = [B, R, Y][Math.round(at)];
      $('.track', sec).style.transform = `translateX(${-at * 100}%)`;
      $$('.seg span', sec).forEach((s, i) => s.classList.toggle('on', i === Math.round(at)));
      state(sec, `Still signed in: ${WHO[Math.round(at)][0]}`, true);
    },
    setup(sec, p) {
      $$('.types span', sec)[0].classList.toggle('on', p > .14);
      type($('.host', sec), 'proxy.example.com', span(p, .2, .44));
      type($('.port', sec), '1080', span(p, .48, .58));
      $('.vpn', sec).classList.toggle('lit', p > .68);
      state(sec, p > .68 ? 'On: traffic goes through your proxy' : p > .58 ? 'Saved' : 'Off', p > .68);
    },
    agents(sec, p) {
      const i = Math.round(span(p, .14, .8) * (UA.length - 1)), rows = $$('.list span', sec);
      $('.list i', sec).style.transform = `translateY(${i * 100}%)`;
      rows.forEach((r, n) => r.classList.toggle('on', n === i));
      const b = $('.reads b', sec);
      if (b.textContent !== UA[i][1]) { b.textContent = UA[i][1]; b.style.animation = 'none'; void b.offsetWidth; b.style.animation = ''; }
      state(sec, i ? 'Appearing as ' + UA[i][0] : 'As you are', i > 0);
    }
  };
})();
