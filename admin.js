// Rapid+ admin dashboard. Reads the site's own analytics and community data from Firestore (admin account only).
import { initializeApp, getApps, getApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import { getAuth, signInWithEmailAndPassword, sendPasswordResetEmail, signOut, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import { getFirestore, collection, query, where, orderBy, limit, startAfter, getDocs, getDoc, getCountFromServer, setDoc, deleteDoc, serverTimestamp, Timestamp, writeBatch, doc } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";

const app = getApps().length ? getApp() : initializeApp(window.RAPID_FIREBASE || {});
const auth = getAuth(app);
window.rpAuth = auth; // the Email tab asks it for a sign-in token
const db = getFirestore(app);
const CHUNK = 5000, CAP_START = 10000, CAP_MAX = 50000;
const $ = id => document.getElementById(id);

// ---------- sign in ----------
const loginErr = $("loginErr");
$("loginForm").addEventListener("submit", async e => {
  e.preventDefault(); loginErr.style.color = ""; loginErr.textContent = "";
  try { await signInWithEmailAndPassword(auth, $("email").value.trim(), $("pass").value); }
  catch { loginErr.textContent = "Sign-in failed. Check your email and password."; }
});
$("forgotLink").addEventListener("click", async e => {
  e.preventDefault(); loginErr.style.color = "";
  const email = $("email").value.trim();
  if (!email) { loginErr.textContent = "Type your email first."; return; }
  try { await sendPasswordResetEmail(auth, email); loginErr.style.color = "var(--c6)"; loginErr.textContent = "Reset email sent."; }
  catch { loginErr.textContent = "Couldn't send the reset email."; }
});
$("signOutBtn").addEventListener("click", () => signOut(auth));

$("menu").addEventListener("toggle", () => { $("forgetKeyBtn").hidden = !window.RapidUpload?.hasKey(); });
$("forgetKeyBtn").addEventListener("click", () => window.RapidUpload?.forgetKey());

// ---------- helpers ----------
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const nf = n => Number(n || 0).toLocaleString("en-US");
const pct = (a, b) => b ? Math.round(a / b * 100) + "%" : "–";
const rate = (a, b) => { if (!b) return "–"; const p = a / b * 100; return (p && p < 10 ? p.toFixed(1) : Math.round(p)) + "%"; };
const fmtDur = s => { s = Math.round(s || 0); if (!s) return "–"; const m = Math.floor(s / 60); return m ? `${m}m ${s % 60}s` : `${s}s`; };
const count = (arr, key) => { const m = new Map(); for (const x of arr) { const k = typeof key === "function" ? key(x) : x[key]; if (k === undefined || k === null || k === "") continue; m.set(k, (m.get(k) || 0) + 1); } return m; };
const top = (m, n = 10) => [...m.entries()].sort((a, b) => b[1] - a[1]).slice(0, n);
const p2 = n => String(n).padStart(2, "0");
const dayKey = t => { const d = new Date(t); return `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`; };
const parseDay = s => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };
const avg = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0;
const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
const fmtDay = (d, o = { weekday: "short", day: "numeric", month: "short" }) => d.toLocaleDateString("en-US", o);
const fmtWhen = t => t ? new Date(t).toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }) : "just now";
const millis = v => v && v.toMillis ? v.toMillis() : 0;
const cmpBy = (k, dir) => (a, b) => ((a[k] > b[k]) - (a[k] < b[k])) * dir;
const head = (cols, sort) => `<thead><tr>${cols.map(([k, l]) => `<th data-k="${k}" class="${k === sort[0] ? "sorted" : ""}">${l}${k === sort[0] ? (sort[1] < 0 ? " ↓" : " ↑") : ""}</th>`).join("")}</tr></thead>`;
const emptyRow = (text, cols) => `<tbody><tr><td class="l" colspan="${cols}"><span class="empty">${text}</span></td></tr></tbody>`;
// first click asks, second click does it
function armed(b, text) { if (b.dataset.armed === "1") return true; b.dataset.armed = "1"; b.textContent = text; return false; }

function bars(el, rows, total) {
  if (!rows.length) { el.innerHTML = `<p class="empty">No data yet</p>`; return; }
  const max = Math.max(...rows.map(r => r[1]));
  el.innerHTML = rows.map(([label, n]) => `<div class="barrow" title="${esc(label)}"><i style="width:${Math.max(2, Math.round(n / max * 100))}%"></i><span class="lbl">${esc(label)}</span><span class="n">${nf(n)}</span>${total ? `<span class="p">${pct(n, total)}</span>` : ""}</div>`).join("");
}

// ---------- charts ----------
function niceMax(raw) {
  raw = Math.max(4, raw);
  const mag = 10 ** Math.floor(Math.log10(raw / 4)), step = [1, 2, 2.5, 5, 10].map(m => m * mag).find(s => s * 4 >= raw) || 10 * mag;
  return Math.ceil(step) * 4;
}
function smoothPath(pts) {
  if (pts.length < 3) return pts.map((p, i) => (i ? "L" : "M") + p[0] + "," + p[1]).join(" ");
  let d = "M" + pts[0][0] + "," + pts[0][1];
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] || pts[i], a = pts[i], b = pts[i + 1], c = pts[i + 2] || b, t = .17;
    const lo = Math.min(a[1], b[1]), hi = Math.max(a[1], b[1]), clamp = v => Math.max(lo, Math.min(hi, v));
    d += ` C${a[0] + (b[0] - p0[0]) * t},${clamp(a[1] + (b[1] - p0[1]) * t)} ${b[0] - (c[0] - a[0]) * t},${clamp(b[1] - (c[1] - a[1]) * t)} ${b[0]},${b[1]}`;
  }
  return d;
}
// series: [{key, color, name}] stacked bars; opts.line = {key, color, name}
function chartSvg(points, series, opts = {}) {
  if (!points.length) return `<p class="empty">No data yet</p>`;
  const W = opts.width || 760, H = opts.height || 250, P = { l: 34, r: 6, t: 12, b: 26 }, iw = W - P.l - P.r, ih = H - P.t - P.b, base = P.t + ih, line = opts.line;
  const max = niceMax(Math.max(...points.map(p => series.reduce((a, s) => a + (p[s.key] || 0), 0)), ...(line ? points.map(p => p[line.key] || 0) : [0])));
  const bw = iw / points.length, y = v => P.t + ih - v / max * ih;
  let g = "";
  for (let i = 0; i <= 4; i++) {
    const v = Math.round(max * i / 4), yy = y(v);
    g += `<line x1="${P.l}" x2="${W - P.r}" y1="${yy}" y2="${yy}" stroke="#fff" stroke-opacity="${i ? .07 : .18}"/><text x="${P.l - 8}" y="${yy + 4}" text-anchor="end" font-size="11" fill="#ada8a2">${v}</text>`;
  }
  const step = Math.ceil(points.length / 10), pts = [];
  points.forEach((p, i) => {
    const x = P.l + i * bw; let acc = 0;
    for (const s of series) {
      const v = p[s.key] || 0; if (!v) continue;
      const h = Math.max(0, y(acc) - y(acc + v)), w = Math.min(bw * .64, 46);
      g += `<rect class="bar" x="${x + (bw - w) / 2}" y="${y(acc + v)}" width="${w}" height="${h}" rx="${Math.min(6, w / 4, h / 2)}" style="fill:${s.color}"/>`;
      acc += v;
    }
    if (line) pts.push([x + bw / 2, y(p[line.key] || 0)]);
    if (i % step === 0) g += `<text x="${x + bw / 2}" y="${H - 7}" text-anchor="middle" font-size="11" fill="#ada8a2">${esc(p.short || p.label)}</text>`;
  });
  if (line) {
    const path = smoothPath(pts);
    g += `<path d="${path}" style="fill:none;stroke:${line.color};stroke-width:2.6" stroke-linecap="round"/>`;
    if (points.length <= 31) pts.forEach(p => { g += `<circle cx="${p[0]}" cy="${p[1]}" r="3.4" style="fill:#19171e;stroke:${line.color};stroke-width:2"/>`; });
  }
  points.forEach((p, i) => {
    const tip = [p.label].concat(series.map(s => `${p[s.key] || 0} ${s.name}`)).concat(line ? [`${p[line.key] || 0} ${line.name}`] : []).join("\n");
    g += `<rect x="${P.l + i * bw}" y="${P.t}" width="${bw}" height="${ih}" fill="transparent"><title>${esc(tip)}</title></rect>`;
  });
  return `<svg viewBox="0 0 ${W} ${H}" role="img">${g}</svg>`;
}
function spark(values, color) {
  const v = values.length > 1 ? values : [0, values[0] || 0], max = Math.max(1, ...v), W = 200, H = 36;
  const pts = v.map((n, i) => [i * W / (v.length - 1), H - 3 - n / max * (H - 8)]), path = smoothPath(pts);
  return `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true"><path d="${path} L${W},${H} L0,${H} Z" style="fill:${color};opacity:.14"/><path d="${path}" style="fill:none;stroke:${color};stroke-width:2" vector-effect="non-scaling-stroke"/></svg>`;
}

