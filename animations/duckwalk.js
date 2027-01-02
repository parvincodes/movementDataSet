// Duck walk: walking in place in a deep squat while the floor scrolls. Half a stride is 12 units.
(() => {
  const { skeleton, step, add } = Body, HALF = 12, HIP = 54;
  Guide('duckwalk', {
    period: 2.6, at: [0, 84, 0], tall: 215, wide: 180, floor: 100,
    pose(p, bad) {
      const rise = bad ? 22 + 16 * Math.cos(4 * Math.PI * p) : 0, out = bad ? -0.2 : 0.55;
      return skeleton({
        hips: [(bad ? 5 : 3) * -Math.sin(2 * Math.PI * (p - 0.05)), HIP + rise, -34], lean: bad ? 48 : 20, headLean: bad ? 55 : 6, round: bad ? 7 : 0,
        feet: { R: step(-1, p, 24, HALF, 9, 0, 40, 14), L: step(1, p + 0.5, 24, HALF, 9, 0, 40, 14) },
        knee: { R: [-out, 0, 1], L: [out, 0, 1] }, elbow: sg => [sg, -0.8, 0],
        hand: (sg, S, t) => add(add(add(t.N, t.up, -20), t.fwd, 28), [sg * 4, 0, 0]), grip: sg => ({ dir: [-sg * 0.1, 1, 0.5], normal: [-sg, 0, 0] })
      });
    },
    props(kit, J, p) { kit.marks(40 * p, 92); },
    phase: p => (p < 0.5 ? 'Right' : 'Left') + ' foot steps: stay low, chest tall',
    readouts: [J => J.kneeBend('R'), J => J.hipBend('R'), J => J.lean],
    lines: () => [[[-60, HIP, -34], [60, HIP, -34]]]
  });
})();
