// Chair squat. Depth 0 = standing, 1 = hips lightly touching the seat.
(() => {
  const { skeleton, foot, ease, mix, add } = Body, SEAT = 59;
  const depth = p => p < 0.1 ? 0 : p < 0.48 ? ease((p - 0.1) / 0.38) : p < 0.6 ? 1 : p < 0.94 ? 1 - ease((p - 0.6) / 0.34) : 0;
  Guide('chairsquat', {
    period: 5, yaw: 50, at: [0, 126, -12], tall: 298, wide: 235, floor: 125,
    pose(p, bad) {
      const s = depth(p), feet = {}, knee = {};
      [['R', -1], ['L', 1]].forEach(([k, sg]) => { feet[k] = foot(sg, 'heel', [sg * 20, 0, -17], 12); knee[k] = [sg * mix(0.3, bad ? -0.25 : 0.3, s), 0, 1]; });
      return skeleton({
        hips: [0, mix(144, SEAT + 15, s), mix(-8, -52, s)], lean: mix(2, bad ? 62 : 34, s), headLean: mix(2, bad ? 75 : 12, s), round: bad ? 8 * s : 0,
        feet, knee, elbow: sg => [sg * 0.5, -1, 0],
        hand: (sg, S) => add(S, [sg * mix(10, -6, s), mix(-79, bad ? -40 : -8, s), mix(6, bad ? 66 : 75, s)])
      });
    },
    props(kit) { kit.bench(-82, -40, SEAT, 27); [-27, 22].forEach(x => kit.box([x, SEAT, -82], [x + 5, 128, -78])); kit.box([-27, 98, -83], [27, 130, -79]); },
    phase: p => p < 0.1 || p >= 0.94 ? 'Set: stand just in front of the chair, feet hip width apart'
      : p < 0.48 ? 'Going down: reach your hips back for the seat, slowly'
      : p < 0.6 ? 'Touch: hips lightly tap the seat, feet stay flat'
      : 'Coming up: lean a little, press your feet down and stand tall',
    readouts: [J => J.kneeBend('R'), J => J.hipBend('R'), J => J.lean],
    lines: J => ['R', 'L'].map(k => [[J[k].F.toe[0], 0, J[k].F.toe[2]], [J[k].F.toe[0], 95, J[k].F.toe[2]]])
  });
})();