// ---------- classifying ----------
const SEARCH = /(^|\.)(google|bing|duckduckgo|yahoo|yandex|baidu|ecosia|naver|startpage|qwant)\.|search\.brave\.com/;
const SOCIAL = /(^|\.)(facebook|fb|instagram|twitter|x|t|linkedin|lnkd|reddit|youtube|youtu|tiktok|pinterest|telegram|whatsapp|discord|threads|quora|medium)\.|^t\.me$|^t\.co$|^l\.facebook\.com$|^lm\.facebook\.com$/;
const hostOf = e => e.refHost || (e.ref ? (() => { try { return new URL(e.ref).hostname; } catch { return ""; } })() : "");
function sourceOf(pv) {
  if (pv.utmSource) return "Campaign";
  const h = hostOf(pv);
  if (!h) return "Direct";
  if (SEARCH.test(h)) return "Search";
  if (SOCIAL.test(h)) return "Social";
  return "Referral";
}
const TZ = {
  "Asia/Dhaka": "Bangladesh", "Asia/Kolkata": "India", "Asia/Calcutta": "India", "Asia/Karachi": "Pakistan", "Asia/Kathmandu": "Nepal",
  "Asia/Colombo": "Sri Lanka", "Asia/Dubai": "United Arab Emirates", "Asia/Riyadh": "Saudi Arabia", "Asia/Qatar": "Qatar", "Asia/Kuwait": "Kuwait",
  "Asia/Bahrain": "Bahrain", "Asia/Muscat": "Oman", "Asia/Singapore": "Singapore", "Asia/Kuala_Lumpur": "Malaysia", "Asia/Jakarta": "Indonesia",
  "Asia/Manila": "Philippines", "Asia/Bangkok": "Thailand", "Asia/Ho_Chi_Minh": "Vietnam", "Asia/Saigon": "Vietnam", "Asia/Shanghai": "China",
  "Asia/Hong_Kong": "Hong Kong", "Asia/Taipei": "Taiwan", "Asia/Tokyo": "Japan", "Asia/Seoul": "South Korea", "Asia/Tehran": "Iran",
  "Asia/Baghdad": "Iraq", "Asia/Yangon": "Myanmar", "Asia/Kabul": "Afghanistan", "Europe/London": "United Kingdom", "Europe/Dublin": "Ireland",
  "Europe/Berlin": "Germany", "Europe/Paris": "France", "Europe/Madrid": "Spain", "Europe/Rome": "Italy", "Europe/Amsterdam": "Netherlands",
  "Europe/Brussels": "Belgium", "Europe/Stockholm": "Sweden", "Europe/Oslo": "Norway", "Europe/Zurich": "Switzerland", "Europe/Vienna": "Austria",
  "Europe/Istanbul": "Turkey", "Europe/Moscow": "Russia", "Europe/Kyiv": "Ukraine", "Europe/Kiev": "Ukraine", "Europe/Warsaw": "Poland",
  "Europe/Lisbon": "Portugal", "Europe/Athens": "Greece", "Europe/Bucharest": "Romania", "Africa/Lagos": "Nigeria", "Africa/Cairo": "Egypt",
  "Africa/Nairobi": "Kenya", "Africa/Johannesburg": "South Africa", "Africa/Casablanca": "Morocco", "Africa/Accra": "Ghana",
  "America/New_York": "United States", "America/Chicago": "United States", "America/Denver": "United States", "America/Los_Angeles": "United States",
  "America/Phoenix": "United States", "America/Anchorage": "United States", "Pacific/Honolulu": "United States", "America/Toronto": "Canada",
  "America/Vancouver": "Canada", "America/Edmonton": "Canada", "America/Sao_Paulo": "Brazil", "America/Mexico_City": "Mexico",
  "America/Argentina/Buenos_Aires": "Argentina", "America/Bogota": "Colombia", "America/Lima": "Peru", "America/Santiago": "Chile",
  "Australia/Sydney": "Australia", "Australia/Melbourne": "Australia", "Australia/Brisbane": "Australia", "Australia/Perth": "Australia",
  "Australia/Adelaide": "Australia", "Pacific/Auckland": "New Zealand"
};
const country = tz => tz ? (TZ[tz] || tz) : undefined;
const isBlogPath = p => /^\/blog(\/|$)/.test(p || "");

// ---------- state ----------
const S = { scope: "all", preset: "7", from: null, to: null, trend: "traffic", cap: CAP_START, events: [], prevRaw: null, cursor: null, exhausted: true, sessions: new Map(), selected: null, pSort: ["views", -1], dSort: ["day", -1], filter: "", tab: "overview", recent: [], feed: "all" };
try {
  const saved = JSON.parse(localStorage.getItem("rp_admin") || "null");
  if (saved) { S.preset = saved.preset || "7"; S.scope = ["all", "site", "blog"].includes(saved.scope) ? saved.scope : "all"; if (S.preset === "custom") { S.from = saved.from; S.to = saved.to; } }
} catch { }
// The dashboard's own settings (date range, scope, tab, "new since") follow the admin account, so every browser
// shows the same view. The browser copy is only a fallback for when the account copy cannot be read.
const PREFS = doc(db, "admin_prefs", "main");
let prefsCache = {}, prefsTimer;
async function loadPrefs() {
  try { const sn = await getDoc(PREFS); if (sn.exists()) prefsCache = sn.data(); } catch { }
  const p = prefsCache;
  if (p.preset) {
    S.preset = p.preset; S.scope = ["all", "site", "blog"].includes(p.scope) ? p.scope : "all";
    if (S.preset === "custom") { S.from = p.from || null; S.to = p.to || null; }
  }
}
function savePrefs(patch) {
  Object.assign(prefsCache, patch);
  clearTimeout(prefsTimer);
  prefsTimer = setTimeout(() => { setDoc(PREFS, { ...prefsCache, updated: serverTimestamp() }).catch(() => { }); }, 600);
}
const inScope = e => S.scope === "all" || (S.scope === "blog" ? isBlogPath(e.path) : !isBlogPath(e.path));

function resolveRange() {
  const today = new Date(); today.setHours(0, 0, 0, 0);
  let from, to;
  switch (S.preset) {
    case "today": from = to = today; break;
    case "yesterday": from = to = addDays(today, -1); break;
    case "7": case "30": case "90": from = addDays(today, -(Number(S.preset) - 1)); to = today; break;
    case "all": from = null; to = today; break;
    default: from = S.from ? parseDay(S.from) : addDays(today, -6); to = S.to ? parseDay(S.to) : today;
  }
  if (from && to && from > to) [from, to] = [to, from];
  return { from, to, startMs: from ? from.getTime() : null, endMs: addDays(to, 1).getTime(), days: from ? Math.round((to - from) / 864e5) + 1 : null };
}

// ---------- analytics data ----------
async function fetchPage(startMs, endMs, cursor, n) {
  const cons = [];
  if (startMs != null) cons.push(where("ts", ">=", Timestamp.fromMillis(startMs)));
  cons.push(where("ts", "<", Timestamp.fromMillis(endMs)), orderBy("ts", "desc"));
  if (cursor) cons.push(startAfter(cursor));
  cons.push(limit(n));
  const snap = await getDocs(query(collection(db, "analytics_events"), ...cons));
  const out = snap.docs.map(d => { const e = d.data(); if (!e.ts) return null; e.t = e.ts.toMillis(); e.id = d.id; e.sid = e.sid || "x" + d.id; return e; }).filter(Boolean);
  return { out, last: snap.docs[snap.docs.length - 1], full: snap.docs.length === n };
}
async function fetchUpTo(startMs, endMs, cap, cursor = null, have = 0) {
  let all = [], cur = cursor, full = true;
  while (full && have + all.length < cap) {
    const r = await fetchPage(startMs, endMs, cur, Math.min(CHUNK, cap - have - all.length));
    all = all.concat(r.out); cur = r.last || cur; full = r.full;
  }
  return { events: all, cursor: cur, exhausted: !full };
}
function buildSessions(evs) {
  const m = new Map();
  for (const e of [...evs].sort((a, b) => a.t - b.t)) {
    let s = m.get(e.sid);
    if (!s) { s = { sid: e.sid, events: [], pvs: [], downloads: 0, clicks: 0, dur: 0, start: e.t }; m.set(e.sid, s); }
    s.events.push(e);
    if (e.type === "page_view") s.pvs.push(e);
    else if (e.type === "download_click") s.downloads++;
    else if (e.type === "click") { if (!e.platform) s.clicks++; }
    else if (e.type === "engage") s.dur += e.dur || 0;
  }
  for (const [k, s] of [...m]) {
    if (!s.pvs.length) { m.delete(k); continue; }
    s.entry = s.pvs[0]; s.exit = s.pvs[s.pvs.length - 1];
    s.bounce = s.pvs.length === 1 && !s.clicks && !s.downloads;
  }
  return m;
}
function totals(evs, sess) {
  const dl = evs.filter(e => e.type === "download_click"), ss = [...sess.values()];
  return {
    visits: ss.length, views: evs.filter(e => e.type === "page_view").length,
    android: dl.filter(e => e.platform === "android").length, windows: dl.filter(e => e.platform === "windows").length,
    converted: ss.filter(s => s.downloads).length, newV: ss.filter(s => s.entry.newVisitor === true).length
  };
}

// time buckets for the chosen range: hours for one day, days otherwise
function buckets(ev, sess) {
  const R = resolveRange(), pv = ev.filter(e => e.type === "page_view");
  const first = R.from || (pv.length ? new Date(pv.reduce((a, e) => Math.min(a, e.t), Infinity)) : new Date());
  const startDay = new Date(first); startDay.setHours(0, 0, 0, 0);
  const days = []; for (let d = new Date(startDay); d <= R.to; d = addDays(d, 1)) days.push(new Date(d));
  const hourly = days.length === 1;
  const keyOf = hourly ? t => new Date(t).getHours() : dayKey;
  const list = hourly
    ? Array.from({ length: 24 }, (_, h) => ({ key: h, label: `${h}:00`, short: String(h) }))
    : days.map(d => ({ key: dayKey(d), day: d.getTime(), label: fmtDay(d), short: fmtDay(d, { day: "numeric", month: "short" }) }));
  const map = new Map(list.map(b => [b.key, Object.assign(b, { views: 0, visits: 0, android: 0, windows: 0, newV: 0, converted: 0 })]));
  for (const e of ev) {
    const b = map.get(keyOf(e.t)); if (!b) continue;
    if (e.type === "page_view") b.views++;
    else if (e.type === "download_click") b[e.platform === "windows" ? "windows" : "android"]++;
  }
  for (const s of sess.values()) {
    const b = map.get(keyOf(s.start)); if (!b) continue;
    b.visits++; if (s.entry.newVisitor === true) b.newV++; if (s.downloads) b.converted++;
  }
  return { list, hourly, days };
}

