// Bulgarian squat. The right leg works in front; the top of the left foot rests on the bench.
(() => {
  const { skeleton, foot, ease, mix, add } = Body, BENCH = 44;
  const depth = p => p < 0.1 ? 0 : p < 0.5 ? ease((p - 0.1) / 0.4) : p < 0.6 ? 1 : p < 0.95 ? 1 - ease((p - 0.6) / 0.35) : 0;
  Guide('bulgariansquat', {
    period: 4.5, yaw: 55, at: [0, 124, -14], tall: 295, wide: 250, floor: 130,
    pose(p, bad) {
      const s = depth(p);
      const front = bad ? foot(-1, 'toe', [-17, 0, 53], 8, 24 * s) : foot(-1, 'heel', [-13, 0, 23], 8);
      const back = { ankle: [13, BENCH + 9, -74], heel: [13, BENCH + 18, -71], toe: [13, BENCH + 4, -97] };
      return skeleton({
        hips: [0, mix(142, bad ? 84 : 82, s), mix(12, bad ? 10 : -32, s)], lean: mix(4, bad ? 42 : 14, s), headLean: mix(3, bad ? 45 : 6, s),
        feet: { R: front, L: back }, knee: { R: [bad ? 0.6 * s : 0, 0, 1], L: [0, -0.6, 1] }, elbow: sg => [sg, 0, -0.5],
        hand: (sg, S, t) => add(add(add(t.P, t.up, 14), t.out, sg * 27), t.fwd, 3), grip: sg => ({ dir: [-sg * 0.35, -0.35, 1], normal: [-sg, 0, 0] })
      });
    },
    props(kit) { kit.bench(-116, -78, BENCH, 50); },
    phase: p => p < 0.1 || p >= 0.95 ? 'Set: back foot on the bench, most of your weight on the front foot'
      : p < 0.5 ? 'Going down: drop straight down, like an elevator'
      : p < 0.6 ? 'Bottom: front thigh level, back knee just above the floor'
      : 'Coming up: push through the front heel',
    readouts: [J => J.kneeBend('R'), J => J.shinTilt('R'), J => J.lean],
    lines: J => [[[-13, 0, J.R.F.toe[2]], [-13, 100, J.R.F.toe[2]]]]
  });
})();
