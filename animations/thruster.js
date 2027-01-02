// Thruster: front rack squat straight into an overhead press.
(() => {
  const { skeleton, foot, track, mix, add } = Body;
  Guide('thruster', {
    period: 5.5, yaw: 50, at: [0, 160, 0], tall: 366, wide: 235,
    pose(p, bad) {
      const s = track(p, [[0.08, 0], [0.34, 1], [0.4, 1], [0.6, 0]]), t = track(p, [[0.54, 0], [0.72, 1], [0.84, 1], [0.97, 0]]);
      const pass = Math.sin(Math.PI * t), feet = {}, knee = {};
      [['R', -1], ['L', 1]].forEach(([k, sg]) => { feet[k] = foot(sg, 'heel', [sg * 26, 0, -17], 18); knee[k] = [sg * 0.5, 0, 1]; });
      const J = skeleton({
        hips: [0, mix(143, 72, s), mix(-8, -42, s)], lean: mix(2, bad ? 30 : 18, s), headLean: mix(0, bad ? 20 : 4, s), round: bad ? 5 * s : 0,
        // The shrug builds while pressing, which is when it usually happens
        shrug: bad ? 11 * t : 0, headOut: bad ? mix(8, 5, t) : -5 * pass + 2 * t, feet, knee, grip: 'fist',
        elbow: sg => bad ? [sg * mix(0.2, 0.9, t), -1, mix(0.15, 0.5, t)] : [sg * mix(0.2, 0.9, t), mix(0, -0.5, t), mix(1, 0.5, t)],
        hand(sg, S, f) {
          const rack = add(add(f.N, f.up, bad ? -6 : 9), f.fwd, bad ? 20 : 5), top = [0, f.N[1] - 5 + (bad ? 84 : 80.6), -2];
          return [sg * mix(29, bad ? 36 : 32, t), mix(rack[1], top[1], t), mix(rack[2], top[2], t * t)];
        }
      });
      // On the shoulders in the rack, in the hands overhead
      const rest = add(add(J.N, J.up, bad ? 0 : 5), J.fwd, bad ? 26 : 17), held = add(Body.mixPoint(J.R.W, J.L.W, 0.5), [0, 6, 0]);
      J.bar = Body.mixPoint(rest, held, Math.min(1, t * 2));
      return J;
    },
    props(kit, J) { kit.barbell(J.bar, 92); },
    phase: p => p < 0.08 || p >= 0.97 ? 'Rack: elbows high, chin tucked, shoulders away from your ears'
      : p < 0.34 ? 'Going down: elbows stay high, chest up'
      : p < 0.4 ? 'Bottom: heels flat, elbows still high'
      : p < 0.56 ? 'Drive: push the floor away with your legs'
      : p < 0.72 ? 'Press: head back a little as the bar passes, then through'
      : p < 0.84 ? 'Top: reach tall, neck long, bar over the middle of your feet'
      : 'Lower: bring the bar back to your shoulders, elbows high',
    readouts: [J => J.hipBend('R'), J => J.armRaise('R'), J => J.elbowBend('R')],
    lines: J => [[[0, 0, 0], [0, 318, 0]], ...['R', 'L'].map(k => [add(J[k].S, [0, 10, 0]), add(J.Hd, J.out, J[k].sg * 11)])]
  });
})();
