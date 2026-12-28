# In this town: where things stand (2026-12-28, 6:20 PM New York)

Paused by the user until usage resets at 7:40 PM.

- Finished and in project files `in-this-town/`: brag-heads, eavesdrop-necks, sorry-shrink, someone-thinking-glow, liar-shoes-long (for YouTube).
- **Left to do: late-younger.** The story is already fixed (the bus picture now waits for "nobody"). Only the render is missing: run `finish.sh late-younger` (about 6 minutes), then `chk.sh late-younger`, view its one contact sheet, and report it.
- Rule: every video is 60 seconds or longer; aim for about 300 words and check the voice length (62 s or more) before rendering.

How to make one (scripts are in project files `in-this-town/build/`; copy that folder to `/tmp/build`, and the `.sh` files to `/tmp`):
1. Write `<name>.py` (copy neck.py). It writes `stories/<slug>/story.json`. Never edit story.json by hand.
2. `node tools/check.mjs stories/<slug>`, then `node tools/voice.mjs stories/<slug>` (one line per request, saved lines are reused; `build/voice/<slug>/` holds them, copy into `stories/<slug>/voice/`).
3. `hear.sh <slug>` compares the recording with the script.
4. `node tools/render.mjs stories/<slug> qa`, then `sheet`, and look at `out/sheet.jpg`.
5. `finish.sh <slug>` renders, mixes and saves the video. One render at a time.

A shot's `on` word matches the first time that word appears in the line, so pick a word that appears once.
On a new machine, link `node_modules/playwright` to the preinstalled Playwright.
