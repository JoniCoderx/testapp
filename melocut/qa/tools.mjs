// Exports a real file from every tool into out/, then verify.py measures the audio itself.
import { launch, context, pool, BASE, M, OUT } from './lib.mjs';
import fs from 'fs';
fs.mkdirSync(OUT, { recursive: true });
const fx = (o) => async (p) => { await p.evaluate((o) => { document.querySelectorAll('details').forEach((d) => d.querySelector('[data-fx]') && (d.open = true)); for (const [k, v] of Object.entries(o)) { const e = document.querySelector(`[data-fx=${k}]`); if (e.type === 'checkbox') { if (e.checked !== v) e.click(); } else { e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); } } }, o); };
const opt = (o, v) => (p) => p.selectOption(`[data-o=${o}]`, v);
const sel = (a, b) => async (p) => { await p.fill('[data-start]', a); await p.press('[data-start]', 'Tab'); await p.fill('[data-end]', b); await p.press('[data-end]', 'Tab'); };
const seq = (...f) => async (p) => { for (const x of f) await x(p); };
const T = { // id: [page, file(s), setup]
  conv_plain: ['audio-converter', 'song.wav'], conv_wav: ['mp3-to-wav', 'song.mp3'], conv_flac: ['wav-to-flac', 'song.wav'], conv_ogg: ['mp3-to-ogg', 'song.mp3'], conv_m4a: ['mp3-to-m4a', 'song.mp3'], conv_128: ['audio-converter', 'song.wav', opt('quality', '128')], conv_64: ['compress-mp3', 'song.wav'], conv_mono: ['audio-converter', 'mono.wav'],
  in_flac: ['flac-to-mp3', 'song.flac'], in_m4a: ['m4a-to-mp3', 'song.m4a'], in_ogg: ['ogg-to-mp3', 'song.ogg'], in_opus: ['opus-to-mp3', 'song.opus'], in_wma: ['wma-to-mp3', 'song.wma'], in_aiff: ['aiff-to-mp3', 'song.aiff'], in_mp4: ['mp4-to-mp3', 'clip.mp4'], in_mov: ['mov-to-mp3', 'clip.mov'], in_mkv: ['mkv-to-mp3', 'clip.mkv'], in_avi: ['avi-to-mp3', 'clip.avi'], in_webm: ['webm-to-mp3', 'clip.webm'],
  cut_keep: ['audio-cutter', 'song.wav', sel('0:06.0', '0:10.0')], cut_remove: ['audio-cutter', 'song.wav', seq(sel('0:02.0', '0:08.0'), (p) => p.click('[data-mode=remove]'))], ringtone: ['ringtone-maker', 'song.mp3'], split: ['audio-splitter', 'song.mp3', opt('parts', 'n4')],
  reverse: ['reverse-audio', 'song.wav'], faster: ['audio-converter', 'song.wav', fx({ speed: 2 })], slower: ['audio-converter', 'song.wav', fx({ speed: 0.5 })], pitch12: ['audio-converter', 'song.wav', fx({ pitch: 12 })], nightcore: ['nightcore-maker', 'song.wav'], slowed: ['slowed-reverb', 'song.wav'],
  vol50: ['audio-converter', 'song.wav', fx({ volume: 50 })], loud: ['volume-booster', 'quiet.wav'], normalize: ['normalize-audio', 'quiet.wav'], bass: ['audio-converter', 'song.wav', fx({ bass: 12 })], treble: ['audio-converter', 'song.wav', fx({ treble: -10 })], fades: ['audio-converter', 'song.wav', fx({ fadeIn: 3, fadeOut: 3 })],
  karaoke: ['vocal-remover', 'song.wav'], mono: ['stereo-to-mono', 'song.wav'], eightd: ['8d-audio', 'song.wav'], reverb: ['add-reverb', 'song.wav'], silence: ['remove-silence', 'gaps.wav'], denoise: ['noise-remover', 'voice.wav'], v_chipmunk: ['voice-changer', 'voice.wav'], v_robot: ['voice-changer', 'voice.wav', (p) => p.click('[data-preset=robot]')], v_alien: ['voice-changer', 'voice.wav', (p) => p.click('[data-preset=alien]')], v_phone: ['voice-changer', 'voice.wav', (p) => p.click('[data-preset=telephone]')],
  video: ['audio-to-video', 'song.mp3', (p) => p.fill('[data-v=title]', 'QA <b>"טסט"</b> & co')], tags: ['mp3-tag-editor', 'tagged.mp3', async (p) => { await p.waitForFunction(() => document.querySelector('[data-t=artist]').value === 'Old'); await p.fill('[data-t=artist]', 'New'); await p.setInputFiles('[data-t=cover]', M + 'cover.png'); }],
  weird: ['audio-converter', "weird #1 & 100% 'שיר'.mp3"], join: ['audio-joiner', ['song.wav', 'mono.wav'], (p) => p.evaluate(() => { const e = document.querySelector('[data-xf]'); e.value = 0; e.dispatchEvent(new Event('input', { bubbles: true })); })], batch: ['audio-converter', ['song.flac', 'song.ogg', 'mono.wav']],
  es_cut: ['es/cortar-audio', 'song.wav', sel('0:06.0', '0:10.0')], pt_bass: ['pt-br/aumentar-grave', 'song.wav'], de_split: ['de/audio-aufteilen', 'song.mp3'], fr_tags: ['fr/editeur-tags-mp3', 'tagged.mp3'],
};
const only = process.argv.slice(2), b = await launch(), ctx = await context(b, { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }); const res = {}; let bad = 0;
await pool(Object.keys(T).filter((k) => !only.length || only.includes(k)), 4, async (id) => {
  const [pg, file, setup] = T[id], p = await ctx.newPage(), errs = []; p.on('pageerror', (e) => errs.push(e.message)); const t0 = Date.now();
  try {
    await p.goto(BASE + pg + '/'); await p.waitForSelector('[data-file]', { state: 'attached' });
    await p.setInputFiles('[data-file]', [file].flat().map((f) => M + f));
    const many = Array.isArray(file);
    if (id === 'batch') { await p.click('[data-bgo]'); await p.waitForSelector('[data-bzip]:not([hidden])', { timeout: 200000 }); }
    else { if (!many) await p.waitForFunction(() => document.querySelector('[data-end]')?.value && document.querySelector('[data-end]').value !== '0:00.0', null, { timeout: 60000 }); else await p.waitForTimeout(2500);
      await setup?.(p); await p.waitForTimeout(150); await p.click('[data-go]'); await p.waitForSelector('[data-go].ok, .note.err', { timeout: 200000 }); const e = await p.$('.note.err'); if (e) throw new Error('site error: ' + await e.textContent()); }
    const [d] = await Promise.all([p.waitForEvent('download', { timeout: 20000 }), p.click(id === 'batch' ? '[data-bzip]' : '[data-go]')]); const name = d.suggestedFilename(), out = `${id}.${name.split('.').pop()}`; await d.saveAs(OUT + out);
    res[id] = { out, name, stage: (await p.textContent('[data-stage]').catch(() => '')).trim(), errs }; if (errs.length) throw new Error('JS: ' + errs[0]);
  } catch (e) { bad++; res[id] = { ...res[id], error: e.message.slice(0, 220) }; console.log('FAIL', id, pg, e.message.slice(0, 220)); }
  res[id].s = +((Date.now() - t0) / 1000).toFixed(1); await p.close();
});
fs.writeFileSync(OUT + 'results.json', JSON.stringify(res, null, 1)); console.log(`${Object.keys(res).length} exports, ${bad} failed`); await b.close();
