// Site analytics for rapidplusbrowser.online. Write-only: events go straight to Firestore over its REST API
// (no SDK download on every page), and only the admin account can read them back (firebase/firestore.rules).
// Our own statistics use no cookies and no ID that follows a visitor across visits: a random per-tab session id
// (sessionStorage) and a one-bit "has visited before" flag (localStorage) are the only things they keep.
// Google Analytics, which does set cookies, is loaded only after the visitor presses Accept in the notice.
const cfg = window.RAPID_FIREBASE || {};

// "Don't count me": visit any page once with ?notrack on a device/browser to stop counting it (kept in
// localStorage), and ?track to start counting it again. The admin dashboard also sets this on sign-in.
const flag = (set) => {
  try {
    if (set === true) localStorage.setItem("rp_ignore", "1");
    else if (set === false) localStorage.removeItem("rp_ignore");
    return localStorage.getItem("rp_ignore") === "1";
  } catch { return false; }
};
const q0 = new URLSearchParams(location.search);
if (q0.has("notrack")) flag(true); else if (q0.has("track")) flag(false);
const ignored = flag();

// Visitor's privacy choice: "yes" keeps statistics on and allows Google Analytics, "no" switches everything off
// (and the blog's view counter). No choice yet means only our own cookie-free statistics run and the banner asks.
const choice = (set) => { try { if (set) localStorage.setItem("rp_consent", set); return localStorage.getItem("rp_consent"); } catch { return null; } };

let off = choice() === "no" || !cfg.apiKey || !cfg.projectId || navigator.webdriver || ignored ||
  /^\/admin/.test(location.pathname) || !/^https?:$/.test(location.protocol) ||
  /^(localhost|127\.)/.test(location.hostname);

// Google Analytics. "rp_ga" is only set by the Accept button of the notice that names Google, so a yes given to the
// earlier cookie-free notice does not count.
const GA_ID = "G-3DGS8DSYEN";
const gaAllowed = (set) => { try { if (set) localStorage.setItem("rp_ga", "1"); return localStorage.getItem("rp_ga") === "1"; } catch { return false; } };
function startGoogle() {
  if (off || choice() !== "yes" || !gaAllowed()) return;
  window["ga-disable-" + GA_ID] = false;
  if (window.gtag) return;
  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { window.dataLayer.push(arguments); };
  window.gtag("js", new Date());
  window.gtag("config", GA_ID, { allow_google_signals: false, allow_ad_personalization_signals: false });
  const s = document.createElement("script");
  s.async = true;
  s.src = "https://www.googletagmanager.com/gtag/js?id=" + GA_ID;
  document.head.appendChild(s);
}
function stopGoogle() {
  window["ga-disable-" + GA_ID] = true;
  const host = location.hostname.replace(/^www\./, "");
  for (const c of document.cookie.split(";")) {
    const name = c.split("=")[0].trim();
    if (name.startsWith("_ga")) for (const domain of ["", "; domain=." + host, "; domain=" + host]) document.cookie = name + "=; Max-Age=0; path=/" + domain;
  }
}
startGoogle();

const DOCS = `projects/${cfg.projectId}/databases/(default)/documents`;
const URL_COMMIT = `https://firestore.googleapis.com/v1/${DOCS}:commit?key=${cfg.apiKey}`;

const cut = (s, n) => String(s || "").replace(/\s+/g, " ").trim().slice(0, n);
const rid = () => Array.from(crypto.getRandomValues(new Uint8Array(15)), b => "abcdefghijklmnopqrstuvwxyz0123456789"[b % 36]).join("");

function store(kind, key, make) {
  try { let v = window[kind].getItem(key); if (v === null) { v = make(); window[kind].setItem(key, v); return [v, true]; } return [v, false]; }
  catch { return [make(), true]; }
}
const [sid] = store("sessionStorage", "rp_sid", rid);
const [, firstVisit] = store("localStorage", "rp_seen", () => "1");

function browser(ua) {
  if (/FBAN|FBAV|FB_IAB/.test(ua)) return "Facebook app";
  if (/Instagram/.test(ua)) return "Instagram app";
  if (/musical_ly|BytedanceWebview|TikTok/i.test(ua)) return "TikTok app";
  if (/; wv\)/.test(ua)) return "Android WebView";
  if (/Edg\//.test(ua)) return "Edge";
  if (/OPR\/|Opera/.test(ua)) return "Opera";
  if (/SamsungBrowser/.test(ua)) return "Samsung Internet";
  if (/Firefox|FxiOS/.test(ua)) return "Firefox";
  if (/Electron/.test(ua)) return "Rapid+ (Windows)";
  if (/Chrome|CriOS/.test(ua)) return "Chrome";
  if (/Safari/.test(ua)) return "Safari";
  return "Other";
}
function os(ua) {
  if (/Windows NT/.test(ua)) return "Windows";
  if (/Android/.test(ua)) return "Android";
  if (/iPhone|iPad|iPod/.test(ua)) return "iOS";
  if (/CrOS/.test(ua)) return "ChromeOS";
  if (/Mac OS X/.test(ua)) return "macOS";
  if (/Linux/.test(ua)) return "Linux";
  return "Other";
}
function device() {
  const w = Math.min(screen.width, screen.height), touch = matchMedia("(pointer: coarse)").matches;
  return !touch ? "desktop" : w >= 600 ? "tablet" : "mobile";
}

