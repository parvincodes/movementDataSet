// Push-up. The toes and hands stay planted; the body turns about the toes as one straight line.
(() => {
  const { skeleton, foot, ease, mix, TORSO } = Body, TOE = -118, HAND = 97, LEG = 135.8;
  const depth = p => p < 0.1 ? 0 : p < 0.48 ? ease((p - 0.1) / 0.38) : p < 0.56 ? 1 : p < 0.92 ? 1 - ease((p - 0.56) / 0.36) : 0;
  Guide('pushup', {
    period: 4, yaw: 62, at: [0, 48, 8], tall: 220, wide: 290, floor: 150,
    pose(p, bad) {
      const s = depth(p), feet = { R: foot(-1, 'toe', [-12, 0, TOE], 0, 84), L: foot(1, 'toe', [12, 0, TOE], 0, 84) }, a = feet.R.ankle;
      const ny = mix(83, 27, s), rise = (ny - a[1]) / (LEG + TORSO), run = Math.sqrt(1 - rise * rise);
      let y = a[1] + rise * LEG, z = a[2] + run * LEG;
      if (bad) { y = Math.max(20, y - mix(24, 12, s)); z = a[2] + Math.sqrt(LEG * LEG - (y - a[1]) ** 2); }
      const lean = Math.acos((ny - y) / TORSO) * 180 / Math.PI;
      return skeleton({
        hips: [0, y, z], lean, headLean: bad ? lean + 14 : lean - 2, round: bad ? -5 : 0, feet, knee: { R: [0, -1, 0.1], L: [0, -1, 0.1] },
        elbow: sg => bad ? [sg, 0.25, 0.1] : [sg * 0.75, 0.35, -1], hand: sg => [sg * (bad ? 42 : 33), 4, HAND + (bad ? 6 : 0)], grip: { dir: [0, 0, 1] }
      });
    },
    phase: p => p < 0.1 || p >= 0.92 ? 'Set: one straight line from head to heels, hands just wider than your shoulders'
      : p < 0.48 ? 'Going down: lower your chest and hips together, elbows angled back'
      : p < 0.56 ? 'Bottom: chest just above the floor, middle still tight'
      : 'Coming up: push the floor away and keep the straight line',
    readouts: [J => J.elbowBend('R'), J => J.armRaise('R'), J => 180 - J.hipBend('R')],
    lines: J => [[J.R.F.ankle, J.N]]
  });
})();
