// Extension store: search and filters, the Add / Remove buttons, the "install Rapid+ first" step and the optional ratings.
// Inside the Rapid+ app the page learns which extensions are installed from window.__rpApp (and the "rp-state" event);
// in an ordinary browser a tap on Add tries to open the app through its rapidplus:// link and, if nothing opens, offers the download.
import { initializeApp, getApps, getApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import { getFirestore, doc, getDoc, setDoc, increment } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";

const ua = navigator.userAgent || "";
const isAndroid = /Android/i.test(ua);
const isWindows = /Windows/i.test(ua) && !isAndroid;
const PLAY = "https://play.google.com/store/apps/details?id=com.rapidplus.browser";

let app = window.__rpApp || null;
const adds = [...document.querySelectorAll(".xadd")];
const modal = document.getElementById("xModal");

function toast(text) {
  const t = document.createElement("div");
  t.className = "xtoast";
  t.setAttribute("role", "status");
  t.textContent = text;
  document.body.append(t);
  setTimeout(() => t.remove(), 2600);
}

function supported(btn, platform) {
  return (btn.dataset.platforms || "").split(",").includes(platform);
}

function refresh() {
  document.body.classList.toggle("in-app", !!app);
  for (const b of adds) {
    const id = b.dataset.ext, name = b.dataset.name;
    b.disabled = false;
    b.classList.add("primary");
    b.classList.remove("xremove");
    b.dataset.mode = "add";
    b.textContent = "Add to Rapid+ Browser";
    if (!app) continue;
    if (!supported(b, app.platform)) {
      b.disabled = true;
      b.classList.remove("primary");
      b.textContent = "Not on " + (app.platform === "android" ? "Android" : "Windows");
    } else if ((app.installed || []).includes(id)) {
      b.dataset.mode = "remove";
      b.classList.remove("primary");
      b.classList.add("xremove");
      b.textContent = "Remove from Rapid+";
      b.setAttribute("aria-label", "Remove " + name + " from Rapid+");
    }
  }
}
window.addEventListener("rp-state", e => { app = e.detail || window.__rpApp || null; refresh(); });
// The app sets window.__rpApp after the page loads; check a few times in case the event was missed.
let tries = 0;
const poll = setInterval(() => { if (window.__rpApp && !app) { app = window.__rpApp; refresh(); } if (++tries > 12 || app) clearInterval(poll); }, 400);
refresh();

// ---- the install step
function openModal() { modal?.classList.add("open"); modal?.querySelector("a,button")?.focus(); }
function closeModal() { modal?.classList.remove("open"); }
modal?.addEventListener("click", e => { if (e.target === modal || e.target.closest("[data-close]")) closeModal(); });
document.addEventListener("keydown", e => { if (e.key === "Escape") closeModal(); });

function viaOutside(btn) {
  const id = btn.dataset.ext;
  const link = "rapidplus://extension/add?id=" + encodeURIComponent(id);
  if (!supported(btn, isAndroid ? "android" : "windows") && (isAndroid || isWindows)) {
    toast(btn.dataset.name + " is for Rapid+ on " + (isAndroid ? "Windows" : "Android") + " only");
    return;
  }
  if (isAndroid) {
    // Chrome opens the app if it is installed and goes to the fallback page (the download) if it is not.
    const fallback = encodeURIComponent("https://rapidplusbrowser.online/download-android?from=" + id);
    location.href = "intent://extension/add?id=" + encodeURIComponent(id) + "#Intent;scheme=rapidplus;package=com.rapidplus.browser;S.browser_fallback_url=" + fallback + ";end";
    return;
  }
  if (isWindows) {
    let left = false;
    const mark = () => { left = true; };
    window.addEventListener("blur", mark, { once: true });
    document.addEventListener("visibilitychange", mark, { once: true });
    location.href = link;
    setTimeout(() => {
      window.removeEventListener("blur", mark);
      document.removeEventListener("visibilitychange", mark);
      if (!left && !document.hidden) openModal();
    }, 2000);
    return;
  }
  openModal();
}

document.addEventListener("click", e => {
  const b = e.target.closest(".xadd");
  if (!b || b.disabled) return;
  e.preventDefault();
  if (app) {
    location.href = "rapidplus://extension/" + (b.dataset.mode === "remove" ? "remove" : "add") + "?id=" + encodeURIComponent(b.dataset.ext);
    return;
  }
  viaOutside(b);
});

// ---- search and filters
const q = document.getElementById("xq");
const chips = [...document.querySelectorAll(".xchip")];
let filter = "all";
function applyFilter() {
  const text = (q?.value || "").trim().toLowerCase();
  let shown = 0;
  document.querySelectorAll(".xcard").forEach(card => {
    const d = card.dataset;
    const okText = !text || (d.text || "").includes(text);
    const okChip = filter === "all" || d.group === filter || d.kind === filter || (d.platforms || "").split(",").includes(filter);
    const ok = okText && okChip;
    card.hidden = !ok;
    if (ok) shown++;
  });
  document.querySelectorAll(".xsection").forEach(s => { s.hidden = !s.querySelector(".xcard:not([hidden])"); });
  const empty = document.getElementById("xEmpty");
  if (empty) empty.hidden = shown > 0;
}
q?.addEventListener("input", applyFilter);
chips.forEach(c => c.addEventListener("click", () => {
  filter = c.dataset.filter;
  chips.forEach(x => x.setAttribute("aria-pressed", String(x === c)));
  applyFilter();
}));

// ---- ratings: a number from 1 to 5, kept per extension; one vote per browser that can be changed
const cfg = window.RAPID_FIREBASE || {};
const configured = !!cfg.apiKey && !String(cfg.apiKey).startsWith("PASTE");
const db = configured ? getFirestore(getApps().length ? getApp() : initializeApp(cfg)) : null;
const mine = id => { try { return +(localStorage.getItem("rp_xr_" + id) || 0); } catch { return 0; } };
const keep = (id, n) => { try { localStorage.setItem("rp_xr_" + id, String(n)); } catch { /* ignore */ } };

function summary(data) {
  let n = 0, sum = 0;
  for (let i = 1; i <= 5; i++) { const c = Math.max(0, +(data?.["r" + i] || 0)); n += c; sum += c * i; }
  return { n, avg: n ? sum / n : 0 };
}
function line(s) {
  return s.n ? "<b>" + s.avg.toFixed(1) + "</b> out of 5 · " + s.n + (s.n === 1 ? " rating" : " ratings") : "No ratings yet";
}
async function stats(id) {
  if (!db) return null;
  try { const snap = await getDoc(doc(db, "ext_stats", id)); return snap.exists() ? snap.data() : {}; } catch { return null; }
}

document.querySelectorAll("[data-rate-summary]").forEach(async el => {
  const data = await stats(el.dataset.rateSummary);
  if (data) el.innerHTML = line(summary(data));
});

const box = document.getElementById("xRate");
if (box && db) {
  const id = box.dataset.ext;
  const lineEl = box.querySelector(".xrate-line");
  const nums = [...box.querySelectorAll(".xnum")];
  const hint = box.querySelector(".xrate-hint");
  box.hidden = false;
  const paint = n => nums.forEach(b => b.setAttribute("aria-pressed", String(+b.dataset.n === n)));
  paint(mine(id));
  const show = async () => { const d = await stats(id); if (d) lineEl.innerHTML = line(summary(d)); };
  show();
  nums.forEach(b => b.addEventListener("click", async () => {
    const n = +b.dataset.n, before = mine(id);
    if (n === before) return;
    nums.forEach(x => (x.disabled = true));
    try {
      const patch = { ["r" + n]: increment(1) };
      if (before) patch["r" + before] = increment(-1);
      await setDoc(doc(db, "ext_stats", id), patch, { merge: true });
      keep(id, n);
      paint(n);
      hint.textContent = before ? "Your rating was changed." : "Thanks, your rating was saved.";
      show();
    } catch {
      hint.textContent = "Could not save the rating right now.";
    }
    nums.forEach(x => (x.disabled = false));
  }));
}
