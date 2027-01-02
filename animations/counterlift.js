// Floor to countertop lift. The box sits on the floor at FLOORZ and on the counter at PUTZ.
(() => {
  const { skeleton, foot, track, mix, add, sub, unit, len } = Body, TOP = 146, EDGE = 66, FLOORZ = 30, PUTZ = 84, BOX = 32, GRIP = 22;
  const down = p => track(p, [[0.05, 0], [0.2, 1], [0.25, 1], [0.42, 0], [0.65, 0], [0.82, 1], [0.87, 1], [0.98, 0]]);
  const place = p => track(p, [[0.42, 0], [0.5, 1], [0.57, 1], [0.65, 0]]);
  Guide('counterlift', {
    period: 9, yaw: 112, at: [0, 126, 24], tall: 298, wide: 275, floor: 130,
    pose(p, bad) {
      const s = down(p), t = place(p), feet = {}, knee = {}, held = p > 0.2 && p < 0.87;
      [['R', -1], ['L', 1]].forEach(([k, sg]) => { feet[k] = foot(sg, 'heel', [sg * 27, 0, -17], 18); knee[k] = [sg * (bad ? 0.2 : 0.6), 0, 1]; });
      const far = bad && held ? 16 * Math.sin(Math.PI * s) : 0;
      const y = held ? mix(mix(180, TOP + GRIP, t), GRIP, s) : mix(142, GRIP, s), z = held ? mix(mix(33, PUTZ, t), FLOORZ, s) + far : mix(3, FLOORZ, s);
      const J = skeleton({
        hips: [0, mix(144, bad ? 122 : 68, s), mix(-8, bad ? -48 : -44, s)], lean: mix(mix(3, 15, t), bad ? 104 : 60, s), headLean: mix(4, bad ? 150 : 34, s), round: bad ? 11 * s : 0,
        feet, knee, elbow: sg => [sg, -0.8, -0.4], grip: sg => ({ dir: [0, mix(-0.1, -1, s), mix(1, 0.4, s)], normal: [-sg, 0, 0] }),
        hand: (sg, S) => { const d = sub([sg * (held ? 18 : mix(34, 18, s)), y, z - (held ? 8 : 8 * s)], S); return add(S, unit(d), Math.min(len(d), 81)); }
      });
      J.box = held ? [0, y - GRIP, z] : [0, 0, FLOORZ];
      return J;
    },
    props(kit, J) { const [, y, z] = J.box; kit.bench(EDGE, EDGE + 50, TOP, 62); kit.box([-15, y, z - 13], [15, y + BOX, z + 13], [0.78, 0.55, 0.33]); },
    phase: p => p < 0.05 || p >= 0.98 ? 'Set: stand close to the object, feet a little wider than your hips'
      : p < 0.25 ? 'Go down: bend your hips and knees, back long, take a firm hold'
      : p < 0.42 ? 'Lift: push the floor away, keep the object close'
      : p < 0.57 ? 'Place: slide it onto the countertop'
      : p < 0.65 ? 'Take it back: pull it close to your body first'
      : p < 0.87 ? 'Lower: hips back, knees bent, set it down softly'
      : 'Stand up tall and reset',
    readouts: [J => J.kneeBend('R'), J => J.hipBend('R'), J => J.lean],
    lines: J => [[J.P, J.N]]
  });
})();
