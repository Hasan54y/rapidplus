// Picture upload for the start page editor: shrinks the picture in the browser and adds it to this website's own
// repository (assets/start/) through GitHub, using a key that only has access to that repository. The key is kept in
// this browser's storage and is sent to api.github.com and nowhere else.
(function () {
  const REPO = "Hasan54y/rapidplus", FOLDER = "assets/start", SITE = "https://rapidplusbrowser.online/";
  // GitHub's private address for the account, so no personal email ends up in the public history
  const WHO = { name: "Hasan54y", email: "187048333+Hasan54y@users.noreply.github.com" };
  const STORE = "rp_upload_key";
  const NEW_KEY = "https://github.com/settings/personal-access-tokens/new?name=Rapid%2B+pictures&contents=write";

  const key = () => { try { return localStorage.getItem(STORE) || ""; } catch { return ""; } };
  const setKey = v => { try { v ? localStorage.setItem(STORE, v) : localStorage.removeItem(STORE); } catch { } };
  const gh = (path, options = {}) => fetch(`https://api.github.com/repos/${REPO}${path}`, {
    ...options, headers: { Accept: "application/vnd.github+json", Authorization: "Bearer " + key(), ...options.headers }
  });
  const problem = (message, needsKey) => Object.assign(new Error(message), { needsKey: !!needsKey });

  /** Checks a pasted key before keeping it. */
  async function useKey(value) {
    value = String(value || "").trim();
    if (!/^(github_pat_|ghp_)[A-Za-z0-9_]{20,}$/.test(value)) throw problem("That does not look like a GitHub key.");
    setKey(value);
    const r = await gh("").catch(() => null);
    if (!r || !r.ok) { setKey(""); throw problem(r && r.status === 401 ? "GitHub did not accept that key." : "That key cannot open the website repository."); }
    const repo = await r.json();
    if (repo.permissions && repo.permissions.push === false) { setKey(""); throw problem("That key cannot write to the website."); }
  }

  const readAsDataUrl = blob => new Promise((resolve, reject) => { const f = new FileReader(); f.onload = () => resolve(f.result); f.onerror = reject; f.readAsDataURL(blob); });

  /** A moving picture (animated WebP or PNG, or a GIF) has to be kept as it is: drawing it on a canvas would keep only its first frame. */
  async function isAnimated(file) {
    if (file.type === "image/gif") return true;
    const head = new Uint8Array(await file.slice(0, 8192).arrayBuffer());
    const has = tag => { const t = [...tag].map(c => c.charCodeAt(0)); for (let i = 0; i + 4 <= head.length; i++) if (t.every((b, k) => head[i + k] === b)) return true; return false; };
    return file.type === "image/webp" ? has("ANIM") : file.type === "image/png" ? has("acTL") : false;
  }

  /** A picture no wider than the start page needs, small enough to load quickly on a phone. */
  async function shrink(file, maxSide) {
    if (!/^image\/(jpeg|png|webp|gif|bmp|avif)$/.test(file.type)) throw problem("Choose a JPG, PNG or WebP picture.");
    if (file.size > 25 * 1024 * 1024) throw problem("That picture is too big. Use one under 25 MB.");
    const picture = await createImageBitmap(file).catch(() => { throw problem("That picture could not be opened."); });
    if (await isAnimated(file)) {
      if (file.size > 1.5 * 1024 * 1024) throw problem("That moving picture is too big. Use one under 1.5 MB.");
      if (Math.max(picture.width, picture.height) > maxSide * 1.5) throw problem(`That moving picture is too large. Make it at most ${Math.round(maxSide * 1.5)} pixels wide.`);
      return file;
    }
    const scale = Math.min(1, maxSide / Math.max(picture.width, picture.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(picture.width * scale)); canvas.height = Math.max(1, Math.round(picture.height * scale));
    canvas.getContext("2d").drawImage(picture, 0, 0, canvas.width, canvas.height);
    const make = q => new Promise(resolve => canvas.toBlob(resolve, "image/webp", q));
    let blob = null;
    for (const quality of [0.86, 0.74, 0.6]) { blob = await make(quality); if (blob && blob.size < 350 * 1024) break; }
    if (!blob) throw problem("That picture could not be prepared.");
    return blob;
  }

  /** Uploads and returns { url, preview }. The address works about a minute later, when the website has rebuilt. */
  async function upload(file, { maxSide = 1200 } = {}) {
    if (!key()) throw problem("Add the upload key first.", true);
    const blob = await shrink(file, maxSide);
    const preview = await readAsDataUrl(blob);
    const ext = { "image/webp": "webp", "image/gif": "gif" }[blob.type] || "png"; // some browsers can only write PNG
    const random = Array.from(crypto.getRandomValues(new Uint8Array(6)), b => b.toString(16).padStart(2, "0")).join("");
    const path = `${FOLDER}/${new Date().toISOString().slice(0, 10)}-${random}.${ext}`;
    const send = () => gh(`/contents/${path}`, {
      method: "PUT", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: "Start page picture", content: preview.slice(preview.indexOf(",") + 1), branch: "main", committer: WHO, author: WHO })
    }).catch(() => { throw problem("No connection to GitHub. Try again."); });
    let r = await send();
    if (r.status === 409) r = await send(); // something else was published in the same second
    if (r.status === 401) { setKey(""); throw problem("The upload key no longer works. Add a new one.", true); }
    if (r.status === 403 || r.status === 404) throw problem("The key cannot write to the website. It needs Contents: Read and write.", true);
    if (!r.ok) throw problem(`Upload failed (GitHub ${r.status}). Try again.`);
    return { url: SITE + path, preview };
  }

  /** Waits until the picture can be opened on the website. The extra "?n" keeps a "not found" from being cached. */
  async function whenOnline(url, { every = 8000, tries = 40 } = {}) {
    const path = new URL(url).pathname;
    for (let n = 1; n <= tries; n++) {
      await new Promise(resolve => setTimeout(resolve, every));
      const r = await fetch(`${path}?n=${Date.now()}`, { method: "HEAD", cache: "no-store" }).catch(() => null);
      if (r && r.ok) return true;
    }
    return false;
  }

  window.RapidUpload = { hasKey: () => !!key(), useKey, forgetKey: () => setKey(""), upload, whenOnline, newKeyUrl: NEW_KEY };
})();