// ---------- render analytics ----------
function render() {
  const ev = S.events.filter(inScope), sess = S.scope === "all" ? S.sessions : buildSessions(ev);
  const pv = ev.filter(e => e.type === "page_view"), eng = ev.filter(e => e.type === "engage"), dl = ev.filter(e => e.type === "download_click"), ck = ev.filter(e => e.type === "click" && !e.platform);
  const ss = [...sess.values()], nS = ss.length, entry = ss.map(s => s.entry);
  const K = totals(ev, sess);
  let P = null;
  if (S.prevRaw) { const pe = S.prevRaw.filter(inScope); P = totals(pe, buildSessions(pe)); }
  const B_ = buckets(ev, sess);

  seedRecent();
  $("scopeSeg").querySelectorAll("button").forEach(b => b.classList.toggle("on", b.dataset.s === S.scope));

  // headline numbers, each with its change against the period before
  const delta = (cur, prev) => {
    if (!P) return "";
    if (!prev) return cur ? `<em class="dlt up" style="font-style:normal">new</em>` : "";
    const d = (cur - prev) / prev * 100;
    if (Math.abs(d) < 0.5) return `<em class="dlt" style="font-style:normal">0%</em>`;
    return `<em class="dlt ${d > 0 ? "up" : "down"}" style="font-style:normal">${d > 0 ? "▲" : "▼"} ${Math.abs(Math.round(d))}%</em>`;
  };
  const kpi = (label, color, value, extra, change, series) => `<div class="kpi" style="--k:${color}"><span>${label}</span><b>${value}</b><small>${change}${extra}</small>${spark(series, color)}</div>`;
  const col = k => B_.list.map(b => b[k]);
  const conv = nS ? K.converted / nS : 0, pconv = P && P.visits ? P.converted / P.visits : 0;
  $("kpis").innerHTML =
    kpi("Visits", "var(--c1)", nf(K.visits), nS ? `${pct(K.newV, nS)} new` : "", delta(K.visits, P?.visits), col("visits")) +
    kpi("Page views", "var(--c5)", nf(K.views), nS ? `${(K.views / nS).toFixed(1)} a visit` : "", delta(K.views, P?.views), col("views")) +
    kpi("Play Store clicks", "var(--c6)", nf(K.android), "", delta(K.android, P?.android), col("android")) +
    kpi("Windows downloads", "var(--c4)", nf(K.windows), "", delta(K.windows, P?.windows), col("windows")) +
    kpi("Download rate", "var(--c2)", rate(K.converted, nS), nS ? `${nf(K.converted)} visits` : "", delta(conv, pconv), B_.list.map(b => b.visits ? b.converted / b.visits : 0));

  renderTrend(B_);

  // overview lists
  const sources = top(count(ss, s => sourceOf(s.entry)), 6);
  bars($("ovSources"), sources, nS);
  bars($("ovPages"), top(count(pv, "path"), 6));
  bars($("ovGeo"), top(count(entry, e => country(e.tz)), 6), nS);
  renderDays(B_);

  // visitors
  $("srcTbl").innerHTML = sources.length ? `<thead><tr><th>Source</th><th>Visits</th><th>Downloads</th><th>Rate</th></tr></thead><tbody>${sources.map(([name, n]) => {
    const got = ss.filter(s => s.downloads && sourceOf(s.entry) === name).length;
    return `<tr><td>${esc(name)}</td><td>${nf(n)}</td><td>${nf(got)}</td><td>${rate(got, n)}</td></tr>`;
  }).join("")}</tbody>` : emptyRow("No data yet", 4);

  const reached = ss.filter(s => s.pvs.some(e => /^\/(download|windows-releases)/.test(e.path))).length;
  const steps = [["All visits", nS], ["Opened a download page", reached], ["Clicked download", K.converted]];
  $("funnel").innerHTML = nS ? steps.map(([l, n]) => `<div class="fstep"><div class="t"><span>${l}</span><span>${nf(n)} · ${rate(n, nS)}</span></div><div class="bar"><i style="width:${Math.max(n ? 1.5 : 0, n / nS * 100)}%"></i></div></div>`).join("") : `<p class="empty">No data yet</p>`;

  bars($("refs"), top(count(entry, hostOf), 8), nS);
  bars($("geo"), top(count(entry, e => country(e.tz)), 8), nS);
  bars($("oses"), top(count(entry, e => e.os ? `${e.os}${e.device ? " · " + e.device : ""}` : ""), 8), nS);
  const camp = top(count(entry.filter(e => e.utmSource), e => [e.utmSource, e.utmMedium, e.utmCampaign].filter(Boolean).join(" / ")), 10);
  $("campPanel").hidden = !camp.length;
  bars($("campaigns"), camp, nS);
  bars($("browsers"), top(count(entry, "browser"), 8), nS);
  bars($("langs"), top(count(entry, e => langName(e.lang)), 8), nS);
  bars($("screens"), top(count(entry, "screen"), 8), nS);
  renderVisits(ss);

  renderActivity(ss, ev, ck);

  // content
  renderPages(ss, pv, eng, dl);
  renderBlog();
  renderExt();

  $("note").classList.remove("err");
  $("note").textContent = S.exhausted ? "" : `Showing the newest ${nf(S.events.length)} events of this range.`;
  $("moreBtn").hidden = S.exhausted || S.events.length >= CAP_MAX;
  if (S.selected) renderDetail(S.selected); else $("detail").hidden = true;
}

function renderTrend(B_) {
  const downloads = S.trend === "downloads";
  $("trendTitle").textContent = `${downloads ? "Downloads" : "Traffic"} ${B_.hourly ? "by hour" : "by day"}`;
  $("trendSeg").querySelectorAll("button").forEach(b => b.classList.toggle("on", b.dataset.m === S.trend));
  const series = downloads
    ? [{ key: "android", color: "var(--c6)", name: "Play Store" }, { key: "windows", color: "var(--c4)", name: "Windows" }]
    : [{ key: "views", color: "rgba(47,107,255,.78)", name: "Page views" }];
  const line = downloads ? null : { key: "visits", color: "var(--c2)", name: "Visits" };
  // narrow screens get a narrower drawing so the labels stay readable
  const narrow = window.innerWidth < 700;
  $("trend").innerHTML = chartSvg(B_.list, series, { line, width: narrow ? 380 : 760, height: narrow ? 230 : 270 });
  $("trendLegend").innerHTML = series.concat(line || []).map(s => `<span><i style="background:${s.color}"></i>${s.name}</span>`).join("");
}

const DAY_COLS = [["day", "Date"], ["visits", "Visits"], ["views", "Views"], ["newV", "New"], ["android", "Play Store"], ["windows", "Windows"]];
function renderDays(B_) {
  const panel = $("dayTbl").closest(".panel");
  panel.hidden = B_.hourly;
  if (B_.hourly) { $("dayTbl").innerHTML = ""; return; }
  const rows = [...B_.list].sort(cmpBy(S.dSort[0], S.dSort[1]));
  $("dayTbl").innerHTML = head(DAY_COLS, S.dSort) + `<tbody>${rows.map(r => `<tr class="row" data-d="${r.key}"><td>${esc(r.label)}</td><td>${nf(r.visits)}</td><td>${nf(r.views)}</td><td>${nf(r.newV)}</td><td>${nf(r.android)}</td><td>${nf(r.windows)}</td></tr>`).join("")}</tbody>`;
}

function renderVisits(ss) {
  const recent = [...ss].sort((a, b) => b.start - a.start).slice(0, 100);
  $("sessCount").textContent = nf(ss.length);
  $("sessTbl").innerHTML = recent.length ? `<thead><tr><th>When</th><th class="l">Landed on</th><th class="l">From</th><th class="l">Country</th><th class="l">System</th><th>Pages</th><th>Time</th><th></th></tr></thead><tbody>${recent.map(s => {
    const e = s.entry;
    return `<tr class="row" data-s="${esc(s.sid)}"><td>${esc(fmtWhen(s.start))}</td><td class="l">${esc(e.path)}</td><td class="l">${esc(hostOf(e) || sourceOf(e))}</td><td class="l">${esc(country(e.tz) || "–")}</td><td class="l">${esc([e.os, e.browser].filter(Boolean).join(" · "))}</td><td>${s.pvs.length}</td><td>${fmtDur(s.dur)}</td><td>${s.downloads ? '<span class="tag dl">Download</span>' : ""}</td></tr>`;
  }).join("")}</tbody>` : emptyRow("No visits in this range", 8);
}

