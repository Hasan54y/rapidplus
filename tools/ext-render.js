// The markup of the extension store: the tiles on the store page and the page of one extension.
// Used by tools/ext.js, so new extensions come out looking like the rest.
'use strict';

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const PLATFORMS = { windows: 'Windows', android: 'Android' };
const img = (slug, size, lazy) => `<img class="xlogo" src="/assets/ext/${slug}.svg" alt="" width="${size}" height="${size}"${lazy ? ' loading="lazy"' : ''}>`;

// "Switch", "Tool", "Switch, built in" ...
const kindLabel = (kind, builtin) => (kind === 'tool' ? 'Tool' : 'Switch') + (builtin ? ' · Built in' : '');

// A small app tile for a row on the store page.
function tile(o) {
  return `<article class="xcard" data-group="${o.group}" data-kind="${o.kind}" data-platforms="${o.platforms.join(',')}" data-text="${esc(o.text)}" data-id="${o.id}" data-name="${esc(o.name)}" data-order="${o.order}" style="--x:${o.color}">` +
    `<a class="xlogo-link" href="/extensions/${o.slug}" tabindex="-1" aria-hidden="true">${img(o.slug, 88, true)}</a>` +
    `<div class="xinfo"><h3><a href="/extensions/${o.slug}">${esc(o.name)}</a></h3><span class="xkind">${esc(kindLabel(o.kind, o.group === 'builtin'))}</span>` +
    `<div class="xstars" data-rate-summary="${o.id}">${o.stars}<small>No ratings yet</small></div></div>` +
    `<p class="xshort">${esc(o.short)}</p></article>`;
}

// The other extensions shown beside a page: same kind first, going on from this one.
function similar(all, slug, kind) {
  const at = Math.max(0, all.findIndex(a => a.slug === slug));
  const rest = all.slice(at + 1).concat(all.slice(0, at));
  return rest.filter(a => a.kind === kind).concat(rest.filter(a => a.kind !== kind)).slice(0, 8);
}

function side(list) {
  const rows = list.map(a => `<li><a class="xrow" href="/extensions/${a.slug}">${img(a.slug, 56, true)}<span class="xrow-t"><b>${esc(a.name)}</b>` +
    `<small>${esc(kindLabel(a.kind) + ' · ' + a.platforms.map(p => PLATFORMS[p]).join(', '))}</small></span></a></li>`).join('');
  return `<aside class="xside"><h2>Similar extensions</h2><ul class="xrows">${rows}</ul><a class="xall" href="/extensions/">See all extensions</a></aside>`;
}

// One extension's page, between the breadcrumb and the footer spacer.
// o: slug, id, name, color, short, kind, typeText, where (text), stars, plats, addButton, note, about (html), howto (html),
//    privacy (html or ''), requires (html), rate (inner html of the rating box), similar (list)
function detail(o) {
  const sec = (h, body, cls) => `<section class="xsec${cls ? ' ' + cls : ''}"><h2>${h}</h2>${body}</section>`;
  const stats =
    `<div class="xstats"><div><div class="xstars" data-rate-summary="${o.id}">${o.stars}<small>No ratings yet</small></div><span>Rating</span></div>` +
    `<div><b>${esc(o.typeText)}</b><span>Type</span></div>` +
    `<div><b>Free</b><span>Price</span></div>` +
    `<div><div class="xplat">${o.plats}</div><span>Works on</span></div></div>`;
  const safety = o.privacy
    ? sec('Data safety', `<div class="xsafe"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2L4 5v6c0 5.1 3.4 9.7 8 11 4.6-1.3 8-5.9 8-11V5z"/></svg><div>${o.privacy}</div></div>`)
    : '';
  const facts = [['Developer', 'HM Dev Studio'], ['Type', o.typeText], ['Price', 'Free'], ['Works on', o.where]]
    .map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('');
  return `<div class="wrap"><nav class="xcrumb" aria-label="Breadcrumb"><a href="/extensions/">Extensions</a><span>/</span><span>${esc(o.name)}</span></nav>` +
    `<div class="xlayout" style="--x:${o.color}"><div class="xmain">` +
    `<header class="xhero">${img(o.slug, 128)}<div class="xhero-text"><h1>${esc(o.name)}</h1><div class="xdev">HM Dev Studio</div><p>${esc(o.short)}</p></div></header>` +
    stats +
    `<div class="xhero-act">${o.addButton}<small>${esc(o.note)}</small></div>` +
    sec('About this extension', o.about) +
    sec('How to use', o.howto) +
    safety +
    sec('Works on', o.requires) +
    `<section class="xsec xrate-box" id="xRate" data-ext="${o.id}" hidden>${o.rate}</section>` +
    sec('Additional info', `<dl class="xfacts">${facts}</dl>`) +
    `</div>${side(o.similar)}</div></div>\n<div style="height:56px"></div>`;
}

module.exports = { esc, PLATFORMS, img, kindLabel, tile, similar, side, detail };
