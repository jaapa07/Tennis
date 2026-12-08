// Doubles match: 3D court (hard / clay / grass), park or arena venue, pixel-sprite players, ball physics and AI.
RP.Match = (() => {
  const R = RP, T3 = THREE, { clamp, rnd, side } = R;
  const G = 9.8, CW = 5.485, CL = 11.885, SW = 4.115, SB = 6.4, NETH = 0.914;
  // e = bounce restitution, f = speed kept after bounce, c = trail colour, v = base flight speed (m/s)
  const KIND = {
    top: { e: 0.68, f: 0.92, c: 0xff8a3d, v: 18 }, sl: { e: 0.4, f: 0.72, c: 0x5ab8ff, v: 15 },
    lob: { e: 0.6, f: 0.85, c: 0xffffff, v: 10 }, srv: { e: 0.62, f: 0.88, c: 0xffd23f, v: 21 },
    sm: { e: 0.72, f: 0.95, c: 0xff3df0, v: 27 }
  };
  const SURF = {
    hard: { court: '#4cc6e2', out: '#35aed0', line: '#f4fbff', e: 1, f: 1, dust: null, name: 'Quadra dura' },
    clay: { court: '#d9774a', out: '#c9683f', line: '#f8efe2', e: 1.12, f: 0.86, dust: '#efb08a', name: 'Saibro' },
    grass: { court: '#62c258', out: '#4fae47', line: '#f6fff2', e: 0.8, f: 1.05, dust: null, name: 'Grama' }
  };
  const PART = { spd: 1, err: 0.05, pow: 1 };
  const $ = s => document.querySelector(s);
  const pos = (m, x, y, z = 0) => m.position.set(x, z, y); // game (x, depth y, height z) -> three
  let scene, cam, built = false, P, ball, S, cfg, done, aspectK = 1;
  let groundM, outM, courtM, lineM, park, arena, crowd = [], parts = [], trail = [], hist = [], ballM, ballSh, landMk, smashMk, arrow;
  const surfCache = {};

  function surfTex(kind) {
    if (surfCache[kind]) return surfCache[kind];
    const s = SURF[kind], b = new R.Buf(64, 128), rn = R.seed(5), c = R.rgb(s.court);
    for (let y = 0; y < 128; y++) for (let x = 0; x < 64; x++) {
      let k = (rn() - 0.5) * 0.06;
      if (kind === 'grass') k += Math.floor(y / 16) % 2 ? 0.06 : -0.03;
      if (kind === 'clay' && rn() < 0.05) k -= 0.08;
      b.px(x, y, R.shade(c, k));
    }
    return (surfCache[kind] = b.tex());
  }

  function build() {
    built = true;
    scene = new T3.Scene();
    cam = new T3.PerspectiveCamera(42, 1, 0.5, 220);
    scene.add(new T3.HemisphereLight(0xffffff, 0x406070, 0.95));
    const sun = new T3.DirectionalLight(0xffffff, 0.65); sun.position.set(-6, 14, 8); scene.add(sun);
    const flat = (w, d, mat, h, x = 0, y = 0) => { const m = new T3.Mesh(new T3.PlaneGeometry(w, d), mat); m.rotation.x = -Math.PI / 2; pos(m, x, y, h); scene.add(m); return m; };
    groundM = new T3.MeshBasicMaterial({ color: '#2a7a44' }); flat(160, 160, groundM, -0.05);
    outM = new T3.MeshBasicMaterial({ color: '#35aed0' }); flat(19, 34, outM, -0.02);
    courtM = new T3.MeshBasicMaterial({ map: surfTex('hard') }); flat(CW * 2, CL * 2, courtM, 0);
    lineM = new T3.MeshBasicMaterial({ color: '#f4fbff' });
    const L = (x0, y0, x1, y1) => (x0 === x1 ? flat(0.1, Math.abs(y1 - y0) + 0.1, lineM, 0.012, x0, (y0 + y1) / 2) : flat(Math.abs(x1 - x0) + 0.1, 0.1, lineM, 0.012, (x0 + x1) / 2, y0));
    [-CL, CL].forEach(y => { L(-CW, y, CW, y); L(0, y, 0, y - Math.sign(y) * 0.35); });
    [-CW, CW, -SW, SW].forEach(x => L(x, -CL, x, CL));
    [-SB, SB].forEach(y => L(-SW, y, SW, y)); L(0, -SB, 0, SB);
    const lb = new R.Buf(R.textW('RALLY') + 2, 7); R.text(lb, 'RALLY', 1, 1, '#ffffff');
    const logoM = new T3.MeshBasicMaterial({ map: lb.tex(), transparent: true, opacity: 0.35, depthWrite: false });
    flat(6.2, 2, logoM, 0.015, 0, 9.1); flat(6.2, 2, logoM, 0.015, 0, -9.1).rotateZ(Math.PI);
    // net
    const nb = new R.Buf(2, 2); nb.px(0, 0, '#12202a'); nb.px(1, 1, '#12202a');
    const netT = nb.tex(true); netT.repeat.set(110, 9);
    const net = new T3.Mesh(new T3.PlaneGeometry(12, NETH), new T3.MeshBasicMaterial({ map: netT, alphaTest: 0.5, side: T3.DoubleSide }));
    pos(net, 0, 0, NETH / 2); scene.add(net);
    const tape = new T3.Mesh(new T3.BoxGeometry(12, 0.08, 0.05), new T3.MeshBasicMaterial({ color: '#ffffff' })); pos(tape, 0, 0, NETH); scene.add(tape);
    const postM = new T3.MeshLambertMaterial({ color: '#13202a' });
    [-6.05, 6.05].forEach(x => { const p = new T3.Mesh(new T3.CylinderGeometry(0.06, 0.06, 1.07, 8), postM); pos(p, x, 0, 0.535); scene.add(p); });
    const chairM = new T3.MeshLambertMaterial({ color: '#f2f6f7' });
    const chair = new T3.Mesh(new T3.BoxGeometry(0.8, 0.3, 0.8), chairM); pos(chair, 7.4, 0, 2); scene.add(chair);
    [[-0.3, -0.3], [0.3, -0.3], [-0.3, 0.3], [0.3, 0.3]].forEach(([dx, dy]) => { const l = new T3.Mesh(new T3.BoxGeometry(0.08, 2, 0.08), chairM); pos(l, 7.4 + dx, dy, 1); scene.add(l); });
    const shM = R.shadowMat();
    const blob = (s) => { const m = new T3.Mesh(new T3.PlaneGeometry(s, s * 0.55), shM); m.rotation.x = -Math.PI / 2; scene.add(m); return m; };

    // venue: park (hedges + trees) or arena (stands + crowd)
    park = new T3.Group(); scene.add(park);
    const hedgeM = new T3.MeshLambertMaterial({ color: '#3f9a3a' });
    [[-10, 0, 1, 36], [10, 0, 1, 36], [0, -17.5, 21, 1]].forEach(([x, y, w, d]) => { const h = new T3.Mesh(new T3.BoxGeometry(w, 1.2, d), hedgeM); pos(h, x, y, 0.6); park.add(h); });
    const trees = [R.treeTex(21, 0), R.treeTex(33, 1), R.treeTex(45, 2)].map(m => new T3.SpriteMaterial({ map: m, alphaTest: 0.5 }));
    const tr = R.seed(4);
    for (let i = 0; i < 26; i++) {
      const s = new T3.Sprite(trees[i % 3]); s.center.set(0.5, 0.02); s.scale.set(3.2, 4.4, 1);
      if (i < 10) pos(s, -12 + i * 2.7 + tr(), -19.5 - tr() * 1.5, 0); else { const sd = i % 2 ? 1 : -1; pos(s, sd * (12 + tr() * 2), -16 + (i - 10) * 2.2, 0); }
      park.add(s);
    }
    const benchM = new T3.MeshLambertMaterial({ color: '#b07a45' });
    [[-8, 4], [-8, -4]].forEach(([x, y]) => { const b = new T3.Mesh(new T3.BoxGeometry(0.6, 0.5, 2.4), benchM); pos(b, x, y, 0.25); park.add(b); });
    arena = new T3.Group(); scene.add(arena);
    const standM = new T3.MeshLambertMaterial({ color: '#2c5f8f' }), standM2 = new T3.MeshLambertMaterial({ color: '#244f78' });
    const ctex = [R.crowdTex(2), R.crowdTex(8), R.crowdTex(13)];
    for (let k = 0; k < 4; k++) {
      const h = 0.7 * (k + 1);
      for (const sd of [-1, 1]) {
        const st = new T3.Mesh(new T3.BoxGeometry(1.6, h, 30), k % 2 ? standM : standM2); pos(st, sd * (10.6 + k * 1.6), 0, h / 2); arena.add(st);
        const t = ctex[(k + (sd > 0 ? 1 : 0)) % 3].clone(); t.needsUpdate = true; t.repeat.set(30 / 3, 1);
        const c = new T3.Mesh(new T3.PlaneGeometry(30, 1), new T3.MeshBasicMaterial({ map: t, alphaTest: 0.5 }));
        c.rotation.y = -sd * Math.PI / 2; pos(c, sd * (10.6 + k * 1.6), 0, h + 0.5); arena.add(c); crowd.push({ m: c, base: h + 0.5, k: k + (sd > 0 ? 4 : 0) });
      }
      const bk = new T3.Mesh(new T3.BoxGeometry(24 + k * 3.2, h, 1.6), k % 2 ? standM : standM2); pos(bk, 0, -(17.6 + k * 1.6), h / 2); arena.add(bk);
      const t = ctex[k % 3].clone(); t.needsUpdate = true; t.repeat.set((24 + k * 3.2) / 3, 1);
      const c = new T3.Mesh(new T3.PlaneGeometry(24 + k * 3.2, 1), new T3.MeshBasicMaterial({ map: t, alphaTest: 0.5 }));
      pos(c, 0, -(17.6 + k * 1.6), h + 0.5); arena.add(c); crowd.push({ m: c, base: h + 0.5, k: k + 8 });
    }
    [['#ff5d4f', -6], ['#ffd23f', 0], ['#36c46e', 6]].forEach(([col, x]) => { const b = new T3.Mesh(new T3.BoxGeometry(5, 0.7, 0.1), new T3.MeshLambertMaterial({ color: col })); pos(b, x, -16.7, 0.4); arena.add(b); });

    // players
    P = [
      { team: 0, back: true, human: true }, { team: 0, back: false },
      { team: 1, back: true }, { team: 1, back: false }
    ].map(p => ({ ...p, x: 0, y: 0, gx: 0, gy: 0, chase: false, sw: 0, walk: 0, mv: false, prep: null, pt: 0, rel: -1, spd: 4.6 }));
    P.forEach(p => {
      p.spr = new T3.Sprite(new T3.SpriteMaterial({ alphaTest: 0.5 }));
      p.spr.center.set(0.5, 0.03); p.spr.scale.set(1.8, 2.4, 1); scene.add(p.spr);
      p.sh = blob(1.3);
    });
    const ab = new R.Buf(7, 5); [[0, 0, 7], [1, 1, 5], [2, 2, 3], [3, 3, 1]].forEach(([x, y, w]) => ab.rect(x, y, w, 1, '#ffd23f')); ab.outline('#1b1f3a');
    arrow = new T3.Sprite(new T3.SpriteMaterial({ map: ab.tex(), alphaTest: 0.5 })); arrow.scale.set(0.6, 0.43, 1); scene.add(arrow);
    ballM = new T3.Mesh(new T3.SphereGeometry(0.2, 12, 8), new T3.MeshLambertMaterial({ color: '#e9ff4a', emissive: '#3a4a00' })); scene.add(ballM);
    ballSh = blob(0.5);
    trail = Array.from({ length: 7 }, (_, i) => { const m = new T3.Mesh(new T3.SphereGeometry(0.17 - i * 0.018, 6, 5), new T3.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.55 - i * 0.07, depthWrite: false })); m.visible = false; scene.add(m); return m; });
    const ring = (r0, r1, color) => { const m = new T3.Mesh(new T3.RingGeometry(r0, r1, 20), new T3.MeshBasicMaterial({ color, transparent: true, opacity: 0.85, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.visible = false; scene.add(m); return m; };
    landMk = ring(0.22, 0.32, '#ffffff'); smashMk = ring(0.55, 0.75, '#ffd23f');
    const sq = R.squareTex();
    for (let i = 0; i < 60; i++) { const s = new T3.Sprite(new T3.SpriteMaterial({ map: sq, transparent: true, depthWrite: false })); s.visible = false; scene.add(s); parts.push({ s, life: 0 }); }
    ball = { x: 0, y: 0, z: 1, vx: 0, vy: 0, vz: 0, bn: 0, last: 0, kind: 'top', serving: false, box: -1, netted: false, land: null, pow: 0 };
  }

  // ---------- effects ----------
  function spawn(x, y, z, color, n, spd, size = 0.14) {
    for (let i = 0; i < n; i++) {
      const p = parts.find(q => q.life <= 0); if (!p) return;
      const a = Math.random() * Math.PI * 2, s = spd * (0.4 + Math.random() * 0.6);
      Object.assign(p, { x, y, z, vx: Math.cos(a) * s, vy: Math.sin(a) * s, vz: Math.random() * spd, life: 0.35 + Math.random() * 0.3, size });
      p.s.material.color.set(color); p.s.visible = true;
    }
  }
  function stepParts(dt) {
    for (const p of parts) {
      if (p.life <= 0) continue;
      p.life -= dt; p.vz -= 9 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z = Math.max(0.02, p.z + p.vz * dt);
      if (p.life <= 0) { p.s.visible = false; continue; }
      pos(p.s, p.x, p.y, p.z); p.s.scale.setScalar(p.size * Math.min(1, p.life * 3)); p.s.material.opacity = Math.min(1, p.life * 3);
    }
  }
  const sfx = (f, d, v) => R.Audio.sfx(f, d, v);
  function say(big, small = '', dur = 1.4) { $('#msg .big').textContent = big; $('#msg .small').textContent = small; $('#msg').classList.add('on'); S.msgT = dur; }
  const tip = t => { $('#tip').textContent = t; };
  function lab(t) { const a = S.pts[t], b = S.pts[1 - t]; if (a >= 3 && b >= 3) return a === b ? 'Iguais' : a > b ? 'Vant.' : ''; return ['0', '15', '30', '40'][Math.min(a, 3)]; }
  function renderScore() { for (const t of [0, 1]) { $('#g' + t).textContent = S.games[t]; $('#p' + t).textContent = lab(t); $('#s' + t).classList.toggle('on', S.srv === t); } }

  // ---------- physics ----------
  function stepBall(b, dt, real) {
    const py = b.y; b.vz -= G * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt;
    let ev = 0;
    if (real && (py > 0) !== (b.y > 0) && b.z < NETH && Math.abs(b.x) < 6) { b.y = py > 0 ? 0.05 : -0.05; b.vy *= -0.12; b.vx *= 0.3; b.netted = true; ev = 2; sfx(110, 0.12); }
    if (b.z < 0 && b.vz < 0) {
      const k = KIND[b.kind], s = SURF[cfg.surface];
      b.z = 0; b.vz = -b.vz * Math.min(0.9, k.e * s.e); if (b.vz < 0.6) b.vz = 0;
      b.vx *= Math.min(1, k.f * s.f); b.vy *= Math.min(1, k.f * s.f); b.bn++; ev = 1;
      if (real) { b.squash = 0.12; if (s.dust) spawn(b.x, b.y, 0.05, s.dust, 6, 1.6, 0.2); }
    }
    return ev;
  }
  function sim(b) { const c = { ...b }, out = []; for (let i = 1; i < 240; i++) { stepBall(c, 1 / 60, false); out.push({ x: c.x, y: c.y, z: c.z, t: i / 60, bn: c.bn }); if (c.bn >= 2) break; } return out; }
  function plan() {
    const b = ball, r = 1 - b.last, sm = sim(b);
    b.land = null; for (const s of sm) if (s.bn === 1) { b.land = { x: s.x, y: s.y }; break; }
    const ok = s => Math.sign(s.y) === side(r) && s.bn < 2 && (!b.serving || s.bn >= 1) && s.z < 2.1;
    const est = p => { let last = null; for (const s of sm) { if (!ok(s)) continue; if (Math.hypot(s.x - p.x, s.y - p.y) / p.spd <= s.t) return { s, t: s.t }; last = s; } return last ? { s: last, t: 99 } : null; };
    P.forEach(p => { p.chase = false; });
    let pick = null, bt = 1e9;
    for (const p of P) if (p.team === r && !p.human) { const e = est(p); if (e && e.t < bt) { bt = e.t; pick = { p, s: e.s }; } }
    const hu = P.find(p => p.team === r && p.human);
    if (hu) { const e = est(hu); if (e && e.t <= bt + 0.15) pick = null; }
    if (pick) { pick.p.chase = true; pick.p.gx = pick.s.x; pick.p.gy = pick.s.y + side(r) * 0.25; }
  }
  function shoot(team, tx, ty, kind, power = 0, mult = 1, serve = false) {
    const b = ball, d = Math.hypot(tx - b.x, ty - b.y), minN = kind === 'sl' ? 1 : 1.15;
    let T = Math.max(kind === 'lob' ? 1.6 : 0.42, d / (KIND[kind].v * mult * (1 + 0.3 * power)));
    for (let k = 0; k < 16; k++) {
      const vx = (tx - b.x) / T, vy = (ty - b.y) / T, vz = (-b.z + 0.5 * G * T * T) / T, tn = -b.y / vy;
      let ok = true;
      if (tn > 0 && tn < T) ok = b.z + vz * tn - 0.5 * G * tn * tn > minN;
      if (ok || k === 15) { b.vx = vx; b.vy = vy; b.vz = vz; break; }
      T += 0.06;
    }
    Object.assign(b, { last: team, bn: 0, netted: false, kind, pow: power, serving: serve });
    S.idle = 0; S.rally++;
    sfx(kind === 'sm' ? 880 : kind === 'sl' ? 520 : 660, 0.05 + power * 0.06);
    spawn(b.x, b.y, b.z, KIND[kind].c, 5 + Math.round(power * 10), 2.4);
    if (kind === 'sm' || power > 0.7) S.shake = 0.3;
    plan();
  }
  function canHit(p) {
    const b = ball;
    if (S.st !== 'play' || b.last === p.team || b.bn >= 2 || (b.serving && b.bn < 1)) return false;
    if (Math.sign(b.y) !== side(p.team)) return false;
    const reach = p.human ? 1.3 + 0.035 * cfg.me.c : 1.25;
    return Math.hypot(b.x - p.x, b.y - p.y) < reach && b.z < (p.human ? 2.7 : 2.4);
  }
  function humanShot(p, key, power) {
    const b = ball, o = -1, v = R.input.vec(), me = cfg.me;
    let kind = key === 'a' ? 'top' : key === 'b' ? 'sl' : 'lob';
    if (b.z > 1.75 && kind !== 'lob') kind = 'sm';
    const sc = Math.max(0.12, 0.75 - 0.06 * me.c);
    const tx = v.x < -0.3 ? -3.9 : v.x > 0.3 ? 3.9 : clamp(-b.x * 0.5 + rnd(-1.2, 1.2), -3.2, 3.2);
    const ty = kind === 'lob' ? o * rnd(9.8, 10.8) : v.y < -0.3 ? o * rnd(9.6, 10.4) : v.y > 0.3 ? o * (kind === 'sl' ? rnd(2.6, 3.6) : rnd(4.6, 5.8)) : o * rnd(7.8, 9.4);
    shoot(0, tx + rnd(-sc, sc), ty + rnd(-sc, sc) * 0.7, kind, power, 0.88 + 0.035 * me.f);
    p.sw = 0.25;
  }
  function aiShot(p) {
    const b = ball, o = -side(p.team), ai = p.team === 0 ? PART : cfg.ai, opp = P.filter(q => q.team !== p.team), front = Math.abs(p.y) < 5.5;
    let tx = 0, bs = -1;
    for (let k = 0; k < 4; k++) { const x = rnd(-4.2, 4.2), sc = Math.min(...opp.map(q => Math.abs(q.x - x))); if (sc > bs) { bs = sc; tx = x; } }
    const r = Math.random();
    const kind = b.z > 1.9 ? 'sm' : r < 0.55 ? 'top' : r < 0.85 || front ? 'sl' : 'lob';
    let ty = kind === 'lob' ? o * rnd(9.5, 10.8) : front ? o * rnd(5, 9.5) : o * rnd(7.5, 10.6);
    if (kind === 'sl' && Math.random() < 0.2) ty = o * rnd(2.6, 3.8);
    if (Math.random() < ai.err) { if (Math.random() < 0.5) tx = Math.sign(tx || 1) * rnd(5.8, 6.8); else ty = o * rnd(12.3, 13.4); }
    shoot(p.team, tx, ty, kind, Math.random() < 0.2 ? rnd(0.3, 1) : 0, ai.pow);
    p.sw = 0.25;
  }

  // ---------- rules ----------
  function put(p, x, y) { p.x = x; p.y = y; p.gx = x; p.gy = y; }
  function setupServe() {
    const t = S.srv, ss = side(t), even = (S.pts[0] + S.pts[1]) % 2 === 0;
    const sp = P.find(p => p.team === t && p.back), sx = (even ? ss : -ss) * 1.5;
    S.box = -Math.sign(sx);
    put(sp, sx, ss * 12.4); put(P.find(p => p.team !== t && p.back), S.box * 3.1, -ss * 11.4);
    put(P.find(p => p.team === t && !p.back), S.box * 2.6, ss * 3.4); put(P.find(p => p.team !== t && !p.back), -S.box * 2.6, -ss * 3.6);
    S.srvP = sp;
    Object.assign(ball, { vx: 0, vy: 0, vz: 0, bn: 0, last: t, land: null, serving: false, kind: 'srv', pow: 0 });
    S.st = 'wait'; S.t = 1; S.rally = 0; S.toss = false;
    P.forEach(p => { p.chase = false; p.sw = 0; p.prep = null; });
    hist.length = 0;
    tip(t === 0 ? (S.faults ? '2º saque: A ou B para lançar' : 'A ou B para lançar a bola') : '');
    renderScore();
  }
  function startToss(kind) { S.toss = true; S.tossKind = kind; ball.z = 1.3; ball.vz = 5.6; if (S.srv === 0) tip('Aperte de novo no alto!'); }
  function serve(kind, q) {
    const s = S.srvP, ss = side(s.team), v = R.input.vec(), me = cfg.me;
    Object.assign(ball, { x: s.x + 0.3 * ss, y: s.y });
    S.toss = false;
    let tx, ty = -ss * rnd(4.4, 5.9), mult;
    if (s.human) {
      tx = S.box * clamp(2.1 + v.x * S.box * 1.5, 0.5, 3.7);
      const sc = (1 - q) * Math.max(0.3, 1.4 - 0.09 * me.s);
      tx += rnd(-sc, sc); ty -= ss * rnd(0, sc);
      mult = (17 + 0.8 * me.s) / 21 * (0.85 + 0.3 * q);
      if (q > 0.85) say('Saque perfeito!', '', 0.7);
    } else {
      tx = S.box * rnd(0.8, 3.6);
      if (Math.random() < (S.faults ? 0.03 : 0.12) * (cfg.ai.err / 0.1)) ty = -ss * rnd(6.8, 7.6);
      mult = cfg.ai.pow * (0.85 + 0.3 * q);
    }
    s.sw = 0.3; S.st = 'play'; tip('');
    shoot(s.team, tx, ty, kind, 0, mult, true);
  }
  function endPoint(w, why) {
    S.st = 'dead'; S.t = 1.6; S.faults = 0; S.cheer = 1.3;
    const l = 1 - w; S.pts[w]++;
    let small = w === 0 ? 'Ponto de Tuca e Lia' : 'Ponto de ' + cfg.names[1];
    if (S.pts[w] >= 4 && S.pts[w] - S.pts[l] >= 2) {
      S.games[w]++; S.pts = [0, 0]; S.srv = 1 - S.srv;
      small = w === 0 ? 'Game de Tuca e Lia!' : 'Game de ' + cfg.names[1];
      if (S.games[w] >= cfg.games) {
        S.st = 'over'; S.win = w; S.t = 1; renderScore();
        say(w === 0 ? 'Vitória!' : 'Derrota', `${S.games[0]} a ${S.games[1]} · maior rally: ${Math.max(S.best, S.rally)} golpes`, 1e9);
        tip('A para continuar');
        if (w === 0) R.Audio.play('win');
        return;
      }
    }
    S.best = Math.max(S.best, S.rally);
    sfx(w === 0 ? 990 : 220, 0.18, 0.06); say(why, small); renderScore();
  }
  function fault() {
    S.faults++;
    if (S.faults >= 2) { endPoint(1 - S.srv, 'Dupla falta'); return; }
    S.st = 'dead'; S.t = 1.1; say('Falta!', 'Segundo saque');
  }

  function moveAll(dt) {
    const b = ball, v = R.input.vec();
    for (const p of P) {
      let tx, ty, sp = p.spd * dt;
      if (p.human) { const slow = p.prep && p.pt > 0.35 && p.rel < 0 ? 0.55 : 1; tx = p.x + v.x * sp * slow; ty = p.y + v.y * sp * slow; }
      else if (p.chase && S.st === 'play') { tx = p.gx; ty = p.gy; }
      else { const s = side(p.team); sp *= 0.7; if (p.back) { tx = clamp(b.x * 0.5, -3, 3); ty = s * 10.4; } else { tx = clamp(b.x * 0.55 + (p.team ? -0.6 : 0.6), -3.4, 3.4); ty = s * 3.6; } }
      const dx = tx - p.x, dy = ty - p.y, d = Math.hypot(dx, dy);
      if (d > 0.04) { const k = Math.min(1, sp / d); p.x += dx * k; p.y += dy * k; p.walk += Math.min(d, sp); p.mv = true; } else p.mv = false;
      p.x = clamp(p.x, -7, 7); p.y = p.team === 0 ? clamp(p.y, 0.7, 13.4) : clamp(p.y, -13.4, -0.7);
    }
  }

  function update(dt) {
    if (!S) return;
    const b = ball, h = P[0];
    S.clock += dt;
    P.forEach(p => { p.sw = Math.max(0, p.sw - dt); });
    if (h.prep) { h.pt += dt; if (h.rel >= 0) { h.rel += dt; if (h.rel > 0.3) h.prep = null; } }
    if (S.msgT > 0 && S.msgT < 1e8) { S.msgT -= dt; if (S.msgT <= 0) $('#msg').classList.remove('on'); }
    S.cheer = Math.max(0, S.cheer - dt); S.shake = Math.max(0, S.shake - dt * 1.5);
    b.squash = Math.max(0, (b.squash || 0) - dt);
    stepParts(dt);
    if (S.st === 'over') { S.t -= dt; return; }
    if (S.st === 'wait') {
      const sp = S.srvP, ss = side(S.srv);
      if (!S.toss) {
        Object.assign(b, { x: sp.x + 0.3 * ss, y: sp.y, z: 0.95 + 0.1 * Math.sin(S.clock * 5.5) });
        S.t -= dt;
        if (S.srv === 1 && S.t <= 0) startToss('srv');
        return;
      }
      b.vz -= G * dt; b.z += b.vz * dt;
      if (S.srv === 1 && b.vz <= 0.2) serve(Math.random() < 0.65 ? 'srv' : 'sl', rnd(0.45, 1));
      else if (b.z < 1.05 && b.vz < 0) serve(S.tossKind, 0);
      return;
    }
    moveAll(dt);
    if (S.st === 'dead') { S.t -= dt; stepBall(b, dt, false); if (S.t <= 0) setupServe(); return; }
    const ev = stepBall(b, dt, true);
    if (ev === 1) {
      const onOpp = Math.sign(b.y) === -side(b.last);
      if (b.bn === 1) {
        if (b.serving) { if (!(onOpp && Math.abs(b.y) <= SB && Math.abs(b.x) <= SW && Math.sign(b.x) === b.box)) return fault(); }
        else if (!onOpp) return endPoint(1 - b.last, 'Rede!');
        else if (Math.abs(b.x) > CW || Math.abs(b.y) > CL) return endPoint(1 - b.last, 'Fora!');
        sfx(300, 0.03, 0.03);
      } else if (b.bn === 2) return endPoint(b.last, S.rally > 6 ? 'Que rally!' : 'Ponto!');
    }
    if ((S.idle += dt) > 9) return endPoint(1 - b.last, 'Ponto!');
    for (const p of P) {
      if (!canHit(p)) continue;
      if (p.human) {
        if (h.prep) { humanShot(p, h.prep, clamp((h.pt - 0.35) / 0.6, 0, 1)); h.prep = null; }
        else if (cfg.auto) humanShot(p, 'a', 0);
        else continue;
      } else aiShot(p);
      break;
    }
  }

  function draw(renderer) {
    const b = ball, now = performance.now();
    for (const p of P) {
      const set = p.team === 1 ? p.tex.match.front : p.tex.match.back;
      const f = p.sw > 0 ? 3 : p.mv ? 1 + (Math.floor(p.walk * 2.4) % 2) : 0;
      p.spr.material.map = set[f];
      const charging = p.human && p.prep && p.pt > 0.35 && p.rel < 0;
      p.spr.material.color.set(charging && Math.floor(now / 70) % 2 ? '#fff27a' : '#ffffff');
      if (charging && Math.random() < 0.3) spawn(p.x + rnd(-0.4, 0.4), p.y, rnd(0.4, 1.8), '#fff27a', 1, 0.6, 0.1);
      pos(p.spr, p.x, p.y, 0); pos(p.sh, p.x, p.y, 0.02);
    }
    pos(arrow, P[0].x, P[0].y, 2.75 + 0.08 * Math.sin(now / 200));
    const sq = b.squash > 0 ? 1 + b.squash * 3 : 1;
    pos(ballM, b.x, b.y, b.z + 0.2); ballM.scale.set(sq, 1 / sq, sq); pos(ballSh, b.x, b.y, 0.025);
    const live = S.st === 'play' || S.st === 'dead';
    hist.unshift([b.x, b.y, b.z + 0.2]); hist.length = Math.min(hist.length, 14);
    const fast = live && b.bn === 0 && b.kind !== 'lob';
    trail.forEach((m, i) => { const q = hist[i * 2 + 2]; m.visible = !!(fast && q); if (m.visible) { pos(m, q[0], q[1], q[2]); m.material.color.setHex(KIND[b.kind].c); } });
    const showLand = S.st === 'play' && b.land && b.last === 1 && b.bn === 0;
    landMk.visible = !!showLand; if (showLand) pos(landMk, b.land.x, b.land.y, 0.03);
    const sm = showLand && b.kind === 'lob'; smashMk.visible = !!sm;
    if (sm) { pos(smashMk, b.land.x, b.land.y, 0.035); smashMk.scale.setScalar(1 + 0.12 * Math.sin(now / 90)); }
    crowd.forEach(c => { c.m.position.y = c.base + (S.cheer > 0 ? Math.abs(Math.sin(now / 90 + c.k)) * 0.18 : 0); });
    const shake = S.shake > 0 ? S.shake * 0.5 : 0;
    const cx = R.lerp(cam.position.x, b.x * 0.18, 0.06);
    cam.position.set(cx + rnd(-shake, shake), 24 * aspectK + rnd(-shake, shake), 23.5 * aspectK);
    cam.lookAt(cx * 0.6, 0, 2 - (aspectK - 1) * 4.5);
    renderer.render(scene, cam);
  }

  return {
    SURF,
    start(c, cb) {
      if (!built) build();
      cfg = c; done = cb;
      const looks = [c.meLook, c.partnerLook, c.opp[0], c.opp[1]];
      P.forEach((p, i) => { p.tex = R.charCache(looks[i]); p.spr.material.map = p.tex.match.back[0]; });
      P[0].spd = 4.4 + 0.15 * c.me.v; P[1].spd = 4.7 * PART.spd; P[2].spd = 4.6 * c.ai.spd; P[3].spd = 4.7 * c.ai.spd;
      const s = SURF[c.surface];
      courtM.map = surfTex(c.surface); courtM.needsUpdate = true;
      outM.color.set(s.out); lineM.color.set(s.line);
      const isArena = c.venue === 'arena';
      park.visible = !isArena; arena.visible = isArena;
      groundM.color.set(isArena ? '#1d4f7a' : '#2f8a4a');
      scene.background = new T3.Color(isArena ? '#163e62' : '#2a7a44');
      $('#n0').textContent = c.names[0]; $('#n1').textContent = c.names[1];
      S = { pts: [0, 0], games: [0, 0], srv: 0, faults: 0, st: 'wait', t: 1, srvP: null, idle: 0, win: -1, msgT: 0, rally: 0, best: 0, clock: 0, cheer: 0, shake: 0, toss: false };
      $('#msg').classList.remove('on');
      cam.position.set(0, 24 * aspectK, 23.5 * aspectK);
      setupServe();
      say(s.name, `Melhor de ${c.games * 2 - 1} games: vence quem fizer ${c.games}`, 2);
    },
    update,
    draw,
    fit(aspect) { if (!built) build(); aspectK = Math.max(1, 0.8 / aspect); cam.aspect = aspect; cam.updateProjectionMatrix(); },
    press(k) {
      if (!S) return;
      if (S.st === 'over') { if (S.t <= 0 && k === 'a') { const r = { win: S.win === 0, games: S.games.slice() }; S = null; done(r); } return; }
      if (S.st === 'wait' && S.srv === 0) {
        if (!['a', 'b'].includes(k)) return;
        if (!S.toss) { if (S.t <= 0.6) startToss(k === 'b' ? 'sl' : 'srv'); }
        else serve(S.tossKind, clamp(1 - Math.abs(ball.z - 2.9) / 1.4, 0, 1));
        return;
      }
      if (!['a', 'b', 'lob'].includes(k)) return;
      const h = P[0]; h.prep = k; h.pt = 0; h.rel = -1;
    },
    release(k) { if (!S) return; const h = P[0]; if (h.prep === k && h.rel < 0) h.rel = 0; }
  };
})();
