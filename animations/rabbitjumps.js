// Rabbit jumps: hands and feet leave the floor together and land together. The view follows the figure and the floor scrolls.
(() => {
  const { skeleton, foot, track, ease, clamp } = Body, HOP = 40, OFF = 0.36, LAND = 0.66;
  const travel = p => HOP * ease((p - 0.28) / 0.48);
  // Forward distance and height of a hand or foot that is in the air between times a and b
  const flight = (p, a, b, high) => { const u = clamp((p - a) / (b - a)); return [HOP * u, high * 4 * u * (1 - u)]; };
  Guide('rabbitjumps', {
    period: 3, yaw: 55, at: [0, 66, 4], tall: 190, wide: 190, floor: 100,
    pose(p, bad) {
      const at = keys => track(p, keys), cam = travel(p);
      const [fz, fl] = flight(p, OFF, bad ? 0.78 : LAND, bad ? 22 : 18), [wz, wl] = flight(p, OFF, bad ? 0.56 : LAND, 18);
      const pike = bad ? ease((p - 0.4) / 0.18) * (1 - ease((p - 0.66) / 0.18)) : 0, feet = {}, knee = {};
      [['R', -1], ['L', 1]].forEach(([k, sg]) => { feet[k] = foot(sg, 'toe', [sg * 20, fl, fz - cam], 15, at([[0.2, 35], [OFF, 50], [LAND, 35]])); knee[k] = [sg * 0.6, 0, 1]; });
      return skeleton({
        hips: [0, at([[0.05, 48], [0.2, 43], [0.5, 66], [0.8, 43], [0.95, 48]]) + 34 * pike, at([[0.05, -32], [0.2, -37], [0.74, HOP - 34], [0.95, HOP - 32]]) - cam],
        lean: at([[0.05, 63], [0.2, 62], [OFF, 72], [LAND, 68], [0.8, 62], [0.95, 63]]) + 32 * pike, headLean: 36 + 55 * pike, feet, knee,
        elbow: sg => [sg * 0.6, 0, -1], hand: sg => [sg * 26, 4 + wl, 40 + wz - cam], grip: { dir: [0, 0, 1] }
      });
    },
    props(kit, J, p) { kit.marks(travel(p), 92); },
    phase: p => p < 0.05 || p >= 0.9 ? 'Crouch: hands flat on the floor, weight shared between hands and feet'
      : p < OFF ? 'Load: sink a little, then push off hands and feet at the same time'
      : p < LAND ? 'Hop: hands and feet travel forward together'
      : 'Land: hands and feet touch down together, soft and quiet',
    readouts: [J => J.kneeBend('R'), J => J.hipBend('R'), J => J.elbowBend('R')],
    lines: J => [[[-26, 68, -60], [-26, 68, 60]]]
  });
})();
