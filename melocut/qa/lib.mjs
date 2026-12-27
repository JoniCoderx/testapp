import { createRequire } from 'module';
import { fileURLToPath } from 'url';
const { chromium, devices } = createRequire('/opt/node22/lib/node_modules/')('playwright');
export { devices };
export const BASE = process.env.BASE || 'https://melocut.com/';
export const M = fileURLToPath(new URL('./media/', import.meta.url)), OUT = fileURLToPath(new URL('./out/', import.meta.url));
export const launch = (o = {}) => chromium.launch({ proxy: process.env.HTTPS_PROXY && { server: process.env.HTTPS_PROXY, bypass: '127.0.0.1,localhost' }, ...o });
export async function context(b, o = {}, ls = {}) {
  const ctx = await b.newContext({ acceptDownloads: true, ...o });
  await ctx.addInitScript((s) => { try { for (const [k, v] of Object.entries(s)) localStorage.setItem(k, v); } catch {} }, { 'umami.disabled': '1', 'whatsnew-2026-11': '1', 'lang-offer-closed': '1', ...ls });
  await ctx.route(/googlesyndication|doubleclick|cloudflareinsights|umami/, (r) => r.abort()); // never create ad or analytics traffic
  return ctx;
}
export async function pool(items, n, fn) { const q = [...items]; await Promise.all(Array.from({ length: n }, async () => { while (q.length) await fn(q.shift()); })); }
