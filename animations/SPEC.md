# How the guides are built

Each guide shows one exercise as a shaded, moving 3D figure on a black stage, with the common mistake beside it on request.

- `animations/figure.js` is shared. It holds the skeleton, the body drawn around it (WebGL, no libraries), the equipment and the player.
- `animations/<slug>.js` holds one exercise: how the body moves, the mistake, the phase captions and the angles.
- `data/exercises.json` holds every word on the page except the phase captions.
- `tools/build.py` puts the three together in `docs/`. Never edit `docs/` by hand.

## Writing a guide

    (() => {
      const { skeleton, foot, ease, mix, add } = Body;
      Guide('<slug>', {
        period: 4,                    // seconds for one repetition at speed 1
        yaw: 38,                      // camera for the "Angled" view: 0 = front, 90 = side, 180 = back
        at: [0, 128, 0], tall: 300,   // point in the middle of the picture, and height that fits in it
        wide: 200, floor: 120,        // width that must fit, and radius of the floor disc
        pose(p, bad) { return skeleton({ ... }); },   // p runs 0..1; bad = the common mistake
        props(kit, J, p) { kit.kettlebell(kit.grip(J.R)); },   // optional equipment
        phase: p => 'Going down: ...',
        readouts: [J => J.kneeBend('R'), ...],         // three angles, same order as in the JSON
        lines: J => [[pointA, pointB], ...]            // "Show guide lines"
      });
    })();

Axes: x = sideways (negative is the figure's right), y = height above the floor, z = forward. Standing hip height is about 143.

`skeleton` takes `hips`, `lean`, `roll` and `headLean` in degrees, `round` (+ rounds the back, - arches it), `shrug`, `hike`, `headOut`,
`feet` (from `foot` or `step`), `knee` and `elbow` (the direction each joint points), `hand` (where each wrist goes),
`grip` (`'open'`, `'fist'`, or `{dir, normal}` for a flat palm) and `mirror`.
Knees and elbows are solved, so limbs always stay connected and keep their length.

## Rules

- The good figure wears green and the mistake wears red. Never use color alone: the page also labels them and says what is wrong and how to fix it.
- The movement must end where it starts, so that it loops without a jump.
- Hands and feet on the floor stay put. In walking guides the floor marks scroll instead.
- `J.stretch` must stay at or below 0. Above 0, a hand or foot is out of reach.
- The whole figure stays in the picture from every angle, alone and side by side, at phone width.
- Plain words, sentence case. Most readers have never trained before.
- All drawings and text are original. Don't trace or copy figures, logos or wording from apps or videos.

## Check before finishing

1. `python3 tools/build.py`, then `node --check` on each script.
2. Open the page in a browser at 390 px and at full width. Look at every view, with and without the mistake.