const PAGE_COLS = [["path", "Page"], ["views", "Views"], ["visits", "Visits"], ["entries", "Landings"], ["avgDur", "Time"], ["avgScroll", "Scroll"], ["downloads", "Downloads"]];
function renderPages(ss, pv, eng, dl) {
  const pages = new Map();
  const pg = p => { let o = pages.get(p); if (!o) { o = { path: p, title: "", views: 0, sids: new Set(), entries: 0, scrolls: [], downloads: 0 }; pages.set(p, o); } return o; };
  for (const e of pv) { const o = pg(e.path); o.views++; o.sids.add(e.sid); if (e.title) o.title = e.title; }
  for (const e of eng) { const o = pg(e.path); o.time = (o.time || 0) + (e.dur || 0); if (e.label === "more") continue; o.reads = (o.reads || 0) + 1; if (typeof e.scroll === "number") o.scrolls.push(e.scroll); }
  for (const e of dl) pg(e.path).downloads++;
  for (const s of ss) pg(s.entry.path).entries++;
  const f = S.filter.toLowerCase();
  const rows = [...pages.values()].filter(o => o.views && (!f || o.path.toLowerCase().includes(f) || o.title.toLowerCase().includes(f)))
    .map(o => ({ ...o, visits: o.sids.size, avgDur: o.reads ? o.time / o.reads : 0, avgScroll: o.scrolls.length ? avg(o.scrolls) : -1 }))
    .sort(cmpBy(S.pSort[0], S.pSort[1]));
  $("pagesTbl").innerHTML = head(PAGE_COLS, S.pSort) + (rows.length ? `<tbody>${rows.map(o => `<tr class="row ${o.path === S.selected ? "sel" : ""}" data-p="${esc(o.path)}"><td><span class="pg">${esc(o.path)}<small>${esc(o.title)}</small></span></td><td>${nf(o.views)}</td><td>${nf(o.visits)}</td><td>${nf(o.entries)}</td><td>${fmtDur(o.avgDur)}</td><td>${o.avgScroll < 0 ? "–" : Math.round(o.avgScroll) + "%"}</td><td>${nf(o.downloads)}</td></tr>`).join("")}</tbody>` : emptyRow("No pages found", PAGE_COLS.length));
}

function renderDetail(path) {
  const el = $("detail"), ev = S.events;
  const pv = ev.filter(e => e.type === "page_view" && e.path === path);
  if (!pv.length) { el.hidden = true; return; }
  const all = ev.filter(e => e.type === "engage" && e.path === path), eng = all.filter(e => e.label !== "more");
  const time = eng.length ? all.reduce((a, e) => a + (e.dur || 0), 0) / eng.length : 0;
  const sids = new Set(pv.map(e => e.sid));
  const ss = [...S.sessions.values()].filter(s => sids.has(s.sid));
  const entries = ss.filter(s => s.entry.path === path), bounces = entries.filter(s => s.bounce).length;
  const prev = new Map(), next = new Map();
  for (const s of ss) s.pvs.forEach((e, i) => {
    if (e.path !== path) return;
    const a = s.pvs[i - 1], b = s.pvs[i + 1];
    const pk = a ? a.path : "Landed here (" + sourceOf(e) + ")"; prev.set(pk, (prev.get(pk) || 0) + 1);
    const nk = b ? b.path : "Left the site"; next.set(nk, (next.get(nk) || 0) + 1);
  });
  const dmap = count(pv, e => dayKey(e.t));
  const pts = [...dmap.entries()].sort().map(([k, v]) => ({ label: fmtDay(parseDay(k)), short: fmtDay(parseDay(k), { day: "numeric", month: "short" }), views: v }));
  const title = pv.find(e => e.title)?.title || "";
  const narrow = window.innerWidth < 700;
  el.hidden = false;
  el.innerHTML = `
    <div class="dhead"><div><h3>${esc(path)}</h3><p class="hint">${esc(title)}</p></div><span class="sp"></span>${/^\/(?!\/)/.test(path) ? `<a class="sbtn sm" href="${esc(path)}" target="_blank" rel="noopener">Open</a>` : ""}<button class="sbtn sm" id="closeDetail">Close</button></div>
    <div class="mini">
      <div><span>Views</span><b>${nf(pv.length)}</b></div><div><span>Visits</span><b>${nf(sids.size)}</b></div>
      <div><span>Landings</span><b>${nf(entries.length)}</b></div><div><span>Bounce</span><b>${pct(bounces, entries.length)}</b></div>
      <div><span>Time</span><b>${fmtDur(time)}</b></div><div><span>Scroll</span><b>${eng.length ? Math.round(avg(eng.map(e => e.scroll || 0))) + "%" : "–"}</b></div>
    </div>
    <div class="chart">${chartSvg(pts, [{ key: "views", color: "rgba(47,107,255,.78)", name: "views" }], { width: narrow ? 380 : 1000, height: 190 })}</div>
    <div class="cols c3" style="margin:14px 0 0">
      <div><h4>Came from</h4><div id="dPrev"></div></div><div><h4>Went next</h4><div id="dNext"></div></div><div><h4>Countries</h4><div id="dGeo"></div></div>
    </div>`;
  bars($("dPrev"), top(prev, 6), pv.length); bars($("dNext"), top(next, 6), pv.length); bars($("dGeo"), top(count(pv, e => country(e.tz)), 6), pv.length);
  $("closeDetail").onclick = () => { S.selected = null; render(); };
}

