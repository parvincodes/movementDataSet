# Shared spec: animated exercise-form widget (one exercise per file)

Goal: an animated stick-figure explainer showing CORRECT form for one exercise, in the same
style as a squat animation already built (described below). All 7 files will be pasted into
ONE HTML page, so they must be fully self-contained and must not collide with each other.

## Output
Write exactly one file: /home/claude/exercises/<slug>.html containing ONE HTML fragment:

    <section class="ex" id="ex-<slug>"> ... markup ... <script>(()=>{ ... })();</script></section>

- No DOCTYPE/html/head/body. No external libraries, no network, no images.
- Every element id must start with "<slug>-" (e.g. "lunge-side"). Look elements up only via
  the section root: const root=document.getElementById('ex-<slug>'); root.querySelector('#lunge-side').
- All JS inside the IIFE; no globals. No <style> blocks that target bare tags or shared classes —
  use inline style="" attributes only (the page provides fonts and the button/range/checkbox styling).
- SVG marker ids must also be prefixed (e.g. "lunge-ah").

## Colors (must work on a light page; use these exact values)
- figure ink: #2C2C2A ; ground line/borders: #D3D1C7 ; muted guides/labels: #888780
- card background: #F1EFE8 ; secondary text: #5F5E5A
- correct-form cues (alignment guides, "good" highlights, arrows): #1D9E75 (teal)
- a common-mistake ghost (optional toggle, dashed): #E24B4A (red)
- Font sizes >= 11px. Font weights 400/500 only. Sentence case labels.

## Layout (inside the section)
1. Heading: <h2 style="font-size:18px;font-weight:500;margin:0 0 4px;">Exercise name</h2>
   and one short line (<p style="font-size:14px;color:#5F5E5A;margin:0 0 12px;">) with the key form cue.
2. Controls row (flex, gap 12px): play/pause <button> (text "Pause"/"Play"), "Speed" label +
   <input type="range" min="0.2" max="1.5" step="0.1" value="0.6">, and a checkbox
   "Show common mistake" that overlays a dashed red ghost of the typical error.
3. Two view cards in a grid: grid-template-columns:repeat(auto-fit,minmax(260px,1fr)); gap:12px.
   Each card: background #F1EFE8; border-radius 12px; padding 8px; small 13px caption ("Side view",
   "Front view", or "Top view" if more informative); an <svg viewBox="0 0 320 330" width="100%">.
   Pick the two views that best show the form for this exercise.
4. Phase line (14px) that changes per phase, e.g. "Lowering: hips and knees flex, ankles dorsiflex".
5. Three readout tiles (grid 3 columns, background #F1EFE8, radius 8px, padding 10px 12px,
   13px label in #5F5E5A, 20px/500 value) showing live joint angles in whole degrees (Math.round)
   relevant to this exercise (e.g. elbow flexion, shoulder flexion, hip flexion).

## Animation
- Forward kinematics stick figure: segments as round-capped lines (stroke-width ~6 limbs, 4 arms),
  joints as small circles, head a filled circle (r ~11). Feet as small filled triangles/lines.
- Ground line near y=310. Keep the whole figure inside the viewBox at every frame.
- Loop with requestAnimationFrame; phase p advances by dt*speed; ease with (1-cos)/2.
  Pause stops time. Re-render when the checkbox changes.
- Add teal guide lines/annotations that show what correct form looks like (e.g. knee tracking
  over toes, straight line head-to-heel, stacked wrist over elbow), and short teal labels (11-12px).
- Biomechanically plausible and anatomically correct for proper form. Keep it simple and readable.

## Verify before finishing
- Extract the <script> body and run `node --check` on it (write it to a temp .js file).
- Also run it once in node with a tiny DOM stub, OR at minimum reason through every frame's
  coordinates so nothing leaves the 320x330 box. Fix any issues.
- Reply with just: the file path and a one-line description of the two views chosen.
