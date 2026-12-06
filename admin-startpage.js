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
  const TEMPLATE_HINT = {
    hero: "One big picture with the title on it. Best for a single important thing.",
    cards: "Two pictures per row, with the title underneath.",
    list: "Small picture on the left, title and a line of text. Good for news.",
    carousel: "A row people swipe sideways.",
    app: "An app icon, its name, one line and an Install button.",
    note: "Text only. No picture. Good for an announcement."
  };
  const blankItem = () => ({ id: "i" + Math.random().toString(36).slice(2, 8), title: "", text: "", image: "", video: "", button: "", url: "", sponsored: false, on: true, from: "", to: "" });
  const blankSection = template => ({ id: "s" + Math.random().toString(36).slice(2, 8), title: "", template, platform: "all", on: true, from: "", to: "", items: [blankItem()] });

  const STYLE = `
  .spe-grid{display:grid;grid-template-columns:minmax(0,1fr) 400px;gap:18px;align-items:start}
  @media (max-width:1000px){.spe-grid{grid-template-columns:1fr}}
  .spe-sec{border:1px solid var(--line);border-radius:14px;padding:14px;margin-bottom:14px;background:var(--card)}
  .spe-sec.off{opacity:.62}
  .spe-row{display:flex;flex-wrap:wrap;gap:10px;align-items:end}
  .spe-row label{display:flex;flex-direction:column;gap:4px;font-size:12px;font-weight:700;color:var(--muted,#777);min-width:120px;flex:1}
  .spe-row label.sm{flex:0 0 auto;min-width:0}
  .spe input[type=text],.spe input[type=url],.spe input[type=date],.spe select{font:inherit;font-size:13px;font-weight:500;padding:8px 10px;border:1px solid var(--line);border-radius:10px;background:var(--bg2,var(--card));color:var(--text);min-width:0}
  .spe input:focus,.spe select:focus{outline:0;border-color:var(--accent)}
  .spe-item{border:1px dashed var(--line);border-radius:12px;padding:12px;margin-top:10px}
  .spe-item.off{opacity:.6}
  .spe-bar{display:flex;gap:6px;align-items:center;flex-wrap:wrap;margin-top:10px}
  .spe-bar .sp{flex:1}
  .spe-chk{flex-direction:row!important;align-items:center;gap:6px!important;font-weight:600!important;color:var(--text)!important;min-width:0!important;flex:0 0 auto!important}
  .spe-tip{margin:6px 0 0;font-size:12px;color:var(--muted,#777)}
  .spe-problems{margin:0 0 12px;padding:10px 14px;border-radius:12px;background:color-mix(in srgb,#d93025 10%,transparent);color:var(--text);font-size:13px}
  .spe-problems li{margin:3px 0 3px 16px}
  .spe-phone{position:sticky;top:96px}
  .spe-phone iframe{width:100%;height:640px;border:1px solid var(--line);border-radius:22px;background:#fff}
  .spe-bar select{padding:6px 8px}
  .spe-del{color:#d93025}
  `;

  function mount(root, io) {
    if (!document.getElementById("spe-style")) { const st = document.createElement("style"); st.id = "spe-style"; st.textContent = STYLE; document.head.appendChild(st); }
    let feed = { v: 1, sections: [] };
    let previewDevice = "android", previewDark = false, savedText = "", loaded = false;

    root.innerHTML = `<div class="spe">
      <div class="ad-card">
        <h3>Start page</h3>
        <p class="hint">The sections below replace the built-in "Recommended" row on the start page of the Android and Windows apps. Anything marked <b>Sponsored</b> is labelled so on the page. With no sections here, the apps show their built-in picks. Apps look for changes when they are opened, at most every two hours.</p>
        <p class="note" id="speNote" style="text-align:left;margin:8px 0 0"></p>
      </div>
      <div class="spe-grid">
        <div>
          <div id="speProblems"></div>
          <div id="speSections"></div>
          <div class="ad-card">
            <div class="spe-bar" style="margin-top:0">
              <select id="speNewTemplate" aria-label="Layout">${F.TEMPLATES.map(([id, name]) => `<option value="${id}">${esc(name)}</option>`).join("")}</select>
              <button class="sbtn" id="speAdd">Add section</button>
              <button class="sbtn" id="speBuiltIn">Add the built-in picks</button>
              <span class="sp"></span>
              <button class="sbtn" id="speTakeDown">Take everything down</button>
              <button class="sbtn pri" id="speSave">Save and publish</button>
            </div>
          </div>
        </div>
        <div class="spe-phone">
          <div class="spe-bar" style="margin:0 0 8px">
            <b style="font-size:13px">Preview</b><span class="sp"></span>
            <select id="spePreviewDevice" aria-label="Preview device"><option value="android">Android</option><option value="windows">Windows</option></select>
            <select id="spePreviewTheme" aria-label="Preview theme"><option value="light">Light</option><option value="dark">Dark</option></select>
          </div>
          <iframe id="spePreview" title="Preview" sandbox=""></iframe>
          <p class="spe-tip">Shown as the app draws it today, for the chosen device. Sections that are switched off or outside their dates are left out.</p>
        </div>
      </div>
    </div>`;
    const $ = id => root.querySelector("#" + id);
    const note = (text, bad) => { const n = $("speNote"); n.textContent = text || ""; n.style.color = bad ? "#d93025" : ""; };

    function itemHtml(it, s, i, n, count) {
      const f = (k, label, extra = "", type = "text") => `<label class="${extra}">${label}<input type="${type}" data-s="${s}" data-i="${i}" data-k="${k}" value="${esc(it[k])}"></label>`;
      return `<div class="spe-item${it.on === false ? " off" : ""}">
        <div class="spe-row">${f("title", "Title (max 60)")}${f("button", "Button (max 20)", "sm")}</div>
        <div class="spe-row" style="margin-top:8px">${f("text", "Text (max 120)")}</div>
        <div class="spe-row" style="margin-top:8px">${f("url", "Link (https://)")}${f("image", "Picture link (https://)")}${f("video", "Video link, opens when tapped (optional)")}</div>
        <div class="spe-bar">
          <label class="spe-chk"><input type="checkbox" data-s="${s}" data-i="${i}" data-k="sponsored" ${it.sponsored ? "checked" : ""}> Sponsored</label>
          <label class="spe-chk"><input type="checkbox" data-s="${s}" data-i="${i}" data-k="on" ${it.on !== false ? "checked" : ""}> On</label>
          <label class="spe-chk">From <input type="date" data-s="${s}" data-i="${i}" data-k="from" value="${esc(it.from)}"></label>
          <label class="spe-chk">To <input type="date" data-s="${s}" data-i="${i}" data-k="to" value="${esc(it.to)}"></label>
          <span class="sp"></span>
          <button class="sbtn" data-act="item-up" data-s="${s}" data-i="${i}" ${i === 0 ? "disabled" : ""} aria-label="Move up">↑</button>
          <button class="sbtn" data-act="item-down" data-s="${s}" data-i="${i}" ${i === count - 1 ? "disabled" : ""} aria-label="Move down">↓</button>
          <button class="sbtn spe-del" data-act="item-del" data-s="${s}" data-i="${i}">Remove item</button>
        </div></div>`;
    }

    function sectionHtml(sec, s, count) {
      return `<div class="spe-sec${sec.on === false ? " off" : ""}">
        <div class="spe-row">
          <label>Section title (optional, max 40)<input type="text" data-s="${s}" data-k="title" value="${esc(sec.title)}"></label>
          <label class="sm">Layout<select data-s="${s}" data-k="template">${F.TEMPLATES.map(([id, name]) => `<option value="${id}" ${sec.template === id ? "selected" : ""}>${esc(name)}</option>`).join("")}</select></label>
          <label class="sm">Show on<select data-s="${s}" data-k="platform">${F.PLATFORMS.map(p => `<option value="${p}" ${sec.platform === p ? "selected" : ""}>${{ all: "Android and Windows", android: "Android only", windows: "Windows only" }[p]}</option>`).join("")}</select></label>
        </div>
        <p class="spe-tip">${esc(TEMPLATE_HINT[sec.template] || "")}</p>
        <div class="spe-bar">
          <label class="spe-chk"><input type="checkbox" data-s="${s}" data-k="on" ${sec.on !== false ? "checked" : ""}> On</label>
          <label class="spe-chk">From <input type="date" data-s="${s}" data-k="from" value="${esc(sec.from)}"></label>
          <label class="spe-chk">To <input type="date" data-s="${s}" data-k="to" value="${esc(sec.to)}"></label>
          <span class="sp"></span>
          <button class="sbtn" data-act="sec-up" data-s="${s}" ${s === 0 ? "disabled" : ""} aria-label="Move section up">↑</button>
          <button class="sbtn" data-act="sec-down" data-s="${s}" ${s === count - 1 ? "disabled" : ""} aria-label="Move section down">↓</button>
          <button class="sbtn spe-del" data-act="sec-del" data-s="${s}">Remove section</button>
        </div>
        ${sec.items.map((it, i) => itemHtml(it, s, i, i, sec.items.length)).join("")}
        <div class="spe-bar"><button class="sbtn" data-act="item-add" data-s="${s}" ${sec.items.length >= F.LIMITS.items ? "disabled" : ""}>Add item</button><span class="spe-tip" style="margin:0">${sec.items.length} of ${F.LIMITS.items}</span></div>
      </div>`;
    }

    function drawSections() {
      $("speSections").innerHTML = feed.sections.length
        ? feed.sections.map((s, n) => sectionHtml(s, n, feed.sections.length)).join("")
        : `<div class="ad-card"><p class="hint" style="margin:0">Nothing here yet, so the apps show their built-in picks. Add a section, or start from the built-in picks and change them.</p></div>`;
      refresh();
    }

    function previewDoc(sections) {
      const vars = previewDark
        ? "--bg:#000;--card:#17171a;--soft:#26262b;--fg:#f4f4f6;--muted:#9d9da6;--accent:#ff7a1a;color-scheme:dark"
        : "--bg:#f2f2f4;--card:#fff;--soft:#efeff3;--fg:#121214;--muted:#73737c;--accent:#f26500;color-scheme:light";
      return `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>
        :root{${vars}} *{box-sizing:border-box} body{margin:0;padding:14px;background:var(--bg);color:var(--fg);font-family:system-ui,"Segoe UI",Roboto,sans-serif}
        .box{background:var(--card);border-radius:26px;padding:18px 14px;margin-top:12px} h3{margin:0 0 15px 6px;font-size:15px;font-weight:700}
        .empty{padding:40px 10px;text-align:center;color:var(--muted);font-size:13px}
        ${F.css}</style><body>${sections.length ? sections.map(s => F.render(s, { box: "box" })).join("") : '<p class="empty">Nothing to show with these settings. The app would show its built-in picks.</p>'}</body>`;
    }

    function refresh() {
      const problems = F.problems(feed);
      $("speProblems").innerHTML = problems.length ? `<ul class="spe-problems">${problems.map(p => `<li>${esc(p)}</li>`).join("")}</ul>` : "";
      $("speSave").disabled = problems.length > 0;
      $("spePreview").srcdoc = previewDoc(F.live(feed, { platform: previewDevice }));
    }

    // typing and ticking change the data in place, so the cursor stays where it is
    root.addEventListener("input", e => {
      const t = e.target; if (t.dataset.k === undefined) return;
      const sec = feed.sections[+t.dataset.s], target = t.dataset.i !== undefined ? sec.items[+t.dataset.i] : sec;
      target[t.dataset.k] = t.type === "checkbox" ? t.checked : t.value;
      if (t.dataset.k === "template") drawSections();
      else { if (t.type === "checkbox" && t.dataset.k === "on") t.closest(t.dataset.i !== undefined ? ".spe-item" : ".spe-sec").classList.toggle("off", !t.checked); refresh(); }
    });

    const swap = (list, a, b) => { if (b < 0 || b >= list.length) return; [list[a], list[b]] = [list[b], list[a]]; };
    root.addEventListener("click", async e => {
      const b = e.target.closest("button[data-act]"); if (!b) return;
      const s = +b.dataset.s, i = +b.dataset.i, act = b.dataset.act, sec = feed.sections[s];
      if (act === "sec-up") swap(feed.sections, s, s - 1);
      else if (act === "sec-down") swap(feed.sections, s, s + 1);
      else if (act === "sec-del") { if (b.dataset.armed !== "1") { b.dataset.armed = "1"; b.textContent = "Click again to remove"; return; } feed.sections.splice(s, 1); }
      else if (act === "item-add") sec.items.push(blankItem());
      else if (act === "item-up") swap(sec.items, i, i - 1);
      else if (act === "item-down") swap(sec.items, i, i + 1);
      else if (act === "item-del") { if (b.dataset.armed !== "1") { b.dataset.armed = "1"; b.textContent = "Click again to remove"; return; } sec.items.splice(i, 1); if (!sec.items.length) sec.items.push(blankItem()); }
      drawSections();
    });

    $("speAdd").addEventListener("click", () => {
      if (feed.sections.length >= F.LIMITS.sections) { note(`At most ${F.LIMITS.sections} sections.`, true); return; }
      feed.sections.push(blankSection($("speNewTemplate").value)); note(""); drawSections();
    });
    $("speBuiltIn").addEventListener("click", () => {
      if (feed.sections.length >= F.LIMITS.sections) { note(`At most ${F.LIMITS.sections} sections.`, true); return; }
      const sec = blankSection("cards"); sec.title = "Recommended";
      sec.items = BUILT_IN.map(([title, url, image]) => Object.assign(blankItem(), { title, url, image }));
      feed.sections.push(sec); note(""); drawSections();
    });
    $("spePreviewDevice").addEventListener("change", e => { previewDevice = e.target.value; refresh(); });
    $("spePreviewTheme").addEventListener("change", e => { previewDark = e.target.value === "dark"; refresh(); });

    $("speSave").addEventListener("click", async () => {
      if (F.problems(feed).length) return;
      const text = JSON.stringify(feed);
      try { await io.save(text); savedText = text; note("Published. Apps pick it up the next time they are opened (at most every two hours)."); }
      catch (err) { note("Couldn't save: " + (err.code || err.message), true); }
    });
    $("speTakeDown").addEventListener("click", async e => {
      const b = e.currentTarget;
      if (b.dataset.armed !== "1") { b.dataset.armed = "1"; b.textContent = "Click again to take down"; return; }
      b.dataset.armed = ""; b.textContent = "Take everything down";
      try { await io.remove(); feed = { v: 1, sections: [] }; savedText = ""; drawSections(); note("Taken down. The apps go back to their built-in picks."); }
      catch (err) { note("Couldn't take it down: " + (err.code || err.message), true); }
    });
    window.addEventListener("beforeunload", e => { if (loaded && JSON.stringify(feed) !== savedText && feed.sections.length) { e.preventDefault(); e.returnValue = ""; } });

    return {
      async load() {
        try {
          const text = await io.load();
          feed = text ? Object.assign({ v: 1, sections: [] }, JSON.parse(text)) : { v: 1, sections: [] };
          feed.sections.forEach(s => { s.items = s.items || []; });
          savedText = JSON.stringify(feed); loaded = true; note(text ? "" : "Nothing is published yet.");
        } catch (err) { note("Couldn't load: " + (err.code || err.message), true); }
        drawSections();
      }
    };
  }
  window.StartPageEditor = { mount };
})();
