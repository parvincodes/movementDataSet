// Cossack squat. The pose is always solved bending the right leg and mirrored for the left.
(() => {
  const { skeleton, foot, ease, mix, add, THIGH, SHIN, HIPW } = Body, STANCE = 86;
  const half = p => (p * 2) % 1;
  const depth = u => u < 0.08 ? 0 : u < 0.45 ? ease((u - 0.08) / 0.37) : u < 0.58 ? 1 : u < 0.94 ? 1 - ease((u - 0.58) / 0.36) : 0;
  Guide('cossacksquat', {
    period: 9, yaw: 25, at: [0, 112, 0], tall: 275, wide: 250, floor: 135,
    pose(p, bad) {
      const s = depth(half(p));
      const feet = { R: bad ? foot(-1, 'toe', [-STANCE - 13, 0, 9], 28, 30 * s) : foot(-1, 'heel', [-STANCE, 0, -17], 28), L: foot(1, 'heel', [STANCE, 0, -17], 28, -50 * s) };
      // Hips drop and sit back; their sideways position follows from keeping the left leg straight.
      const y = mix(122.2, bad ? 72 : 60, s), z = mix(-8, -32, s), a = feet.L.ankle;
      const reach = THIGH + SHIN - 0.02, x = a[0] - Math.sqrt(reach * reach - (y - a[1]) ** 2 - (z - a[2]) ** 2) - HIPW;
      return skeleton({
        hips: [Math.min(0, x) * (s < 0.02 ? s / 0.02 : 1), y, z], lean: mix(3, bad ? 55 : 28, s), headLean: mix(2, bad ? 60 : 8, s), round: bad ? 7 * s : 0, mirror: p >= 0.5,
        feet, knee: { R: [mix(-0.6, bad ? 0.5 : -0.6, s), 0, 1], L: [0.3, 0, 1] }, elbow: sg => [sg, -0.8, 0],
        hand: (sg, S, t) => add(add(add(t.N, t.up, -20), t.fwd, 28), [sg * 4, 0, 0]), grip: sg => ({ dir: [-sg * 0.1, 1, 0.5], normal: [-sg, 0, 0] })
      });
    },
    phase(p) {
      const u = half(p), side = p < 0.5 ? 'right' : 'left';
      return u < 0.08 || u >= 0.94 ? 'Set: feet very wide, chest tall'
        : u < 0.45 ? `Going down: sit over your ${side} foot, other leg stays straight`
        : u < 0.58 ? `Bottom: ${side} heel flat, other toes point up`
        : `Coming up: push through your ${side} foot, back to the middle`;
    },
    readouts: [J => J.kneeBend('R'), J => J.kneeBend('L'), J => J.lean],
    lines: J => [[J.L.H, J.L.F.ankle], [[J.R.F.toe[0], 0, J.R.F.toe[2]], [J.R.F.toe[0], 95, J.R.F.toe[2]]]]
  });
})();
