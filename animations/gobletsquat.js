// Goblet squat. Depth 0 = standing, 1 = thighs just below parallel.
(() => {
  const { skeleton, foot, ease, mix, add } = Body;
  const depth = p => p < 0.1 ? 0 : p < 0.5 ? ease((p - 0.1) / 0.4) : p < 0.6 ? 1 : p < 0.95 ? 1 - ease((p - 0.6) / 0.35) : 0;
  Guide('gobletsquat', {
    period: 4, at: [0, 128, 0], tall: 300, wide: 200,
    pose(p, bad) {
      const s = depth(p), cave = bad ? s : 0, feet = {}, knee = {};
      [['R', -1], ['L', 1]].forEach(([k, sg]) => { feet[k] = foot(sg, 'heel', [sg * 29, 0, -17], 18); knee[k] = [sg * mix(0.55, -0.2, cave), 0, 1]; });
      return skeleton({
        hips: [0, mix(143, bad ? 72 : 64, s), mix(-8, -42, s)], lean: mix(3, bad ? 50 : 24, s), headLean: mix(2, bad ? 60 : 8, s), round: bad ? 8 * s : 0,
        feet, knee, elbow: sg => [sg * 0.45, -1, 0.1], grip: 'fist',
        hand: (sg, S, t) => add(add(add(t.N, t.up, -17 - (bad ? 14 * s : 0)), t.fwd, 24 + (bad ? 18 * s : 0)), [sg * 10, 0, 0])
      });
    },
    props(kit, J) { const a = kit.grip(J.R), b = kit.grip(J.L); kit.kettlebell([0, (a[1] + b[1]) / 2 + 4, (a[2] + b[2]) / 2], 11); },
    phase: p => p < 0.1 || p >= 0.95 ? 'Set: weight held close to your chest, feet a little wider than your hips'
      : p < 0.5 ? 'Going down: sit between your knees, chest tall'
      : p < 0.6 ? 'Bottom: thighs about level with the floor, heels flat'
      : 'Coming up: push the floor away with your whole foot',
    readouts: [J => J.kneeBend('R'), J => J.hipBend('R'), J => J.lean],
    lines: J => ['R', 'L'].map(k => [[J[k].F.toe[0], 0, J[k].F.toe[2]], [J[k].F.toe[0], 95, J[k].F.toe[2]]])
  });
})();
