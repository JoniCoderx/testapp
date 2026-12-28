# QA

Run from this folder. `BASE` picks the site (default: the live one). Ads and analytics are blocked in every test.

    python3 media.py                       # once: makes the synthetic test files (needs numpy, Pillow, ffmpeg)
    node crawl.mjs                         # every page at 4 screen sizes: errors, overflow, SEO, hreflang, links
    node tools.mjs && python3 verify.py    # exports from every tool, then measures the audio itself
    node edge.mjs                          # bad files, cancel, dropped connections, offline, keyboard
    node zoom.mjs                          # waveform zoom with mouse and touch, and exact cuts in the export

Local build: `cd ../site && python3 -m http.server 8091`, then `BASE=http://127.0.0.1:8091/ node ...`.
