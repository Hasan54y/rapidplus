// Little illustrations used by og.js: one per page, each showing what that page is about.
// They are drawn inside a 540 x 480 box. --c is the colour of the page.

const win = (inner, o = {}) => `<div class="win ${o.cls || ''}" style="${o.style || ''}">
<div class="bar"><i></i><i></i><i></i><span>${o.url || ''}</span></div><div class="body">${inner}</div></div>`;
const lines = (...w) => w.map(x => `<div class="ln" style="width:${x}%"></div>`).join('');
const head = w => `<div class="ln h" style="width:${w}%"></div>`;
const card = (inner, style = '', cls = '') => `<div class="card ${cls}" style="${style}">${inner}</div>`;
const chip = (text, on) => `<span class="chip ${on ? 'on' : ''}">${text}</span>`;
const row = (inner, style = '') => `<div class="row" style="${style}">${inner}</div>`;
const col = (inner, style = '') => `<div class="col" style="${style}">${inner}</div>`;
const g = (d, size = 24, extra = '') => `<svg viewBox="0 0 24 24" width="${size}" height="${size}" style="${extra}"><path d="${d}"/></svg>`;
const I = {
  check: 'M9.5 17 4 11.5l1.8-1.8 3.7 3.7 8.7-8.7L20 6.5z',
  cross: 'M6.4 5 12 10.6 17.6 5 19 6.4 13.4 12 19 17.6 17.6 19 12 13.4 6.4 19 5 17.6 10.6 12 5 6.4z',
  down: 'M11 4h2v12l5-5 1.4 1.4L12 19.8l-7.4-7.4L6 11l5 5z',
  up: 'M13 20h-2V8l-5 5-1.4-1.4L12 4.2l7.4 7.4L18 13l-5-5z',
  play: 'M8 5v14l11-7z', pause: 'M6 5h4v14H6zm8 0h4v14h-4z',
  sound: 'M4 9v6h4l5 4V5L8 9zm11.5-1.5v9a5 5 0 0 0 0-9z',
  lock: 'M7 10V7a5 5 0 0 1 10 0v3h2v11H5V10zm2 0h6V7a3 3 0 0 0-6 0z',
  mail: 'M3 5h18v2l-9 6-9-6zm0 4.5 9 6 9-6V19H3z',
  search: 'M10 3a7 7 0 1 0 4.2 12.6L19.6 21 21 19.6l-5.4-5.4A7 7 0 0 0 10 3zm0 2a5 5 0 1 1 0 10 5 5 0 0 1 0-10z',
  rss: 'M4 4v3a13 13 0 0 1 13 13h3A16 16 0 0 0 4 4zm0 6v3a7 7 0 0 1 7 7h3a10 10 0 0 0-10-10zm2.500 5a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5z',
  user: 'M12 12a5 5 0 1 0 0-10 5 5 0 0 0 0 10zm0 2c-4.400 0-9 2.200-9 5v3h18v-3c0-2.800-4.600-5-9-5z',
  shield: 'M12 2 4 5v6c0 5 3.400 9.300 8 11 4.600-1.700 8-6 8-11V5z',
  copy: 'M8 2h12v14H8zM4 6h2v14h10v2H4z'
};
const photo = (a, b, style = '') => `<div class="photo" style="--a:${a};--b:${b};${style}"><i></i></div>`;
const tick = text => row(`<b class="dot">${g(I.check, 20)}</b><span>${text}</span>`, 'gap:14px');

// the badge with the page's own icon that sits on a corner of most scenes
const badge = (svg, style = 'left:0;top:8px') => `<div class="badge" style="${style}">${svg}</div>`;

