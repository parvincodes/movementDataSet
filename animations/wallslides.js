// Shoulder wall slides, back to the wall. The arms slide from a low W to a tall Y and back.
(() => {
  const { skeleton, foot, ease, mix } = Body, BACK = 0, WALL = BACK - 17, TOUCH = WALL + 4;
  const raise = p => p < 0.1 ? 0 : p < 0.48 ? ease((p - 0.1) / 0.38) : p < 0.58 ? 1 : p < 0.95 ? 1 - ease((p - 0.58) / 0.37) : 0;
  Guide('wallslides', {
    period: 5, yaw: 30, at: [0, 148, 0], tall: 335, wide: 210,
    pose(p, bad) {
      const s = raise(p), feet = {}, knee = {}, off = bad ? 30 * s : 0;
      [['R', -1], ['L', 1]].forEach(([k, sg]) => { feet[k] = foot(sg, 'heel', [sg * 14, 0, BACK + 10], 10); knee[k] = [sg * 0.15, 0, 1]; });
      return skeleton({
        hips: [0, 140, BACK], lean: 0, headLean: bad ? 18 * s : 0, round: bad ? -9 * s : 0, shrug: bad ? 9 * s : 0, feet, knee,
        elbow: sg => [sg, -1, -0.35], grip: { dir: [0, 1, 0], normal: [0, 0, 1] },
        hand: (sg, S) => [S[0] + sg * mix(38, 28, s), S[1] + mix(22, bad ? 64 : 72, s), TOUCH + off]
      });
    },
    props(kit) { kit.wall(WALL, 78, 330); },
    phase: p => p < 0.1 || p >= 0.95 ? 'Set: back on the wall, elbows bent, backs of your hands on the wall'
      : p < 0.48 ? 'Slide up: reach tall, ribs stay down'
      : p < 0.58 ? 'Top: stop where your arms still touch the wall'
      : 'Slide down: slowly bring your elbows toward your sides',
    readouts: [J => J.armRaise('R'), J => J.elbowBend('R'), J => Math.atan2(J.R.W[2] - TOUCH, Math.hypot(J.R.W[0] - J.R.S[0], J.R.W[1] - J.R.S[1])) * 180 / Math.PI],
    lines: J => [-1, 1].map(s => [[s * 61, J.R.S[1] + 20, WALL + 1], [s * 51, J.R.S[1] + 88, WALL + 1]])
  });
})();
