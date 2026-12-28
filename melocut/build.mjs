// Generates the static HTML pages in ./site from the page definitions below.
//   node build.mjs                     (uses https://melocut.com)
//   SITE_URL=https://example.com node build.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import crypto from 'node:crypto';
import es from './i18n/es.mjs';
import ptBR from './i18n/pt-br.mjs';
import de from './i18n/de.mjs';
import fr from './i18n/fr.mjs';
import recorder from './i18n/recorder.mjs';
import enConv2, { extraFaq as enConv2Faq } from './en-conv2.mjs';
import extraEs, { toolPaths as extraEsTP } from './i18n/extra-es.mjs';
import extraPt, { toolPaths as extraPtTP } from './i18n/extra-pt-br.mjs';
import extraDe, { toolPaths as extraDeTP } from './i18n/extra-de.mjs';
import extraFr, { toolPaths as extraFrTP } from './i18n/extra-fr.mjs';
import extra2Es from './i18n/extra2-es.mjs';
import extra2Pt from './i18n/extra2-pt-br.mjs';
import extra2De from './i18n/extra2-de.mjs';
import extra2Fr from './i18n/extra2-fr.mjs';
import tagEditor from './i18n/tag-editor.mjs';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), 'site');
const SITE_URL = (process.env.SITE_URL || 'https://melocut.com').replace(/\/$/, '');
const EMAIL = process.env.CONTACT_EMAIL || 'hello@melocut.com';
const NAME = 'MeloCut';
// Content hash for asset URLs, so a new version is never served from an old cache.
const ver = (f) => crypto.createHash('sha1').update(fs.readFileSync(path.join(ROOT, f))).digest('hex').slice(0, 8);
const asset = (f) => `/${f}?v=${ver(f)}`;
// The stylesheet is small (about 5 KB compressed), so it goes inside each page: no render-blocking request.
const INLINE_CSS = fs.readFileSync(path.join(ROOT, 'assets', 'style.css'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/\s*\n\s*/g, '\n')
  .replace('/assets/fonts/inter-latin.woff2', asset('assets/fonts/inter-latin.woff2'));
const UPDATED = new Date().toISOString().slice(0, 10);
const LEGAL_UPDATED = 'October 26, 2026'; // change by hand when the privacy policy or terms change

const ICONS = {
  video: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="5" width="14" height="14" rx="2"/><path d="m16 10 6-3v10l-6-3"/></svg>',
  bell: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 8a6 6 0 1 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.9 1.9 0 0 0 3.4 0"/></svg>',
  cut: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M20 4 8.1 15.9M14.5 14.5 20 20M8.1 8.1 12 12"/></svg>',
  swap: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 3l4 4-4 4"/><path d="M3 7h18"/><path d="M7 21l-4-4 4-4"/><path d="M21 17H3"/></svg>',
  lock: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>',
  bolt: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M13 2 3 14h9l-1 8 10-12h-9z"/></svg>',
  phone: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="2" width="12" height="20" rx="2"/><path d="M11 18h2"/></svg>',
  free: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 12v9H4v-9M2 7h20v5H2zM12 22V7M12 7H7.5a2.5 2.5 0 1 1 0-5C11 2 12 7 12 7zM12 7h4.5a2.5 2.5 0 1 0 0-5C13 2 12 7 12 7z"/></svg>',
  merge: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/></svg>',
  slow: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
  orbit: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 14v-2a9 9 0 0 1 18 0v2"/><path d="M21 15a2 2 0 0 1-2 2h-1v-5h3zM3 15a2 2 0 0 0 2 2h1v-5H3z"/></svg>',
  bass: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="2" width="16" height="20" rx="2"/><circle cx="12" cy="14" r="4"/><path d="M12 6h.01"/></svg>',
  volume: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5 6 9H2v6h4l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14"/></svg>',
  sparkle: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/></svg>',
  film: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="3"/><path d="M10 9.5v5l4.5-2.5z" fill="currentColor"/><path d="M3 8h18M3 16h18" opacity=".45"/></svg>',
  voice: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="7" y="2" width="6" height="11" rx="3"/><path d="M3 10a7 7 0 0 0 14 0M10 17v5"/><path d="M19.5 7.5a5 5 0 0 1 0 5M22 5a9 9 0 0 1 0 10"/></svg>',
  split: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12h4M17 12h4M12 3v18"/><path d="M5 8v8M19 8v8M8.5 6v12M15.5 6v12"/></svg>',
  tag: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8z"/><circle cx="7.5" cy="7.5" r="1.5"/></svg>',
  rec: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 10a7 7 0 0 0 14 0M12 17v5M8 22h8"/></svg>',
  mic: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 10a7 7 0 0 0 14 0M12 17v5M3 3l18 18"/></svg>',
  reverse: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></svg>',
  gauge: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 14l4-4"/><path d="M3.3 19a10 10 0 1 1 17.4 0"/></svg>',
  note: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>',
  fade: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 20 9 6h6l7 14"/></svg>',
  silence: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12h3l2-6 3 12 2-6h2"/><path d="M19 9l3 6M22 9l-3 6"/></svg>',
  book: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5z"/><path d="M4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5"/></svg>',
};

// ---------- tools and conversions ----------
const TOOLS = [
  { slug: 'video-to-mp3', nav: 'Video to MP3', icon: 'video', title: 'Video to MP3', blurb: 'Get the sound out of an MP4, MOV or WebM video.' },
  { slug: 'ringtone-maker', nav: 'Ringtone Maker', icon: 'bell', title: 'Ringtone Maker', blurb: 'Turn part of a song into an iPhone or Android ringtone.' },
  { slug: 'audio-cutter', nav: 'Audio Cutter', icon: 'cut', title: 'Audio Cutter', blurb: 'Trim a song or cut a piece out of the middle.' },
  { slug: 'audio-converter', nav: 'Audio Converter', icon: 'swap', title: 'Audio Converter', blurb: 'Switch between MP3, WAV, M4A, OGG and FLAC.' },
  { slug: 'audio-joiner', nav: 'Audio Joiner', icon: 'merge', title: 'Audio Joiner', blurb: 'Put several songs or clips together into one file.' },
  { slug: 'noise-remover', icon: 'sparkle', title: 'AI Noise Remover', ai: true, blurb: 'Clean up background noise in voice recordings.' },
  { slug: 'slowed-reverb', icon: 'slow', title: 'Slowed + Reverb', blurb: 'Make a slowed version of a song with reverb.' },
  { slug: 'vocal-remover', icon: 'mic', title: 'Vocal Remover', blurb: 'Take the singer out for a karaoke track.' },
  { slug: 'audio-to-video', icon: 'film', isNew: true, title: 'Song to Video', blurb: 'Turn a song into an MP4 for TikTok and Reels.' },
  { slug: 'voice-changer', icon: 'voice', isNew: true, title: 'Voice Changer', blurb: 'Chipmunk, deep, robot, monster and more voices.' },
  { slug: 'voice-recorder', icon: 'rec', isNew: true, title: 'Voice Recorder', blurb: 'Record your voice and save it as MP3.' },
  { slug: 'audio-splitter', icon: 'split', isNew: true, title: 'Audio Splitter', blurb: 'Split a song or recording into equal parts.' },
  { slug: 'mp3-tag-editor', icon: 'tag', isNew: true, title: 'MP3 Tag Editor', blurb: 'Change the title, artist, album and cover art.' },
  { slug: '8d-audio', icon: 'orbit', title: '8D Audio', blurb: 'Sound that moves from ear to ear. Use headphones.' },
  { slug: 'bass-booster', icon: 'bass', title: 'Bass Booster', blurb: 'Add more low end to any song.' },
  { slug: 'volume-booster', icon: 'volume', title: 'Volume Booster', blurb: 'Make quiet recordings louder.' },
  { slug: 'reverse-audio', icon: 'reverse', title: 'Reverse Audio', blurb: 'Play any sound backwards.' },
  { slug: 'speed-up-audio', icon: 'gauge', title: 'Speed Up Audio', blurb: 'Make a song or voice note faster, same pitch.' },
  { slug: 'slow-down-audio', icon: 'slow', title: 'Slow Down Audio', blurb: 'Play anything slower without a deep voice.' },
  { slug: 'pitch-changer', icon: 'note', title: 'Pitch Changer', blurb: 'Change the key of a song, same speed.' },
  { slug: 'nightcore-maker', icon: 'sparkle', title: 'Nightcore Maker', blurb: 'Faster and higher, the classic nightcore sound.' },
  { slug: 'remove-silence', icon: 'silence', title: 'Remove Silence', blurb: 'Cut the long pauses out of a recording.' },
  { slug: 'fade-in-fade-out', icon: 'fade', title: 'Fade In and Fade Out', blurb: 'Add a smooth start and ending to any song.' },
];
// Format landing pages: same converter, output format picked in advance.
const CONVERSIONS = [
  { slug: 'mp4-to-mp3', label: 'MP4 to MP3' },
  { slug: 'wav-to-mp3', label: 'WAV to MP3' },
  { slug: 'm4a-to-mp3', label: 'M4A to MP3' },
  { slug: 'whatsapp-audio-to-mp3', label: 'WhatsApp audio to MP3' },
  { slug: 'mp3-to-wav', label: 'MP3 to WAV' },
  { slug: 'flac-to-mp3', label: 'FLAC to MP3' },
  { slug: 'mov-to-mp3', label: 'MOV to MP3' },
  { slug: 'ogg-to-mp3', label: 'OGG to MP3' },
  { slug: 'aac-to-mp3', label: 'AAC to MP3' },
  { slug: 'mp3-to-m4r', label: 'MP3 to M4R (iPhone ringtone)' },
  { slug: 'mp3-to-m4a', label: 'MP3 to M4A' },
  { slug: 'webm-to-mp3', label: 'WebM to MP3' },
  { slug: 'opus-to-mp3', label: 'OPUS to MP3' },
  { slug: 'audio-to-video', label: 'MP3 to MP4 (video)' },
  { slug: 'mp4-to-wav', label: 'MP4 to WAV' },
  { slug: 'm4a-to-wav', label: 'M4A to WAV' },
  { slug: 'flac-to-wav', label: 'FLAC to WAV' },
  { slug: 'wma-to-mp3', label: 'WMA to MP3' },
  { slug: 'aiff-to-mp3', label: 'AIFF to MP3' },
  { slug: 'mkv-to-mp3', label: 'MKV to MP3' },
  { slug: 'avi-to-mp3', label: 'AVI to MP3' },
  { slug: '3gp-to-mp3', label: '3GP to MP3' },
  { slug: 'mp3-to-ogg', label: 'MP3 to OGG' },
  { slug: 'wav-to-flac', label: 'WAV to FLAC' },
  { slug: 'compress-mp3', label: 'Compress MP3' },
];
const MAIN_NAV = ['video-to-mp3', 'ringtone-maker', 'audio-cutter', 'audio-converter'];
// Short how-to video shown on the ringtone guides (made in-house, also posted on TikTok).
const RINGTONE_VIDEO = {
  src: '/media/set-ringtone.mp4', poster: '/media/set-ringtone.jpg', width: 720, height: 1280, duration: 'PT40S', uploaded: '2026-10-27',
  name: 'How to set a custom ringtone on iPhone and Android',
  description: 'Set your new ringtone in a few taps: the iOS 26 Files app method (Share, Use as Ringtone), GarageBand for older iPhones, and Android and Samsung settings.',
  caption: 'Watch: setting the ringtone on iPhone (iOS 26) and Android, in 40 seconds.',
};
// Guides, in the order they're listed on /guides/ and in "More guides".
const GUIDES = [
  { slug: 'make-ringtone', icon: 'bell', title: 'Make a song your ringtone', blurb: 'Any song, any phone, in about two minutes.' },
  { slug: 'ringtone-not-showing-iphone', icon: 'bell', title: 'Ringtone not showing on iPhone? 7 fixes', blurb: 'The usual causes and how to fix each one.' },
  { slug: 'custom-alarm-sound', icon: 'bell', title: 'Set a song as your alarm', blurb: 'Wake up to your own song on iPhone or Android.' },
  { slug: 'custom-text-tone', icon: 'bell', title: 'Custom text tone or notification sound', blurb: 'A short sound of your own for messages.' },
  { slug: 'voice-ringtone', icon: 'voice', title: 'Make your own voice a ringtone', blurb: 'Your kid, your catchphrase, a funny line.' },
  { slug: 'change-ringtone-back', icon: 'bell', title: 'Change your ringtone back to default', blurb: 'Go back to the original tone, and remove old ones.' },
  { slug: 'change-your-voice', icon: 'voice', title: 'Change your voice in a recording', blurb: 'Chipmunk, robot, monster or a deep voice.' },
  { slug: 'iphone-ringtone', icon: 'bell', title: 'Set any song as your iPhone ringtone', blurb: 'No computer needed. The new Files app way and GarageBand.' },
  { slug: 'set-ringtone', icon: 'bell', title: 'Set a custom ringtone', blurb: 'iPhone and Android, with or without a computer.' },
  { slug: 'samsung-ringtone', icon: 'phone', title: 'Custom ringtone on Samsung Galaxy', blurb: 'Set any song as your Samsung ringtone in a few taps.' },
  { slug: 'contact-ringtone', icon: 'phone', title: 'Ringtone for one contact', blurb: 'Know who is calling before you look at the phone.' },
  { slug: 'make-slowed-reverb', icon: 'slow', title: 'Make slowed + reverb songs', blurb: 'The settings that sound right, step by step.' },
  { slug: 'remove-vocals', icon: 'mic', title: 'Remove vocals from a song', blurb: 'Make a karaoke or instrumental track for free.' },
  { slug: 'extract-audio-from-video', icon: 'video', title: 'Get the audio from a video', blurb: 'From your gallery or computer, saved as MP3.' },
  { slug: 'cut-song-iphone', icon: 'cut', title: 'Cut a song on iPhone', blurb: 'Trim any song in Safari, no app needed.' },
  { slug: 'whatsapp-voice-to-mp3', icon: 'voice', title: 'WhatsApp voice message to MP3', blurb: 'Save a voice note and play it anywhere.' },
  { slug: 'voice-memo-to-mp3', icon: 'voice', title: 'iPhone voice memo to MP3', blurb: 'Convert M4A memos so they play everywhere.' },
  { slug: 'remove-background-noise', icon: 'sparkle', title: 'Remove background noise', blurb: 'Clean wind, traffic and hum from a voice.' },
  { slug: 'make-8d-audio', icon: 'orbit', title: 'Make 8D audio', blurb: 'Music that moves around your head.' },
  { slug: 'make-nightcore', icon: 'gauge', title: 'Make nightcore and sped up songs', blurb: 'The fast, high version of any song.' },
  { slug: 'bass-boost-song', icon: 'bass', title: 'Boost the bass in a song', blurb: 'Deeper bass for your car or headphones.' },
  { slug: 'make-audio-louder', icon: 'volume', title: 'Make a song or recording louder', blurb: 'Up to 300%, without distortion.' },
  { slug: 'combine-songs', icon: 'merge', title: 'Combine two songs into one', blurb: 'Join songs and clips with a crossfade.' },
  { slug: 'install-app', icon: 'phone', title: 'Install MeloCut on your phone', blurb: 'Add it to your home screen in a few taps.' },
  { slug: 'find-downloads', icon: 'book', title: 'Where are my downloads?', blurb: 'Find your files on iPhone, Android, Windows and Mac.' },
  { slug: 'best-audio-format', icon: 'swap', title: 'Which audio format should you use?', blurb: 'MP3, M4A, WAV, FLAC and what kbps means.' },
  { slug: 'clean-up-voice-memo', icon: 'sparkle', title: 'Clean up a voice memo', blurb: 'Trim it, remove noise and make it louder.' },
  { slug: 'ringtone-from-video', icon: 'video', title: 'Make a ringtone from a video', blurb: 'Use a sound from your own videos as your ringtone.' },
];
// Each tool page links to its step-by-step guide.
const TOOL_GUIDE = { 'audio-cutter': 'cut-song-iphone', 'video-to-mp3': 'extract-audio-from-video', 'mp4-to-mp3': 'extract-audio-from-video', 'mov-to-mp3': 'extract-audio-from-video',
  'whatsapp-audio-to-mp3': 'whatsapp-voice-to-mp3', 'ogg-to-mp3': 'whatsapp-voice-to-mp3', 'opus-to-mp3': 'whatsapp-voice-to-mp3', 'webm-to-mp3': 'extract-audio-from-video', 'mp3-to-m4r': 'iphone-ringtone', 'm4a-to-mp3': 'voice-memo-to-mp3', 'noise-remover': 'remove-background-noise',
  '8d-audio': 'make-8d-audio', 'nightcore-maker': 'make-nightcore', 'speed-up-audio': 'make-nightcore', 'bass-booster': 'bass-boost-song', 'volume-booster': 'make-audio-louder',
  'audio-joiner': 'combine-songs', 'slowed-reverb': 'make-slowed-reverb', 'vocal-remover': 'remove-vocals', 'ringtone-maker': 'make-ringtone', 'voice-changer': 'change-your-voice' };
const GUIDE_GROUPS = [
  ['Ringtones and sounds', ['make-ringtone', 'iphone-ringtone', 'ringtone-not-showing-iphone', 'set-ringtone', 'samsung-ringtone', 'contact-ringtone', 'custom-alarm-sound', 'custom-text-tone', 'voice-ringtone', 'ringtone-from-video', 'change-ringtone-back']],
  ['Convert and save audio', ['extract-audio-from-video', 'cut-song-iphone', 'whatsapp-voice-to-mp3', 'voice-memo-to-mp3', 'combine-songs', 'best-audio-format']],
  ['Effects', ['make-slowed-reverb', 'make-nightcore', 'make-8d-audio', 'bass-boost-song', 'remove-vocals']],
  ['Voice and recordings', ['change-your-voice', 'remove-background-noise', 'make-audio-louder', 'clean-up-voice-memo']],
  ['Using MeloCut', ['install-app', 'find-downloads']],
];
const guideCard = (g) => `<a class="card" href="/guides/${g.slug}/"><div class="ico">${ICONS[g.icon]}</div><b>${g.title}</b><p>${g.blurb}</p></a>`;
const CONVERSION_LINKS = `<div class="chips-links">${CONVERSIONS.map((c) => `<a class="chip" href="/${c.slug}/">${c.label}</a>`).join('')}</div>`;
// ---------- languages ----------
// English is the source. Each other language supplies its site text (ui), tool names and pages.
const EN = {
  code: 'en', hreflang: 'en', ogLocale: 'en_US', prefix: '', name: 'English', short: 'EN',
  home: 'Home', tools: 'Tools', allTools: 'All tools', popular: 'Popular', installApp: 'Install app', menu: 'Menu',
  howItWorks: 'How it works', faq: 'Questions and answers', moreTools: 'More free tools',
  noscript: 'Please turn on JavaScript to use this tool.', language: 'Language', homeAria: `${NAME} home`,
  footerTagline: 'Free audio tools that run in your browser',
  next: { 'audio-to-video': 'Make it a video', 'ringtone-maker': 'Make it a ringtone', 'audio-cutter': 'Cut it' },
  support: 'Support MeloCut',
  fTools: 'Tools', fHelp: 'Help and info', fGuides: 'Guides', fInstall: 'Install the app',
  fAbout: 'About and contact', fPrivacy: 'Privacy', fTerms: 'Terms', inEnglish: 'in English',
  ogAlt: (h1) => `${h1} on ${NAME}`, tag: 'Free · Private · No upload',
  install: "You can add MeloCut to your phone's home screen and open it like an app. Use a tool once while you're online and it keeps working offline after that.",
  installHow: 'How to install',
  whyTitle: `Why use ${NAME}`,
  why: [
    ['lock', 'Private by design', 'Everything happens in your browser. Nothing gets uploaded, so nobody else ever sees your files.'],
    ['bolt', 'No waiting', "There's no upload and no download queue. A song usually takes a few seconds. Long videos take a bit longer."],
    ['phone', 'Phone or computer', 'Works in Safari, Chrome, Edge and Firefox. You can also install it on your home screen.'],
    ['sparkle', 'Free, no watermark', 'No account and nothing added to your audio. Use it as often as you like.'],
  ],
};
const LANGS = { en: { ui: EN, tools: {}, pages: [] }, es: es(NAME), 'pt-br': ptBR(NAME), de: de(NAME), fr: fr(NAME) };
// The voice recorder page in every language (see i18n/recorder.mjs).
for (const [lang, page] of Object.entries(recorder(NAME))) { LANGS[lang].pages.push(page); LANGS[lang].tools['voice-recorder'] = { ...LANGS[lang].tools['voice-recorder'], path: page.path }; }
// A guides index in every language, so /es/guias/ etc. list that language's guides.
const GUIDE_INDEX = {
  es: ['es/guias', 'Guías paso a paso', 'Guías: tonos de llamada, WhatsApp y más', 'Guías cortas y paso a paso para tonos de llamada en iPhone y Samsung, audios de WhatsApp a MP3 y canciones slowed + reverb. Gratis.', 'Guías cortas, paso a paso, para lo que más nos preguntan.'],
  'pt-br': ['pt-br/guias', 'Guias passo a passo', 'Guias: toques, áudios do WhatsApp e mais', 'Guias curtos e passo a passo para toques no iPhone e Samsung, áudios do WhatsApp para MP3 e músicas slowed + reverb. Grátis.', 'Guias curtos, passo a passo, para o que mais perguntam.'],
  de: ['de/anleitung', 'Anleitungen', 'Anleitungen: Klingeltöne, WhatsApp-Audio und mehr', 'Kurze Schritt-für-Schritt-Anleitungen für Klingeltöne auf iPhone und Samsung, WhatsApp-Audio zu MP3 und Slowed + Reverb. Kostenlos.', 'Kurze Anleitungen, Schritt für Schritt, für die häufigsten Fragen.'],
  fr: ['fr/guide', 'Guides pas à pas', 'Guides : sonneries, audios WhatsApp et plus', 'Des guides courts et pas à pas pour les sonneries sur iPhone et Samsung, les audios WhatsApp en MP3 et le slowed + reverb. Gratuit.', 'Des guides courts, pas à pas, pour les questions les plus fréquentes.'],
};
const GUIDE_INTRO = {
  'es': `Cada guía funciona con las herramientas gratis de ${NAME}, en iPhone, Android y computadora. Los pasos usan los nombres reales de los menús y todo se hace en tu navegador: tus archivos nunca se suben a ningún servidor. Elige una guía, sigue los pasos y en pocos minutos tendrás tu tono, tu audio en MP3 o tu canción slowed + reverb lista. Si algo no sale como esperabas, cada guía tiene preguntas frecuentes al final.`,
  'pt-br': `Cada guia funciona com as ferramentas grátis do ${NAME}, no iPhone, Android e computador. Os passos usam os nomes reais dos menus e tudo acontece no seu navegador: seus arquivos nunca são enviados para nenhum servidor. Escolha um guia, siga os passos e em poucos minutos você terá seu toque, seu áudio em MP3 ou sua música slowed + reverb pronta. Se algo não sair como esperado, cada guia tem perguntas frequentes no final.`,
  'de': `Jede Anleitung funktioniert mit den kostenlosen Tools von ${NAME}, auf iPhone, Android und am Computer. Die Schritte nutzen die echten Menünamen, und alles passiert in deinem Browser: Deine Dateien werden nie auf einen Server hochgeladen. Wähle eine Anleitung, folge den Schritten, und in wenigen Minuten ist dein Klingelton, dein MP3 oder dein Slowed-+-Reverb-Song fertig. Falls etwas nicht klappt, findest du am Ende jeder Anleitung häufige Fragen.`,
  'fr': `Chaque guide fonctionne avec les outils gratuits de ${NAME}, sur iPhone, Android et ordinateur. Les étapes utilisent les vrais noms des menus et tout se passe dans ton navigateur : tes fichiers ne sont jamais envoyés sur un serveur. Choisis un guide, suis les étapes, et en quelques minutes ta sonnerie, ton MP3 ou ton morceau slowed + reverb est prêt. Si quelque chose ne marche pas, chaque guide a des questions fréquentes à la fin.`,
};
for (const [lang, [gp, h1, title, description, lead]] of Object.entries(GUIDE_INDEX)) {
  LANGS[lang].pages.push({
    key: 'guides', path: gp, crumb: null, plain: true, title: `${title} | ${NAME}`, description, h1, lead,
    body: () => `<div class="section prose" style="margin-top:0"><p>${GUIDE_INTRO[lang]}</p></div>
    <div class="section"><div class="cards">${ALL.filter((q) => q.lang === lang && q.crumb === 'Guides').map(localGuideCard).join('')}</div></div>
    <div class="section"><h2>${LANGS[lang].ui.popularConv}</h2>${localConvChips(lang)}</div>`,
  });
}
// The MP3 tag editor in every language.
for (const [lang, page] of Object.entries(tagEditor(NAME))) { LANGS[lang].pages.push(page); LANGS[lang].tools['mp3-tag-editor'] = { ...LANGS[lang].tools['mp3-tag-editor'], path: page.path }; }
// The newer pages (splitter, compress, WAV conversions, effects) in every language.
for (const [lang, pages, tp] of [['es', extraEs, extraEsTP], ['pt-br', extraPt, extraPtTP], ['de', extraDe, extraDeTP], ['fr', extraFr, extraFrTP], ['es', extra2Es, {}], ['pt-br', extra2Pt, {}], ['de', extra2De, {}], ['fr', extra2Fr, {}]]) {
  LANGS[lang].pages.push(...pages(NAME));
  for (const [slug, path] of Object.entries(tp)) LANGS[lang].tools[slug] = { ...LANGS[lang].tools[slug], path };
}
const L10N = Object.keys(LANGS).filter((l) => l !== 'en');
const installHTML = (ui) => `
  <div class="section"><div class="callout"><p>${ui.install}</p>
    <a class="btn sm" href="/guides/install-app/">${ui.installHow}</a></div></div>`;
const whyHTML = (ui) => `
  <div class="section why">
    <h2>${ui.whyTitle}</h2>
    <div class="cards">
      ${ui.why.map(([icon, b, t]) => `<div class="card"><div class="ico">${ICONS[icon]}</div><b>${b}</b><p>${t}</p></div>`).join('\n      ')}
    </div>
  </div>`;
const INSTALL_CALLOUT = installHTML(EN);
const WHY = whyHTML(EN);
// A tool in a given language: localized name, and the localized page if there is one (else the English page).
function toolIn(t, lang) {
  const x = LANGS[lang].tools[t.slug] || {};
  return { ...t, title: x.title || t.title, blurb: x.blurb || t.blurb, href: `/${x.path || t.slug}/`, english: lang !== 'en' && !x.path };
}
// Home page tool list: the four most used tools first, then everything else.
const POPULAR = ['video-to-mp3', 'ringtone-maker', 'audio-cutter', 'audio-converter'];
// The short name of a tool page, for the "continue" row: its card title when it is one of the tools.
const shortName = (p) => { const t = TOOLS.find((x) => toolIn(x, p.lang).href === `/${p.path}/`); return t ? toolIn(t, p.lang).title : plainH1(p).split(/[:–]/)[0].trim(); };
const toolGrid = (lang) => {
  const ui = LANGS[lang].ui, card = (t) => toolCardIn(t, lang);
  const RECENT = { en: 'Continue where you left off', es: 'Continúa donde lo dejaste', 'pt-br': 'Continue de onde parou', de: 'Mach weiter, wo du warst', fr: 'Reprends où tu en étais' };
  return `<div class="recent" data-recent hidden><b>${RECENT[lang] || RECENT.en}</b><span></span></div><script>try{var P=${JSON.stringify(lang === 'en' ? '' : '/' + lang + '/')},r=JSON.parse(localStorage.getItem('recent-tools')||'[]').filter(function(x){return x&&x.h&&x.h.indexOf('/')===0&&x.h.indexOf('//')<0&&(P?x.h.indexOf(P)===0:!/^\\/(es|pt-br|de|fr)\\//.test(x.h))}).slice(0,4),b=document.currentScript.previousElementSibling;if(r.length){b.querySelector('span').innerHTML=r.map(function(x){var a=document.createElement('a');a.className='chip';a.href=x.h;a.textContent=x.n;return a.outerHTML}).join('');b.hidden=false}}catch(e){}</script>
  <div class="section first"><h2>${ui.popular}</h2><div class="cards">${TOOLS.filter((t) => POPULAR.includes(t.slug)).map(card).join('')}</div></div>
  <div class="section" id="tools"><h2>${ui.allTools}</h2><div class="cards">${TOOLS.filter((t) => !POPULAR.includes(t.slug)).map(card).join('')}${navCards(lang)}</div></div>${lang === 'en' ? '' : localConversions(lang).length ? `\n  <div class="section" id="conversions"><h2>${ui.popularConv}</h2>${localConvChips(lang)}</div>` : ''}`;
};
// Two link cards that close the "All tools" grid: every conversion, and the guides.
const NAV_TEXT = {
  en: ['All conversions', (n) => `${n} conversions, from MP4 to MP3 to FLAC to WAV.`, 'Step-by-step guides', 'Ringtones, voice notes, video to MP3 and more.', '/guides/'],
  es: ['Todas las conversiones', (n) => `${n} conversiones: MP4, WAV, M4A, OGG, FLAC y más.`, 'Guías paso a paso', 'Tonos de llamada, notas de voz, video a MP3 y más.', '/es/guias/'],
  'pt-br': ['Todas as conversões', (n) => `${n} conversões: MP4, WAV, M4A, OGG, FLAC e mais.`, 'Guias passo a passo', 'Toques, mensagens de voz, vídeo para MP3 e mais.', '/pt-br/guias/'],
  de: ['Alle Umwandlungen', (n) => `${n} Umwandlungen: MP4, WAV, M4A, OGG, FLAC und mehr.`, 'Anleitungen', 'Klingeltöne, Sprachnachrichten, Video zu MP3 und mehr.', '/de/anleitung/'],
  fr: ['Toutes les conversions', (n) => `${n} conversions : MP4, WAV, M4A, OGG, FLAC et plus.`, 'Guides pas à pas', 'Sonneries, messages vocaux, vidéo en MP3 et plus.', '/fr/guide/'],
};
const navCards = (lang) => {
  const [ct, cd, gt, gd, gh] = NAV_TEXT[lang] || NAV_TEXT.en;
  const n = lang === 'en' ? CONVERSIONS.length : localConversions(lang).length;
  const cards = [`<a class="card" href="#conversions"><div class="ico">${ICONS.swap}</div><b>${ct}</b><p>${cd(n)}</p></a>`, `<a class="card" href="${gh}"><div class="ico">${ICONS.book}</div><b>${gt}</b><p>${gd}</p></a>`];
  const gap = (4 - (TOOLS.filter((t) => !POPULAR.includes(t.slug)).length % 4)) % 4;
  return cards.slice(0, gap).join('');
};
const toolCardIn = (t, lang) => {
  const x = toolIn(t, lang);
  return `<a class="card" href="${x.href}"${x.english ? ' hreflang="en"' : ''}><div class="ico">${ICONS[t.icon]}</div><b>${x.title}${t.ai ? '<span class="ai">AI</span>' : ''}${t.isNew ? `<span class="ai new">${LANGS[lang].ui.newTag || 'New'}</span>` : ''}${x.english ? `<span class="en-tag" title="${LANGS[lang].ui.inEnglish}">EN</span>` : ''}</b><p>${x.blurb}</p></a>`;
};

// ---------- pages ----------
const PAGES = [
  {
    path: '',
    title: `Free Audio Cutter, Ringtone Maker & MP3 Converter | ${NAME}`,
    description: 'Cut songs, make ringtones for iPhone and Android, add effects and convert video to MP3. Free, and your files never leave your device.',
    h1: 'Cut songs, make ringtones and add effects, <em>right in your browser</em>',
    lead: 'Free audio tools that work on your phone or computer. Your files are never uploaded. Pick a tool to start.',
    badges: [`${TOOLS.length} free tools`, 'AI noise removal', 'No upload', 'No sign-up'],
    body: `
  ${toolGrid('en')}
  <div class="section" id="conversions"><h2>Popular conversions</h2>${CONVERSION_LINKS}</div>
  <div class="section"><h2>Popular guides</h2><div class="cards">${GUIDES.filter((g) => ['make-ringtone', 'iphone-ringtone', 'extract-audio-from-video', 'make-slowed-reverb'].includes(g.slug)).map(guideCard).join('')}</div></div>
  <div class="ad" data-slot="top"></div>
  <div class="section prose">
    <h2>Effects in every tool</h2>
    <p>Each tool has an <strong>Effects &amp; filters</strong> panel. You can set fade in and fade out, volume, speed, pitch, bass, treble and reverb, or switch on 8D audio, AI noise removal, the vocal remover and more. Presets like <em>Slowed + Reverb</em>, <em>Nightcore</em> and <em>Bass Boosted</em> set everything with one tap.</p>
    <p>A second waveform shows what your effects do while you move the sliders, and <strong>Play with effects</strong> plays the result before you save it.</p>
  </div>
  ${WHY}
  ${INSTALL_CALLOUT}
  <div class="section prose">
    <h2>How it works</h2>
    <p>Most converter sites make you upload your file, wait, and download it again. ${NAME} runs FFmpeg, the audio engine used by a lot of desktop software, directly in your browser. Your songs, voice notes and videos stay on your device the whole time. There are no pop-ups and no fake download buttons. The site is free because it shows a few ads, and they're always labelled.</p>
  </div>`,
    faq: [
      ['Is MeloCut free?', 'Yes. Every tool is free, paid for by a few labelled ads. There is no sign-up, and no watermark is added to your audio.'],
      ['Are my files uploaded anywhere?', 'No. All processing happens in your browser on your own device.'],
      ['Does it work on iPhone and Android?', 'Yes. It works in Safari, Chrome, Firefox and Edge on phones, tablets and computers.'],
      ['Which file types can I open?', 'MP3, MP4, MOV, M4A, WAV, OGG, OPUS, FLAC, WebM, AAC, WMA, AIFF, AVI, MKV, AMR, 3GP and most other audio and video formats.'],
      ['Can I install MeloCut as an app?', 'Yes. Add it to your home screen from Safari or Chrome. It opens full screen, and tools you have used before keep working offline. The install guide shows the steps.'],
      ['Does MeloCut use AI?', 'The noise remover uses RNNoise, a small neural network that separates speech from background noise. It runs on your device. The other effects are standard audio processing.'],
    ],
  },
  {
    path: 'video-to-mp3', tool: 'video-to-mp3', crumb: 'Tools',
    title: `Video to MP3 Converter Online: Free, No Upload | ${NAME}`,
    description: 'Convert MP4, MOV, WebM and other videos to MP3 in your browser. Up to 320 kbps, no upload, no sign-up. Works on iPhone and Android.',
    h1: 'Video to <em>MP3</em> converter',
    lead: 'Take the sound from any video and save it as MP3, M4A or WAV. It runs on your device, so even big videos are quick.',
    badges: ['Up to 320 kbps', 'MP4, MOV, MKV, AVI', 'No upload'],
    steps: [
      ['Choose your video', 'Tap the box above and pick a video, or drag one in.'],
      ['Trim it if you want', 'Keep all of the audio, or drag on the waveform to keep only part of it.'],
      ['Convert and download', 'Pick MP3 and a quality, press Convert, then Download.'],
    ],
    content: `
    <h2>Get the audio from a video</h2>
    <p>Filmed a concert, a lecture or something funny and only need the sound? Open the video here and save the audio as an MP3 you can play in your car, in a music app or anywhere else.</p>
    <h3>Which videos work?</h3>
    <p>MP4, MOV (the format iPhones record in), WebM, MKV, AVI and 3GP. If your browser can open the file, it will almost always work. The most common ones have their own page: <a href="/mp4-to-mp3/">MP4 to MP3</a>, <a href="/mov-to-mp3/">MOV to MP3</a>, <a href="/webm-to-mp3/">WebM to MP3</a>, <a href="/mkv-to-mp3/">MKV to MP3</a>, <a href="/avi-to-mp3/">AVI to MP3</a> and <a href="/3gp-to-mp3/">3GP to MP3</a>.</p>
    <h3>Which quality should I pick?</h3>
    <p>Use <strong>320 kbps</strong> for music. <strong>128 kbps</strong> is plenty for speech and makes much smaller files. Pick <strong>WAV</strong> if you want to edit the audio afterwards.</p>`,
    faq: [
      ['How do I convert MP4 to MP3?', 'Open the MP4 above, choose MP3 and a quality, press Convert and then Download. It takes a few seconds.'],
      ['Can I convert iPhone videos?', 'Yes. Pick the video from Photos or Files and it converts like any other.'],
      ['Is there a size limit?', 'File limits depend on your device and browser. Computers handle much bigger files than phones, and MeloCut does not accept files over 1 GB. For long videos, use a computer or trim the video first.'],
      ['Can I convert YouTube videos?', 'MeloCut works with files on your device. It does not download from YouTube or other sites.'],
    ],
  },
  {
    path: 'ringtone-maker', tool: 'ringtone', crumb: 'Tools',
    title: `Ringtone Maker: Free Ringtones for iPhone & Android | ${NAME}`,
    description: 'Make a ringtone from any song. Pick the best part, add a fade and save it as M4R for iPhone or MP3 for Android. Free, no app needed.',
    h1: '<em>Ringtone maker</em> for iPhone and Android',
    lead: 'Pick your favorite part of a song and save it as a ringtone for iPhone (M4R) or Android (MP3).',
    badges: ['iPhone M4R', 'Android MP3', 'Fade in and out'],
    steps: [
      ['Choose a song', 'Open any song or video from your device.'],
      ['Pick the part you like', 'Drag on the waveform to select up to 40 seconds. Press Play to check it.'],
      ['Download the ringtone', 'Choose M4R for iPhone or MP3 for Android, then Make ringtone and Download.'],
    ],
    content: `
    <h2>Setting the ringtone on your phone</h2>
    <h3>iPhone</h3>
    <p>On iOS 26 and newer: keep it under 30 seconds, download it, open it in the <strong>Files</strong> app and tap <em>Share → Use as Ringtone</em>. On older versions with a computer: download the <strong>M4R</strong> file, connect your iPhone and drag the file onto it in Finder (Mac) or iTunes (Windows). It then shows up in <em>Settings → Sounds &amp; Haptics → Ringtone</em>. Without a computer, open the file in <strong>GarageBand</strong> on your iPhone and use <em>Share → Ringtone</em>.</p>
    <h3>Android</h3>
    <p>Download the <strong>MP3</strong>, go to <em>Settings → Sound → Phone ringtone</em> and pick it. On some phones you tap "+" or "Add ringtone" first.</p>
    <p>Step-by-step guides: <a href="/guides/make-ringtone/">how to make a song your ringtone</a>, <a href="/guides/iphone-ringtone/">iPhone without a computer</a>, <a href="/guides/samsung-ringtone/">Samsung Galaxy</a>, <a href="/guides/contact-ringtone/">a ringtone for one contact</a> and <a href="/guides/set-ringtone/">every phone</a>.</p>
    <h3>A few tips</h3>
    <p>Start just before the chorus, keep it between 20 and 30 seconds, and leave the fades on so it doesn't start or stop suddenly. To hit the first beat exactly, zoom in on the waveform with <strong>+</strong> or a pinch.</p>`,
    faq: [
      ['How long can a ringtone be?', 'Under 30 seconds if you set it from the iPhone Files app, and up to 40 seconds with GarageBand or a computer. MeloCut selects 29 seconds to start with and stops your selection at 40.'],
      ['What is an M4R file?', 'It is the ringtone format iPhones use. Inside it is a normal M4A (AAC) audio file.'],
      ['Can I make a ringtone from a video?', 'Yes. Open the video and MeloCut uses its sound.'],
      ['Is it free?', 'Yes, completely free, with no watermark and no sign-up.'],
    ],
  },
  {
    path: 'audio-cutter', tool: 'cutter', crumb: 'Tools',
    title: `Audio Cutter: Trim MP3 and Cut Songs Online | ${NAME}`,
    description: 'Trim MP3s and other audio online. Keep a part or cut one out, add fades, and save as MP3, M4A, WAV, OGG or FLAC. Free and private.',
    h1: '<em>Audio cutter</em>: trim MP3 and cut songs',
    lead: 'Trim the start and end of a song, or remove a part from the middle. Add fades and save in the format you need.',
    badges: ['Keep or remove a part', 'Fade in and out', 'MP3, M4A, WAV, OGG, FLAC'],
    steps: [
      ['Open your audio', 'Choose an MP3, WAV, M4A or any audio or video file.'],
      ['Select the part', 'Drag the handles on the waveform, or type the exact start and end times.'],
      ['Keep it or remove it', 'Choose Keep selection or Remove selection, then Cut and save, and Download.'],
    ],
    content: `
    <h2>Cut exactly where you want</h2>
    <p>The waveform shows where the music gets loud or quiet. Drag the handles to the right spot and press Play to listen before you save. For an exact cut, zoom in with <strong>+</strong> or pinch the waveform, or type the times yourself, for example <code>1:23.5</code>.</p>
    <h3>Remove something from the middle</h3>
    <p>Switch to <strong>Remove selection</strong> to take out an intro, a long pause, a mistake or an ad. The two parts on either side get joined automatically.</p>
    <h3>Avoid extra quality loss</h3>
    <p>Choose <strong>WAV</strong> or <strong>FLAC</strong> if you'll edit the file again later: neither adds compression loss. WAV is saved as 16-bit, the same as CD audio, which is plenty for listening and most editing.</p>`,
    faq: [
      ['How do I trim an MP3?', 'Open the MP3, drag the handles to the part you want, choose Keep selection, then press Cut and save, and Download.'],
      ['Can I cut a part out of the middle?', "Yes. Select the part you don't want and choose Remove selection."],
      ['Does cutting lower the quality?', 'Pick 320 kbps MP3 to keep it close to the original, or WAV or FLAC to avoid any extra compression loss. WAV is saved as 16-bit (CD quality).'],
      ['Does it work offline?', 'Yes, once you have used a tool online one time. The audio engine is then saved on your device.'],
    ],
  },
  {
    path: 'audio-converter', tool: 'converter', crumb: 'Tools',
    title: `Audio Converter: MP3, WAV, M4A, OGG, FLAC | ${NAME}`,
    description: 'Convert audio online for free: MP3, WAV, M4A, OGG, FLAC and OPUS. Change speed and volume too. Works with WhatsApp voice notes. No upload.',
    h1: '<em>Audio converter</em> for MP3, WAV, M4A, OGG and FLAC',
    lead: 'Convert between MP3, WAV, M4A, OGG and FLAC. It also opens WhatsApp and Telegram voice notes (OPUS).',
    badges: ['MP3, WAV, M4A, OGG, FLAC', 'Speed and volume', 'Voice notes'],
    steps: [
      ['Open a file', 'Any audio or video file, including WhatsApp .opus voice notes.'],
      ['Pick the format', 'Choose the output format and quality. Add effects if you like.'],
      ['Convert and download', 'Press Convert, then Download.'],
    ],
    content: `
    <h2>Convert almost any audio file</h2>
    <p>${NAME} opens MP3, WAV, M4A, AAC, OGG, OPUS, FLAC, AIFF, AMR and WMA, and saves to the format your phone, car or app needs. Popular ones have their own page: <a href="/wav-to-mp3/">WAV to MP3</a>, <a href="/flac-to-mp3/">FLAC to MP3</a>, <a href="/m4a-to-mp3/">M4A to MP3</a>, <a href="/mp3-to-wav/">MP3 to WAV</a>, <a href="/mp3-to-m4a/">MP3 to M4A</a> and <a href="/mp3-to-m4r/">MP3 to M4R</a> for iPhone ringtones, plus <a href="/wma-to-mp3/">WMA to MP3</a>, <a href="/aiff-to-mp3/">AIFF to MP3</a>, <a href="/mp3-to-ogg/">MP3 to OGG</a> and <a href="/wav-to-flac/">WAV to FLAC</a>. Which one to pick? See <a href="/guides/best-audio-format/">which audio format to use</a>.</p>
    <p>Open <strong>Effects &amp; filters</strong> if you also want to add fades, change the speed or pitch, boost the bass or volume, clean up noise or add reverb.</p>
    <h3>Popular conversions</h3>
    ${CONVERSION_LINKS}
    <h3>WhatsApp and Telegram voice notes</h3>
    <p>Voice messages are saved as <code>.opus</code> or <code>.ogg</code> files that a lot of players won't open. Convert them to MP3 and they play anywhere. Need one channel instead of two? Use <a href="/stereo-to-mono/">stereo to mono</a>.</p>`,
    faq: [
      ['Can I convert several files at once?', 'Yes. Choose or drop several files together, pick the format, and press Convert all. You can download each file or all of them as one ZIP.'],
      ['How do I convert WAV to MP3?', 'Open the WAV, choose MP3 and a quality, then press Convert and Download.'],
      ['How do I convert a WhatsApp voice note to MP3?', 'Save the voice note (.opus) to your device, open it here, choose MP3 and press Convert.'],
      ['Which audio format is best?', 'MP3 plays everywhere. M4A sounds a little better at the same size. FLAC and WAV keep full quality but are bigger.'],
      ['Can I make a slowed + reverb version?', 'Yes. Tap the Slowed + Reverb preset in Effects, or use the Slowed + Reverb tool.'],
    ],
  },
  // ---------- format landing pages ----------
  {
    path: 'mp4-to-mp3', tool: 'video-to-mp3', format: 'mp3', crumb: 'Converters',
    title: `MP4 to MP3 Converter Online: Free, No Upload | ${NAME}`,
    description: 'Convert MP4 to MP3 online in a few seconds. Up to 320 kbps, no upload, no sign-up, no watermark. Works on iPhone, Android and PC.',
    h1: '<em>MP4 to MP3</em> converter',
    lead: 'Open an MP4 and save its sound as an MP3. It runs in your browser, so the video never leaves your device.',
    badges: ['Up to 320 kbps', 'No upload', 'Free'],
    steps: [
      ['Open the MP4', 'Tap the box above and choose your video.'],
      ['Pick a quality', '320 kbps for music, 128 kbps for speech.'],
      ['Download the MP3', 'Press Convert, then Download.'],
    ],
    content: `
    <h2>Why convert MP4 to MP3?</h2>
    <p>An MP4 holds both video and sound. If you only want to listen, an MP3 is much smaller and plays on every phone, car stereo and music app.</p>
    <h3>Only need part of it?</h3>
    <p>Drag on the waveform to keep just the section you want, for example one song from a concert video.</p>`,
    faq: [
      ['Will the MP3 sound as good as the video?', 'At 320 kbps the difference is very hard to hear.'],
      ['How big will the MP3 be?', 'About 2.4 MB per minute at 320 kbps, or about 1 MB per minute at 128 kbps.'],
    ],
  },
  {
    path: 'mp3-to-m4r', tool: 'ringtone', format: 'm4r', crumb: 'Converters',
    title: `MP3 to M4R Converter for iPhone Ringtones, Free | ${NAME}`,
    description: 'Convert MP3 to M4R, the iPhone ringtone format. Pick the best part (under 30 seconds for iOS 26), add a fade and download. Free, no app, no upload.',
    h1: '<em>MP3 to M4R</em> converter for iPhone ringtones',
    lead: 'Turn any MP3 into an M4R ringtone for your iPhone. Pick the part you want, then download it.',
    badges: ['iPhone ringtone format', 'Fade in and out', 'No upload'],
    steps: [
      ['Open the MP3', 'Choose a song from your device. M4A, WAV and videos work too.'],
      ['Pick the part', 'The first 29 seconds are selected. Drag on the waveform to choose another part.'],
      ['Download the M4R', 'Press Make ringtone, then Download.'],
    ],
    content: `
    <h2>What is M4R?</h2>
    <p>M4R is the file type iPhones use for ringtones. Inside it's a normal AAC audio file, like M4A, just with a different name so the iPhone knows it's a ringtone. That's why a ringtone has to be short: under 30 seconds to set it from the Files app on iOS 26, or up to 40 seconds with a computer or GarageBand.</p>
    <h2>After converting</h2>
    <p>On iOS 26 or newer, open the M4R in the <strong>Files</strong> app and tap <strong>Share → Use as Ringtone</strong>. On older iPhones, use GarageBand or a computer. The <a href="/guides/iphone-ringtone/">iPhone ringtone guide</a> has every step.</p>`,
    faq: [
      ['How do I convert MP3 to M4R?', 'Open the MP3 here, pick up to 40 seconds (under 30 for the Files app), press Make ringtone and download the M4R.'],
      ['Why is my M4R only 40 seconds?', 'iPhone ringtones are limited to 40 seconds, and the Files app method needs under 30, so the converter keeps your selection within that.'],
      ['Can I just rename an MP3 to .m4r?', 'No. The audio has to be AAC inside an MP4 container. Renaming an MP3 does not convert it, and the iPhone will not accept it.'],
    ],
  },
  {
    path: 'mp3-to-m4a', tool: 'converter', format: 'm4a', crumb: 'Converters',
    title: `MP3 to M4A Converter Online: Free, No Upload | ${NAME}`,
    description: 'Convert MP3 to M4A (AAC) for iPhone, iTunes and Apple apps. Choose the quality, trim it if you like and download. Free, private, no upload.',
    h1: '<em>MP3 to M4A</em> converter',
    lead: "Convert MP3 files to M4A (AAC), Apple's standard audio format.",
    badges: ['AAC audio', '128 to 320 kbps', 'No upload'],
    steps: [
      ['Open the MP3', 'Choose an MP3 from your device.'],
      ['Pick a quality', '256 kbps is a good choice for music.'],
      ['Download the M4A', 'Press Convert, then Download.'],
    ],
    content: `
    <h2>When M4A is useful</h2>
    <p>Some Apple apps and workflows expect M4A: GarageBand and iMovie projects, Apple's own podcast and audiobook tools, and older iPhone ringtone guides that start from an M4A file. For everything else, MP3 plays on more devices.</p>
    <h2>About quality</h2>
    <p>Converting an MP3 to M4A can't add back what the MP3 left out, so use the same or a slightly higher bitrate than the original. If you need an iPhone ringtone, convert straight to <a href="/mp3-to-m4r/">M4R</a> instead.</p>`,
    faq: [
      ['Is M4A better than MP3?', 'At the same bitrate AAC usually sounds a little better, but converting an existing MP3 does not improve it.'],
      ['Will M4A play on Android and Windows?', 'Yes, on most modern phones and computers. Some older car stereos and players only support MP3.'],
    ],
  },
  {
    path: 'webm-to-mp3', tool: 'video-to-mp3', format: 'mp3', crumb: 'Converters',
    title: `WebM to MP3 Converter Online: Free, No Upload | ${NAME}`,
    description: 'Get the audio from a WebM video and save it as MP3. Pick the part you want, choose the quality and download. Free, fast, nothing uploaded.',
    h1: '<em>WebM to MP3</em> converter',
    lead: 'Extract the sound from a WebM video, the format many browsers and screen recorders save in, and keep it as an MP3.',
    badges: ['WebM video or audio', 'Up to 320 kbps', 'No upload'],
    steps: [
      ['Open the WebM', 'Choose a .webm file from your device.'],
      ['Pick a part if you like', 'Drag on the waveform, or keep the whole file.'],
      ['Download the MP3', 'Press Convert, then Download.'],
    ],
    content: `
    <h2>Where WebM files come from</h2>
    <p>WebM is an open video format. Browser screen recorders, video calls saved from the browser and many online tools save as WebM, but lots of phones and music players can't open it. Converting the sound to MP3 makes it playable everywhere.</p>
    <h2>Tips</h2>
    <p>For speech, 128 kbps is plenty. If the recording is quiet or noisy, open the MP3 in the <a href="/noise-remover/">AI Noise Remover</a> afterwards. Only convert recordings you made or are allowed to use.</p>`,
    faq: [
      ['Can I convert WebM audio-only files?', 'Yes. WebM files with only sound work the same way.'],
      ['Is the WebM uploaded?', 'No. The sound is extracted on your own device.'],
    ],
  },
  {
    path: 'opus-to-mp3', tool: 'converter', format: 'mp3', crumb: 'Converters',
    title: `OPUS to MP3 Converter Online: Free, No Upload | ${NAME}`,
    description: 'Convert OPUS files to MP3 so they play on any phone, computer or car. Works with Telegram, WhatsApp and Discord audio. Free, private, no upload.',
    h1: '<em>OPUS to MP3</em> converter',
    lead: 'OPUS is great for voice and streaming but many players can\'t open it. Convert it to MP3 here.',
    badges: ['OPUS and OGG', '128 to 320 kbps', 'No upload'],
    steps: [
      ['Open the OPUS file', 'Choose a .opus or .ogg file from your device.'],
      ['Pick a quality', '128 kbps for speech, 192 kbps or more for music.'],
      ['Download the MP3', 'Press Convert, then Download.'],
    ],
    content: `
    <h2>Where OPUS files come from</h2>
    <p>WhatsApp and Telegram voice messages, Discord recordings and many browser recordings use the OPUS codec, sometimes with a .ogg name. It sounds clear at a small size, but older phones, cars, editing apps and upload forms often reject it.</p>
    <h2>Saving voice messages</h2>
    <p>For a voice note still inside WhatsApp, the <a href="/guides/whatsapp-voice-to-mp3/">WhatsApp voice message guide</a> shows how to get the file out first.</p>`,
    faq: [
      ['Does converting OPUS to MP3 lower the quality?', 'Slightly, since both are compressed. At 128 kbps or more, speech sounds the same.'],
      ['Can I convert several OPUS files into one MP3?', 'Yes. Use the Audio Joiner to put them together.'],
    ],
  },
  {
    path: 'wav-to-mp3', tool: 'converter', format: 'mp3', crumb: 'Converters',
    title: `WAV to MP3 Converter Online: Free, No Upload | ${NAME}`,
    description: 'Convert WAV to MP3 online and make your files up to 10 times smaller. Choose 128 to 320 kbps. Free, private, no upload.',
    h1: '<em>WAV to MP3</em> converter',
    lead: 'Turn large WAV files into MP3s that are easy to share and play anywhere.',
    badges: ['Up to 10× smaller', '128 to 320 kbps', 'No upload'],
    steps: [
      ['Open the WAV', 'Choose a WAV file from your device.'],
      ['Pick a quality', '320 kbps keeps it closest to the original.'],
      ['Download the MP3', 'Press Convert, then Download.'],
    ],
    content: `
    <h2>WAV or MP3?</h2>
    <p>WAV files are uncompressed, so a three-minute song takes around 30 MB. As an MP3 at 320 kbps it's about 7 MB and sounds almost the same. That makes it much easier to email, upload or keep on your phone.</p>
    <p>Keep the WAV as well if you plan to edit the recording later.</p>
    <h3>How big will the MP3 be?</h3>
    <p>A CD-quality WAV uses about 10 MB per minute. The MP3 depends on the quality you pick:</p>
    <ul>
      <li><strong>320 kbps</strong>: about 2.4 MB per minute. Best for music.</li>
      <li><strong>192 kbps</strong>: about 1.4 MB per minute. A good middle ground.</li>
      <li><strong>128 kbps</strong>: about 1 MB per minute. Fine for speech and voice recordings.</li>
    </ul>
    <h3>Where WAV files come from</h3>
    <p>Recorders, music software, sample packs, Windows sound recordings and exports from editing apps are usually WAV. Converting them to MP3 makes them easy to send in a chat, add to a phone or upload to a site with a size limit.</p>
    <h3>Trim it while you convert</h3>
    <p>Only need part of the file? Drag the handles on the waveform to keep just that part, and add a fade in or out. You can also boost a quiet recording with <strong>Auto loudness</strong> before you download.</p>`,
    faq: [
      ['Does converting WAV to MP3 lose quality?', 'A little, because MP3 is compressed. At 320 kbps most people cannot hear it.'],
      ['Can I convert several WAV files at once?', 'Yes. Choose several files at once: they are all converted and you can download them together as one ZIP. To make one long MP3 instead, use the Audio Joiner.'],
      ['Is this WAV to MP3 converter really free?', 'Yes. There is no sign-up and no watermark, and the file is converted in your browser, so it is never uploaded.'],
      ['Which bitrate should I choose?', '320 kbps for music you care about, 192 kbps for everyday listening, and 128 kbps for voice recordings.'],
    ],
  },
  {
    path: 'm4a-to-mp3', tool: 'converter', format: 'mp3', crumb: 'Converters',
    title: `M4A to MP3 Converter Online: Free, No Upload | ${NAME}`,
    description: 'Convert M4A to MP3 online: iPhone voice memos, iTunes audio and more. Free, private and quick. No upload, no sign-up.',
    h1: '<em>M4A to MP3</em> converter',
    lead: 'Convert iPhone voice memos and other M4A files to MP3 so they play on any device.',
    badges: ['Voice memos', 'iTunes audio', 'No upload'],
    steps: [
      ['Open the M4A', 'Choose the file. On iPhone, share a voice memo to Files first.'],
      ['Pick a quality', '128 kbps is fine for voice, 320 kbps for music.'],
      ['Download the MP3', 'Press Convert, then Download.'],
    ],
    content: `
    <h2>About M4A files</h2>
    <p>M4A is the audio format Apple uses for voice memos and iTunes downloads. It sounds good, but some older players, cars and Windows apps don't support it. MP3 works everywhere.</p>
    <h3>Voice memos with background noise?</h3>
    <p>Turn on <strong>AI noise removal</strong> in Effects before you convert, or use the <a href="/noise-remover/">AI Noise Remover</a>.</p>`,
    faq: [
      ['How do I get a voice memo off my iPhone?', 'In Voice Memos, tap the memo, then Share → Save to Files. Then open it here.'],
      ['Can I convert protected iTunes songs?', 'No. Songs with copy protection (DRM) cannot be converted.'],
    ],
  },
  {
    path: 'whatsapp-audio-to-mp3', tool: 'converter', format: 'mp3', crumb: 'Converters',
    title: `WhatsApp Audio to MP3: Convert Voice Notes Free | ${NAME}`,
    description: 'Convert WhatsApp and Telegram voice notes (.opus, .ogg) to MP3 so they play anywhere. Free and private: your messages never get uploaded.',
    h1: '<em>WhatsApp audio</em> to MP3',
    lead: 'Convert WhatsApp and Telegram voice notes (.opus or .ogg) to MP3. Your messages stay on your phone.',
    badges: ['OPUS and OGG', 'Private', 'Free'],
    steps: [
      ['Save the voice note', 'In WhatsApp, long-press the voice note → Share (or Export) → Save to Files.'],
      ['Open it here', 'Tap the box above and choose the .opus file.'],
      ['Download the MP3', 'Press Convert, then Download.'],
    ],
    content: `
    <h2>Why WhatsApp voice notes don't play everywhere</h2>
    <p>WhatsApp saves voice messages as OPUS audio, in a file that ends in <strong>.opus</strong> or <strong>.ogg</strong>. It's a good format for speech, but many music players, video editors, car stereos and older phones can't open it. An MP3 plays everywhere and is easy to email, keep or put in a video.</p>
    <h2>How to save a voice note from WhatsApp</h2>
    <h3>iPhone</h3>
    <ol>
      <li>Open the chat and touch and hold the voice message.</li>
      <li>Tap <strong>Forward</strong>, then the share button in the corner.</li>
      <li>Choose <strong>Save to Files</strong>. Then open this page in Safari and pick the file from Files.</li>
    </ol>
    <h3>Android</h3>
    <ol>
      <li>Touch and hold the voice message, then tap the share button at the top.</li>
      <li>Share it to a file manager or to Drive, or find it in the WhatsApp Voice Notes folder (see the questions below).</li>
      <li>Open this page in Chrome and choose the file.</li>
    </ol>
    <h3>WhatsApp Web or desktop</h3>
    <p>Hover over the voice message, open the small menu arrow and choose <strong>Download</strong>. The file goes to your Downloads folder, ready to drop in the box above.</p>
    <p>Menu names can change a little between WhatsApp versions, but the idea is always the same: save the voice note as a file first, then convert it.</p>
    <h2>Make the voice note sound better</h2>
    <ul>
      <li><strong>Too quiet?</strong> Open Effects and turn on <strong>Auto loudness</strong>.</li>
      <li><strong>Wind or background noise?</strong> Turn on <strong>AI noise removal</strong>.</li>
      <li><strong>Only need one part?</strong> Open it in the <a href="/audio-cutter/">Audio Cutter</a> and keep the bit you want.</li>
      <li><strong>Several voice notes?</strong> Put them in one MP3 with the <a href="/audio-joiner/">Audio Joiner</a>, or choose several files here to convert them all at once.</li>
    </ul>
    <h3>Telegram, Signal and other apps</h3>
    <p>Telegram voice messages are OPUS too, so they convert the same way. Any voice note saved as .opus, .ogg, .m4a or .aac works here. For other OGG files, see <a href="/ogg-to-mp3/">OGG to MP3</a> and <a href="/opus-to-mp3/">OPUS to MP3</a>.</p>
    <h3>Private by design</h3>
    <p>Voice notes are personal, so it matters that ${NAME} never uploads them. The conversion happens on your own phone or computer, and nobody else hears your messages.</p>`,
    faq: [
      ['Where does WhatsApp save voice notes on Android?', 'Usually in Internal storage → Android → media → com.whatsapp → WhatsApp → Media → WhatsApp Voice Notes.'],
      ['Can I make a voice note louder?', 'Yes. Raise Volume or turn on Auto loudness in Effects before converting.'],
    ],
  },
  {
    path: 'voice-recorder', tool: 'converter', format: 'mp3', quality: '128', recPrimary: true, crumb: 'Tools', suffix: '',
    title: `Online Voice Recorder: Record Audio, Save MP3, Free | ${NAME}`,
    description: 'Record your voice online with your microphone and save it as MP3, WAV or M4A. Trim it, add effects, no sign-up. The recording never leaves your device.',
    h1: 'Online <em>voice recorder</em>',
    lead: 'Record your voice with the microphone on your phone or computer, listen back, trim it and save it as an MP3. Nothing is uploaded.',
    badges: ['Record in one tap', 'MP3, WAV, M4A', 'Stays on your device'],
    steps: [
      ['Tap Record with the microphone', 'Allow the microphone when your browser asks. Speak, sing or play, then tap Stop.'],
      ['Listen and trim', 'The recording opens right away. Drag on the waveform to keep only the part you want.'],
      ['Save it', 'Pick MP3 and a quality, press Convert, then Download.'],
    ],
    content: `
    <h2>Record, trim and save in one place</h2>
    <p>Most online recorders upload your voice to a server. ${NAME} records and processes it inside your browser, so it never leaves your phone or computer. When you stop, the recording opens in the editor: listen, cut the silence at the start, and save.</p>
    <h3>Make it sound better</h3>
    <ul>
      <li><strong>Background noise?</strong> Open Effects and turn on <strong>AI noise removal</strong> to take out fans, traffic and hum.</li>
      <li><strong>Too quiet?</strong> Turn on <strong>Auto loudness</strong>.</li>
      <li><strong>Long pauses?</strong> Turn on <strong>Remove silences</strong>.</li>
      <li><strong>Want a funny voice?</strong> Record in the <a href="/voice-changer/">Voice Changer</a> instead.</li>
    </ul>
    <h3>Which format?</h3>
    <p><strong>MP3 at 128 kbps</strong> is plenty for speech and keeps files small, about 1 MB per minute. Choose <strong>WAV</strong> if you will edit the recording in other software.</p>
    <h3>Works on</h3>
    <p>Chrome, Edge, Firefox and Safari on Android, iPhone, Windows and Mac. Recording needs a secure page and your permission to use the microphone; you can turn it off again in your browser's site settings. Recordings stop automatically after 10 minutes.</p>`,
    faq: [
      ['Is this voice recorder free?', 'Yes. No sign-up, no watermark and no limits on how often you record.'],
      ['Is my recording uploaded?', 'No. It is recorded and saved inside your browser and never sent to a server.'],
      ['How long can I record?', 'Up to 10 minutes per recording. Record again for more, then put the parts together with the Audio Joiner.'],
      ['Why does nothing happen when I tap Record?', 'Your browser needs permission to use the microphone. Allow it in the prompt, or in the site settings next to the address bar, and try again. In some in-app browsers (TikTok, Instagram) the microphone is blocked: open the page in Safari or Chrome.'],
      ['Can I record on iPhone?', 'Yes, in Safari. Tap Record with the microphone and allow access when iOS asks.'],
    ],
  },
  {
    path: 'compress-mp3', tool: 'converter', format: 'mp3', quality: '64', crumb: 'Converters', suffix: ' (compressed)',
    title: `Compress MP3: Reduce Audio File Size Online, Free | ${NAME}`,
    description: 'Make MP3 and audio files smaller online: lower the bitrate, switch to mono and trim. Free, private and quick. Your file is never uploaded.',
    h1: '<em>Compress MP3</em> and audio files',
    lead: 'Make an MP3, voice note or recording much smaller so it fits email, chat or upload limits. Pick a lower quality and see the new size.',
    badges: ['64 to 320 kbps', 'Mono option', 'No upload'],
    steps: [
      ['Open the file', 'Any MP3, WAV, M4A or other audio file, or a video.'],
      ['Pick a smaller quality', '64 kbps is selected. Use 96 or 128 kbps for music.'],
      ['Download', 'Press Convert. The new size is shown before you download.'],
    ],
    content: `
    <h2>How much smaller?</h2>
    <p>An MP3's size depends almost only on its bitrate and length:</p>
    <ul>
      <li><strong>320 kbps:</strong> about 2.4 MB per minute.</li>
      <li><strong>128 kbps:</strong> about 1 MB per minute.</li>
      <li><strong>96 kbps:</strong> about 0.7 MB per minute.</li>
      <li><strong>64 kbps:</strong> about 0.5 MB per minute. Fine for speech, podcasts and voice notes.</li>
    </ul>
    <p>So a 320 kbps song gets about five times smaller at 64 kbps.</p>
    <h3>Even smaller</h3>
    <ul>
      <li>Turn on <strong>Mono</strong> in Effects. For speech you won't hear a difference.</li>
      <li>Drag on the waveform to keep only the part you need.</li>
      <li>Turn on <strong>Remove silences</strong> to cut long pauses out of recordings.</li>
    </ul>
    <h3>What about quality?</h3>
    <p>Lower bitrates remove detail you mostly hear in music: 64 kbps sounds fine for voices, use 96 to 128 kbps for songs. Compressing can't make a file sound better, so keep your original if you might need it later.</p>`,
    faq: [
      ['How do I make an MP3 smaller?', 'Open it here, keep 64 or 96 kbps, press Convert and download. Turning on Mono makes it smaller still.'],
      ['Can I compress several files at once?', 'Yes. Choose several files together in the Audio Converter and download them as one ZIP.'],
      ['Is my file uploaded?', 'No. It is compressed inside your browser.'],
    ],
  },
  {
    path: 'mp4-to-wav', tool: 'video-to-mp3', format: 'wav', crumb: 'Converters',
    title: `MP4 to WAV Converter, Free and Online | ${NAME}`,
    description: 'Convert MP4 video to WAV audio online for editing, transcription or music software. 16-bit WAV, no upload, no sign-up. Works on phone and PC.',
    h1: '<em>MP4 to WAV</em> converter',
    lead: 'Take the sound out of an MP4 and save it as an uncompressed WAV, ready for editing software.',
    badges: ['16-bit WAV', 'MP4, MOV, WebM', 'No upload'],
    steps: [
      ['Open the MP4', 'Choose a video from your device.'],
      ['WAV is already selected', 'Drag on the waveform first if you only need part of it.'],
      ['Download the WAV', 'Press Convert, then Download.'],
    ],
    content: `
    <h2>Why WAV?</h2>
    <p>WAV keeps the sound without adding any compression, so it is the format editing programs, DAWs and transcription tools like best. The sound in an MP4 is usually compressed already; WAV keeps it exactly as it is without losing anything more.</p>
    <p>WAV files are big, about 10 MB per minute. If you only want to listen, <a href="/mp4-to-mp3/">MP4 to MP3</a> gives a much smaller file.</p>`,
    faq: [
      ['Does it work with iPhone videos?', 'Yes. MOV and MP4 videos from iPhone both work.'],
      ['Is the video uploaded?', 'No. The sound is extracted inside your browser.'],
    ],
  },
  {
    path: 'm4a-to-wav', tool: 'converter', format: 'wav', crumb: 'Converters',
    title: `M4A to WAV Converter, Free and Online | ${NAME}`,
    description: 'Convert M4A to WAV online: iPhone voice memos and iTunes audio to 16-bit WAV for editing software. Free, private, nothing uploaded.',
    h1: '<em>M4A to WAV</em> converter',
    lead: 'Turn iPhone voice memos and other M4A files into WAV for editing, transcription or music software.',
    badges: ['16-bit WAV', 'Voice memos', 'No upload'],
    steps: [
      ['Open the M4A', 'On iPhone, share the voice memo to Files first, then choose it here.'],
      ['WAV is already selected', 'Trim it or add effects if you like.'],
      ['Download the WAV', 'Press Convert, then Download.'],
    ],
    content: `
    <h2>When you need WAV</h2>
    <p>Some editors, samplers and transcription services only accept WAV. Converting gives you a file they all open. It won't make the recording sound better than the M4A, it just stores it without further compression.</p>
    <p>Noisy voice memo? Turn on <strong>AI noise removal</strong> in Effects before converting.</p>`,
    faq: [
      ['Can I convert protected iTunes songs?', 'No. Songs with copy protection (DRM) cannot be converted.'],
      ['How big will the WAV be?', 'About 10 MB per minute for stereo, half that for mono.'],
    ],
  },
  {
    path: 'flac-to-wav', tool: 'converter', format: 'wav', crumb: 'Converters',
    title: `FLAC to WAV Converter, Free and Lossless | ${NAME}`,
    description: 'Convert FLAC to WAV online without losing quality. Both are lossless, so the sound stays exactly the same. Free, private and nothing is uploaded.',
    h1: '<em>FLAC to WAV</em> converter',
    lead: 'Convert lossless FLAC music to WAV for software, devices and CD burners that do not open FLAC.',
    badges: ['Lossless', '16-bit WAV', 'No upload'],
    steps: [
      ['Open the FLAC', 'Choose a FLAC file from your device.'],
      ['WAV is already selected', 'Leave the effects off for an exact copy.'],
      ['Download the WAV', 'Press Convert, then Download.'],
    ],
    content: `
    <h2>Same sound, different container</h2>
    <p>FLAC and WAV are both lossless, so nothing is thrown away. FLAC is compressed like a ZIP file, WAV is not, so the WAV is about twice as big. ${NAME} saves 16-bit WAV, the same quality as a CD.</p>
    <p>Need it smaller instead? <a href="/flac-to-mp3/">FLAC to MP3</a> at 320 kbps sounds very close and is a fraction of the size.</p>`,
    faq: [
      ['Does FLAC to WAV lose quality?', 'No for normal CD-quality FLAC. High-resolution 24-bit FLAC files are saved as 16-bit WAV.'],
      ['Why is the WAV bigger?', 'WAV is uncompressed, so it uses about 10 MB per minute.'],
    ],
  },
  {
    path: 'mp3-to-wav', tool: 'converter', format: 'wav', crumb: 'Converters',
    title: `MP3 to WAV Converter Online: Free, No Upload | ${NAME}`,
    description: 'Convert MP3 to WAV online for editing, DJ software or CD burning. Free, quick and private. Nothing is uploaded.',
    h1: '<em>MP3 to WAV</em> converter',
    lead: 'Convert MP3s to WAV for editing software, DJ apps or burning CDs.',
    badges: ['16-bit WAV', 'For editing', 'No upload'],
    steps: [
      ['Open the MP3', 'Choose an MP3 from your device.'],
      ['WAV is already selected', 'Add effects first if you want.'],
      ['Download the WAV', 'Press Convert, then Download.'],
    ],
    content: `
    <h2>When you need a WAV</h2>
    <p>Some editing programs, samplers and CD burning apps only take WAV. Converting gives you a file they all accept.</p>
    <p>One thing to know: converting an MP3 to WAV doesn't bring back quality the MP3 already lost. The WAV sounds the same as the MP3, it's just bigger and easier to edit.</p>`,
    faq: [
      ['Will MP3 to WAV improve the quality?', 'No. It keeps the quality the MP3 has, in a format that is easier to edit.'],
      ['Why is the WAV so much bigger?', 'WAV is uncompressed, so it uses about 10 MB per minute.'],
    ],
  },
  {
    path: 'flac-to-mp3', tool: 'converter', format: 'mp3', crumb: 'Converters',
    title: `FLAC to MP3 Converter Online: Free, No Upload | ${NAME}`,
    description: 'Convert FLAC to MP3 online so your music plays on any phone, car or player. Choose up to 320 kbps. Free and private.',
    h1: '<em>FLAC to MP3</em> converter',
    lead: 'Convert lossless FLAC music to MP3 for your phone, car or any player.',
    badges: ['Up to 320 kbps', 'Smaller files', 'No upload'],
    steps: [
      ['Open the FLAC', 'Choose a FLAC file from your device.'],
      ['Pick 320 kbps', 'That keeps it as close to the original as MP3 allows.'],
      ['Download the MP3', 'Press Convert, then Download.'],
    ],
    content: `
    <h2>FLAC or MP3?</h2>
    <p>FLAC keeps every detail of the original recording, but the files are large and not every device plays them. A 320 kbps MP3 is around a third of the size and sounds very close, which is ideal for phones and cars.</p>
    <h3>Why convert FLAC?</h3>
    <p>iPhones don't play FLAC in the Music app, many car stereos and older players skip it, and a large lossless library quickly fills a phone. An MP3 copy plays everywhere and takes much less space.</p>
    <h3>Tips for the best result</h3>
    <ul>
      <li>Choose <strong>320 kbps</strong>. FLAC is high quality to begin with, so keep as much as MP3 allows.</li>
      <li>Leave the effects off if you want an exact copy of the song.</li>
      <li>Need Apple's format instead? Pick <strong>M4A</strong> in the <a href="/audio-converter/">Audio Converter</a>.</li>
    </ul>`,
    faq: [
      ['Will the MP3 sound worse than the FLAC?', 'Technically a little, because MP3 removes detail to save space. At 320 kbps most people cannot tell them apart on phones, earbuds or in the car.'],
      ['Should I delete my FLAC files after converting?', 'Keep them if you have the space. You can always make new MP3s from them, but not the other way round.'],
    ],
  },
  // ---------- effect tools ----------
  {
    path: 'audio-joiner', tool: 'joiner', crumb: 'Tools',
    title: `Audio Joiner: Merge MP3 and Audio Files Online, Free | ${NAME}`,
    description: 'Free audio and MP3 joiner: merge MP3, M4A, WAV and other files into one. Reorder them, listen, add a crossfade and even out the volume. Free and private.',
    h1: '<em>Audio joiner</em>: merge songs into one file',
    lead: 'Put several songs, voice notes or clips together into one file. Listen to each one, change the order and add a crossfade.',
    badges: ['2 or more files', 'Crossfade', 'Even volume'],
    steps: [
      ['Add your files', 'Choose two or more audio or video files. You can add more later.'],
      ['Put them in order', 'Tap ▶ to listen, use the arrows to reorder, and set the crossfade or turn it off.'],
      ['Join, listen, download', 'Press Join files, listen to the result, then Download.'],
    ],
    content: `
    <h2>Mixes, medleys and long recordings</h2>
    <p>Make a party mix, join voice notes into one message, or put the parts of a recording back together. A <strong>crossfade</strong> blends each track into the next one, and <strong>Even out volume</strong> stops quiet files from sounding much softer than loud ones.</p>
    <h3>Different formats are fine</h3>
    <p>You can mix MP3, M4A, WAV, OGG, OPUS and videos in one go. ${NAME} converts them all to the same format first.</p>`,
    faq: [
      ['How many files can I join?', 'Two or more. There is no fixed number: how much you can join depends on your device and browser.'],
      ['Can I join files with no gap?', 'Yes. Turn the crossfade off and they play straight after each other.'],
      ['Can I join videos?', 'Yes. MeloCut takes the sound from each video and joins the audio.'],
    ],
  },
  {
    path: 'mp3-tag-editor', tool: 'tags', format: 'mp3', crumb: 'Tools',
    title: `MP3 Tag Editor Online: Edit Title, Artist, Cover, Free | ${NAME}`,
    description: 'Edit MP3 tags online: change the title, artist, album, year and cover art of a song. Free, no app, and the file never leaves your device.',
    h1: '<em>MP3 tag editor</em>: title, artist and cover',
    lead: 'Fix a song that shows up as "Unknown artist", add the right title, or give it album art. Right in your browser, on your phone or computer.',
    badges: ['Title, artist, album', 'Cover art', 'No re-encoding for MP3'],
    steps: [
      ['Open the song', 'Choose an MP3 from your phone or computer.'],
      ['Type the details', 'Fill in the title, artist, album or year, and pick a cover image if you want one.'],
      ['Save it', 'Press Save tags, then Download.'],
    ],
    content: `
    <h2>What MP3 tags are</h2>
    <p>Tags (also called ID3 tags) are the details stored inside an MP3: the song title, the artist, the album, the year and the cover picture. Music apps, car stereos and phones show these instead of the file name. When they are missing or wrong, you see "Unknown artist", a gray square instead of a cover, or songs sorted in the wrong album.</p>
    <h2>How the editor works</h2>
    <ul>
      <li><strong>Only what you type changes.</strong> Empty fields keep what the file already has, so you can fix just the artist and leave the rest.</li>
      <li><strong>No quality loss for MP3s.</strong> When you open an MP3 and don't cut it or add effects, the sound is copied exactly as it is. Only the tags change.</li>
      <li><strong>Cover art:</strong> pick any image. It's resized to at most 600 pixels and saved as a JPEG inside the MP3, the size most players expect.</li>
      <li><strong>Other formats:</strong> open an M4A, WAV, FLAC or a video and you get an MP3 at 320 kbps with your tags.</li>
    </ul>
    <h3>Tips</h3>
    <ul>
      <li>Use the same album name, spelled the same way, on every song so players group them together.</li>
      <li>A square image looks best as a cover. A wide photo still works, but players may crop it.</li>
      <li>Want to shorten the song too? Drag on the waveform before saving, or use the <a href="/audio-cutter/">Audio Cutter</a> first.</li>
      <li>Making a ringtone? Tags don't matter for that: use the <a href="/ringtone-maker/">Ringtone Maker</a>.</li>
    </ul>
    <h3>Private by design</h3>
    <p>Your music never leaves your device. ${NAME} reads and writes the file inside your browser, so nothing is uploaded and there is no sign-up.</p>`,
    faq: [
      ['How do I change the artist name of an MP3?', 'Open the MP3 here, type the new name in Artist, press Save tags and download the file. The other tags stay as they were.'],
      ['How do I add album art to an MP3?', 'Open the MP3, tap Choose image under Cover image and pick a picture, then press Save tags and download.'],
      ['Does editing tags lower the sound quality?', 'Not for an MP3 that you do not cut or change: the sound is copied as it is. Other formats are converted to a 320 kbps MP3.'],
      ['Why does my phone still show the old title?', 'Some music apps keep their own library. Remove the old copy of the song and add the new file, or restart the app so it reads the tags again.'],
    ],
  },
  {
    path: 'audio-splitter', tool: 'splitter', crumb: 'Tools',
    title: `Audio Splitter: Split MP3 into Parts Online, Free | ${NAME}`,
    description: 'Split an MP3, podcast or long recording into equal parts or a part every few minutes. Download all parts as one ZIP. Free, private, nothing uploaded.',
    h1: '<em>Audio splitter</em>: split MP3 into parts',
    lead: 'Cut a long song, podcast, lecture or audiobook into equal parts, or a new part every few minutes. All parts come in one ZIP.',
    badges: ['2 to 10 parts', 'Or every N minutes', 'One ZIP'],
    steps: [
      ['Open your file', 'A long MP3, recording, podcast or video.'],
      ['Choose how to split', 'Pick a number of equal parts, or a part every 1 to 30 minutes.'],
      ['Split and download', 'Press Split, then Download all (ZIP).'],
    ],
    content: `
    <h2>What people split</h2>
    <ul>
      <li><strong>Long recordings and lectures</strong> into 10 or 15 minute parts that are easier to share and listen to.</li>
      <li><strong>Podcasts and audiobooks</strong> into chapters for players that remember where you stopped in each file.</li>
      <li><strong>Voice notes for WhatsApp or email</strong> when a file is too big to send in one piece.</li>
      <li><strong>A DJ mix or concert</strong> into equal sections.</li>
    </ul>
    <h3>Only part of the file?</h3>
    <p>Drag the handles on the waveform first. Only the selected part is split, so you can skip an intro or the silence at the end.</p>
    <h3>Format and effects</h3>
    <p>Every part is saved in the format you pick, MP3, M4A, WAV, OGG or FLAC. Effects apply to every part too: turn on <strong>Auto loudness</strong> to even out the volume, or add a short fade in and out so parts don't start and end abruptly.</p>
    <p>Need one specific piece instead? Use the <a href="/audio-cutter/">Audio Cutter</a>. Want to put parts back together? Use the <a href="/audio-joiner/">Audio Joiner</a>.</p>`,
    faq: [
      ['How do I split an MP3 into equal parts?', 'Open the MP3, choose for example 4 equal parts, press Split and download the ZIP with all four parts.'],
      ['Can I split a file every 10 minutes?', 'Yes. Choose Every 10 min. The last part gets whatever is left.'],
      ['Is the file uploaded?', 'No. It is split inside your browser.'],
      ['How do I open the ZIP on my phone?', 'On iPhone, tap the ZIP in the Files app and it unpacks into a folder. On Android, open it in Files and tap Extract.'],
    ],
  },
  {
    path: 'noise-remover', tool: 'denoise', crumb: 'Tools',
    title: `AI Noise Remover for Voice Recordings, Free | ${NAME}`,
    description: 'Remove background noise from voice recordings, voice notes and videos with AI. It runs on your device, nothing is uploaded. Free.',
    h1: '<em>AI</em> noise remover',
    lead: 'Remove wind, traffic, fans and hum from voice recordings. A small neural network does the work on your own device.',
    badges: ['Neural network (RNNoise)', 'Voice notes and podcasts', 'No upload'],
    steps: [
      ['Open your recording', 'A voice note, interview, lecture or video.'],
      ['Listen to the clean version', 'AI noise removal is already on. Press Play with effects.'],
      ['Download', 'Press Convert, then Download.'],
    ],
    content: `
    <h2>How the AI part works</h2>
    <p>${NAME} uses <strong>RNNoise</strong>, a neural network trained to tell speech apart from background noise. The model is about 300 KB and runs in your browser, so private recordings never leave your phone or computer.</p>
    <p>In our own test with a voice recorded next to a running fan, the noise in the pauses between words dropped by about 18 dB, which sounds roughly a third as loud, while the voice kept its level. Results depend on the recording, so press Preview and listen for yourself.</p>
    <h3>Getting the best result</h3>
    <p>It's made for speech: podcasts, interviews, voice notes and calls. On music it can remove instruments too, so for songs use <strong>Reduce hiss</strong> instead. <strong>Auto loudness</strong> and <strong>Remove silences</strong> are switched on here as well, which gives a cleaner result.</p>`,
    faq: [
      ['Is this real AI?', 'Yes. It uses RNNoise, a neural network for cleaning up speech. The model downloads the first time you use it and then runs on your device.'],
      ['Does it work on music?', 'It is designed for voices. On songs it may remove instruments, so use Reduce hiss for music.'],
      ['Is my recording uploaded?', 'No. Everything runs in your browser.'],
    ],
  },
  {
    path: 'audio-to-video', tool: 'audio-to-video', crumb: 'Tools',
    title: `MP3 to MP4: Turn a Song into a Video for TikTok, Free | ${NAME}`,
    description: 'Turn a song, voice note or recording into a vertical MP4 video with a moving sound wave, a title and your cover image. Made on your phone, free, no upload.',
    h1: '<em>Song to video</em>: MP3 to MP4 for TikTok and Reels',
    lead: 'Turn any song or recording into a vertical video with a moving sound wave, a title and a cover. Ready for TikTok, Reels, Shorts and WhatsApp Status.',
    badges: ['Vertical 9:16', 'Moving sound wave', 'No upload'],
    steps: [
      ['Open a song', 'Choose an MP3, a voice note or any audio. The first 30 seconds are selected; drag to pick another part, up to 60 seconds.'],
      ['Add a title and style', 'The title comes from the file name; change it if you like. Pick a background style or add a cover image.'],
      ['Make the video', 'Press Make video, then Download. Upload the MP4 anywhere.'],
    ],
    content: `
    <h2>What the video looks like</h2>
    <p>A 720×1280 vertical MP4 (9:16), with your cover image or a sound-wave emblem, the title, a white sound wave that moves with the audio and a progress bar. A small melocut.com mark sits at the bottom.</p>
    <h2>Ideas</h2>
    <ol class="guide-steps">
      <li><strong>Share a song on Instagram or TikTok</strong> when the app won't let you post audio on its own.</li>
      <li><strong>A slowed + reverb video:</strong> open Effects, tap Slowed + Reverb, and the video gets the slowed version. Nightcore and 8D work too.</li>
      <li><strong>Podcast or voice note clips:</strong> turn on AI noise removal for a clean voice, then post the best 60 seconds.</li>
      <li><strong>WhatsApp Status:</strong> a song with your own photo as the cover.</li>
    </ol>
    <h2>Why only up to 60 seconds?</h2>
    <p>The video is made on your own device, so nothing is uploaded. Making video takes much more work than audio, so we keep clips to 60 seconds, which is what short-video apps want anyway. Phones take a little longer than computers.</p>
    <p>Only use music you have the rights to share. Apps like TikTok and Instagram can mute videos with copyrighted songs.</p>`,
    faq: [
      ['How do I convert MP3 to MP4?', 'Open the MP3 here, add a title and a style or cover image, and press Make video. You get an MP4 with a moving sound wave.'],
      ['Can I add my own picture?', 'Yes. Choose a cover image: it is shown in the middle and, blurred, as the background.'],
      ['Is there a watermark?', 'There is a small melocut.com mark at the bottom of the video. It is how the tool stays free.'],
      ['Does it work on iPhone?', 'Yes, in Safari. Making video takes a while because it happens on your device: on a computer about as long as the clip itself, longer on phones. Keep the page open until it is done.'],
    ],
  },
  {
    path: 'voice-changer', tool: 'voice-changer', crumb: 'Tools',
    title: `Voice Changer: Chipmunk, Robot, Deep Voice, Free | ${NAME}`,
    description: 'Change your voice online for free: chipmunk, deep voice, monster, robot, alien, telephone and echo. Works with recordings, voice notes and videos. No upload.',
    h1: '<em>Voice changer</em>: chipmunk, robot, deep voice',
    lead: 'Turn any recording, voice note or video into a chipmunk, a monster, a robot and more. Listen first, then save it.',
    badges: ['7 voices', 'Preview first', 'No upload'],
    steps: [
      ['Open a recording', 'Choose a voice memo, voice note or video, or tap Record with the microphone and say something.'],
      ['Pick a voice', 'Chipmunk is set. Tap Deep voice, Monster, Robot, Alien, Telephone or Echo and press Preview.'],
      ['Save it', 'Press Change voice, then Download. Share it or use it as a ringtone.'],
    ],
    content: `
    <h2>The voices</h2>
    <ol class="guide-steps">
      <li><strong>Chipmunk:</strong> high and squeaky, without speeding the clip up.</li>
      <li><strong>Deep voice:</strong> lower and fuller, like a movie trailer.</li>
      <li><strong>Monster:</strong> very low with a dark echo.</li>
      <li><strong>Robot:</strong> a flat, metallic voice.</li>
      <li><strong>Alien:</strong> a little higher with a strange wobble.</li>
      <li><strong>Telephone:</strong> thin and narrow, like an old phone line or a walkie-talkie.</li>
      <li><strong>Echo:</strong> as if you were in a big hall or a cave.</li>
    </ol>
    <p>Under Effects you can fine-tune each one: move Pitch for a higher or lower voice, add Reverb for more space, or turn on AI noise removal first if the recording is noisy.</p>
    <h2>Ideas</h2>
    <p>Prank voice notes, funny ringtones (open the result in the <a href="/ringtone-maker/">Ringtone Maker</a>), TikTok voiceovers, or hiding your real voice in a video. Only change recordings you are allowed to use, and don't use it to impersonate someone.</p>`,
    faq: [
      ['Is the voice changer free?', 'Yes. Free, no sign-up, no watermark, and your recording is never uploaded.'],
      ['Can I change the voice in a video?', 'Yes. Open the video and MeloCut uses its sound. The result is an audio file (MP3, M4A, WAV, OGG or FLAC).'],
      ['Can I record directly on the site?', 'Yes. Tap Record with the microphone, speak, then tap Stop. The recording opens right away and stays on your device.'],
      ['How do I make a chipmunk voice?', 'Open your recording here: Chipmunk is already selected. Press Preview, then Change voice and Download.'],
    ],
  },
  {
    path: 'slowed-reverb', tool: 'slowed-reverb', crumb: 'Tools',
    title: `Slowed + Reverb Maker, Free and Online | ${NAME}`,
    description: 'Make slowed + reverb versions of any song. Adjust speed, pitch and reverb, listen first, and download an MP3. Free, no watermark.',
    h1: '<em>Slowed + reverb</em> maker',
    lead: 'Make a slowed + reverb version of any song. The settings are ready to go, and you can adjust speed, pitch and reverb.',
    badges: ['Speed and pitch', 'Reverb', 'Nightcore too'],
    steps: [
      ['Open a song', 'Choose any song from your device.'],
      ['Adjust it', 'Speed 0.85× with reverb is already set. Change it and press Play with effects.'],
      ['Download', 'Convert and save it as an MP3.'],
    ],
    content: `
    <h2>Good starting settings</h2>
    <p>The <a href="/guides/make-slowed-reverb/">slowed + reverb guide</a> explains each setting. Most slowed + reverb edits use a speed of <strong>0.80 to 0.90×</strong>, pitch <strong>1 to 3 semitones lower</strong> and reverb around <strong>35 to 55%</strong>. For a sped-up or nightcore version, tap the <em>Nightcore</em> preset. Just want room sound, without slowing down? Use <a href="/add-reverb/">add reverb</a>.</p>`,
    faq: [
      ['How do I make a slowed + reverb song?', 'Open the song here. The effect is already set, so press Preview, change anything you like, then Convert and Download.'],
      ['Can I make a sped-up version?', 'Yes. Tap the Nightcore preset or raise the speed and pitch.'],
    ],
  },
  {
    path: 'vocal-remover', tool: 'karaoke', crumb: 'Tools',
    title: `Vocal Remover: Karaoke and Instrumental, Free | ${NAME}`,
    description: 'Remove vocals from songs to make karaoke and instrumental tracks. Free, private and quick. Nothing is uploaded.',
    h1: '<em>Vocal remover</em> and karaoke maker',
    lead: 'Take the singer out of a stereo song for a karaoke version. It removes what sits in the middle of the mix, so it is not AI stem separation: bass and drums get a bit quieter too.',
    badges: ['Karaoke', 'Stereo songs', 'Preview first'],
    steps: [
      ['Open a song', 'Choose a stereo song from your device.'],
      ['Listen first', 'The vocal remover is already on. Press Play with effects.'],
      ['Download', 'Convert and save your karaoke track.'],
    ],
    content: `
    <h2>How it works</h2>
    <p>In most studio songs the lead vocal sits in the middle of the stereo mix, while instruments are spread left and right. The vocal remover cancels out what's in the middle and keeps the rest.</p>
    <h3>What it can't do</h3>
    <p>Bass and drums are often in the middle too, so they get quieter. Reverb on the voice can stay behind. Live recordings and mono files don't work, and ${NAME} will tell you if a file is mono. Turning up <strong>Bass</strong> in Effects brings some of the low end back. See <a href="/guides/remove-vocals/">how to remove vocals from a song</a> for more tips.</p>`,
    faq: [
      ['Does it work on every song?', 'It works best on studio songs with the vocal in the center. Mono recordings cannot be separated this way.'],
      ['Why is the bass quieter?', 'Bass is often in the center of the mix too. Raise the Bass slider to bring it back.'],
    ],
  },
  {
    path: '8d-audio', tool: '8d', crumb: 'Tools',
    title: `8D Audio Converter Online: Make 8D Songs Free | ${NAME}`,
    description: 'Turn any song into 8D audio that moves around your head. Listen with headphones, then download an MP3. Free, no upload.',
    h1: '<em>8D audio</em> converter',
    lead: 'Make the music move around your head. Put on headphones, listen, then download.',
    badges: ['Use headphones', 'Adjustable reverb', 'MP3 or WAV'],
    steps: [
      ['Open a song', 'Choose any song from your device.'],
      ['Put on headphones', 'Press Play with effects to hear it move.'],
      ['Download', 'Convert and save your 8D version.'],
    ],
    content: `
    <h2>What is 8D audio?</h2>
    <p>8D audio slowly pans the sound from one ear to the other and adds a bit of reverb, so the music seems to circle around you. You need headphones or earbuds to hear it.</p>`,
    faq: [["Why can't I hear the 8D effect?", 'You need headphones or earbuds. On one speaker the effect disappears.']],
  },
  {
    path: 'bass-booster', tool: 'bass', crumb: 'Tools',
    title: `Bass Booster: Boost Bass in MP3 Online, Free | ${NAME}`,
    description: 'Boost the bass of any song online. Choose how much, listen first and download. A limiter keeps it from distorting. Free, no upload.',
    h1: '<em>Bass booster</em>',
    lead: 'Give any song deeper, punchier bass. Choose how much, listen, then download.',
    badges: ['Up to +15 dB', 'No distortion', 'Preview first'],
    steps: [
      ['Open a song', 'Choose any song or video.'],
      ['Set the boost', 'The Bass slider starts at +10 dB. Change it and press Preview.'],
      ['Download', 'Convert and save.'],
    ],
    content: `
    <h2>More bass without crackling</h2>
    <p>${NAME} raises the low frequencies around 110 Hz and then evens out the volume with a limiter, so the bass hits harder without distorting. On phone speakers, +6 to +10 dB usually sounds best.</p>`,
    faq: [['How much bass boost should I use?', 'Start around +8 to +10 dB. Above +12 dB is very heavy and suits headphones or car speakers.']],
  },
  {
    path: 'volume-booster', tool: 'volume', crumb: 'Tools',
    title: `Volume Booster: Make Audio Louder Online, Free | ${NAME}`,
    description: 'Make quiet MP3s, voice notes and videos louder. Auto loudness evens the volume out without distortion. Free, no upload.',
    h1: '<em>Volume booster</em>',
    lead: 'Make quiet recordings louder and keep the volume even, without distortion.',
    badges: ['Up to 300%', 'Auto loudness', 'No distortion'],
    steps: [
      ['Open your file', 'A quiet song, voice note, lecture or video.'],
      ['Choose the boost', 'Auto loudness is on. Change the Volume slider and press Preview.'],
      ['Download', 'Convert and save.'],
    ],
    content: `
    <h2>Louder, but still clean</h2>
    <p><strong>Auto loudness</strong> measures the whole file and brings it to about the same loudness Spotify and YouTube use, so quiet recordings become clear. A limiter keeps the loudest moments from crackling.</p>
    <p>Want every file at the same standard loudness rather than just louder? See <a href="/normalize-audio/">normalize audio</a>.</p>`,
    faq: [['Will boosting the volume cause distortion?', 'No. A limiter keeps the peaks under control, so the result is louder without clipping.']],
  },
  {
    path: 'reverse-audio', tool: 'reverse', crumb: 'Tools',
    title: `Reverse Audio: Play Songs Backwards Online | ${NAME}`,
    description: 'Reverse any song, voice note or sound and hear it backwards. Listen first, then download an MP3. Free, quick and private: nothing is uploaded.',
    h1: '<em>Reverse</em> audio',
    lead: 'Play any sound, voice or song backwards. Good for challenges, sound effects and finding "hidden messages".',
    badges: ['Quick', 'Any format', 'No upload'],
    steps: [
      ['Open a file', 'Any song, voice note or video.'],
      ['Listen', 'Reverse is already on. Press Play with effects.'],
      ['Download', 'Convert and save.'],
    ],
    content: `
    <h2>Ideas</h2>
    <p>Record yourself saying something and play it backwards for a reverse-speech challenge, look for "hidden messages" in songs, or make reverse cymbal swells for your own music. Add some reverb for the classic reverse-reverb sound.</p>`,
    faq: [['Can I reverse just part of a song?', 'Yes. Drag on the waveform to select the part, then convert.']],
  },
  // ---------- more format pages ----------
  {
    path: 'mov-to-mp3', tool: 'video-to-mp3', format: 'mp3', crumb: 'Converters',
    title: `MOV to MP3 Converter for iPhone Videos, Free | ${NAME}`,
    description: 'Convert MOV videos from your iPhone or Mac to MP3 in your browser. Up to 320 kbps, no upload, no app. Works right on your iPhone.',
    h1: '<em>MOV to MP3</em> converter',
    lead: 'iPhones record video as MOV. Open one here and save just the sound as an MP3, right on your phone.',
    badges: ['iPhone videos', 'Up to 320 kbps', 'No upload'],
    steps: [
      ['Open the MOV', 'Tap the box above and pick the video from Photos or Files.'],
      ['Trim it if you like', 'Drag on the waveform to keep only the part you want.'],
      ['Download the MP3', 'Press Convert, then Download. It goes to Files → Downloads.'],
    ],
    content: `
    <h2>Why iPhone videos are MOV files</h2>
    <p>The Camera app saves video in Apple's QuickTime format, which ends in <code>.mov</code>. Inside is normal video and AAC sound, so ${NAME} can pull the audio out and save it as an MP3 that plays on any phone, car or computer.</p>
    <h3>Good uses</h3>
    <p>Save a song from a concert you filmed, keep the audio of a lecture or a toast, or turn a funny moment into a <a href="/ringtone-maker/">ringtone</a>. If the recording is noisy, switch on <strong>AI noise removal</strong> in Effects before you convert.</p>
    <h3>Big videos</h3>
    <p>A long 4K video can be several gigabytes. File limits depend on your device and browser: computers handle much bigger videos than phones, and ${NAME} does not accept files over 1 GB. For long videos, trim the video in Photos first, or use a computer.</p>`,
    faq: [
      ['How do I convert a MOV to MP3 on iPhone?', 'Open this page in Safari, tap the box, choose the video from Photos, then press Convert and Download. No app is needed.'],
      ['Is the video uploaded?', 'No. The conversion runs on your phone or computer, so the video never leaves it.'],
      ['Can I keep the audio as M4A instead?', 'Yes. Choose M4A in the Format menu. It is the same AAC sound the video already has.'],
    ],
  },
  {
    path: 'ogg-to-mp3', tool: 'converter', format: 'mp3', crumb: 'Converters',
    title: `OGG to MP3 Converter Online: Free, No Upload | ${NAME}`,
    description: 'Convert OGG files to MP3 online so they play on iPhone, in cars and in every music app. Works with .ogg and .oga. Free, and nothing is uploaded.',
    h1: '<em>OGG to MP3</em> converter',
    lead: 'Turn OGG files from games, Telegram, Discord or Linux apps into MP3s that play everywhere.',
    badges: ['OGG Vorbis and Opus', 'Up to 320 kbps', 'No upload'],
    steps: [
      ['Open the OGG', 'Choose an .ogg or .oga file from your device.'],
      ['Pick a quality', '192 kbps is a good middle ground. Use 320 kbps for music.'],
      ['Download the MP3', 'Press Convert, then Download.'],
    ],
    content: `
    <h2>What is an OGG file?</h2>
    <p>OGG is an open audio format. Most OGG files hold <strong>Vorbis</strong> music, and voice messages from apps like Telegram and WhatsApp often hold <strong>Opus</strong> speech. Both sound good, but iPhones, many car stereos and older players won't open them.</p>
    <p>${NAME} reads both kinds and saves a standard MP3. If the file is a voice message, the <a href="/whatsapp-audio-to-mp3/">voice note converter</a> page has tips for getting it out of the app first.</p>
    <h3>Converting the other way</h3>
    <p>Need OGG instead? Open any file in the <a href="/audio-converter/">Audio Converter</a> and choose OGG as the format.</p>
    <h3>If the OGG won't open</h3>
    <ul>
      <li>Check the file finished downloading. A half-saved OGG can't be read.</li>
      <li>Files from chat apps sometimes end in <strong>.opus</strong> or <strong>.oga</strong>. They work too, and the <a href="/opus-to-mp3/">OPUS to MP3</a> page covers them.</li>
      <li>On iPhone, save the file to the Files app first, then choose it from there.</li>
    </ul>`,
    faq: [
      ['Why won\'t my iPhone play OGG files?', 'Apple supports only some OGG files in a few apps. Converting to MP3 or M4A makes them play everywhere.'],
      ['Can I convert OGG to MP3 on my phone?', 'Yes. The converter works in the browser on Android and iPhone, with no app to install.'],
      ['Does converting OGG to MP3 lose quality?', 'Both are compressed formats, so a little. At 256 or 320 kbps it is very hard to hear.'],
    ],
  },
  {
    path: 'aac-to-mp3', tool: 'converter', format: 'mp3', crumb: 'Converters',
    title: `AAC to MP3 Converter Online: Free, No Upload | ${NAME}`,
    description: 'Convert AAC audio files to MP3 for older players, cars and apps that need MP3. Free, quick, works on phones, and nothing is uploaded.',
    h1: '<em>AAC to MP3</em> converter',
    lead: 'Convert .aac files from recorders, radio apps and downloads into MP3s that every device can play.',
    badges: ['.aac and .m4a', 'Up to 320 kbps', 'No upload'],
    steps: [
      ['Open the AAC', 'Choose an .aac file from your device.'],
      ['Pick a quality', 'Keep it at or above the original bitrate. 192 kbps suits most files.'],
      ['Download the MP3', 'Press Convert, then Download.'],
    ],
    content: `
    <h2>AAC or MP3?</h2>
    <p>AAC is the newer format and sounds a little better at the same size, which is why Apple, YouTube and many radio apps use it. MP3 is older but plays on everything, including car stereos and simple MP3 players that don't support AAC.</p>
    <h3>Same thing as M4A?</h3>
    <p>Almost. An M4A file is AAC audio inside an MP4 container, while a <code>.aac</code> file is the raw stream. ${NAME} opens both. For M4A files there is a separate <a href="/m4a-to-mp3/">M4A to MP3</a> page.</p>`,
    faq: [
      ['Which bitrate should I choose?', 'Pick at least the bitrate of the original. Going higher does not add quality, it only makes the file bigger.'],
      ['Can I convert several AAC files into one MP3?', 'Yes. Use the Audio Joiner to put them together and save one MP3.'],
    ],
  },
  // ---------- more effect pages ----------
  {
    path: 'speed-up-audio', tool: 'converter', crumb: 'Tools', fx: { speed: 1.25 }, suffix: ' (faster)',
    note: 'Speed is set to 1.25×. Move the Speed slider, press Play with effects, then Convert.',
    title: `Speed Up Audio Online: Faster MP3, Same Pitch | ${NAME}`,
    description: 'Speed up a song, podcast or voice note without the chipmunk sound. Choose 1.1× to 2×, listen first, and download an MP3. Free, no upload.',
    h1: '<em>Speed up</em> audio',
    lead: 'Make a song, podcast, lecture or voice note faster while the voice keeps its normal pitch.',
    badges: ['Up to 2×', 'Same pitch', 'Preview first'],
    steps: [
      ['Open your file', 'Any song, voice note, podcast or video.'],
      ['Choose the speed', '1.25× is already set. Move the Speed slider and press Play with effects.'],
      ['Download', 'Press Convert, then Download.'],
    ],
    content: `
    <h2>Faster without the chipmunk voice</h2>
    <p>Simply playing audio faster also raises the pitch, so voices sound like cartoons. ${NAME} uses time stretching instead: it shortens the audio while keeping every voice and note at its normal pitch.</p>
    <h3>Which speed to pick</h3>
    <p><strong>1.25×</strong> saves a quarter of the time and still sounds natural for speech. <strong>1.5×</strong> is popular for lectures and long voice notes. Above <strong>1.75×</strong>, speech gets hard to follow. For the sped-up song trend with a higher voice, use the <a href="/nightcore-maker/">Nightcore Maker</a>.</p>
    <h3>Even shorter</h3>
    <p>Switch on <strong>Remove silences</strong> as well to cut out the pauses, or use the <a href="/remove-silence/">Remove Silence</a> tool on its own.</p>`,
    faq: [
      ['Will the voice sound higher?', 'No. The pitch stays the same. Only the tempo changes.'],
      ['How do I speed up a voice note?', 'Open it here, set the speed, press Convert and Download. The new file is shorter and plays anywhere.'],
      ['Can I make a sped-up song for TikTok?', 'Yes. For the classic sped-up sound with a higher pitch, use the Nightcore preset or raise the Pitch slider too.'],
    ],
  },
  {
    path: 'slow-down-audio', tool: 'converter', crumb: 'Tools', fx: { speed: 0.8 }, suffix: ' (slower)',
    note: 'Speed is set to 0.80×. Move the Speed slider, press Play with effects, then Convert.',
    title: `Slow Down Audio Online Without Changing Pitch | ${NAME}`,
    description: 'Slow down songs, speech or voice notes to learn lyrics, practice an instrument or transcribe. Same pitch, preview first, free and private.',
    h1: '<em>Slow down</em> audio',
    lead: 'Play a song or recording slower without the deep, dragging voice. Good for learning songs, dancing and transcribing.',
    badges: ['Down to 0.5×', 'Same pitch', 'Preview first'],
    steps: [
      ['Open your file', 'A song, lesson, interview or voice note.'],
      ['Choose the speed', '0.80× is already set. Move the Speed slider and press Play with effects.'],
      ['Download', 'Press Convert, then Download.'],
    ],
    content: `
    <h2>Slower, but still in tune</h2>
    <p>${NAME} stretches the audio in time and keeps the pitch where it was, so a guitar solo or a fast rap verse becomes easy to follow and still sounds like the original.</p>
    <h3>Practising an instrument</h3>
    <p>Start around <strong>0.70×</strong>, learn the part, then go up to 0.85× and finally full speed. To loop a short section, select it on the waveform first so only that part gets exported.</p>
    <h3>Want the slowed + reverb sound?</h3>
    <p>That trend also lowers the pitch and adds reverb. The <a href="/slowed-reverb/">Slowed + Reverb</a> tool has it set up for you.</p>`,
    faq: [
      ['Does slowing down change the pitch?', 'No. The notes stay in the same key. Only the tempo changes.'],
      ['How slow can I go?', 'Down to half speed (0.5×). Below about 0.6× some songs start to sound a bit smeared.'],
    ],
  },
  {
    path: 'pitch-changer', tool: 'converter', crumb: 'Tools', fx: { pitch: -2 }, suffix: ' (new key)',
    note: 'Pitch is set 2 semitones lower. Move the Pitch slider, press Play with effects, then Convert.',
    title: `Pitch Changer: Change the Key of a Song Online | ${NAME}`,
    description: 'Change the key of any song up or down by up to 12 semitones without changing its speed. Good for singing and playing along. Free, no upload.',
    h1: '<em>Pitch changer</em> and key shifter',
    lead: 'Move a song up or down to a key that suits your voice or instrument. The tempo stays the same.',
    badges: ['±12 semitones', 'Same speed', 'Preview first'],
    steps: [
      ['Open a song', 'Any song or video from your device.'],
      ['Change the key', 'It starts 2 semitones lower. Move the Pitch slider and press Play with effects.'],
      ['Download', 'Press Convert, then Download.'],
    ],
    content: `
    <h2>Singing in a key that fits you</h2>
    <p>If a song is too high to sing, lower it by <strong>2 or 3 semitones</strong>. If it's too low, raise it. One semitone is one key on a piano, and 12 semitones make a full octave.</p>
    <h3>Playing along on guitar or piano</h3>
    <p>Songs are sometimes tuned a little off or recorded in an awkward key. Shift the song to a key you know, or use a capo position and move the song to match it.</p>
    <h3>Karaoke tip</h3>
    <p>Combine it with the <strong>Vocal remover</strong> in Effects, or start in the <a href="/vocal-remover/">Vocal Remover</a>, to get a karaoke track in your own key.</p>`,
    faq: [
      ['Does changing the pitch change the speed?', 'No. The song keeps its tempo and length. Only the key moves.'],
      ['How many semitones is a key change?', 'Each semitone is one step. Going from C to D is 2 semitones, and 12 semitones is one octave.'],
    ],
  },
  {
    path: 'nightcore-maker', tool: 'converter', crumb: 'Tools', fx: { speed: 1.2, pitch: 3 }, suffix: ' (nightcore)',
    note: 'Nightcore is set up: 1.20× speed and 3 semitones higher. Press Play with effects to hear it.',
    title: `Nightcore Maker Online: Make Sped Up Songs Free | ${NAME}`,
    description: 'Turn any song into a nightcore or sped up version: faster and higher pitched. Adjust speed and pitch, listen first and download an MP3. Free.',
    h1: '<em>Nightcore</em> and sped up song maker',
    lead: 'Make the fast, high, energetic version of any song. The settings are ready, and you can fine-tune them.',
    badges: ['Speed and pitch', 'Preview first', 'MP3 or WAV'],
    steps: [
      ['Open a song', 'Choose any song from your device.'],
      ['Adjust it', '1.20× speed and +3 semitones are set. Press Play with effects.'],
      ['Download', 'Convert and save it as an MP3.'],
    ],
    content: `
    <h2>The nightcore sound</h2>
    <p>Nightcore edits play a song about <strong>15 to 30% faster</strong> and raise the pitch by <strong>2 to 4 semitones</strong>, which gives the bright, energetic sound. The sped up versions on TikTok and Instagram use the same idea, usually a bit less extreme.</p>
    <h3>Ideas</h3>
    <p>Add a little <strong>Bass</strong> so it doesn't sound thin, switch on <strong>Auto loudness</strong> to keep it punchy, or go the other way with the <a href="/slowed-reverb/">Slowed + Reverb</a> maker.</p>
    <h3>Good starting settings</h3>
    <ul>
      <li><strong>Classic nightcore</strong>: 1.25× speed, +4 semitones.</li>
      <li><strong>Sped up (TikTok style)</strong>: 1.15× speed, +2 semitones.</li>
      <li><strong>Light</strong>: 1.10× speed, +1 semitone, for slow ballads.</li>
    </ul>
    <p>Then cut the best 30 to 60 seconds with the handles on the waveform, ready for a Reel, a TikTok or a <a href="/guides/make-ringtone/">ringtone</a>. Step-by-step help is in the <a href="/guides/make-nightcore/">nightcore guide</a>.</p>`,
    faq: [
      ['What is the difference between nightcore and sped up?', 'Both are faster and higher. Nightcore is usually more extreme. Lower the speed to about 1.1× for a softer sped up version.'],
      ['Can I keep the original pitch?', 'Yes. Set Pitch back to 0, or use the Speed Up Audio tool, which keeps the pitch.'],
    ],
  },
  {
    path: 'normalize-audio', tool: 'converter', crumb: 'Tools', fx: { normalize: true }, suffix: ' (normalized)',
    note: 'Auto loudness is on. It brings the whole file to an even, streaming-level loudness. Press Play with effects to hear it.',
    title: `Normalize Audio Online: Even Out MP3 Volume, Free | ${NAME}`,
    description: 'Normalize audio online: make quiet and loud files the same loudness, like Spotify and YouTube do. MP3, WAV, voice notes and videos. Free, no upload.',
    h1: '<em>Normalize audio</em> online',
    lead: 'Bring any recording or song to an even, standard loudness, so quiet files are clear and loud ones don\'t blast. A limiter keeps it clean.',
    badges: ['Streaming loudness', 'No clipping', 'No upload'],
    steps: [
      ['Open your file', 'A song, voice note, podcast, lecture or video.'],
      ['Listen', 'Auto loudness is already on. Press Play with effects.'],
      ['Download', 'Press Convert, then Download.'],
    ],
    content: `
    <h2>What normalizing does</h2>
    <p><strong>Auto loudness</strong> measures how loud the whole file sounds to a listener, not just its loudest peak, and brings it to about the same level streaming apps use. A limiter then catches the loudest moments so nothing crackles. Quiet recordings become clear; files that were already loud are left close to how they were.</p>
    <h3>Several files at the same loudness</h3>
    <p>Making a playlist or a podcast with several clips? Normalize each one, or put them together with the <a href="/audio-joiner/">Audio Joiner</a> and turn on <strong>Even out volume</strong> there.</p>
    <h3>Still too quiet?</h3>
    <p>Raise the Volume slider in Effects as well, or use the <a href="/volume-booster/">Volume Booster</a>.</p>`,
    faq: [
      ['What is audio normalization?', 'Adjusting a file so its overall loudness reaches a standard level. MeloCut uses loudness normalization, which matches how loud it sounds rather than only its highest peak.'],
      ['Will normalizing distort my audio?', 'No. A limiter keeps the peaks under control, so the result is louder without clipping.'],
      ['Can I normalize several files at once?', 'Normalize them one by one here, or join them with the Audio Joiner and turn on Even out volume.'],
    ],
  },
  {
    path: 'stereo-to-mono', tool: 'converter', crumb: 'Tools', fx: { mono: true }, suffix: ' (mono)',
    note: 'Mono is on: both channels are mixed into one. Press Play with effects to check it.',
    title: `Stereo to Mono Converter: Make Audio Mono Online | ${NAME}`,
    description: 'Convert stereo audio to mono online: mix left and right into one channel for speakers, calls, podcasts or smaller files. Free, private, nothing uploaded.',
    h1: '<em>Stereo to mono</em> converter',
    lead: 'Mix the left and right channels into one, so the sound is the same from every speaker and in one earbud.',
    badges: ['Left + right mixed', 'Smaller WAV', 'No upload'],
    steps: [
      ['Open your file', 'Any song, recording or video.'],
      ['Listen', 'Mono is already on. Press Play with effects.'],
      ['Download', 'Pick a format, press Convert, then Download.'],
    ],
    content: `
    <h2>When mono is better</h2>
    <ul>
      <li><strong>One earbud or one speaker:</strong> nothing that was only on the other side gets lost.</li>
      <li><strong>Voice recordings and podcasts:</strong> a voice stuck in one ear sounds odd; mono puts it in the middle.</li>
      <li><strong>Smaller files:</strong> a mono WAV is half the size of a stereo one.</li>
    </ul>
    <p>Both channels are mixed together, so you keep everything that was on either side.</p>
    <h3>Voice only on one side?</h3>
    <p>Some recordings have the voice on just the left or right channel. Mono fixes that too. Turn on <strong>Auto loudness</strong> as well if it ends up quiet.</p>`,
    faq: [
      ['Does converting to mono lose quality?', 'It removes the left-right stereo image, but keeps all the sound from both sides. For speech you won\'t hear a difference.'],
      ['Will the file be smaller?', 'A mono WAV or FLAC is about half the size. For MP3 the size depends mostly on the bitrate you choose.'],
    ],
  },
  {
    path: 'add-reverb', tool: 'converter', crumb: 'Tools', fx: { reverb: 40 }, suffix: ' (reverb)',
    note: 'Reverb is set to 40%. Move the Reverb slider and press Play with effects to hear it.',
    title: `Add Reverb to Audio Online: Echo and Room Sound, Free | ${NAME}`,
    description: 'Add reverb to vocals, songs and voice notes online. Choose how much room sound you want, listen first and download. Free, private, nothing uploaded.',
    h1: 'Add <em>reverb</em> to audio',
    lead: 'Give a dry recording space: from a small room to a big hall. Set the amount, listen and download.',
    badges: ['0 to 100%', 'Preview first', 'MP3 or WAV'],
    steps: [
      ['Open your file', 'A vocal, song, voice note or video.'],
      ['Set the amount', '40% is set. Move the Reverb slider and press Play with effects.'],
      ['Download', 'Press Convert, then Download.'],
    ],
    content: `
    <h2>How much reverb?</h2>
    <ul>
      <li><strong>10 to 25%:</strong> a natural room. Good for dry home vocals and voice-overs.</li>
      <li><strong>30 to 50%:</strong> a big, dreamy sound, as in slowed + reverb edits.</li>
      <li><strong>60% and up:</strong> a hall or cave, for effects.</li>
    </ul>
    <h3>Popular combinations</h3>
    <p>For the classic trend, lower the speed and pitch too, or start in <a href="/slowed-reverb/">Slowed + Reverb</a>. For a voice in a big space, try the <em>Echo</em> voice in the <a href="/voice-changer/">Voice Changer</a>.</p>`,
    faq: [
      ['What is the difference between reverb and echo?', 'Reverb is the smooth tail of sound in a room. An echo is a distinct repeat. MeloCut\'s reverb gives room sound; the Echo voice in the Voice Changer leans toward a big echoing space.'],
      ['Can I add reverb to just my vocals?', 'Reverb is applied to the whole file. For a vocal-only result, add it to a vocal recording before mixing it with music.'],
    ],
  },
  {
    path: 'remove-silence', tool: 'converter', crumb: 'Tools', fx: { silence: true }, suffix: ' (no silence)',
    note: 'Remove silences is on. It cuts every quiet gap longer than about 0.8 seconds. Press Play with effects to check.',
    title: `Remove Silence from Audio Online, Free | ${NAME}`,
    description: 'Cut long pauses and dead air out of voice recordings, podcasts, lectures and voice notes automatically. Free, private, nothing uploaded.',
    h1: '<em>Remove silence</em> from audio',
    lead: 'Automatically cut the long pauses and dead air out of recordings, so they get shorter and easier to listen to.',
    badges: ['Automatic', 'Voice and podcasts', 'No upload'],
    steps: [
      ['Open your recording', 'A voice note, podcast, lecture or video.'],
      ['Check the result', 'Remove silences is already on. Press Play with effects.'],
      ['Download', 'Press Convert, then Download.'],
    ],
    content: `
    <h2>How it works</h2>
    <p>${NAME} looks for stretches where the sound stays below a very quiet level for more than about <strong>0.8 seconds</strong> and cuts them out. Normal pauses between words stay, so speech still sounds natural.</p>
    <h3>Works best on</h3>
    <p>Voice recordings, lectures, interviews and long voice notes. On music it would also cut quiet intros and endings, so it's usually not what you want for songs.</p>
    <h3>Noisy room?</h3>
    <p>If there's a fan or traffic in the background, the gaps aren't really silent. Switch on <strong>AI noise removal</strong> as well, or use the <a href="/noise-remover/">AI Noise Remover</a>, which has this turned on too.</p>`,
    faq: [
      ['Will it cut the pauses between words?', 'No. Only quiet gaps longer than about 0.8 seconds are removed.'],
      ['Why did nothing get removed?', 'The pauses probably contain background noise. Turn on AI noise removal or Reduce hiss and try again.'],
    ],
  },
  {
    path: 'fade-in-fade-out', tool: 'cutter', crumb: 'Tools', fx: { fadeIn: 3, fadeOut: 3 }, suffix: ' (faded)',
    note: 'A 3 second fade in and fade out is set. Select a part if you like, then press Play with effects.',
    title: `Add Fade In and Fade Out to MP3 Online, Free | ${NAME}`,
    description: 'Add a smooth fade in and fade out to any song or recording. Choose the length, trim it if you like, listen first and download. Free, no upload.',
    h1: 'Add <em>fade in</em> and <em>fade out</em>',
    lead: 'Give a song or clip a smooth start and ending instead of a sudden cut. Pick the fade length and listen before you save.',
    badges: ['0 to 10 seconds', 'Trim too', 'MP3, WAV, FLAC'],
    steps: [
      ['Open your file', 'Any song, recording or video.'],
      ['Set the fades', '3 seconds each is set. Change them in Effects and press Play with effects.'],
      ['Download', 'Press Convert, then Download.'],
    ],
    content: `
    <h2>When a fade helps</h2>
    <p>A fade makes music start and stop gently. It's useful for ringtones, background music in videos, a part cut out of a longer song, or a slideshow that ends before the music does.</p>
    <h3>How long should a fade be?</h3>
    <p>For a ringtone or short clip, <strong>1 to 2 seconds</strong>. For background music or the end of a song, <strong>3 to 6 seconds</strong>. ${NAME} never lets a fade take more than a quarter of the clip, so short clips stay audible.</p>
    <h3>Fade only one end</h3>
    <p>Set the other slider to <em>off</em>. To make a ringtone with fades, the <a href="/ringtone-maker/">Ringtone Maker</a> has them set up already.</p>`,
    faq: [
      ['Can I fade just part of a song?', 'Yes. Drag on the waveform to select the part you want. The fades are added to the start and end of your selection.'],
      ['Does it lower the quality?', 'Pick WAV or FLAC for no loss at all, or 320 kbps MP3 to keep it very close to the original.'],
    ],
  },
  // ---------- guides ----------
  {
    path: 'guides', crumb: null, plain: true,
    title: `Guides: Ringtones, Installing the App and More | ${NAME}`,
    description: `Step-by-step guides: install ${NAME} on your phone, set a custom ringtone on iPhone and Android, and find your downloaded files.`,
    h1: 'Guides',
    lead: 'Short, step-by-step guides for the things people ask us most: ringtones, downloads, formats and cleaning up recordings.',
    body: `<div class="section prose" style="margin-top:0"><p>Every guide works with the free ${NAME} tools, on iPhone, Android and computers. The steps use the real menu names, and they're kept up to date when phones change them.</p></div>
    ${GUIDE_GROUPS.map(([name, list]) => `<div class="section"><h2>${name}</h2><div class="cards">${list.map((s) => guideCard(GUIDES.find((g) => g.slug === s))).join('')}</div></div>`).join('')}
    <div class="section"><h2>Popular tools</h2><div class="cards">${TOOLS.filter((t) => ['ringtone-maker', 'video-to-mp3', 'audio-cutter', 'noise-remover'].includes(t.slug)).map((t) => toolCardIn(t, 'en')).join('')}</div></div>
    <div class="section"><h2>Popular conversions</h2>${CONVERSION_LINKS}</div>`,
  },
  {
    path: 'guides/install-app', crumb: 'Guides', plain: true,
    title: `How to Install ${NAME} on iPhone and Android | ${NAME}`,
    description: `Add ${NAME} to your iPhone or Android home screen in a few taps. It opens like an app and keeps working offline once you've used it. Free, no app store needed.`,
    h1: 'Install MeloCut on your phone',
    lead: "You don't need an app store. Add MeloCut to your home screen and it opens full screen like any other app.",
    content: `
    <div class="callout install-native"><p>Your browser can install MeloCut right now.</p><a class="btn sm install-btn" href="#">Install app</a></div>
    <h2>iPhone and iPad (Safari)</h2>
    <ol class="guide-steps">
      <li>Open <strong>${SITE_URL.replace('https://', '')}</strong> in <strong>Safari</strong>.</li>
      <li>Tap the <strong>Share</strong> button, the square with an arrow pointing up, at the bottom of the screen.</li>
      <li>Scroll down and tap <strong>Add to Home Screen</strong>, then <strong>Add</strong>.</li>
      <li>Open MeloCut from your home screen. It now opens full screen like an app.</li>
    </ol>
    <h2>Android (Chrome)</h2>
    <ol class="guide-steps">
      <li>Open <strong>${SITE_URL.replace('https://', '')}</strong> in <strong>Chrome</strong>.</li>
      <li>Tap <strong>Install app</strong> if it pops up, or tap the <strong>⋮</strong> menu in the top right.</li>
      <li>Tap <strong>Install app</strong> (on some phones <strong>Add to Home screen</strong>), then <strong>Install</strong>.</li>
      <li>MeloCut now shows up in your app drawer and on your home screen.</li>
    </ol>
    <h2>Windows, Mac and Chromebook</h2>
    <ol class="guide-steps">
      <li>In <strong>Chrome</strong> or <strong>Edge</strong>, click the install icon at the right end of the address bar.</li>
      <li>Click <strong>Install</strong>. MeloCut opens in its own window and gets a desktop icon.</li>
    </ol>
    <h2>Why install it?</h2>
    <p>It opens straight to the tools without the browser's address bar, it's one tap away on your home screen, and it keeps working offline. It takes almost no space, and it updates itself whenever the site does.</p>
    <h2>Can't find "Add to Home Screen"?</h2>
    <ol class="guide-steps">
      <li><strong>iPhone:</strong> make sure you're in Safari. In Chrome on iPhone, tap the Share button in the address bar instead; on older iOS versions only Safari can do it.</li>
      <li><strong>Samsung Internet:</strong> tap the menu (☰) → <strong>Add page to</strong> → <strong>Home screen</strong>.</li>
      <li><strong>Private or incognito tab:</strong> switch to a normal tab first. Installing doesn't work in private mode.</li>
      <li><strong>Firefox on Android:</strong> tap ⋮ → <strong>Install</strong> (or <strong>Add to Home screen</strong>).</li>
    </ol>
    <h2>Using it offline</h2>
    <p>The first time you use a tool you need an internet connection, because the audio engine (about 30 MB) is downloaded then. After that it is saved on your device, so the tools keep working on a plane or with a bad connection. Open one tool while you're online before you travel.</p>`,
    faq: [
      ['Is the app free?', 'Yes. It is the same free website, just on your home screen.'],
      ['How much space does it take?', 'About 30 MB for the audio engine, which is less than most apps.'],
      ['How do I remove it?', 'Like any other app: long-press the icon and choose Remove.'],
      ['Does it update itself?', 'Yes. Each time you open it with a connection, it loads the newest version in the background.'],
      ['Is it in the App Store or Google Play?', 'No. It is a web app, so you install it from the browser. That is why it needs no account and no store download.'],
    ],
  },
  {
    path: 'guides/set-ringtone', crumb: 'Guides', plain: true, video: RINGTONE_VIDEO,
    title: `How to Set a Custom Ringtone on iPhone and Android | ${NAME}`,
    description: 'Make a ringtone from any song and set it on your iPhone (with GarageBand or a computer) or Android phone. Step by step, free.',
    h1: 'How to set a custom ringtone',
    lead: 'First make your ringtone with the free Ringtone Maker, then follow the steps for your phone.',
    content: `
    <div class="callout"><p>No ringtone yet? Making one takes about 30 seconds.</p><a class="btn sm" href="/ringtone-maker/">Open Ringtone Maker</a></div>
    <h2>iPhone with iOS 26 or newer (easiest)</h2>
    <ol class="guide-steps">
      <li>In the Ringtone Maker keep the selection <strong>under 30 seconds</strong> (the first 29 seconds are selected for you), then download it. It goes to the <strong>Files</strong> app, in Downloads.</li>
      <li>Open <strong>Files → Downloads</strong> and tap the ringtone so it opens.</li>
      <li>Tap <strong>Share</strong> → <strong>Use as Ringtone</strong>. Settings opens with it selected.</li>
    </ol>
    <p>The <a href="/guides/iphone-ringtone/">iPhone ringtone guide</a> has more detail and fixes for when the option is missing.</p>
    <h2>Older iPhones without a computer (GarageBand)</h2>
    <ol class="guide-steps">
      <li>In the Ringtone Maker choose <strong>MP3</strong> (or M4A) and download your ringtone. It goes to the <strong>Files</strong> app, in Downloads.</li>
      <li>Install <strong>GarageBand</strong> (free, made by Apple) and open it. Start any instrument, for example Audio Recorder.</li>
      <li>Tap the <strong>tracks view</strong> button, then the <strong>loop</strong> icon in the top right → <strong>Files</strong> → <strong>Browse items from the Files app</strong>, and pick your ringtone.</li>
      <li>Drag it onto the track, then tap the <strong>⌄</strong> arrow in the top left → <strong>My Songs</strong>.</li>
      <li>Long-press the song → <strong>Share</strong> → <strong>Ringtone</strong> → <strong>Export</strong> → <strong>Use sound as… Standard Ringtone</strong>.</li>
    </ol>
    <h2>iPhone with a Mac or PC</h2>
    <ol class="guide-steps">
      <li>Choose <strong>M4R (iPhone ringtone)</strong> in the Ringtone Maker and download it on your computer.</li>
      <li>Connect your iPhone with a cable. Open <strong>Finder</strong> on a Mac, or <strong>iTunes</strong> or <strong>Apple Devices</strong> on Windows, and select your iPhone.</li>
      <li>Drag the <strong>.m4r</strong> file onto your iPhone in the sidebar. It copies over in a few seconds.</li>
      <li>On the iPhone open <strong>Settings → Sounds &amp; Haptics → Ringtone</strong> and pick it.</li>
    </ol>
    <h2>Android</h2>
    <ol class="guide-steps">
      <li>Choose <strong>MP3</strong> in the Ringtone Maker and download it.</li>
      <li>Open <strong>Settings → Sound &amp; vibration → Phone ringtone</strong>.</li>
      <li>Tap <strong>+</strong>, <strong>Add ringtone</strong> or <strong>My sounds</strong> (the name depends on your phone) and pick the file from Downloads.</li>
      <li>For one contact only: open the contact → <strong>⋮</strong> → <strong>Set ringtone</strong>.</li>
    </ol>
    <h2>Tips</h2>
    <p>Keep it between 20 and 30 seconds, start just before the chorus and leave the fades on. If it's too quiet, raise <strong>Volume</strong> in Effects.</p>`,
    faq: [
      ["Why doesn't my ringtone show up on my iPhone?", 'From the Files app it has to be under 30 seconds. From a computer it can be up to 40 seconds and must be an M4R file. MeloCut makes both.'],
      ['Can I set a text tone too?', 'Yes. On iPhone choose Text Tone in Sounds & Haptics. On Android choose Notification sound.'],
    ],
  },
  {
    path: 'guides/find-downloads', crumb: 'Guides', plain: true,
    title: `Where Are My Downloaded Files? iPhone, Android, PC | ${NAME}`,
    description: 'Find the files you downloaded from MeloCut on iPhone, Android, Windows and Mac, and move them to your music app.',
    h1: 'Where are my downloads?',
    lead: "Downloaded a file and can't find it? Here's where it goes on each device.",
    content: `
    <h2>iPhone and iPad</h2>
    <ol class="guide-steps">
      <li>Open the <strong>Files</strong> app → <strong>Browse</strong> → <strong>On My iPhone</strong> (or iCloud Drive) → <strong>Downloads</strong>.</li>
      <li>Tap the file to play it, or long-press → <strong>Share</strong> to send it to WhatsApp, GarageBand or another app.</li>
    </ol>
    <h2>Android</h2>
    <ol class="guide-steps">
      <li>Open the <strong>Files</strong> or <strong>My Files</strong> app → <strong>Downloads</strong>.</li>
      <li>Most music players find new MP3s on their own. If yours doesn't, move the file to the <strong>Music</strong> folder.</li>
    </ol>
    <h2>Samsung phones</h2>
    <ol class="guide-steps">
      <li>Open <strong>My Files</strong> → <strong>Downloads</strong>, or <strong>Audio</strong> to see every sound file on the phone.</li>
      <li>In Samsung Internet, the menu (☰) → <strong>Downloads</strong> also lists them.</li>
    </ol>
    <h2>Windows and Mac</h2>
    <ol class="guide-steps">
      <li>Open your <strong>Downloads</strong> folder in File Explorer (Windows) or Finder (Mac).</li>
      <li>In Chrome you can also press <strong>Ctrl+J</strong> on Windows or <strong>⌘+Shift+J</strong> on Mac to see recent downloads.</li>
    </ol>
    <h2>Nothing downloaded?</h2>
    <ol class="guide-steps">
      <li>Make sure you pressed the green <strong>Download</strong> button after converting. The first button only converts.</li>
      <li>On iPhone, Safari may ask "Do you want to download…?". Tap <strong>Download</strong>, then look for the blue arrow in the address bar.</li>
      <li>Check whether your browser saves to a different folder: in Safari go to <em>Settings → Apps → Safari → Downloads</em>, in Chrome open <em>Settings → Downloads</em>.</li>
    </ol>
    <h2>Getting the file into your music app</h2>
    <p>On Android, most music players pick up new MP3s by themselves, or after you move them to the <strong>Music</strong> folder. On iPhone the Music app only takes songs synced from a computer, so play your files from the <strong>Files</strong> app or a player like VLC, or send them to yourself in WhatsApp.</p>`,
    faq: [
      ['Why is my file called something different?', 'MeloCut keeps your original name and adds what you did in brackets, for example "song (ringtone).m4r", so the original is never overwritten.'],
      ['Can I change where downloads go?', 'Yes. Each browser has a Downloads setting where you can pick a folder or ask every time.'],
    ],
  },
  {
    path: 'guides/best-audio-format', crumb: 'Guides', plain: true,
    title: `MP3, M4A, WAV or FLAC: Which Audio Format to Use | ${NAME}`,
    description: 'A plain guide to audio formats and bitrates: when to use MP3, M4A, WAV, FLAC or OGG, and what 128, 192 and 320 kbps actually mean.',
    h1: 'Which audio format should you use?',
    lead: 'MP3, M4A, WAV, FLAC, OGG and what kbps means, explained without the jargon.',
    content: `
    <h2>The short answer</h2>
    <p>Use <strong>MP3 at 320 kbps</strong> for music you want to play anywhere, <strong>MP3 at 128 kbps</strong> for speech, and <strong>WAV or FLAC</strong> only if you plan to edit the file again.</p>
    <h2>The formats</h2>
    <h3>MP3</h3>
    <p>Plays on every phone, computer, car and speaker made in the last 25 years. It throws away sound most people can't hear to keep files small. At 320 kbps it's very hard to tell apart from the original.</p>
    <h3>M4A (AAC)</h3>
    <p>Apple's default. It sounds slightly better than MP3 at the same size, and it's what iPhone voice memos and ringtones (M4R) use. Some older players and cars don't support it. Convert with <a href="/m4a-to-mp3/">M4A to MP3</a>, <a href="/aac-to-mp3/">AAC to MP3</a> or the other way, <a href="/mp3-to-m4a/">MP3 to M4A</a>.</p>
    <h3>WAV</h3>
    <p>Uncompressed, so no compression loss and editing programs love it. The downside is size: about 10 MB per minute. ${NAME} saves WAV as 16-bit, the same as CD audio. Shrink one with <a href="/wav-to-mp3/">WAV to MP3</a>, or make an editable copy with <a href="/mp3-to-wav/">MP3 to WAV</a>.</p>
    <h3>FLAC</h3>
    <p>Also lossless, but compressed to roughly half the size of WAV. Good for keeping a music collection at full quality. Not every device plays it, so <a href="/flac-to-mp3/">FLAC to MP3</a> is handy for phones and cars.</p>
    <h3>OGG and OPUS</h3>
    <p>Open formats used by apps like WhatsApp and Telegram. They're efficient, especially for voice, but many players can't open them, which is why people convert them: <a href="/opus-to-mp3/">OPUS to MP3</a>, <a href="/ogg-to-mp3/">OGG to MP3</a> or <a href="/whatsapp-audio-to-mp3/">WhatsApp audio to MP3</a>.</p>
    <h2>What kbps means</h2>
    <p>Kbps (kilobits per second) is how much data is used for each second of sound. More data means better sound and bigger files.</p>
    <ol class="guide-steps">
      <li><strong>128 kbps</strong>: about 1 MB per minute. Fine for podcasts, lectures and voice notes.</li>
      <li><strong>192 kbps</strong>: about 1.4 MB per minute. Good for music on phone speakers.</li>
      <li><strong>256 to 320 kbps</strong>: about 2 to 2.4 MB per minute. Best for music on headphones or a good speaker.</li>
    </ol>
    <h2>One thing to avoid</h2>
    <p>Converting a small MP3 to WAV or a higher bitrate doesn't bring back lost quality. It just makes the file bigger. Always start from the best original you have.</p>
    <div class="callout"><p>Ready to convert a file?</p><a class="btn sm" href="/audio-converter/">Open the converter</a></div>`,
    faq: [
      ['Is 320 kbps better than 128 kbps?', 'Yes, for music. For speech, 128 kbps already sounds clear and the file is less than half the size.'],
      ['Which format do iPhones use for ringtones?', 'M4R, which is an M4A file with a different name. The Ringtone Maker creates it for you.'],
    ],
  },
  {
    path: 'guides/clean-up-voice-memo', crumb: 'Guides', plain: true,
    title: `How to Trim and Clean Up a Voice Memo or Recording | ${NAME}`,
    description: 'Cut the start and end of a voice memo, remove background noise and long pauses, make it louder and save it as MP3. Works on iPhone and Android.',
    h1: 'How to clean up a voice memo',
    lead: 'Trim it, remove background noise and long pauses, make it louder, and save it as an MP3 you can share.',
    content: `
    <h2>1. Get the recording onto your phone's files</h2>
    <ol class="guide-steps">
      <li><strong>iPhone Voice Memos:</strong> tap the memo, then <strong>Share → Save to Files</strong>.</li>
      <li><strong>Android recorder:</strong> recordings are usually already in <strong>Files → Recordings</strong>.</li>
      <li><strong>WhatsApp voice note:</strong> long-press it → <strong>Share</strong> or <strong>Export</strong> → Save to Files.</li>
    </ol>
    <h2>2. Open it in the noise remover</h2>
    <p>Go to the <a href="/noise-remover/">AI Noise Remover</a> and open the file. AI noise removal, Auto loudness and Remove silences are already switched on.</p>
    <h2>3. Trim the start and end</h2>
    <p>Drag the handles on the waveform so the selection starts just before the first word and ends just after the last one. Press <strong>Play</strong> to check.</p>
    <h2>4. Listen before saving</h2>
    <p>Press <strong>Play with effects</strong>. If the voice sounds thin, lower the Treble slider a little. If it's still too quiet, raise Volume.</p>
    <h2>5. Save it</h2>
    <p>Choose <strong>MP3</strong> and <strong>128 kbps</strong> (plenty for speech), press Convert, then Download.</p>
    <h2>Recording tips for next time</h2>
    <ol class="guide-steps">
      <li>Hold the phone about a hand's width from your mouth, slightly to the side.</li>
      <li>Record in a room with soft things like curtains or a sofa. Bare rooms echo.</li>
      <li>Turn off fans and close the window if you can. Noise removal helps, but less noise is always better.</li>
    </ol>`,
    faq: [
      ['Will AI noise removal work on music?', 'It is made for voices. On music it can remove instruments, so for songs use Reduce hiss instead.'],
      ['Is my recording uploaded?', 'No. Everything runs on your own device.'],
    ],
  },
  {
    path: 'guides/ringtone-from-video', crumb: 'Guides', plain: true,
    title: `How to Make a Ringtone from a Video | ${NAME}`,
    description: 'Turn the sound from a video you recorded or saved into an iPhone or Android ringtone. Pick the best part, add a fade, set it on your phone.',
    h1: 'How to make a ringtone from a video',
    lead: "Got a video with a sound you love, like your kid laughing, a concert clip or a funny moment? Here's how to make it your ringtone.",
    content: `
    <h2>1. Open the video in the Ringtone Maker</h2>
    <p>Go to the <a href="/ringtone-maker/">Ringtone Maker</a> and choose the video from your Photos, Gallery or Files. MeloCut uses the sound and ignores the picture.</p>
    <h2>2. Pick the part you want</h2>
    <p>Drag on the waveform to select up to 40 seconds. The loud parts show up as tall bars, which makes the good moments easy to find. Press <strong>Play</strong> to check.</p>
    <h2>3. Make it sound good as a ringtone</h2>
    <ol class="guide-steps">
      <li>Leave <strong>Fade in</strong> and <strong>Fade out</strong> on so it doesn't start or stop abruptly.</li>
      <li>Phone videos are often quiet. Open <strong>Effects</strong> and turn on <strong>Auto loudness</strong>.</li>
      <li>If there's wind or crowd noise behind a voice, turn on <strong>AI noise removal</strong>.</li>
    </ol>
    <h2>4. Save it in the right format</h2>
    <p>Choose <strong>M4R</strong> for iPhone or <strong>MP3</strong> for Android, then Convert and Download.</p>
    <h2>5. Set it on your phone</h2>
    <p>Follow the <a href="/guides/set-ringtone/">ringtone setup guide</a> for iPhone (with GarageBand or a computer) or Android.</p>
    <h2>Picking a good moment</h2>
    <p>A ringtone has to work in the first two seconds, because that's often all you hear before you answer. Start right on the sound you want, not on silence before it. Short, distinctive sounds work best: a laugh, a shout, a chorus, a catchphrase. Keep it between 10 and 30 seconds; it loops if nobody answers.</p>
    <h2>Videos from other people</h2>
    <p>Saved a clip from a group chat? It works the same way: save the video to your phone first, then open it in the Ringtone Maker. For a sound from social media, only use clips you're allowed to use.</p>`,
    faq: [
      ['Can I use a video I downloaded from social media?', 'Only use videos you made yourself or have permission to use, and respect copyright.'],
      ['Why is my ringtone too quiet?', 'Turn on Auto loudness or raise Volume in Effects before converting.'],
      ['Can I use a WhatsApp video?', 'Yes. Save it to your phone from the chat (Share → Save), then open it in the Ringtone Maker.'],
      ['What if the video is very long?', 'MeloCut only uses the part you select, up to 40 seconds. How big a video can be depends on your device and browser; very long videos work best on a computer.'],
    ],
  },
  {
    path: 'guides/make-ringtone', crumb: 'Guides', plain: true, video: RINGTONE_VIDEO,
    title: `How to Make a Song Your Ringtone on iPhone and Android | ${NAME}`,
    description: 'Make any song your ringtone in 2 minutes, free: pick the best part, download it and set it on iPhone (Files → Use as Ringtone) or Android.',
    h1: 'How to make a song your ringtone',
    lead: 'Any song, any phone, free and in about two minutes. First make the ringtone, then set it.',
    content: `
    <div class="callout answer"><p><strong>Short answer:</strong> open a free ringtone maker like the <a href="/ringtone-maker/">MeloCut Ringtone Maker</a>, pick your song, select the best part (under 30 seconds) and download it. On iPhone, open the file in Files and tap <strong>Share → Use as Ringtone</strong>. On Android, go to <strong>Settings → Sound → Phone ringtone</strong> and add the file.</p></div>
    <h2>Step 1: Make the ringtone</h2>
    <ol class="guide-steps">
      <li>Open the <a href="/ringtone-maker/">Ringtone Maker</a> in Safari or Chrome. No app or account needed.</li>
      <li>Tap <strong>Choose a file</strong> and pick a song, or a video from your gallery.</li>
      <li>Drag on the waveform to select the part you want, usually just before the chorus. The first 29 seconds are selected for you.</li>
      <li>Choose <strong>M4R</strong> for iPhone or <strong>MP3</strong> for Android, press <strong>Make ringtone</strong>, then <strong>Download</strong>.</li>
    </ol>
    <h2>Step 2: Set it on your phone</h2>
    <h3>iPhone (iOS 26 or newer)</h3>
    <ol class="guide-steps">
      <li>Open <strong>Files → Downloads</strong> and tap the ringtone.</li>
      <li>Tap <strong>Share → Use as Ringtone</strong>. Done.</li>
    </ol>
    <p>Older iPhone, or the option is missing? See <a href="/guides/iphone-ringtone/">set any song as your iPhone ringtone</a> (GarageBand and fixes).</p>
    <h3>Android</h3>
    <ol class="guide-steps">
      <li>Open <strong>Settings → Sound &amp; vibration → Phone ringtone</strong>.</li>
      <li>Tap <strong>+</strong>, <strong>My sounds</strong> or <strong>Add ringtone</strong> and pick the file from Downloads.</li>
    </ol>
    <p>On a Samsung phone the menu names are different: see <a href="/guides/samsung-ringtone/">custom ringtone on Samsung</a>.</p>
    <h2>Tips for a good ringtone</h2>
    <ol class="guide-steps">
      <li><strong>Start on the hook.</strong> You often hear only the first 2 seconds before you answer, so skip quiet intros.</li>
      <li><strong>Keep it short.</strong> 15 to 29 seconds is plenty; it loops until you pick up.</li>
      <li><strong>Leave the fades on</strong> so it doesn't start or stop abruptly.</li>
      <li><strong>Too quiet?</strong> Turn up Volume in Effects before you download.</li>
    </ol>
    <h2>More ideas</h2>
    <p>Give one person their own sound with a <a href="/guides/contact-ringtone/">contact ringtone</a>, use <a href="/guides/voice-ringtone/">your own voice</a>, wake up to it with a <a href="/guides/custom-alarm-sound/">custom alarm</a>, use a sound from your own clips with <a href="/guides/ringtone-from-video/">a ringtone from a video</a>, or make a <a href="/guides/make-slowed-reverb/">slowed + reverb</a> version first for a softer ringtone.</p>`,
    faq: [
      ['How do I make a song my ringtone for free?', 'Use a free online ringtone maker like MeloCut: pick the song, select up to 30 seconds and download it, then set it in your phone\'s sound settings (Android) or with Files → Share → Use as Ringtone (iPhone).'],
      ['Can I make a ringtone without an app?', 'Yes. MeloCut works in Safari and Chrome, so there is nothing to install, and iOS 26 can set the ringtone straight from the Files app.'],
      ['How long can a ringtone be?', 'For the iPhone Files app method, under 30 seconds. With GarageBand or a computer, up to 40 seconds. Android has no strict limit.'],
      ['Can I use a song from Spotify or Apple Music?', 'No. Streaming songs are copy-protected and cannot be edited. Use song files you own, or a sound from your own videos.'],
      ['Which format do I need?', 'M4R for iPhone (MP3 also works with the Files app method) and MP3 for Android.'],
    ],
  },
  {
    path: 'guides/ringtone-not-showing-iphone', crumb: 'Guides', plain: true,
    title: `Custom Ringtone Not Showing on iPhone? 7 Fixes | ${NAME}`,
    description: 'Your custom ringtone is missing from the iPhone list, or Use as Ringtone does not appear? Here are the 7 usual causes and how to fix each one.',
    h1: 'Custom ringtone not showing on iPhone? 7 fixes',
    lead: 'Made a ringtone but it is not in the list, or the Use as Ringtone button is missing? It is almost always one of these.',
    content: `
    <div class="callout answer"><p><strong>Short answer:</strong> the ringtone is usually too long (it must be under 30 seconds for the Files app), from Apple Music (copy-protected), not fully downloaded, or your iPhone runs an iOS version older than 26. Fix the cause below and add it again.</p></div>
    <h2>The 7 usual causes</h2>
    <ol class="guide-steps">
      <li><strong>It's 30 seconds or longer.</strong> The Files app only accepts sounds under 30 seconds. Open the song again in the <a href="/ringtone-maker/">Ringtone Maker</a>: it selects 29 seconds for you.</li>
      <li><strong>Your iPhone is older than iOS 26.</strong> "Use as Ringtone" only exists on iOS 26 and newer. Check in Settings → General → About. On older versions use GarageBand (see <a href="/guides/iphone-ringtone/">the iPhone ringtone guide</a>).</li>
      <li><strong>You looked in the wrong menu.</strong> In the Share sheet, scroll the list of actions to the bottom, or tap <strong>More</strong>. It can be below Save to Files and Add Tags.</li>
      <li><strong>The song is from Apple Music or another streaming app.</strong> Those songs are copy-protected and can never become ringtones. Use a song file you own, or a sound from your own video.</li>
      <li><strong>The download didn't finish.</strong> Open the file in Files and play it. If it doesn't play, download it again and wait for Safari's download arrow to finish.</li>
      <li><strong>Wrong file type.</strong> Use M4R, M4A or MP3. Renaming a file's extension doesn't convert it: make a real M4R with <a href="/mp3-to-m4r/">MP3 to M4R</a>.</li>
      <li><strong>Copied from a computer, but it's over 40 seconds or not M4R.</strong> Ringtones synced with Finder or iTunes must be M4R and at most 40 seconds.</li>
    </ol>
    <h2>Still missing?</h2>
    <p>Close the Files app completely and open it again, or restart the iPhone. Then add the ringtone once more with <strong>Share → Use as Ringtone</strong> and look in <strong>Settings → Sounds &amp; Haptics → Ringtone</strong>, at the top of the list.</p>`,
    faq: [
      ['Why is Use as Ringtone not showing on my iPhone?', 'It needs iOS 26 or newer and a sound under 30 seconds. Also scroll to the bottom of the Share sheet or tap More.'],
      ['Where do custom ringtones appear?', 'At the top of Settings → Sounds & Haptics → Ringtone, above the built-in tones.'],
      ['Can I use a TikTok or Instagram sound?', 'Only sounds you are allowed to use. Save your own video, then open it in the Ringtone Maker.'],
    ],
  },
  {
    path: 'guides/custom-alarm-sound', crumb: 'Guides', plain: true,
    title: `How to Set a Song as Your Alarm on iPhone and Android | ${NAME}`,
    description: 'Wake up to your own song: set a custom alarm sound on iPhone (Clock → Sound) and Android (Clock → Alarm sound). Make the sound free, step by step.',
    h1: 'How to set a song as your alarm',
    lead: 'Wake up to a song you actually like. Make a short clip of it, then pick it as your alarm sound.',
    content: `
    <div class="callout answer"><p><strong>Short answer:</strong> make a clip of the song with the <a href="/ringtone-maker/">Ringtone Maker</a> and add it to your phone like a ringtone. Then iPhone: <strong>Clock → Alarms → the alarm → Sound</strong>. Android: <strong>Clock → the alarm → Alarm sound → add your file</strong>.</p></div>
    <h2>Step 1: Make the alarm sound</h2>
    <ol class="guide-steps">
      <li>Open the <a href="/ringtone-maker/">Ringtone Maker</a> and pick the song.</li>
      <li>Select a part that starts gently. Leave <strong>Fade in</strong> on so it doesn't jolt you awake.</li>
      <li>Download it: M4R for iPhone, MP3 for Android.</li>
    </ol>
    <h2>iPhone</h2>
    <ol class="guide-steps">
      <li>Add the sound to your iPhone first: on iOS 26, open it in Files → <strong>Share → Use as Ringtone</strong> (see <a href="/guides/iphone-ringtone/">the iPhone guide</a> for older versions).</li>
      <li>Open <strong>Clock → Alarms</strong> and tap the alarm (or + for a new one).</li>
      <li>Tap <strong>Sound</strong>. Your custom sound is listed at the top of the ringtones. Pick it and tap Save.</li>
    </ol>
    <p>Want to change it back to your old ringtone afterwards? Setting the sound as your ringtone is not required: it only has to be in the list.</p>
    <h2>Android</h2>
    <ol class="guide-steps">
      <li>Open the <strong>Clock</strong> app and tap the alarm.</li>
      <li>Tap the alarm sound (a bell icon, or <strong>Alarm sound</strong> on Samsung).</li>
      <li>Choose <strong>Your sounds → Add new</strong>, or tap <strong>+</strong> on Samsung, and pick the file from Downloads.</li>
    </ol>
    <h2>Tips for a better alarm</h2>
    <p>Pick a calm part, maybe a <a href="/guides/make-slowed-reverb/">slowed + reverb</a> version, and keep it 20 to 30 seconds; it loops until you stop it. If you sleep deeply, raise Volume in Effects before downloading.</p>`,
    faq: [
      ['Can I use any song as an alarm on iPhone?', 'Yes, as long as you have the song as a file. Streaming songs are protected, so make the clip from a file you own.'],
      ['Will the alarm sound change my ringtone?', 'No. Adding the sound puts it in the list; you choose separately what the ringtone and each alarm use.'],
    ],
  },
  {
    path: 'guides/custom-text-tone', crumb: 'Guides', plain: true,
    title: `How to Set a Custom Text Tone or Notification Sound | ${NAME}`,
    description: 'Use your own sound for texts and notifications on iPhone and Android. Make a short sound for free, then set it in Sounds settings. Step by step.',
    h1: 'How to set a custom text tone or notification sound',
    lead: 'A short, recognizable sound for messages, made from any song, voice clip or video.',
    content: `
    <div class="callout answer"><p><strong>Short answer:</strong> cut a 1 to 3 second sound with the <a href="/ringtone-maker/">Ringtone Maker</a> and add it to your phone like a ringtone. iPhone: <strong>Settings → Sounds &amp; Haptics → Text Tone</strong>. Android: <strong>Settings → Sound &amp; vibration → Default notification sound</strong>.</p></div>
    <h2>Step 1: Make a short sound</h2>
    <ol class="guide-steps">
      <li>Open the <a href="/ringtone-maker/">Ringtone Maker</a> and pick your song, voice memo or video.</li>
      <li>Select <strong>1 to 3 seconds</strong>: a word, a beat, a laugh. Long notification sounds get annoying fast.</li>
      <li>Shorten the fades in Effects so the sound starts right away, then download it.</li>
    </ol>
    <h2>iPhone</h2>
    <ol class="guide-steps">
      <li>Add it to the iPhone: on iOS 26, Files → <strong>Share → Use as Ringtone</strong>, then switch your ringtone back if you only want it for texts.</li>
      <li>Open <strong>Settings → Sounds &amp; Haptics → Text Tone</strong> and pick your sound at the top of the list.</li>
      <li>For one person only: <strong>Contacts → the person → Edit → Text Tone</strong>.</li>
    </ol>
    <h2>Android</h2>
    <ol class="guide-steps">
      <li>Open <strong>Settings → Sound &amp; vibration → Default notification sound</strong> (Samsung: <em>Notification sound</em>).</li>
      <li>Tap <strong>My sounds</strong> or <strong>+</strong> and pick the file.</li>
      <li>Apps like WhatsApp have their own sound settings inside the app as well.</li>
    </ol>
    <h2>The best settings for a short sound</h2>
    <p>The Ringtone Maker is set up for ringtones: it selects the first 29 seconds and adds a 1 second fade in and a 2 second fade out. For a text tone, change three things:</p>
    <ul>
      <li><strong>Type the times.</strong> Instead of dragging on the waveform, type exact times in the <strong>Start</strong> and <strong>End</strong> boxes, for example a start of 0:42 and an end of 0:44. Press <strong>Play original</strong> to check.</li>
      <li><strong>Fades:</strong> open <strong>Effects &amp; filters</strong>, set <strong>Fade in</strong> to off and <strong>Fade out</strong> to 0.5 s. A long fade in swallows the first beat, and on a 2 second clip most of the sound would be fading.</li>
      <li><strong>Loudness:</strong> short clips from videos are often quiet. Turn on <strong>Auto loudness</strong>, or raise <strong>Volume</strong> a little.</li>
    </ul>
    <p>Then choose <strong>M4R</strong> for iPhone or <strong>MP3</strong> for Android, press <strong>Make ringtone</strong> and download it.</p>
    <h2>Ideas that work</h2>
    <ul>
      <li>A friend saying your name, recorded with the <a href="/voice-recorder/">Voice Recorder</a>. After you download it, tap <strong>Make it a ringtone</strong> to open it straight in the Ringtone Maker.</li>
      <li>The first note of a song's chorus, or a drum hit.</li>
      <li>A laugh or a catchphrase from one of your own videos (see <a href="/guides/ringtone-from-video/">make a ringtone from a video</a>).</li>
      <li>A funny version of your voice made with the <a href="/voice-changer/">Voice Changer</a>.</li>
    </ul>
    <h2>The sound doesn't show up</h2>
    <ol class="guide-steps">
      <li><strong>iPhone:</strong> the sound must be added first, with <strong>Share → Use as Ringtone</strong> (iOS 26 and newer) or GarageBand on older iPhones. If it is still missing, see <a href="/guides/ringtone-not-showing-iphone/">ringtone not showing on iPhone</a>.</li>
      <li><strong>Android:</strong> check that the download finished by playing it in <strong>Files → Downloads</strong>. On many phones, moving the file to the <strong>Notifications</strong> folder in internal storage makes it appear in the list. Menu names may differ slightly by phone and Android version.</li>
      <li><strong>Samsung:</strong> the steps are the same as for a ringtone, under <strong>Settings → Sounds and vibration → Notification sound</strong>. The <a href="/guides/samsung-ringtone/">Samsung guide</a> has the details.</li>
    </ol>
    <p>Want a longer sound for calls or the morning? See <a href="/guides/make-ringtone/">make a song your ringtone</a> or <a href="/guides/custom-alarm-sound/">set a song as your alarm</a>.</p>`,
    faq: [
      ['How long should a text tone be?', '1 to 3 seconds. Anything longer is cut off or becomes annoying.'],
      ['Can I have a different sound for one contact?', 'Yes. On iPhone set it in the contact under Text Tone. On many Android phones you can set it per conversation in the Messages app.'],
      ['Why is there a pause before my text tone plays?', 'The selection starts before the sound, or Fade in is still on. Move the Start a little later, set Fade in to off and download it again.'],
      ['Can I use my own voice as a notification sound?', 'Yes. Record it with the Voice Recorder, open it in the Ringtone Maker, keep 1 to 3 seconds and add it like any other sound.'],
    ],
  },
  {
    path: 'guides/change-ringtone-back', crumb: 'Guides', plain: true,
    title: `How to Change Your Ringtone Back to Default | ${NAME}`,
    description: 'Switch back to the original ringtone on iPhone or Android, reset a contact ringtone, and remove custom ringtones you no longer use. Step by step.',
    h1: 'How to change your ringtone back to default',
    lead: 'Tired of your custom ringtone? Here is how to go back, on iPhone and Android.',
    content: `
    <div class="callout answer"><p><strong>Short answer:</strong> iPhone: <strong>Settings → Sounds &amp; Haptics → Ringtone</strong> and pick the tone marked <strong>(Default)</strong>. Android: <strong>Settings → Sound &amp; vibration → Phone ringtone</strong> and pick the default tone.</p></div>
    <h2>iPhone</h2>
    <ol class="guide-steps">
      <li>Open <strong>Settings → Sounds &amp; Haptics → Ringtone</strong>.</li>
      <li>Scroll to the built-in ringtones and tap the one marked <strong>(Default)</strong>, or any other you like.</li>
      <li>A contact still plays the old sound? Open <strong>Contacts → the person → Edit → Ringtone</strong> and choose <strong>Default</strong>.</li>
    </ol>
    <h2>Android</h2>
    <ol class="guide-steps">
      <li>Open <strong>Settings → Sound &amp; vibration → Phone ringtone</strong> (Samsung: <em>Sounds and vibration → Ringtone</em>).</li>
      <li>Pick the phone's original tone; it is usually at the top or marked as default.</li>
      <li>For a contact: open the contact → <strong>⋮ → Set ringtone</strong> (or Edit → View more → Ringtone on Samsung) → Default.</li>
    </ol>
    <p>Two SIM cards on a Samsung? Under <strong>Ringtone</strong>, pick <strong>SIM 1</strong> or <strong>SIM 2</strong> first: each one keeps its own ringtone, so you may need to reset both.</p>
    <h2>Text tones, notifications and alarms</h2>
    <p>Changing the ringtone doesn't touch your other sounds. If you set a custom sound for those too, reset each one:</p>
    <ul>
      <li><strong>iPhone text tone:</strong> <strong>Settings → Sounds &amp; Haptics → Text Tone</strong>, then a built-in tone (the original is usually marked <strong>(Default)</strong>). For one person: <strong>Contacts → the person → Edit → Text Tone → Default</strong>.</li>
      <li><strong>Android notifications:</strong> <strong>Settings → Sound &amp; vibration → Default notification sound</strong> (Samsung: <em>Sounds and vibration → Notification sound</em>).</li>
      <li><strong>Alarms:</strong> each alarm has its own sound. iPhone: <strong>Clock → Alarms → the alarm → Sound</strong>. Android: <strong>Clock → the alarm → the alarm sound</strong>. Pick a built-in tone.</li>
      <li><strong>WhatsApp and other apps:</strong> they have their own sound settings inside the app, so change them there.</li>
    </ul>
    <p>Menu names may differ slightly by phone and software version.</p>
    <h2>It still plays the old ringtone</h2>
    <ol class="guide-steps">
      <li><strong>Only for some callers?</strong> Those contacts have their own ringtone. Reset it in the contact as shown above.</li>
      <li><strong>Only for WhatsApp, Telegram or other app calls?</strong> App calls can use the app's own sound. Check the app's settings.</li>
      <li><strong>Deleted the file on Android and now it's silent or odd?</strong> Open the ringtone setting again and pick a built-in tone, so the phone isn't pointing at a file that no longer exists.</li>
      <li><strong>Still the same?</strong> Restart the phone, then check the setting once more.</li>
    </ol>
    <h2>Removing old custom ringtones</h2>
    <p>An unused custom ringtone does no harm in the list. Ringtones made with GarageBand can be removed in GarageBand: long-press any song → <strong>Share → Ringtone → Your Ringtones → Edit</strong>. On Android, delete the file from <strong>Files → Ringtones</strong> or Downloads.</p>
    <h2>Keep it for later</h2>
    <p>On iPhone, custom ringtones stay at the top of the Ringtone list after you switch back, so you can pick them again any time. Want something in between, like your favorite song for one person only? The <a href="/guides/contact-ringtone/">contact ringtone guide</a> shows how.</p>
    <p>Want a new one instead? <a href="/guides/make-ringtone/">Make a song your ringtone</a> in about two minutes. A shorter, quieter tone is often the sweet spot: in the <a href="/ringtone-maker/">Ringtone Maker</a>, lower <strong>Volume</strong> under Effects &amp; filters before you download.</p>`,
    faq: [
      ['What is the default iPhone ringtone called?', 'It is the tone marked (Default) in the Ringtone list. On recent iPhones that is Reflection.'],
      ['Does changing my ringtone reset contact ringtones?', 'No. Contacts with their own ringtone keep it until you change it in the contact.'],
      ['Does switching back delete my custom ringtone?', 'No. It stays in the list, so you can choose it again later. Delete it only if you want it gone.'],
      ['How do I change my text tone back to default?', 'iPhone: Settings → Sounds & Haptics → Text Tone, then a built-in tone (the original is usually marked Default). Android: Settings → Sound & vibration → Default notification sound.'],
    ],
  },
  {
    path: 'guides/voice-ringtone', crumb: 'Guides', plain: true,
    title: `How to Make Your Own Voice a Ringtone, Free | ${NAME}`,
    description: 'Record your voice, your kids or a funny line and turn it into a ringtone for iPhone or Android. Clean up the noise, make it louder, set it. Free.',
    h1: 'How to make your own voice a ringtone',
    lead: "Your kid shouting \"Daddy, pick up!\", your own catchphrase or a funny line from a friend. Here's how to turn a recording into a ringtone.",
    content: `
    <div class="callout answer"><p><strong>Short answer:</strong> record it with Voice Memos (iPhone) or Recorder (Android), open the recording in the <a href="/ringtone-maker/">Ringtone Maker</a>, select the line, turn on Auto loudness and AI noise removal, download it and set it as your ringtone.</p></div>
    <h2>Step 1: Record it</h2>
    <ol class="guide-steps">
      <li>Use <strong>Voice Memos</strong> on iPhone or the <strong>Recorder</strong> app on Android. Hold the phone a hand's width away and record in a quiet room.</li>
      <li>Say it a few times, so you can pick the best take.</li>
      <li>iPhone: tap the memo → <strong>⋯ → Save to Files</strong>.</li>
    </ol>
    <h2>Step 2: Make the ringtone</h2>
    <ol class="guide-steps">
      <li>Open the recording in the <a href="/ringtone-maker/">Ringtone Maker</a>.</li>
      <li>Select only the best take. Start right on the first word: you often hear just the first two seconds.</li>
      <li>Open <strong>Effects</strong> and turn on <strong>Auto loudness</strong> and <strong>AI noise removal</strong>. Phone recordings are quiet and a ringtone has to cut through.</li>
      <li>Download it: M4R for iPhone, MP3 for Android.</li>
    </ol>
    <h2>Step 3: Set it</h2>
    <p>iPhone (iOS 26): Files → <strong>Share → Use as Ringtone</strong>. Android: <strong>Settings → Sound → Phone ringtone → +</strong>. Full steps in <a href="/guides/make-ringtone/">make a song your ringtone</a>. Put it on one person only with a <a href="/guides/contact-ringtone/">contact ringtone</a>.</p>
    <h2>Ideas</h2>
    <p>A kid's voice for a parent, a partner's laugh, a pet, a voice note from a grandparent, or a friend's catchphrase for their contact. For a funny one, run it through the <a href="/voice-changer/">voice changer</a> first: a chipmunk or robot version of your own voice. Record people only with their permission.</p>`,
    faq: [
      ['Can I make a ringtone from a WhatsApp voice note?', 'Yes. Save it from WhatsApp first (see the WhatsApp voice guide), then open it in the Ringtone Maker.'],
      ['My voice ringtone is too quiet. What can I do?', 'Turn on Auto loudness, or raise Volume in Effects, before downloading.'],
    ],
  },
  {
    path: 'guides/change-your-voice', crumb: 'Guides', plain: true,
    title: `How to Change Your Voice in a Recording or Video, Free | ${NAME}`,
    description: 'Make your voice sound like a chipmunk, a robot, a monster or a deep movie voice in a voice memo, voice note or video. Free, on your phone, step by step.',
    h1: 'How to change your voice in a recording',
    lead: 'Chipmunk, robot, monster or a deep movie-trailer voice, from any voice memo, voice note or video, in about a minute.',
    content: `
    <h2>Step 1: Record or find the clip</h2>
    <ol class="guide-steps">
      <li><strong>iPhone:</strong> record in <strong>Voice Memos</strong>, then tap the memo → <strong>⋯ → Save to Files</strong>.</li>
      <li><strong>Android:</strong> record with the <strong>Recorder</strong> app; recordings are in Files → Recordings.</li>
      <li><strong>A video works too:</strong> pick it straight from your gallery. <strong>A WhatsApp voice note?</strong> Save it first (see <a href="/guides/whatsapp-voice-to-mp3/">WhatsApp voice to MP3</a>).</li>
    </ol>
    <h2>Step 2: Pick a voice</h2>
    <ol class="guide-steps">
      <li>Open the <a href="/voice-changer/">Voice Changer</a> and choose your file. <strong>Chipmunk</strong> is already on.</li>
      <li>Tap another voice under Effects: <strong>Deep voice</strong>, <strong>Monster</strong>, <strong>Robot</strong>, <strong>Alien</strong>, <strong>Telephone</strong> or <strong>Echo</strong>.</li>
      <li>Press <strong>Play with effects</strong> to hear it before saving.</li>
    </ol>
    <h2>Step 3: Save and share it</h2>
    <p>Press <strong>Change voice</strong>, then <strong>Download</strong>, and send it with <strong>Send to a friend</strong>. To post it on TikTok or Reels as a video, open the result in <a href="/audio-to-video/">Song to Video</a>. Want it as a ringtone? Open the file in the <a href="/ringtone-maker/">Ringtone Maker</a> (see <a href="/guides/voice-ringtone/">your voice as a ringtone</a>).</p>
    <h2>Make it sound better</h2>
    <ol class="guide-steps">
      <li><strong>Higher or lower:</strong> move the <strong>Pitch</strong> slider. +8 is a classic chipmunk, -5 a deep voice, -9 a monster.</li>
      <li><strong>Noisy recording:</strong> turn on <strong>AI noise removal</strong> as well, so the effect sounds clean.</li>
      <li><strong>Too quiet:</strong> turn on <strong>Auto loudness</strong>.</li>
    </ol>
    <h2>Use it kindly</h2>
    <p>Voice effects are for fun, privacy and creativity. Don't use them to impersonate a real person or to trick someone.</p>`,
    faq: [
      ['How do I make a chipmunk voice for free?', 'Open your recording in the MeloCut Voice Changer: Chipmunk is already selected. Press Preview, then Change voice and Download.'],
      ['Can I change my voice in a video?', 'Yes. Open the video and MeloCut changes its sound. You get an audio file back, not a new video.'],
      ['Does it work on iPhone?', 'Yes, in Safari, with recordings from Voice Memos, Files or your photo library. No app needed.'],
    ],
  },
  {
    path: 'guides/iphone-ringtone', crumb: 'Guides', plain: true, video: RINGTONE_VIDEO,
    title: `Set Any Song as Your iPhone Ringtone, No Computer | ${NAME}`,
    description: 'Set any song as your iPhone ringtone without a computer or iTunes. The new iOS 26 Files app method in four taps, plus GarageBand for older iPhones. Free.',
    h1: 'How to set any song as your iPhone ringtone',
    lead: "No computer, no iTunes and no paid app. On iOS 26 it takes four taps from the Files app, and older iPhones can do it with GarageBand.",
    content: `
    <div class="callout"><p>First make the ringtone: pick the best part of your song. It takes about 30 seconds.</p><a class="btn sm" href="/ringtone-maker/">Open Ringtone Maker</a></div>
    <h2>Step 1: Make the ringtone</h2>
    <ol class="guide-steps">
      <li>Open the <a href="/ringtone-maker/">Ringtone Maker</a> in Safari and choose your song from Files, Photos or Music downloads.</li>
      <li>Drag on the waveform to pick the part you want. <strong>Keep it under 30 seconds</strong>; the first 29 seconds are selected for you.</li>
      <li>Leave the format on <strong>M4R</strong> (MP3 works too), press <strong>Make ringtone</strong>, then <strong>Download</strong>. The file is saved in the <strong>Files</strong> app, in <strong>Downloads</strong>.</li>
    </ol>
    <h2>Step 2: Set it (iOS 26 and newer)</h2>
    <ol class="guide-steps">
      <li>Open the <strong>Files</strong> app → <strong>Browse</strong> → <strong>Downloads</strong> and tap your ringtone so it opens.</li>
      <li>Tap the <strong>Share</strong> button (the square with an arrow pointing up).</li>
      <li>Tap <strong>Use as Ringtone</strong>. If you don't see it, scroll the list of actions to the bottom or tap <strong>More</strong>.</li>
      <li>Settings opens with your new ringtone selected. You'll also find it in <strong>Settings → Sounds &amp; Haptics → Ringtone</strong>.</li>
    </ol>
    <p>Not sure which version you have? Open <strong>Settings → General → About → iOS Version</strong>.</p>
    <h2>Step 2 on older iPhones (GarageBand)</h2>
    <ol class="guide-steps">
      <li>Install <strong>GarageBand</strong> from the App Store (free, made by Apple) and open it. Start any instrument, for example Audio Recorder.</li>
      <li>Tap the <strong>tracks view</strong> button, then the <strong>loop</strong> icon in the top right → <strong>Files</strong> → <strong>Browse items from the Files app</strong>, and pick your ringtone.</li>
      <li>Drag it onto the track, then tap the <strong>⌄</strong> arrow in the top left → <strong>My Songs</strong>.</li>
      <li>Long-press the song → <strong>Share</strong> → <strong>Ringtone</strong> → <strong>Export</strong> → <strong>Use sound as… Standard Ringtone</strong>.</li>
    </ol>
    <h2>"Use as Ringtone" is missing or doesn't work</h2>
    <ol class="guide-steps">
      <li><strong>The file is too long.</strong> The Files app only accepts sounds under 30 seconds. Open it in the Ringtone Maker again and select a shorter part.</li>
      <li><strong>It's an Apple Music song.</strong> Songs from an Apple Music subscription are copy-protected and can't be used. Use a song file you own, or a sound from your own videos.</li>
      <li><strong>The file didn't finish downloading.</strong> Download it again and wait for the blue arrow in Safari's address bar to finish.</li>
      <li><strong>Still nothing?</strong> Close the Files app completely and open it again, or use the GarageBand method above. More fixes: <a href="/guides/ringtone-not-showing-iphone/">ringtone not showing on iPhone</a>.</li>
    </ol>
    <h2>Set it for one person only</h2>
    <p>Open <strong>Contacts</strong>, pick the person, tap <strong>Edit</strong> → <strong>Ringtone</strong> and choose your new sound. The <a href="/guides/contact-ringtone/">contact ringtone guide</a> has the steps for Android too.</p>`,
    faq: [
      ['Can I set a ringtone on iPhone without a computer?', 'Yes. On iOS 26 and newer, open the file in the Files app and tap Share → Use as Ringtone. On older versions, use GarageBand.'],
      ['How long can an iPhone ringtone be?', 'Under 30 seconds for the Files app method. GarageBand and a computer allow up to 40 seconds.'],
      ['Do I need an M4R file?', 'Not for the Files app method, MP3 works too. M4R is needed only if you copy the ringtone from a computer.'],
      ['Can I use a song from Apple Music?', 'No. Apple Music songs are copy-protected, so iPhone won\'t use them as ringtones. Songs you bought or own as files work.'],
      ['Is it free?', `Yes. The ${NAME} Ringtone Maker is free with no watermark, and the Files app and GarageBand are free too.`],
    ],
  },
  {
    path: 'guides/samsung-ringtone', crumb: 'Guides', plain: true,
    title: `How to Set a Custom Ringtone on Samsung Galaxy | ${NAME}`,
    description: 'Set any song as your ringtone on a Samsung Galaxy: make the ringtone, then Settings → Sounds and vibration → Ringtone → +. Also per contact and dual SIM.',
    h1: 'How to set a custom ringtone on Samsung',
    lead: 'Any Samsung Galaxy phone can use your own song as a ringtone. Make the ringtone first, then it takes a few taps in Settings.',
    content: `
    <div class="callout"><p>Make the ringtone first. Pick the best part of a song in about 30 seconds.</p><a class="btn sm" href="/ringtone-maker/">Open Ringtone Maker</a></div>
    <h2>Step 1: Make the ringtone</h2>
    <ol class="guide-steps">
      <li>Open the <a href="/ringtone-maker/">Ringtone Maker</a> in Chrome or Samsung Internet and choose your song.</li>
      <li>Drag on the waveform to pick the part you want, then choose <strong>MP3</strong>.</li>
      <li>Press <strong>Make ringtone</strong>, then <strong>Download</strong>. It's saved in <strong>My Files → Downloads</strong>.</li>
    </ol>
    <h2>Step 2: Set it as your ringtone</h2>
    <ol class="guide-steps">
      <li>Open <strong>Settings</strong> → <strong>Sounds and vibration</strong> → <strong>Ringtone</strong>.</li>
      <li>If you have two SIM cards, pick <strong>SIM 1</strong> or <strong>SIM 2</strong>.</li>
      <li>Tap the <strong>+</strong> at the top right of the list.</li>
      <li>Find your file (look in <strong>Downloads</strong> or under <strong>Audio</strong>), tap it and tap <strong>Done</strong>.</li>
    </ol>
    <h2>Only for one contact</h2>
    <ol class="guide-steps">
      <li>Open <strong>Contacts</strong> and tap the person.</li>
      <li>Tap <strong>Edit</strong>, then <strong>View more</strong> at the bottom.</li>
      <li>Tap <strong>Ringtone</strong>, then <strong>+</strong>, pick your file and save.</li>
    </ol>
    <h2>As a notification sound</h2>
    <p>Go to <strong>Settings → Sounds and vibration → Notification sound</strong> and add your file the same way. Keep notification sounds short: 1 to 3 seconds works best. The <a href="/audio-cutter/">audio cutter</a> can trim a sound that short.</p>
    <h2>The song doesn't show up in the list</h2>
    <ol class="guide-steps">
      <li>Check that the download finished: open <strong>My Files → Downloads</strong> and play it.</li>
      <li>Restart the Settings app, or the phone, so it scans for new sounds.</li>
      <li>Move the file to the <strong>Ringtones</strong> folder in My Files (Internal storage → Ringtones). Files there always show up.</li>
    </ol>`,
    faq: [
      ['How long can a Samsung ringtone be?', 'There is no strict limit, but 20 to 30 seconds is plenty. The ringtone loops until you answer.'],
      ['Which format do Samsung phones use?', 'MP3 works on every Samsung phone. M4A and OGG work too.'],
      ['Can I use a different ringtone for each SIM?', 'Yes. Under Ringtone, pick SIM 1 or SIM 2 and set each one separately.'],
    ],
  },
  {
    path: 'guides/contact-ringtone', crumb: 'Guides', plain: true,
    title: `Set a Ringtone for One Contact: iPhone and Android | ${NAME}`,
    description: 'Give one person their own ringtone so you know who is calling. Steps for iPhone, Samsung and Google Pixel and other Android phones.',
    h1: 'How to set a ringtone for one contact',
    lead: "A different sound for your partner, your mom or your boss means you know who's calling before you look at the phone.",
    content: `
    <div class="callout"><p>Want a song or a funny sound for them? Make the ringtone first.</p><a class="btn sm" href="/ringtone-maker/">Open Ringtone Maker</a></div>
    <h2>iPhone</h2>
    <ol class="guide-steps">
      <li>Add your new sound to the iPhone first (see <a href="/guides/iphone-ringtone/">set any song as your iPhone ringtone</a>). It doesn't have to become your main ringtone.</li>
      <li>Open <strong>Contacts</strong> (or Phone → Contacts) and tap the person.</li>
      <li>Tap <strong>Edit</strong> → <strong>Ringtone</strong>, choose the sound and tap <strong>Done</strong>.</li>
      <li>Want their texts to sound different too? Set <strong>Text Tone</strong> on the same screen.</li>
    </ol>
    <h2>Samsung Galaxy</h2>
    <ol class="guide-steps">
      <li>Open <strong>Contacts</strong> and tap the person.</li>
      <li>Tap <strong>Edit</strong> → <strong>View more</strong> → <strong>Ringtone</strong>.</li>
      <li>Tap <strong>+</strong>, pick the file from Downloads and save.</li>
    </ol>
    <h2>Google Pixel and most other Android phones</h2>
    <ol class="guide-steps">
      <li>Open the <strong>Contacts</strong> app and tap the person.</li>
      <li>Tap the <strong>⋮</strong> menu in the top right → <strong>Set ringtone</strong>.</li>
      <li>Choose <strong>My sounds</strong> or scroll to the bottom and tap <strong>Add ringtone</strong>, then pick your file.</li>
    </ol>
    <h2>Ideas that work well</h2>
    <p>A short clip of their favorite song, their laugh from a video (see <a href="/guides/ringtone-from-video/">make a ringtone from a video</a>), or a slowed + reverb version of "your" song. Pick something that's recognizable in the first two seconds, since that's often all you hear.</p>`,
    faq: [
      ['Does a contact ringtone change my main ringtone?', 'No. Everyone else still gets your normal ringtone.'],
      ['Does it work for WhatsApp calls?', 'No, WhatsApp has its own setting: open the chat, tap the name → Notifications (Android) or Sound (iPhone).'],
    ],
  },
  {
    path: 'guides/make-slowed-reverb', crumb: 'Guides', plain: true,
    title: `How to Make Slowed and Reverb Songs, Free on Your Phone | ${NAME}`,
    description: 'Make your own slowed + reverb version of any song on your phone or computer: the speed, pitch and reverb settings that sound right, step by step. Free.',
    h1: 'How to make slowed + reverb songs',
    lead: 'The dreamy, slowed-down sound from TikTok and YouTube takes about a minute to make yourself, for free, right in your browser.',
    content: `
    <h2>Step by step</h2>
    <ol class="guide-steps">
      <li>Open the <a href="/slowed-reverb/">Slowed + Reverb maker</a> and choose a song from your phone or computer.</li>
      <li>The classic settings are already on: speed <strong>0.85×</strong> with reverb. Press <strong>Play with effects</strong> to listen.</li>
      <li>Adjust it to taste (see the settings below), then press <strong>Convert</strong> and <strong>Download</strong> your MP3.</li>
    </ol>
    <h2>Settings that sound right</h2>
    <ol class="guide-steps">
      <li><strong>Speed 0.80 to 0.90×.</strong> Slower than 0.80 starts to sound muddy, faster than 0.90 is barely noticeable.</li>
      <li><strong>Pitch 1 to 3 semitones lower.</strong> This gives the deep, sleepy voice. Leave it at 0 if the singer sounds too dark.</li>
      <li><strong>Reverb 35 to 55%.</strong> Enough to sound like a big room, not so much that the words get lost.</li>
      <li><strong>A little extra bass</strong> (+3 to +6 dB) makes it feel fuller on headphones.</li>
    </ol>
    <h2>Other versions to try</h2>
    <ol class="guide-steps">
      <li><strong>Sped up or nightcore:</strong> speed 1.15 to 1.30× with the pitch raised. Use the <a href="/nightcore-maker/">nightcore maker</a>.</li>
      <li><strong>8D:</strong> the sound circles around your head on headphones. Use the <a href="/8d-audio/">8D audio converter</a>.</li>
      <li><strong>Slowed ringtone:</strong> make your slowed version, then open it in the <a href="/ringtone-maker/">Ringtone Maker</a>.</li>
    </ol>
    <h2>Posting it</h2>
    <p>TikTok, Instagram and YouTube can mute or block songs you don't have the rights to, even slowed down. For your own listening it's fine; for posting, use music you made or are allowed to use, or add the original song from the app's own music library. Need a video file rather than audio? <a href="/audio-to-video/">Song to Video</a> turns your slowed version into an MP4 with a moving sound wave.</p>`,
    faq: [
      ['What speed is slowed + reverb?', 'Usually 0.80 to 0.90 times the original speed, with the pitch 1 to 3 semitones lower.'],
      ['Can I make it on my phone?', 'Yes. The Slowed + Reverb maker works in Safari and Chrome on iPhone and Android, with nothing to install.'],
      ['Is there a watermark?', 'No. The MP3 is yours, with no watermark and no sign-up.'],
    ],
  },
  {
    path: 'guides/remove-vocals', crumb: 'Guides', plain: true,
    title: `How to Remove Vocals from a Song for Free (Karaoke) | ${NAME}`,
    description: 'Remove the singer from a song to make a karaoke or instrumental track, free and in your browser. How it works, what to expect and tips for better results.',
    h1: 'How to remove vocals from a song',
    lead: 'Make a karaoke or instrumental version of a song for free. Here is how, and what results to expect.',
    content: `
    <h2>Step by step</h2>
    <ol class="guide-steps">
      <li>Open the <a href="/vocal-remover/">Vocal Remover</a> and choose a <strong>stereo</strong> studio song from your device.</li>
      <li>The vocal remover is already on. Press <strong>Play with effects</strong> to listen.</li>
      <li>If the bass got too quiet, raise <strong>Bass</strong> in Effects a little.</li>
      <li>Press <strong>Convert</strong> and <strong>Download</strong> your karaoke track.</li>
    </ol>
    <h2>How it works</h2>
    <p>In most studio songs the lead vocal is placed in the middle of the stereo mix, while guitars, keys and backing vocals are spread to the left and right. The vocal remover cancels what's in the middle and keeps the sides. It's fast and runs on your own device, but it isn't AI stem separation, so the results depend on how the song was mixed.</p>
    <h2>What to expect</h2>
    <ol class="guide-steps">
      <li><strong>Works best:</strong> pop, rock and hip-hop studio songs with one lead singer.</li>
      <li><strong>Works less well:</strong> songs with lots of reverb on the voice, live recordings and old mono recordings. ${NAME} warns you when a file is mono.</li>
      <li><strong>Side effect:</strong> bass and kick drum are often in the middle too, so they get quieter. Raising Bass brings some of it back.</li>
    </ol>
    <h2>Tips</h2>
    <p>Start from the best-quality file you have; a 320 kbps MP3 or a WAV gives a cleaner result than a small, compressed file. For practicing, you can also slow the karaoke track down with the <a href="/slow-down-audio/">slow down tool</a> without changing its pitch.</p>`,
    faq: [
      ['Can I remove vocals for free?', `Yes. The ${NAME} Vocal Remover is free, with no sign-up and no watermark.`],
      ['Why can I still hear some of the singer?', 'Reverb and backing vocals are often spread to the sides of the mix, so they stay. It depends on how the song was mixed.'],
      ['Can it remove the music and keep the voice?', 'Not this tool. For cleaning up a voice recording, use the AI Noise Remover instead.'],
    ],
  },
  {
    path: 'guides/cut-song-iphone', crumb: 'Guides', plain: true,
    title: `How to Cut a Song on iPhone, Free and Without an App | ${NAME}`,
    description: 'Trim a song or audio file on your iPhone in Safari: keep the part you want, add a fade and save it as MP3 or M4A. Free, no app, nothing uploaded.',
    h1: 'How to cut a song on iPhone',
    lead: "iPhones have no built-in way to trim a song. Here's how to do it in Safari in about a minute, with no app to install.",
    content: `
    <div class="callout"><p>Ready to cut? The audio cutter opens right in Safari.</p><a class="btn sm" href="/audio-cutter/">Open Audio Cutter</a></div>
    <h2>Step by step</h2>
    <ol class="guide-steps">
      <li>Open the <a href="/audio-cutter/">Audio Cutter</a> in Safari and tap <strong>Choose a file or drop it here</strong>. Pick the song from <strong>Files</strong>, or a video from <strong>Photo Library</strong>.</li>
      <li>The whole song is selected. Drag the two handles on the waveform to the part you want, and tap <strong>Play original</strong> to check where it starts and ends.</li>
      <li>Want to cut a part <em>out</em> instead, like a long intro? Tap <strong>Remove selection</strong>, and the selected part is taken out of the song. <strong>Keep selection</strong> does the opposite.</li>
      <li>For a smooth start and end, open <strong>Effects &amp; filters</strong> and set a short <strong>Fade in</strong> and <strong>Fade out</strong>, 1 to 2 seconds is plenty.</li>
      <li>Choose <strong>MP3</strong> (plays everywhere) or <strong>M4A</strong>, tap <strong>Cut and save</strong>, then <strong>Download</strong>. The file is saved in <strong>Files → Downloads</strong>.</li>
    </ol>
    <h2>Exact times</h2>
    <p>For a precise cut, type the times in the <strong>Start</strong> and <strong>End</strong> boxes, for example <code>1:05.5</code>. That's easier than dragging with a finger on a small screen. Or pinch the waveform with two fingers (or tap <strong>+</strong>) to zoom in, then drag the handles exactly where you want them.</p>
    <h2>Where your songs are on iPhone</h2>
    <ul>
      <li><strong>Downloaded songs and files</strong> from Safari, Mail or WhatsApp are in the <strong>Files</strong> app, usually in <strong>Downloads</strong> or <strong>On My iPhone</strong>.</li>
      <li><strong>Voice Memos:</strong> open the memo, tap the three dots → <strong>Save to Files</strong>, then pick it here. See <a href="/guides/voice-memo-to-mp3/">voice memo to MP3</a>.</li>
      <li><strong>Sound from a video:</strong> pick the video from Photo Library. You get just the audio, cut to the part you choose.</li>
    </ul>
    <h2>If something doesn't work</h2>
    <ul>
      <li><strong>The song is grayed out in the picker:</strong> songs in the Music app and Apple Music are copy-protected and can't be opened by any editor. Use song files you own.</li>
      <li><strong>A file in iCloud Drive won't open:</strong> tap it once in Files so it downloads to the iPhone, then try again.</li>
      <li><strong>Can't find the download:</strong> open Files → Browse → Downloads. In Safari you can also tap the download arrow in the address bar.</li>
    </ul>
    <h2>What to do with the file</h2>
    <ol class="guide-steps">
      <li><strong>Ringtone:</strong> use the <a href="/ringtone-maker/">Ringtone Maker</a> instead, then follow <a href="/guides/iphone-ringtone/">set any song as your iPhone ringtone</a>.</li>
      <li><strong>Send it:</strong> in Files, long-press the file → Share → WhatsApp, Messages or AirDrop.</li>
      <li><strong>Edit it more:</strong> open it again in another tool, for example the <a href="/volume-booster/">volume booster</a> or <a href="/slowed-reverb/">slowed + reverb</a>.</li>
    </ol>`,
    faq: [
      ['Can I cut a song on iPhone without an app?', 'Yes. Open the MeloCut Audio Cutter in Safari, pick the song, drag to the part you want, tap Cut and save and download it.'],
      ['Is it really free?', 'Yes. No sign-up, no watermark and no limit on how many songs you cut.'],
      ['Does cutting lower the quality?', 'Choose 320 kbps MP3 or M4A and it stays very close to the original.'],
      ['Can I cut an Apple Music song?', 'No. Apple Music songs are copy-protected and cannot be opened by any editor. Use song files you own.'],
      ['Is my song uploaded anywhere?', 'No. The song is cut inside Safari on your iPhone and never leaves it.'],
    ],
  },
  {
    path: 'guides/whatsapp-voice-to-mp3', crumb: 'Guides', plain: true,
    title: `How to Save a WhatsApp Voice Message as MP3 | ${NAME}`,
    description: 'Save a WhatsApp voice note from iPhone or Android and convert it to MP3 so it plays anywhere. Step by step, free, and your messages stay on your phone.',
    h1: 'How to save a WhatsApp voice message as MP3',
    lead: "WhatsApp voice notes are .opus files that most players can't open. Here's how to get one out of the chat and turn it into an MP3.",
    content: `
    <h2>1. Get the voice note out of WhatsApp</h2>
    <h3>iPhone</h3>
    <ol class="guide-steps">
      <li>Open the chat and <strong>long-press</strong> the voice message → <strong>Forward</strong>.</li>
      <li>Tap the <strong>Share</strong> button in the bottom right (not the arrow to forward to a chat).</li>
      <li>Choose <strong>Save to Files</strong> and save it, for example in Downloads.</li>
    </ol>
    <h3>Android</h3>
    <ol class="guide-steps">
      <li>Long-press the voice message, then tap the <strong>Share</strong> icon at the top.</li>
      <li>Choose <strong>Files</strong>, <strong>Drive</strong> or another place to save it.</li>
      <li>Or find all your voice notes in the Files app under <em>Android → media → com.whatsapp → WhatsApp → Media → WhatsApp Voice Notes</em>.</li>
    </ol>
    <h2>2. Convert it to MP3</h2>
    <ol class="guide-steps">
      <li>Open <a href="/whatsapp-audio-to-mp3/">WhatsApp Audio to MP3</a> and choose the voice note.</li>
      <li>Press <strong>Convert</strong>, then <strong>Download</strong>. 128 kbps is plenty for speech.</li>
    </ol>
    <h2>Make it clearer</h2>
    <p>Have an .opus or .ogg file from another app? <a href="/opus-to-mp3/">OPUS to MP3</a> and <a href="/ogg-to-mp3/">OGG to MP3</a> work the same way.</p>
    <p>Voice notes recorded outside are often noisy. Open the MP3 in the <a href="/noise-remover/">AI Noise Remover</a> to take out wind and traffic and even out the volume. Telegram voice messages (.ogg) work the same way.</p>`,
    faq: [
      ['Why can\'t I play a WhatsApp voice note on my computer?', 'WhatsApp saves them as .opus files, which many players don\'t support. Converting to MP3 fixes that.'],
      ['Is my voice message uploaded?', 'No. The conversion runs on your own phone or computer, so the message never leaves your device.'],
      ['Can I convert several voice notes into one file?', 'Yes. Convert them, then put them together with the Audio Joiner.'],
    ],
  },
  {
    path: 'guides/extract-audio-from-video', crumb: 'Guides', plain: true,
    title: `How to Get the Audio from a Video: iPhone, Android, PC | ${NAME}`,
    description: 'Extract the sound from any video and save it as MP3: from your iPhone or Android gallery, or a video file on your computer. Free, fast, no upload.',
    h1: 'How to get the audio from a video',
    lead: 'Turn a video from your gallery or computer into an MP3: a song from a concert clip, a speech, a voice message or a sound you love.',
    content: `
    <div class="callout"><p>Works with MP4, MOV, WebM and MKV videos.</p><a class="btn sm" href="/video-to-mp3/">Open Video to MP3</a></div>
    <h2>Step by step</h2>
    <ol class="guide-steps">
      <li>Open <a href="/video-to-mp3/">Video to MP3</a>. On a phone, tap <strong>Choose a file</strong> → <strong>Photo Library</strong> (iPhone) or <strong>Gallery</strong> (Android). On a computer, drop the video on the page.</li>
      <li>Want only part of it? Drag on the waveform to select it. Otherwise the whole sound is used.</li>
      <li>Choose <strong>MP3</strong> and a quality: <strong>320 kbps</strong> for music, <strong>128 kbps</strong> for speech.</li>
      <li>Press <strong>Convert</strong>, then <strong>Download</strong>.</li>
    </ol>
    <h2>Where the file goes</h2>
    <p>iPhone: <strong>Files → Downloads</strong>. Android: <strong>Files → Downloads</strong>. Computer: your <strong>Downloads</strong> folder. The <a href="/guides/find-downloads/">downloads guide</a> has more detail.</p>
    <h2>Tips</h2>
    <ol class="guide-steps">
      <li><strong>By file type:</strong> <a href="/mp4-to-mp3/">MP4 to MP3</a>, <a href="/mov-to-mp3/">MOV to MP3</a> for iPhone videos and screen recordings, and <a href="/webm-to-mp3/">WebM to MP3</a> for browser recordings.</li>
      <li><strong>Too quiet?</strong> Phone videos often are. Turn on <strong>Auto loudness</strong> in Effects before converting.</li>
      <li><strong>Want it as a ringtone?</strong> See <a href="/guides/ringtone-from-video/">make a ringtone from a video</a>.</li>
    </ol>
    <h2>Only use videos you're allowed to</h2>
    <p>Extract audio from videos you made or have permission to use. Downloading other people's music from streaming sites isn't allowed by their terms.</p>`,
    faq: [
      ['How do I extract audio from a video on iPhone?', 'Open Video to MP3 in Safari, choose the video from your Photo Library, then convert and download the MP3. No app needed.'],
      ['Is there a size limit?', 'File limits depend on your device and browser. Computers handle much bigger files than phones, and MeloCut does not accept files over 1 GB. For long videos, use a computer or trim the video first.'],
      ['Is the video uploaded?', 'No. The sound is extracted on your own device, which is also why it is fast.'],
    ],
  },
  {
    path: 'guides/make-8d-audio', crumb: 'Guides', plain: true,
    title: `How to Make 8D Audio from Any Song, Free | ${NAME}`,
    description: 'Make your own 8D audio: the effect where music moves around your head. Settings that sound good, step by step, on your phone or computer. Free.',
    h1: 'How to make 8D audio',
    lead: 'The music slowly circles around your head. It takes one minute to make from any song, and you need headphones to hear it.',
    content: `
    <h2>Step by step</h2>
    <ol class="guide-steps">
      <li>Open the <a href="/8d-audio/">8D Audio converter</a> and choose a song.</li>
      <li>Put on <strong>headphones or earbuds</strong>. On a speaker the effect disappears.</li>
      <li>Press <strong>Play with effects</strong>. The sound should move slowly from one ear to the other.</li>
      <li>Press <strong>Convert</strong> and <strong>Download</strong> your 8D version.</li>
    </ol>
    <h2>How it works</h2>
    <p>8D audio isn't extra dimensions. It slowly pans the music from left to right and back, and adds some reverb so it sounds like a room around you. Your brain hears that as the music moving around your head.</p>
    <h2>Make it sound better</h2>
    <ol class="guide-steps">
      <li><strong>Calm songs work best:</strong> slow songs, lo-fi and ballads. Very busy songs can get messy.</li>
      <li><strong>Less reverb</strong> keeps the vocals clear, <strong>more</strong> makes it dreamier.</li>
      <li><strong>Combine it:</strong> make a <a href="/guides/make-slowed-reverb/">slowed + reverb</a> version first, then turn that into 8D.</li>
    </ol>
    <h2>Settings that sound good</h2>
    <p>The 8D Audio converter opens with the <strong>8D Audio</strong> preset: the <strong>8D audio</strong> switch on and <strong>Reverb</strong> at 20%. Everything else is under <strong>Effects &amp; filters</strong>:</p>
    <ul>
      <li><strong>Reverb 10 to 20%:</strong> clear vocals, good for pop and rap.</li>
      <li><strong>Reverb 30 to 50%:</strong> dreamy and spacious, good for lo-fi and slow songs. Above that, words start to blur.</li>
      <li><strong>Slowed 8D in one go:</strong> keep 8D on and set <strong>Speed</strong> to about 0.85× and <strong>Pitch</strong> to −2 semitones yourself. Don't tap the Slowed + Reverb preset: a preset replaces all the other settings, so 8D would switch off.</li>
      <li><strong>Bass:</strong> +3 to +6 dB adds weight that suits headphones.</li>
    </ul>
    <p>The movement itself is fixed: one full trip from one ear to the other and back takes about 11 seconds, slow enough to feel like the music is circling you. Press <strong>Play with effects</strong> after each change; it plays the first 15 seconds of your selection.</p>
    <h2>The effect isn't working</h2>
    <ol class="guide-steps">
      <li><strong>You're on a speaker.</strong> Phone speakers, laptops and most Bluetooth speakers mix the sides together. Use headphones.</li>
      <li><strong>Mono Audio is on.</strong> This accessibility setting sends the same sound to both ears. iPhone: <strong>Settings → Accessibility → Audio &amp; Visual → Mono Audio</strong>. On Android, look under Accessibility for <em>Mono audio</em>. Names may differ slightly by version.</li>
      <li><strong>Spatial audio is on.</strong> Headphones with spatial audio or head tracking add their own movement. Turn it off for a moment and listen again.</li>
      <li><strong>One earbud only.</strong> You'll just hear the music get louder and softer. Put both in.</li>
      <li><strong>Did you press Play original?</strong> That plays the song without effects. Use <strong>Play with effects</strong>.</li>
    </ol>
    <h2>Share it</h2>
    <p>After you download it, tap <strong>Make it a video</strong> to turn the 8D song into an MP4 for TikTok or Reels with <a href="/audio-to-video/">Song to Video</a>. Tell people to use headphones in the caption. Want more bass on top? The <a href="/guides/bass-boost-song/">bass boost guide</a> has the settings.</p>`,
    faq: [
      ["Why can't I hear the 8D effect?", 'You need headphones or earbuds. On a single speaker both sides mix together and the movement disappears.'],
      ['What is the difference between 8D and 3D audio?', 'They are mostly names for the same idea: panning and reverb that make sound seem to move around you.'],
      ['Can I make the 8D movement faster or slower?', 'No, the speed of the movement is fixed at a slow sweep of about 11 seconds per loop. You can change the reverb, speed, pitch and bass around it.'],
      ['Does 8D audio work on a mono recording?', 'Yes. The 8D switch turns the sound into stereo first, so it still moves between your ears.'],
    ],
  },
  {
    path: 'guides/make-nightcore', crumb: 'Guides', plain: true,
    title: `How to Make Nightcore and Sped Up Songs, Free | ${NAME}`,
    description: 'Make a nightcore or sped up version of any song: the speed and pitch settings that sound right, step by step, on your phone or computer. Free, no watermark.',
    h1: 'How to make nightcore and sped up songs',
    lead: 'The fast, high, energetic version of a song, the opposite of slowed + reverb. Here are the settings that sound right.',
    content: `
    <h2>Step by step</h2>
    <ol class="guide-steps">
      <li>Open the <a href="/nightcore-maker/">Nightcore maker</a> and choose a song.</li>
      <li>The nightcore settings are already on. Press <strong>Play with effects</strong> to listen.</li>
      <li>Adjust it (see below), then <strong>Convert</strong> and <strong>Download</strong> the MP3.</li>
    </ol>
    <h2>Nightcore or sped up?</h2>
    <ol class="guide-steps">
      <li><strong>Nightcore:</strong> speed <strong>1.20 to 1.30×</strong> with the pitch going up too, so voices sound higher and brighter.</li>
      <li><strong>Sped up:</strong> speed <strong>1.15 to 1.25×</strong> but the pitch kept closer to the original, so the singer still sounds like themselves.</li>
    </ol>
    <h2>Tips</h2>
    <p>Songs with a clear beat and a catchy chorus work best. If it gets harsh, lower the <strong>Treble</strong> a little. Want the opposite? See <a href="/guides/make-slowed-reverb/">how to make slowed + reverb songs</a>.</p>
    <h2>The best settings, with real values</h2>
    <p>The Nightcore maker opens at <strong>1.20×</strong> speed and <strong>+3 semitones</strong>. In <strong>Effects &amp; filters</strong>, Speed goes from 0.5× to 2× and Pitch from −12 to +12 semitones, and the two work separately. Good starting points:</p>
    <ul>
      <li><strong>Classic nightcore:</strong> 1.25× and +4 semitones.</li>
      <li><strong>Old-school "tape" sound:</strong> match the pitch to the speed, as if you sped up a record: 1.20× with +3, 1.25× with +4, 1.30× with +5.</li>
      <li><strong>Sped up (TikTok style):</strong> 1.15× and +2, or Pitch at 0 to keep the singer's real voice. The <a href="/speed-up-audio/">Speed Up Audio</a> tool starts with the pitch unchanged.</li>
      <li><strong>Light:</strong> 1.10× and +1 for slow ballads.</li>
    </ul>
    <h2>Why it sounds harsh or like a chipmunk</h2>
    <ol class="guide-steps">
      <li><strong>Voices sound squeaky:</strong> the pitch is too high for this singer. Go down one semitone at a time. High voices need less, deep voices can take more.</li>
      <li><strong>It sounds thin:</strong> raising the pitch moves the bass up too. Add <strong>Bass</strong> +3 to +5 dB.</li>
      <li><strong>Cymbals and "s" sounds hurt:</strong> lower <strong>Treble</strong> to −2 or −3 dB.</li>
      <li><strong>It feels rushed:</strong> drop the speed to 1.15×. Fast songs are already fast.</li>
      <li><strong>It's quieter than other songs:</strong> turn on <strong>Auto loudness</strong>.</li>
    </ol>
    <p>The song also gets shorter: at 1.25× a 3:00 song becomes 2:24. The <strong>With effects</strong> waveform shows the new length before you convert.</p>
    <h2>For TikTok, Reels or a ringtone</h2>
    <p>Drag on the waveform to keep only the best 30 to 60 seconds, then convert. After downloading, tap <strong>Make it a video</strong> for an MP4 with <a href="/audio-to-video/">Song to Video</a>, or <strong>Make it a ringtone</strong>. The <a href="/ringtone-maker/">Ringtone Maker</a> also has a <strong>Nightcore</strong> preset under Effects &amp; filters. A preset resets the other sliders, so set the fades again after tapping it.</p>`,
    faq: [
      ['What speed is nightcore?', 'Usually about 1.2 to 1.3 times the original speed, with the pitch raised as well.'],
      ['Can I make a sped up song on my phone?', 'Yes. The Nightcore maker works in Safari and Chrome on iPhone and Android.'],
      ['Why does my nightcore song sound like a chipmunk?', 'The pitch is raised too far for that voice. Lower Pitch one semitone at a time, or keep it at +2 and get the energy from Speed instead.'],
      ['Does nightcore make the song shorter?', 'Yes. The length is divided by the speed, so a 3:00 song at 1.25× lasts 2:24.'],
    ],
  },
  {
    path: 'guides/remove-background-noise', crumb: 'Guides', plain: true,
    title: `How to Remove Background Noise from a Recording, Free | ${NAME}`,
    description: 'Remove wind, traffic, fans and hum from a voice recording, voice note or video, free and on your own device. Step by step, with tips for better results.',
    h1: 'How to remove background noise from a recording',
    lead: 'Clean up a voice note, interview, lecture or video so the voice is easy to hear, with a small AI model that runs on your own device.',
    content: `
    <h2>Step by step</h2>
    <ol class="guide-steps">
      <li>Open the <a href="/noise-remover/">AI Noise Remover</a> and choose your recording, or a video with the sound you want to clean.</li>
      <li><strong>AI noise removal</strong>, <strong>Auto loudness</strong> and <strong>Remove silences</strong> are already on. Press <strong>Play with effects</strong>.</li>
      <li>If long pauses should stay, switch off Remove silences. If the voice sounds thin, lower <strong>Treble</strong> a little.</li>
      <li>Choose <strong>MP3</strong> at <strong>128 kbps</strong> (plenty for speech), then <strong>Convert</strong> and <strong>Download</strong>.</li>
    </ol>
    <h2>What it removes well</h2>
    <p>Steady and outdoor noise: fans, air conditioning, traffic, wind, computer hum and crowd murmur. It's made for <strong>voices</strong>, so on music it can remove instruments too. For hiss on a song, use the gentler <em>Reduce hiss</em> instead.</p>
    <h2>Better recordings next time</h2>
    <ol class="guide-steps">
      <li>Hold the phone a hand's width from your mouth, a little to the side.</li>
      <li>Record in a room with soft things (curtains, a sofa). Bare rooms echo.</li>
      <li>Turn off fans and close windows. Less noise to start with always sounds best.</li>
    </ol>
    <p>Recorded on an iPhone? The <a href="/guides/clean-up-voice-memo/">voice memo guide</a> shows how to get it out of the Voice Memos app.</p>`,
    faq: [
      ['Can I remove background noise for free?', `Yes. The ${NAME} AI Noise Remover is free, with no sign-up and no watermark.`],
      ['Is my recording uploaded?', 'No. The AI model runs in your browser, on your own device.'],
      ['Can it remove music from a video?', 'Not reliably. It is made to keep voices and remove noise, not to separate music.'],
    ],
  },
  {
    path: 'guides/make-audio-louder', crumb: 'Guides', plain: true,
    title: `Make a Song or Recording Louder Without Distortion | ${NAME}`,
    description: 'Make a quiet MP3, voice note or video louder, up to 300%, without distortion. Free, works on iPhone, Android and computers, nothing uploaded.',
    h1: 'How to make a song or recording louder',
    lead: "Too quiet even at full volume? Here's how to make the file itself louder, without the crackling you get from just turning it up.",
    content: `
    <h2>Step by step</h2>
    <ol class="guide-steps">
      <li>Open the <a href="/volume-booster/">Volume Booster</a> and choose your file (audio or video).</li>
      <li>For recordings and voice notes, leave <strong>Auto loudness</strong> on. It brings the whole file to an even, loud level.</li>
      <li>For songs, use <strong>Volume</strong> instead (see below). A limiter keeps the loudest parts from distorting.</li>
      <li>Press <strong>Play with effects</strong>, then <strong>Convert</strong> and <strong>Download</strong>.</li>
    </ol>
    <h2>Which setting to use</h2>
    <ol class="guide-steps">
      <li><strong>Voice notes, lectures, interviews:</strong> Auto loudness. Quiet and loud parts end up closer together, so you hear everything.</li>
      <li><strong>Songs:</strong> Auto loudness off and a little extra Volume, for example 120 to 150%. Songs are already mastered loud, so big boosts squash them.</li>
      <li><strong>Phone videos:</strong> Auto loudness, then save the sound with <a href="/video-to-mp3/">Video to MP3</a> if you only need the audio.</li>
    </ol>
    <h2>Auto loudness or Volume?</h2>
    <p>They do different things, and the Volume Booster opens with both: the <strong>Louder</strong> preset sets Volume to 180% and turns on Auto loudness.</p>
    <ul>
      <li><strong>Auto loudness</strong> measures the whole file and brings it to a fixed target, about as loud as Spotify and YouTube. Because it sets the final level itself, the Volume slider changes little while it's on. It also works the other way: a song that is already very loud can come out a bit quieter.</li>
      <li><strong>Volume</strong> multiplies the level, from 25% up to 300%. 200% is about twice as loud on the waveform, and the limiter catches peaks above that.</li>
    </ul>
    <p>Rule of thumb: quiet recording, use Auto loudness. Song that is a little soft, switch Auto loudness off and use Volume.</p>
    <h2>Why it sounds distorted or "pumping"</h2>
    <ol class="guide-steps">
      <li><strong>Too much Volume on a loud song.</strong> The limiter has to squash every beat, so it sounds flat and pumps. Go back to 120 to 150%.</li>
      <li><strong>The original already crackles.</strong> If the recording clipped when it was made, making it louder makes the crackle louder too. That can't be undone.</li>
      <li><strong>Background noise got louder.</strong> Louder also means louder hiss and hum. Use the <a href="/noise-remover/">AI Noise Remover</a> for voices: it removes the noise and evens out the level in one go.</li>
      <li><strong>Your phone speaker is the limit.</strong> Try headphones. If it's clean there, the file is fine.</li>
    </ol>
    <p>Check before you convert: the <strong>With effects</strong> waveform shows the new level next to a dotted outline of the original, and says <em>limiter keeps it clean</em> when the limiter is working.</p>
    <h2>Several files at the same level</h2>
    <p>Making a playlist or a podcast where every file should sound equally loud? Use <a href="/normalize-audio/">Normalize Audio</a> on each one, or join them with the <a href="/audio-joiner/">Audio Joiner</a> and leave <strong>Even out volume</strong> on. A quiet ringtone? The <a href="/ringtone-maker/">Ringtone Maker</a> has the same Volume and Auto loudness settings under Effects &amp; filters.</p>
    <h2>Want more bass instead?</h2>
    <p>If the song isn't quiet but feels thin, the <a href="/guides/bass-boost-song/">bass boost guide</a> is what you're looking for.</p>`,
    faq: [
      ['How do I make an MP3 louder?', 'Open it in the Volume Booster, raise Volume or turn on Auto loudness, then convert and download it.'],
      ['Will it distort?', 'A limiter catches the loudest peaks, so moderate boosts stay clean. Very large boosts on loud songs can still sound squashed.'],
      ['Why did my song get quieter with Auto loudness?', 'Auto loudness brings every file to the same streaming-level target, so very loud songs are turned down a little. Switch it off and use Volume instead.'],
      ['Can I make a file quieter?', 'Yes. Turn Auto loudness off and set Volume below 100%, down to 25%.'],
    ],
  },
  {
    path: 'guides/combine-songs', crumb: 'Guides', plain: true,
    title: `How to Combine Two Songs into One, Free | ${NAME}`,
    description: 'Join two or more songs, voice notes or clips into one MP3, in any order, with an optional crossfade. Free on iPhone, Android and computers.',
    h1: 'How to combine two songs into one',
    lead: 'Put songs, voice notes or clips together into one file: for a workout mix, a dance routine, a slideshow or a long voice message.',
    content: `
    <h2>Step by step</h2>
    <ol class="guide-steps">
      <li>Open the <a href="/audio-joiner/">Audio Joiner</a> and choose <strong>two or more files</strong>. You can add more later.</li>
      <li>Use the up and down arrows to put them in the right order. Tap play on each one to check it.</li>
      <li>Set a <strong>crossfade</strong> (2 to 4 seconds) so one song blends into the next, or 0 for a hard cut.</li>
      <li>Leave <strong>Even out volume</strong> on if the files are at different loudness.</li>
      <li>Press <strong>Join files</strong>, listen to the result, then <strong>Download</strong>.</li>
    </ol>
    <h2>Only want part of each song?</h2>
    <p>Cut each song first with the <a href="/audio-cutter/">Audio Cutter</a>, then join the pieces. That's how most dance and cheer mixes are made.</p>
    <h2>Tips</h2>
    <ol class="guide-steps">
      <li><strong>Mixed formats are fine:</strong> an MP3, an M4A and a video can go into one file.</li>
      <li><strong>Speech:</strong> use no crossfade and 128 kbps MP3.</li>
      <li><strong>Music:</strong> a 3-second crossfade and 320 kbps MP3.</li>
    </ol>
    <h2>The settings, explained</h2>
    <ul>
      <li><strong>Crossfade</strong> goes from off to 8 seconds, in half-second steps, and starts at 2 seconds. Each song fades out while the next one fades in. Use 0 for speech, 1 to 2 seconds for a tight dance routine, 3 to 4 for a smooth party mix and 6 to 8 for slow, dreamy songs.</li>
      <li><strong>Even out volume</strong> is on by default. It brings the finished file to one steady level, about as loud as streaming apps, so a quiet voice note doesn't vanish next to a loud song.</li>
      <li><strong>Format and Quality:</strong> MP3, M4A, WAV, OGG or FLAC. MP3, M4A and OGG have a quality of 128 to 320 kbps (320 is preselected). Everything comes out in stereo.</li>
    </ul>
    <p>A crossfade overlaps the songs, so the mix gets shorter: four songs with a 3-second crossfade lose 9 seconds in total. The length at the top of the list is the total before the crossfades.</p>
    <h2>Problems and fixes</h2>
    <ol class="guide-steps">
      <li><strong>"This file can't be played in your browser."</strong> The preview button may not work for some formats, but the file can still be joined. Press Join files and listen to the result.</li>
      <li><strong>The crossfade seems shorter than I set.</strong> A crossfade can't be longer than half the shortest clip, so with very short clips it is shortened automatically.</li>
      <li><strong>One song is much quieter.</strong> Check that Even out volume is on, then press Join files again.</li>
      <li><strong>The page stops or reloads on a phone.</strong> All the files are held in your phone's memory while they are joined. Join fewer or shorter files, or use a computer. Files over 1 GB are skipped.</li>
      <li><strong>Wrong order or wrong file?</strong> Use the arrows to move it, or the × to remove it. That clears the old result, so press Join files again.</li>
    </ol>
    <h2>What to do with the mix</h2>
    <p>After you download it, tap <strong>Make it a video</strong> to turn it into an MP4 with <a href="/audio-to-video/">Song to Video</a>, or <strong>Cut it</strong> to trim the result in the Audio Cutter. Joining WhatsApp voice notes? Save them first with the <a href="/guides/whatsapp-voice-to-mp3/">WhatsApp voice message guide</a>. Need the opposite, one long file in parts? Use the <a href="/audio-splitter/">Audio Splitter</a>.</p>`,
    faq: [
      ['Can I combine songs on my phone?', 'Yes. The Audio Joiner works in Safari and Chrome on iPhone and Android, no app needed.'],
      ['Can I join a video and a song?', 'Yes. The sound of the video is used, and the result is one audio file.'],
      ['Why is my mix shorter than the songs added up?', 'The crossfade overlaps the end of one song with the start of the next. Set the crossfade to 0 to keep the full length.'],
      ['What is the longest crossfade?', '8 seconds. For very short clips it is shortened to fit, since it cannot be longer than half the shortest clip.'],
    ],
  },
  {
    path: 'guides/voice-memo-to-mp3', crumb: 'Guides', plain: true,
    title: `How to Convert an iPhone Voice Memo to MP3 | ${NAME}`,
    description: 'Save an iPhone Voice Memo to Files and convert it from M4A to MP3 so it plays on any phone, computer or app. Free, step by step, nothing uploaded.',
    h1: 'How to convert an iPhone voice memo to MP3',
    lead: 'Voice Memos are saved as M4A files. Some Android phones, cars, websites and forms only accept MP3. Here is how to convert one.',
    content: `
    <h2>1. Save the memo to Files</h2>
    <ol class="guide-steps">
      <li>Open <strong>Voice Memos</strong> and tap the recording.</li>
      <li>Tap <strong>⋯</strong> (or the Share button) → <strong>Save to Files</strong>, and save it in Downloads.</li>
    </ol>
    <h2>2. Convert it to MP3</h2>
    <ol class="guide-steps">
      <li>Open <a href="/m4a-to-mp3/">M4A to MP3</a> in Safari and choose the memo from <strong>Files</strong>.</li>
      <li>Want only part of it? Drag on the waveform to select it.</li>
      <li>Choose <strong>128 kbps</strong> for speech (small file) or <strong>192 kbps</strong> for music.</li>
      <li>Press <strong>Convert</strong>, then <strong>Download</strong>. The MP3 is in Files → Downloads.</li>
    </ol>
    <h2>Make it sound better first</h2>
    <p>Recorded in a noisy room or too quiet? Use the <a href="/noise-remover/">AI Noise Remover</a> instead. It cleans and evens out the voice and saves an MP3 in one go. The <a href="/guides/clean-up-voice-memo/">voice memo guide</a> walks through it.</p>
    <h2>Which quality to choose</h2>
    <ul>
      <li><strong>64 or 96 kbps:</strong> long lectures and meetings where only the words matter. About half a megabyte per minute at 64 kbps.</li>
      <li><strong>128 kbps:</strong> the best choice for most memos, about 1 MB per minute. A one-hour recording is roughly 58 MB.</li>
      <li><strong>192 to 320 kbps:</strong> music, singing or instruments recorded with Voice Memos.</li>
    </ul>
    <p>A higher setting can't add quality the memo didn't have, it only makes the file bigger. Need it smaller for email? See <a href="/compress-mp3/">Compress MP3</a>.</p>
    <h2>Several memos at once</h2>
    <p>On <a href="/m4a-to-mp3/">M4A to MP3</a> you can choose more than one file in the file picker (up to 50). They appear in a list: pick the quality, press <strong>Convert all</strong>, then <strong>Download all (ZIP)</strong>, or download each one on its own. In this mode there's no trimming or effects, so convert single files when you want to cut them.</p>
    <p>Want them as one file instead? Put them in order in the <a href="/audio-joiner/">Audio Joiner</a> and save one MP3. One very long memo? Cut it into parts with the <a href="/audio-splitter/">Audio Splitter</a>.</p>
    <h2>Problems and fixes</h2>
    <ol class="guide-steps">
      <li><strong>No Save to Files option.</strong> Tap the Share button and scroll down the list of actions. The menus may differ slightly by iOS version.</li>
      <li><strong>The memo won't open.</strong> If you saved it to iCloud Drive, it may not be on the phone yet. Open it once in the Files app so it downloads, then choose it again.</li>
      <li><strong>Can't find the MP3.</strong> Look in <strong>Files → Downloads</strong>. The <a href="/guides/find-downloads/">downloads guide</a> covers every phone and computer.</li>
      <li><strong>Long silence at the start.</strong> Drag the left handle on the waveform to the first word before you convert, or use <a href="/remove-silence/">Remove Silence</a> for pauses in the middle.</li>
      <li><strong>Very big recording.</strong> Files up to 1 GB open. On a phone, very large files can run out of memory, so use a computer for multi-hour recordings.</li>
    </ol>
    <h2>On a Mac or Android</h2>
    <p>On a Mac, drag the recording out of the Voice Memos app onto the desktop, then open it on M4A to MP3 in any browser. Android recorders often save M4A too, and convert the same way. Next time, skip the conversion: the <a href="/voice-recorder/">Voice Recorder</a> records in your browser and saves an MP3 straight away.</p>`,
    faq: [
      ['What format are iPhone voice memos?', 'M4A, which uses AAC audio. It sounds good, but some devices and websites only accept MP3.'],
      ['Does converting lower the quality?', 'For speech the difference is not audible at 128 kbps or more.'],
      ['Can I convert several voice memos at once?', 'Yes. Choose up to 50 files on M4A to MP3, press Convert all, then Download all (ZIP).'],
      ['How big is a voice memo as MP3?', 'About 1 MB per minute at 128 kbps, and about half that at 64 kbps.'],
    ],
  },
  {
    path: 'guides/bass-boost-song', crumb: 'Guides', plain: true,
    title: `How to Boost the Bass in a Song, Free and Online | ${NAME}`,
    description: 'Add deeper, punchier bass to any song for headphones, car speakers or your phone, without distortion. Settings that sound good, free and on your device.',
    h1: 'How to boost the bass in a song',
    lead: 'Give a song deeper bass for your car, headphones or a party, and keep it from distorting.',
    content: `
    <h2>Step by step</h2>
    <ol class="guide-steps">
      <li>Open the <a href="/bass-booster/">Bass Booster</a> and choose a song.</li>
      <li>Set the amount of <strong>Bass</strong>. Start around <strong>+6 dB</strong>.</li>
      <li>Press <strong>Play with effects</strong> on the speakers or headphones you'll use.</li>
      <li>Happy with it? <strong>Convert</strong> and <strong>Download</strong> at 320 kbps.</li>
    </ol>
    <h2>How much bass?</h2>
    <ol class="guide-steps">
      <li><strong>+3 to +6 dB:</strong> fuller and warmer, good for phone speakers and earbuds.</li>
      <li><strong>+8 to +12 dB:</strong> clearly boosted, good for car speakers and headphones.</li>
      <li><strong>+15 dB:</strong> the "bass boosted" effect from TikTok and YouTube. Fun, but heavy.</li>
    </ol>
    <p>A limiter keeps the loudest parts from crackling, so even big boosts stay clean.</p>
    <h2>Combine it</h2>
    <p>Bass boost goes well with <a href="/guides/make-slowed-reverb/">slowed + reverb</a> and <a href="/guides/make-8d-audio/">8D audio</a>. Make one version, then open that file again and add the next effect. For TikTok or Reels, turn the result into a video with <a href="/audio-to-video/">Song to Video</a>.</p>
    <h2>What the Bass Booster does</h2>
    <p>It opens with the <strong>Bass Boosted</strong> preset: <strong>Bass</strong> at +10 dB and <strong>Auto loudness</strong> on. The Bass slider raises the low end around 110 Hz, where kick drums and bass lines live. It goes from −10 dB to +15 dB, in 1 dB steps. Auto loudness then brings the whole song back to an even, streaming-level volume, and a limiter catches the peaks.</p>
    <h2>Settings for where you'll listen</h2>
    <ul>
      <li><strong>Phone speaker:</strong> +3 to +6 dB. Small speakers can't play deep bass, so more just sounds muddy.</li>
      <li><strong>Earbuds and headphones:</strong> +6 to +10 dB.</li>
      <li><strong>Car:</strong> +8 to +10 dB. Many cars already add bass, so test it in the car before going higher.</li>
      <li><strong>Party speaker or subwoofer:</strong> +6 dB is often enough. Big speakers already have plenty of low end.</li>
    </ul>
    <p>Vocals buried under the bass? Raise <strong>Treble</strong> by +1 to +3 dB to bring them forward.</p>
    <h2>Why it sounds distorted or muddy</h2>
    <ol class="guide-steps">
      <li><strong>The speaker is rattling, not the file.</strong> Listen on headphones. If it's clean there, lower Bass for that speaker.</li>
      <li><strong>Too much boost.</strong> At +15 dB the limiter works hard and the song can sound flat and pumping. Try +8 to +10 dB.</li>
      <li><strong>A low-quality source.</strong> A 128 kbps rip or a song taken from a video already lost detail, and the boost makes the flaws louder. Start from the best file you have and save at 320 kbps.</li>
      <li><strong>The song is already bass-heavy.</strong> Many hip-hop and EDM tracks need +3 dB at most.</li>
    </ol>
    <p>Want it louder overall? Auto loudness sets the final level by itself, so switch it off first and then raise <strong>Volume</strong> a little. The <a href="/guides/make-audio-louder/">louder guide</a> explains the difference.</p>`,
    faq: [
      ['How do I make a song bass boosted?', 'Open it in the Bass Booster, raise Bass to +8 dB or more, preview it and download the MP3.'],
      ['Why does my bass boosted song sound quieter?', 'To leave room for the bass without distorting, the rest has to sit a little lower. Keep Auto loudness on to bring the level back up, or switch it off and add a little Volume.'],
      ['Can I reduce the bass instead?', 'Yes. Move the Bass slider below 0, down to −10 dB, to tame a boomy song or a voice recording with too much rumble.'],
      ['What is the maximum bass boost?', '+15 dB. Most songs sound best between +6 and +10 dB; above that the limiter has to work hard.'],
    ],
  },
  {
    path: 'terms', crumb: null, plain: true,
    title: `Terms of Use | ${NAME}`,
    description: `The terms for using ${NAME}, a set of free audio tools that run in your browser: your files, copyright, acceptable use, ads and liability.`,
    h1: 'Terms of use',
    content: `
    <p><em>Last updated: ${LEGAL_UPDATED}</em></p>
    <h2>Using MeloCut</h2>
    <p>${NAME} is free to use, at home or at work. You don't need an account. By using the site you agree to these terms.</p>
    <h2>Your files and your responsibility</h2>
    <p>Your files are processed on your own device and never sent to us. You are responsible for the files you open and the files you create. Only use audio and video you own or have permission to use. Editing a song with ${NAME} does not give you any rights to it: you can share or sell what you make only if you hold the rights to the original audio.</p>
    <h2>Acceptable use</h2>
    <p>Don't use ${NAME} for anything illegal, and don't try to disrupt the site, overload it or copy it in bulk with automated tools. Normal personal and business use is welcome.</p>
    <h2>Ads</h2>
    <p>${NAME} is free because it shows ads. Please don't click ads you aren't interested in: invalid clicks can get the site's ads switched off.</p>
    <h2>No warranty</h2>
    <p>${NAME} is provided as is. We work hard to make it reliable, but we can't promise it will always be available or free of errors. Keep a copy of your original files.</p>
    <h2>Limitation of liability</h2>
    <p>To the extent the law allows, we are not liable for any loss or damage that comes from using ${NAME}, including lost or damaged files.</p>
    <h2>Third-party services</h2>
    <p>The site loads its audio engine from the jsDelivr network and may show ads from Google. Their own terms and privacy policies apply to those services. See our <a href="/privacy/">privacy policy</a> for details.</p>
    <h2>Changes</h2>
    <p>We may update these terms. The date at the top shows when they last changed.</p>
    <h2>Contact</h2>
    <p>Questions about these terms: <!--email_off--><a href="mailto:${EMAIL}">${EMAIL}</a><!--/email_off-->.</p>`,
  },
  {
    path: 'privacy', crumb: null, plain: true,
    title: `Privacy Policy | ${NAME}`,
    description: `How ${NAME} handles your data: your audio and video files never leave your device. Which services the site uses, cookies, ads and your rights.`,
    h1: 'Privacy policy',
    content: `
    <p><em>Last updated: ${LEGAL_UPDATED}</em></p>
    <h2>Who we are</h2>
    <p>${NAME} (melocut.com) is run by an independent developer. For anything about your data, email <!--email_off--><a href="mailto:${EMAIL}">${EMAIL}</a><!--/email_off-->.</p>
    <h2>Your files</h2>
    <p>${NAME} processes audio and video files entirely inside your web browser. Your files are <strong>never uploaded</strong> to our servers or anyone else's. We can't see, store or share them, so there is nothing for us to keep or delete.</p>
    <h2>Services the site uses</h2>
    <ol class="guide-steps">
      <li><strong>Cloudflare</strong> hosts the site. Like any web host, it receives your IP address and browser details when you load a page, to deliver the page and protect it from attacks. Cloudflare keeps these logs for a short time under its own <a href="https://www.cloudflare.com/privacypolicy/" rel="nofollow">privacy policy</a>.</li>
      <li><strong>jsDelivr</strong> delivers the audio engine and, if you use AI noise removal, the small RNNoise model. Your browser downloads them once and they then run on your device. See the <a href="https://www.jsdelivr.com/terms/privacy-policy-jsdelivr-net" rel="nofollow">jsDelivr privacy policy</a>.</li>
      <li><strong>Cloudflare Web Analytics</strong> and <strong>Umami</strong> count visits and tool use without cookies, as described below.</li>
      <li><strong>Google AdSense</strong> shows ads, as described below.</li>
    </ol>
    <h2>Advertising and cookies</h2>
    <p>${NAME} is free because it shows ads from Google AdSense. Google and its partners may use cookies and similar technology to show ads and to measure them, including ads based on your earlier visits to this and other websites. You can turn off personalized ads at <a href="https://adssettings.google.com" rel="nofollow">Google Ads Settings</a> or <a href="https://www.aboutads.info/choices" rel="nofollow">aboutads.info</a>. More details are in <a href="https://policies.google.com/technologies/ads" rel="nofollow">how Google uses information from sites that use its services</a>.</p>
    <p>Visitors in the EEA, the UK and Switzerland see a consent message from Google before any personalized ads are shown, and can change their choice at any time with the privacy link it adds to the page.</p>
    <p>${NAME} itself sets no cookies. The site saves its own files (the pages and the audio engine) in your browser's cache so the tools load faster and work offline. You can remove them by clearing your browser's site data.</p>
    <h2>Analytics</h2>
    <p>We use <strong>Cloudflare Web Analytics</strong> and <strong>Umami</strong> to count visits, see which pages are popular and how often each tool is used (for example "a file was converted to MP3"). Neither sets cookies, follows you across sites or builds a profile of you, and neither ever sees your files or their names. See <a href="https://www.cloudflare.com/web-analytics/" rel="nofollow">Cloudflare Web Analytics</a> and the <a href="https://umami.is/privacy" rel="nofollow">Umami privacy policy</a>.</p>
    <h2>Donations</h2>
    <p>The <strong>Support ${NAME}</strong> and <strong>Buy us a coffee</strong> buttons open our page on <a href="https://ko-fi.com/melocut" target="_blank" rel="noopener">Ko-fi</a>. Nothing is sent to Ko-fi unless you click one. If you choose to support us, Ko-fi and its payment partners (PayPal or Stripe) handle the payment under their own privacy policies, and we only see what Ko-fi shows us, such as the name and message you choose to leave.</p>
    <h2>Your rights</h2>
    <p>Since we don't collect personal data ourselves, there is usually nothing for us to show, change or delete. For data held by Google, Cloudflare or Ko-fi, use the links above. You can still email us with any question or request.</p>
    <h2>Changes</h2>
    <p>If this policy changes, we update it here and change the date at the top.</p>
    <p>Questions? Email <!--email_off--><a href="mailto:${EMAIL}">${EMAIL}</a><!--/email_off-->.</p>`,
  },
  {
    path: 'about', crumb: null, plain: true,
    title: `About MeloCut: Free Private Audio Tools and Contact | ${NAME}`,
    description: `What ${NAME} is, how its free audio tools work in your browser without uploading your files, how the site stays free, and how to get in touch.`,
    h1: 'About MeloCut',
    content: `
    <p>${NAME} is a set of free audio tools that run in your web browser: a ringtone maker, an audio cutter and joiner, converters for video and audio, an AI noise remover, and effects like slowed + reverb, nightcore, 8D audio and bass boost. There are ${TOOLS.length} tools in total, and every one of them works on phones as well as computers.</p>
    <h2>Why we built it</h2>
    <p>Most "online MP3 cutter" sites work the same way: you upload your file to their server, wait in a queue, then dodge fake download buttons and pop-ups to get it back. That's slow, and it means a stranger's server gets a copy of your voice notes, recordings and music.</p>
    <p>${NAME} does the work on your own device instead. Nothing is uploaded, so it's quicker, it works with large files and bad connections, and your files stay private.</p>
    <h2>How it works</h2>
    <p>Under the hood, ${NAME} runs <strong>FFmpeg</strong>, the open source audio and video engine used by VLC, YouTube and countless editing apps. It's compiled to WebAssembly, a format that lets your browser run it at close to native speed. The waveform, playback and equalizer use the browser's built-in Web Audio.</p>
    <p>The AI noise remover uses <strong>RNNoise</strong>, a small open source neural network made by Xiph.org and Mozilla researchers to separate speech from background noise. It also runs on your device.</p>
    <h2>How the site stays free</h2>
    <p>${NAME} shows a few ads from Google AdSense, always labelled. There are no paid plans, no sign-up, no limits on how often you use it and no watermark on your audio. See the <a href="/privacy/">privacy policy</a> for what that means for your data.</p>
    <h2>What we care about</h2>
    <ol class="guide-steps">
      <li><strong>Your files are yours.</strong> They never leave your device.</li>
      <li><strong>Honest buttons.</strong> One Download button, no tricks.</li>
      <li><strong>Plain answers.</strong> Each tool says what it can and can't do, like the vocal remover, which is not AI stem separation.</li>
    </ol>
    <h2>Contact</h2>
    <p>Ideas for new tools, bug reports or business questions: <!--email_off--><a href="mailto:${EMAIL}">${EMAIL}</a><!--/email_off-->. If something doesn't work, tell us the file type and your phone or browser, and we'll look into it.</p>
    <p>Please read our <a href="/terms/">terms of use</a> and <a href="/privacy/">privacy policy</a>.</p>`,
  },
];

// ---------- answer-first summaries and troubleshooting ----------
// A one-paragraph answer at the top of each guide, for readers in a hurry and for search snippets.
const ANSWERS = {
  'guides/change-your-voice': 'Open your voice memo, voice note or video in the free <a href="/voice-changer/">Voice Changer</a>, pick Chipmunk, Deep voice, Monster, Robot, Alien, Telephone or Echo, preview it and download the result. No app or upload needed.',
  'guides/iphone-ringtone': 'Make a ringtone under 30 seconds with the free Ringtone Maker and download it. On iOS 26 or newer, open it in the Files app and tap <strong>Share → Use as Ringtone</strong>. On older iPhones, import it into GarageBand and use <strong>Share → Ringtone</strong>.',
  'guides/set-ringtone': 'Make the ringtone first (M4R for iPhone, MP3 for Android). iPhone: Files → the file → <strong>Share → Use as Ringtone</strong> (iOS 26), or GarageBand on older versions. Android: <strong>Settings → Sound → Phone ringtone</strong>, tap + and pick the file.',
  'guides/samsung-ringtone': 'Download your ringtone as MP3, then open <strong>Settings → Sounds and vibration → Ringtone</strong>, tap <strong>+</strong> in the top right, pick the file and tap Done.',
  'guides/contact-ringtone': 'iPhone: <strong>Contacts → the person → Edit → Ringtone</strong>. Samsung: <strong>Contacts → Edit → View more → Ringtone</strong>. Pixel and most Android phones: <strong>Contacts → the person → ⋮ → Set ringtone</strong>.',
  'guides/make-slowed-reverb': 'Open the song in the Slowed + Reverb maker, keep the speed around <strong>0.85×</strong> with the pitch 1 to 3 semitones lower and reverb at 35 to 55%, preview it, then download the MP3.',
  'guides/remove-vocals': 'Open a stereo studio song in the Vocal Remover, preview it, raise Bass a little if the low end got quiet, then download. It cancels what is in the middle of the mix, so results depend on how the song was mixed.',
  'guides/install-app': 'iPhone: open melocut.com in Safari → <strong>Share → Add to Home Screen</strong>. Android: open it in Chrome → <strong>⋮ → Install app</strong>. It then opens like an app and works offline.',
  'guides/find-downloads': 'iPhone: <strong>Files → Downloads</strong>. Android: <strong>Files (or My Files) → Downloads</strong>. Windows and Mac: your <strong>Downloads</strong> folder.',
  'guides/best-audio-format': 'Use <strong>MP3 at 320 kbps</strong> for music, <strong>MP3 at 128 kbps</strong> for speech, and <strong>WAV or FLAC</strong> only if you will edit the file again.',
  'guides/clean-up-voice-memo': 'Save the memo to Files, open it in the AI Noise Remover (noise removal, auto loudness and silence removal are already on), trim the start and end, then download it as a 128 kbps MP3.',
  'guides/ringtone-from-video': 'Open the video in the Ringtone Maker, select the moment you want (under 30 seconds for iPhone), turn on Auto loudness if it is quiet, and download it as M4R for iPhone or MP3 for Android.',
  'guides/extract-audio-from-video': 'Open the video in Video to MP3 (from your Photo Library, Gallery or computer), choose MP3 at 320 kbps for music or 128 kbps for speech, then Convert and Download.',
  'guides/cut-song-iphone': 'Open the Audio Cutter in Safari, pick the song from Files, drag the handles to the part you want, tap Cut and save and download it as MP3 or M4A. No app needed.',
  'guides/whatsapp-voice-to-mp3': 'Save the voice note out of WhatsApp (iPhone: long-press → Forward → Share → Save to Files; Android: long-press → Share), then open it in WhatsApp Audio to MP3 and download the MP3.',
  'guides/voice-memo-to-mp3': 'In Voice Memos tap the recording → <strong>⋯ → Save to Files</strong>, then open it in M4A to MP3, choose 128 kbps and download.',
  'guides/remove-background-noise': 'Open the recording in the AI Noise Remover, keep AI noise removal and Auto loudness on, preview it and download a 128 kbps MP3. It works best on voices, not music.',
  'guides/make-8d-audio': 'Open the song in the 8D Audio converter, put on headphones, preview it and download. The effect pans the sound slowly between your ears with a little reverb.',
  'guides/make-nightcore': 'Open the song in the Nightcore maker: speed <strong>1.20 to 1.30×</strong> with the pitch raised for nightcore, or 1.15 to 1.25× with the pitch closer to the original for sped up. Preview, then download.',
  'guides/bass-boost-song': 'Open the song in the Bass Booster, start at <strong>+6 dB</strong> (up to +12 dB for cars and headphones), preview it on the speakers you will use and download at 320 kbps.',
  'guides/make-audio-louder': 'Open the file in the Volume Booster and turn on <strong>Auto loudness</strong> for voices, or raise Volume to 120 to 150% for songs. A limiter keeps it from distorting.',
  'guides/combine-songs': 'Open two or more files in the Audio Joiner, put them in order, set a 2 to 4 second crossfade (or 0 for speech), then Join files and download.',
};

// Extra troubleshooting questions so each converter page answers its own format's problems.
const EXTRA_FAQ = {
  'mp4-to-mp3': [['The MP4 has no sound after converting. Why?', 'Some MP4s, like screen recordings with sound off, have no audio track at all. Play the video first: if it is silent, there is nothing to extract.'], ['Can I convert only part of the video?', 'Yes. Drag on the waveform to select the part you want before converting.']],
  'wav-to-mp3': [['My WAV file will not open. What can I do?', 'Very unusual WAV variants (some 32-bit float or broadcast files) can fail. Open it once in another app and export a standard 16-bit WAV, then try again.'], ['Which bitrate should I pick?', '320 kbps for music, 192 kbps for everyday listening and 128 kbps for speech.']],
  'm4a-to-mp3': [['Can I convert songs bought on iTunes?', 'Songs bought on iTunes since 2009 are not copy-protected and convert normally. Apple Music streaming songs are protected and cannot be opened.'], ['Will the MP3 keep the original length?', 'Yes. The converter keeps the whole file unless you select a part.']],
  'whatsapp-audio-to-mp3': [['The voice note shows 0:00 or will not play. Why?', 'The file did not finish saving. Save it again from WhatsApp and make sure the download completed before opening it here.'], ['Does this work with Telegram voice messages?', 'Yes. Telegram voice messages are OGG/OPUS files and convert the same way.']],
  'mp3-to-wav': [['Is the WAV better quality than the MP3?', 'No. It is uncompressed, so nothing more is lost when you edit it, but it cannot restore what the MP3 already removed.'], ['Why is the WAV so big?', 'WAV stores every sample uncompressed: about 10 MB per minute of stereo audio.']],
  'flac-to-mp3': [['Will my FLAC tags carry over?', 'MeloCut removes tags and metadata from the output for privacy, so add the song name in your music app afterwards if you need it.'], ['FLAC or MP3 for my phone?', 'MP3 at 320 kbps takes about a quarter of the space and sounds almost identical on phone speakers and earbuds.']],
  'mov-to-mp3': [['Why is my iPhone video very quiet?', 'Phone microphones often record quietly. Turn on Auto loudness in Effects before converting.'], ['Can I use videos from my Photos app?', 'Yes. On iPhone choose Photo Library when picking the file.']],
  'ogg-to-mp3': [['What is the difference between OGG and OPUS?', 'OGG is the container. Inside it there is usually Vorbis (music) or OPUS (voice messages). Both convert to MP3 here.'], ['Can I convert game or app sound files?', 'Yes, if they are standard OGG files and you are allowed to use them.']],
  'aac-to-mp3': [['Why does my AAC file not open on Windows?', 'Plain .aac files without an MP4 container are not supported by some players. Converting to MP3 fixes that.'], ['Is AAC better than MP3?', 'At the same bitrate AAC usually sounds a bit better, but MP3 plays on more devices.']],
  'mp3-to-m4r': [['The M4R does not show up in my ringtones. What now?', 'Check it is under 30 seconds for the Files app method, and that you used Share → Use as Ringtone. Older iPhones need GarageBand or a computer.'], ['Can I make a text tone too?', 'Yes. After adding it, choose it under Settings → Sounds & Haptics → Text Tone.']],
  'mp3-to-m4a': [['Can I use the M4A as an iPhone ringtone?', 'Convert to M4R instead with MP3 to M4R. It is the same audio, prepared as a ringtone.'], ['Does the M4A keep album art?', 'No. Metadata and album art are removed from the output for privacy.']],
  'webm-to-mp3': [['My WebM is a screen recording with two audio sources. What do I get?', 'The file\'s main audio track. Most screen recorders mix everything into one track anyway.'], ['Can I convert WebM audio from a video call?', 'Yes, if you recorded it and everyone agreed to the recording.']],
  'opus-to-mp3': [['Why is my OPUS file so small?', 'OPUS is very efficient for voice: a minute of speech can be under 100 KB. The MP3 will be bigger at the same clarity.'], ['Can I join several OPUS voice notes into one file?', 'Yes. Open them all in the Audio Joiner, put them in order and save one MP3.']],
};

// More format pages (en-conv2.mjs), placed right after the other converters.
PAGES.splice(PAGES.findIndex((p) => p.path === 'flac-to-wav') + 1, 0, ...enConv2(NAME));
Object.assign(EXTRA_FAQ, enConv2Faq);

// Other names people search for, said once in plain words on the page that serves them
// (the keyword map and its check live in seo/keywords.json and seo/check-keywords.mjs).
const ALSO_KNOWN = {
  'audio-cutter': 'People also call this an MP3 cutter, song cutter, music cutter or audio cropper. Whatever you call it, you can cut audio, trim an MP3 or remove part of a song right in your browser, without installing anything.',
  'audio-joiner': 'Use it to combine audio files, merge MP3s or join voice notes into one track.',
  'audio-converter': `It is a free audio converter that works without uploading: your files are converted on your own device, so they never leave it.`,
  'video-to-mp3': 'In other words: extract audio from a video, or convert video to audio, and keep it as an MP3, M4A or WAV.',
  'slowed-reverb': 'Slowed and reverb, slowed + reverb, slowed reverb: it all means the same dreamy, slower sound, and this tool makes it from any song.',
  'noise-remover': 'Use it to clean up voice recordings, voice notes and videos with background hum, fans or traffic.',
  'audio-to-video': 'The video shows a moving waveform under your title, so it also works as a simple music visualizer for TikTok, Reels and YouTube Shorts.',
  'mp3-tag-editor': 'Tags are also called MP3 metadata or ID3 tags. This editor changes that metadata without touching the sound of an untouched MP3.',
  'guides/custom-alarm-sound': 'This works for any alarm sound you like: a song, a voice recording or a short clip.',
};
for (const p of PAGES) if (ALSO_KNOWN[p.path] && p.content) p.content += `\n    <p class="aka">${ALSO_KNOWN[p.path]}</p>`;

for (const p of PAGES) {
  if (ANSWERS[p.path] && p.content) p.content = `\n    <div class="callout answer"><p><strong>Short answer:</strong> ${ANSWERS[p.path]}</p></div>${p.content}`;
  if (EXTRA_FAQ[p.path]) p.faq = [...(p.faq || []), ...EXTRA_FAQ[p.path]];
}

// ---------- templates ----------
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const strip = (s) => s.replace(/<[^>]+>/g, '');
const plainH1 = (p) => strip(p.h1).replace(/\s+/g, ' ').trim();
const urlOf = (p) => `${SITE_URL}/${p.path ? p.path + '/' : ''}`;
const slugOf = (p) => (p.path ? p.path.replace(/\//g, '-') : 'home');
const ogImage = (p) => (fs.existsSync(path.join(ROOT, 'og', `${slugOf(p)}.jpg`)) ? `${SITE_URL}/og/${slugOf(p)}.jpg` : `${SITE_URL}/og.jpg`);

// Every page with its language. The five English pages that have translations get a `key`.
const KEY_OF = { '': 'home', 'mp3-tag-editor': 'tags', 'guides': 'guides', 'voice-recorder': 'recorder', 'audio-splitter': 'splitter', 'normalize-audio': 'normalize', 'stereo-to-mono': 'mono', 'add-reverb': 'reverb', 'compress-mp3': 'c-compress', 'mp4-to-wav': 'c-mp4wav', 'm4a-to-wav': 'c-m4awav', 'flac-to-wav': 'c-flacwav', 'wma-to-mp3': 'c-wma', 'aiff-to-mp3': 'c-aiff', 'mkv-to-mp3': 'c-mkv', 'avi-to-mp3': 'c-avi', '3gp-to-mp3': 'c-3gp', 'mp3-to-ogg': 'c-mp3ogg', 'wav-to-flac': 'c-wavflac',
  'reverse-audio': 'reverse', 'speed-up-audio': 'speedup', 'slow-down-audio': 'slowdown', 'pitch-changer': 'pitch', 'remove-silence': 'silence', 'fade-in-fade-out': 'fade',
  'mp4-to-mp3': 'c-mp4', 'wav-to-mp3': 'c-wav', 'm4a-to-mp3': 'c-m4a', 'whatsapp-audio-to-mp3': 'c-wa', 'mp3-to-wav': 'c-mp3wav', 'ogg-to-mp3': 'c-ogg',
  'guides/iphone-ringtone': 'g-iphone', 'guides/samsung-ringtone': 'g-samsung', 'guides/whatsapp-voice-to-mp3': 'g-whatsapp', 'guides/make-slowed-reverb': 'g-slowed', 'audio-cutter': 'cutter', 'video-to-mp3': 'video', 'ringtone-maker': 'ringtone', 'audio-converter': 'converter',
  'voice-changer': 'voice', 'audio-to-video': 'a2v', 'slowed-reverb': 'slowed', 'vocal-remover': 'karaoke', '8d-audio': '8d', 'bass-booster': 'bass',
  'nightcore-maker': 'nightcore', 'noise-remover': 'denoise', 'audio-joiner': 'joiner', 'volume-booster': 'volume' };
const ALL = [
  ...PAGES.map((p) => ({ lang: 'en', key: KEY_OF[p.path], ...p })),
  ...L10N.flatMap((lang) => LANGS[lang].pages.map((p) => ({ lang, ...p }))),
];
// Per-page dates. A page's dateModified/lastmod moves only when its own content changes,
// so search engines can trust it; lastmod.json keeps each page's hash and dates between builds.
const DATES_FILE = path.join(path.dirname(ROOT), 'lastmod.json');
const DATES = fs.existsSync(DATES_FILE) ? JSON.parse(fs.readFileSync(DATES_FILE, 'utf8')) : {};
const contentHash = (p) => crypto.createHash('sha1').update(JSON.stringify([p.title, p.description, p.h1, p.lead, p.content,
  typeof p.body === 'function' ? String(p.body) : p.body, p.faq, p.steps, p.video])).digest('hex').slice(0, 12);
for (const p of ALL) {
  const k = `${p.lang}:${p.path}`, h = contentHash(p), d = DATES[k];
  if (!d) DATES[k] = { hash: h, published: UPDATED, modified: UPDATED };
  else if (!d.hash) d.hash = h; // seeded entry: keep its dates
  else if (d.hash !== h) Object.assign(d, { hash: h, modified: UPDATED });
}
fs.writeFileSync(DATES_FILE, JSON.stringify(DATES, null, 1) + '\n');
const datesOf = (p) => DATES[`${p.lang}:${p.path}`] || { published: UPDATED, modified: UPDATED };

// The same page in every language that has it, for hreflang and the language switcher.
const versions = (p) => (p.key ? Object.keys(LANGS).map((lang) => ALL.find((q) => q.lang === lang && q.key === p.key)).filter(Boolean) : [p]);
const homeOf = (lang) => ALL.find((q) => q.lang === lang && q.key === 'home');
// Guides written in other languages: listed under each other, and linked from the tool page they explain (`forTool`).
// After a download, offer the next tool and carry the file over (see takeHandoff in app.js).
const NEXT_TOOLS = { 'video-to-mp3': ['audio-cutter', 'ringtone-maker'], cutter: ['ringtone-maker', 'audio-to-video'], ringtone: ['audio-to-video'],
  joiner: ['audio-to-video', 'audio-cutter'], 'audio-to-video': [], splitter: [] };
function nextOf(p) {
  const ui = LANGS[p.lang].ui;
  const list = (NEXT_TOOLS[p.tool] || ['audio-to-video', 'ringtone-maker'])
    .map((slug) => toolIn(TOOLS.find((t) => t.slug === slug), p.lang)).filter((t) => `/${p.path}/` !== t.href)
    .map((t) => ({ href: t.href, label: ui.next[t.slug] }));
  return list.length ? JSON.stringify(list) : '';
}
// Conversion pages written in other languages, shown as chips and in the footer of that language.
const localConversions = (lang) => ALL.filter((q) => q.lang === lang && q.crumb === 'Converters');
const localConvChips = (lang) => `<div class="chips-links">${localConversions(lang).map((q) => `<a class="chip" href="${urlOf(q).replace(SITE_URL, '')}">${q.convLabel}</a>`).join('')}</div>`;
const sameLangGuides = (p) => ALL.filter((q) => q.lang === p.lang && q.crumb === 'Guides' && q !== p);
const localGuideFor = (p) => ALL.find((q) => q.lang === p.lang && q.crumb === 'Guides' && q.forTool === p.key);
const localGuideCard = (q) => `<a class="card" href="${urlOf(q).replace(SITE_URL, '')}"><div class="ico">${ICONS[q.icon] || ICONS.book}</div><b>${plainH1(q)}</b><p>${strip(q.lead || '')}</p></a>`;

// Breadcrumb trail: Home › (Tools | Converters | Guides) › page
function crumbs(p) {
  if (!p.path || p.path === '404' || p.key === 'home') return null;
  const ui = LANGS[p.lang].ui, home = urlOf(homeOf(p.lang));
  const trail = [{ name: ui.home, url: home }];
  if (p.crumb === 'Tools') trail.push({ name: ui.tools, url: `${home}#tools` });
  if (p.crumb === 'Converters') { const c = toolIn(TOOLS.find((t) => t.slug === 'audio-converter'), p.lang); trail.push({ name: p.lang === 'en' ? 'Audio Converter' : c.title, url: `${SITE_URL}${c.href}` }); }
  if (p.crumb === 'Guides') {
    if (p.lang === 'en') trail.push({ name: 'Guides', url: `${SITE_URL}/guides/` });
    else { const gi = ALL.find((q) => q.lang === p.lang && q.key === 'guides'); if (gi) trail.push({ name: gi.h1, url: urlOf(gi) }); }
  }
  trail.push({ name: plainH1(p), url: urlOf(p) });
  return trail;
}

function jsonLd(p) {
  const url = urlOf(p), lang = LANGS[p.lang].ui.code;
  const graph = [
    { '@type': 'WebSite', '@id': `${SITE_URL}/#site`, name: NAME, url: `${SITE_URL}/`, inLanguage: Object.values(LANGS).map((l) => l.ui?.hreflang || 'en'), publisher: { '@id': `${SITE_URL}/#org` } },
    { '@type': 'Organization', '@id': `${SITE_URL}/#org`, name: NAME, url: `${SITE_URL}/`, logo: `${SITE_URL}/icon-512.png`, email: EMAIL, sameAs: SOCIAL.map((s) => s.url) },
    { '@type': 'WebPage', '@id': `${url}#page`, url, name: p.title, description: p.description, inLanguage: lang, isPartOf: { '@id': `${SITE_URL}/#site` },
      primaryImageOfPage: ogImage(p), dateModified: datesOf(p).modified },
  ];
  if (!p.plain && p.tool) {
    graph.push({
      '@type': 'WebApplication', name: `${NAME} ${strip(p.h1)}`, url, applicationCategory: 'MultimediaApplication', inLanguage: lang,
      operatingSystem: 'Any (web browser)', browserRequirements: 'Requires JavaScript and a modern browser',
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' }, description: p.description,
      ...(p.badges ? { featureList: p.badges } : {}), isAccessibleForFree: true,
    });
  }
  const trail = crumbs(p);
  if (trail) graph.push({ '@type': 'BreadcrumbList', itemListElement: trail.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.name, item: c.url })) });
  if (p.faq) graph.push({ '@type': 'FAQPage', inLanguage: lang, mainEntity: p.faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) });
  if (p.crumb === 'Guides') graph.push({ '@type': 'Article', '@id': `${url}#article`, headline: plainH1(p), description: p.description, inLanguage: lang, image: ogImage(p),
    datePublished: datesOf(p).published, dateModified: datesOf(p).modified, author: { '@id': `${SITE_URL}/#org` }, publisher: { '@id': `${SITE_URL}/#org` }, mainEntityOfPage: { '@id': `${url}#page` } });
  if (p.video) graph.push({ '@type': 'VideoObject', name: p.video.name, description: p.video.description, thumbnailUrl: `${SITE_URL}${p.video.poster}`,
    contentUrl: `${SITE_URL}${p.video.src}`, uploadDate: p.video.uploaded, duration: p.video.duration, inLanguage: lang });
  if (p.steps) graph.push({ '@type': 'HowTo', inLanguage: lang, name: plainH1(p), step: p.steps.map(([n, t], i) => ({ '@type': 'HowToStep', position: i + 1, name: n, text: t })) });
  return JSON.stringify({ '@context': 'https://schema.org', '@graph': graph });
}

