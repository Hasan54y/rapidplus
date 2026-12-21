// The "Email" tab of the admin dashboard: write a reply in the Rapid+ look, see it, and send it from the Hostinger mailbox.
// Sending goes through a small service on the HM Dev Studio server that only accepts this admin's sign-in.
(function () {
  const API = "https://hmdevstudio.tech/api/rapid-mail";
  const BASE = "https://rapidplusbrowser.online/assets/mail/";
  const FONT = "'Segoe UI',Arial,sans-serif";
  const esc = s => String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const root = document.getElementById("mailEditor");
  const DRAFT = "rp_mail_draft";

  const DEFAULTS = {
    to: "", subject: "", label: "", heading: "", greet: "Hello,", body: "", points: "", after: "",
    bye: "Best regards,", who: "The Rapid+ Browser Team", bcc: true
  };
  let V = Object.assign({}, DEFAULTS);
  try { Object.assign(V, JSON.parse(localStorage.getItem(DRAFT) || "{}")); } catch { }

  let built = false, status = { configured: false, email: "", recent: [] };
  const $ = id => root.querySelector("#" + id);

  const paras = (text, style) => String(text).split(/\n\s*\n/).map(p => p.trim()).filter(Boolean).map(p => `<p style="${style}">${esc(p).replace(/\n/g, "<br>")}</p>`).join("");

  // The email itself: tables and inline styles only, because mail apps ignore everything else.
  function buildEmail(v) {
    const p = "margin:0 0 16px";
    const dots = ["#f0384a", "#2f6bff", "#ffb612"];
    const items = String(v.points).split("\n").map(x => x.trim()).filter(Boolean);
    const list = items.length ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 18px;background:#16161b;border-radius:10px"><tr><td style="padding:16px 20px;font-family:${FONT};font-size:14.5px;line-height:1.6;color:#d8d8de">${items.map((t, i) => `<p style="margin:0 0 ${i === items.length - 1 ? 0 : 8}px"><b style="color:${dots[i % 3]}">&#9679;</b>&nbsp; ${esc(t)}</p>`).join("")}</td></tr></table>` : "";
    const label = v.label.trim(), heading = v.heading.trim(), greet = v.greet.trim();
    return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#000000"><tr><td align="center" style="padding:24px 0">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" style="width:600px;max-width:100%;background:#0b0b0f;border-radius:14px;overflow:hidden;border:1px solid #1f1f26">
 <tr><td style="padding:0;font-size:0;line-height:0"><img src="${BASE}banner.png" width="600" height="130" alt="Rapid+ Browser" style="display:block;border:0;width:100%;height:auto"></td></tr>
 <tr><td style="padding:32px 32px 10px;font-family:${FONT};color:#d8d8de;font-size:15px;line-height:1.65">
  ${label ? `<p style="margin:0 0 6px;font-size:12px;font-weight:700;letter-spacing:1.2px;text-transform:uppercase;color:#5a9bff">${esc(label)}</p>` : ""}
  ${heading ? `<h1 style="margin:0 0 20px;font-size:24px;line-height:1.25;font-weight:800;color:#ffffff">${esc(heading)}</h1>` : ""}
  ${greet ? `<p style="${p}">${esc(greet)}</p>` : ""}
  ${paras(v.body, p)}
  ${list}
  ${paras(v.after, p)}
  <p style="margin:10px 0 2px">${esc(v.bye)}</p>
  <p style="margin:0 0 30px;font-weight:700;color:#ffffff">${esc(v.who)}</p>
 </td></tr>
 <tr><td style="background:#000000;border-top:1px solid #1f1f26;padding:26px 32px 22px;font-family:${FONT}">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
   <td style="vertical-align:middle;padding-right:16px">
    <p style="margin:0 0 4px;font-size:17px;font-weight:800;color:#ffffff">Get Rapid+ Browser</p>
    <p style="margin:0 0 16px;font-size:13.5px;line-height:1.5;color:#8a8a94">For Android and Windows. Tap the button, or scan the code with your phone.</p>
    <table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr><td style="background:#ffffff;border-radius:99px"><a href="https://rapidplusbrowser.online/download.html" style="display:inline-block;padding:12px 26px;font-family:${FONT};font-size:14.5px;font-weight:700;color:#0a0a0c;text-decoration:none">Download Rapid+ Browser</a></td></tr></table>
   </td>
   <td width="124" align="right" style="vertical-align:middle;width:124px">
    <table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr><td style="background:#ffffff;border-radius:14px;padding:6px"><img src="${BASE}qr.png" width="110" height="110" alt="QR code to download Rapid+ Browser" style="display:block;border:0"></td></tr></table>
   </td>
  </tr></table>
  <p style="margin:18px 0 0;font-size:12px;line-height:1.6;color:#8a8a94"><b style="color:#ffffff">Rapid+ Browser</b> by HM Dev Studio &nbsp;&middot;&nbsp; <a href="https://rapidplusbrowser.online" style="color:#7fa6ff;text-decoration:none">rapidplusbrowser.online</a> &nbsp;&middot;&nbsp; <a href="mailto:admin@rapidplusbrowser.online" style="color:#7fa6ff;text-decoration:none">admin@rapidplusbrowser.online</a></p>
 </td></tr>
</table></td></tr></table>`;
  }

  async function call(path, body) {
    const u = window.rpAuth && window.rpAuth.currentUser;
    if (!u) throw new Error("Sign in again.");
    const token = await u.getIdToken();
    let r;
    try {
      r = await fetch(API + path, { method: body ? "POST" : "GET", headers: { authorization: "Bearer " + token, "content-type": "application/json" }, body: body ? JSON.stringify(body) : undefined });
    } catch { throw new Error("Could not reach the mail service. Check your internet."); }
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(j.error || "Something went wrong.");
    return j;
  }

  function build() {
    root.innerHTML = `
      <div class="panel mail-bar">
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
      <div class="mail-cols">
        <div class="panel mail-form">
          <label class="mf"><span>To</span><input class="field" id="f_to" type="email" autocomplete="off"></label>
          <label class="mf"><span>Subject</span><input class="field" id="f_subject" autocomplete="off"></label>
          <label class="mf"><span>Small label above the heading</span><input class="field" id="f_label"></label>
          <label class="mf"><span>Heading</span><input class="field" id="f_heading"></label>
          <label class="mf"><span>Greeting</span><input class="field" id="f_greet"></label>
          <label class="mf"><span>Main text (a blank line starts a new paragraph)</span><textarea class="field mail-ta" id="f_body" rows="8"></textarea></label>
          <label class="mf"><span>List with coloured dots (one line each, can be empty)</span><textarea class="field mail-ta" id="f_points" rows="3"></textarea></label>
          <label class="mf"><span>Text after the list (can be empty)</span><textarea class="field mail-ta" id="f_after" rows="4"></textarea></label>
          <div class="mail-grid2">
            <label class="mf"><span>Closing line</span><input class="field" id="f_bye"></label>
            <label class="mf"><span>Signed by</span><input class="field" id="f_who"></label>
          </div>
          <label class="mail-chk"><input type="checkbox" id="f_bcc"> Keep a copy in the mailbox inbox</label>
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
    for (const k of ["to", "subject", "label", "heading", "greet", "body", "points", "after", "bye", "who"]) $("f_" + k).value = V[k];
    $("f_bcc").checked = !!V.bcc;
    root.querySelectorAll("[id^=f_]").forEach(el => el.addEventListener("input", onInput));
    $("mbChange").onclick = () => { $("msMsg").textContent = ""; $("mbSetup").hidden = false; $("msPass").focus(); };
    $("msCancel").onclick = () => { $("mbSetup").hidden = true; };
    $("msGo").onclick = connect;
    $("mSend").onclick = () => deliver($("f_to").value.trim());
    $("mTest").onclick = () => deliver(status.email);
    $("mCopy").onclick = copy;
    $("mClear").onclick = () => { if (confirm("Clear the email and start again?")) { V = Object.assign({}, DEFAULTS); try { localStorage.removeItem(DRAFT); } catch { } build(); paintStatus(); paint(); } };
    built = true;
  }

  function onInput() {
    for (const k of ["to", "subject", "label", "heading", "greet", "body", "points", "after", "bye", "who"]) V[k] = $("f_" + k).value;
    V.bcc = $("f_bcc").checked;
    try { localStorage.setItem(DRAFT, JSON.stringify(V)); } catch { }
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

  async function refresh() {
    try { status = await call("/status"); paintStatus(); }
    catch (e) { $("mbStatus").textContent = e.message; }
  }

  async function connect() {
    msg($("msMsg"), "Checking with the mail server...");
    try {
      await call("/setup", { email: $("msEmail").value, password: $("msPass").value });
      $("msPass").value = ""; $("mbSetup").hidden = true;
      await refresh(); msg($("mMsg"), "Connected.", true);
    } catch (e) { msg($("msMsg"), e.message); }
  }

  async function deliver(to) {
    if (!status.configured) { $("mbSetup").hidden = false; $("msPass").focus(); return; }
    if (!to) { msg($("mMsg"), "Type who to send it to."); return; }
    const subject = $("f_subject").value.trim();
    if (!subject) { msg($("mMsg"), "Add a subject."); return; }
    if (!confirm(`Send this email to ${to}?\n\nSubject: ${subject}`)) return;
    msg($("mMsg"), "Sending...");
    $("mSend").disabled = $("mTest").disabled = true;
    try { const r = await call("/send", { to, subject, html: buildEmail(V), bccMe: V.bcc }); msg($("mMsg"), "Sent to " + r.accepted.join(", "), true); await refresh(); }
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
    open() { if (!built) { build(); paint(); } refresh(); }
  };
})();
