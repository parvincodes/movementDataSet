// Faulty squat: the knees travel past the toes and fall inward. The checkbox shows good form beside it.
(() => {
  const { skeleton, foot, ease, mix, add } = Body;
  const depth = p => p < 0.1 ? 0 : p < 0.5 ? ease((p - 0.1) / 0.4) : p < 0.6 ? 1 : p < 0.95 ? 1 - ease((p - 0.6) / 0.35) : 0;
  Guide('squat-valgus', {
    faulty: true, period: 4, yaw: 25, at: [0, 128, 0], tall: 300, wide: 232,
    pose(p, bad) {
      const s = depth(p), feet = {}, knee = {};
      [['R', -1], ['L', 1]].forEach(([k, sg]) => { feet[k] = foot(sg, 'heel', [sg * 26, 0, -17], 18); knee[k] = [sg * mix(0.5, bad ? -0.2 : 0.5, s), 0, 1]; });
      return skeleton({
        hips: [0, mix(143, bad ? 74 : 66, s), mix(-8, bad ? -22 : -46, s)], lean: mix(3, bad ? 20 : 32, s), headLean: mix(2, 10, s),
        feet, knee, elbow: sg => [sg * 0.6, -1, -0.2], hand: (sg, S) => add(S, [sg * mix(9, -10, s), mix(-79, -4, s), mix(8, 78, s)])
      });
    },
    phase: p => p < 0.1 || p >= 0.95 ? 'Standing'
      : p < 0.5 ? 'Going down: the knees slide past the toes and fall inward'
      : p < 0.6 ? 'Bottom: the knees are inside the feet'
      : 'Coming up: the knees are still caved in',
    readouts: [J => J.hipBend('R'), J => J.kneeBend('R'), J => J.shinTilt('R')],
    lines: J => ['R', 'L'].map(k => [[J[k].F.toe[0], 0, J[k].F.toe[2]], [J[k].F.toe[0], 95, J[k].F.toe[2]]])
  });
})();
