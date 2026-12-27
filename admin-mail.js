// The "Email" tab of the admin dashboard: read the Hostinger inbox, write an email or a reply in the Rapid+ look, and send it.
// Sending goes through a small service on the HM Dev Studio server that only accepts this admin's sign-in.
(function () {
  const API = "https://hmdevstudio.tech/api/rapid-mail";
  const BASE = "https://rapidplusbrowser.online/assets/mail/";
  const FONT = "'Segoe UI',Arial,sans-serif";
  const esc = s => String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const root = document.getElementById("mailEditor");
  const DRAFT = "rp_mail_draft";

  const DEFAULTS = {
    to: "", subject: "", label: "", heading: "", greet: "Hello,", body: "", points: "", after: "", btnText: "", btnUrl: "", linkText: "", linkUrl: "",
    bye: "Best regards,", who: "The Rapid+ Browser Team", bcc: false, reply: null
  };
  let V = Object.assign({}, DEFAULTS);
  try { Object.assign(V, JSON.parse(localStorage.getItem(DRAFT) || "{}")); } catch { }

  let built = false, view = "inbox", inbox = { rows: [], more: false, loaded: false }, open = null, openNo = 0, status = { configured: false, email: "", recent: [] };
  const $ = id => root.querySelector("#" + id);

  const paras = (text, style) => String(text).split(/\n\s*\n/).map(p => p.trim()).filter(Boolean).map(p => `<p style="${style}">${esc(p).replace(/\n/g, "<br>")}</p>`).join("");

  // The email itself: tables and inline styles only, because mail apps ignore everything else.
  // Optional big button and quiet text link, only with an https address.
  const okUrl = u => /^https:\/\/[^\s"'<>]+$/.test(String(u || "").trim());
  function action(v) {
    const bt = v.btnText.trim(), bu = v.btnUrl.trim(), lt = v.linkText.trim(), lu = v.linkUrl.trim();
    let out = "";
    if (bt && okUrl(bu)) out += `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:6px 0 20px"><tr><td style="background:#ffffff;border-radius:99px"><a href="${esc(bu)}" style="display:inline-block;padding:13px 32px;font-family:${FONT};font-size:15px;font-weight:800;color:#0a0a0c;text-decoration:none">${esc(bt)}</a></td></tr></table>`;
    if (lt && okUrl(lu)) out += `<p style="margin:0 0 18px;font-size:14.5px;line-height:1.6"><a href="${esc(lu)}" style="color:#7fa6ff;text-decoration:underline">${esc(lt)}</a></p>`;
    return out;
  }

  function buildEmail(v) {
    const p = "margin:0 0 16px";
    // each list line starts with one of the three logo parts (red, blue, yellow)
    const items = String(v.points).split("\n").map(x => x.trim()).filter(Boolean);
    const list = items.length ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 18px;background:#16161b;border-radius:10px"><tr><td style="padding:16px 20px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${items.map((t, i) => `<tr><td width="30" valign="top" style="width:30px;padding:${i === items.length - 1 ? 0 : 0}px 0 ${i === items.length - 1 ? 0 : 9}px 0"><img src="${BASE}part-${i % 3}.png" width="20" height="24" alt="" style="display:block;border:0;margin-top:1px"></td><td valign="top" style="padding:0 0 ${i === items.length - 1 ? 0 : 9}px;font-family:${FONT};font-size:14.5px;line-height:1.6;color:#d8d8de">${esc(t)}</td></tr>`).join("")}</table></td></tr></table>` : "";
    const label = v.label.trim(), heading = v.heading.trim(), greet = v.greet.trim();
    return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#000000"><tr><td align="center" class="rp-out" style="padding:20px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:600px;background:#0b0b0f;border-radius:14px;overflow:hidden;border:1px solid #1f1f26">
 <tr><td style="padding:0;font-size:0;line-height:0"><img src="${BASE}banner2.png" width="600" height="150" alt="Rapid+ Browser" style="display:block;border:0;width:100%;height:auto"></td></tr>
 <tr><td class="rp-pad" style="padding:30px 28px 8px;font-family:${FONT};color:#d8d8de;font-size:15.5px;line-height:1.65">
  ${label ? `<p style="margin:0 0 6px;font-size:12px;font-weight:700;letter-spacing:1.2px;text-transform:uppercase;color:#5a9bff">${esc(label)}</p>` : ""}
  ${heading ? `<h1 style="margin:0 0 18px;font-size:25px;line-height:1.25;font-weight:800;color:#ffffff">${esc(heading)}</h1>` : ""}
  ${greet ? `<p style="${p}">${esc(greet)}</p>` : ""}
  ${paras(v.body, p)}
  ${list}
  ${paras(v.after, p)}
  ${action(v)}
  <p style="margin:10px 0 2px">${esc(v.bye)}</p>
  <p style="margin:0 0 28px;font-weight:700;color:#ffffff">${esc(v.who)}</p>
 </td></tr>
 <tr><td class="rp-pad" style="background:#000000;border-top:1px solid #1f1f26;padding:26px 28px 24px;font-family:${FONT}">
  <table role="presentation" align="center" cellpadding="0" cellspacing="0" border="0" style="margin:0 auto"><tr>
   <td valign="middle" style="background:#ffffff;border-radius:12px;padding:6px;width:88px"><img src="${BASE}qr.png" width="88" height="88" alt="QR code to download Rapid+ Browser" style="display:block;border:0"></td>
   <td valign="middle" style="padding-left:18px;font-family:${FONT}">
    <p style="margin:0 0 3px;font-size:16px;line-height:1.3;font-weight:800;color:#ffffff;white-space:nowrap">Get Rapid+ Browser</p>
    <p style="margin:0 0 11px;font-size:12.5px;line-height:1.4;color:#9a9aa4">Free for Android and Windows</p>
    <table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr><td style="background:#ffffff;border-radius:99px"><a href="https://rapidplusbrowser.online/download.html" style="display:inline-block;padding:9px 22px;font-family:${FONT};font-size:13.5px;font-weight:700;color:#0a0a0c;text-decoration:none;white-space:nowrap">Download</a></td></tr></table>
   </td>
  </tr></table>
  <p style="margin:10px 0 0;text-align:center;font-size:12px;line-height:1.5;color:#8a8a94">Scan the code with your phone camera, or tap Download.</p>
  <p style="margin:26px 0 0;padding-top:18px;border-top:1px solid #1f1f26;text-align:center;font-size:12px;line-height:1.7;color:#8a8a94"><b style="color:#ffffff">Rapid+ Browser</b> by HM Dev Studio<br><a href="https://rapidplusbrowser.online" style="color:#7fa6ff;text-decoration:none">rapidplusbrowser.online</a> &nbsp;&middot;&nbsp; <a href="mailto:admin@rapidplusbrowser.online" style="color:#7fa6ff;text-decoration:none">admin@rapidplusbrowser.online</a></p>
 </td></tr>
</table></td></tr></table>`;
  }

  // What goes out by mail: a full page, so phones size it right and keep it dark.
  const wrapDoc = inner => `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="dark"><meta name="supported-color-schemes" content="dark"><title>Rapid+ Browser</title><style>@media only screen and (max-width:480px){.rp-out{padding:0!important}.rp-pad{padding-left:20px!important;padding-right:20px!important}}</style></head><body style="margin:0;padding:0;background:#000000">${inner}</body></html>`;

  async function call(path, body, file) {
    const u = window.rpAuth && window.rpAuth.currentUser;
    if (!u) throw new Error("Sign in again.");
    const token = await u.getIdToken();
    let r;
    try {
      r = await fetch(API + path, { method: body ? "POST" : "GET", headers: { authorization: "Bearer " + token, "content-type": "application/json" }, body: body ? JSON.stringify(body) : undefined });
    } catch { throw new Error("Could not reach the mail service. Check your internet."); }
    if (file && r.ok) return r.blob();
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(j.error || "Something went wrong.");
    return j;
  }

  function build() {
    root.innerHTML = `
      <div class="panel mail-bar">
        <div class="seg" id="mvSeg"><button data-v="inbox">Inbox</button><button data-v="write">Write</button></div>
        <div id="mbStatus" class="mb-status">Checking the mailbox...</div>
        <span class="sp"></span>
        <button class="sbtn sm" id="mbChange" hidden></button>
      </div>
      <div class="panel" id="mbSetup" hidden>
        <div class="ph"><h3>Connect the mailbox</h3></div>
        <p class="hint">Type the Hostinger mailbox that sends the emails. It is checked with the mail server and kept on the HM Dev Studio server. It is not shown again.</p>
        <div class="mail-grid2">
          <label class="mf"><span>Mailbox address</span><input class="field" id="msEmail" value="admin@rapidplusbrowser.online" autocomplete="off"></label>
          <label class="mf"><span>Mailbox password</span><input class="field" id="msPass" type="password" autocomplete="new-password"></label>
        </div>
        <div class="mail-act"><button class="sbtn pri" id="msGo">Connect</button><button class="sbtn" id="msCancel">Cancel</button><span class="mail-msg" id="msMsg"></span></div>
      </div>
      <div class="mail-box" id="mvInbox">
        <div class="panel mail-list"><div class="ph"><h3>Inbox</h3><span class="sp"></span><button class="sbtn sm" id="mReload">Refresh</button></div><div id="mList"></div></div>
        <div class="panel mail-read" id="mRead"><p class="hint">Choose an email to read it.</p></div>
      </div>
      <div class="mail-cols" id="mvWrite" hidden>
        <div class="panel mail-form">
          <div class="mail-re" id="mRe" hidden></div>
          <label class="mf"><span>To</span><input class="field" id="f_to" type="email" autocomplete="off"></label>
          <label class="mf"><span>Subject</span><input class="field" id="f_subject" autocomplete="off"></label>
          <label class="mf"><span>Small label above the heading</span><input class="field" id="f_label"></label>
          <label class="mf"><span>Heading</span><input class="field" id="f_heading"></label>
          <label class="mf"><span>Greeting</span><input class="field" id="f_greet"></label>
          <label class="mf"><span>Main text (a blank line starts a new paragraph)</span><textarea class="field mail-ta" id="f_body" rows="8"></textarea></label>
          <label class="mf"><span>List with logo bullets (one line each, can be empty)</span><textarea class="field mail-ta" id="f_points" rows="3"></textarea></label>
          <label class="mf"><span>Text after the list (can be empty)</span><textarea class="field mail-ta" id="f_after" rows="4"></textarea></label>
          <div class="mail-grid2">
            <label class="mf"><span>Big button text (can be empty)</span><input class="field" id="f_btnText"></label>
            <label class="mf"><span>Big button link (https)</span><input class="field" id="f_btnUrl" autocomplete="off"></label>
          </div>
          <div class="mail-grid2">
            <label class="mf"><span>Small text link (can be empty)</span><input class="field" id="f_linkText"></label>
            <label class="mf"><span>Small link address (https)</span><input class="field" id="f_linkUrl" autocomplete="off"></label>
          </div>
          <div class="mail-grid2">
            <label class="mf"><span>Closing line</span><input class="field" id="f_bye"></label>
            <label class="mf"><span>Signed by</span><input class="field" id="f_who"></label>
          </div>
          <label class="mail-chk"><input type="checkbox" id="f_bcc"> Also send a copy to my inbox (it is always saved in Sent)</label>
          <div class="mail-act">
            <button class="sbtn pri" id="mSend">Send email</button>
            <button class="sbtn" id="mTest">Send test to the mailbox</button>
            <button class="sbtn" id="mCopy">Copy email</button>
            <button class="sbtn" id="mClear">Clear</button>
            <span class="mail-msg" id="mMsg"></span>
          </div>
          <p class="hint">Read the preview once before sending. Sent emails cannot be taken back.</p>
        </div>
        <div class="mail-side">
          <div class="mail-prev" id="mPrev"></div>
          <div class="panel" style="margin-top:14px"><div class="ph"><h3>Recently sent</h3></div><div id="mRecent"></div></div>
        </div>
      </div>`;
    fillForm();
    root.querySelectorAll("[id^=f_]").forEach(el => el.addEventListener("input", onInput));
    $("mbChange").onclick = () => { $("msMsg").textContent = ""; $("mbSetup").hidden = false; $("msPass").focus(); };
    $("msCancel").onclick = () => { $("mbSetup").hidden = true; };
    $("msGo").onclick = connect;
    $("mSend").onclick = () => deliver($("f_to").value.trim());
    $("mTest").onclick = () => deliver(status.email, true);
    $("mCopy").onclick = copy;
    $("mClear").onclick = () => { if (confirm("Clear the email and start again?")) { V = Object.assign({}, DEFAULTS); try { localStorage.removeItem(DRAFT); } catch { } build(); paintStatus(); paint(); } };
    root.querySelectorAll("#mvSeg button").forEach(b => { b.onclick = () => show(b.dataset.v); });
    $("mReload").onclick = () => loadInbox();
    show(view); paintReply(); paintList(); paintOpen();
    built = true;
  }

  const KEYS = ["to", "subject", "label", "heading", "greet", "body", "points", "after", "btnText", "btnUrl", "linkText", "linkUrl", "bye", "who"];
  const saveDraft = () => { try { localStorage.setItem(DRAFT, JSON.stringify(V)); } catch { } };
  function fillForm() { for (const k of KEYS) $("f_" + k).value = V[k]; $("f_bcc").checked = !!V.bcc; }
  function onInput() {
    for (const k of KEYS) V[k] = $("f_" + k).value;
    V.bcc = $("f_bcc").checked;
    saveDraft();
    paint();
  }
  const paint = () => { $("mPrev").innerHTML = buildEmail(V); };

  const msg = (el, text, ok) => { el.textContent = text; el.className = "mail-msg" + (ok ? " ok" : ""); };

  function paintStatus() {
    $("mbStatus").innerHTML = status.configured ? `Sending from <b>${esc(status.email)}</b>` : "No mailbox connected yet.";
    const b = $("mbChange"); b.hidden = false; b.textContent = status.configured ? "Change" : "Connect";
    if (!status.configured) $("mbSetup").hidden = false;
    const rows = status.recent || [];
    $("mRecent").innerHTML = rows.length ? rows.map(r => `<div class="mail-row${r.ok ? "" : " bad"}"><div><b>${esc((r.to || []).join(", "))}</b><span>${esc(r.subject)}</span></div><em>${new Date(r.t).toLocaleString([], { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}${r.ok ? "" : " · not sent"}</em></div>`).join("") : '<p class="hint">Nothing sent yet.</p>';
  }

  // ---------- inbox ----------
  function show(v) {
    view = v;
    $("mvInbox").hidden = v !== "inbox"; $("mvWrite").hidden = v !== "write";
    root.querySelectorAll("#mvSeg button").forEach(b => b.classList.toggle("on", b.dataset.v === v));
  }
  const when = (t, full) => { const d = new Date(t), today = d.toDateString() === new Date().toDateString(); return full ? d.toLocaleString([], { dateStyle: "medium", timeStyle: "short" }) : today ? d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : d.toLocaleDateString([], { day: "numeric", month: "short" }); };
  const kb = n => n > 1e6 ? (n / 1e6).toFixed(1) + " MB" : Math.max(1, Math.round(n / 1e3)) + " KB";

  function paintList(note) {
    const rows = inbox.rows;
    $("mList").innerHTML = (note ? `<p class="hint">${esc(note)}</p>` : "")
      + rows.map(m => `<button class="mail-it${m.seen ? "" : " new"}${open && open.uid === m.uid ? " on" : ""}" data-uid="${m.uid}"><span><b>${esc(m.from.name || m.from.address || "Unknown sender")}</b><em>${when(m.date)}</em></span><i>${esc(m.subject || "No subject")}</i>${m.answered || m.files ? `<small>${[m.answered ? "Replied" : "", m.files ? (m.files === 1 ? "1 file" : m.files + " files") : ""].filter(Boolean).join(" · ")}</small>` : ""}</button>`).join("")
      + (inbox.more ? '<button class="sbtn sm mail-more" id="mMore">Older emails</button>' : "")
      + (!rows.length && !note ? '<p class="hint">The inbox is empty.</p>' : "");
    root.querySelectorAll(".mail-it").forEach(b => { b.onclick = () => read(Number(b.dataset.uid)); });
    if ($("mMore")) $("mMore").onclick = () => loadInbox(true);
  }
  let loading = false;
  async function loadInbox(older) {
    if (loading || !status.configured) return;
    loading = true;
    if (older) $("mMore").disabled = true; else if (!inbox.rows.length) paintList("Loading...");
    $("mReload").disabled = true;
    try {
      const last = inbox.rows[inbox.rows.length - 1];
      const r = await call("/inbox" + (older && last ? "?before=" + last.uid : ""));
      inbox = { rows: older ? inbox.rows.concat(r.messages) : r.messages, more: r.more, loaded: true };
      paintList();
    } catch (e) { paintList(e.message); }
    loading = false; $("mReload").disabled = false;
  }

  // The email came from outside: scripts, forms and remote pictures are removed, and the frame may not run anything.
  function safeDoc(html) {
    const d = new DOMParser().parseFromString(html, "text/html");
    d.querySelectorAll("script,meta,base,link,iframe,frame,object,embed,form,input,button,textarea,select,svg,math,template").forEach(n => n.remove());
    d.querySelectorAll("*").forEach(n => { for (const a of [...n.attributes]) if (/^on/i.test(a.name) || (/^(href|src|action|xlink:href)$/i.test(a.name) && !/^\s*(https?:|mailto:|data:image\/)/i.test(a.value))) n.removeAttribute(a.name); });
    d.querySelectorAll("img").forEach(i => { if (!/^data:image\//i.test(i.getAttribute("src") || "")) i.remove(); });
    d.querySelectorAll("a").forEach(a => { a.target = "_blank"; a.rel = "noopener noreferrer"; });
    return `<!doctype html><html><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src 'none';img-src data:;style-src 'unsafe-inline'"><style>body{margin:0;font:14.5px/1.6 'Segoe UI',Arial,sans-serif;color:#1f1410;overflow-wrap:anywhere}img{max-width:100%;height:auto}</style>${[...d.querySelectorAll("style")].map(x => x.outerHTML).join("")}</head><body>${d.body.innerHTML}</body></html>`;
  }

  async function read(uid) {
    const no = ++openNo;
    open = { uid, wait: true }; paintList(); paintOpen();
    try {
      const m = await call("/message?uid=" + uid);
      if (no !== openNo) return;
      open = m;
      const row = inbox.rows.find(r => r.uid === uid); if (row) row.seen = true;
    } catch (e) { if (no !== openNo) return; open = { uid, error: e.message }; }
    paintList(); paintOpen();
  }
  function paintOpen() {
    const box = $("mRead"); $("mvInbox").classList.toggle("open", !!open);
    if (!open) { box.innerHTML = '<p class="hint">Choose an email to read it.</p>'; return; }
    const back = '<button class="sbtn sm mail-back" id="mBack">Back</button>';
    if (open.wait || open.error) box.innerHTML = back + `<p class="hint">${esc(open.error || "Opening...")}</p>`;
    else {
      const m = open, other = m.replyTo.address && m.replyTo.address.toLowerCase() !== m.from.address.toLowerCase();
      box.innerHTML = back + `<h3 class="mail-sub">${esc(m.subject || "No subject")}</h3>
        <div class="mail-from"><div><b>${esc(m.from.name || m.from.address)}</b><span>${esc(m.from.address)}</span>${other ? `<span>Replies go to ${esc(m.replyTo.address)}</span>` : ""}</div><em>${when(m.date, true)}</em></div>
        <div class="mail-body" id="mBody"></div>
        ${m.files.length ? `<div class="mail-files">${m.files.map((f, i) => `<button class="sbtn sm" data-f="${i}">${esc(f.name)} · ${kb(f.size * .73)}</button>`).join("")}</div>` : ""}
        <div class="mail-act"><button class="sbtn pri" id="mReply">Reply</button><span class="mail-msg" id="mrMsg"></span></div>`;
      if (m.html) {
        const fr = document.createElement("iframe");
        fr.setAttribute("sandbox", "allow-same-origin allow-popups allow-popups-to-escape-sandbox"); fr.title = "Email";
        fr.onload = () => { try { fr.style.height = Math.min(4000, Math.max(40, fr.contentDocument.body.scrollHeight + 24)) + "px"; } catch { } };
        fr.srcdoc = safeDoc(m.html); $("mBody").append(fr);
      } else { const t = document.createElement("div"); t.className = "mail-text"; t.textContent = m.text || "This email has no text."; $("mBody").append(t); }
      $("mReply").onclick = () => startReply(m);
      box.querySelectorAll("[data-f]").forEach(b => { b.onclick = () => saveFile(m, m.files[b.dataset.f], b); });
    }
    $("mBack").onclick = () => { openNo++; open = null; paintList(); paintOpen(); };
  }
  async function saveFile(m, f, b) {
    b.disabled = true; msg($("mrMsg"), "Downloading...");
    try {
      const blob = await call(`/file?uid=${m.uid}&part=${f.part}`, null, true);
      const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = f.name; a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 60000);
      if ($("mrMsg")) msg($("mrMsg"), "Downloaded", true);
    } catch (e) { if ($("mrMsg")) msg($("mrMsg"), e.message); }
    b.disabled = false;
  }

  // ---------- replying ----------
  function startReply(m) {
    const sameOne = V.reply && V.reply.uid === m.uid && V.reply.messageId === m.messageId;
    if (!sameOne) {
      if ((V.body.trim() || V.points.trim() || V.after.trim()) && !confirm("You have an unsent email in Write. Replace it with this reply?")) return;
      V = Object.assign({}, DEFAULTS, { to: m.replyTo.address, subject: /^re:/i.test(m.subject) ? m.subject : "Re: " + (m.subject || "your email"), reply: { uid: m.uid, messageId: m.messageId, name: m.from.name || m.from.address, subject: m.subject } });
      saveDraft();
      fillForm();
    }
    msg($("mMsg"), ""); show("write"); paintReply(); paint(); $("f_body").focus();
  }
  function paintReply() {
    const r = V.reply, el = $("mRe"); el.hidden = !r;
    if (!r) return;
    el.innerHTML = `<div><b>Replying to ${esc(r.name)}</b><span>${esc(r.subject || "No subject")}</span></div><button class="sbtn sm" id="mReOff">Make it a new email</button>`;
    $("mReOff").onclick = () => { V.reply = null; saveDraft(); paintReply(); };
  }

  async function refresh() {
    try { status = await call("/status"); paintStatus(); if (status.configured && !inbox.loaded) loadInbox(); else if (!status.configured) paintList("Connect the mailbox to see its emails."); }
    catch (e) { $("mbStatus").textContent = e.message; }
  }

  async function connect() {
    msg($("msMsg"), "Checking with the mail server...");
    try {
      await call("/setup", { email: $("msEmail").value, password: $("msPass").value });
      $("msPass").value = ""; $("mbSetup").hidden = true;
      inbox = { rows: [], more: false, loaded: false }; openNo++; open = null; paintOpen();
      await refresh(); msg($("mMsg"), "Connected.", true);
    } catch (e) { msg($("msMsg"), e.message); }
  }

  async function deliver(to, test) {
    if (!status.configured) { $("mbSetup").hidden = false; $("msPass").focus(); return; }
    if (!to) { msg($("mMsg"), "Type who to send it to."); return; }
    const subject = $("f_subject").value.trim();
    if (!subject) { msg($("mMsg"), "Add a subject."); return; }
    if (!test && !V.body.trim() && !V.points.trim() && !V.after.trim()) { msg($("mMsg"), "Write the email first."); return; }
    const reply = !test && V.reply ? { uid: V.reply.uid, messageId: V.reply.messageId } : undefined;
    if (!confirm(`Send this ${reply ? "reply" : "email"} to ${to}?\n\nSubject: ${subject}`)) return;
    msg($("mMsg"), "Sending...");
    $("mSend").disabled = $("mTest").disabled = true;
    try { const r = await call("/send", { to, subject, html: wrapDoc(buildEmail(V)), bccMe: !test && V.bcc, reply });
      if (reply) {
        // a sent reply leaves the form, so it cannot go out twice
        const row = inbox.rows.find(x => x.uid === reply.uid); if (row) row.answered = true;
        V = Object.assign({}, DEFAULTS); saveDraft(); fillForm(); paintReply(); paint(); paintList();
      }
      msg($("mMsg"), "Sent to " + r.accepted.join(", ") + (r.saved ? "" : ". It could not be saved in the Sent folder."), true); await refresh(); }
    catch (e) { msg($("mMsg"), "Not sent: " + e.message); }
    $("mSend").disabled = $("mTest").disabled = false;
  }

  async function copy() {
    const html = buildEmail(V);
    try {
      await navigator.clipboard.write([new ClipboardItem({ "text/html": new Blob([html], { type: "text/html" }), "text/plain": new Blob([$("mPrev").innerText], { type: "text/plain" }) })]);
      msg($("mMsg"), "Copied", true);
    } catch { msg($("mMsg"), "Copy failed. Allow the clipboard and try again."); }
  }

  window.rpMail = {
    open() { if (!built) { build(); paint(); } else if (view === "inbox" && inbox.loaded) loadInbox(); refresh(); }
  };
})();