// ---------- Windows app: installer downloads (GitHub) and the app's anonymous counts ----------
// The app sends one tiny record per day, week and month, and one on its first start (firebase/firestore.rules, app_* collections).
// Periods are UTC, the same as the app counts them. Reads are cheap (count queries) and happen once per load of the page or refresh.
const W = { loaded: false };
const utcDay = (t = Date.now()) => { const d = new Date(t); return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()); };
async function countIn(name, a, b) {
  const q = query(collection(db, name), where("ts", ">=", Timestamp.fromMillis(a)), where("ts", "<", Timestamp.fromMillis(b)));
  return (await getCountFromServer(q)).data().count;
}
async function loadWindowsApp() {
  W.loaded = true;
  const today = utcDay(), DAY = 864e5, wd = (new Date(today).getUTCDay() + 6) % 7, now = new Date(today);
  const weekStart = today - wd * DAY, monthStart = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1), monthEnd = Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 1);
  const out = { dl: null, users: null, today: null, week: null, month: null, days: null, vers: null };
  await Promise.all([
    fetch("https://api.github.com/repos/Hasan54y/rapidplus/releases?per_page=100").then(r => r.json()).then(rel => {
      out.dl = rel.filter(x => /^desktop-v/.test(x.tag_name)).map(x => ({ v: x.tag_name.replace("desktop-v", ""), n: x.assets.filter(a => /\.exe$/i.test(a.name)).reduce((s, a) => s + a.download_count, 0) }));
    }).catch(() => { }),
    (async () => {
      try {
        const [users, td, wk, mo, ...days] = await Promise.all([
          getCountFromServer(collection(db, "app_first")).then(s => s.data().count),
          countIn("app_day", today, today + DAY), countIn("app_week", weekStart, weekStart + 7 * DAY), countIn("app_month", monthStart, monthEnd),
          ...Array.from({ length: 14 }, (_, i) => countIn("app_day", today - (13 - i) * DAY, today - (12 - i) * DAY))
        ]);
        Object.assign(out, { users, today: td, week: wk, month: mo, days: days.map((n, i) => ({ label: fmtDay(new Date(today - (13 - i) * DAY), { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" }), short: fmtDay(new Date(today - (13 - i) * DAY), { day: "numeric", month: "short", timeZone: "UTC" }), n })) });
        const snap = await getDocs(query(collection(db, "app_day"), where("ts", ">=", Timestamp.fromMillis(today)), limit(300)));
        out.vers = top(count(snap.docs.map(d => d.data()), "v"), 8);
      } catch { }
    })()
  ]);
  W.data = out;
  renderWindowsApp();
}
function renderWindowsApp() {
  const o = W.data; if (!o) return;
  const total = o.dl ? o.dl.reduce((s, x) => s + x.n, 0) : null, counting = o.users !== null;
  const card = (label, color, value, extra) => `<div class="kpi" style="--k:${color}"><span>${label}</span><b>${value}</b><small>${extra}</small></div>`;
  const v = n => n === null ? "–" : nf(n);
  $("winKpis").innerHTML =
    card("Installer downloads", "var(--c1)", v(total), o.dl ? `${o.dl.length} versions` : "") +
    card("Users counted", "var(--c5)", v(o.users), counting ? "since counting began" : "") +
    card("Active today", "var(--c6)", v(o.today), counting ? "UTC day" : "") +
    card("Active this week", "var(--c2)", v(o.week), counting ? "Monday to Sunday" : "") +
    card("Active this month", "var(--c4)", v(o.month), counting ? "calendar month" : "");
  $("winNote").textContent = counting ? "" : "No counts yet. They start with the app version that sends them.";
  $("winDau").innerHTML = o.days ? chartSvg(o.days, [{ key: "n", color: "var(--c6)", name: "active" }], { width: 520, height: 210 }) : `<p class="empty">No data yet</p>`;
  bars($("winVers"), o.vers || [], o.today || 0);
  bars($("winDl"), o.dl ? o.dl.filter(x => x.n).sort((a, b) => b.n - a.n).slice(0, 8).map(x => ["v" + x.v, x.n]) : [], total || 0);
}

// ---------- activity: what people do ----------
const missing = e => e.type === "page_view" && /^Page not found/i.test(e.title || "");
const kindOf = e => e.type === "page_view" ? (missing(e) ? "error" : "page") : e.type === "download_click" ? "download" : e.type === "engage" ? "time" : e.platform || "click";
function describe(e) {
  const b = s => `<b>${esc(s)}</b>`;
  switch (kindOf(e)) {
    case "page": return `Viewed ${b(e.path)}`;
    case "download": return `${b("Download click")} ${e.platform === "windows" ? "Windows" : "Play Store"}`;
    case "time": return `<span class="hint">Stayed ${fmtDur(e.dur)}${e.label === "more" ? " more" : ""}, scrolled ${Number(e.scroll) || 0}%</span>`;
    case "search": return `Searched ${b(e.label)}`;
    case "copy": return `Copied text on ${b(e.path)}`;
    case "error": return e.type === "page_view" ? `Missing page ${b(e.path)}` : `Page error ${b(e.label || e.target)}`;
    default: return `Clicked ${b(e.label || e.target || "a button")}`;
  }
}
const ago = t => { const s = Math.max(0, Math.round((Date.now() - t) / 1000)); return s < 60 ? "now" : s < 3600 ? Math.floor(s / 60) + "m" : s < 86400 ? Math.floor(s / 3600) + "h" : Math.floor(s / 86400) + "d"; };
const langNames = (() => { try { return new Intl.DisplayNames(["en"], { type: "language" }); } catch { return null; } })();
function langName(code) { if (!code) return ""; try { return langNames?.of(code.split("-")[0]) || code; } catch { return code; } }
const shortHost = h => String(h || "").replace(/^www\./, "");

// events of the range plus whatever has arrived since, without counting any twice
function merged() {
  const R = resolveRange();
  if (R.endMs <= Date.now()) return S.events;
  const have = new Set(S.events.map(e => e.id));
  return S.events.concat(S.recent.filter(e => !have.has(e.id) && (R.startMs == null || e.t >= R.startMs)));
}
function whoMap(list) {
  const m = new Map();
  for (const e of [...list].sort((a, b) => a.t - b.t)) if (e.type === "page_view" && !m.has(e.sid)) m.set(e.sid, e);
  return m;
}
const whoText = e => e ? [country(e.tz), e.device, e.browser].filter(Boolean).join(" · ") : "";

// the loaded range already holds the last half hour when it reaches today, so those are not read twice
function seedRecent() {
  const since = Date.now() - 30 * 60e3, m = new Map(S.recent.map(e => [e.id, e]));
  for (const e of S.events) if (e.t > since) m.set(e.id, e);
  S.recent = [...m.values()].filter(e => e.t > since).sort((a, b) => b.t - a.t);
}
function renderNow() {
  const list = S.recent.filter(inScope);
  $("liveNow").textContent = new Set(S.recent.filter(e => e.t > Date.now() - 5 * 60e3).map(e => e.sid)).size;
  const by = new Map();
  for (const e of list) { if (!by.has(e.sid)) by.set(e.sid, []); by.get(e.sid).push(e); }
  const who = whoMap(S.events.concat(list));
  const rows = [...by.entries()].map(([sid, a]) => {
    a.sort((x, y) => y.t - x.t);
    const first = who.get(sid), doing = a.find(e => e.type !== "engage") || a[0];
    return { sid, t: a[0].t, first, doing, pages: a.filter(e => e.type === "page_view").length };
  }).sort((a, b) => b.t - a.t).slice(0, 40);
  $("nowCount").textContent = nf(by.size);
  $("nowList").innerHTML = rows.length ? rows.map(r => `<li data-s="${esc(r.sid)}"><i class="dot ${r.t > Date.now() - 5 * 60e3 ? "on" : ""}"></i><div><p>${describe(r.doing)}</p><small>${esc([whoText(r.first), r.first ? "from " + (shortHost(hostOf(r.first)) || sourceOf(r.first)) : ""].filter(Boolean).join(" · "))}</small></div><time>${ago(r.t)}</time></li>`).join("") : `<li class="none"><span class="empty">Nobody right now</span></li>`;
}
const FEEDS = [["all", "All"], ["page", "Pages"], ["click", "Clicks"], ["download", "Downloads"], ["search", "Searches"], ["error", "Problems"]];
function renderFeed() {
  const all = merged().filter(inScope), who = whoMap(all);
  const list = all.filter(e => e.type !== "engage" && (S.feed === "all" || kindOf(e) === S.feed)).sort((a, b) => b.t - a.t).slice(0, 80);
  $("feedFilters").innerHTML = FEEDS.map(([k, l]) => `<button data-f="${k}" class="${S.feed === k ? "on" : ""}">${l}</button>`).join("");
  $("feedList").innerHTML = list.length ? list.map(e => `<li data-s="${esc(e.sid)}"><i class="dot k-${kindOf(e)}"></i><div><p>${describe(e)}</p><small>${esc(whoText(who.get(e.sid)) || e.path)}</small></div><time title="${esc(fmtWhen(e.t))}">${ago(e.t)}</time></li>`).join("") : `<li class="none"><span class="empty">Nothing yet</span></li>`;
}
function renderHeat(pv) {
  const grid = Array.from({ length: 7 }, () => Array(24).fill(0));
  for (const e of pv) { const d = new Date(e.t); grid[(d.getDay() + 1) % 7][d.getHours()]++; }
  const max = Math.max(1, ...grid.flat()), names = ["Sat", "Sun", "Mon", "Tue", "Wed", "Thu", "Fri"];
  $("heat").innerHTML = `<span></span>${Array.from({ length: 24 }, (_, h) => `<em>${h % 3 ? "" : h}</em>`).join("")}` +
    grid.map((row, d) => `<em>${names[d]}</em>` + row.map((n, h) => `<i style="--a:${n ? (0.16 + 0.84 * n / max).toFixed(2) : 0}" title="${names[d]} ${h}:00, ${n} views"></i>`).join("")).join("");
}
function miniTable(el, rows, none) {
  el.innerHTML = rows.length ? rows.map(([label, value, sub]) => `<div class="barrow" title="${esc(sub || label)}"><span class="lbl">${esc(label)}</span><span class="n">${esc(value)}</span></div>`).join("") : `<p class="empty">${none}</p>`;
}
function renderActivity(ss, ev, ck) {
  const pv = ev.filter(e => e.type === "page_view"), nS = ss.length, timed = ss.filter(s => s.dur);
  const returning = ss.filter(s => s.entry.newVisitor === false).length;
  const card = (label, color, value, extra) => `<div class="kpi" style="--k:${color}"><span>${label}</span><b>${value}</b><small>${extra}</small></div>`;
  $("actKpis").innerHTML =
    card("Time per visit", "var(--c1)", fmtDur(avg(timed.map(s => s.dur))), "") +
    card("Pages per visit", "var(--c5)", nS ? (pv.length / nS).toFixed(1) : "–", "") +
    card("Left after one page", "var(--c3)", pct(ss.filter(s => s.bounce).length, nS), "") +
    card("Came back", "var(--c6)", pct(returning, nS), nS ? `${nf(returning)} visits` : "");

  renderNow();
  renderFeed();
  renderHeat(pv);
  bars($("entryPages"), top(count(ss, s => s.entry.path), 8), nS);
  bars($("exitPages"), top(count(ss, s => s.exit.path), 8), nS);
  bars($("clicks"), top(count(ck, e => e.label || e.target), 8));
  bars($("searches"), top(count(ev.filter(e => e.platform === "search"), "label"), 8));
  bars($("outbound"), top(count(ck.filter(e => e.target && !e.target.startsWith("/")), e => shortHost(e.target).replace(/\/$/, "")), 8));
  bars($("copies"), top(count(ev.filter(e => e.platform === "copy"), "path"), 8));

  const bins = [["Under 10s", 0, 10], ["10 to 30s", 10, 30], ["30s to 1m", 30, 60], ["1 to 3m", 60, 180], ["Over 3m", 180, Infinity]];
  bars($("lengths"), timed.length ? bins.map(([l, a, z]) => [l, timed.filter(s => s.dur >= a && s.dur < z).length]) : [], timed.length);

  const loads = new Map();
  for (const e of ev) {
    const ms = e.type === "engage" && Number(/^load=(\d+)$/.exec(e.label || "")?.[1]);
    if (!ms) continue;
    if (!loads.has(e.path)) loads.set(e.path, []);
    loads.get(e.path).push(ms);
  }
  // the middle value, so one very slow phone does not decide a page's number
  const middle = a => { const s = [...a].sort((x, y) => x - y); return s[Math.floor((s.length - 1) / 2)]; };
  miniTable($("speed"), [...loads.entries()].map(([p, a]) => [p, middle(a), a.length]).sort((a, b) => b[1] - a[1]).slice(0, 8)
    .map(([p, ms, n]) => [p, (ms / 1000).toFixed(1) + "s", `${p} (${n} loads)`]), "No data yet");

  const bad = new Map();
  for (const e of ev) {
    if (kindOf(e) !== "error") continue;
    const gone = e.type === "page_view", label = gone ? `Missing: ${e.path}` : e.label || e.target;
    const o = bad.get(label) || { n: 0, sub: gone ? (e.ref ? "Linked from " + e.ref : label) : `${e.path} · ${e.target}` };
    o.n++; bad.set(label, o);
  }
  miniTable($("problems"), [...bad.entries()].sort((a, b) => b[1].n - a[1].n).slice(0, 8).map(([l, o]) => [l, nf(o.n), o.sub]), "None found");
}

// ---------- extensions: ratings and page views ----------
const EXTS = {
  adBlock: ["Ad blocker", "ad-blocker"], netspeed: ["Internet speed", "internet-speed"], images: ["Images", "images"], media: ["Video & audio", "video-and-audio"],
  translate: ["Translate", "translate"], read: ["Read aloud", "read-aloud"], scroll: ["Auto scroll", "auto-scroll"], timer: ["Timer", "timer"], pdf: ["Save as PDF", "save-as-pdf"],
  darkPages: ["Dark pages", "dark-pages"], noImages: ["No images", "no-images"], unlockCopy: ["Unlock copying", "unlock-copying"], nightLight: ["Night light", "night-light"],
  grayscale: ["Grayscale", "grayscale"], cookieBanners: ["Cookie banner hider", "cookie-banner-hider"], noAutoplay: ["Stop autoplay", "stop-autoplay"],
  cleanLinks: ["Clean links", "clean-links"], backToTop: ["Back to top", "back-to-top"], largerText: ["Larger text", "larger-text"], reader: ["Reader view", "reader-view"],
  wordCount: ["Word count", "word-count"], pip: ["Picture in picture", "picture-in-picture"], speed: ["Video speed", "video-speed"]
};
let extStats = new Map();
function renderExt() {
  const views = count(S.events.filter(e => e.type === "page_view"), e => (e.path || "").match(/^\/extensions\/([a-z0-9-]+)/)?.[1]);
  const rows = Object.entries(EXTS).map(([id, [name, slug]]) => {
    const d = extStats.get(id) || {}, n = [1, 2, 3, 4, 5].reduce((a, i) => a + (d["r" + i] || 0), 0);
    return { name, slug, n, score: n ? [1, 2, 3, 4, 5].reduce((a, i) => a + i * (d["r" + i] || 0), 0) / n : 0, views: views.get(slug) || 0 };
  }).filter(r => r.views || r.n).sort((a, b) => b.views - a.views || b.n - a.n);
  $("extTbl").innerHTML = rows.length ? `<thead><tr><th>Extension</th><th>Page views</th><th>Rating</th><th>Ratings</th></tr></thead><tbody>${rows.map(r => `<tr><td><a href="/extensions/${r.slug}" target="_blank" rel="noopener">${esc(r.name)}</a></td><td>${nf(r.views)}</td><td>${r.n ? r.score.toFixed(1) + " / 5" : "–"}</td><td>${nf(r.n)}</td></tr>`).join("")}</tbody>` : emptyRow("No views or ratings yet", 4);
}

// ---------- blog, comments, requests, feedback, subscribers ----------
const B = { posts: [], comments: [], requests: [], feedback: [], subs: [], filter: "all", loaded: false };
let seen = Date.now() - 7 * 864e5;
try { seen = Number(localStorage.getItem("rp_admin_seen")) || seen; } catch { }
const markSeen = () => { const t = Date.now(); try { localStorage.setItem("rp_admin_seen", String(t)); } catch { } if (auth.currentUser) savePrefs({ seen: t }); };

const SPAMRE = /(https?:|www\.|\.com|\.net|\.org|\.ru|\.xyz|\.top|\.cn|\.io|bit\.ly|casino|viagra|porn|loan offer|click here|[a-z0-9_.]+@[a-z0-9-]+\.[a-z]{2,})/i;
function spamWhy(c) {
  const r = [], t = c.text || "";
  if (SPAMRE.test(t) || SPAMRE.test(c.name || "")) r.push("link or ad words");
  const L = t.replace(/[^A-Za-z]/g, ""); if (L.length >= 20 && L.replace(/[^A-Z]/g, "").length / L.length > .7) r.push("all caps");
  if (/(.)\1{7,}/.test(t)) r.push("repeated characters");
  if (B.comments.some(x => x.id !== c.id && x.text.trim().toLowerCase() === t.trim().toLowerCase())) r.push("posted more than once");
  return r;
}

function renderBlog() {
  const pv = count(S.events.filter(e => e.type === "page_view" && /^\/blog\/(?!about|contact|advertise|category)[^/]+/.test(e.path || "")), e => e.path.replace(/\/+$/, "").split("/").pop().replace(/\.html$/, ""));
  const slugs = new Set([...B.posts.map(p => p.slug), ...pv.keys()]);
  const rows = [...slugs].map(sl => {
    const p = B.posts.find(x => x.slug === sl) || { views: 0, up: 0, down: 0 };
    return { sl, views: p.views, up: p.up, down: p.down, pv: pv.get(sl) || 0, cv: B.comments.filter(c => c.post === sl && c.status === "visible").length };
  }).sort((a, b) => b.pv - a.pv || b.views - a.views);
  $("postCount").textContent = nf(rows.length);
  $("blogPosts").innerHTML = rows.length ? `<thead><tr><th>Post</th><th>In range</th><th>All time</th><th>Up</th><th>Down</th><th>Comments</th></tr></thead><tbody>${rows.map(r => `<tr><td><a class="pg" href="/blog/${esc(r.sl)}" target="_blank" rel="noopener">${esc(r.sl.replace(/-/g, " "))}</a></td><td>${nf(r.pv)}</td><td>${nf(r.views)}</td><td>${nf(r.up)}</td><td>${nf(r.down)}</td><td>${nf(r.cv)}</td></tr>`).join("")}</tbody>` : emptyRow("No posts read yet", 6);
}

function renderInbox() {
  const flagged = B.comments.filter(c => spamWhy(c).length);
  const F = { all: ["All", B.comments.length], visible: ["Live", B.comments.filter(c => c.status === "visible").length], hidden: ["Hidden", B.comments.filter(c => c.status !== "visible").length], flagged: ["Spam?", flagged.length] };
  $("cmFilters").innerHTML = Object.entries(F).map(([k, [l, c]]) => `<button data-f="${k}" class="${B.filter === k ? "on" : ""}">${l} ${c}</button>`).join("") + (flagged.some(c => c.status === "visible") ? `<button data-act="hideflagged">Hide all spam</button>` : "");
  const list = B.comments.filter(c => B.filter === "all" || (B.filter === "visible" && c.status === "visible") || (B.filter === "hidden" && c.status !== "visible") || (B.filter === "flagged" && spamWhy(c).length));
  const none = text => `<li><span class="empty">${B.loaded ? text : "Loading…"}</span></li>`;
  const fresh = t => t > seen ? "fresh" : "";
  $("cmList").innerHTML = list.length ? list.map(c => {
    const why = spamWhy(c), hid = c.status !== "visible";
    return `<li class="${hid ? "is-hidden" : ""} ${fresh(c.t)}" data-id="${esc(c.id)}"><div class="body"><div class="meta"><b>${esc(c.name || "Anonymous")}</b><a href="/blog/${esc(c.post)}" target="_blank" rel="noopener">${esc(c.post.replace(/-/g, " "))}</a><span>${esc(fmtWhen(c.t))}</span>${hid ? '<span class="pill">Hidden</span>' : ""}${why.length ? `<span class="pill spam">${esc(why.join(", "))}</span>` : ""}</div><div class="text">${esc(c.text)}</div></div><div class="act"><button class="sbtn sm" data-act="toggle">${hid ? "Show" : "Hide"}</button><button class="sbtn sm" data-act="del">Delete</button></div></li>`;
  }).join("") : none("No comments");

  const note = (x, extra) => `<div class="body"><div class="meta"><b>${esc(x.name || "Anonymous")}</b>${extra}<span>${esc(fmtWhen(x.t))}</span></div><div class="text">${esc(x.message)}</div></div>`;
  $("reqCount").textContent = nf(B.requests.length);
  $("reqList").innerHTML = B.requests.length ? B.requests.map(x => `<li class="${fresh(x.t)}" data-id="${esc(x.id)}">${note(x, `<span class="pill">${esc({ android: "Android", windows: "Windows", both: "Both" }[x.platform] || "")}</span>`)}<div class="act"><button class="sbtn sm" data-del>Delete</button></div></li>`).join("") : none("No requests yet");
  $("fbCount").textContent = nf(B.feedback.length);
  $("fbList").innerHTML = B.feedback.length ? B.feedback.map(x => `<li class="${fresh(x.t)}">${note(x, "")}</li>`).join("") : none("No feedback yet");

  $("subCount").textContent = `${nf(B.subs.length)} emails`;
  $("subTbl").innerHTML = B.subs.length ? `<thead><tr><th>Email</th><th class="l">From</th><th class="l">Date</th><th></th></tr></thead><tbody>${B.subs.map(x => `<tr data-id="${esc(x.id)}"><td>${esc(x.email)}</td><td class="l">${esc(x.source || "–")}</td><td class="l">${x.t ? fmtDay(new Date(x.t), { day: "numeric", month: "short", year: "numeric" }) : "just now"}</td><td><button class="sbtn sm" data-del>Remove</button></td></tr>`).join("")}</tbody>` : emptyRow(B.loaded ? "No subscribers yet" : "Loading…", 4);
  renderTodo();
}

const TODO = [
  ["comments", "New comments", "#i-chat", "var(--c5)", "cmPanel", () => B.comments.filter(c => c.t > seen).length],
  ["spam", "Possible spam", "#i-flag", "var(--c3)", "cmPanel", () => B.comments.filter(c => c.status === "visible" && spamWhy(c).length).length],
  ["requests", "New requests", "#i-bulb", "var(--c2)", "reqPanel", () => B.requests.filter(x => x.t > seen).length],
  ["feedback", "New feedback", "#i-heart", "var(--c4)", "fbPanel", () => B.feedback.filter(x => x.t > seen).length],
  ["subs", "New subscribers", "#i-mail", "var(--c6)", "subPanel", () => B.subs.filter(x => x.t > seen).length]
];
function renderTodo() {
  let total = 0;
  $("todo").innerHTML = TODO.map(([id, label, icon, color, panel, get]) => {
    const n = get(); total += n;
    return `<button data-go="${panel}" data-id="${id}"><i style="--k:${color}"><svg class="i"><use href="${icon}"/></svg></i>${label}<b class="${n ? "" : "zero"}">${B.loaded ? nf(n) : "–"}</b></button>`;
  }).join("");
  $("inboxBadge").textContent = total > 99 ? "99+" : total;
  $("inboxBadge").hidden = !total || S.tab === "inbox";
}

async function loadCommunity() {
  const read = async (name, q, map, noteId) => {
    try { const snap = await getDocs(q); B[name] = snap.docs.map(d => map(d.id, d.data())); if (noteId) $(noteId).textContent = ""; }
    catch (err) { if (noteId) $(noteId).textContent = "Couldn't load: " + (err.code || err.message); }
  };
  const newest = (name, field, n) => query(collection(db, name), orderBy(field, "desc"), limit(n));
  await Promise.all([
    read("posts", collection(db, "blog_posts"), (id, e) => ({ slug: id, views: e.views || 0, up: e.up || 0, down: e.down || 0 }), "blogNote"),
    read("comments", newest("blog_comments", "ts", 300), (id, e) => ({ id, post: e.post || "", name: e.name || "", text: e.text || "", status: e.status || "visible", t: millis(e.ts) }), "blogNote"),
    read("requests", newest("requests", "createdAt", 100), (id, e) => ({ id, name: e.name || "", message: e.message || "", platform: e.platform || "", t: millis(e.createdAt) }), "reqNote"),
    read("feedback", newest("feedback", "createdAt", 100), (id, e) => ({ id, name: e.name || "", message: e.message || "", t: millis(e.createdAt) }), "fbNote"),
    read("subs", newest("subscribers", "ts", 2000), (id, e) => ({ id, email: e.email || "", source: e.source || "", t: millis(e.ts) }), "subNote"),
    getDocs(collection(db, "ext_stats")).then(s => { extStats = new Map(s.docs.map(d => [d.id, d.data()])); }).catch(() => { }),
    getCountFromServer(collection(db, "push_subscribers")).then(s => { $("pushCount").textContent = `${nf(s.data().count)} browser alerts`; $("pushCount").hidden = false; }).catch(() => { })
  ]);
  B.loaded = true;
  renderInbox(); renderBlog(); renderExt();
}

async function write(fn, noteId) {
  const b = writeBatch(db); fn(b);
  try { await b.commit(); await loadCommunity(); } catch (err) { $(noteId).textContent = "Couldn't save: " + (err.code || err.message); }
}
$("cmFilters").addEventListener("click", e => {
  const b = e.target.closest("button"); if (!b) return;
  if (b.dataset.f) { B.filter = b.dataset.f; renderInbox(); return; }
  const ids = B.comments.filter(c => c.status === "visible" && spamWhy(c).length).map(c => c.id);
  if (armed(b, `Click again to hide ${ids.length}`)) write(bt => ids.forEach(id => bt.update(doc(db, "blog_comments", id), { status: "hidden" })), "blogNote");
});
$("cmList").addEventListener("click", e => {
  const b = e.target.closest("button[data-act]"), li = e.target.closest("li[data-id]"); if (!b || !li) return;
  const id = li.dataset.id, c = B.comments.find(x => x.id === id); if (!c) return;
  if (b.dataset.act === "toggle") write(bt => bt.update(doc(db, "blog_comments", id), { status: c.status === "visible" ? "hidden" : "visible" }), "blogNote");
  else if (armed(b, "Click again to delete")) write(bt => bt.delete(doc(db, "blog_comments", id)), "blogNote");
});
$("reqList").addEventListener("click", e => {
  const b = e.target.closest("button[data-del]"), li = e.target.closest("li[data-id]"); if (!b || !li) return;
  if (armed(b, "Click again to delete")) write(bt => bt.delete(doc(db, "requests", li.dataset.id)), "reqNote");
});
$("subTbl").addEventListener("click", e => {
  const b = e.target.closest("button[data-del]"), tr = e.target.closest("tr[data-id]"); if (!b || !tr) return;
  if (armed(b, "Click again to remove")) write(bt => bt.delete(doc(db, "subscribers", tr.dataset.id)), "subNote");
});
$("subCopy").addEventListener("click", async () => {
  try { await navigator.clipboard.writeText(B.subs.map(x => x.email).join(", ")); $("subNote").textContent = `Copied ${nf(B.subs.length)} emails`; }
  catch { $("subNote").textContent = "Couldn't copy. Use CSV instead."; }
});

// ---------- export ----------
const cell = v => { const s = String(v ?? ""); return `"${(/^[=+\-@\t\r]/.test(s) ? "'" + s : s).replace(/"/g, '""')}"`; };
function download(name, csv) {
  const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" })); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
$("subCsv").addEventListener("click", () => download(`rapidplus-subscribers-${dayKey(Date.now())}.csv`, ["email,source,signed_up", ...B.subs.map(x => [cell(x.email), cell(x.source), cell(x.t ? new Date(x.t).toISOString() : "")].join(","))].join("\n")));
$("csvBtn").addEventListener("click", () => {
  const cols = ["time", "type", "path", "title", "sid", "refHost", "ref", "utmSource", "utmMedium", "utmCampaign", "device", "browser", "os", "lang", "tz", "screen", "newVisitor", "dur", "scroll", "platform", "label", "target"];
  download(`rapidplus-events-${dayKey(Date.now())}.csv`, [cols.join(","), ...S.events.filter(inScope).slice().sort((a, b) => a.t - b.t).map(e => cols.map(c => cell(c === "time" ? new Date(e.t).toISOString() : e[c])).join(","))].join("\n"));
});
$("csvDayBtn").addEventListener("click", () => {
  const ev = S.events.filter(inScope), B_ = buckets(ev, buildSessions(ev));
  download(`rapidplus-${B_.hourly ? "hours" : "days"}-${dayKey(Date.now())}.csv`, [DAY_COLS.map(c => c[1]).join(","), ...B_.list.map(r => [cell(r.label), r.visits, r.views, r.newV, r.android, r.windows].join(","))].join("\n"));
});

// ---------- interactions ----------
const toggleSort = (key, which, ascFirst) => { const cur = S[which]; S[which] = cur[0] === key ? [key, -cur[1]] : [key, ascFirst === key ? 1 : -1]; };
$("dayTbl").addEventListener("click", e => {
  const th = e.target.closest("th");
  if (th) { toggleSort(th.dataset.k, "dSort"); render(); return; }
  const tr = e.target.closest("tr[data-d]");
  if (tr) { S.preset = "custom"; S.from = S.to = tr.dataset.d; syncControls(); load(); window.scrollTo({ top: 0, behavior: "smooth" }); }
});
$("pagesTbl").addEventListener("click", e => {
  const th = e.target.closest("th");
  if (th) { toggleSort(th.dataset.k, "pSort", "path"); render(); return; }
  const tr = e.target.closest("tr[data-p]");
  if (tr) { S.selected = tr.dataset.p; render(); $("detail").scrollIntoView({ behavior: "smooth", block: "nearest" }); }
});
$("pageFilter").addEventListener("input", e => { S.filter = e.target.value.trim(); render(); });
$("trendSeg").addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; S.trend = b.dataset.m; render(); });
$("todo").addEventListener("click", e => {
  const b = e.target.closest("button[data-go]"); if (!b) return;
  B.filter = b.dataset.id === "spam" ? "flagged" : "all";
  setTab("inbox"); renderInbox(); $(b.dataset.go).scrollIntoView({ behavior: "smooth", block: "nearest" });
});

// a visit row opens what that visitor did, with a way to remove your own test visits
const fingerprint = s => { const e = s.entry; return [e.device, e.browser, e.os, e.screen, e.tz, e.lang].join("|"); };
async function deleteEvents(ids) {
  for (let i = 0; i < ids.length; i += 400) {
    const b = writeBatch(db);
    ids.slice(i, i + 400).forEach(id => b.delete(doc(db, "analytics_events", id)));
    await b.commit();
  }
}
$("sessTbl").addEventListener("click", async e => {
  const del = e.target.closest("button[data-del]");
  if (del) {
    const sess = S.sessions.get(del.dataset.sid); if (!sess) return;
    const list = del.dataset.del === "like" ? [...S.sessions.values()].filter(x => fingerprint(x) === fingerprint(sess)) : [sess];
    const ids = list.flatMap(x => x.events.map(ev => ev.id)).filter(Boolean);
    if (!armed(del, `Click again to delete ${ids.length} events for good`)) return;
    del.disabled = true; del.textContent = "Deleting…";
    try { await deleteEvents(ids); await load(true); } catch (err) { del.textContent = "Couldn't delete: " + (err.code || err.message); }
    return;
  }
  const tr = e.target.closest("tr[data-s]"); if (!tr) return;
  const next = tr.nextElementSibling;
  if (next && next.classList.contains("jrow")) { next.remove(); return; }
  const s = S.sessions.get(tr.dataset.s); if (!s) return;
  const lines = s.events.map(ev => {
    const off = Math.round((ev.t - s.start) / 1000), t = off >= 60 ? `+${Math.floor(off / 60)}m${off % 60}s` : `+${off}s`;
    return `<div><time>${t}</time><span>${describe(ev)}</span></div>`;
  }).join("");
  const like = [...S.sessions.values()].filter(x => fingerprint(x) === fingerprint(s));
  const btns = `<div class="act"><button class="sbtn sm" data-del="one" data-sid="${esc(s.sid)}">Delete this visit</button>${like.length > 1 ? `<button class="sbtn sm" data-del="like" data-sid="${esc(s.sid)}">Delete all ${like.length} from this device</button>` : ""}</div>`;
  tr.insertAdjacentHTML("afterend", `<tr class="jrow"><td class="jr" colspan="8"><div class="journey">${lines}${btns}</div></td></tr>`);
});

$("feedFilters").addEventListener("click", e => { const b = e.target.closest("button[data-f]"); if (!b) return; S.feed = b.dataset.f; renderFeed(); });
function openVisit(e) {
  const li = e.target.closest("li[data-s]"); if (!li) return;
  const tr = [...$("sessTbl").querySelectorAll("tr[data-s]")].find(x => x.dataset.s === li.dataset.s);
  if (!tr) return;
  if (!tr.nextElementSibling?.classList.contains("jrow")) tr.click();
  tr.scrollIntoView({ behavior: "smooth", block: "center" });
}
$("nowList").addEventListener("click", openVisit);
$("feedList").addEventListener("click", openVisit);

// ---------- range, scope, loading ----------
function syncControls() {
  const R = resolveRange();
  $("presets").querySelectorAll("button").forEach(b => b.classList.toggle("on", b.dataset.p === S.preset));
  $("custom").hidden = S.preset !== "custom";
  $("fromDate").value = R.from ? dayKey(R.from) : ""; $("toDate").value = dayKey(R.to);
  try { localStorage.setItem("rp_admin", JSON.stringify({ preset: S.preset, from: S.from, to: S.to, scope: S.scope })); } catch { }
  if (auth.currentUser) savePrefs({ preset: S.preset, from: S.from || null, to: S.to || null, scope: S.scope });
}
$("presets").addEventListener("click", e => {
  const b = e.target.closest("button"); if (!b) return;
  if (b.dataset.p === "custom") { const R = resolveRange(); S.from = R.from ? dayKey(R.from) : null; S.to = dayKey(R.to); S.preset = "custom"; syncControls(); return; }
  S.preset = b.dataset.p; S.selected = null; syncControls(); load();
});
$("applyBtn").addEventListener("click", () => {
  const f = $("fromDate").value, t = $("toDate").value;
  if (!t && !f) return;
  S.preset = "custom"; S.from = f || t; S.to = t || f; S.selected = null; syncControls(); load();
});
$("scopeSeg").addEventListener("click", e => { const b = e.target.closest("button[data-s]"); if (!b || b.dataset.s === S.scope) return; S.scope = b.dataset.s; S.selected = null; syncControls(); render(); });
$("refreshBtn").addEventListener("click", () => load(true));
$("moreBtn").addEventListener("click", async () => {
  $("moreBtn").disabled = true;
  try {
    const R = resolveRange(), r = await fetchUpTo(R.startMs, R.endMs, Math.min(CAP_MAX, S.events.length + CAP_START), S.cursor, S.events.length);
    S.events = S.events.concat(r.events); S.cursor = r.cursor; S.exhausted = r.exhausted; S.sessions = buildSessions(S.events); render();
  } catch (err) { $("note").textContent = "Couldn't load more: " + (err.code || err.message); }
  $("moreBtn").disabled = false;
});

// the period before never changes, so it is read once and kept while the page is open (saves database reads)
const prevCache = new Map();
let loadNo = 0;
async function load(fresh) {
  const R = resolveRange(), mine = ++loadNo;
  if (fresh) prevCache.clear();
  $("refreshBtn").disabled = true;
  if (!$("kpis").children.length) $("kpis").innerHTML = Array(5).fill('<div class="skel"></div>').join("");
  loadCommunity();
  if (fresh || !W.loaded) loadWindowsApp();
  try {
    const cur = await fetchUpTo(R.startMs, R.endMs, CAP_START);
    let prev = null;
    if (R.from) {
      const pFrom = addDays(R.from, -R.days).getTime(), key = pFrom + "-" + R.startMs;
      if (!prevCache.has(key)) { const p = await fetchUpTo(pFrom, R.startMs, CAP_START); prevCache.set(key, p.exhausted ? p.events : null); }
      prev = prevCache.get(key);
    }
    if (mine !== loadNo) return;
    S.events = cur.events; S.cursor = cur.cursor; S.exhausted = cur.exhausted; S.sessions = buildSessions(S.events); S.prevRaw = prev;
    render();
    refreshLive();
  } catch (err) { if (mine === loadNo) { $("note").classList.add("err"); $("note").textContent = "Couldn't load analytics: " + (err.code || err.message); } }
  $("refreshBtn").disabled = false;
}
// asks only for events newer than the newest one already held (saves database reads)
let liveBusy = false;
async function refreshLive() {
  if (liveBusy) return;
  liveBusy = true;
  try {
    const newest = S.recent[0]?.ts, since = Date.now() - 30 * 60e3;
    const after = newest && newest.toMillis() > since ? newest : Timestamp.fromMillis(since);
    const snap = await getDocs(query(collection(db, "analytics_events"), where("ts", ">", after), orderBy("ts", "desc"), limit(500)));
    const m = new Map(S.recent.map(e => [e.id, e]));
    for (const d of snap.docs) { const e = d.data(); if (!e.ts) continue; e.t = e.ts.toMillis(); e.id = d.id; e.sid = e.sid || "x" + d.id; m.set(d.id, e); }
    S.recent = [...m.values()].filter(e => e.t > since).sort((a, b) => b.t - a.t);
    renderNow();
    renderFeed();
  } catch { }
  liveBusy = false;
}

// ---------- start page content (sponsored and recommended items shown by the apps) ----------
// One public document holds the whole feed as text. The apps only read it; only this admin account can write it.
const startPage = StartPageEditor.mount($("startPageEditor"), {
  async load() { const s = await getDoc(doc(db, "site", "startpage")); return s.exists() ? s.data().feed : null; },
  async save(text) { await setDoc(doc(db, "site", "startpage"), { feed: text, updated: serverTimestamp() }); },
  async remove() { await deleteDoc(doc(db, "site", "startpage")); }
});
let startPageLoaded = false;

// ---------- sections ----------
const TABS = { overview: "Overview", activity: "Activity", visitors: "Visitors", content: "Content", inbox: "Inbox", startpage: "Start page", mail: "Email" };
const OLD_TABS = { pages: "content", audience: "visitors", sessions: "activity", blog: "inbox" };
function setTab(t) {
  t = OLD_TABS[t] || t;
  if (!TABS[t]) t = "overview";
  if (S.tab === "inbox" && t !== "inbox") { seen = Date.now(); markSeen(); }
  if (t === "inbox") markSeen();
  S.tab = t;
  document.querySelectorAll(".pane").forEach(p => { p.hidden = p.dataset.pane !== t; });
  document.querySelectorAll("#nav button").forEach(b => { const on = b.dataset.t === t; b.classList.toggle("on", on); b.setAttribute("aria-current", on ? "page" : "false"); });
  $("title").textContent = TABS[t];
  $("filters").hidden = t === "inbox" || t === "startpage" || t === "mail";
  $("note").hidden = t === "startpage" || t === "mail";
  renderTodo();
  try { localStorage.setItem("rp_admin_tab", t); } catch { }
  if (auth.currentUser && prefsCache.tab !== t) savePrefs({ tab: t });
  if (t === "startpage" && !startPageLoaded && auth.currentUser) { startPageLoaded = true; startPage.load(); }
  if (t === "mail" && auth.currentUser && window.rpMail) window.rpMail.open();
  if (location.hash.slice(1) !== t) history.replaceState(null, "", "#" + t);
}
$("nav").addEventListener("click", e => { const b = e.target.closest("button[data-t]"); if (b) { setTab(b.dataset.t); window.scrollTo({ top: 0 }); } });
document.querySelectorAll("button[data-href]").forEach(b => b.addEventListener("click", () => window.open(b.dataset.href, "_blank", "noopener")));
window.addEventListener("hashchange", () => setTab(location.hash.slice(1)));
document.addEventListener("click", e => { const m = $("menu"); if (m.open && (!m.contains(e.target) || e.target.closest(".pop button"))) m.open = false; });

// live app versions, from the same file the apps check for updates
fetch("version.json", { cache: "no-store" }).then(r => r.json()).then(v => {
  $("vers").innerHTML = `<div>Android <b>${esc(v.versionName)}</b></div><div>Windows <b>${esc(v.desktop?.version || "–")}</b></div>`;
  $("vers").hidden = false;
}).catch(() => { });

// "Don't count my visits" is kept per browser (a website cannot see another browser's storage), but it is switched
// on again at every sign-in, so each browser you sign in to stops counting. Only an untick in that browser keeps it off.
$("ignoreChk").addEventListener("change", e => { try { if (e.target.checked) { localStorage.setItem("rp_ignore", "1"); localStorage.removeItem("rp_ignore_off"); } else { localStorage.removeItem("rp_ignore"); localStorage.setItem("rp_ignore_off", "1"); } } catch { } });
let timer;
onAuthStateChanged(auth, async user => {
  if (user) {
    try {
      if (!localStorage.getItem("rp_ignore_off")) localStorage.setItem("rp_ignore", "1");
      $("ignoreChk").checked = localStorage.getItem("rp_ignore") === "1";
    } catch { }
    await loadPrefs();
    if (prefsCache.seen) seen = Math.max(seen, Number(prefsCache.seen) || 0);
  }
  $("loginView").hidden = !!user; $("dashView").hidden = !user;
  clearInterval(timer);
  if (user) {
    let start = "overview"; try { start = location.hash.slice(1) || prefsCache.tab || localStorage.getItem("rp_admin_tab") || "overview"; } catch { }
    syncControls(); setTab(start); load();
    timer = setInterval(() => { if (document.visibilityState === "visible") refreshLive(); }, 30000);
  }
});