const SCENES = {
  // ---------------------------------------------------------------- extensions
  'ad-blocker': () => win(`${head(70)}${lines(96, 88)}<div class="slot struck"><span>Advert</span></div>${lines(92, 80)}${row('<div class="slot struck" style="height:62px;flex:1"><span>Pop-up</span></div><div class="slot struck" style="height:62px;flex:1"><span>Tracker</span></div>', 'gap:14px')}`),
  'auto-scroll': () => win(`${head(66)}${lines(96, 90, 94, 82, 95, 88, 70, 92, 84)}<div class="track"><i style="top:34%"></i></div>`) + `<div class="float" style="right:6px;bottom:22px">${row(chip('Slow') + chip('Medium', true) + chip('Fast'))}</div><div class="float arrow" style="right:52px;top:150px">${g(I.down, 56)}</div>`,
  'back-to-top': () => win(`${lines(90, 96, 78, 94, 86, 92, 70, 95, 82, 60)}<div class="fab">${g(I.up, 46)}</div>`),
  'clean-links': () => col(card(`<small>Before</small><div class="url-line">shop.example/shoes<s>?utm_source=mail&amp;fbclid=Xk29&amp;gclid=77a</s></div>`) + `<div class="between">${g(I.down, 44)}</div>` + card(`<small>After</small><div class="url-line big">shop.example/shoes</div>`, '', 'hi'), 'width:500px;align-items:stretch'),
  'cookie-banner-hider': () => win(`${head(60)}${lines(94, 86, 92, 76)}${photo('#ffd9a8', '#ff9a8b', 'height:96px')}<div class="banner"><span>This site uses cookies</span>${row(chip('Accept all') + chip('Settings'))}</div><div class="bigx">${g(I.cross, 120)}</div>`),
  'dark-pages': () => `<div class="halves">${win(`${head(70)}${lines(96, 88, 92, 74)}${photo('#9fd0ff', '#c3b1ff', 'height:120px')}${lines(90, 66)}`)}${win(`${head(70)}${lines(96, 88, 92, 74)}${photo('#2f5d8c', '#4b3b8f', 'height:120px')}${lines(90, 66)}`, { cls: 'dark over' })}</div>`,
  'grayscale': () => `<div class="halves">${win(`${photo('#ffb347', '#ff5f6d', 'height:150px')}${row(photo('#56ccf2', '#2f80ed', 'height:90px;flex:1') + photo('#a8e063', '#56ab2f', 'height:90px;flex:1'), 'gap:14px')}${head(60)}${lines(90, 74)}`)}${win(`${photo('#c9c9c9', '#7c7c7c', 'height:150px')}${row(photo('#b5b5b5', '#6d6d6d', 'height:90px;flex:1') + photo('#cfcfcf', '#858585', 'height:90px;flex:1'), 'gap:14px')}${head(60)}${lines(90, 74)}`, { cls: 'over gray' })}</div>`,
  'images': () => `<div class="grid3">${[['#ffb347', '#ff5f6d'], ['#56ccf2', '#2f80ed'], ['#a8e063', '#3a9a3a'], ['#f78ca0', '#c0467e'], ['#c3b1ff', '#6a4bd8'], ['#ffe27a', '#f0a000'], ['#7ee8d0', '#13917a'], ['#ff9a8b', '#d84a4a'], ['#9fd0ff', '#3b6fd8']].map(([a, b], i) => photo(a, b, 'height:132px').replace('</div>', `${i === 1 || i === 5 || i === 6 ? `<b class="dot sel">${g(I.check, 20)}</b>` : ''}</div>`)).join('')}</div><div class="float" style="left:150px;bottom:0">${chip(g(I.down, 22) + ' Save', true)}</div>`,
  'internet-speed': () => card(`<svg viewBox="0 0 300 175" width="400" height="233" class="gauge"><path class="g0" d="M30 160a120 120 0 0 1 240 0"/><path class="g1" d="M30 160a120 120 0 0 1 205-85"/><line x1="150" y1="160" x2="216" y2="94"/><circle cx="150" cy="160" r="14"/></svg>${row(chip('Ping') + chip('Download', true) + chip('Upload'), 'justify-content:center')}`, 'width:480px;padding:40px 30px 34px'),
  'larger-text': () => col(card(`<div style="font-size:22px;line-height:1.5;color:#6c6675">The quick brown fox jumps over the lazy dog.</div>`, 'width:340px;align-self:flex-end') + card(`<div style="font-size:46px;line-height:1.28;font-weight:800;letter-spacing:-1px">The quick brown fox jumps over the lazy dog.</div>`, 'width:470px;align-self:flex-end', 'hi') + row('<b class="aa" style="font-size:34px">A</b><b class="aa" style="font-size:76px">A</b>', 'align-items:baseline;gap:8px;align-self:flex-start'), 'width:510px;gap:22px'),
  'night-light': () => `<div class="moon"></div>` + `<div class="halves">${win(`${head(70)}${lines(96, 88, 92, 74)}${photo('#9fd0ff', '#c3b1ff', 'height:110px')}${lines(90, 66)}`)}${win(`${head(70)}${lines(96, 88, 92, 74)}${photo('#9fd0ff', '#c3b1ff', 'height:110px')}${lines(90, 66)}<div class="warm"></div>`, { cls: 'over' })}</div>`,
  'no-images': () => win(`${head(64)}${lines(94, 82)}<div class="ph tall">Picture not loaded</div>${row('<div class="ph" style="flex:1">Not loaded</div><div class="ph" style="flex:1">Not loaded</div>', 'gap:14px')}${lines(90, 72)}`),
  'picture-in-picture': () => win(`${head(66)}${lines(95, 84, 92, 70, 90, 60, 86, 74, 50)}`, { style: 'width:470px;margin-right:60px' }) + `<div class="pip">${g(I.play, 56)}<div class="seek"><i></i></div></div>`,
  'read-aloud': () => col(card(`${head(56)}${lines(94)}<p class="say">Listen while you <mark>do something else</mark>.</p>${lines(90, 72)}`, 'width:480px') + row(`<b class="dot huge">${g(I.sound, 40)}</b><div class="wave">${[18, 34, 56, 30, 70, 46, 82, 38, 60, 26, 48, 72, 34, 54, 22, 40, 16].map(h => `<i style="height:${h}px"></i>`).join('')}</div>`, 'gap:22px;justify-content:center')),
  'reader-view': () => `<div class="halves stack">${win(`${row('<div class="slot" style="height:44px;flex:1"><span>Advert</span></div>')}${row(`${col(lines(100, 80, 90, 70, 100), 'width:90px')}${col(head(80) + lines(100, 86, 94), 'flex:1')}${col('<div class="slot" style="height:120px"><span>Ad</span></div>', 'width:90px')}`, 'gap:14px;align-items:flex-start')}`, { style: 'width:400px;opacity:.55;transform:translate(-60px,-60px)' })}<div class="read">${head(82)}<div class="by">${g(I.user, 22)}<span class="ln" style="width:130px;margin:0"></span></div>${lines(100, 94, 98, 88, 96, 62)}${lines(97, 90, 70)}</div></div>`,
  'save-as-pdf': () => `<div class="sheet">${head(72)}${lines(96, 88, 92)}${photo('#9fd0ff', '#c3b1ff', 'height:100px')}${lines(94, 80, 90, 60)}<div class="pdftag">PDF</div></div><div class="float round" style="right:36px;bottom:44px">${g(I.down, 56)}</div>`,
  'stop-autoplay': () => win(`<div class="video">${`<b class="dot huge">${g(I.pause, 48)}</b>`}<div class="seek"><i style="width:2%"></i></div></div>${head(70)}${lines(92, 60)}`, { style: 'width:500px' }) + `<div class="float" style="right:20px;bottom:34px">${chip('Waits for you', true)}</div>`,
  'timer': () => card(`<div class="dial"><div><strong>05:00</strong><small>Countdown</small></div></div>${row(chip('Countdown', true) + chip('Stopwatch'), 'justify-content:center')}`, 'width:430px;padding:34px'),
  'translate': () => col(`<div class="bubble a">Good morning<small>English</small></div><div class="between swap">${g(I.down, 40)}</div><div class="bubble b">সুপ্রভাত<small>বাংলা</small></div>${row(chip('Hola') + chip('Bonjour') + chip('مرحبا') + chip('こんにちは'), 'justify-content:center;margin-top:16px')}`, 'width:500px;align-items:stretch'),
  'unlock-copying': () => card(`${head(52)}${lines(92)}<p class="say"><mark>Select this text and copy it, even where a page tries to block you.</mark></p>${lines(88, 70)}`, 'width:490px') + `<div class="float menu" style="right:40px;bottom:34px">${row(g(I.copy, 26) + '<span>Copy</span>')}</div>`,
  'video-and-audio': () => card(`<small>Found on this page</small>${[['clip.mp4', 'Video', I.play], ['interview.mp3', 'Audio', I.sound], ['trailer.webm', 'Video', I.play]].map(([n, k, d]) => row(`<b class="dot">${g(d, 22)}</b>${col(`<span class="fn">${n}</span><small>${k}</small>`, 'gap:2px;flex:1')}<b class="dot soft">${g(I.down, 24)}</b>`, 'gap:16px;padding:14px 0')).join('')}`, 'width:480px'),
  'video-speed': () => col(win(`<div class="video"><b class="dot huge">${g(I.play, 48)}</b><div class="seek"><i></i></div></div>`, { style: 'width:490px' }) + row(chip('0.5x') + chip('1x') + chip('1.5x') + chip('2x', true), 'justify-content:center;gap:16px')),
  'word-count': () => card(`${head(60)}${lines(96, 88, 94, 80, 92, 66)}`, 'width:450px;opacity:.8;transform:translateY(-40px)') + `<div class="stats">${card('<strong>Words</strong><div class="bars"><i style="height:40%"></i><i style="height:70%"></i><i style="height:55%"></i><i style="height:90%"></i><i style="height:66%"></i></div>', 'width:220px')}${card(`<strong>Reading time</strong><div class="clock"></div>`, 'width:220px')}</div>`,

  // ---------------------------------------------------------------- site pages
  faq: () => col(['Where is my data kept?', 'Can I use my own proxy?', 'How do profiles work?'].map((q, i) => `<div class="bubble ${i % 2 ? 'b' : 'a'} q">${q}</div>`).join('') + `<div class="bigq">?</div>`, 'width:500px'),
  manual: () => card(['Make a profile', 'Set up your proxy', 'Choose a user agent', 'Turn on extensions'].map((t, i) => row(`<b class="dot num">${i + 1}</b>${col(`<span class="fn">${t}</span><div class="ln" style="width:${80 - i * 9}%;margin:0"></div>`, 'flex:1;gap:10px')}`, 'gap:18px;padding:15px 0')).join(''), 'width:470px'),
  support: () => col(`<div class="bubble a">How can we help?</div><div class="bubble b">I have a question about profiles</div>${row(chip('Guides', true) + chip('FAQ') + chip('Email us'), 'justify-content:center;margin-top:20px')}`, 'width:500px;align-items:stretch'),
  'windows-releases': v => col(v.versions.map((n, i) => row(`<b class="dot ${i ? 'soft' : ''}">${g(I.check, 22)}</b>${card(row(`<span class="fn">Version ${n}</span>${i ? '' : chip('Latest', true)}`, 'justify-content:space-between'), `flex:1;padding:20px 26px;opacity:${1 - i * .13}`)}`, 'gap:18px')).join(''), 'width:490px;gap:18px'),
  pricing: () => card(`<small>Rapid+ Browser</small><div class="price">$0</div>${col(['All features', 'Android and Windows', 'No subscription', 'No account'].map(tick).join(''), 'gap:16px')}`, 'width:400px', 'center'),
  privacy: () => card(`<small>Stays on your device</small>${['History', 'Bookmarks', 'Saved passwords', 'Profiles'].map(t => row(`<b class="dot">${g(I.lock, 22)}</b><span class="fn" style="flex:1">${t}</span><i class="switch"></i>`, 'gap:16px;padding:15px 0')).join('')}`, 'width:460px'),
  terms: () => `<div class="sheet">${head(58)}${[1, 2, 3, 4].map(n => `${row(`<b class="dot num">${n}</b><div class="ln h" style="width:150px;margin:0"></div>`, 'gap:12px')}${lines(96, 82)}`).join('')}</div>`,
  'delete-account': () => card(`<b class="dot huge soft">${g(I.user, 56)}</b><strong>No account</strong><small>Nothing is stored on a server for you</small><div class="strike"></div>`, 'width:420px', 'center'),
  login: () => card(`<b class="dot huge">${g(I.check, 56)}</b><strong>Just open and browse</strong><small>Rapid+ has no sign-in screen</small>`, 'width:420px', 'center'),
  account: () => col(card(row(`<b class="dot">${g(I.down, 24)}</b><span class="fn">Download</span>`, 'gap:16px'), 'width:300px;align-self:flex-start') + card(row(`<b class="dot">${g(I.check, 24)}</b><span class="fn">Install</span>`, 'gap:16px'), 'width:300px;align-self:center') + card(row(`<b class="dot">${g(I.play, 24)}</b><span class="fn">Browse</span>`, 'gap:16px'), 'width:300px;align-self:flex-end', 'hi'), 'width:480px;gap:30px'),
  '404': () => win(`<div class="lost">404</div>${row(chip('Home', true) + chip('Download') + chip('Blog'), 'justify-content:center')}`, { url: 'rapidplusbrowser.online/?', style: 'width:500px' }),

  // ---------------------------------------------------------------- blog pages without article pictures
  'blog-about': () => card(`<small>How an article is made</small>${['Find the story', 'Check the sources', 'Write it in plain words', 'Correct it if needed'].map(t => `<div style="padding:12px 0">${tick(`<span class="fn">${t}</span>`)}</div>`).join('')}`, 'width:460px'),
  'blog-contact': () => `<div class="envelope">${g(I.mail, 300)}</div><div class="float" style="left:20px;top:70px">${chip('Questions', true)}</div><div class="float" style="right:10px;top:120px">${chip('Corrections')}</div><div class="float" style="left:150px;bottom:50px">${chip('Story tips')}</div>`,
  'blog-advertise': () => win(`${head(60)}${lines(92, 84)}<div class="slot mine"><span>Your brand here</span><small>Sponsored</small></div>${lines(94, 80, 90, 62)}`, { url: 'rapidplusbrowser.online/blog/' }),
  'blog-rss': () => col(`<b class="dot huge" style="align-self:center">${g(I.rss, 60)}</b>` + [78, 64, 70].map((w, i) => card(row(`${photo(['#ffb347', '#56ccf2', '#a8e063'][i], ['#ff5f6d', '#2f80ed', '#3a9a3a'][i], 'width:86px;height:62px')}${col(`<div class="ln h" style="width:${w}%;margin:0"></div><div class="ln" style="width:${w - 18}%;margin:0"></div>`, 'flex:1;gap:12px')}`, 'gap:18px'), 'padding:16px 20px')).join(''), 'width:460px;gap:18px'),
  'blog-search': () => col(card(row(`${g(I.search, 34)}<span class="fn" style="font-size:28px">scam texts</span><i class="caret"></i>`, 'gap:16px'), 'padding:22px 28px', 'hi') + [86, 70, 78].map(w => card(`<div class="ln h" style="width:${w}%;margin:0 0 14px"></div><div class="ln" style="width:${w - 14}%;margin:0"></div>`, 'padding:20px 28px')).join(''), 'width:470px;gap:16px')
};

