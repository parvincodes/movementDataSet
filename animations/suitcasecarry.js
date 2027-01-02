// Suitcase carry: walking in place while the floor scrolls. The weight is in the right hand, the left arm swings.
(() => {
  const { skeleton, step, add } = Body, HALF = 24;
  Guide('suitcasecarry', {
    period: 2, yaw: 28, at: [0, 126, 0], tall: 300, wide: 190,
    pose(p, bad) {
      const swing = 16 * Math.cos(2 * Math.PI * p);
      const J = skeleton({
        hips: [bad ? 5 : 0, 143.5 + 1.2 * Math.cos(4 * Math.PI * (p - 0.3)) - (bad ? 2 : 0), 0], lean: 0, roll: bad ? -15 : 0, hike: bad ? { L: 8 } : null,
        feet: { R: step(-1, p, 12, HALF, 8, 15, 35, 10), L: step(1, p + 0.5, 12, HALF, 8, 15, 35, 10) },
        knee: { R: [0, 0, 1], L: [0, 0, 1] }, elbow: sg => [sg * 0.5, 0, -1], grip: 'fist',
        hand: (sg, S) => sg < 0 ? add(S, [-12, -80.6, 0]) : add(S, [bad ? 22 : 12, -74, swing])
      });
      J.roll = bad ? 15 : 0;
      return J;
    },
    props(kit, J, p) { kit.marks(HALF * 2 / 0.6 * p); kit.kettlebell(kit.grip(J.R), 12); },
    phase: p => (p < 0.5 ? 'Right' : 'Left') + ' foot steps: stay as tall as if both hands were empty',
    readouts: [J => J.roll, J => Math.atan2(J.L.S[1] - J.R.S[1], J.L.S[0] - J.R.S[0]) * 180 / Math.PI, J => J.lean],
    lines: J => [[[0, 0, 0], [0, 262, 0]], [J.R.S, J.L.S]]
  });
})();
