// Standing overhead press with dumbbells. The forearms stay straight up and down the whole way.
(() => {
  const { skeleton, foot, ease, mix, add, UARM, FARM } = Body, R = Math.PI / 180;
  const up = p => p < 0.1 ? 0 : p < 0.45 ? ease((p - 0.1) / 0.35) : p < 0.58 ? 1 : p < 0.95 ? 1 - ease((p - 0.58) / 0.37) : 0;
  Guide('press', {
    period: 4, yaw: 60, at: [0, 152, 0], tall: 345, wide: 200,
    pose(p, bad) {
      const s = up(p), feet = {}, knee = {}, tip = bad ? -15 * s : 0;
      [['R', -1], ['L', 1]].forEach(([k, sg]) => { feet[k] = foot(sg, 'heel', [sg * 17, 0, -17], 10); knee[k] = [sg * 0.15, 0, 1]; });
      const a = mix(38, 168, s) * R, turn = mix(40, 10, s) * R;
      return skeleton({
        hips: [0, bad ? mix(143, 142, s) : 143, mix(-8, bad ? 8 : -8, s)], lean: 1 + tip, headLean: bad ? -8 * s : 0, round: bad ? -8 * s : 0,
        headOut: bad ? 3 * s : -4 * Math.sin(Math.PI * Math.min(1, s * 1.3)) + 2 * s, feet, knee, grip: 'fist',
        elbow: sg => [sg * mix(0.8, 1, s), -1, 0.5],
        hand: (sg, S) => add(S, [sg * UARM * Math.sin(a) * Math.cos(turn), -UARM * Math.cos(a) + FARM, UARM * Math.sin(a) * Math.sin(turn) - (bad ? 8 * s : 0)])
      });
    },
    props(kit, J) { ['R', 'L'].forEach(k => kit.dumbbell(kit.grip(J[k]))); },
    phase: p => p < 0.1 || p >= 0.95 ? 'Set: weights at your shoulders, wrists over elbows, ribs down'
      : p < 0.45 ? 'Press: push straight up, squeeze your glutes'
      : p < 0.58 ? 'Top: arms by your ears, weight over the middle of your feet'
      : 'Lower: bring the weights back to your shoulders slowly',
    readouts: [J => J.elbowBend('R'), J => J.armRaise('R'), J => J.lean],
    lines: J => [[[0, 0, -4], [0, 315, -4]], [J.R.E, J.R.W], [J.L.E, J.L.W]]
  });
})();
