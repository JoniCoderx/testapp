"""Makes the synthetic test files used by the QA scripts (no copyrighted audio)."""
import numpy as np, subprocess, os
os.chdir(os.path.dirname(os.path.abspath(__file__))); os.makedirs('media', exist_ok=True)
sr = 44100
def save(name, x, extra=()):
    x = np.asarray(x, dtype='<f4'); ch = 1 if x.ndim == 1 else x.shape[1]
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(sr), '-ac', str(ch), '-i', '-', *extra, f'media/{name}'], input=x.tobytes(), check=True)
t = np.arange(16 * sr) / sr; half = t < 8
centre = 0.18 * np.where(half, np.sin(2*np.pi*440*t), np.sin(2*np.pi*880*t))   # first half A4, second half A5
bass = 0.08 * np.sin(2*np.pi*100*t); side = 0.08 * np.sin(2*np.pi*1500*t)      # side = opposite in L and R
song = np.stack([centre + bass + side, centre + bass - side], 1)
save('song.wav', song); save('song.mp3', song, ['-b:a', '192k']); save('song.flac', song); save('song.m4a', song, ['-c:a', 'aac'])
save('song.ogg', song, ['-c:a', 'libvorbis']); save('song.opus', song, ['-c:a', 'libopus']); save('song.wma', song); save('song.aiff', song)
save('quiet.wav', song * 0.05); save('mono.wav', centre[:5*sr]); save('short.wav', centre[:int(0.2*sr)]); save('silent.wav', np.zeros(3*sr))
gaps = centre[:9*sr].copy(); gaps[3*sr:6*sr] = 0; save('gaps.wav', gaps)          # 3 s of silence in the middle
n = np.random.default_rng(1).normal(0, 0.03, 8*sr); f0 = 140 + 25*np.sin(2*np.pi*0.7*t[:8*sr]); ph = 2*np.pi*np.cumsum(f0)/sr
v = sum(np.sin(k*ph)/k for k in range(1, 12)) * (np.sin(2*np.pi*4*t[:8*sr]) > 0.1); save('voice.wav', 0.25*v + n)
for ext, vc in (('mp4', 'libx264'), ('mov', 'libx264'), ('mkv', 'libx264'), ('avi', 'mpeg4'), ('webm', 'libvpx')):
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'lavfi', '-i', 'color=c=blue:s=160x120:d=6', '-i', 'media/song.wav', '-t', '6', '-c:v', vc, '-pix_fmt', 'yuv420p', *(['-c:a', 'libvorbis'] if ext == 'webm' else []), f'media/clip.{ext}'], check=True)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'lavfi', '-i', 'color=c=blue:s=160x120:d=3', '-an', 'media/noaudio.mp4'], check=True)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', 'media/song.mp3', '-c', 'copy', '-id3v2_version', '3', '-metadata', 'title=שיר Ñandú', '-metadata', 'artist=Old', '-metadata', 'album=Keep', 'media/tagged.mp3'], check=True)
open('media/fake.mp3', 'wb').write(b'this is not audio' * 500); open('media/empty.mp3', 'wb').close()
save("weird #1 & 100% 'שיר'.mp3", song[:4*sr])
ck = np.random.default_rng(2).normal(0, 1e-4, 240 * sr)                          # 4 minutes with a click at 75.300 s and 200.000 s
for at in (75.3, 200.0): ck[int(at*sr):int(at*sr)+40] = 0.8
save('clicks.wav', ck); save('clicks.mp3', ck, ['-b:a', '192k']); save('clicks.m4a', ck, ['-c:a', 'aac'])
from PIL import Image; Image.new('RGB', (900, 900), (200, 50, 90)).save('media/cover.png')
print('media ready:', len(os.listdir('media')), 'files')
