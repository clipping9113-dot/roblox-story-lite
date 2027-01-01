# In this town: where things stand (2026-12-28, 7:55 PM New York)

All five new videos and liar-shoes-long are finished, in project files `in-this-town/`. Nothing is left from this batch; start the next one in a fresh thread.

- Rule: every video is 60 seconds or longer. The voice is Andrew at normal speed since Dec 28, 11:28 PM (about 190 words a minute), so 300 words is about 1:33. Older recordings used 1.4x.

How to make one (scripts are in project files `in-this-town/build/`; copy that folder to `/tmp/build`, and the `.sh` files to `/tmp`):
1. Write `<name>.py` (copy neck.py). It writes `stories/<slug>/story.json`. Never edit story.json by hand.
2. `node tools/check.mjs stories/<slug>`, then `node tools/voice.mjs stories/<slug>` (one line per request, saved lines are reused; `build/voice/<slug>/` holds them, copy into `stories/<slug>/voice/`).
3. `hear.sh <slug>` compares the recording with the script.
4. `node tools/render.mjs stories/<slug> qa`, then `sheet`, and look at `out/sheet.jpg`.
5. `finish.sh <slug>` renders, mixes and saves the video. One render at a time.

A shot's `on` word matches the first time that word appears in the line, so pick a word that appears once.
On a new machine, link `node_modules/playwright` to the preinstalled Playwright.

New look (2026-12-29): every NEW town video uses `"look": "clean"` (`save()` in project files `in-this-town/build/lib.py` adds it by itself). Sample story: stories/look-sample. Measured on 4 cores: about 2 s per 1080p frame against 0.9 s for the old look, so allow about twice the render time.
