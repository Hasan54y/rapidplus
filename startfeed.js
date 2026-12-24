'use strict';
// The start page's own content (sponsored and recommended items), written in the admin dashboard and kept in one
// Firestore document. This file reads, checks and draws it; the admin page uses the very same file for its preview
// (copy: website/startfeed.js), and the Android app follows the same rules in StartFeed.kt.
//
// A feed is { v: 1, sections: [ { title, template, on, platform, from, to, items: [ ... ] } ] }.
// Nothing here ever sends anything about the person: the app only downloads the document.
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.StartFeed = factory();
})(this, function () {
  const TEMPLATES = [
    ['hero', 'Big banner'], ['cards', 'Picture cards'], ['list', 'List'], ['carousel', 'Swipe row'], ['app', 'App promo'], ['note', 'Text note']
  ];
  const PLATFORMS = ['all', 'android', 'windows'];
  const LIMITS = { logos: 12, logoName: 40, sections: 6, items: 8, bytes: 48 * 1024, sectionTitle: 40, title: 60, text: 120, button: 20, url: 500 };

  const isHttps = u => typeof u === 'string' && u.length <= LIMITS.url && /^https:\/\/[^\s"'<>\\]+$/i.test(u.trim());
  const text = (v, max) => String(v == null ? '' : v).replace(/\s+/g, ' ').trim().slice(0, max);
  const day = v => (/^\d{4}-\d{2}-\d{2}$/.test(String(v || '')) ? String(v) : '');
  const flag = (v, otherwise) => (v === undefined ? otherwise : v !== false);

  /** One item, cut down to what is allowed. Returns null for one that cannot be shown. */
  function cleanItem(raw) {
    if (!raw || typeof raw !== 'object') return null;
    const item = {
      id: text(raw.id, 40), title: text(raw.title, LIMITS.title), text: text(raw.text, LIMITS.text), button: text(raw.button, LIMITS.button),
      image: isHttps(raw.image) ? raw.image.trim() : '', video: isHttps(raw.video) ? raw.video.trim() : '', url: isHttps(raw.url) ? raw.url.trim() : '',
      sponsored: raw.sponsored === true, on: flag(raw.on, true), from: day(raw.from), to: day(raw.to)
    };
    return item.title && (item.url || item.video) ? item : null;
  }

  function cleanSection(raw) {
    if (!raw || typeof raw !== 'object') return null;
    const items = (Array.isArray(raw.items) ? raw.items : []).map(cleanItem).filter(Boolean).slice(0, LIMITS.items);
    return {
      id: text(raw.id, 40), title: text(raw.title, LIMITS.sectionTitle),
      template: TEMPLATES.some(t => t[0] === raw.template) ? raw.template : 'cards',
      platform: PLATFORMS.includes(raw.platform) ? raw.platform : 'all',
      on: flag(raw.on, true), from: day(raw.from), to: day(raw.to), items
    };
  }

  /** A logo of the day: a picture the start page shows in place of the Rapid+ logo between two dates. */
  function cleanLogo(raw) {
    if (!raw || typeof raw !== 'object') return null;
    const logo = {
      id: text(raw.id, 40), title: text(raw.title, LIMITS.logoName), image: isHttps(raw.image) ? raw.image.trim() : '',
      url: isHttps(raw.url) ? raw.url.trim() : '', platform: PLATFORMS.includes(raw.platform) ? raw.platform : 'all',
      on: flag(raw.on, true), from: day(raw.from), to: day(raw.to)
    };
    return logo.image ? logo : null;
  }

  /** Everything cut down to the limits, with no filtering by date or device. */
  function clean(feed) {
    const sections = (feed && Array.isArray(feed.sections) ? feed.sections : []).map(cleanSection).filter(Boolean).slice(0, LIMITS.sections);
    const logos = (feed && Array.isArray(feed.logos) ? feed.logos : []).map(cleanLogo).filter(Boolean).slice(0, LIMITS.logos);
    // off: the dashboard's switch. The apps then show no Recommended section at all, not even their built-in picks.
    const out = feed && feed.off === true ? { v: 1, off: true, sections } : { v: 1, sections };
    if (logos.length) out.logos = logos;
    return out;
  }

  const inRange = (o, today) => (!o.from || o.from <= today) && (!o.to || today <= o.to);
  const localDay = now => { const p = n => String(n).padStart(2, '0'); return `${now.getFullYear()}-${p(now.getMonth() + 1)}-${p(now.getDate())}`; };

  /** The sections to show now, on this device. */
  function live(feed, { platform = 'all', now = new Date() } = {}) {
    const today = localDay(now);
    const cleaned = clean(feed);
    if (cleaned.off) return [];
    return cleaned.sections
      .filter(s => s.on && inRange(s, today) && (s.platform === 'all' || s.platform === platform))
      .map(s => Object.assign({}, s, { items: s.items.filter(i => i.on && inRange(i, today)) }))
      .filter(s => s.items.length);
  }

  /** The logo to show today on this device (an occasion logo with dates first, then one that is always on), or null for the normal logo. */
  function liveLogo(feed, { platform = 'all', now = new Date() } = {}) {
    const today = localDay(now);
    const now_ = (clean(feed).logos || []).filter(l => l.on && inRange(l, today) && (l.platform === 'all' || l.platform === platform));
    // one with its own dates (an occasion) wins over one that is always on
    return now_.find(l => l.from || l.to) || now_[0] || null;
  }

  /** Reads the text of the document. A broken or oversized one shows nothing. */
  function parse(textOrObject, options) {
    try {
      const raw = typeof textOrObject === 'string' ? textOrObject : JSON.stringify(textOrObject);
      if (raw.length > LIMITS.bytes) return [];
      return live(JSON.parse(raw), options);
    } catch (e) { return []; }
  }

  /** Plain-words problems with a feed, for the dashboard to show before saving. Empty when it is fine. */
  function problems(feed) {
    const out = [];
    const sections = feed && Array.isArray(feed.sections) ? feed.sections : [];
    if (sections.length > LIMITS.sections) out.push(`At most ${LIMITS.sections} sections.`);
    sections.forEach((s, n) => {
      const where = `Section ${n + 1}${s.title ? ` (${s.title})` : ''}`;
      if (String(s.title || '').length > LIMITS.sectionTitle) out.push(`${where}: the title is over ${LIMITS.sectionTitle} letters.`);
      const items = Array.isArray(s.items) ? s.items : [];
      if (items.length > LIMITS.items) out.push(`${where}: at most ${LIMITS.items} items.`);
      items.forEach((i, k) => {
        const at = `${where}, item ${k + 1}`;
        if (!String(i.title || '').trim()) out.push(`${at}: needs a title.`);
        else if (String(i.title).length > LIMITS.title) out.push(`${at}: the title is over ${LIMITS.title} letters.`);
        if (String(i.text || '').length > LIMITS.text) out.push(`${at}: the text is over ${LIMITS.text} letters.`);
        if (String(i.button || '').length > LIMITS.button) out.push(`${at}: the button is over ${LIMITS.button} letters.`);
        if (!isHttps(i.url) && !isHttps(i.video)) out.push(`${at}: needs a link that starts with https://`);
        if (i.url && !isHttps(i.url)) out.push(`${at}: the link must start with https://`);
        if (i.image && !isHttps(i.image)) out.push(`${at}: the picture link must start with https://`);
        if (i.video && !isHttps(i.video)) out.push(`${at}: the video link must start with https://`);
        if (i.from && i.to && i.from > i.to) out.push(`${at}: the end date is before the start date.`);
      });
      if (s.from && s.to && s.from > s.to) out.push(`${where}: the end date is before the start date.`);
    });
    const logos = feed && Array.isArray(feed.logos) ? feed.logos : [];
    if (logos.length > LIMITS.logos) out.push(`At most ${LIMITS.logos} logos.`);
    logos.forEach((l, n) => {
      const at = `Logo ${n + 1}${l.title ? ` (${l.title})` : ''}`;
      if (!isHttps(l.image)) out.push(`${at}: needs a picture.`);
      if (l.url && !isHttps(l.url)) out.push(`${at}: the link must start with https://`);
      if (l.from && l.to && l.from > l.to) out.push(`${at}: the end date is before the start date.`);
    });
    if (JSON.stringify(clean(feed)).length > LIMITS.bytes) out.push('The whole feed is too big. Remove some items.');
    return out;
  }

  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');

  /**
   * The HTML of one section. `options.box` is the class of the rounded card around it; `options.attrs(item)` adds
   * attributes to each link (the Android page uses it to mark what a long-press can remove); `options.extra(item)`
   * adds something inside each link (the Windows page puts its remove button there).
   */
  function render(section, options = {}) {
    const box = options.box || 'card';
    const attrs = options.attrs || (() => '');
    const extra = options.extra || (() => '');
    const picture = item => (item.image ? ` style="background-image:url('${esc(item.image)}')"` : '');
    const play = item => (item.video ? '<span class="fx-play"></span>' : '');
    const tag = item => (item.sponsored ? '<span class="fx-tag">Sponsored</span>' : '');
    const lines = item => (item.text ? `<span class="fx-text">${esc(item.text)}</span>` : '');
    const link = (item, cls, inner) => `<a class="fx ${cls}" href="${esc(item.video || item.url)}"${attrs(item)}>${extra(item)}${inner}</a>`;
    const button = (item, fallback) => `<span class="fx-btn">${esc(item.button || fallback)}</span>`;

    const draw = {
      hero: i => link(i, 'fx-hero', `<span class="fx-img"${picture(i)}></span><span class="fx-shade"></span>${play(i)}<span class="fx-over">${tag(i)}<b>${esc(i.title)}</b>${lines(i)}${i.button ? button(i, '') : ''}</span>`),
      cards: i => link(i, 'fx-card', `<span class="fx-pic"${picture(i)}>${play(i)}</span><b>${esc(i.title)}</b>${lines(i)}${tag(i)}`),
      list: i => link(i, 'fx-row', `<span class="fx-th"${picture(i)}>${play(i)}</span><span class="fx-body"><b>${esc(i.title)}</b>${lines(i)}${tag(i)}</span>`),
      carousel: i => link(i, 'fx-slide', `<span class="fx-pic"${picture(i)}>${play(i)}</span><b>${esc(i.title)}</b>${lines(i)}${tag(i)}`),
      app: i => link(i, 'fx-app', `<span class="fx-ico"${picture(i)}></span><span class="fx-body"><b>${esc(i.title)}</b>${lines(i)}${tag(i)}</span>${button(i, 'Open')}`),
      note: i => link(i, 'fx-note', `<b>${esc(i.title)}</b>${lines(i)}${i.button ? button(i, '') : ''}${tag(i)}`)
    }[section.template] || (() => '');
    const body = section.items.map(draw).join('');
    const wrap = section.template === 'carousel' ? 'fx-rail' : section.template === 'cards' ? 'fx-cards' : 'fx-stack';
    return `<section class="${box} fx-sec"><h3${section.title ? '' : ' hidden'}>${esc(section.title)}</h3><div class="${wrap}">${body}</div></section>`;
  }

  /** Style for every template. The page supplies --card, --soft, --fg, --muted and --accent. */
  const css = `
.fx-sec h3[hidden]{display:none}
.fx{position:relative;display:block;min-width:0;text-decoration:none;color:var(--fg)}
.fx b{font-weight:700}
.fx-stack{display:flex;flex-direction:column;gap:10px}
.fx-cards{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
.fx-rail{display:flex;gap:10px;overflow-x:auto;scroll-snap-type:x mandatory;margin:0 -4px;padding:0 4px 4px;scrollbar-width:none}
.fx-rail::-webkit-scrollbar{display:none}
.fx-tag{align-self:flex-start;display:inline-block;margin-top:6px;padding:2px 8px;border-radius:99px;background:rgba(0,0,0,.72);color:#fff;font-size:10.5px;font-weight:700;letter-spacing:.2px}
.fx-text{display:block;margin-top:3px;color:var(--muted);font-size:12.5px;line-height:1.4}
.fx-btn{display:inline-block;align-self:flex-start;padding:7px 16px;border-radius:99px;background:var(--accent);color:#fff;font-size:13px;font-weight:700;white-space:nowrap}
.fx-play{position:absolute;left:50%;top:50%;width:46px;height:46px;margin:-23px 0 0 -23px;border-radius:50%;background:rgba(0,0,0,.55)}
.fx-play::after{content:"";position:absolute;left:18px;top:13px;border-left:15px solid #fff;border-top:10px solid transparent;border-bottom:10px solid transparent}
.fx-hero{aspect-ratio:16/9;max-height:320px;border-radius:20px;overflow:hidden;color:#fff;background:linear-gradient(135deg,var(--accent),#7c4dff)}
.fx-img{position:absolute;inset:0;background:center/cover no-repeat}
.fx-shade{position:absolute;inset:0;background:linear-gradient(rgba(0,0,0,0) 35%,rgba(0,0,0,.74))}
.fx-over{position:absolute;left:16px;right:16px;bottom:14px;display:flex;flex-direction:column;align-items:flex-start;gap:6px}
.fx-over b{font-size:18px;line-height:1.25}
.fx-over .fx-text{color:rgba(255,255,255,.88);margin:0}
.fx-over .fx-tag{margin:0 0 2px}
.fx-card,.fx-slide{border-radius:18px;overflow:hidden;background:var(--soft);padding-bottom:10px}
.fx-slide{flex:none;width:210px;scroll-snap-align:start}
.fx-pic{position:relative;display:block;aspect-ratio:1.91/1;background:var(--card) center/cover no-repeat;margin-bottom:9px}
.fx-card b,.fx-slide b{display:block;padding:0 12px;font-size:13px;line-height:1.35}
.fx-card .fx-text,.fx-slide .fx-text{padding:0 12px}
.fx-card .fx-tag,.fx-slide .fx-tag{margin:6px 12px 0}
.fx-row{display:flex;gap:12px;align-items:center;padding:6px;border-radius:18px}
.fx-th{position:relative;flex:none;width:68px;height:68px;border-radius:16px;background:var(--soft) center/cover no-repeat}
.fx-row .fx-play,.fx-th .fx-play{width:28px;height:28px;margin:-14px 0 0 -14px}
.fx-row .fx-play::after{left:11px;top:8px;border-left-width:9px;border-top-width:6px;border-bottom-width:6px}
.fx-body{display:flex;flex-direction:column;min-width:0;flex:1}
.fx-body b{font-size:14px;line-height:1.35}
.fx-app{display:flex;gap:13px;align-items:center;padding:8px;border-radius:20px;background:var(--soft)}
.fx-ico{flex:none;width:54px;height:54px;border-radius:16px;background:var(--card) center/cover no-repeat}
.fx-note{display:flex;flex-direction:column;gap:2px;padding:14px 16px;border-radius:20px;background:var(--soft)}
.fx-note b{font-size:15px}
.fx-note .fx-btn{margin-top:10px}
`;

  return { TEMPLATES, PLATFORMS, LIMITS, clean, live, liveLogo, parse, problems, render, css, isHttps };
});
