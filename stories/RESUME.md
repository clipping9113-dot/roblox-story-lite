# In this town: where things stand (2027-01-01)

Batch 2 (hold-the-door, illegal-first, shadow-swap, sit-once, mom-winds-sun) is built; dates and ids are in the project memory `in-this-town-batch-2.md`. Start the next batch in a fresh thread, from this branch.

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

Added with batch 2 (2027-01-01):
- Long renders: `queue.sh <slug> <slug>` runs `finish.sh` one after another. `render.mjs --resume=1` keeps frames in `out/.frames` and draws only the missing ones. To patch a shot, delete its frames and run `finish.sh` again. Delete `.frames` when the video is posted.
- `sheet.sh <slug> <build> [shots]` shows the shots before rendering (skip `qa`, it is slow in the clean look). `chk.sh <slug>` is the final check. Don't run either during a render; both slow down a lot.
- Shot fields: `shadow` (borrowed shadow, with `rot` for its direction), act `cartwheel`, thing `swaddle` (baby), set `hilltop` (flat top). Look at mom-winds-sun and shadow-swap for examples.
- A group shot with no `who` keeps the previous shot's cast; use an insert for an empty scene.
