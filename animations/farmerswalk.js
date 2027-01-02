// Farmers walk: walking in place while the floor scrolls. Half a stride is 24 units.
(() => {
  const { skeleton, step, add } = Body, HALF = 24;
  Guide('farmerswalk', {
    period: 2, at: [0, 126, 0], tall: 300, wide: 190,
    pose(p, bad) {
      return skeleton({
        hips: [0, 143.5 + 1.2 * Math.cos(4 * Math.PI * (p - 0.3)) - (bad ? 3 : 0), 0], lean: bad ? 16 : 0, headLean: bad ? 40 : 0, round: bad ? 7 : 0, shrug: bad ? 9 : 0, headOut: bad ? 4 : 0,
        feet: { R: step(-1, p, 12, HALF, 8, 15, 35, 10), L: step(1, p + 0.5, 12, HALF, 8, 15, 35, 10) },
        knee: { R: [0, 0, 1], L: [0, 0, 1] }, elbow: sg => [sg * 0.3, 0, -1], grip: 'fist',
        hand: (sg, S) => add(S, [sg * 12, bad ? -78 : -80.6, bad ? 4 : 0])
      });
    },
    props(kit, J, p) { kit.marks(HALF * 2 / 0.6 * p); ['R', 'L'].forEach(k => kit.kettlebell(kit.grip(J[k]))); },
    phase: p => (p < 0.5 ? 'Right' : 'Left') + ' foot steps: stand tall, weights hang still by your sides',
    readouts: [J => J.lean, J => J.elbowBend('R'), J => J.kneeBend('R')],
    lines: J => [[[0, 0, 0], [0, 262, 0]], [J.R.S, J.L.S]]
  });
})();