// Official social accounts: footer links and schema.org sameAs.
const SOCIAL = [{ name: 'TikTok', url: 'https://www.tiktok.com/@melocutofficial',
  icon: '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M16.6 5.82A4.28 4.28 0 0 1 15.54 3h-3.09v12.4a2.59 2.59 0 0 1-2.59 2.5 2.6 2.6 0 0 1-2.6-2.6 2.6 2.6 0 0 1 3.37-2.48V9.66a5.69 5.69 0 0 0-.77-.05A5.68 5.68 0 0 0 4.18 15.3 5.68 5.68 0 0 0 9.86 21a5.68 5.68 0 0 0 5.68-5.68V9.01a7.33 7.33 0 0 0 4.28 1.38V7.32a4.28 4.28 0 0 1-3.22-1.5z"/></svg>' },
  { name: 'Instagram', url: 'https://www.instagram.com/melocutt/',
  icon: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r=".8" fill="currentColor" stroke="none"/></svg>' }];
const GLOBE = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/></svg>';

// The how-to video goes right after the short answer (or first, when a page has no short answer).
const videoHTML = (v) => `<figure class="howto-video"><video controls playsinline preload="none" width="${v.width}" height="${v.height}" poster="${v.poster.replace(/\.jpg$/, ".webp")}"><source src="${v.src}" type="video/mp4"></video><figcaption>${v.caption}</figcaption></figure>`;
function withVideo(p) {
  if (!p.video) return p.content;
  const m = p.content.match(/<div class="callout answer">[\s\S]*?<\/div>/);
  return m ? p.content.replace(m[0], m[0] + videoHTML(p.video)) : videoHTML(p.video) + p.content;
}

// Reading time for guides: about 200 words a minute, at least one.
const readMinutes = (p) => Math.max(1, Math.round(strip(p.content || '').split(/\s+/).filter(Boolean).length / 200));

function page(p) {
  const lang = p.lang || 'en', ui = LANGS[lang].ui, L = { WHY: whyHTML(ui), INSTALL: installHTML(ui) };
  const url = urlOf(p);
  const img = ogImage(p);
  // The 404 page is served at any URL, so its language links point to each home page, never to /404/.
  const vers = p.path === '404' ? [] : versions(p);
  const isEn = lang === 'en';
  const body = typeof p.body === 'function' ? p.body(L) : p.body;
  const toolPath = (t) => toolIn(t, lang).href.slice(1, -1);
  const navLinks = TOOLS.filter((t) => MAIN_NAV.includes(t.slug)).map((t) => { const x = toolIn(t, lang); return `<a href="${x.href}"${p.path === toolPath(t) ? ' aria-current="page"' : ''}>${isEn ? t.nav : x.title}</a>`; }).join('')
    + `<a href="${ui.prefix}/#tools">${ui.navAll || ui.allTools}</a>`;
  // Language switcher: the same page in the other language when it exists, else that language's home page.
  const switcher = `<details class="lang"><summary aria-label="${ui.language}: ${ui.short}">${GLOBE}<span>${ui.short}</span></summary><div class="lang-menu">${Object.keys(LANGS).map((l) => {
    const target = vers.find((q) => q.lang === l) || homeOf(l);
    return `<a href="${urlOf(target).replace(SITE_URL, '')}" hreflang="${LANGS[l].ui.hreflang}" lang="${LANGS[l].ui.code}"${l === lang ? ' aria-current="true"' : ''}>${LANGS[l].ui.name}</a>`;
  }).join('')}</div></details>`;
  const alternates = p.key ? [...vers.map((q) => `<link rel="alternate" hreflang="${LANGS[q.lang].ui.hreflang}" href="${urlOf(q)}">`),
    `<link rel="alternate" hreflang="x-default" href="${urlOf(vers.find((q) => q.lang === 'en'))}">`].join('\n') : '';
  const others = TOOLS.filter((t) => toolPath(t) !== p.path);
  const trail = crumbs(p);
  return `<!doctype html>
<html lang="${ui.code}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(p.title)}</title>
<meta name="description" content="${esc(p.description)}">
<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1">
<link rel="canonical" href="${url}">
${alternates}
<meta name="theme-color" content="#6d4aff">
<link rel="icon" href="/favicon.ico" sizes="48x48">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="manifest" href="/manifest.webmanifest">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="${NAME}">
<meta property="og:type" content="${p.crumb === 'Guides' ? 'article' : 'website'}">
<meta property="og:site_name" content="${NAME}">
<meta property="og:locale" content="${ui.ogLocale}">
${vers.filter((q) => q.lang !== lang).map((q) => `<meta property="og:locale:alternate" content="${LANGS[q.lang].ui.ogLocale}">`).join('\n')}
<meta property="og:title" content="${esc(p.title)}">
<meta property="og:description" content="${esc(p.description)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${img}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(ui.ogAlt(plainH1(p)))}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(p.title)}">
<meta name="twitter:description" content="${esc(p.description)}">
<meta name="twitter:image" content="${img}">
<meta name="google-adsense-account" content="ca-pub-2388733415031298">
<link rel="preload" href="${asset('assets/fonts/inter-latin.woff2')}" as="font" type="font/woff2" crossorigin>
<style>${INLINE_CSS}</style>
<script src="${asset('assets/config.js')}" defer></script>
<script src="${asset('assets/site.js')}" defer></script>
${p.tool && !isEn ? `<script src="${asset(`assets/i18n/${lang}.js`)}" defer></script>` : ''}
${p.tool ? `<link rel="modulepreload" href="${asset('assets/app.js')}">\n<script type="module" src="${asset('assets/app.js')}"></script>\n<link rel="preconnect" href="https://cdn.jsdelivr.net" crossorigin>` : ''}
<script type="application/ld+json">${jsonLd(p)}</script>
</head>
<body>
<script>try{var O={es:['Esta página también está en español.','Ver en español'],'pt-BR':['Esta página também está em português.','Ver em português'],de:['Diese Seite gibt es auch auf Deutsch.','Auf Deutsch ansehen'],fr:['Cette page existe aussi en français.','Voir en français'],en:['This page is also available in English.','View in English']},h=document.documentElement.lang,w=(navigator.languages||[navigator.language]).map(function(l){return /^pt/i.test(l)?'pt-BR':l.slice(0,2).toLowerCase()}).find(function(l){return O[l]}),a=w&&w!==h&&document.querySelector('link[rel=alternate][hreflang="'+w+'"]');if(a&&!localStorage.getItem('lang-offer-closed')&&!localStorage.getItem('lang-choice')){var d=document.createElement('div');d.className='lang-bar';d.lang=w;d.innerHTML='<span>'+O[w][0]+'</span><a href="'+new URL(a.href).pathname+'" hreflang="'+w+'">'+O[w][1]+'</a><button type="button" aria-label="Close">×</button>';document.body.prepend(d)}}catch(e){}</script>
<header class="top">
  <div class="wrap">
    <a class="logo" href="${ui.prefix}/" aria-label="${ui.homeAria}"><img src="${asset('assets/logo.svg')}" width="32" height="32" alt="">${NAME}</a>
    <nav class="nav" aria-label="${ui.tools}">${navLinks}</nav>
    <a class="btn sm install-btn" href="/guides/install-app/" aria-label="${ui.installApp}">${ICONS.phone.replace(/22/g, '16')}<span>${ui.installApp}</span></a>
    ${switcher}
    <button class="menu-btn" type="button" aria-label="${ui.menu}"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg></button>
  </div>
</header>
<main class="wrap">
  ${trail ? `<nav class="crumbs" aria-label="Breadcrumb">${trail.map((c, i) => (i < trail.length - 1 ? `<a href="${c.url.replace(SITE_URL, '')}">${c.name}</a>` : `<span aria-current="page">${c.name}</span>`)).join('<span class="sep">›</span>')}</nav>` : ''}
  <div class="hero"${p.plain ? ' style="text-align:left;padding-bottom:0"' : ''}>
    <h1>${p.h1}</h1>
    ${p.lead ? `<p>${p.lead}</p>` : ''}
    ${p.crumb === 'Guides' ? `<p class="updated">${LANGS[p.lang].ui.updated || 'Updated'} <time datetime="${datesOf(p).modified}">${new Date(datesOf(p).modified + 'T12:00:00Z').toLocaleDateString(lang === 'en' ? 'en-US' : LANGS[lang].ui.hreflang, { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' })}</time> · ${readMinutes(p)} ${LANGS[p.lang].ui.minRead || 'min read'}</p>` : ''}
    ${p.badges ? `<div class="badges">${p.badges.map((b) => `<span class="badge">${b}</span>`).join('')}</div>` : ''}
  </div>
  ${p.home ? `${toolGrid(lang)}\n  <div class="ad" data-slot="top"></div>` : ''}
  ${p.tool ? `<div class="tool" data-tool="${p.tool}" data-name="${esc(shortName(p))}"${p.format ? ` data-format="${p.format}"` : ''}${p.fx ? ` data-fx='${JSON.stringify(p.fx)}'` : ''}${p.note ? ` data-note="${esc(p.note)}"` : ''}${p.suffix ? ` data-suffix="${esc(p.suffix)}"` : ''}${p.quality ? ` data-quality="${p.quality}"` : ''}${p.recPrimary ? ' data-rec="primary"' : ''}${nextOf(p) ? ` data-next="${esc(nextOf(p))}"` : ''}><noscript>${ui.noscript}</noscript></div>
  <div class="ad" data-slot="top"></div>` : ''}
  ${body || ''}
  ${p.steps ? `<div class="section"><h2>${ui.howItWorks}</h2><div class="steps">${p.steps.map(([n, t]) => `<div class="card"><b>${n}</b><p>${t}</p></div>`).join('')}</div></div>` : ''}
  ${p.content ? `<div class="section prose">${withVideo(p)}</div>` : ''}
  ${!isEn && p.tool && localGuideFor(p) ? (() => { const g = localGuideFor(p); return `<a class="callout guide-link" href="${urlOf(g).replace(SITE_URL, '')}">${ICONS.book}<span><b>${ui.stepGuide}</b>${plainH1(g)}</span></a>`; })() : ''}
  ${isEn && TOOL_GUIDE[p.path] ? (() => { const g = GUIDES.find((x) => x.slug === TOOL_GUIDE[p.path]); return `<a class="callout guide-link" href="/guides/${g.slug}/">${ICONS.book}<span><b>Step-by-step guide</b>${g.title}</span></a>`; })() : ''}
  ${p.tool ? '<div class="ad" data-slot="middle"></div>' : ''}
  ${p.tool ? `<div class="section"><h2>${ui.moreTools}</h2><div class="cards rail">${others.map((t) => toolCardIn(t, lang)).join('')}</div></div>
  ${isEn ? `<div class="section"><h2>Popular conversions</h2>${CONVERSION_LINKS}</div>` : localConversions(lang).length ? `<div class="section"><h2>${ui.popularConv}</h2>${localConvChips(lang)}</div>` : ''}${installHTML(ui)}` : ''}
  ${p.faq ? `<div class="section"><h2>${ui.faq}</h2>${p.faq.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('')}</div>` : ''}
  ${p.crumb === 'Guides' && isEn ? `<div class="section"><h2>More guides</h2><div class="cards">${GUIDES.filter((g) => `guides/${g.slug}` !== p.path).slice(0, 6).map(guideCard).join('')}</div></div>` : ''}
  ${p.crumb === 'Guides' && !isEn && sameLangGuides(p).length ? `<div class="section"><h2>${ui.moreGuides}</h2><div class="cards">${sameLangGuides(p).map(localGuideCard).join('')}</div></div>` : ''}
  ${p.plain ? '' : '<div class="ad" data-slot="bottom"></div>'}
</main>
<footer>
  <div class="wrap">
    <div class="fbar"><span>© <span data-year></span> ${NAME} · ${ui.footerTagline}</span><span class="social"><a href="https://ko-fi.com/melocut" target="_blank" rel="noopener" class="kofi">☕ <span>${ui.support}</span></a>${SOCIAL.map((s) => `<a href="${s.url}" target="_blank" rel="noopener me" aria-label="${NAME} on ${s.name}">${s.icon}<span>${s.name}</span></a>`).join('')}</span></div>
    <div class="fcols">
      <nav aria-label="${ui.fTools}"><b>${ui.fTools}</b>${TOOLS.map((t) => { const x = toolIn(t, lang); return `<a href="${x.href}"${x.english ? ' hreflang="en"' : ''}>${x.title}${x.english ? `<span class="en-tag" title="${ui.inEnglish}">EN</span>` : ''}</a>`; }).join('')}</nav>
      ${isEn ? `<nav aria-label="Conversions"><b>Conversions</b>${CONVERSIONS.map((c) => `<a href="/${c.slug}/">${c.label}</a>`).join('')}</nav>` : localConversions(lang).length ? `<nav aria-label="${ui.conversions}"><b>${ui.conversions}</b>${localConversions(lang).map((q) => `<a href="${urlOf(q).replace(SITE_URL, '')}">${q.convLabel}</a>`).join('')}</nav>` : ''}
      <nav aria-label="${ui.fHelp}"><b>${ui.fHelp}</b><a href="${isEn ? "/guides/" : urlOf(ALL.find((q) => q.lang === lang && q.key === "guides")).replace(SITE_URL, "")}">${isEn ? ui.fGuides : NAV_TEXT[lang][2]}</a><a href="/guides/install-app/">${ui.fInstall}</a><a href="/about/">${ui.fAbout}</a><a href="/privacy/">${ui.fPrivacy}</a><a href="/terms/">${ui.fTerms}</a></nav>
      <nav aria-label="${ui.language}"><b>${ui.language}</b>${Object.keys(LANGS).map((l) => { const target = vers.find((q) => q.lang === l) || homeOf(l); return `<a href="${urlOf(target).replace(SITE_URL, '')}" hreflang="${LANGS[l].ui.hreflang}" lang="${LANGS[l].ui.code}">${LANGS[l].ui.name}</a>`; }).join('')}</nav>
    </div>
  </div>
</footer>
</body>
</html>
`;
}

for (const p of ALL) {
  const dir = path.join(ROOT, p.path);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.html'), page(p));
}
fs.writeFileSync(path.join(ROOT, '404.html'), page({
  lang: 'en', path: '404', title: `Page not found | ${NAME}`, description: 'Page not found.', h1: 'Page not found',
  lead: "That page doesn't exist, or it moved. Pick a tool below, or go back to the <a href=\"/\">home page</a> or the <a href=\"/guides/\">guides</a>.", plain: false,
  body: `<div class="cards">${TOOLS.map((t) => toolCardIn(t, 'en')).join('')}</div><div class="section"><h2>Popular conversions</h2>${CONVERSION_LINKS}</div>`,
}).replace('<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1">', '<meta name="robots" content="noindex">')
  // AdSense: no ads on error pages.
  .replace('<div class="ad" data-slot="bottom"></div>', '').replace(/<html lang="([^"]+)">/, '<html lang="$1" data-noads>'));
fs.writeFileSync(path.join(ROOT, 'robots.txt'), `User-agent: *\nAllow: /\nDisallow: /admin/\n\nSitemap: ${SITE_URL}/sitemap.xml\n`);
const priority = (p) => (p.key === 'home' ? '1.0' : p.tool ? '0.9' : p.crumb === 'Guides' ? '0.7' : '0.4');
// Video sitemap entry for pages that embed the how-to video.
const xmlEsc = (s) => esc(s).replace(/'/g, '&apos;');
const videoEntry = (p) => (p.video ? `<video:video><video:thumbnail_loc>${SITE_URL}${p.video.poster}</video:thumbnail_loc><video:title>${xmlEsc(p.video.name)}</video:title>`
  + `<video:description>${xmlEsc(p.video.description)}</video:description><video:content_loc>${SITE_URL}${p.video.src}</video:content_loc>`
  + `<video:duration>${parseInt(p.video.duration.replace(/\D/g, ''), 10)}</video:duration><video:publication_date>${p.video.uploaded}</video:publication_date><video:family_friendly>yes</video:family_friendly></video:video>` : '');
const altLinks = (p) => (p.key ? versions(p).map((q) => `<xhtml:link rel="alternate" hreflang="${LANGS[q.lang].ui.hreflang}" href="${urlOf(q)}"/>`).join('')
  + `<xhtml:link rel="alternate" hreflang="x-default" href="${urlOf(versions(p).find((q) => q.lang === 'en'))}"/>` : '');
fs.writeFileSync(path.join(ROOT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1" xmlns:video="http://www.google.com/schemas/sitemap-video/1.1" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${ALL.map((p) => `  <url><loc>${urlOf(p)}</loc><lastmod>${datesOf(p).modified}</lastmod><priority>${priority(p)}</priority>${altLinks(p)}<image:image><image:loc>${ogImage(p)}</image:loc></image:image>${videoEntry(p)}</url>`).join('\n')}
</urlset>
`);
// llms.txt: a plain map of the site for AI assistants (llmstxt.org).
fs.writeFileSync(path.join(ROOT, 'llms.txt'), `# ${NAME}

> ${NAME} is a set of free audio tools that run entirely in the browser, on phones and computers. Files are processed on the user's device with FFmpeg (WebAssembly) and are never uploaded. No sign-up. Audio files get no watermark; videos made with Song to Video carry a small melocut.com mark. It makes iPhone (M4R) and Android ringtones, cuts and joins audio, converts video to MP3, converts between audio formats and adds effects such as slowed + reverb, nightcore, 8D audio, bass boost and AI noise removal.

## Tools
${TOOLS.map((t) => `- [${t.title}](${SITE_URL}/${t.slug}/): ${t.blurb}`).join('\n')}

## Converters
${CONVERSIONS.map((c) => `- [${c.label}](${SITE_URL}/${c.slug}/)`).join('\n')}

## Guides
${GUIDES.map((g) => `- [${g.title}](${SITE_URL}/guides/${g.slug}/): ${g.blurb}`).join('\n')}

## Other languages
${Object.keys(LANGS).filter((l) => l !== 'en').map((l) => `- [${LANGS[l].ui.name}](${urlOf(homeOf(l))})`).join('\n')}

## About
- [About and contact](${SITE_URL}/about/)
- [Privacy policy](${SITE_URL}/privacy/)
- [Terms of use](${SITE_URL}/terms/)
`);
// Page list for the social-image generator (og.mjs).
fs.writeFileSync(path.join(path.dirname(ROOT), 'pages.json'), JSON.stringify(ALL.map((p) => ({ slug: slugOf(p), h1: plainH1(p), lead: strip(p.lead || ''), tag: LANGS[p.lang].ui.tag })), null, 1));
// The private admin page is hand-written; point it at the current versioned stylesheet and logo.
const adminFile = path.join(ROOT, 'admin', 'index.html');
if (fs.existsSync(adminFile)) fs.writeFileSync(adminFile, fs.readFileSync(adminFile, 'utf8')
  .replace(/\/assets\/style\.css(\?v=[0-9a-f]+)?/, asset('assets/style.css')).replace(/\/assets\/logo\.svg(\?v=[0-9a-f]+)?/, asset('assets/logo.svg')));
console.log(`Built ${ALL.length + 1} pages for ${SITE_URL} (${Object.keys(LANGS).map((l) => `${l}: ${ALL.filter((p) => p.lang === l).length}`).join(', ')})`);
