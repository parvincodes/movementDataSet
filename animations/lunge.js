// Forward lunge. The right foot steps out, both knees bend to about 90 degrees, then it pushes back.
(() => {
  const { skeleton, foot, track, mix, add } = Body;
  const K = { stand: 0.1, out: 0.28, low: 0.46, hold: 0.54, up: 0.72, home: 0.9 };
  Guide('lunge', {
    period: 5, yaw: 55, at: [0, 122, 50], tall: 300, wide: 240, floor: 130,
    pose(p, bad) {
      const at = (a, b, c) => track(p, [[K.stand, a], [K.out, b], [K.low, c], [K.hold, c], [K.up, b], [K.home, a]]);
      const s = at(0, 0, 1), far = bad ? 78 : 118, air = track(p, [[K.stand, 0], [0.19, 9], [K.out, 0], [K.up, 0], [0.81, 9], [K.home, 0]]);
      return skeleton({
        hips: [0, at(143, bad ? 130 : 119, bad ? 84 : 80), at(-8, bad ? 38 : 52, bad ? 58 : 60)], roll: bad ? -7 * s : 0, lean: mix(2, bad ? 32 : 4, s), headLean: mix(2, bad ? 36 : 2, s), round: bad ? 5 * s : 0,
        feet: { R: foot(-1, 'heel', [-13, air, at(-17, far, far)], 6), L: foot(1, 'toe', [13, 0, 13], 4, at(0, 48, 64)) },
        knee: { R: [bad ? 0.55 * s : -0.05, 0, 1], L: [0.05, -0.4, 1] }, elbow: sg => [sg, 0, -0.5],
        hand: (sg, S, t) => add(add(add(t.P, t.up, 14), t.out, sg * 27), t.fwd, 3), grip: sg => ({ dir: [-sg * 0.35, -0.35, 1], normal: [-sg, 0, 0] })
      });
    },
    phase: p => p < K.stand || p >= K.home ? 'Set: stand tall, feet hip width apart'
      : p < K.out ? 'Step: take one long step forward'
      : p < K.low ? 'Going down: drop straight down, chest tall'
      : p < K.hold ? 'Bottom: both knees at about 90 degrees, back knee just above the floor'
      : p < K.up ? 'Coming up: push through the front heel'
      : 'Step back to the start',
    readouts: [J => J.kneeBend('R'), J => J.kneeBend('L'), J => J.hipBend('R')],
    lines: J => [[J.R.F.ankle, add(J.R.F.ankle, [0, 90, 0])]]
  });
})();
