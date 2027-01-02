// Side squat (lateral lunge). The pose is always solved bending the right leg and mirrored for the left. Both feet stay flat.
(() => {
  const { skeleton, foot, ease, mix, add, THIGH, SHIN, HIPW } = Body, STANCE = 72;
  const half = p => (p * 2) % 1;
  const depth = u => u < 0.08 ? 0 : u < 0.45 ? ease((u - 0.08) / 0.37) : u < 0.56 ? 1 : u < 0.93 ? 1 - ease((u - 0.56) / 0.37) : 0;
  Guide('sidesquat', {
    period: 8, yaw: 25, at: [0, 118, 0], tall: 285, wide: 235, floor: 125,
    pose(p, bad) {
      const s = depth(half(p)), feet = { R: foot(-1, 'heel', [-STANCE, 0, -17], 14), L: foot(1, 'heel', [STANCE, 0, -17], 10) };
      const y = mix(130, bad ? 92 : 82, s), z = mix(-8, -38, s), a = feet.L.ankle;
      const reach = THIGH + SHIN - 0.02, x = a[0] - Math.sqrt(reach * reach - (y - a[1]) ** 2 - (z - a[2]) ** 2) - HIPW;
      return skeleton({
        hips: [Math.min(0, x) * (s < 0.02 ? s / 0.02 : 1), y, z], lean: mix(4, bad ? 58 : 32, s), headLean: mix(3, bad ? 65 : 10, s), round: bad ? 8 * s : 0, mirror: p >= 0.5,
        feet, knee: { R: [mix(-0.3, bad ? 0.75 : -0.3, s), 0, 1], L: [0.15, 0, 1] }, elbow: sg => [sg, -0.8, 0],
        hand: (sg, S, t) => add(add(add(t.N, t.up, -20), t.fwd, 28), [sg * 4, 0, 0]), grip: sg => ({ dir: [-sg * 0.1, 1, 0.5], normal: [-sg, 0, 0] })
      });
    },
    phase(p) {
      const u = half(p), side = p < 0.5 ? 'right' : 'left';
      return u < 0.08 || u >= 0.93 ? 'Set: wide stance, chest up'
        : u < 0.45 ? `Going down: sit your hips back over your ${side} foot`
        : u < 0.56 ? `Bottom: ${side} knee over the toes, other leg straight, both feet flat`
        : `Coming up: push through your ${side} foot, back to the middle`;
    },
    readouts: [J => J.kneeBend('R'), J => J.hipBend('R'), J => 180 - J.kneeBend('L')],
    lines: J => [[J.L.H, J.L.F.ankle], [[J.R.F.toe[0], 0, J.R.F.toe[2]], [J.R.F.toe[0], 100, J.R.F.toe[2]]]]
  });
})();
