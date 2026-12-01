#!/usr/bin/env node
/**
 * Serves a built site under a base path (like GitHub Pages does) and crawls it,
 * checking that every internal page, link, image, srcset, script, stylesheet and
 * CSS url() actually loads.
 *
 *   node scripts/check-links.mjs dist /auaipc-website   # github.io-style subpath
 *   node scripts/check-links.mjs dist /                 # custom-domain root
 */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';

const dist = path.resolve(process.argv[2] || 'dist');
const base = ('/' + (process.argv[3] || '/').replace(/^\/+|\/+$/g, '') + '/').replace('//', '/');
const types = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.xml': 'application/xml' };

const server = http.createServer((req, res) => {
  const url = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  if (!url.startsWith(base)) { res.writeHead(404).end(); return; }
  let file = path.join(dist, url.slice(base.length));
  if (!file.startsWith(dist)) { res.writeHead(403).end(); return; }
  if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, 'index.html');
  if (!fs.existsSync(file)) { res.writeHead(404).end(); return; }
  res.writeHead(200, { 'content-type': types[path.extname(file)] || 'application/octet-stream' });
  fs.createReadStream(file).pipe(res);
});
await new Promise((r) => server.listen(0, r));
const origin = `http://localhost:${server.address().port}`;

const seen = new Set();
const queue = [{ url: origin + base, from: '(start)' }];
const failures = [];
const counts = { pages: 0, assets: 0 };
const attrRe = /\s(?:href|src|srcset|content)="([^"]+)"/g;

while (queue.length) {
  const { url, from } = queue.shift();
  const clean = url.split('#')[0];
  if (seen.has(clean)) continue;
  seen.add(clean);
  const res = await fetch(clean);
  if (!res.ok) { failures.push(`${res.status}  ${clean.replace(origin, '')}   (linked from ${from})`); continue; }
  const type = res.headers.get('content-type') || '';
  const here = clean.replace(origin, '');
  let refs = [];
  if (type.includes('html')) {
    counts.pages++;
    const html = await res.text();
    for (const m of html.matchAll(attrRe)) {
      const v = m[1].replace(/&amp;/g, '&');
      if (m[0].includes('srcset')) refs.push(...v.split(',').map((s) => s.trim().split(/\s+/)[0]));
      else if (m[0].includes('content')) { if (v.startsWith(origin) || v.startsWith('/')) refs.push(v); }
      else refs.push(v);
    }
    for (const m of html.matchAll(/url\(([^)]+)\)/g)) refs.push(m[1].replace(/["']/g, ''));
  } else {
    counts.assets++;
    if (type.includes('css')) for (const m of (await res.text()).matchAll(/url\(([^)]+)\)/g)) refs.push(m[1].replace(/["']/g, ''));
  }
  for (const r of refs) {
    if (!r || /^(mailto:|tel:|data:|javascript:|#)/.test(r)) continue;
    let abs;
    try { abs = new URL(r, clean); } catch { continue; }
    // Absolute URLs pointing at the configured site (canonical/og tags) are checked by path.
    if (abs.origin !== origin) {
      if (/^https?:\/\/localhost(:4321)?$/.test(abs.origin) || (process.env.SITE_URL && abs.origin === new URL(process.env.SITE_URL).origin)) abs = new URL(abs.pathname, origin);
      else continue;
    }
    if (!seen.has(abs.href.split('#')[0])) queue.push({ url: abs.href, from: here });
  }
}
server.close();

console.log(`Base path ${base}: crawled ${counts.pages} pages and ${counts.assets} assets.`);
if (failures.length) {
  console.error(`\n${failures.length} broken reference(s):\n  ` + failures.join('\n  '));
  process.exit(1);
}
console.log('All internal links, images and styles load.');
