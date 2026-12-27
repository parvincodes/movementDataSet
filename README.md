# movementDataSet

Animated stick-figure explainers of exercise form, with the cues and common mistakes for each movement written down as structured data.

Each animation runs in the browser with no dependencies. It shows two views of the movement, live joint-angle readouts, play/pause and speed controls, and a toggle that overlays the most common mistake as a dashed red "ghost".

> The angles come from a simplified forward-kinematics model of a stick figure, not from measured motion capture. Treat them as illustrative.

## View it

Open `docs/index.html` in a browser for the full gallery, or `docs/<slug>.html` for a single exercise.

To publish with GitHub Pages: **Settings → Pages → Deploy from branch → `main` / `/docs`**.

## What's in here

| Exercise | Slug | Views | Common mistake shown |
|---|---|---|---|
| Hindu pushup (dand) | `hindu` | side, front | hips stay high with no scoop; elbows flare |
| Push-up | `pushup` | side, top | hips sag; elbows flared to ~90° |
| Bodyweight squat | `squat` | side, front | knees cave in; heels lift |
| Forward lunge | `lunge` | side, front | front knee out of line |
| Side squat (lateral lunge) | `sidesquat` | front, side (working leg) | knee caves in; chest collapses |
| Standing overhead press | `press` | front, side | lower back arches, ribs flare |
| Overhead carry | `carry` | side (walking), front | bar drifts forward, low back arches; bar dips per step |
| Thruster | `thruster` | side, back | chicken neck; elbows drop in the rack; shoulders shrug to the ears on the press |
| Goblet squat | `gobletsquat` | front, side | chest drops and weight drifts away; knees fall inward |
| Wall sit | `wallsit` | side, front | feet too close to the wall; back peels away |
| Farmers walk | `farmerswalk` | front, side | back rounds; shoulders creep up to the ears |
| Suitcase carry | `suitcasecarry` | front, side | body tips toward the weight; other shoulder hikes |
| Cossack squat | `cossacksquat` | front, side (bent leg nearest) | heel lifts; bent knee falls inward; chest drops |
| Bulgarian squat | `bulgariansquat` | side, front | front knee past the toes, heel lifts, knee falls inward |
| Rabbit jumps | `rabbitjumps` | side, front | hips shoot up high, weight tips onto the hands |
| Duck walk | `duckwalk` | side, front | hips rise with each step; chest drops |
| Shoulder wall slides | `wallslides` | front, side | low back arches; hands come off the wall |
| Chair squat | `chairsquat` | side, front | chest folds over; knees fall inward |
| Supported squat | `supportedsquat` | side, front | leans on the counter; heels lift |
| Step-up and step-down | `stepup` | side, front | heel lifts; knee falls inward; body tips forward |
| Floor to countertop lift | `counterlift` | side, front | legs stay straight, back rounds, object drifts away |
| Faulty squat (example of bad form) | `squat-valgus` | side, front | knees past toes and caving in, with a green aligned-form ghost for comparison |

The full cues, mistakes and readouts for every exercise are in [`data/exercises.json`](data/exercises.json).

## Layout

```
animations/   one self-contained HTML <section> per exercise (the source of truth)
  SPEC.md     the shared spec every animation follows (ids, colors, layout, verification)
data/         exercises.json: names, views, cues, common mistakes, readouts
docs/         generated pages: index.html (gallery) and one page per exercise
tools/
  build.py        rebuilds docs/ from data/ + animations/
  record_gifs.py  renders each animation to looping GIFs (not yet run, see CLAUDE.md)
```

## Adding an exercise

1. Write `animations/<slug>.html` following `animations/SPEC.md`. Every id must be prefixed with `<slug>-`, and all JS must live in an IIFE scoped to `#ex-<slug>`.
2. Add an entry to `data/exercises.json`.
3. Run `python3 tools/build.py`.

## Color legend

- **Teal `#1D9E75`**: correct-form cues and alignment guides
- **Dashed red `#E24B4A`**: the common mistake
- **Ink `#2C2C2A`**: the figure itself
