// Bodyweight squat. Depth 0 = standing, 1 = thighs about parallel.
(() => {
  const { skeleton, foot, ease, mix, add } = Body;
  const depth = p => p < 0.1 ? 0 : p < 0.5 ? ease((p - 0.1) / 0.4) : p < 0.6 ? 1 : p < 0.95 ? 1 - ease((p - 0.6) / 0.35) : 0;
  Guide('squat', {
    period: 4, at: [0, 128, 0], tall: 300, wide: 246,
    pose(p, bad) {
      const s = depth(p), feet = {}, knee = {};
      [['R', -1], ['L', 1]].forEach(([k, sg]) => {
        feet[k] = bad ? foot(sg, 'toe', [sg * 35, 0, 12], 18, 20 * s) : foot(sg, 'heel', [sg * 26, 0, -17], 18);
        knee[k] = [sg * mix(0.5, bad ? -0.06 : 0.5, s), 0, 1];
      });
      return skeleton({
        hips: [0, mix(143, bad ? 78 : 66, s), mix(-8, bad ? -30 : -46, s)], lean: mix(3, bad ? 44 : 32, s), headLean: mix(2, bad ? 40 : 10, s), round: bad ? 8 * s : 0,
        feet, knee, elbow: sg => [sg * 0.6, -1, -0.2],
        hand: (sg, S) => add(S, [sg * mix(9, -10, s), mix(-79, -4, s), mix(8, 78, s)])
      });
    },
    phase: p => p < 0.1 || p >= 0.95 ? 'Set: feet about shoulder width, toes slightly out, stand tall'
      : p < 0.5 ? 'Going down: sit your hips back and down, chest up'
      : p < 0.6 ? 'Bottom: thighs about level with the floor, heels flat'
      : 'Coming up: push the floor away with your whole foot',
    readouts: [J => J.hipBend('R'), J => J.kneeBend('R'), J => J.lean],
    lines: J => ['R', 'L'].map(k => [[J[k].F.toe[0], 0, J[k].F.toe[2]], [J[k].F.toe[0], 95, J[k].F.toe[2]]])
  });
})();
