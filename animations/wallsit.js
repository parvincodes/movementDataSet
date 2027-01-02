// Wall sit: slide down, hold, slide up. The wall is fixed and the back slides along it.
(() => {
  const { skeleton, foot, ease, mix, add, THIGH, TORSO } = Body;
  const BACK = -40, WALL = BACK - 17;
  const depth = p => p < 0.08 ? 0 : p < 0.28 ? ease((p - 0.08) / 0.2) : p < 0.75 ? 1 : p < 0.95 ? 1 - ease((p - 0.75) / 0.2) : 0;
  Guide('wallsit', {
    period: 6, yaw: 50, at: [0, 124, -10], tall: 290, wide: 210,
    pose(p, bad) {
      const s = depth(p), feet = {}, knee = {};
      [['R', -1], ['L', 1]].forEach(([k, sg]) => { feet[k] = foot(sg, 'heel', [sg * 14, 0, BACK + (bad ? 30 : THIGH) - 8], 8); knee[k] = [bad ? -sg * 0.25 * s : 0, 0, 1]; });
      return skeleton({
        hips: [0, mix(bad ? 140 : 125, bad ? 88 : 76, s), BACK], lean: bad ? 16 * s : 0, headLean: bad ? 22 * s : 0, feet, knee,
        elbow: sg => [sg * 0.6, -0.4, -1],
        hand: (sg, S) => [sg * mix(33, 17, s), mix(S[1] - 79, S[1] - TORSO + 22, s), BACK + mix(4, 32, s)]
      });
    },
    props(kit) { kit.wall(WALL); },
    phase: p => p < 0.08 || p >= 0.95 ? 'Set: back on the wall, feet one big step in front of it'
      : p < 0.28 ? 'Slide down: keep your whole back on the wall'
      : p < 0.75 ? 'Hold: stay still, press your feet down and keep breathing'
      : 'Slide back up: push through your heels',
    readouts: [J => J.kneeBend('R'), J => J.hipBend('R'), J => J.shinTilt('R')],
    lines: J => [[J.R.F.ankle, add(J.R.F.ankle, [0, 66, 0])], [[J.R.H[0], 76, BACK], [J.R.H[0], 76, BACK + THIGH]]]
  });
})();
