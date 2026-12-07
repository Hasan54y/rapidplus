// "What should come next": anyone can say what they want in Rapid+, and everyone sees the list.
import { initializeApp, getApps, getApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import { getFirestore, collection, addDoc, serverTimestamp, query, orderBy, limit, getDocs } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";

const cfg = window.RAPID_FIREBASE || {};
const configured = !!cfg.apiKey && !String(cfg.apiKey).startsWith("PASTE");
const db = configured ? getFirestore(getApps().length ? getApp() : initializeApp(cfg)) : null;

const form = document.getElementById("reqForm");
const list = document.getElementById("reqList");
const empty = document.getElementById("reqEmpty");
const status = document.getElementById("reqStatus");
const PLATFORMS = { android: "Android", windows: "Windows", both: "Both" };
const WAIT_MS = 60000;

function say(text, kind) {
  status.textContent = text;
  status.className = "alert " + kind;
  status.hidden = !text;
}

// Everything a visitor wrote goes in as text, never as markup.
function row(d, when) {
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
  const who = String(d.name || "").trim() || "Anonymous";
  const li = el("li");
  const body = el("div", "req-body");
  const head = el("div", "req-who", "");
  head.append(el("span", "", who), el("em", "", PLATFORMS[d.platform] || "Both"));
  if (when) head.append(el("time", "", when.toLocaleDateString("en-GB", { day: "numeric", month: "short" })));
  body.append(head, el("p", "", String(d.message || "")));
  li.append(el("span", "req-av", Array.from(who)[0].toUpperCase()), body);
  return li;
}

async function load() {
  if (!db || !list) return;
  try {
    const snap = await getDocs(query(collection(db, "requests"), orderBy("createdAt", "desc"), limit(40)));
    list.replaceChildren();
    snap.forEach(doc => { const d = doc.data(); list.append(row(d, d.createdAt?.toDate?.())); });
    list.hidden = !list.childElementCount;
    empty.hidden = !!list.childElementCount;
    // The section stays hidden until the list can be read, so nobody meets a form that cannot send.
    document.getElementById("requests").hidden = false;
  } catch (e) { /* leave the section hidden */ }
}

form?.addEventListener("submit", async e => {
  e.preventDefault();
  const message = form.message.value.trim();
  const name = form.who.value.trim();
  const platform = form.platform.value || "both";
  if (!message) return;
  if (!db) return say("Requests are not available right now.", "err");
  let last = 0;
  try { last = Number(localStorage.getItem("rp_req_at")) || 0; } catch (x) {}
  if (Date.now() - last < WAIT_MS) return say("Please wait a minute before sending another one.", "info");
  const button = form.querySelector("button[type=submit]");
  button.disabled = true;
  try {
    const data = { message, platform, createdAt: serverTimestamp() };
    if (name) data.name = name;
    await addDoc(collection(db, "requests"), data);
    try { localStorage.setItem("rp_req_at", String(Date.now())); } catch (x) {}
    form.message.value = "";
    list.prepend(row({ name, message, platform }, new Date()));
    list.hidden = false;
    empty.hidden = true;
    say("Thank you. Your request is now on the list.", "ok");
  } catch (x) {
    say("Could not send it. Please try again.", "err");
  }
  button.disabled = false;
});

load();
