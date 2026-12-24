// The "Start page" tab of the admin dashboard: write the sections that the Rapid+ start page shows (Android and Windows),
// see them as the apps will draw them, and publish. Uses startfeed.js, the same file the Windows app uses to draw them.
(function () {
  const F = window.StartFeed;
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const BUILT_IN = [
    ["Rapid+ Blog: privacy, security and tech news", "https://rapidplusbrowser.online/blog/", "https://rapidplusbrowser.online/assets/blog/og-default.jpg"],
    ["Rapid+ Browser for your Windows PC", "https://rapidplusbrowser.online/download-windows", "https://rapidplusbrowser.online/assets/og-image.png"],
    ["Memento: your paperwork, remembered", "https://mementoapp.online/", "https://mementoapp.online/assets/og/home.jpg"],
    ["Free online tools from Memento", "https://mementoapp.online/tools/", "https://mementoapp.online/assets/og/tools.jpg"]
  ];
  const NAMES = Object.fromEntries(F.TEMPLATES);
  // Ready-made logos that ship with the website: one tap adds them to the list (and Remove logo takes them away again).
  const READY_LOGOS = [
    { key: "christmas", button: "+ Christmas logo", title: "Christmas", image: "https://rapidplusbrowser.online/assets/start/christmas-2026.webp", from: "2026-12-24", to: "2026-12-27" }
  ];
  const OWN_HOSTS = ["rapidplusbrowser.online", "mementoapp.online"];
  const uid = p => p + Math.random().toString(36).slice(2, 8);
  const blankItem = () => ({ id: uid("i"), title: "", text: "", image: "", video: "", button: "", url: "", sponsored: false, on: true, from: "", to: "" });
  const blankSection = template => ({ id: uid("s"), title: "", template, platform: "all", on: true, from: "", to: "", items: [blankItem()] });
  const isBlank = i => !(i.title || i.url || i.video || i.image || i.text);
  const hasPicture = t => t !== "note";
  const hasButton = t => t === "hero" || t === "app" || t === "note";
  // shorten a long blog headline or summary: at the end of a sentence if there is one, otherwise at a word, marked with "..."
  const fit = (s, max) => {
    s = String(s || "").replace(/\s+/g, " ").trim();
    if (s.length <= max) return s;
    const cut = s.slice(0, max), sentence = cut.match(/^.{40,}[.!?](?= )/);
    if (sentence) return sentence[0];
    return cut.slice(0, cut.lastIndexOf(" ", max - 1)).replace(/[\s,:;.-]+$/, "") + "…";
  };
  const webLink = v => { v = String(v || "").trim(); if (!v) return ""; if (/^http:\/\//i.test(v)) return "https://" + v.slice(7); return /^[a-z][a-z0-9+.-]*:/i.test(v) ? v : "https://" + v.replace(/^\/+/, ""); };

  const STYLE = `
  .spe-lg{display:grid;grid-template-columns:64px minmax(0,1fr);gap:12px;padding:12px;border:1px solid var(--line);border-radius:18px;margin-top:10px}
  .spe-lg.off{opacity:.55}
  .spe-lg .shot{width:64px;height:64px;border-radius:16px;background:#00000040 center/contain no-repeat;display:grid;place-items:center;font-size:10px;color:var(--muted);text-align:center}
  .spe-lg .col{display:grid;gap:8px;min-width:0}
  .spe-lg .row{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
  .spe-lg small.bad{color:#ff6b6b}
  .spe-lghead{display:grid;gap:2px}.spe-lghead small{color:var(--muted);font-size:12px}
  .spe-grid{display:grid;grid-template-columns:minmax(0,1fr) 380px;gap:14px;align-items:start}
  @media (max-width:1100px){.spe-grid{grid-template-columns:minmax(0,1fr)}}
  .spe-tiles{display:grid;grid-template-columns:repeat(auto-fill,minmax(90px,1fr));gap:8px}
  .spe-tile{display:grid;gap:8px;justify-items:center;padding:10px 8px;border-radius:18px;border:1px solid var(--line);background:var(--field);cursor:pointer;font-size:12px;font-weight:700}
  .spe-tile:hover{border-color:var(--accent);color:var(--link)}
  .spe-tile:disabled{opacity:.35;cursor:default}
  .spe-art{display:grid;gap:3px;width:62px;height:44px;align-content:center}
  .spe-art i{display:block;border-radius:3px;background:rgba(255,255,255,.28)}
  .spe-art i.o{background:var(--accent)}
  .a-hero i{height:34px;border-radius:7px}
  .a-cards{grid-template-columns:1fr 1fr}.a-cards i{height:19px}
  .a-list{grid-template-columns:12px 1fr}.a-list i{height:10px}
  .a-carousel{grid-template-columns:26px 26px 12px}.a-carousel i{height:32px;border-radius:5px}
  .a-app{grid-template-columns:18px 1fr 16px;align-items:center}.a-app i{height:18px;border-radius:6px}.a-app i:nth-child(2){height:6px}.a-app i:nth-child(3){height:9px;border-radius:99px}
  .a-note i{height:6px}.a-note i:nth-child(2){width:80%}.a-note i:nth-child(3){width:50%}
  .a-picks{grid-template-columns:1fr 1fr}.a-picks i{height:19px}
  .spe-card{padding:0;overflow:hidden}
  .spe-card.open{border-color:rgba(47,107,255,.5)}
  .spe-head{display:flex;align-items:center;gap:12px;padding:12px 14px;cursor:pointer}
  .spe-head .spe-art{flex:none;transform:scale(.8);margin:-4px}
  .spe-who{flex:1;min-width:0;text-align:left;background:none;border:0;padding:0;cursor:pointer}
  .spe-who b,.spe-who small{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  .spe-who small{color:var(--muted);font-size:12px}
  .spe-card.off .spe-who,.spe-item.off .spe-who{opacity:.5}
  .spe-tools{display:flex;gap:4px;align-items:center;flex:none}
  .spe-tools button{min-width:30px;height:30px;padding:0 8px;border-radius:99px;border:1px solid var(--line);background:none;cursor:pointer;font-size:12px;font-weight:700}
  .spe-tools button:hover{border-color:var(--accent)}
  .spe-tools button:disabled{opacity:.25;cursor:default}
  .spe-body{padding:0 14px 14px;display:grid;grid-template-columns:minmax(0,1fr);gap:10px}
  .spe label.f{display:grid;gap:5px;font-size:12px;font-weight:700;color:var(--muted);min-width:0}
  .spe input[type=text],.spe input[type=url],.spe input[type=date],.spe select{width:100%;font:inherit;font-size:14px;padding:10px 13px;border:1px solid var(--line);border-radius:13px;background:var(--field);color:var(--text);min-width:0;color-scheme:dark}
  .spe input:focus,.spe select:focus{outline:0;border-color:var(--accent)}
  .spe-two{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
  @media (max-width:560px){.spe-two{grid-template-columns:minmax(0,1fr)}}
  .spe-item{border:1px solid var(--line);border-radius:18px;background:#fff}
  .spe-item .spe-head{padding:9px 11px}
  .spe-item .spe-body{padding:2px 12px 12px}
  .spe-thumb{flex:none;width:42px;height:42px;border-radius:12px;background:var(--field) center/cover no-repeat}
  .spe-check{display:inline-flex;align-items:center;gap:8px;font-size:13px;font-weight:700;cursor:pointer}
  .spe-check input,.spe-tools input{width:16px;height:16px;accent-color:var(--accent)}
  .spe details{background:none;border:0;padding:0;margin:0}
  .spe summary{cursor:pointer;font-size:12.5px;font-weight:700;color:var(--link)}
  .spe details>div{display:grid;grid-template-columns:minmax(0,1fr);gap:10px;padding-top:10px}
  .spe-add-item{justify-self:start}
  .spe-quick{display:flex;gap:8px}
  .spe .spe-quick input{flex:1;font-size:16px;padding:14px 18px;border-radius:999px}
  .spe-quick .sbtn{padding:0 24px;font-size:15px}
  .spe-switch{display:flex;align-items:center;gap:12px;cursor:pointer}
  .spe-switch span{flex:1;min-width:0}.spe-switch b,.spe-switch small{display:block}
  .spe-switch small{color:var(--muted);font-size:12.5px;font-weight:600}
  .spe-switch input{appearance:none;-webkit-appearance:none;flex:none;position:relative;width:48px;height:28px;margin:0;border-radius:99px;border:1px solid var(--line);background:var(--field);cursor:pointer;transition:background .2s}
  .spe-switch input::after{content:"";position:absolute;top:3px;left:3px;width:20px;height:20px;border-radius:50%;background:#fff;box-shadow:0 1px 4px rgba(0,0,0,.4);transition:transform .2s}
  .spe-switch input:checked{background:var(--accent);border-color:var(--accent)}
  .spe-switch input:checked::after{transform:translateX(20px)}
  .spe-switch input:disabled{opacity:.45;cursor:default}
  .spe-or{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px;align-items:center}
  .spe .spe-or select{flex:1;min-width:180px;width:auto;border-radius:999px;font-size:13px;padding:8px 14px}
  .spe-quick-note{margin:8px 0 0;color:var(--c3);font-size:13px;font-weight:700}
  .spe-quick-note:empty{display:none}
  .spe-styles{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:6px}
  @media (max-width:640px){.spe-styles{grid-template-columns:repeat(3,minmax(0,1fr))}}
  .spe-styles .spe-tile{padding:6px 4px;gap:2px;font-size:11px;border-radius:14px}
  .spe-styles .spe-art{transform:scale(.72);margin:-6px 0}
  .spe-styles .spe-tile.on{border-color:var(--accent);background:rgba(47,107,255,.14)}
  .spe-pic{display:flex;gap:12px;align-items:center;padding:10px;border-radius:16px;border:1px dashed var(--line)}
  .spe-pic.over{border-color:var(--accent);background:rgba(47,107,255,.1)}
  .spe-shot{flex:none;width:104px;height:68px;border-radius:12px;background:var(--field) center/cover no-repeat;display:grid;place-items:center;color:var(--muted);font-size:11px;font-weight:700}
  .spe-pic>div{flex:1;min-width:0;display:grid;gap:7px}
  .spe-pic .row{display:flex;gap:8px;align-items:center;flex-wrap:wrap}
  .spe-pic small{font-size:12px;color:var(--muted);font-weight:600}
  .spe-pic small.bad{color:var(--c3)}
  .spe-key{display:grid;gap:9px;padding:13px;border-radius:16px;border:1px solid rgba(47,107,255,.5);background:rgba(47,107,255,.07);font-size:13px}
  .spe-key ol{margin:0;padding-left:20px;display:grid;gap:4px}
  .spe-key .row{display:flex;gap:8px;flex-wrap:wrap}
  .spe-key input{flex:1;min-width:180px;width:auto!important}
  @media (max-width:560px){.spe-pic{flex-direction:column;align-items:stretch}.spe-shot{width:100%;height:120px}}
  .spe-bar{position:sticky;bottom:12px;z-index:5;display:flex;flex-wrap:wrap;gap:8px;align-items:center;padding:12px 14px;border-radius:22px;border:1px solid var(--line);background:var(--solid);box-shadow:0 18px 40px -18px #000}
  .spe-bar #speNote{flex-basis:100%;margin:0;text-align:left;font-size:13px;font-weight:700}
  .spe-bar #speState{flex:1;min-width:120px;font-size:13px;font-weight:700;color:var(--muted)}
  .spe-problems{margin:0 0 14px;padding:11px 14px;border-radius:16px;background:rgba(255,143,128,.14);font-size:13px;list-style:none}
  .spe-phone{position:sticky;top:88px}
  .spe-phone .spe-top{display:flex;gap:8px;align-items:center;margin-bottom:8px}
  .spe-phone .spe-top b{flex:1;font-size:13px}
  .spe-phone .spe-top select{width:auto;font-size:12.5px;padding:6px 10px}
  .spe-phone iframe{display:block;width:100%;height:600px;border:1px solid var(--line);border-radius:26px;background:#000}
  @media (max-width:1100px){.spe-phone{position:static}.spe-phone iframe{height:460px}}
  @media (max-width:900px){.spe-bar{bottom:calc(72px + env(safe-area-inset-bottom,0px))}}
  `;

  const art = t => {
    const n = { hero: 1, cards: 4, list: 6, carousel: 3, app: 3, note: 3, picks: 4 }[t];
    const orange = { hero: [0], cards: [0], list: [0], carousel: [0], app: [0], note: [0], picks: [0, 1, 2, 3] }[t];
    return `<span class="spe-art a-${t}">${Array.from({ length: n }, (_, i) => `<i class="${orange.includes(i) ? "o" : ""}"></i>`).join("")}</span>`;
  };

  function mount(root, io) {
    if (!document.getElementById("spe-style")) { const st = document.createElement("style"); st.id = "spe-style"; st.textContent = STYLE; document.head.appendChild(st); }
    let feed = { v: 1, sections: [] };
    let previewDevice = "android", previewDark = true, savedText = JSON.stringify(feed), published = false, loaded = false, checked = false;
    let openSec = null, openItem = null, posts = [];
    const U = window.RapidUpload;
    const local = new Map();      // picture address -> the picture itself, shown until the website has it
    const pending = new Set();    // addresses that are still going online
    const status = new Map();     // item id -> { text, bad }
    let keyFor = null;            // item id that is waiting for the upload key
    const shown = url => local.get(url) || url;

    root.innerHTML = `<div class="spe">
      <div class="spe-grid">
        <div>
          <div class="panel">
            <label class="spe-switch"><span><b>Recommended section</b><small id="speOnState">Loading…</small></span><input type="checkbox" role="switch" id="speOn" checked disabled></label>
          </div>
          <div class="panel" id="speLogoPanel">
            <div class="spe-lghead"><b>Logo of the day</b><small>Shows instead of the Rapid+ logo on the start page between the dates you pick. Leave the dates empty to use it always.</small></div>
            <div id="speLogos"></div>
            <div class="spe-or"><button class="sbtn sm" id="speLogoAdd">+ Add a logo</button>${READY_LOGOS.map(r => `<button class="sbtn sm" data-ready="${r.key}">${r.button}</button>`).join("")}</div>
          </div>
          <div class="panel">
            <div class="spe-quick">
              <input type="url" id="speQuick" inputmode="url" placeholder="Paste a link here" aria-label="Link to add" autocomplete="off">
              <button class="sbtn pri" id="speQuickAdd">Add</button>
            </div>
            <div class="spe-or">
              <select id="speQuickPost" aria-label="Add a blog post" hidden></select>
              <button class="sbtn" data-add="picks">Add ready picks</button>
              <button class="sbtn" data-add="cards">New section</button>
            </div>
            <p class="spe-quick-note" id="speQuickNote"></p>
          </div>
          <div id="speProblems"></div>
          <div id="speSections"></div>
          <div class="spe-bar">
            <p class="note" id="speNote"></p>
            <span id="speState"></span>
            <button class="sbtn" id="speTakeDown" hidden>Take down</button>
            <button class="sbtn pri" id="speSave">Save and publish</button>
          </div>
        </div>
        <div class="spe-phone">
          <div class="spe-top">
            <b>Preview</b>
            <select id="spePreviewDevice" aria-label="Preview device"><option value="android">Android</option><option value="windows">Windows</option></select>
            <select id="spePreviewTheme" aria-label="Preview theme"><option value="dark">Dark</option><option value="light">Light</option></select>
          </div>
          <iframe id="spePreview" title="Preview" sandbox=""></iframe>
        </div>
      </div>
    </div>`;
    const $ = id => root.querySelector("#" + id);
    const note = (text, bad) => { const n = $("speNote"); n.textContent = text || ""; n.classList.toggle("err", !!bad); };
    const findSec = id => feed.sections.find(s => s.id === id);
    const findItem = (sid, iid) => findSec(sid)?.items.find(i => i.id === iid);

    // ---------- drawing ----------
    const sectionName = s => s.title || NAMES[s.template] || "Section";
    const sectionSub = s => [s.title ? NAMES[s.template] : "", `${s.items.length} ${s.items.length === 1 ? "item" : "items"}`, s.platform === "all" ? "" : s.platform === "android" ? "Android only" : "Windows only", s.on === false ? "Off" : ""].filter(Boolean).join(" · ");
    const itemName = i => i.title || "New item";
    const itemSub = i => [i.sponsored ? "Sponsored" : "", i.url.replace(/^https:\/\//, "") || "No link yet", i.on === false ? "Off" : ""].filter(Boolean).join(" · ");
    const thumbStyle = i => F.isHttps(i.image) ? ` style="background-image:url('${esc(shown(i.image.trim()))}')"` : "";
    const input = (k, label, value, extra = "") => `<label class="f">${label}<input data-k="${k}" value="${esc(value)}" ${extra}></label>`;
    const dates = o => `<div class="spe-two">${input("from", "Show from", o.from, 'type="date"')}${input("to", "Until", o.to, 'type="date"')}</div>`;
    const tools = (kind, n, count) => `<span class="spe-tools"><button data-act="${kind}-up" ${n === 0 ? "disabled" : ""} aria-label="Move up">↑</button><button data-act="${kind}-down" ${n === count - 1 ? "disabled" : ""} aria-label="Move down">↓</button><button data-act="${kind}-del" aria-label="Remove">✕</button></span>`;

    const keyHtml = () => `<div class="spe-key">
        <b>One time setup for uploads</b>
        <ol>
          <li><a href="${esc(U.newKeyUrl)}" target="_blank" rel="noopener">Open GitHub and make a new key</a></li>
          <li>Repository access: <b>Only select repositories</b>, then <b>rapidplus</b></li>
          <li>Permissions: <b>Contents</b>, <b>Read and write</b></li>
          <li><b>Generate token</b>, copy it and paste it here</li>
        </ol>
        <div class="row"><input type="password" id="speKey" placeholder="Paste the key" autocomplete="off" aria-label="Upload key"><button class="sbtn pri sm" data-act="key-save">Save key</button><button class="sbtn sm" data-act="key-cancel">Cancel</button></div>
        <small id="speKeyNote" class="err"></small>
      </div>`;

    function showKeyBox() {
      root.querySelector(".spe-key")?.scrollIntoView({ block: "center" });
      root.querySelector("#speKey")?.focus({ preventScroll: true });
    }

    function pictureHtml(it) {
      const st = status.get(it.id);
      return `<div class="spe-pic">
          <span class="spe-shot"${thumbStyle(it)}>${F.isHttps(it.image) ? "" : "No picture"}</span>
          <div>
            <div class="row"><button class="sbtn sm" data-act="pick">Upload picture</button>${it.image ? '<button class="sbtn sm" data-act="pic-del">Remove</button>' : ""}<small class="${st?.bad ? "bad" : ""}">${esc(st?.text || "or drop it here")}</small></div>
            <input data-k="image" type="url" inputmode="url" maxlength="500" placeholder="or paste a picture link" aria-label="Picture link" value="${esc(it.image)}">
            <input type="file" data-file accept="image/*" hidden>
          </div>
        </div>${keyFor === it.id ? keyHtml() : ""}`;
    }

    function itemHtml(sec, it, n) {
      const open = it.id === openItem, t = sec.template;
      return `<div class="spe-item${it.on === false ? " off" : ""}" data-item="${it.id}">
        <div class="spe-head" data-act="item-open">
          ${hasPicture(t) ? `<span class="spe-thumb"${thumbStyle(it)}></span>` : ""}
          <button class="spe-who" data-act="item-open" aria-expanded="${open}"><b>${esc(itemName(it))}</b><small>${esc(itemSub(it))}</small></button>
          ${tools("item", n, sec.items.length)}
        </div>
        ${open ? `<div class="spe-body">
          ${input("url", "Link", it.url, 'type="url" inputmode="url" placeholder="Paste a link" maxlength="500"')}
          ${input("title", "Title", it.title, 'type="text" maxlength="60"')}
          ${hasPicture(t) ? pictureHtml(it) : ""}
          <label class="spe-check"><input type="checkbox" data-k="sponsored" ${it.sponsored ? "checked" : ""}> Sponsored (paid or affiliate link)</label>
          <details><summary>More</summary><div>
            ${input("text", "Short text", it.text, 'type="text" maxlength="120"')}
            <div class="spe-two">${hasButton(t) ? input("button", "Button text", it.button, 'type="text" maxlength="20"') : ""}${input("video", "Video link", it.video, 'type="url" maxlength="500"')}</div>
            ${dates(it)}
            <label class="spe-check"><input type="checkbox" data-k="on" ${it.on !== false ? "checked" : ""}> Show this item</label>
          </div></details>
        </div>` : ""}
      </div>`;
    }

    function sectionHtml(sec, n) {
      const open = sec.id === openSec;
      return `<div class="panel spe-card${open ? " open" : ""}${sec.on === false ? " off" : ""}" data-sec="${sec.id}">
        <div class="spe-head" data-act="sec-open">
          ${art(sec.template)}
          <button class="spe-who" data-act="sec-open" aria-expanded="${open}"><b>${esc(sectionName(sec))}</b><small>${esc(sectionSub(sec))}</small></button>
          ${tools("sec", n, feed.sections.length)}
        </div>
        ${open ? `<div class="spe-body">
          <div class="spe-styles" role="group" aria-label="Look">${F.TEMPLATES.map(([id, name]) => `<button class="spe-tile${sec.template === id ? " on" : ""}" data-act="style" data-style="${id}" aria-pressed="${sec.template === id}">${art(id)}${esc(name)}</button>`).join("")}</div>
          ${sec.items.map((it, i) => itemHtml(sec, it, i)).join("")}
          <button class="sbtn sm spe-add-item" data-act="item-add" ${sec.items.length >= F.LIMITS.items ? "disabled" : ""}>+ Add item</button>
          <details><summary>Section options</summary><div>
            <div class="spe-two">${input("title", "Section name", sec.title, 'type="text" maxlength="40" placeholder="Recommended"')}
              <label class="f">Show on<select data-k="platform"><option value="all">Android and Windows</option><option value="android" ${sec.platform === "android" ? "selected" : ""}>Android only</option><option value="windows" ${sec.platform === "windows" ? "selected" : ""}>Windows only</option></select></label></div>
            ${dates(sec)}
            <label class="spe-check"><input type="checkbox" data-k="on" ${sec.on !== false ? "checked" : ""}> Show this section</label>
          </div></details>
        </div>` : ""}
      </div>`;
    }

    // ---------- logo of the day ----------
    const lstatus = new Map();    // logo id -> { text, bad }
    let logoKeyFor = null;
    const logoWaiting = new Map();
    const logoShot = l => F.isHttps(l.image) ? ` style="background-image:url('${esc(shown(l.image.trim()))}')"` : "";
    const logoKeyHtml = () => `<div class="spe-key">
        <b>One time setup for uploads</b>
        <ol>
          <li><a href="${esc(U.newKeyUrl)}" target="_blank" rel="noopener">Open GitHub and make a new key</a></li>
          <li>Repository access: <b>Only select repositories</b>, then <b>rapidplus</b></li>
          <li>Permissions: <b>Contents</b>, <b>Read and write</b></li>
          <li><b>Generate token</b>, copy it and paste it here</li>
        </ol>
        <div class="row"><input type="password" id="speLogoKey" placeholder="Paste the key" autocomplete="off" aria-label="Upload key"><button class="sbtn pri sm" data-lg="key-save">Save key</button><button class="sbtn sm" data-lg="key-cancel">Cancel</button></div>
        <small id="speLogoKeyNote" class="err"></small>
      </div>`;
    function logoHtml(l) {
      const st = lstatus.get(l.id);
      const input_ = (k, label, value, extra = "") => `<label class="f">${label}<input data-lk="${k}" value="${esc(value)}" ${extra}></label>`;
      return `<div class="spe-lg${l.on === false ? " off" : ""}" data-logo="${l.id}">
        <span class="shot"${logoShot(l)}>${F.isHttps(l.image) ? "" : "No picture"}</span>
        <div class="col">
          <div class="row"><button class="sbtn sm" data-lg="pick">Upload picture</button><button class="sbtn sm" data-lg="del">Remove logo</button><small class="${st?.bad ? "bad" : ""}">${esc(st?.text || "A square picture with a see-through background looks best")}</small><input type="file" data-lgfile accept="image/*" hidden></div>
          <input data-lk="image" type="url" inputmode="url" maxlength="500" placeholder="or paste a picture link" aria-label="Picture link" value="${esc(l.image)}">
          ${input_("title", "Name (only you see it)", l.title, 'type="text" maxlength="40" placeholder="Eid Mubarak"')}
          ${input_("url", "When someone taps it, open (optional)", l.url, 'type="url" inputmode="url" maxlength="500" placeholder="https://"')}
          <div class="spe-two">${input_("from", "Show from", l.from, 'type="date"')}${input_("to", "Until", l.to, 'type="date"')}</div>
          <label class="f">Show on<select data-lk="platform"><option value="all">Android and Windows</option><option value="android" ${l.platform === "android" ? "selected" : ""}>Android only</option><option value="windows" ${l.platform === "windows" ? "selected" : ""}>Windows only</option></select></label>
          <label class="spe-check"><input type="checkbox" data-lk="on" ${l.on !== false ? "checked" : ""}> Show this logo</label>
          ${logoKeyFor === l.id ? logoKeyHtml() : ""}
        </div>
      </div>`;
    }
    function drawLogos() {
      const list = feed.logos || [];
      $("speLogos").innerHTML = list.map(logoHtml).join("");
      $("speLogoAdd").disabled = list.length >= F.LIMITS.logos;
      root.querySelectorAll("[data-ready]").forEach(b => { const r = READY_LOGOS.find(x => x.key === b.dataset.ready); b.disabled = list.length >= F.LIMITS.logos || list.some(l => l.image === r.image); });
    }
    const findLogo = el => { const box = el.closest("[data-logo]"); return box && (feed.logos || []).find(l => l.id === box.dataset.logo); };
    async function putLogo(l, file) {
      if (!U.hasKey()) { logoKeyFor = l.id; logoWaiting.set(l.id, file); drawLogos(); root.querySelector("#speLogoKey")?.focus(); return; }
      lstatus.set(l.id, { text: "Uploading…" }); drawLogos();
      try {
        const { url, preview } = await U.upload(file, { maxSide: 512 });
        local.set(url, preview); pending.add(url); l.image = url;
        lstatus.set(l.id, { text: "Uploaded. Going online, about a minute." }); drawLogos(); refresh();
        U.whenOnline(url).then(ok => { if (ok) pending.delete(url); lstatus.set(l.id, { text: ok ? "Picture is online" : "Still not online. Upload it again.", bad: !ok }); drawLogos(); });
      } catch (err) {
        if (err.needsKey) { logoKeyFor = l.id; logoWaiting.set(l.id, file); }
        lstatus.set(l.id, { text: err.message, bad: true }); drawLogos();
      }
    }
    $("speLogoAdd").addEventListener("click", () => {
      feed.logos = feed.logos || [];
      if (feed.logos.length >= F.LIMITS.logos) return;
      feed.logos.push({ id: uid("l"), title: "", image: "", url: "", platform: "all", on: true, from: "", to: "" });
      drawLogos(); refresh();
    });
    root.querySelectorAll("[data-ready]").forEach(b => b.addEventListener("click", () => {
      const r = READY_LOGOS.find(x => x.key === b.dataset.ready);
      feed.logos = feed.logos || [];
      if (feed.logos.length >= F.LIMITS.logos || feed.logos.some(l => l.image === r.image)) return;
      feed.logos.push({ id: uid("l"), title: r.title, image: r.image, url: "", platform: "all", on: true, from: r.from, to: r.to });
      drawLogos(); refresh();
    }));
    $("speLogos").addEventListener("input", e => {
      const t = e.target, l = findLogo(t); if (!l || t.dataset.lk === undefined) return;
      l[t.dataset.lk] = t.type === "checkbox" ? t.checked : t.value;
      if (t.dataset.lk === "on") t.closest(".spe-lg").classList.toggle("off", !t.checked);
      if (t.dataset.lk === "image") { const shot = t.closest(".spe-lg").querySelector(".shot"), ok = F.isHttps(l.image); shot.style.backgroundImage = ok ? `url("${shown(l.image.trim())}")` : ""; shot.textContent = ok ? "" : "No picture"; }
      refresh();
    });
    $("speLogos").addEventListener("change", e => {
      const t = e.target, l = findLogo(t); if (!l) return;
      if (t.dataset.lgfile !== undefined && t.files?.[0]) { putLogo(l, t.files[0]); t.value = ""; return; }
      if (t.dataset.lk === "url" || t.dataset.lk === "image") { const link = webLink(t.value); if (link !== t.value) { t.value = link; l[t.dataset.lk] = link; refresh(); } }
    });
    $("speLogos").addEventListener("click", async e => {
      const b = e.target.closest("[data-lg]"); if (!b) return;
      const l = findLogo(b); if (!l) return;
      const act = b.dataset.lg;
      if (act === "pick") { if (U.hasKey()) b.closest(".spe-lg").querySelector("[data-lgfile]").click(); else { logoKeyFor = l.id; drawLogos(); root.querySelector("#speLogoKey")?.focus(); } }
      else if (act === "del") { feed.logos = feed.logos.filter(x => x !== l); if (!feed.logos.length) delete feed.logos; drawLogos(); refresh(); }
      else if (act === "key-cancel") { logoKeyFor = null; logoWaiting.delete(l.id); drawLogos(); }
      else if (act === "key-save") {
        const nt = root.querySelector("#speLogoKeyNote"); nt.textContent = "";
        try { await U.useKey(root.querySelector("#speLogoKey").value); } catch (err) { nt.textContent = err.message; return; }
        logoKeyFor = null; lstatus.delete(l.id);
        const file = logoWaiting.get(l.id); logoWaiting.delete(l.id); drawLogos();
        if (file) putLogo(l, file);
      }
    });

    function draw() {
      drawLogos();
      $("speSections").innerHTML = feed.sections.map(sectionHtml).join("");
      $("speOn").checked = !feed.off;
      if (loaded) $("speOnState").textContent = feed.off ? "Off: hidden on every device" : "On: shown on the start page";
      const full = feed.sections.length >= F.LIMITS.sections;
      root.querySelectorAll("[data-add]").forEach(b => { b.disabled = full; });
      const pick = $("speQuickPost");
      if (posts.length && pick.options.length !== posts.length + 1) {
        pick.innerHTML = `<option value="">Add a blog post</option>${posts.map((p, k) => `<option value="${k}">${esc(p.title)}</option>`).join("")}`;
        pick.hidden = false;
      }
      refresh();
    }

    function logoPreview() {
      const l = F.liveLogo(feed, { platform: previewDevice });
      return l ? `<div class="lg"><img src="${esc(shown(l.image))}" alt=""><small>Logo for today${l.title ? `: ${esc(l.title)}` : ""}</small></div>` : "";
    }

    function previewDoc(sections) {
      const vars = previewDark
        ? "--bg:#000;--card:#17171a;--soft:#26262b;--fg:#f4f4f6;--muted:#9d9da6;--accent:#5b93ff;color-scheme:dark"
        : "--bg:#f2f2f4;--card:#fff;--soft:#efeff3;--fg:#121214;--muted:#73737c;--accent:#2f6bff;color-scheme:light";
      return `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>
        :root{${vars}} *{box-sizing:border-box} body{margin:0;padding:14px;background:var(--bg);color:var(--fg);font-family:system-ui,"Segoe UI",Roboto,sans-serif}
        .box{background:var(--card);border-radius:26px;padding:18px 14px;margin-top:12px} h3{margin:0 0 15px 6px;font-size:15px;font-weight:700}
        .empty{padding:40px 10px;text-align:center;color:var(--muted);font-size:13px}
        ${F.css}
        .lg{display:grid;justify-items:center;gap:6px;padding:10px 0 4px}.lg img{width:92px;height:92px;object-fit:contain}.lg small{color:var(--muted);font-size:11px}</style><body>${logoPreview()}${sections.length ? sections.map(s => F.render(s, { box: "box" })).join("") : `<p class="empty">${feed.off ? "The Recommended section is off." : "The apps show their built-in picks."}</p>`}</body>`;
    }

    // what is still being typed is previewed with stand-in words, so the layout shows from the first tap
    function previewFeed() {
      return { v: 1, off: feed.off, logos: feed.logos, sections: feed.sections.map(s => ({ ...s, items: s.items.map(i => ({ ...i, title: i.title || "Your title here", url: F.isHttps(i.url) ? i.url : "https://example.com" })) })) };
    }

    function refresh() {
      const problems = checked ? F.problems(feed) : [];
      $("speProblems").innerHTML = problems.length ? `<ul class="spe-problems">${problems.map(p => `<li>${esc(p)}</li>`).join("")}</ul>` : "";
      $("speState").textContent = JSON.stringify(feed) !== savedText ? "Not published yet" : published ? "Live in the apps" : "";
      $("speTakeDown").hidden = !published;
      $("spePreview").srcdoc = previewDoc(F.live(previewFeed(), { platform: previewDevice }).map(s => ({ ...s, items: s.items.map(i => ({ ...i, image: shown(i.image) })) })));
    }

    // typing updates the headings without redrawing, so the cursor stays where it is
    function retitle(card, sec, itemEl, item) {
      card.querySelector(":scope > .spe-head b").textContent = sectionName(sec);
      card.querySelector(":scope > .spe-head small").textContent = sectionSub(sec);
      if (!item) return;
      itemEl.querySelector(":scope > .spe-head b").textContent = itemName(item);
      itemEl.querySelector(":scope > .spe-head small").textContent = itemSub(item);
      const thumb = itemEl.querySelector(".spe-thumb");
      if (thumb) thumb.style.backgroundImage = F.isHttps(item.image) ? `url("${shown(item.image.trim())}")` : "";
      const big = itemEl.querySelector(".spe-shot");
      if (big) { const ok = F.isHttps(item.image); big.style.backgroundImage = ok ? `url("${shown(item.image.trim())}")` : ""; big.textContent = ok ? "" : "No picture"; }
    }

    function context(el) {
      const card = el.closest("[data-sec]"); if (!card) return null;
      const itemEl = el.closest("[data-item]"), sec = findSec(card.dataset.sec);
      return { card, itemEl, sec, item: itemEl ? findItem(sec.id, itemEl.dataset.item) : null };
    }

    root.addEventListener("input", e => {
      const t = e.target; if (t.dataset.k === undefined) return;
      const c = context(t); if (!c) return;
      const target = c.item || c.sec;
      target[t.dataset.k] = t.type === "checkbox" ? t.checked : t.value;
      if (t.type === "checkbox" && t.dataset.k === "on") (c.itemEl || c.card).classList.toggle("off", !t.checked);
      retitle(c.card, c.sec, c.itemEl, c.item);
      refresh();
    });

    // a finished link gets its https:// and, for your own sites, the title and picture of that page
    root.addEventListener("change", async e => {
      const t = e.target;
      if (!["url", "image", "video"].includes(t.dataset.k)) return;
      const c = context(t); if (!c?.item) return;
      const link = webLink(t.value);
      if (link !== t.value) { t.value = link; c.item[t.dataset.k] = link; retitle(c.card, c.sec, c.itemEl, c.item); refresh(); }
      if (t.dataset.k === "url") await completeFromLink(c.item);
    });

    async function pageDetails(link) {
      try {
        const u = new URL(link);
        if (u.protocol !== "https:" || !OWN_HOSTS.includes(u.hostname)) return null;
        const r = await fetch(u.hostname === "rapidplusbrowser.online" ? u.pathname : u.href);
        if (!r.ok) return null;
        const doc = new DOMParser().parseFromString(await r.text(), "text/html");
        const meta = n => doc.querySelector(`meta[property="${n}"], meta[name="${n}"]`)?.content || "";
        return { title: (meta("og:title") || doc.title).replace(/\s*\|\s*Rapid\+.*$/, ""), text: meta("og:description") || meta("description"), image: meta("og:image") };
      } catch { return null; }
    }
    // put new values on screen without losing the place
    function showValues(item) {
      const itemEl = root.querySelector(`[data-item="${item.id}"]`); if (!itemEl) return;
      itemEl.querySelectorAll("input[data-k]").forEach(i => { if (i.type !== "checkbox") i.value = item[i.dataset.k] || ""; });
      const c = context(itemEl); retitle(c.card, c.sec, itemEl, item); refresh();
    }
    async function fillFromPage(item) {
      if (item.title && item.image) return;
      const d = await pageDetails(item.url); if (!d) return;
      if (!item.title) item.title = fit(d.title, F.LIMITS.title);
      if (!item.text) item.text = fit(d.text, F.LIMITS.text);
      if (!item.image && F.isHttps(d.image)) item.image = d.image;
      showValues(item);
    }
    // a plain name from the address, for links whose page we cannot read: "www.payoneer.com/x" gives "Payoneer"
    function guessName(link) {
      const parts = new URL(link).hostname.replace(/^www\./, "").split(".");
      const word = parts.length > 2 && parts[parts.length - 2].length <= 3 ? parts[parts.length - 3] : parts[parts.length - 2] || parts[0];
      return fit(word.charAt(0).toUpperCase() + word.slice(1), F.LIMITS.title);
    }
    async function completeFromLink(item) {
      if (!F.isHttps(item.url)) return;
      await fillFromPage(item);
      if (!item.title) { item.title = guessName(item.url); showValues(item); }
    }

    const quickNote = text => { $("speQuickNote").textContent = text || ""; };
    const hasRoom = s => s.items.length < F.LIMITS.items || s.items.some(isBlank);

    // a new item goes into the open section, else the last one with room, else a new section
    function placeItem(data) {
      quickNote("");
      let sec = findSec(openSec);
      if (!sec || !hasRoom(sec)) sec = [...feed.sections].reverse().find(hasRoom);
      if (!sec) {
        if (feed.sections.length >= F.LIMITS.sections) { quickNote("The start page is full. Remove something first."); return null; }
        sec = blankSection("cards"); sec.items = [];
        if (!feed.sections.length) sec.title = "Recommended";
        feed.sections.push(sec);
      }
      const item = Object.assign(blankItem(), data), at = sec.items.findIndex(isBlank);
      if (at >= 0) sec.items[at] = item; else sec.items.push(item);
      openSec = sec.id; openItem = item.id; checked = false; note(""); draw();
      root.querySelector(`[data-item="${item.id}"]`).scrollIntoView({ block: "nearest" });
      return item;
    }

    async function quickLink() {
      const box = $("speQuick"), link = webLink(box.value);
      if (!link) { box.focus(); return; }
      let host = ""; try { host = new URL(link).hostname; } catch { }
      if (!F.isHttps(link) || !host.includes(".")) { quickNote("That does not look like a link."); return; }
      const item = placeItem({ url: link }); if (!item) return;
      box.value = "";
      await completeFromLink(item);
      // ready to be typed over, unless the person has moved on
      const title = root.querySelector(`[data-item="${item.id}"] input[data-k="title"]`);
      if (title && (document.activeElement === document.body || document.activeElement === box)) { title.focus({ preventScroll: true }); title.select(); }
    }

    async function quickPost(post) {
      const item = placeItem({ url: post.url, title: fit(post.title, F.LIMITS.title), text: fit(post.text, F.LIMITS.text) }); if (!item) return;
      const d = await pageDetails(post.url);
      if (d && item.url === post.url && !item.image && F.isHttps(d.image)) { item.image = d.image; showValues(item); }
    }

    $("speQuickAdd").addEventListener("click", quickLink);
    $("speQuick").addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); quickLink(); } });
    // pasting a whole link is enough, no button needed
    $("speQuick").addEventListener("paste", () => setTimeout(() => { if (/^\s*(https?:\/\/)?[^\s\/]+\.[a-z]{2,}(\/\S*)?\s*$/i.test($("speQuick").value)) quickLink(); }, 0));
    $("speQuickPost").addEventListener("change", e => { const k = e.target.value; e.target.value = ""; if (k !== "") quickPost(posts[+k]); });

    async function loadPosts() {
      try {
        const r = await fetch("/blog/feed.xml", { cache: "no-store" }); if (!r.ok) return;
        const xml = new DOMParser().parseFromString(await r.text(), "text/xml");
        posts = [...xml.querySelectorAll("item")].slice(0, 20).map(x => {
          const get = n => x.querySelector(n)?.textContent.trim() || "";
          return { title: get("title"), url: get("link"), text: get("description") };
        }).filter(p => p.title && F.isHttps(p.url));
      } catch { }
    }

    // redraw one item's picture box, if it is on screen
    function say(item, text, bad) {
      status.set(item.id, { text, bad });
      const small = root.querySelector(`[data-item="${item.id}"] .spe-pic small`);
      if (small) { small.textContent = text; small.classList.toggle("bad", !!bad); }
    }

    // only the picture box changes, so whatever is being typed elsewhere stays put
    function redrawPicture(item) {
      const itemEl = root.querySelector(`[data-item="${item.id}"]`);
      const box = itemEl?.querySelector(".spe-pic");
      if (box) {
        const holder = document.createElement("div"); holder.innerHTML = pictureHtml(item);
        box.replaceWith(holder.firstElementChild);
        const c = context(itemEl); retitle(c.card, c.sec, itemEl, item);
      }
      refresh();
    }

    const waiting = new Map();    // item id -> picture chosen before the key was added
    async function putPicture(sid, item, file) {
      if (!U.hasKey()) { keyFor = item.id; waiting.set(item.id, file); draw(); showKeyBox(); return; }
      say(item, "Uploading…");
      try {
        const { url, preview } = await U.upload(file, { maxSide: findSec(sid)?.template === "app" ? 320 : 1200 });
        local.set(url, preview); pending.add(url);
        item.image = url; status.set(item.id, { text: "Uploaded. Going online, about a minute." }); redrawPicture(item);
        U.whenOnline(url).then(ok => {
          if (ok) pending.delete(url);
          say(item, ok ? "Picture is online" : "Still not online. Upload it again.", !ok);
        });
      } catch (err) {
        if (err.needsKey) { keyFor = item.id; waiting.set(item.id, file); status.set(item.id, { text: err.message, bad: true }); draw(); }
        else say(item, err.message, true);
      }
    }

    root.addEventListener("change", e => {
      const t = e.target; if (t.dataset.file === undefined || !t.files?.[0]) return;
      const c = context(t); if (c?.item) putPicture(c.sec.id, c.item, t.files[0]);
      t.value = "";
    });
    root.addEventListener("dragover", e => { const box = e.target.closest(".spe-pic"); if (box) { e.preventDefault(); box.classList.add("over"); } });
    root.addEventListener("dragleave", e => { const box = e.target.closest(".spe-pic"); if (box && !box.contains(e.relatedTarget)) box.classList.remove("over"); });
    root.addEventListener("drop", e => {
      const box = e.target.closest(".spe-pic"); if (!box) return;
      e.preventDefault(); box.classList.remove("over");
      const c = context(box), file = e.dataTransfer?.files?.[0];
      if (c?.item && file) putPicture(c.sec.id, c.item, file);
    });

    async function saveKey(sec, item) {
      const note_ = root.querySelector("#speKeyNote");
      note_.textContent = "";
      try { await U.useKey(root.querySelector("#speKey").value); }
      catch (err) { note_.textContent = err.message; return; }
      keyFor = null; status.delete(item.id);
      const file = waiting.get(item.id); waiting.delete(item.id);
      draw();
      if (file) putPicture(sec.id, item, file);
    }

    const swap = (list, a, b) => { if (b < 0 || b >= list.length) return; [list[a], list[b]] = [list[b], list[a]]; };
    const focusLink = () => root.querySelector(`[data-item="${openItem}"] input[data-k="url"]`)?.focus();

    function addSection(kind) {
      if (feed.sections.length >= F.LIMITS.sections) { note(`At most ${F.LIMITS.sections} sections.`, true); return; }
      let sec;
      if (kind === "picks") {
        sec = blankSection("cards"); sec.title = "Recommended";
        sec.items = BUILT_IN.map(([title, url, image]) => Object.assign(blankItem(), { title, url, image }));
        openItem = null;
      } else { sec = blankSection(kind); openItem = sec.items[0].id; }
      quickNote("");
      feed.sections.push(sec); openSec = sec.id; checked = false; note(""); draw();
      root.querySelector(`[data-sec="${sec.id}"]`).scrollIntoView({ behavior: "smooth", block: "nearest" });
      if (openItem) focusLink();
    }

    root.addEventListener("click", e => {
      const add = e.target.closest("[data-add]"); if (add) { addSection(add.dataset.add); return; }
      const b = e.target.closest("[data-act]"); if (!b) return;
      const c = context(b); if (!c) return;
      const act = b.dataset.act, { sec, item } = c, s = feed.sections.indexOf(sec), i = item ? sec.items.indexOf(item) : -1;
      if (act === "pick") { if (U.hasKey()) c.itemEl.querySelector("[data-file]").click(); else { keyFor = item.id; draw(); showKeyBox(); } return; }
      if (act === "pic-del") { item.image = ""; status.delete(item.id); draw(); return; }
      if (act === "key-save") { saveKey(sec, item); return; }
      if (act === "key-cancel") { keyFor = null; waiting.delete(item.id); status.delete(item.id); draw(); return; }
      if (act === "style") { sec.template = b.dataset.style; draw(); return; }
      if (act.endsWith("-del")) {
        if (b.dataset.armed !== "1") { b.dataset.armed = "1"; b.textContent = "Remove?"; return; }
        if (act === "sec-del") feed.sections.splice(s, 1);
        else { sec.items.splice(i, 1); if (!sec.items.length) feed.sections.splice(s, 1); }
      }
      else if (act === "sec-open") { openSec = openSec === sec.id ? null : sec.id; openItem = openSec && sec.items.length === 1 ? sec.items[0].id : null; }
      else if (act === "item-open") openItem = openItem === item.id ? null : item.id;
      else if (act === "sec-up") swap(feed.sections, s, s - 1);
      else if (act === "sec-down") swap(feed.sections, s, s + 1);
      else if (act === "item-up") swap(sec.items, i, i - 1);
      else if (act === "item-down") swap(sec.items, i, i + 1);
      else if (act === "item-add") { const it = blankItem(); sec.items.push(it); openItem = it.id; }
      draw();
      if (act === "item-add") focusLink();
    });

    root.addEventListener("keydown", e => { if (e.key === "Enter" && e.target.id === "speKey") { e.preventDefault(); root.querySelector('[data-act="key-save"]').click(); } });
    $("spePreviewDevice").addEventListener("change", e => { previewDevice = e.target.value; refresh(); });
    $("spePreviewTheme").addEventListener("change", e => { previewDark = e.target.value === "dark"; refresh(); });

    // the switch goes live by itself; anything still being edited stays unpublished
    $("speOn").addEventListener("change", async e => {
      const box = e.target, off = !box.checked, live = JSON.parse(savedText);
      if (off) live.off = true; else delete live.off;
      box.disabled = true;
      try {
        if (!off && !live.sections.length && !(live.logos || []).length) { await io.remove(); published = false; }
        else { await io.save(JSON.stringify(live)); published = true; }
        savedText = JSON.stringify(live);
        if (off) feed.off = true; else delete feed.off;
        note(off ? "Switched off. Apps hide it within two hours." : "Switched on. Apps show it within two hours.");
      } catch (err) { note("Couldn't change it: " + (err.code || err.message), true); }
      box.disabled = false;
      draw();
    });

    $("speSave").addEventListener("click", async () => {
      // rows that were added and never filled in are simply dropped
      feed.sections.forEach(s => { if (s.items.length > 1 && s.items.some(i => !isBlank(i))) s.items = s.items.filter(i => !isBlank(i)); });
      const problems = F.problems(feed);
      if (problems.length) {
        checked = true;
        const m = problems[0].match(/^Section (\d+)/), k = problems[0].match(/, item (\d+):/);
        if (m) { const sec = feed.sections[m[1] - 1]; openSec = sec.id; openItem = k ? sec.items[k[1] - 1].id : null; }
        draw(); $("speProblems").scrollIntoView({ behavior: "smooth", block: "nearest" }); return;
      }
      if (feed.sections.some(s => s.items.some(i => pending.has(i.image))) || (feed.logos || []).some(l => pending.has(l.image))) { note("A picture is still going online. Publish again in a minute.", true); return; }
      const text = JSON.stringify(feed);
      $("speSave").disabled = true;
      try { await io.save(text); savedText = text; published = true; checked = false; note("Published. Apps show it within two hours."); draw(); }
      catch (err) { note("Couldn't save: " + (err.code || err.message), true); }
      $("speSave").disabled = false;
    });
    $("speTakeDown").addEventListener("click", async e => {
      const b = e.currentTarget;
      if (b.dataset.armed !== "1") { b.dataset.armed = "1"; b.textContent = "Click again to take down"; return; }
      b.dataset.armed = ""; b.textContent = "Take down";
      // taking the sections down does not flip the switch: while it is off, that has to stay saved
      const empty = feed.off ? { v: 1, sections: [], off: true } : { v: 1, sections: [] };
      if ((feed.logos || []).length) empty.logos = feed.logos;
      try {
        if (empty.off || empty.logos) await io.save(JSON.stringify(empty)); else await io.remove();
        feed = empty; savedText = JSON.stringify(feed); published = !!(empty.off || empty.logos); checked = false; draw(); note("Taken down.");
      }
      catch (err) { note("Couldn't take it down: " + (err.code || err.message), true); }
    });
    window.addEventListener("beforeunload", e => { if (loaded && JSON.stringify(feed) !== savedText) { e.preventDefault(); e.returnValue = ""; } });

    draw();
    return {
      async load() {
        const postsReady = loadPosts();
        try {
          const text = await io.load();
          feed = text ? Object.assign({ v: 1, sections: [] }, JSON.parse(text)) : { v: 1, sections: [] };
          (feed.logos || []).forEach(l => { l.id = l.id || uid("l"); });
          feed.sections.forEach(s => { s.id = s.id || uid("s"); s.items = (s.items || []).map(i => Object.assign(blankItem(), i)); });
          savedText = JSON.stringify(feed); published = !!text; loaded = true; note("");
          $("speOn").disabled = false;
        } catch (err) { note("Couldn't load: " + (err.code || err.message), true); $("speOnState").textContent = "Couldn't load"; }
        await postsReady;
        draw();
      }
    };
  }
  window.StartPageEditor = { mount };
})();
