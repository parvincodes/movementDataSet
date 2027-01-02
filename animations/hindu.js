// Hindu pushup (dand). Hands and feet stay planted. The legs are straight, so a leg angle and a trunk lean set the whole pose.
(() => {
  const { skeleton, foot, track, ease } = Body, R = Math.PI / 180, TOE = -102, HAND = 80, LEG = 135.8;
  Guide('hindu', {
    period: 5, yaw: 62, at: [0, 74, 8], tall: 225, wide: 285, floor: 145,
    pose(p, bad) {
      const at = keys => track(p, keys), dip = ease(p / 0.3) * (1 - ease((p - 0.45) / 0.3));
      const pitch = bad ? 40 : at([[0, 40], [0.52, 68], [0.62, 68], [0.95, 40]]);
      const feet = { R: foot(-1, 'toe', [-17, 0, TOE], 0, pitch), L: foot(1, 'toe', [17, 0, TOE], 0, pitch) }, a = feet.R.ankle;
      const leg = (bad ? 46 - 10 * dip : at([[0, 46], [0.2, 29], [0.34, 9], [0.52, -1], [0.62, -1], [0.78, 25], [0.95, 46]])) * R;
      const lean = bad ? 142 + 8 * dip : at([[0, 142], [0.2, 124], [0.34, 107], [0.52, 40], [0.62, 40], [0.78, 92], [0.95, 142]]);
      return skeleton({
        hips: [0, a[1] + LEG * Math.sin(leg), a[2] + LEG * Math.cos(leg)], lean, headLean: bad ? 150 : at([[0, 150], [0.2, 104], [0.34, 85], [0.52, 12], [0.62, 12], [0.78, 90], [0.95, 150]]),
        round: bad ? 3 : at([[0.2, 0], [0.52, -5], [0.62, -5], [0.8, 0]]), feet, knee: { R: [0, -1, 1], L: [0, -1, 1] },
        elbow: sg => bad ? [sg, 0.2, 0] : [sg * 0.3, 0.4, -1], hand: sg => [sg * 27, 4, HAND], grip: { dir: [0, 0, 1] }
      });
    },
    phase: p => p < 0.05 || p >= 0.95 ? 'Start: hips high, arms and back in one long line'
      : p < 0.34 ? 'Swoop: chest travels low and forward between your hands'
      : p < 0.52 ? 'Scoop: slide through and lift your chest up'
      : p < 0.62 ? 'Top: arms straight, hips low, chest open'
      : 'Push back: send your hips up and back to the start',
    readouts: [J => J.elbowBend('R'), J => J.armRaise('R'), J => J.hipBend('R')],
    lines: () => [[[0, 92, 30], [0, 40, 62], [0, 22, 92], [0, 32, 116], [0, 62, 116], [0, 92, 98]]]
  });
})();
