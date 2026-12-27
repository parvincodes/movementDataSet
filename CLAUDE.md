# Project context for Claude (handoff snapshot, 2026-12-04)

This repo was set up from a claude.ai conversation. This file captures that conversation so work can continue in Claude Code in a terminal.

## Who and why

Parvin is a software engineer who does daily strength work (Indian wrestling-style bodyweight training: dands and squats, plus carries and barbell work). She wanted clear animated references for **correct form** in her exercises, each showing the common mistake next to it. She prefers concrete, visual explanations.

## What was built, in order

1. **Faulty squat** (`animations/faulty-squat-valgus.html`). This is the first animation. It shows the hips and knees flexing and extending and the ankles dorsiflexing and plantarflexing, with the knees travelling past the toes and caving inward (knee valgus) in red. A toggle shows a green aligned-form ghost.
2. **Seven correct-form animations**, each built by a separate subagent against `animations/SPEC.md`: Hindu pushup, push-up, squat, lunge, side squat, overhead press, overhead carry.
3. **Thruster** (`animations/thruster.html`), focused on:
   - no chicken neck: chin tucked in the rack, head back slightly as the bar passes the face, then head through the window
   - elbows high in the front rack (upper arm near parallel to the floor)
   - shoulder blades down and back in the rack, rotating up overhead
   - the shrug mistake **builds during the press**, which is when it usually happens: red arrows show the shoulders rising, and a "neck crunched" bracket sits beside a teal "reach tall" bracket in the back view. The point is to avoid overloading the upper traps.
4. All of these were combined into one gallery page, published as a private claude.ai artifact: https://claude.ai/artifact/D4AcuuwXKAC79WDSt8tbxM (the "Exercise form animations" page; `docs/index.html` here is the same content plus the faulty squat and the cue lists).
5. **Eight more movements**: goblet squat, wall sit, farmers walk, suitcase carry, cossack squat, Bulgarian squat, rabbit jumps, duck walk. Redrawn on 2026-12-27 because the first versions had missing or disconnected body parts. Each now poses one 3D skeleton and projects it into both views, so the views always agree. The helper code at the top of each script is the same in all eight; copy it when adding a movement. Labels use everyday words, and "Show common mistake" also shows a sentence saying what is wrong and how to fix it.
6. **Five beginner movements** (2026-12-27): shoulder wall slides, chair squat, supported squat, step-up and step-down, floor to countertop lift. For adults new to exercise, built on the same 3D skeleton code as item 5.

## Conventions (keep these)

- Read `animations/SPEC.md` before editing or adding an animation. In short:
  - each animation is a single `<section class="ex" id="ex-<slug>">` fragment
  - every id is prefixed with `<slug>-`, including SVG marker ids
  - all JS lives in an IIFE that looks things up through the section root
  - inline styles only, no shared CSS
  - views use `viewBox="0 0 320 330"`, ground near y=300–310, and the figure must stay inside the box on every frame
  - colors: ink `#2C2C2A`, guides `#888780`, card `#F1EFE8`, teal cues `#1D9E75`, red mistake ghost `#E24B4A` (dashed)
  - sentence case, font weights 400/500, font size at least 11px
- Animation loop: `requestAnimationFrame`, phase advances by `dt * speed`, eased with `(1 - cos)/2`. Each animation has two views, a phase caption, and three angle readouts rounded to whole degrees.
- `data/exercises.json` is the dataset (cues, mistakes, views, readouts). Keep it in sync with the animations.
- After any change, run `python3 tools/build.py`. Then verify: `node --check` on each script, and load the page in headless Chromium (Playwright) to confirm there are no page errors and the labels don't overlap.

## Open items (not done yet)

1. **GIF export.** `tools/record_gifs.py` should render each exercise twice (correct and mistake) as looping GIFs into `gifs/`. A first attempt used Playwright's `page.clock`, which advanced time unevenly and made the loops ragged. The current script fakes `requestAnimationFrame` with a fixed 16 ms step instead. It has **not been run yet**. Run it, look at a few GIFs, and tune `FRAMES` so each GIF holds about one clean cycle per exercise (cycle lengths differ).
2. **Storage / sharing.** Parvin was deciding between Google Drive (easy browsing and sharing; Claude on claude.ai can upload there) and S3 (only worth it if an app will serve the files). Now this repo exists, so GitHub Pages from `/docs` may be enough.
3. Possible next exercises: more Indian-wrestling bodyweight work (e.g. baithak variations) or anything else she asks for.