function val(v) {
  if (typeof v === "boolean") return { booleanValue: v };
  if (typeof v === "number") return { integerValue: String(Math.round(v)) };
  return { stringValue: String(v) };
}
function send(type, data, keepalive) {
  if (off) return;
  const fields = { type: val(type), path: val(cut(location.pathname, 200) || "/"), sid: val(sid) };
  for (const [k, v] of Object.entries(data)) if (v !== "" && v !== undefined && v !== null) fields[k] = val(v);
  const body = JSON.stringify({ writes: [{
    update: { name: `${DOCS}/analytics_events/${rid()}`, fields },
    currentDocument: { exists: false },
    updateTransforms: [{ fieldPath: "ts", setToServerValue: "REQUEST_TIME" }]
  }] });
  fetch(URL_COMMIT, { method: "POST", headers: { "Content-Type": "application/json" }, body, keepalive: !!keepalive }).catch(() => {});
}

// Page view
const ua = navigator.userAgent, qs = new URLSearchParams(location.search);
let refHost = "";
try { refHost = document.referrer ? new URL(document.referrer).hostname : ""; } catch { }
if (refHost === location.hostname) refHost = "";
const ref = refHost ? cut(document.referrer, 200) : "";
// some apps open links without a referrer but add a click tag; only the app's name is kept, never the tag itself
if (!refHost && !qs.get("utm_source")) {
  const tag = [["fbclid", "facebook.com"], ["igshid", "instagram.com"], ["ttclid", "tiktok.com"], ["msclkid", "bing.com"]].find(t => qs.has(t[0]));
  if (tag) refHost = tag[1];
}
const pageView = () => send("page_view", {
  title: cut(document.title, 120),
  ref,
  refHost: cut(refHost, 80),
  utmSource: cut(qs.get("utm_source"), 60),
  utmMedium: cut(qs.get("utm_medium"), 60),
  utmCampaign: cut(qs.get("utm_campaign"), 60),
  device: device(),
  browser: browser(ua),
  os: os(ua),
  lang: cut(navigator.language, 20),
  tz: cut(Intl.DateTimeFormat().resolvedOptions().timeZone, 40),
  screen: `${screen.width}x${screen.height}`,
  newVisitor: firstVisit
});
pageView();

// Engagement: visible time and deepest scroll, sent when the page is first hidden or left. The first one also
// says how long the page took to load. Reading that goes on after coming back is added later, marked "more".
let visibleMs = 0, since = document.visibilityState === "visible" ? performance.now() : 0, maxScroll = 0;
let sentMs = 0, sends = 0;
function loadTime() {
  const nav = performance.getEntriesByType("navigation")[0];
  const ms = Math.round((nav && (nav.loadEventEnd || nav.domContentLoadedEventEnd)) || 0);
  return ms > 0 && ms < 600000 ? "load=" + ms : "";
}
function trackScroll() {
  const h = document.documentElement.scrollHeight - innerHeight;
  const pct = h <= 0 ? 100 : Math.round(scrollY / h * 100);
  if (pct > maxScroll) maxScroll = Math.min(100, pct);
}
addEventListener("scroll", trackScroll, { passive: true });
trackScroll();
function flush() {
  if (since) { visibleMs += performance.now() - since; since = 0; }
  const dur = Math.round((visibleMs - sentMs) / 1000);
  if (sends >= 4 || dur < (sends ? 15 : 1)) return;
  send("engage", { dur: Math.min(dur, 86400), scroll: maxScroll, label: sends ? "more" : loadTime() }, true);
  sends++; sentMs = visibleMs;
}
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "hidden") flush();
  else if (!since) since = performance.now();
});
addEventListener("pagehide", flush);
// a page brought back with the Back button counts as a new view
addEventListener("pageshow", e => {
  if (!e.persisted) return;
  visibleMs = 0; sentMs = 0; sends = 0; maxScroll = 0; since = performance.now();
  pageView(); trackScroll();
});

// Other things worth knowing travel as "click" events with a kind in "platform". A few per page at most.
const used = {};
function act(kind, max, data) {
  used[kind] = (used[kind] || 0) + 1;
  if (used[kind] <= max) send("click", { platform: kind, ...data }, true);
}
// words typed into the blog search, with anything that looks like an email address or a long number removed
const clean = s => cut(String(s || "").replace(/\S+@\S+/g, "").replace(/\d[\d\s().+-]{4,}\d/g, ""), 60);
const searched = q => { const label = clean(q).toLowerCase(); if (label.length >= 2) act("search", 3, { label }); };
if (/^\/blog\/search/.test(location.pathname)) {
  searched(qs.get("q"));
  document.addEventListener("submit", e => { const box = e.target.querySelector("input[type=search]"); if (box) searched(box.value); }, true);
}
// that something was copied, not what
document.addEventListener("copy", e => { if (!e.target.closest?.("input, textarea")) act("copy", 1, {}); });
// errors in this site's own scripts, so broken pages can be found and fixed
addEventListener("error", e => {
  if (!e.filename || !e.filename.startsWith(location.origin)) return;
  act("error", 2, { label: cut(e.message, 60), target: cut(new URL(e.filename).pathname + ":" + e.lineno, 120) });
});

