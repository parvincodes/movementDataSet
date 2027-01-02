# movementDataSet

Animated 3D guides to exercise form, with steps, tips and common mistakes for each movement written down as structured data.

Each guide runs in the browser with no dependencies. Turn the figure by dragging it, slow it down, pause it, or show the common mistake next to good form.

> The angles come from a simplified model of a body, not from measured motion capture. Treat them as illustrative.

## View it

Open `docs/index.html` in a browser for the full gallery, or `docs/<slug>.html` for a single exercise.

To publish with GitHub Pages: **Settings → Pages → Deploy from branch → `main` / `/docs`**.

## What's in here

| Exercise | Slug | Common mistake shown |
|---|---|---|
| Hindu pushup (dand) | `hindu` | hips stay high with no scoop; elbows flare |
| Push-up | `pushup` | hips sag; elbows flared to ~90° |
| Bodyweight squat | `squat` | knees cave in; heels lift |
| Forward lunge | `lunge` | step too short; front knee past the toes and falling inward |
| Side squat (lateral lunge) | `sidesquat` | knee caves in; chest collapses |
| Standing overhead press | `press` | lower back arches, ribs flare |
| Overhead carry | `carry` | bar drifts forward, low back arches; bar dips per step |
| Thruster | `thruster` | chicken neck; elbows drop in the rack; shoulders shrug to the ears on the press |
| Goblet squat | `gobletsquat` | chest drops and weight drifts away; knees fall inward |
| Wall sit | `wallsit` | feet too close to the wall; back peels away |
| Farmers walk | `farmerswalk` | back rounds; shoulders creep up to the ears |
| Suitcase carry | `suitcasecarry` | body tips toward the weight; other shoulder hikes |
| Cossack squat | `cossacksquat` | heel lifts; bent knee falls inward; chest drops |
| Bulgarian squat | `bulgariansquat` | front knee past the toes, heel lifts, knee falls inward |
| Rabbit jumps | `rabbitjumps` | hands land before the feet; hips shoot up high |
| Duck walk | `duckwalk` | hips rise with each step; chest drops |
| Shoulder wall slides | `wallslides` | low back arches; hands come off the wall |
| Chair squat | `chairsquat` | chest folds over; knees fall inward |
| Supported squat | `supportedsquat` | leans on the counter; heels lift |
| Step-up and step-down | `stepup` | heel lifts; knee falls inward; body tips forward |
| Floor to countertop lift | `counterlift` | legs stay straight, back rounds, object drifts away |
| Faulty squat (example of bad form) | `squat-valgus` | knees past toes and caving in, with good form beside it to compare |

The equipment, steps, tips, mistakes and readouts for every exercise are in [`data/exercises.json`](data/exercises.json).

## Layout

```
animations/
  figure.js    shared: skeleton, shaded body, equipment, player
  <slug>.js    one exercise: movement, mistake, phase captions, angles
  SPEC.md      how to write a guide, and the rules every guide follows
data/          exercises.json: names, equipment, steps, tips, mistakes, readouts
docs/          generated pages: index.html (all guides) and one page per exercise
tools/
  build.py         rebuilds docs/ from data/ and animations/
  record_gifs.js   records guides as looping GIFs into gifs/ (needs Playwright and ffmpeg)
```

## Adding an exercise

1. Write `animations/<slug>.js` following `animations/SPEC.md`.
2. Add an entry to `data/exercises.json`.
3. Run `python3 tools/build.py`.

## Colors

- **Green shirt**: correct form
- **Red shirt**: the common mistake
- **Dashed teal lines**: alignment guides, off until you turn them on
