// Step-up and step-down. The right foot leads up and the left foot leads down. Feet move between the floor (z = LOW) and the step (z = ON).
(() => {
  const { skeleton, foot, track, ease, mix, add } = Body, STEP = 34, EDGE = 32, LOW = -25, ON = 68;
  Guide('stepup', {
    period: 7, yaw: 55, at: [0, 142, 10], tall: 335, wide: 220, floor: 130,
    pose(p, bad) {
      const at = keys => track(p, keys);
      const load = ease((p - 0.2) / 0.1) * (1 - ease((p - 0.42) / 0.1)) + ease((p - 0.62) / 0.1) * (1 - ease((p - 0.82) / 0.06));
      const r = [at([[0.06, LOW], [0.22, ON], [0.87, ON], [0.98, LOW]]), at([[0.06, 0], [0.14, 54], [0.22, STEP], [0.87, STEP], [0.91, 50], [0.98, 0]])];
      const l = [at([[0.31, LOW], [0.52, ON], [0.62, ON], [0.82, LOW]]), at([[0.31, 0], [0.42, 52], [0.52, STEP], [0.62, STEP], [0.67, 46], [0.82, 0]])];
      const lift = at([[0.2, 0], [0.31, 45], [0.5, 0], [0.62, 0], [0.8, 30], [0.88, 0]]);
      return skeleton({
        hips: [(bad ? -7 : -3) * load, at([[0.08, 145], [0.22, 143], [0.5, 179], [0.6, 179], [0.86, 143], [0.98, 145]]), at([[0.12, -46], [0.5, 46], [0.6, 46], [0.88, -46]]) + (bad ? 4 * load : 0)],
        lean: at([[0.1, 2], [0.32, 20], [0.5, 2], [0.6, 2], [0.74, 16], [0.9, 2]]) + (bad ? 26 * load : 0), headLean: 4 + (bad ? 46 * load : 0), round: bad ? 6 * load : 0,
        feet: { R: foot(-1, 'toe', [-15, r[1], r[0]], 8, at([[0.87, 0], [0.96, 20], [1, 0]]) + (bad ? 24 * load : 0)), L: foot(1, 'toe', [15, l[1], l[0]], 8, lift) },
        knee: { R: [mix(-0.15, bad ? 0.7 : -0.15, load), 0, 1], L: [0.15, 0, 1] }, elbow: sg => [sg * 0.4, 0, -1],
        hand: (sg, S) => add(S, [sg * 12, -77, 6])
      });
    },
    props(kit) { kit.box([-48, 0, EDGE], [48, STEP, 92]); },
    phase: p => p < 0.06 || p >= 0.98 ? 'Set: stand tall, facing the step'
      : p < 0.22 ? 'Step up: put your whole right foot on the step'
      : p < 0.5 ? 'Press: push through that foot and stand up'
      : p < 0.62 ? 'Top: both feet on the step, stand tall'
      : p < 0.82 ? 'Step down: left foot reaches back, lower yourself slowly'
      : 'Finish: right foot comes down to join it',
    readouts: [J => J.kneeBend('R'), J => J.hipBend('R'), J => J.lean],
    lines: J => [[[J.R.F.toe[0], J.R.F.toe[1], J.R.F.toe[2]], [J.R.F.toe[0], J.R.F.toe[1] + 90, J.R.F.toe[2]]]]
  });
})();