// Clicks: download buttons get their own event type; everything else is a plain click.
document.addEventListener("click", e => {
  const el = e.target.closest("a[href], button, summary");
  if (!el) return;
  const label = cut(el.getAttribute("aria-label") || el.innerText || el.querySelector("img")?.alt || el.getAttribute("title"), 60);
  let target = "";
  if (el.tagName === "A") {
    try {
      const u = new URL(el.getAttribute("href"), location.href);
      target = u.hostname === location.hostname ? u.pathname + u.hash : u.hostname + u.pathname;
    } catch { target = el.getAttribute("href"); }
  }
  target = cut(target, 120);
  const href = el.getAttribute("href") || "";
  if (el.matches(".play-badge") || /play\.google\.com\/store\/apps/.test(href)) send("download_click", { platform: "android", label, target }, true);
  else if (el.matches(".win-btn") || /\.exe(\?|$)/i.test(href)) send("download_click", { platform: "windows", label, target }, true);
  else send("click", { label, target }, true);
}, { capture: true });

// ---- Privacy banner: shown once, reopened from "Privacy choices" buttons and links
function banner(force) {
  const answered = choice() === "no" || (choice() === "yes" && gaAllowed());
  if (!force && (ignored || navigator.webdriver || /^\/admin/.test(location.pathname) || !/^https?:$/.test(location.protocol) || answered)) return;
  if (document.getElementById("rp-consent")) return;
  if (!document.getElementById("rp-consent-css")) {
    const st = document.createElement("style"); st.id = "rp-consent-css";
    st.textContent = "#rp-consent{position:fixed;left:16px;bottom:16px;z-index:400;max-width:330px;box-sizing:border-box;padding:12px 14px;border-radius:14px;border:1px solid var(--line,#e7e5e0);background:var(--card,#fff);color:var(--text,#15130f);box-shadow:0 22px 50px -14px rgba(20,18,12,.35);font:13px/1.45 'Plus Jakarta Sans',-apple-system,'Segoe UI',Roboto,sans-serif}" +
      "#rp-consent b{color:var(--text,#15130f)}#rp-consent p{margin:0 0 9px;color:var(--muted,#6b6a65)}#rp-consent a{color:var(--accent,#ff6b00);font-weight:600}" +
      "#rp-consent .rp-row{display:flex;gap:8px;flex-wrap:wrap}#rp-consent button{flex:1 1 0;font:inherit;font-weight:700;font-size:13px;padding:7px 12px;border-radius:10px;cursor:pointer;border:1px solid var(--line,#e7e5e0);background:var(--card,#fff);color:var(--text,#15130f)}" +
      "#rp-consent button.rp-yes{background:var(--accent,#ff6b00);border-color:var(--accent,#ff6b00);color:#fff}#rp-consent button:hover{filter:brightness(.97)}#rp-consent button:focus-visible{outline:2px solid var(--accent,#ff6b00);outline-offset:2px}" +
      "@media(max-width:700px){#rp-consent{left:12px;right:12px;max-width:none;bottom:" + (document.querySelector(".dlbar") ? "92px" : "12px") + "}}@media print{#rp-consent{display:none!important}}";
    document.head.appendChild(st);
  }
  const box = document.createElement("div");
  box.id = "rp-consent"; box.setAttribute("role", "dialog"); box.setAttribute("aria-label", "Privacy choices");
  const cur = choice();
  box.innerHTML = '<p><b>Cookies and stats.</b> Our own page stats use no cookies. If you accept, Google Analytics also runs and sets cookies. <a href="/privacy#analytics">Privacy</a></p>' +
    '<div class="rp-row"><button type="button" class="rp-yes">' + (cur === "yes" && gaAllowed() ? "Stats on" : "Accept") + '</button><button type="button" class="rp-no">' + (cur === "no" ? "Stats off" : "Decline") + '</button></div>';
  box.querySelector(".rp-yes").addEventListener("click", () => { choice("yes"); off = !cfg.apiKey || !cfg.projectId || navigator.webdriver || ignored || /^\/admin/.test(location.pathname) || !/^https?:$/.test(location.protocol) || /^(localhost|127\.)/.test(location.hostname); gaAllowed(true); startGoogle(); box.remove(); });
  box.querySelector(".rp-no").addEventListener("click", () => { choice("no"); off = true; stopGoogle(); box.remove(); });
  document.body.appendChild(box);
}
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", () => banner()); else banner();
document.addEventListener("click", e => { if (e.target.closest("[data-privacy-choice]")) { e.preventDefault(); banner(true); } });
