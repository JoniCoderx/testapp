// Every page on a small phone, a phone, a tablet and a desktop: status, errors, overflow, SEO, hreflang, links.
import { launch, context, pool, BASE } from './lib.mjs';
import fs from 'fs';
const paths = [...fs.readFileSync(new URL('../site/sitemap.xml', import.meta.url), 'utf8').matchAll(/<loc>https:\/\/melocut\.com\/([^<]*)<\/loc>/g)].map((m) => m[1]);
const b = await launch(), issues = {}, links = new Set(), info = {}; let loads = 0;
const add = (k, v) => (issues[k] ||= []).push(v);
for (const [w, h, mobile] of [[320, 640, true], [390, 844, true], [768, 1024, true], [1366, 800, false]]) {
  const ctx = await context(b, { viewport: { width: w, height: h }, isMobile: mobile, hasTouch: mobile });
  await pool(paths, 6, async (u) => {
    const p = await ctx.newPage(), errs = []; p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => m.type() === 'error' && !/ERR_FAILED|Failed to load/.test(m.text()) && errs.push(m.text()));
    let r; for (let i = 0; i < 3 && !r; i++) r = await p.goto(BASE + u, { timeout: 45000 }).catch(() => null);
    if (!r) { add('no response', `${w} ${u}`); return p.close(); }
    await p.waitForTimeout(250); loads++;
    const d = await p.evaluate(() => { const vis = (e) => { const r = e.getBoundingClientRect(); return r.width && r.height && getComputedStyle(e).visibility !== 'hidden' ? r : null; };
      const name = (e) => (e.getAttribute('aria-label') || e.textContent || e.title || e.querySelector('img')?.alt || '').trim();
      return { over: document.documentElement.scrollWidth - innerWidth, h1: document.querySelectorAll('h1').length, title: document.title, desc: document.querySelector('meta[name=description]')?.content || '',
        canon: document.querySelector('link[rel=canonical]')?.href, lang: document.documentElement.lang, alts: [...document.querySelectorAll('link[rel=alternate][hreflang]')].map((l) => [l.hreflang, l.href]),
        links: [...document.querySelectorAll('a[href^="/"]')].map((a) => a.getAttribute('href').split(/[#?]/)[0]), broken: [...document.images].filter((i) => i.complete && !i.naturalWidth).map((i) => i.src),
        noname: [...document.querySelectorAll('button,a[href]')].filter((e) => vis(e) && !name(e)).map((e) => e.outerHTML.slice(0, 80)),
        small: [...document.querySelectorAll('button,select,.btn,.chip,input:not([type=range]):not(.sr):not([type=checkbox])')].filter((e) => { const r = vis(e); return r && r.height < 30 && !e.closest('.sr'); }).map((e) => `${e.className || e.tagName} ${Math.round(e.getBoundingClientRect().height)}px`),
        ld: [...document.querySelectorAll('script[type="application/ld+json"]')].filter((s) => { try { JSON.parse(s.textContent); return false; } catch { return true; } }).length }; });
    if (r.status() !== 200) add('status', `${u} ${r.status()}`); if (d.over > 1) add('sideways scroll', `${w}px /${u} +${d.over}`);
    if (d.h1 !== 1) add('h1 count', u); if (d.canon !== 'https://melocut.com/' + u) add('canonical', u); if (d.ld) add('bad JSON-LD', u);
    if (d.broken.length) add('broken image', `${u} ${d.broken}`); if (errs.length) add('JS error', `${w}px /${u} ${errs[0].slice(0, 140)}`);
    if (d.noname.length) add('unnamed control', `/${u} ${d.noname[0]}`); if (mobile && w === 390 && d.small.length) add('small tap target', `/${u} ${[...new Set(d.small)].slice(0, 3).join(', ')}`);
    d.links.forEach((l) => links.add(l)); info['https://melocut.com/' + u] = d; await p.close();
  });
  await ctx.close();
}
const dup = (k) => { const m = {}; for (const [u, d] of Object.entries(info)) (m[d[k]] ||= []).push(u); return Object.values(m).filter((x) => x.length > 1); };
dup('title').forEach((x) => add('duplicate title', x.join(' '))); dup('desc').forEach((x) => add('duplicate description', x.join(' ')));
for (const [u, d] of Object.entries(info)) { if (d.title.length > 65) add('long title', `${d.title.length} ${u}`); if (d.desc.length < 70 || d.desc.length > 165) add('description length', `${d.desc.length} ${u}`);
  for (const [l, v] of d.alts) if (!info[v]?.alts.some((a) => a[1] === u)) add('hreflang not returned', `${u} -> ${l}`); }
await pool(links, 10, async (l) => { const s = await fetch(BASE + l.slice(1), { method: 'HEAD' }).then((r) => r.status, () => 0); if (s >= 400 || !s) add('broken link', `${l} ${s}`); });
console.log(`${paths.length} pages, ${loads} loads, ${links.size} links`); for (const [k, v] of Object.entries(issues)) console.log(`\n${k}: ${v.length}\n  ` + v.slice(0, 6).join('\n  '));
if (!Object.keys(issues).length) console.log('no issues'); await b.close();
