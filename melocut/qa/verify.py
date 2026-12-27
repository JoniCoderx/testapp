"""Measures the files tools.mjs exported: is the effect really there, at the right pitch, length, level and format?"""
import json, subprocess, zipfile, io, os, sys, numpy as np
os.chdir(os.path.dirname(os.path.abspath(__file__))); R = json.load(open('out/results.json')); SR = 44100; bad = 0
def pcm(f): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-map', '0:a:0', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-'], capture_output=True).stdout, '<f4').reshape(-1, 2)
def info(f): return json.loads(subprocess.run(['ffprobe', '-v', 'error', '-show_streams', '-show_format', '-of', 'json', f], capture_output=True).stdout)
def lvl(x, f, w=6):  # amplitude near frequency f
    n = len(x); s = np.abs(np.fft.rfft(x * np.hanning(n))) / (n / 4); k = int(f * n / SR); return s[max(0, k - w):k + w + 1].max()
def top(x, lo=300, hi=6000): n = len(x); s = np.abs(np.fft.rfft(x * np.hanning(n))); q = np.fft.rfftfreq(n, 1 / SR); m = (q > lo) & (q < hi); return q[m][s[m].argmax()]
def seg(x, a, b): return x[int(a * SR):int(b * SR)].mean(1)
def rms(x): return 20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-9)
def lufs(f): e = subprocess.run(['ffmpeg', '-hide_banner', '-i', f, '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr; return float(e.rsplit('I:', 1)[1].split()[0])
def ck(id, name, got, ok):
    global bad
    if not ok: bad += 1
    print(('ok   ' if ok else 'WRONG'), id.ljust(11), name.ljust(34), got)
near = lambda a, b, tol: abs(a - b) <= tol
src = pcm('media/song.wav')
def F(id): return 'out/' + R[id]['out']
def run(id, fn):
    if id not in R or 'error' in R[id]: print('SKIP ', id, R.get(id, {}).get('error', 'not run')); return
    try: fn(F(id), pcm(F(id)) if not F(id).endswith('.zip') else None)
    except Exception as e: ck(id, 'crashed', repr(e)[:120], False)
def dur(id, s, tol=0.12): run(id, lambda f, x: ck(id, f'length {s}s', f'{len(x)/SR:.2f}s', near(len(x) / SR, s, tol)))
def tones(id, a, b, s=16): run(id, lambda f, x: ck(id, f'pitch {a} then {b} Hz', f'{top(seg(x,s*.2,s*.4)):.0f} / {top(seg(x,s*.6,s*.8)):.0f}', near(top(seg(x, s*.2, s*.4)), a, a*.012) and near(top(seg(x, s*.6, s*.8)), b, b*.012)))
def codec(id, c, br=None): run(id, lambda f, x: (lambda s: ck(id, f'codec {c} {br or ""}', f"{s['codec_name']} {int(s.get('bit_rate', 0))//1000}k", s['codec_name'] == c and (not br or near(int(s['bit_rate']) / 1000, br, br*.06))))(info(f)['streams'][0]))
for i in ['conv_plain','conv_wav','conv_flac','conv_ogg','conv_m4a','conv_128','conv_64','in_flac','in_m4a','in_ogg','in_opus','in_wma','in_aiff','vol50','bass','treble','fades','mono','karaoke','eightd','loud','normalize','pt_bass']: dur(i, 16, 0.35)
for i in ['in_mp4','in_mov','in_mkv','in_avi','in_webm']: dur(i, 6, 0.15); run(i, lambda f, x, i=i: ck(i, 'sound is the video\'s 440 Hz', f'{top(seg(x,1,5)):.0f}', near(top(seg(x,1,5)),440,5)))
for i in ['conv_plain','conv_wav','conv_flac','conv_ogg','conv_m4a','conv_64','in_opus','in_wma','bass','loud','normalize','fades','mono']: tones(i, 440, 880)
codec('conv_plain','mp3',320); codec('conv_128','mp3',128); codec('conv_64','mp3',64); codec('conv_wav','pcm_s16le'); codec('conv_flac','flac'); codec('conv_ogg','vorbis'); codec('conv_m4a','aac'); codec('ringtone','aac')
run('conv_plain', lambda f, x: ck('conv_plain', 'level unchanged', f'{rms(x)-rms(src):+.2f} dB', near(rms(x), rms(src), .3)))
run('conv_flac', lambda f, x: ck('conv_flac', 'identical to the source (16-bit)', f'{np.abs(x[:len(src)]-src[:len(x)]).max():.6f}', np.abs(x[:len(src)] - src[:len(x)]).max() < 1e-4))
dur('cut_keep', 4); run('cut_keep', lambda f, x: ck('cut_keep', 'tone changes at 2.0s', f'{top(seg(x,.3,1.8)):.0f} / {top(seg(x,2.2,3.7)):.0f}', near(top(seg(x,.3,1.8)),440,5) and near(top(seg(x,2.2,3.7)),880,9)))
dur('es_cut', 4); dur('cut_remove', 10); run('cut_remove', lambda f, x: ck('cut_remove', '440 to 2s, then 880', f'{top(seg(x,.3,1.8)):.0f} / {top(seg(x,2.3,9)):.0f}', near(top(seg(x,.3,1.8)),440,5) and near(top(seg(x,2.3,9)),880,9)))
dur('ringtone', 16, .2); tones('reverse', 880, 440); dur('reverse', 16, .2)
dur('faster', 8, .2); tones('faster', 440, 880, 8); dur('slower', 32, .4); tones('slower', 440, 880, 32); dur('pitch12', 16, .2); tones('pitch12', 880, 1760)
dur('nightcore', 16/1.2, .25); tones('nightcore', 440*2**.25, 880*2**.25, 16/1.2); dur('slowed', 16/.85, 1); tones('slowed', 440*2**(-1/6), 880*2**(-1/6), 16/.85)
run('vol50', lambda f, x: ck('vol50', 'half volume = -6 dB', f'{rms(x)-rms(src):+.2f} dB', near(rms(x)-rms(src), -6.02, .4)))
for i in ['loud','normalize']: run(i, lambda f, x, i=i: ck(i, 'loudness near -14 LUFS', f'{lufs(f)} (source {lufs("media/quiet.wav")})', near(lufs(f), -14, 2.5)))
run('bass', lambda f, x: ck('bass', '100 Hz raised vs 440 Hz', f"{20*np.log10(lvl(seg(x,1,7),100)/lvl(seg(x,1,7),440)/(lvl(seg(src,1,7),100)/lvl(seg(src,1,7),440))):+.1f} dB", 4 < 20*np.log10(lvl(seg(x,1,7),100)/lvl(seg(x,1,7),440)/(lvl(seg(src,1,7),100)/lvl(seg(src,1,7),440))) < 13))
run('fades', lambda f, x: ck('fades', 'quiet edges, full middle', f'{rms(seg(x,0,.3)):.0f} / {rms(seg(x,4,12)):.0f} / {rms(seg(x,15.7,16)):.0f} dB', rms(seg(x,0,.3)) < rms(seg(x,4,12))-15 and rms(seg(x,15.7,16)) < rms(seg(x,4,12))-15))
run('karaoke', lambda f, x: ck('karaoke', 'centre gone, sides kept', f'440: {lvl(x[SR:7*SR,0],440):.4f}  1500: {lvl(x[SR:7*SR,0],1500):.4f}', lvl(x[SR:7*SR,0],440) < .01*lvl(src[SR:7*SR,0],440)+.002 and lvl(x[SR:7*SR,0],1500) > .05))
run('mono', lambda f, x: ck('mono', 'one channel', info(f)['streams'][0]['channels'], info(f)['streams'][0]['channels'] == 1))
def pan(f, x): n = SR // 2; b = [rms(x[k:k+n, 0]) - rms(x[k:k+n, 1]) for k in range(0, len(x) - n, n)]; ck('eightd', 'moves left to right', f'{min(b):+.1f} .. {max(b):+.1f} dB', min(b) < -5 and max(b) > 5)
run('eightd', pan); run('reverb', lambda f, x: ck('reverb', 'tail after the end', f'{len(x)/SR:.2f}s', 16.05 < len(x)/SR < 17))
run('silence', lambda f, x: ck('silence', '3 s gap shortened', f'{len(x)/SR:.2f}s of 9', 5.9 < len(x)/SR < 7.2))
hf = lambda x: rms(np.diff(x.mean(1), 3)); v = pcm('media/voice.wav')
run('denoise', lambda f, x: ck('denoise', 'hiss lower relative to voice', f'{(hf(x)-rms(x.mean(1)))-(hf(v)-rms(v.mean(1))):+.1f} dB', (hf(x)-rms(x.mean(1)))-(hf(v)-rms(v.mean(1))) < -3))
for i in ['v_chipmunk','v_robot','v_alien','v_phone']: dur(i, 8, .3); run(i, lambda f, x, i=i: ck(i, 'audible, not clipping', f'{rms(x):.0f} dB, peak {np.abs(x).max():.2f}', rms(x) > -32 and np.abs(x).max() <= 1.02))
def z(id, n, total): 
    if id not in R or 'error' in R[id]: return print('SKIP ', id)
    Z = zipfile.ZipFile(F(id)); ds = []
    for m in Z.namelist(): open('out/_z', 'wb').write(Z.read(m)); ds.append(len(pcm('out/_z')) / SR)
    os.remove('out/_z'); ck(id, f'{n} files, {total}s in total', f'{len(ds)} files, {sum(ds):.1f}s {Z.namelist()[0]}', len(ds) == n and near(sum(ds), total, .5) and Z.testzip() is None)
z('split', 4, 16); z('batch', 3, 37); z('de_split', 2, 16); dur('join', 21, .25); dur('weird', 4)
def vid(f, x): s = info(f)['streams']; v = [a for a in s if a['codec_type'] == 'video'][0]; ck('video', 'H.264 720x1280 with sound', f"{v['codec_name']} {v['width']}x{v['height']} {v['pix_fmt']} {len(x)/SR:.1f}s", v['codec_name'] == 'h264' and (v['width'], v['height']) == (720, 1280) and near(len(x)/SR, 16, .3))
run('video', vid)
def tg(f, x): i = info(f); g = i['format'].get('tags', {}); ck('tags', 'artist new, rest kept, cover in', str({k: g.get(k) for k in ('title','artist','album')}) + f" {len(i['streams'])} streams", g.get('artist') == 'New' and g.get('title') == 'שיר Ñandú' and g.get('album') == 'Keep' and len(i['streams']) == 2)
run('tags', tg)
for i in R: 
    if 'error' not in R[i] and not F(i).endswith('.zip') and np.abs(pcm(F(i))).max() > 1.12: ck(i, 'clipping', f'{np.abs(pcm(F(i))).max():.2f}', False)
print(f'\n{bad} wrong'); sys.exit(bool(bad))
