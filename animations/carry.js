// Overhead carry: walking in place with a barbell locked out overhead while the floor scrolls.
(() => {
  const { skeleton, step, add } = Body, HALF = 18;
  Guide('carry', {
    period: 2, yaw: 50, at: [0, 160, 0], tall: 366, wide: 235,
    pose(p, bad) {
      const dip = bad ? 5 * Math.cos(2 * Math.PI * p) : 0;
      const J = skeleton({
        hips: [0, 143.5 + 0.9 * Math.cos(4 * Math.PI * (p - 0.3)) - (bad ? 2 : 0), bad ? 8 : 0], lean: bad ? -9 : 0, headLean: bad ? 4 : 0, round: bad ? -8 : 0,
        feet: { R: step(-1, p, 12, HALF, 7, 15, 30, 8), L: step(1, p + 0.5, 12, HALF, 7, 15, 30, 8) },
        knee: { R: [0, 0, 1], L: [0, 0, 1] }, elbow: sg => [sg, -0.2, bad ? 0.6 : 0], grip: 'fist',
        hand: (sg, S) => add(S, bad ? [sg * 16, 66 + sg * dip, 34] : [sg * 16, 79.9, 0])
      });
      const a = add(J.R.W, Body.unit(Body.sub(J.R.W, J.R.E)), 6.5), b = add(J.L.W, Body.unit(Body.sub(J.L.W, J.L.E)), 6.5);
      J.bar = [a, b];
      return J;
    },
    props(kit, J, p) { kit.marks(HALF * 2 / 0.6 * p); kit.barbell(Body.mixPoint(J.bar[0], J.bar[1], 0.5), 92, J.bar[1][1] - J.bar[0][1]); },
    phase: p => (p < 0.5 ? 'Right' : 'Left') + ' foot steps: short and steady, bar stays over the middle of your feet',
    readouts: [J => 180 - J.elbowBend('R'), J => J.armRaise('R'), J => J.hipBend('R')],
    lines: () => [[[0, 0, 0], [0, 312, 0]]]
  });
})();
