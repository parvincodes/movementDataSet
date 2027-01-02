// Supported squat. Depth 0 = standing, 1 = comfortable partial squat. Hands rest on a counter in front.
(() => {
  const { skeleton, foot, ease, mix } = Body, TOP = 148, EDGE = 32;
  const depth = p => p < 0.1 ? 0 : p < 0.48 ? ease((p - 0.1) / 0.38) : p < 0.58 ? 1 : p < 0.94 ? 1 - ease((p - 0.58) / 0.36) : 0;
  Guide('supportedsquat', {
    period: 5, yaw: 118, at: [0, 126, 10], tall: 298, wide: 205, floor: 125,
    pose(p, bad) {
      const s = depth(p), feet = {}, knee = {};
      [['R', -1], ['L', 1]].forEach(([k, sg]) => { feet[k] = bad ? foot(sg, 'toe', [sg * 26, 0, 12], 12, 26 * s) : foot(sg, 'heel', [sg * 20, 0, -17], 12); knee[k] = [sg * (bad ? 0.1 : 0.3), 0, 1]; });
      return skeleton({
        hips: [0, mix(144, bad ? 98 : 88, s), mix(-6, bad ? -14 : -48, s)], lean: mix(4, bad ? 34 : 26, s), headLean: mix(3, bad ? 55 : 8, s), round: bad ? 8 * s : 0, shrug: bad ? 9 * s : 0,
        feet, knee, elbow: sg => [sg * 0.5, -1, -0.3], hand: sg => [sg * 25, TOP + 5, EDGE - 2], grip: { dir: [0, -0.1, 1] }
      });
    },
    props(kit) { kit.bench(EDGE, EDGE + 48, TOP, 62); },
    phase: p => p < 0.1 || p >= 0.94 ? 'Set: stand close to the counter, fingertips resting on it'
      : p < 0.48 ? 'Going down: sit back, keep the hold light'
      : p < 0.58 ? 'Bottom: stop at a depth that feels comfortable'
      : 'Coming up: press through your feet, not your hands',
    readouts: [J => J.kneeBend('R'), J => J.shinTilt('R'), J => J.lean],
    lines: J => ['R', 'L'].map(k => [[J[k].F.toe[0], 0, J[k].F.toe[2]], [J[k].F.toe[0], 95, J[k].F.toe[2]]])
  });
})();
