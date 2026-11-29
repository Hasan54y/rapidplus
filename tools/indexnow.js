// Tells Bing, Yandex and other IndexNow search engines about new or changed pages.
//   node tools/indexnow.js /blog/some-article /blog/
// The key is the 32-character .txt file at the site root.
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..'), SITE = 'https://rapidplusbrowser.online';
const keyFile = fs.readdirSync(root).find(f => /^[0-9a-f]{32}\.txt$/.test(f));
if (!keyFile) { console.error('no IndexNow key file at the site root'); process.exit(1); }
const key = keyFile.slice(0, 32);
const urls = process.argv.slice(2).map(u => u.startsWith('http') ? u : SITE + u);
if (!urls.length) { console.error('usage: node tools/indexnow.js /blog/slug [/more]'); process.exit(2); }
fetch('https://api.indexnow.org/indexnow', {
  method: 'POST', headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify({ host: 'rapidplusbrowser.online', key, keyLocation: `${SITE}/${keyFile}`, urlList: [...urls, SITE + '/sitemap.xml'] })
}).then(r => console.log('IndexNow', r.status, urls.length, 'urls')).catch(e => { console.error(e.message); process.exit(1); });
