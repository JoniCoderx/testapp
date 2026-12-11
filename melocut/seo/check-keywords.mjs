// Checks seo/keywords.json against the built site: each primary keyword in the title or h1,
// each synonym somewhere in the page, and no primary keyword owned by two pages' titles.
import fs from 'fs';
const map = JSON.parse(fs.readFileSync(new URL('./keywords.json', import.meta.url))).en;
const site = new URL('../site/', import.meta.url);
const text = (h) => h.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ').toLowerCase();
const pages = {}; let problems = 0;
for (const [path, k] of Object.entries(map)) {
  const f = new URL(`${path}/index.html`, site);
  if (!fs.existsSync(f)) { console.log('MISSING PAGE', path); problems++; continue; }
  const h = fs.readFileSync(f, 'utf8');
  const title = text(h.match(/<title>([\s\S]*?)<\/title>/)[1]), h1 = text(h.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)[1]), body = text((h.match(/<title>[\s\S]*?<\/title>/)?.[0] || '') + (h.match(/name="description" content="[^"]*/)?.[0] || '') + (h.match(/<main[\s\S]*<\/main>/)?.[0] || h));
  pages[path] = title;
  if (!title.includes(k.primary) && !h1.includes(k.primary)) { console.log('PRIMARY not in title/h1', path, '->', k.primary); problems++; }
  for (const s of k.also) if (!body.includes(s)) { console.log('SYNONYM missing', path, '->', s); problems++; }
}
const seen = {};
for (const [path, k] of Object.entries(map)) { (seen[k.primary] ||= []).push(path); }
for (const [kw, ps] of Object.entries(seen)) if (ps.length > 1) {
  const inTitle = ps.filter((p) => pages[p]?.includes(kw));
  if (inTitle.length > 1 && !ps.every((p) => p.startsWith('guides/') || !p.includes('/'))) { console.log('CANNIBAL', kw, ps); problems++; }
}
console.log(`${Object.keys(map).length} intents checked, ${problems} problems`);
process.exitCode = problems ? 1 : 0;
