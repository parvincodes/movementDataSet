/* Shared figure for every guide: poses a 3D skeleton, wraps a shaded body around it and draws it with WebGL.
   No libraries. Each animations/<slug>.js calls Guide(slug, {...}); see SPEC.md.
   Axes: x = sideways (negative is the figure's right), y = height above the floor, z = forward. */
const Body = (() => {
  const R = Math.PI / 180;
  const SHIN = 66, THIGH = 70, TORSO = 78, UARM = 42, FARM = 40, HIPW = 13, SHW = 23, HEAD = 28;

  // ---- Vectors and timing ----
  const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
  const sub = (a, b) => add(a, b, -1);
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const len = a => Math.hypot(a[0], a[1], a[2]);
  const unit = a => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  const mix = (a, b, t) => a + (b - a) * t;
  const lerp = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];
  const clamp = (v, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, v));
  const ease = u => (1 - Math.cos(Math.PI * clamp(u))) / 2;
  // Value of one moving part at time p, eased between [time, value] keys
  function track(p, keys) {
    if (p <= keys[0][0]) return keys[0][1];
    for (let i = 1; i < keys.length; i++) if (p <= keys[i][0])
      return mix(keys[i - 1][1], keys[i][1], ease((p - keys[i - 1][0]) / (keys[i][0] - keys[i - 1][0])));
    return keys[keys.length - 1][1];
  }
  // Degrees away from straight at joint b
  const bend = (a, b, c) => 180 - Math.acos(clamp(dot(unit(sub(a, b)), unit(sub(c, b))), -1, 1)) / R;

  // ---- Skeleton ----
  // Middle joint (knee or elbow) between two fixed ends, bending toward the pole direction
  function joint(a, b, l1, l2, pole) {
    const v = sub(b, a), n = unit(v), d = clamp(len(v), Math.abs(l1 - l2) + 0.01, l1 + l2 - 0.01);
    const m = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - m * m));
    return add(add(a, n, m), unit(add(pole, n, -dot(pole, n))), h);
  }
  // Foot pivoting on its heel or toe. yaw turns the toes out; pitch > 0 lifts the heel, < 0 lifts the toes.
  function foot(sg, pivot, at, yaw = 0, pitch = 0) {
    const c = Math.cos(pitch * R), s = Math.sin(pitch * R), dir = [sg * Math.sin(yaw * R), 0, Math.cos(yaw * R)];
    const place = (o, f, u) => add(add(o, dir, f), [0, 1, 0], u);
    const toe = pivot === 'toe' ? at : place(at, 30 * c, -30 * s);
    return { toe, heel: place(toe, -30 * c, 30 * s), ankle: place(toe, -22 * c + 10 * s, 22 * s + 10 * c), tip: pitch > 0 ? dir : null };
  }
  // Walking foot for phase u in 0..1: 60% on the floor sliding back, 40% swinging forward
  function step(sg, u, x, half, lift, strike, push, yaw = 0) {
    u = ((u % 1) + 1) % 1;
    let z, y, pitch;
    if (u < 0.6) {
      const v = u / 0.6; z = half - 2 * half * v;
      pitch = v < 0.15 ? -strike * (1 - v / 0.15) : v > 0.6 ? push * Math.pow((v - 0.6) / 0.4, 1.4) : 0;
      y = pitch < 0 ? -30 * Math.sin(pitch * R) : 0;
    } else {
      const v = (u - 0.6) / 0.4; z = mix(-half, half, ease(v));
      pitch = mix(push, -strike, ease(v));
      y = lift * Math.sin(Math.PI * v) + 30 * Math.sin(strike * R) * ease(v);
    }
    return foot(sg, 'toe', [sg * x, y, z + 13], yaw, pitch);
  }
  /* o: hips [x,y,z]; lean, roll, headLean in degrees; shrug, hike {R,L}; round (+ rounds the back, - arches it);
        headOut (chin pushed forward); feet {R,L}; knee {R,L} poles; hand(sg, shoulder, frame) -> wrist;
        elbow(sg) -> pole; grip: 'open' | 'fist' | {dir, normal} for a flat palm; mirror: swap left and right */
  function skeleton(o) {
    const J = { P: o.hips, round: o.round || 0, lean: o.lean, mirror: !!o.mirror, grip: o.grip || 'open' };
    const l = o.lean * R, r = (o.roll || 0) * R, hl = (o.headLean == null ? o.lean * 0.6 : o.headLean) * R;
    J.up = [Math.sin(r) * Math.cos(l), Math.cos(r) * Math.cos(l), Math.sin(l)];
    J.out = [Math.cos(r), -Math.sin(r), 0];
    J.fwd = unit(cross(J.out, J.up));
    J.N = add(J.P, J.up, TORSO);
    J.hup = [Math.sin(r) * Math.cos(hl), Math.cos(r) * Math.cos(hl), Math.sin(hl)];
    J.hfwd = unit(cross(J.out, J.hup));
    J.Hd = add(add(J.N, J.hup, HEAD - (o.shrug || 0) * 0.4), J.hfwd, 2 + (o.headOut || 0));
    [['R', -1], ['L', 1]].forEach(([k, sg]) => {
      const F = o.feet[k], H = add(J.P, [sg * HIPW, 0, 0]);
      const S = add(add(J.N, J.out, sg * SHW), J.up, ((o.hike && o.hike[k]) || o.shrug || 0) - 5);
      const W = o.hand(sg, S, { N: J.N, P: J.P, up: J.up, out: J.out, fwd: J.fwd });
      const ep = o.elbow(sg);
      J[k] = { sg, F, H, kp: o.knee[k], ep, S, W, K: joint(H, F.ankle, THIGH, SHIN, o.knee[k]), E: joint(S, W, UARM, FARM, ep) };
    });
    J.kneeBend = k => bend(J[k].H, J[k].K, J[k].F.ankle);
    J.hipBend = k => bend(add(J[k].H, sub(J.N, J.P)), J[k].H, J[k].K);
    J.elbowBend = k => bend(J[k].S, J[k].E, J[k].W);
    J.armRaise = k => 180 - bend(add(J[k].S, J.up, -1), J[k].S, J[k].E);
    J.shinTilt = k => Math.atan2(J[k].K[2] - J[k].F.ankle[2], J[k].K[1] - J[k].F.ankle[1]) / R;
    // Largest gap between a limb's length and the distance it has to cover. Must stay at or below 0.
    J.stretch = Math.max(...['R', 'L'].map(k => Math.max(len(sub(J[k].W, J[k].S)) - UARM - FARM, len(sub(J[k].F.ankle, J[k].H)) - THIGH - SHIN)));
    return J;
  }

  // ---- Surface ----
  const SKIN = [0.72, 0.47, 0.34], HAIR = [0.17, 0.13, 0.13], TIGHTS = [0.36, 0.37, 0.52], SHOE = [0.90, 0.88, 0.84], SOLE = [0.95, 0.60, 0.30];
  const TEE = [0.11, 0.62, 0.46], TEE_BAD = [0.85, 0.28, 0.27], METAL = [0.50, 0.50, 0.53], FURN = [0.44, 0.43, 0.42], DARK = [0.30, 0.30, 0.33];
  let out = new Float32Array(1 << 20), used = 0;       // x y z, normal, colour for each corner
  function corner(p, n, c) {
    if (used + 9 > out.length) { const more = new Float32Array(out.length * 2); more.set(out); out = more; }
    for (const v of [p, n, c]) { out[used++] = v[0]; out[used++] = v[1]; out[used++] = v[2]; }
  }

  // Skin stretched over a row of oval rings {c: centre, u, v: axes, a, b: radii, b2: radius on the -v side, col}
  function tube(rings) {
    const wide = Math.max(...rings.map(r => r.a)), SIDES = wide < 3 ? 8 : wide < 7 ? 16 : 24;
    const pts = rings.map(r => {
      const row = [];
      for (let i = 0; i < SIDES; i++) {
        const t = i / SIDES * 2 * Math.PI, s = Math.sin(t);
        row.push(add(add(r.c, r.u, r.a * Math.cos(t)), r.v, (s < 0 && r.b2 != null ? r.b2 : r.b) * s));
      }
      return row;
    });
    const n = rings.length, nor = pts.map((row, j) => row.map((p, i) => {
      const along = sub(pts[Math.min(n - 1, j + 1)][i], pts[Math.max(0, j - 1)][i]);
      const round = sub(row[(i + 1) % SIDES], row[(i + SIDES - 1) % SIDES]);
      let m = cross(round, along);
      if (len(m) < 1e-6) m = sub(p, rings[j ? j - 1 : 1].c);
      m = unit(m);
      const c = rings[clamp(j, 1, n - 2)].c, ref = j === 0 || j === n - 1 ? sub(rings[j].c, c) : sub(p, rings[j].c);
      return dot(m, ref) < 0 ? [-m[0], -m[1], -m[2]] : m;
    }));
    for (let j = 0; j < n - 1; j++) for (let i = 0; i < SIDES; i++) {
      const k = (i + 1) % SIDES, c = rings[j].col;
      corner(pts[j][i], nor[j][i], c); corner(pts[j + 1][i], nor[j + 1][i], c); corner(pts[j + 1][k], nor[j + 1][k], c);
      corner(pts[j][i], nor[j][i], c); corner(pts[j + 1][k], nor[j + 1][k], c); corner(pts[j][k], nor[j][k], c);
    }
  }
  // Add rounded ends to a row of rings
  function capped(rings, a, b) {
    const dome = (r, next, h) => {
      const d = unit(sub(r.c, next.c));
      return [0.38, 0.71, 0.92, 1].map(s => { const q = Math.sqrt(1 - s * s) + 0.001; return { ...r, c: add(r.c, d, h * s), a: r.a * q, b: r.b * q, b2: r.b2 == null ? null : r.b2 * q }; });
    };
    const n = rings.length;
    return [...(a ? dome(rings[0], rings[1], a).reverse() : []), ...rings, ...(b ? dome(rings[n - 1], rings[n - 2], b) : [])];
  }
  function ball(c, u, v, w, a, b, h, col) {  // h is the radius along w
    const rings = [];
    for (let i = 0; i <= 12; i++) { const t = (i / 12 - 0.5) * Math.PI, q = Math.cos(t) + 0.001; rings.push({ c: add(c, w, h * Math.sin(t)), u, v, a: a * q, b: b * q, col }); }
    tube(rings);
  }
  const X = [1, 0, 0], Y = [0, 1, 0], Z = [0, 0, 1];
  // Read a radius table [[position, ...radii], ...] smoothly
  function table(rows, s) {
    let i = 0; while (i < rows.length - 2 && s > rows[i + 1][0]) i++;
    const a = rows[i], b = rows[i + 1], o = rows[Math.max(0, i - 1)], e = rows[Math.min(rows.length - 1, i + 2)];
    const d = b[0] - a[0], t = clamp((s - a[0]) / d), t2 = t * t, t3 = t2 * t;
    const slope = (p, q, j) => (q[j] - p[j]) / (q[0] - p[0]) * d;
    return a.map((v, j) => v == null ? null : v * (2 * t3 - 3 * t2 + 1) + slope(o, b, j) * (t3 - 2 * t2 + t) + b[j] * (3 * t2 - 2 * t3) + slope(a, e, j) * (t3 - t2));
  }

  // One arm or leg: s runs 0..1 over the first bone and 1..2 over the second, with a soft corner at the joint
  function limb(A, M, B, pole, rows, colour, capA, capB) {
    const at = s => {
      const w = 0.16;
      if (s < 1 - w) return lerp(A, M, s);
      if (s > 1 + w) return lerp(M, B, s - 1);
      const p = lerp(A, M, 1 - w), q = lerp(M, B, w), t = (s - 1 + w) / (2 * w);
      return lerp(lerp(p, M, t), lerp(M, q, t), t);
    };
    const lat = unit(cross(pole, sub(B, A))), rings = [], N = 24;
    for (let i = 0; i <= N; i++) {
      const s = 2 * i / N, t = unit(sub(at(Math.min(2, s + 0.03)), at(Math.max(0, s - 0.03)))), v = unit(cross(t, lat));
      const [, a, b, b2, shift] = table(rows, s);
      rings.push({ c: add(at(s), v, shift || 0), u: lat, v, a, b, b2, col: colour(s) });
    }
    tube(capped(rings, capA, capB));
  }
  //             along, half width, front, back, shift forward
  const LEG = [[0, 14.5, 14, 15.5, 0], [0.3, 14, 14, 13.5, 0], [0.65, 11.3, 11.8, 10.8, 0], [0.92, 8.6, 9.2, 8.4, 0], [1.06, 8.2, 9, 8, 0], [1.2, 7.8, 7.4, 8.6, 0], [1.38, 8.3, 6.6, 10.6, 0], [1.6, 6.6, 5.8, 8, 0], [1.84, 4.5, 4.7, 5, 0], [2, 4.6, 4.8, 5.2, 0]];
  const ARM = [[0, 9.2, 9, 9, 0], [0.22, 8.6, 8.4, 8.6, 0], [0.55, 6.9, 7, 7.3, 0], [0.9, 5.3, 5.6, 5.2, 0], [1.05, 5.2, 5.6, 5.2, 0], [1.25, 6, 5.6, 5.8, 0], [1.6, 4.6, 4.2, 4.5, 0], [1.9, 3.5, 2.9, 3.1, 0], [2, 3.6, 2.8, 2.9, 0]];
  const SLEEVE = [[0, 10.2, 10, 10, 0], [0.22, 9.9, 9.7, 9.9, 0], [0.5, 9.1, 9.1, 9.3, 0], [2, 9, 9, 9, 0]];
  //               along the spine, half width, front, back
  const TRUNK = [[-15, 7, 6, 8], [-9, 18, 11, 14], [0, 24.5, 13, 17], [9, 24, 13, 15.5], [19, 20.5, 12, 11.5], [29, 18.2, 11.4, 10.5], [41, 19.8, 12.6, 11.8], [53, 21.8, 14.4, 13], [62, 21.8, 13.6, 13], [69, 18.5, 11.5, 12], [75, 12.5, 9, 10.5], [79, 8.5, 7.5, 8.5]];

  function shoe(F) {
    const along = unit(sub(F.toe, F.heel)), rise = sub(F.ankle, F.heel), up = unit(add(rise, along, -dot(rise, along))), side = cross(up, along);
    const tip = F.tip || along, tipUp = unit(cross(tip, side));
    const row = (lift, col, rows) => {
      const rings = rows.map(([s, w, h, y]) => s <= 30
        ? { c: add(add(F.heel, along, s), up, y + lift), u: side, v: up, a: w, b: h, b2: y, col }
        : { c: add(add(F.toe, tip, s - 30), tipUp, y + lift), u: side, v: tipUp, a: w, b: h, b2: y, col });
      tube(capped(rings, 2, 3));
    };
    row(1.4, SHOE, [[-3, 4.4, 7, 3.4], [1, 5.4, 9.6, 3.4], [7, 5.6, 10.4, 3.4], [13, 5.5, 8.4, 3.4], [19, 5.9, 5.8, 3.2], [25, 6.3, 4.2, 3], [30, 6.2, 3.4, 2.8], [35, 5, 2.4, 2.4]]);
    row(0, SOLE, [[-4, 4.8, 1, 1.4], [1, 5.9, 1, 1.4], [13, 5.8, 1, 1.4], [25, 6.9, 1, 1.4], [30, 6.8, 1, 1.4], [35.6, 5.6, 1, 1.4]]);
  }
  function hand(g, grip) {
    const flat = typeof grip === 'object', dir = flat ? unit(grip.dir) : unit(sub(g.W, g.E));
    const want = flat ? grip.normal || [0, -1, 0] : [-g.sg, 0, 0];
    let pal = add(want, dir, -dot(want, dir));
    pal = unit(len(pal) < 0.1 ? add(Z, dir, -dot(Z, dir)) : pal);
    const side = unit(cross(dir, pal)), thumb = flat ? (dot(side, [-g.sg, 0, 0]) > 0 ? 1 : -1) : (dot(side, Z) > 0 ? 1 : -1);
    if (grip === 'fist') {
      ball(add(g.W, dir, 6.5), side, pal, dir, 5.4, 4.4, 6.2, SKIN);
      return;
    }
    const ring = (s, a, b) => ({ c: add(g.W, dir, s), u: side, v: pal, a, b, col: SKIN });
    tube(capped([ring(-1, 3.5, 2.8), ring(3, 4.3, 2.6), ring(8, 5, 2.3), ring(10.5, 4.9, 2)], 1.5, 1));
    const finger = (from, d, l, r) => tube(capped([0, 0.5, 1].map(t => ({ c: add(from, d, l * t), u: unit(cross(d, pal)), v: pal, a: r * (1 - 0.15 * t), b: r * (1 - 0.15 * t), col: SKIN })), 0.5, 1));
    [-1.5, -0.5, 0.5, 1.5].forEach((n, i) => {
      const spread = flat ? 0.11 : 0.03, d = unit(add(add(dir, side, n * spread), pal, flat ? 0 : 0.22));
      finger(add(add(g.W, dir, 10), side, n * 2.5), d, [6.4, 8, 8.2, 7][thumb > 0 ? i : 3 - i], 1.35);
    });
    finger(add(add(g.W, dir, 3), side, thumb * 3.6), unit(add(dir, side, thumb * (flat ? 0.9 : 0.5))), 6.5, 1.6);
  }
  function head(J) {
    const { hup, hfwd, out: side, Hd } = J;
    const neckFrom = add(add(J.N, J.up, -3), J.fwd, -1), neckTo = add(add(Hd, hup, -9), hfwd, -2);
    tube([0, 0.35, 0.7, 1].map((t, i) => ({ c: lerp(neckFrom, neckTo, t), u: side, v: unit(lerp(J.fwd, hfwd, t)), a: [9, 6.6, 6, 6.2][i], b: [7.5, 6.4, 6, 6][i], col: SKIN })));
    const rows = [[-16, 3.2, 3, 2, 5], [-14, 5.6, 5.4, 4, 3.4], [-9, 8.4, 9, 8, 0.8], [-3, 10, 11, 11, 0], [4, 10.6, 11.4, 12.4, 0], [10, 9.6, 9.8, 11.4, -0.4], [14, 6.6, 6.4, 8, -0.8]];
    const rings = [];
    for (let i = 0; i <= 12; i++) { const [y, a, b, b2, z] = table(rows, -16 + 30 * i / 12); rings.push({ c: add(add(Hd, hup, y), hfwd, z), u: side, v: hfwd, a, b, b2, col: SKIN }); }
    tube(capped(rings, 1, 2.4));
    [-1, 1].forEach(s => ball(add(add(Hd, side, s * 10.4), hup, -1.5), side, hfwd, hup, 1.3, 2.2, 3.2, SKIN));   // ears
    // Short hair: a cap tipped toward the back of the head
    const axis = unit(add(hup, hfwd, -0.85)), cf = unit(cross(side, axis)), cap = [], c = add(add(Hd, hup, 2.2), hfwd, -0.9);
    for (let i = 0; i <= 12; i++) { const t = i / 12 * 96 * R; cap.push({ c: add(c, axis, 15.6 * Math.cos(t)), u: side, v: cf, a: 12.2 * Math.sin(t) + 0.001, b: 14.8 * Math.sin(t) + 0.001, col: HAIR }); }
    tube(cap.reverse());
  }
  function body(J, bad) {
    const tee = bad ? TEE_BAD : TEE, rings = [], L = TORSO;
    const mid = add(lerp(J.P, J.N, 0.5), J.fwd, -2 * J.round);   // control point that bends the spine
    const spine = s => { const t = clamp(s / L), a = lerp(J.P, mid, t), b = lerp(mid, J.N, t), c = lerp(a, b, t); return s < 0 ? add(c, J.up, s) : s > L ? add(c, J.up, s - L) : c; };
    const cut = 15;
    const ringAt = (s, grow, col) => { const t = unit(sub(spine(s + 2), spine(s - 2))), v = unit(cross(J.out, t)), [, a, b, b2] = table(TRUNK, s); return { c: spine(s), u: J.out, v, a: a + grow, b: b + grow, b2: b2 + grow, col }; };
    for (let s = -15; s <= cut; s += 3) rings.push(ringAt(s, s > cut - 4 ? -0.8 : 0, TIGHTS));
    tube(capped(rings, 2, 1));
    const top = []; for (let s = cut - 3; s <= 78; s += 3) top.push(ringAt(s, mix(1.4, 0.4, clamp((s - cut) / 14)), tee));
    tube(capped(top, 0, 1));
    ['R', 'L'].forEach(k => {
      const g = J[k];
      tube([0.12, 0.4, 0.7, 1].map((t, i) => ({ c: lerp(add(J.N, J.up, -7), add(g.S, J.up, 0.5), t), u: J.up, v: J.fwd, a: [9, 9.2, 9.4, 9.4][i], b: [9.5, 9.8, 10, 9.6][i], col: tee })));
      limb(g.S, g.E, g.W, g.ep, ARM, () => SKIN, 8, 1);
      // Sleeve: the same limb, a little wider, stopping half way down the upper arm
      const lat = unit(cross(g.ep, sub(g.W, g.S))), t = unit(sub(g.E, g.S)), v = unit(cross(t, lat));
      tube(capped([0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.56].map(s => { const [, a, b, b2] = table(SLEEVE, s); return { c: lerp(g.S, g.E, s), u: lat, v, a, b, b2, col: tee }; }), 9, 0));
      hand(g, typeof J.grip === 'function' ? J.grip(g.sg) : J.grip);
      limb(g.H, g.K, g.F.ankle, g.kp, LEG, s => s < 1.84 ? TIGHTS : SKIN, 13, 2);
      shoe(g.F);
    });
    head(J);
  }

  // ---- Equipment ----
  const props = {
    box(lo, hi, col = FURN) {
      const q = (a, b, c, d, n) => [a, b, c, a, c, d].forEach(p => corner(p, n, col));
      const [x, y, z] = lo, [X1, Y1, Z1] = hi;
      q([x, Y1, z], [X1, Y1, z], [X1, Y1, Z1], [x, Y1, Z1], Y); q([x, y, z], [X1, y, z], [X1, y, Z1], [x, y, Z1], [0, -1, 0]);
      q([x, y, Z1], [X1, y, Z1], [X1, Y1, Z1], [x, Y1, Z1], Z); q([x, y, z], [X1, y, z], [X1, Y1, z], [x, Y1, z], [0, 0, -1]);
      q([X1, y, z], [X1, y, Z1], [X1, Y1, Z1], [X1, Y1, z], X); q([x, y, z], [x, y, Z1], [x, Y1, Z1], [x, Y1, z], [-1, 0, 0]);
    },
    rod(a, b, r, col = METAL) {
      const d = unit(sub(b, a)), u = unit(cross(d, Math.abs(d[1]) > 0.9 ? X : Y)), v = cross(d, u);
      tube([[a, 0.001], [a, r], [a, r], [b, r], [b, r], [b, 0.001]].map(([c, q], i) => ({ c: add(c, d, [0, 0, 0.2, -0.2, 0, 0][i]), u, v, a: q, b: q, col })));
    },
    kettlebell(at, size = 10) {   // at = where the hand holds it
      const c = add(at, Y, -13 - size * 0.55);
      ball(c, X, Z, Y, size, size, size * 0.95, DARK);
      props.rod(add(at, Z, -6), add(at, Z, 6), 1.9, DARK);
      [-1, 1].forEach(s => props.rod(add(at, Z, s * 6), add(c, [0, size * 0.55, s * 6]), 1.9, DARK));
    },
    dumbbell(at) {
      props.rod(add(at, X, -9), add(at, X, 9), 1.7);
      [-1, 1].forEach(s => props.rod(add(at, X, s * 8), add(at, X, s * 15), 7, DARK));
    },
    grip: g => add(g.W, unit(sub(g.W, g.E)), 6.5),     // centre of a closed hand
    bench(z0, z1, top, half, col = FURN) {             // flat top on four legs: bench, chair seat, counter
      props.box([-half, top - 7, z0], [half, top, z1], col);
      [-half + 1, half - 6].forEach(x => [z0 + 1, z1 - 6].forEach(z => props.box([x, 0, z], [x + 5, top - 7, z + 5], DARK)));
    },
    wall(z, half = 62, top = 250) { props.box([-half, 0, z - 6], [half, top, z], [0.24, 0.24, 0.26]); },
    marks(offset, rim = 112) {                         // stripes that scroll past while the figure walks in place
      for (let z = -120 + ((-offset % 40) + 40) % 40; z <= 120; z += 40) {
        const w = Math.sqrt(Math.max(0, rim * rim - z * z)) * 0.8;
        if (w > 8) props.box([-w, -0.5, z - 1.2], [w, -0.1, z + 1.2], [0.36, 0.36, 0.38]);
      }
    },
    barbell(at, half = 92, tilt = 0) {                 // tilt = height difference between the hands, which are about 78 apart
      const d = unit([78, tilt, 0]), rod = (from, to, r, col) => props.rod(add(at, d, from), add(at, d, to), r, col);
      rod(-half, half, 1.8);
      [-1, 1].forEach(s => { rod(s * (half - 20), s * (half - 13), 19, DARK); rod(s * (half - 13), s * (half - 8), 12, FURN); });
    }
  };

  // ---- Drawing: one hidden WebGL canvas serves every guide on the page ----
  let gl, prog, buf, glCanvas;
  const U = {};
  const VS = `attribute vec3 p,n,c;uniform vec4 cam;uniform vec3 at,sz;uniform mediump float flat_;uniform float mir;varying vec3 N,C;varying float Y_;
    vec3 turn(vec3 q){float x=q.x*cam.x+q.z*cam.y,d=-q.x*cam.y+q.z*cam.x;return vec3(x,q.y*cam.z-d*cam.w,q.y*cam.w+d*cam.z);}
    void main(){vec3 q=vec3(p.x*mir,p.y,p.z);Y_=q.y;
      if(flat_>.5){q.x+=q.y*.28;q.z-=q.y*.22;q.y=.25;}
      N=turn(vec3(n.x*mir,n.y,n.z));C=c;vec3 v=turn(q-at);gl_Position=vec4(v.x*sz.x,v.y*sz.y,-v.z*.0012,1.);}`;
  const FS = `precision mediump float;varying vec3 N,C;varying float Y_;uniform float flat_;
    void main(){if(flat_>.5){if(Y_<-.5)discard;gl_FragColor=vec4(.035,.035,.04,1.);return;}
      vec3 n=normalize(N);float l=Y_<-.5?.5:dot(n,normalize(vec3(-.5,.62,.6)));
      vec3 shade=C*vec3(.56,.52,.62),deep=C*vec3(.34,.31,.4);
      vec3 k=mix(shade,C,smoothstep(.16,.22,l));k=mix(deep,k,smoothstep(-.42,-.34,l));
      k=mix(k,min(C*1.13+.02,1.),smoothstep(.86,.9,l));
      if(Y_>-.5)k=mix(deep,k,smoothstep(.1,.24,abs(n.z)));gl_FragColor=vec4(k,1.);}`;
  function setup() {
    glCanvas = document.createElement('canvas');
    gl = glCanvas.getContext('webgl', { antialias: true, alpha: true, premultipliedAlpha: true });
    if (!gl) return false;
    const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
    prog = gl.createProgram(); gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
    gl.useProgram(prog);
    ['cam', 'at', 'sz', 'flat_', 'mir'].forEach(n => { U[n] = gl.getUniformLocation(prog, n); });
    buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    ['p', 'n', 'c'].forEach((name, i) => { const a = gl.getAttribLocation(prog, name); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 3, gl.FLOAT, false, 36, i * 12); });
    gl.enable(gl.DEPTH_TEST);
    return true;
  }
  const camera = v => { const y = v.yaw * R, t = v.tilt * R; return [Math.cos(y), Math.sin(y), Math.cos(t), Math.sin(t)]; };
  // Screen position (units from the centre of the picture) of a point in the scene
  function project(v, q) {
    const [cy, sy, ct, st] = camera(v), a = sub(q, v.at), d = -a[0] * sy + a[2] * cy;
    return [a[0] * cy + a[2] * sy, a[1] * ct - d * st];
  }
  // view: {yaw, tilt, at: [x,y,z], tall: units that fit in the height}
  function draw(ctx, x, y, w, h, view, J, bad, build) {
    if (gl === undefined && !setup()) gl = null;
    if (!gl) return false;
    if (glCanvas.width < w || glCanvas.height < h) { glCanvas.width = Math.max(glCanvas.width, w); glCanvas.height = Math.max(glCanvas.height, h); }
    const H = glCanvas.height;
    gl.viewport(0, H - h, w, h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.uniform4fv(U.cam, camera(view)); gl.uniform3fv(U.at, view.at); gl.uniform3f(U.sz, 2 / view.tall * h / w, 2 / view.tall, 0);
    const send = make => { used = 0; make(); gl.bufferData(gl.ARRAY_BUFFER, out.subarray(0, used), gl.DYNAMIC_DRAW); };
    const show = (flat, mirror) => { gl.uniform1f(U.mir, mirror ? -1 : 1); gl.uniform1f(U.flat_, flat ? 1 : 0); gl.drawArrays(gl.TRIANGLES, 0, used / 9); };
    // Floor disc, then the body's shadow on it, then the body, then equipment
    const C = [view.at[0], 0, view.at[2]], rim = view.floor || 120;
    send(() => { for (let i = 0; i < 48; i++) [[C[0], -0.6, C[2]], ...[i, i + 1].map(j => add(C, [rim * Math.cos(j / 24 * Math.PI), -0.6, rim * Math.sin(j / 24 * Math.PI)]))].forEach(q => corner(q, Y, [0.125, 0.125, 0.14])); });
    show(false, false);
    send(() => body(J, bad));
    gl.disable(gl.DEPTH_TEST); show(true, J.mirror); gl.enable(gl.DEPTH_TEST); show(false, J.mirror);
    if (build) { send(() => build(props, J)); show(false, false); }
    ctx.drawImage(glCanvas, 0, 0, w, h, x, y, w, h);
    return true;
  }
  return { skeleton, foot, step, track, ease, mix, clamp, add, sub, unit, len, bend, joint, mixPoint: lerp, draw, project, SHIN, THIGH, TORSO, UARM, FARM, HIPW, SHW };
})();