const CSS = `
.art svg{fill:currentColor}
.win{width:480px;border-radius:24px;background:#fff;color:#1b1820;overflow:hidden;box-shadow:0 44px 70px -30px rgba(0,0,0,.65),0 0 0 1px rgba(0,0,0,.07)}
.win .bar{display:flex;align-items:center;gap:8px;padding:14px 18px;background:#f1eff5}
.win .bar i{width:12px;height:12px;border-radius:50%;background:#d5d1de}
.win .bar i:first-child{background:var(--c)}
.win .bar span{flex:1;margin-left:10px;height:26px;border-radius:99px;background:#fff;font-size:14px;line-height:26px;padding:0 14px;color:#8b8594;white-space:nowrap;overflow:hidden}
.win .body{position:relative;padding:24px 26px 28px;display:flex;flex-direction:column;gap:14px}
.ln{height:12px;border-radius:99px;background:#e6e3ec;flex:none}
.ln.h{height:22px;background:color-mix(in srgb,var(--c) 72%,#fff)}
.card{position:relative;border-radius:24px;background:#fff;color:#1b1820;padding:26px 30px;display:flex;flex-direction:column;gap:14px;box-shadow:0 40px 64px -30px rgba(0,0,0,.6),0 0 0 1px rgba(0,0,0,.07)}
.card.hi{box-shadow:0 0 0 4px var(--c),0 40px 64px -30px rgba(0,0,0,.6)}
.card.center{align-items:center;text-align:center;padding:40px 34px;gap:18px}
.card small,.stats small{font-size:18px;font-weight:700;color:#8b8594}
.card strong{font-size:28px;letter-spacing:-.5px}
.row{display:flex;align-items:center;gap:12px;flex:none}
.col{display:flex;flex-direction:column;gap:14px}
.fn{font-size:22px;font-weight:700}
.chip{display:inline-flex;align-items:center;gap:8px;padding:12px 22px;border-radius:99px;background:#fff;color:#2a2631;font-size:21px;font-weight:700;white-space:nowrap;box-shadow:0 14px 26px -14px rgba(0,0,0,.55),0 0 0 1px rgba(0,0,0,.08)}
.chip.on{background:var(--c);color:#fff}
.dot{display:grid;place-items:center;flex:none;width:46px;height:46px;border-radius:50%;background:var(--c);color:#fff}
.dot.soft{background:color-mix(in srgb,var(--c) 16%,#fff);color:var(--c)}
.dot.huge{width:104px;height:104px;box-shadow:0 20px 36px -16px rgba(0,0,0,.55)}
.dot.num{font-size:21px;font-weight:800}
.float{position:absolute;z-index:4}
.float.arrow{color:var(--c)}
.float.round{display:grid;place-items:center;width:112px;height:112px;border-radius:50%;background:var(--c);color:#fff;box-shadow:0 24px 40px -16px rgba(0,0,0,.6),0 0 0 6px #fff}
.float.menu{padding:16px 28px;border-radius:18px;background:#1b1820;color:#fff;font-size:24px;font-weight:700;box-shadow:0 24px 40px -16px rgba(0,0,0,.6)}
.badge{position:absolute;z-index:6;display:grid;place-items:center;width:108px;height:108px;border-radius:32%;color:#fff;background:linear-gradient(135deg,color-mix(in srgb,var(--c) 72%,#fff),var(--c));box-shadow:0 0 0 5px #fff,0 26px 40px -16px rgba(0,0,0,.6)}
.badge svg{width:54%;height:54%}
.slot{display:grid;place-items:center;height:86px;flex:none;border-radius:14px;border:2px dashed #cfcad8;color:#8b8594;font-size:19px;font-weight:700}
.slot.struck{position:relative;border-color:color-mix(in srgb,var(--c) 70%,#fff);background:color-mix(in srgb,var(--c) 10%,#fff);color:var(--c)}
.slot.struck::after{content:"";position:absolute;left:10%;right:10%;top:50%;height:6px;border-radius:9px;background:var(--c);transform:rotate(-9deg)}
.slot.mine{height:150px;align-content:center;gap:6px;border:0;background:linear-gradient(120deg,var(--c),color-mix(in srgb,var(--c) 55%,#ffd166));color:#fff;font-size:32px}
.slot.mine small{font-size:17px;opacity:.85}
.track{position:absolute;right:8px;top:18px;bottom:18px;width:8px;border-radius:9px;background:#eceaf1}
.track i{position:absolute;left:0;width:8px;height:90px;border-radius:9px;background:var(--c)}
.fab{position:absolute;right:20px;bottom:20px;display:grid;place-items:center;width:104px;height:104px;border-radius:50%;background:var(--c);color:#fff;box-shadow:0 0 0 10px color-mix(in srgb,var(--c) 22%,transparent)}
.url-line{font-family:Consolas,monospace;font-size:24px;line-height:1.5;word-break:break-all}
.url-line s{color:var(--c);background:color-mix(in srgb,var(--c) 12%,#fff);text-decoration-thickness:3px}
.url-line.big{font-size:33px;font-weight:700}
.between{display:flex;justify-content:center;color:#fff;filter:drop-shadow(0 3px 6px rgba(0,0,0,.45))}
.banner{margin:0 -26px -28px;padding:18px 24px;display:flex;flex-direction:column;gap:12px;background:#2a2631;color:#fff;font-size:19px;font-weight:700;opacity:.5}
.banner .chip{font-size:16px;padding:7px 14px}
.bigx{position:absolute;right:30px;bottom:-4px;color:var(--c);filter:drop-shadow(0 4px 0 #fff)}
.photo{position:relative;flex:none;border-radius:14px;overflow:hidden;background:linear-gradient(150deg,var(--a),var(--b))}
.photo i{position:absolute;left:0;right:0;bottom:0;height:58%;background:rgba(255,255,255,.42);clip-path:polygon(0 100%,0 62%,28% 18%,50% 66%,70% 36%,100% 74%,100% 100%)}
.photo .sel{position:absolute;right:8px;top:8px;width:36px;height:36px;box-shadow:0 0 0 3px #fff}
.halves{position:relative;width:480px}
.halves .over{position:absolute;inset:0;box-shadow:none;clip-path:polygon(62% 0,100% 0,100% 100%,38% 100%)}
.halves.stack{height:440px}
.win.dark{background:#17151d;color:#eee}
.win.dark .bar{background:#24212c}
.win.dark .bar span{background:#17151d}
.win.dark .ln{background:#3a3645}
.win.dark .ln.h{background:color-mix(in srgb,var(--c) 40%,#fff)}
.win.gray .ln.h{background:#8b8b8b}
.win.gray .bar i:first-child{background:#8b8b8b}
.warm{position:absolute;inset:0;background:#ff9d1f;mix-blend-mode:multiply;opacity:.45}
.moon{position:absolute;right:6px;top:6px;z-index:5;width:96px;height:96px;border-radius:50%;box-shadow:-26px 14px 0 0 #ffd166;transform:translateX(18px)}
.grid3{display:grid;grid-template-columns:repeat(3,152px);gap:16px;padding:20px;border-radius:26px;background:#fff;box-shadow:0 44px 70px -30px rgba(0,0,0,.65)}
.gauge .g0,.gauge .g1{fill:none;stroke-width:30;stroke-linecap:round}
.gauge .g0{stroke:#eceaf1}.gauge .g1{stroke:var(--c)}
.gauge line{stroke:#1b1820;stroke-width:9;stroke-linecap:round}
.gauge circle{fill:#1b1820}
.gauge{align-self:center}
.aa{color:#fff;font-weight:800;text-shadow:0 4px 14px rgba(0,0,0,.4)}
.ph{display:grid;place-items:center;flex:none;height:78px;border-radius:14px;border:2px dashed #c9c4d3;background:#f6f5f9;color:#8b8594;font-size:18px;font-weight:700}
.ph.tall{height:132px}
.pip{position:absolute;right:0;bottom:34px;z-index:3;display:grid;place-items:center;width:290px;height:174px;border-radius:20px;color:#fff;background:linear-gradient(135deg,var(--c),#241226);box-shadow:0 0 0 6px #fff,0 40px 60px -20px rgba(0,0,0,.75)}
.seek{position:absolute;left:18px;right:18px;bottom:16px;height:7px;border-radius:9px;background:rgba(255,255,255,.35)}
.seek i{display:block;width:42%;height:7px;border-radius:9px;background:#fff}
.video{position:relative;display:grid;place-items:center;height:230px;flex:none;border-radius:16px;color:#fff;background:linear-gradient(135deg,#2a2540,color-mix(in srgb,var(--c) 70%,#14101c))}
.say{margin:0;font-size:31px;line-height:1.45;font-weight:700;color:#1b1820}
.say mark{background:color-mix(in srgb,var(--c) 28%,#fff);color:inherit;border-radius:6px;padding:0 3px}
.wave{display:flex;align-items:center;gap:7px}
.wave i{width:9px;border-radius:9px;background:#fff;box-shadow:0 4px 12px rgba(0,0,0,.35)}
.read{position:absolute;left:70px;right:0;top:96px;display:flex;flex-direction:column;gap:14px;padding:32px 36px;border-radius:24px;background:#fff;box-shadow:0 0 0 4px var(--c),0 44px 70px -26px rgba(0,0,0,.7)}
.by{display:flex;align-items:center;gap:10px;color:var(--c)}
.sheet{position:relative;width:360px;display:flex;flex-direction:column;gap:13px;padding:34px 32px 40px;border-radius:18px;background:#fff;color:#1b1820;box-shadow:0 44px 70px -30px rgba(0,0,0,.65)}
.pdftag{position:absolute;left:-30px;bottom:56px;padding:10px 28px;border-radius:12px;background:var(--c);color:#fff;font-size:40px;font-weight:800;letter-spacing:2px;box-shadow:0 18px 30px -14px rgba(0,0,0,.6)}
.dial{width:300px;height:300px;align-self:center;display:grid;place-items:center;border-radius:50%;background:conic-gradient(var(--c) 0 72%,#eceaf1 72% 100%)}
.dial>div{display:grid;place-content:center;text-align:center;width:248px;height:248px;border-radius:50%;background:#fff}
.dial strong{font-size:70px;letter-spacing:-2px}
.bubble{padding:24px 32px;border-radius:30px;font-size:38px;font-weight:800;box-shadow:0 30px 50px -24px rgba(0,0,0,.65)}
.bubble small{display:block;margin-top:4px;font-size:18px;font-weight:700;opacity:.65}
.bubble.a{align-self:flex-start;background:#fff;color:#1b1820;border-bottom-left-radius:6px}
.bubble.b{align-self:flex-end;background:var(--c);color:#fff;border-bottom-right-radius:6px;box-shadow:0 0 0 3px rgba(255,255,255,.7),0 30px 50px -24px rgba(0,0,0,.65)}
.bubble.q{font-size:27px;padding:20px 28px}
.bigq{align-self:center;margin-top:6px;font-size:96px;line-height:1;font-weight:800;color:#fff;text-shadow:0 8px 20px rgba(0,0,0,.4)}
.stats{position:absolute;left:30px;right:30px;bottom:26px;display:flex;justify-content:space-between}
.bars{display:flex;align-items:flex-end;gap:10px;height:96px}
.bars i{flex:1;border-radius:8px;background:var(--c)}
.clock{align-self:center;position:relative;width:96px;height:96px;border-radius:50%;border:10px solid var(--c)}
.clock::before,.clock::after{content:"";position:absolute;left:34px;top:14px;width:8px;height:32px;border-radius:8px;background:#1b1820}
.clock::after{top:34px;left:38px;width:26px;height:8px}
.price{font-size:150px;font-weight:800;line-height:1;letter-spacing:-6px;color:var(--c)}
.switch{position:relative;width:62px;height:34px;border-radius:99px;background:var(--c)}
.switch::after{content:"";position:absolute;right:4px;top:4px;width:26px;height:26px;border-radius:50%;background:#fff}
.strike{position:absolute;left:34%;right:34%;top:92px;height:9px;border-radius:9px;background:var(--c);box-shadow:0 0 0 4px #fff;transform:rotate(-38deg)}
.lost{padding:34px 0 26px;text-align:center;font-size:170px;font-weight:800;line-height:1;letter-spacing:-6px;color:var(--c)}
.envelope{color:#fff;filter:drop-shadow(0 30px 34px rgba(0,0,0,.4))}
.caret{width:4px;height:34px;background:var(--c)}
`;

module.exports = { SCENES, CSS, badge, chip };