/* Runs one guide. g: {period, yaw, at, tall, pose(p, bad), phase(p), readouts: [get(J)], props(kit, J, p), lines(J) -> [[from, to], ...], faulty} */
function Guide(slug, g) {
  const root = document.getElementById('ex-' + slug);
  if (!root) return;
  const $ = s => root.querySelector('#' + slug + '-' + s), stage = $('stage'), ctx = stage.getContext('2d');
  const yaws = { angled: g.yaw == null ? 38 : g.yaw, front: 0, side: 90, back: 180 };
  let p = 0, last = null, seen = true, yaw = yaws.angled, goal = yaw, grab = null;
  let playing = !(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  const button = () => { $('play').textContent = playing ? 'Pause' : 'Play'; };
  function render() {
    const both = $('mistake').checked, dpr = Math.min(2, window.devicePixelRatio || 1);
    const W = Math.round(stage.clientWidth * dpr), H = Math.round(stage.clientHeight * dpr);
    if (!W) return;
    if (stage.width !== W || stage.height !== H) { stage.width = W; stage.height = H; }
    ctx.clearRect(0, 0, W, H);
    const shown = both ? [false, true] : [!!g.faulty], w = Math.floor(W / shown.length);
    const wide = g.wide || 0;    // widest extent of the movement, so that two figures still fit side by side
    const view = { yaw, tilt: 9, at: g.at || [0, 128, 0], floor: g.floor };
    view.tall = Math.max(g.tall || 300, wide * H / w);
    shown.forEach((bad, i) => {
      const J = g.pose(p, bad);
      if (!Body.draw(ctx, i * w, 0, w, H, view, J, bad, kit => g.props && g.props(kit, J, p))) {
        ctx.fillStyle = '#B4B2A9'; ctx.font = 14 * dpr + 'px sans-serif'; ctx.fillText('This browser cannot show 3D drawings.', 20 * dpr, 40 * dpr);
      }
      if ($('lines').checked && g.lines) {
        ctx.strokeStyle = '#5DCAA5'; ctx.lineWidth = 2 * dpr; ctx.setLineDash([6 * dpr, 5 * dpr]);
        g.lines(J, p).forEach(seg => { ctx.beginPath(); seg.forEach((q, n) => { const s = Body.project(view, J.mirror ? [-q[0], q[1], q[2]] : q), k = H / view.tall; ctx[n ? 'lineTo' : 'moveTo'](i * w + w / 2 + s[0] * k, H / 2 - s[1] * k); }); ctx.stroke(); });
        ctx.setLineDash([]);
      }
      if (i === shown.length - 1) g.readouts.forEach((get, n) => {
        const good = Math.round(Math.abs(get(both ? g.pose(p, false) : J)));
        $('r' + (n + 1)).innerHTML = good + '°' + (both ? ` <span class="bad">mistake ${Math.round(Math.abs(get(J)))}°</span>` : '');
      });
    });
    $('phase').textContent = g.phase(p);
    $('tags').hidden = !both; $('fix').hidden = !both && !g.faulty;
  }
  function tick(t) {
    const dt = last == null ? 0 : Math.min(0.1, (t - last) / 1000); last = t;
    if (playing) p = (p + dt * parseFloat($('speed').value) / g.period) % 1;
    yaw += (goal - yaw) * Math.min(1, dt * 8);
    if (seen && (playing || Math.abs(goal - yaw) > 0.1)) render();
    requestAnimationFrame(tick);
  }
  $('play').addEventListener('click', () => { playing = !playing; button(); });
  ['mistake', 'lines'].forEach(k => $(k).addEventListener('change', render));
  const pick = name => root.querySelectorAll('[data-view]').forEach(b => b.setAttribute('aria-pressed', b.dataset.view === name));
  root.querySelectorAll('[data-view]').forEach(b => b.addEventListener('click', () => { goal = yaws[b.dataset.view]; pick(b.dataset.view); }));
  // Drag sideways to turn the figure
  stage.addEventListener('pointerdown', e => { grab = { x: e.clientX, yaw: goal }; stage.setPointerCapture(e.pointerId); });
  stage.addEventListener('pointermove', e => { if (grab) { goal = yaw = grab.yaw - (e.clientX - grab.x) * 0.6; pick(''); render(); } });
  ['pointerup', 'pointercancel'].forEach(n => stage.addEventListener(n, () => { grab = null; }));
  if (window.IntersectionObserver) new IntersectionObserver(e => { seen = e[e.length - 1].isIntersecting; if (seen) render(); }, { rootMargin: '80px' }).observe(stage);
  window.addEventListener('resize', render);
  root.guide = { set(v) { p = v; render(); }, turn(v) { goal = yaw = v; render(); }, pose: g.pose, period: g.period };   // used by tools/
  button(); render(); requestAnimationFrame(tick);
}
