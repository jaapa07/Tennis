// Doubles match: 3D court (hard / clay / grass / sand / peak), five venues, pixel-sprite players, ball physics, AI,
// target-practice training and a 2-player versus mode.
RP.Match = (() => {
  const R = RP, T3 = THREE, { clamp, rnd, side } = R;
  const G = 9.8, CW = 5.485, CL = 11.885, SW = 4.115, SB = 6.4, NETH = 0.914;
  // e = bounce restitution, f = speed kept after bounce, c = trail colour, v = base flight speed (m/s)
  const KIND = {
    top: { e: 0.68, f: 0.92, c: 0xff8a3d, v: 18 }, sl: { e: 0.4, f: 0.72, c: 0x5ab8ff, v: 15 },
    lob: { e: 0.6, f: 0.85, c: 0xffffff, v: 10 }, srv: { e: 0.62, f: 0.88, c: 0xffd23f, v: 21 },
    sm: { e: 0.72, f: 0.95, c: 0xff3df0, v: 27 },
    // special shots
    spF: { e: 0.7, f: 0.98, c: 0xff4a1a, v: 31 }, spC: { e: 0.6, f: 0.9, c: 0xb06cff, v: 21 },
    spG: { e: 0.16, f: 0.42, c: 0x9ff0ff, v: 17 }, spT: { e: 0.98, f: 1, c: 0xffe14a, v: 28 }
  };
  const isSp = k => k.startsWith('sp');
  const SURF = {
    hard: { court: '#0b74d6', out: '#0a5fb0', line: '#ffffff', e: 1, f: 1, name: 'Quadra dura' },
    clay: { court: '#d35e2c', out: '#b04a22', line: '#fff6ea', e: 1.12, f: 0.86, dust: '#efb08a', name: 'Saibro' },
    grass: { court: '#47b419', out: '#3a9616', line: '#ffffff', e: 0.8, f: 1.05, name: 'Grama' },
    sand: { court: '#e2bf6a', out: '#cfa955', line: '#ffffff', e: 0.72, f: 0.8, dust: '#f6e8c0', name: 'Areia' },
    peak: { court: '#8255bd', out: '#6a3fa0', line: '#ffffff', e: 1.04, f: 1.08, name: 'Quadra do Pico' },
    brasa: { court: '#b8432f', out: '#8f3324', line: '#ffe2a0', e: 1.14, f: 1.1, dust: '#5a4a48', name: 'Brasa' },
    musgo: { court: '#37a888', out: '#2b8a6f', line: '#f5faff', e: 0.84, f: 0.88, dust: '#9fc8a8', name: 'Musgo' },
    real: { court: '#234a8a', out: '#1b3768', line: '#ffd23f', e: 0.96, f: 1.16, name: 'Tapete Real' }
  };
  const VENUE = {
    park: { ground: '#2f8a4a', sky: '#2a7a44' }, meadow: { ground: '#3d9a4a', sky: '#8fd0ff' },
    arena: { ground: '#58a83c', out: '#62b847', sky: '#3a7aa8' }, beach: { ground: '#f0d9a0', sky: '#8fd0ff' },
    mountain: { ground: '#2f6e40', sky: '#9fc8ef' }, volcano: { ground: '#3a2c2a', sky: '#7a5a58' },
    forest: { ground: '#2f5a4a', sky: '#a8bcc8' }, royal: { ground: '#1a2a5a', sky: '#121e44' }
  };
  const LIT = { arena: 1, royal: 1 }; // floodlit stadiums
  const $ = s => document.querySelector(s);
  const pos = (m, x, y, z = 0) => m.position.set(x, z, y); // game (x, depth y, height z) -> three
  let scene, cam, camO, camP, built = false, P, ball, S, cfg, done, aspectK = 1, CZ = 1.2, camMode = 'flat', fitH = 29;
  const PITCH = 50 * Math.PI / 180;
  // court camera modes (Pause / Menu > Opções): flat 2D, high top-down, close follow, classic 3D broadcast
  const CAMS = { flat: { n: '2D', pitch: 50, k: 1 }, alta: { n: 'Alta', pitch: 72, k: 1.2 }, perto: { n: 'Perto', pitch: 46, k: 0.68 }, tv: { n: 'TV 3D', pitch: 0, k: 1 } };
  function useCam(m) {
    camMode = CAMS[m] ? m : 'flat'; if (!built) return;
    cam = camMode === 'tv' ? camP : camO;
    const tv = camMode === 'tv'; scene.fog.near = tv ? 58 : 100; scene.fog.far = tv ? 125 : 200;
  }
  // camera at a fixed distance along the pitch, looking at (x, y, z) in three.js coordinates
  function view(cx, shake, e, zm) {
    const c = CAMS[camMode], sx = rnd(-shake, shake), sy = rnd(-shake, shake);
    if (camMode === 'tv') {
      camP.position.set(cx + e * 14 + sx, 24 * aspectK * zm + e * 16, 23.5 * aspectK * zm - e * 6);
      camP.lookAt(cx * 0.6, 0, 2 - (aspectK - 1) * 4.5 - e * 3); return;
    }
    let x = cx * 0.6, z = CZ;
    if (camMode === 'perto' && P && P[0]) {
      // follows the player's side of the court, eased so the frame does not jitter
      const p = P.find(q => q.ctl === 1) || P[0];
      S.fx = R.lerp(S.fx ?? p.x, R.clamp(p.x * 0.7 + (ball ? ball.x * 0.3 : 0), -5, 5), 0.08);
      S.fz = R.lerp(S.fz ?? 6, R.clamp(p.y * 0.55 + (ball ? ball.y * 0.45 : 0), -6, 9), 0.06);
      // on a tall phone the controls cover the bottom: the player never drops behind them
      x = S.fx; z = camO.aspect < 0.8 ? Math.max(S.fz, p.y - 8.5) : S.fz;
    }
    look(x + sx + e * 5, sy, z - e * 4, (1 + e * 0.45) / zm, c.pitch * Math.PI / 180 + e * 0.25);
  }
  function look(x, y, z, zoom, pitch) {
    cam.position.set(x, y + 80 * Math.sin(pitch), z + 80 * Math.cos(pitch)); cam.lookAt(x, y, z);
    if (Math.abs(cam.zoom - zoom) > 1e-4) { cam.zoom = zoom; cam.updateProjectionMatrix(); }
  }
  let rain, netG, aimMk, paused = false, tint = new T3.Color(1, 1, 1), groundM, outM, courtM, lineM, venues = {}, crowd = [], parts = [], trail = [], hist = [], ballM, ballSh, landMk, smashMk, bounceMk, ballSpr = null, fxs = [], arrows = [], targets = [], machine, seaT;
  const surfCache = {};
  // sprite sheets from the art packs (assets/pack): ball with seams (4 colours x 8 spin frames), 16 rows x 12 frames of hit
  // effects, and 8x8 match moments (confetti, trophy, stars)
  const PACK = {}, packWait = [];
  function loadPack() {
    const L = new T3.TextureLoader();
    [['ball', 'assets/pack/balls.png', 8, 4], ['fx', 'assets/pack/fx.png', 12, 16], ['mo', 'assets/pack/moments.png', 8, 8]].forEach(([k, url, c, r]) => L.load(url, t => {
      t.magFilter = t.minFilter = T3.NearestFilter; t.generateMipmaps = false; PACK[k] = { t, c, r };
      packWait.filter(w => w.k === k).forEach(w => w.fn());
    }));
  }
  const whenPack = (k, fn) => (PACK[k] ? fn() : packWait.push({ k, fn }));
  function frameTex(k) { const p = PACK[k], t = p.t.clone(); t.needsUpdate = true; t.repeat.set(1 / p.c, 1 / p.r); return t; }
  function setCell(t, k, col, row) { const p = PACK[k]; t.offset.set(col / p.c, 1 - (row + 1) / p.r); }

  function surfTex(kind) {
    if (surfCache[kind]) return surfCache[kind];
    // 256x512 for the whole court; play wears it down around the baselines and the service line
    const W = 256, H = 512, s = SURF[kind], b = new R.Buf(W, H), rn = R.seed(5), c = R.rgb(s.court), loose = kind === 'clay' || kind === 'sand' || kind === 'brasa';
    const worn = R.rgb({ grass: '#9a9a48', clay: '#e58a58', sand: '#f0d692', musgo: '#7ab08a', brasa: '#d0644a' }[kind] || s.court);
    const spots = []; for (const e of [22, H - 22]) for (const x of [70, 128, 186]) spots.push([x, e, 46, 20]); for (const e of [150, H - 150]) spots.push([128, e, 60, 22]);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      let k = (rn() - 0.5) * 0.05 + 0.02 * Math.sin(y / 64) + 0.012 * Math.cos(x / 38);
      if (kind === 'grass') k += Math.floor(y / 32) % 2 ? 0.055 : -0.035;
      else if (!loose) k += y % 32 < 16 ? 0.014 : -0.01;
      if (kind === 'grass' && (x * 7 + y * 11) % 29 === 0) k += 0.08;
      if (kind === 'clay' && rn() < 0.05) k -= 0.07;
      if (kind === 'sand') k += (rn() - 0.5) * 0.06 + (Math.sin(y * 0.34 + Math.sin(x * 0.06) * 2.2) > 0.78 ? -0.05 : 0);
      if (kind === 'peak' && (x + y) % 32 === 0) k += 0.05;
      if (kind === 'brasa' && rn() < 0.03) k += 0.14;
      if (kind === 'musgo') k += (Math.sin(x * 0.2) + Math.cos(y * 0.15)) * 0.03;
      if (kind === 'real' && (x % 16 === 0 || y % 16 === 0)) k += 0.045;
      let q = R.shade(c, k), w = 0;
      for (const [sx, sy, rx, ry] of spots) w = Math.max(w, 1 - Math.hypot((x - sx) / rx, (y - sy) / ry));
      if (w > 0 && worn && rn() < w * 1.5) { const a = kind === 'grass' ? 0.55 : loose ? 0.4 : 0.12; const t = loose || kind === 'grass' || kind === 'musgo' ? worn : R.shade(c, 0.12); q = [0, 1, 2].map(i => Math.round(q[i] * (1 - a) + t[i] * a)); }
      b.px(x, y, q);
    }
    // slide marks on loose courts, faint ball marks on the others
    for (let i = 0; i < (loose ? 34 : 16); i++) {
      const [sx, sy, rx, ry] = spots[Math.floor(rn() * spots.length)], x0 = sx + (rn() - 0.5) * rx * 2, y0 = sy + (rn() - 0.5) * ry * 2, L = loose ? 8 + rn() * 16 : 3, a = (rn() - 0.5) * 0.7;
      for (let t = 0; t < L; t++) { const col = R.shade(c, loose ? (t < L * 0.7 ? 0.12 : -0.12) : -0.07); b.px(x0 + t, y0 + t * a, col); b.px(x0 + t, y0 + t * a + 1, col); }
    }
    return (surfCache[kind] = b.tex());
  }

  // neutral grain that multiplies the flat colour of the surround and of the ground outside
  function grain(kind) {
    const b = new R.Buf(64, 64), rn = R.seed(kind === 'ground' ? 21 : 9);
    for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++) { const v = Math.round(255 * (0.955 + (rn() - 0.5) * 0.07)); b.px(x, y, [v, v, v]); }
    if (kind === 'ground') for (let i = 0; i < 46; i++) { const x = Math.floor(rn() * 61), y = 2 + Math.floor(rn() * 60), d = i % 3 ? 212 : 255; b.px(x, y, [d, d, d]); b.px(x + 1, y - 1, [d, d, d]); b.px(x + 2, y, [d, d, d]); }
    return b.tex(true);
  }
  function build() {
    built = true;
    scene = new T3.Scene();
    scene.fog = new T3.Fog('#8fd0ff', 100, 200); // the camera sits 80 away; only the far scenery fades
    // orthographic camera, as in the world: the court keeps straight lines and both teams the same size (2D look)
    camO = new T3.OrthographicCamera(-1, 1, 1, -1, 0.5, 400); camO.aspect = 1;
    camP = new T3.PerspectiveCamera(42, 1, 0.5, 240); cam = camO; useCam(camMode);
    scene.add(new T3.HemisphereLight(0xffffff, 0x406070, 0.95));
    const sun = new T3.DirectionalLight(0xffffff, 0.65); sun.position.set(-6, 14, 8); scene.add(sun);
    const flat = (w, d, mat, h, x = 0, y = 0, parent = scene) => { const m = new T3.Mesh(new T3.PlaneGeometry(w, d), mat); m.rotation.x = -Math.PI / 2; pos(m, x, y, h); parent.add(m); return m; };
    const lam = c => new T3.MeshLambertMaterial({ color: c });
    { const t = grain('ground'); t.repeat.set(87, 87); groundM = new T3.MeshBasicMaterial({ color: '#2a7a44', map: t }); } flat(260, 260, groundM, -0.05);
    { const t = grain('out'); t.repeat.set(7, 12.5); outM = new T3.MeshBasicMaterial({ color: '#35aed0', map: t }); } flat(19, 34, outM, -0.02);
    courtM = new T3.MeshBasicMaterial({ map: surfTex('hard') }); flat(CW * 2, CL * 2, courtM, 0);
    lineM = new T3.MeshBasicMaterial({ color: '#f4fbff' });
    const L = (x0, y0, x1, y1) => (x0 === x1 ? flat(0.13, Math.abs(y1 - y0) + 0.13, lineM, 0.012, x0, (y0 + y1) / 2) : flat(Math.abs(x1 - x0) + 0.13, 0.13, lineM, 0.012, (x0 + x1) / 2, y0));
    [-CL, CL].forEach(y => { L(-CW, y, CW, y); L(0, y, 0, y - Math.sign(y) * 0.35); });
    [-CW, CW, -SW, SW].forEach(x => L(x, -CL, x, CL));
    [-SB, SB].forEach(y => L(-SW, y, SW, y)); L(0, -SB, 0, SB);
    const lb = new R.Buf(R.textW('RALLY') + 2, 7); R.text(lb, 'RALLY', 1, 1, '#ffffff');
    const logoM = new T3.MeshBasicMaterial({ map: lb.tex(), transparent: true, opacity: 0.35, depthWrite: false });
    flat(6.2, 2, logoM, 0.015, 0, 9.1); flat(6.2, 2, logoM, 0.015, 0, -9.1).rotateZ(Math.PI);
    // net: square mesh, white headband, centre strap, posts and a soft shadow on the court
    const nb = new R.Buf(4, 4); nb.rect(0, 0, 4, 1, '#16222e'); nb.rect(0, 0, 1, 4, '#16222e');
    const netT = nb.tex(true); netT.repeat.set(66, 5.5);
    netG = new T3.Group(); scene.add(netG);
    const basic = c => new T3.MeshBasicMaterial({ color: c }), shade = new T3.MeshBasicMaterial({ color: '#061420', transparent: true, opacity: 0.2, depthWrite: false });
    flat(12, 0.62, shade, 0.014, 0.15, 0.34);
    const veil = new T3.Mesh(new T3.PlaneGeometry(12, NETH), new T3.MeshBasicMaterial({ color: '#0a1824', transparent: true, opacity: 0.22, depthWrite: false, side: T3.DoubleSide })); pos(veil, 0, -0.01, NETH / 2); netG.add(veil);
    const net = new T3.Mesh(new T3.PlaneGeometry(12, NETH), new T3.MeshBasicMaterial({ map: netT, alphaTest: 0.5, side: T3.DoubleSide })); pos(net, 0, 0, NETH / 2); netG.add(net);
    const strip = (w, h, c, x, z) => { const m = new T3.Mesh(new T3.BoxGeometry(w, h, 0.06), basic(c)); pos(m, x, 0.02, z); netG.add(m); };
    strip(12, 0.17, '#ffffff', 0, NETH - 0.03); strip(12, 0.04, '#b9c8d8', 0, NETH - 0.13); strip(0.14, NETH - 0.1, '#f2f7fb', 0, (NETH - 0.1) / 2); strip(12, 0.05, '#dfe8f0', 0, 0.03);
    [-6.05, 6.05].forEach(x => { const p = new T3.Mesh(new T3.BoxGeometry(0.18, 1.16, 0.18), lam('#2c4a78')); pos(p, x, 0, 0.58); scene.add(p); const c = new T3.Mesh(new T3.BoxGeometry(0.26, 0.12, 0.26), lam('#ffd23f')); pos(c, x, 0, 1.2); scene.add(c); });
    // darker kerb around the surround
    const kerb = new T3.MeshBasicMaterial({ color: '#061420', transparent: true, opacity: 0.22, depthWrite: false });
    [-1, 1].forEach(k => { flat(0.35, 34, kerb, 0.004, k * 9.33, 0); flat(18.3, 0.35, kerb, 0.004, 0, k * 16.83); });
    // umpire's high chair: white frame, ladder, blue seat and backrest
    const chairM = lam('#f2f6f7'), seatM = lam('#2b62b8');
    const box = (w, d, h, m, x, y, z, parent = scene) => { const o = new T3.Mesh(new T3.BoxGeometry(w, h, d), m); pos(o, x, y, z); parent.add(o); return o; };
    const shM = R.shadowMat();
    const blob = s => { const m = new T3.Mesh(new T3.PlaneGeometry(s, s * 0.55), shM); m.rotation.x = -Math.PI / 2; scene.add(m); return m; };
    { // umpire on the high chair and two ball kids
      const s = new T3.Sprite(new T3.SpriteMaterial({ map: R.hr('umpire'), alphaTest: 0.5 })); s.center.set(0.5, 0.02); s.scale.set(3.74 * 78 / 172, 3.74, 1); pos(s, 7.5, 0.3, 0); scene.add(s); { const m = blob(1.9); pos(m, 7.55, 0.3, 0.02); }
      [['toni', -6.95, -0.3], ['rosa', -7.4, -13.9]].forEach(([id, x, y]) => { const t = R.charCache({ id }), k = new T3.Sprite(new T3.SpriteMaterial({ map: t.walk.down[0], alphaTest: 0.5 })); k.center.set(0.5, 0.05); k.scale.set(2 * t.k, 2 * t.k, 1); pos(k, x, y, 0); scene.add(k); crowd.push({ m: k, base: 0, k: x }); const m = blob(1); pos(m, x, y, 0.02); }); }
    // high-res art pack sprites (assets/hr): trees, palms, pines and props stand up as billboards
    const hrMat = n => { const m = new T3.SpriteMaterial({ map: R.hr(n), alphaTest: 0.5 }); m.userData.as = R.HR_AS[n]; return m; };
    const spriteMats = names => names.map(hrMat);
    const trees = spriteMats(['tree', 'tree2', 'autumn', 'tree3', 'cherry2', 'tree5']), pines = spriteMats(['pine', 'pine2']), snowy = spriteMats(['pine', 'snowtree', 'pine2']), palms = spriteMats(['palm', 'palm2']);
    const prop = (g, name, x, y, h) => { const s = new T3.Sprite(hrMat(name)); s.center.set(0.5, 0.03); s.scale.set(h * R.HR_AS[name], h, 1); pos(s, x, y, 0); g.add(s); const w = Math.min(3.2, h * R.HR_AS[name] * 1.05), m = new T3.Mesh(new T3.PlaneGeometry(w, w * 0.4), shM); m.rotation.x = -Math.PI / 2; pos(m, x, y - 0.05, 0.018); g.add(m); return s; };
    // drawn stand full of people behind the court, and small groups of fans beside it (they jump with every point)
    const stand = (g, y = -18.3, n = 2, w = 10.4) => { for (let i = 0; i < n; i++) prop(g, 'stands', (i - (n - 1) / 2) * w, y, w / R.HR_AS.stands); };
    const fans = (g, list) => list.forEach(([x, y], i) => { const n = 'fan' + (1 + (i * 5 + Math.round(Math.abs(x + y))) % 6), s = prop(g, n, x, y, 1.7); crowd.push({ m: s, base: 0, k: i * 1.7 + x }); });
    // a painted scene from the pack stands far behind each venue, like a backdrop
    const backdrop = (g, name, w = 64) => { const m = new T3.MeshBasicMaterial({ map: R.hr(name), fog: false }); m.userData.noTint = true; const h = w / R.HR_AS[name]; const bd = new T3.Mesh(new T3.PlaneGeometry(w, h), m); pos(bd, 0, -46, h / 2 - 6); g.add(bd); };
    const tr = R.seed(4);
    const ring = (g, mats, n, sx, sy) => {
      for (let i = 0; i < n; i++) {
        const s = new T3.Sprite(mats[i % mats.length]); s.center.set(0.5, 0.02); const h = sy * 1.15, as = mats[i % mats.length].userData.as; s.scale.set(as ? h * as : sx, h, 1);
        if (i < n * 0.4) pos(s, -14 + (i / (n * 0.4)) * 28 + tr(), -19.5 - tr() * 2, 0);
        else { const sd = i % 2 ? 1 : -1; pos(s, sd * (12.5 + tr() * 3), -17 + ((i - n * 0.4) / (n * 0.6)) * 34, 0); }
        g.add(s);
      }
    };
    // park
    const park = venues.park = new T3.Group();
    [[-10, 0, 1, 36], [10, 0, 1, 36], [0, -17.5, 21, 1]].forEach(([x, y, w, d]) => { const h = new T3.Mesh(new T3.BoxGeometry(w, 1.2, d), lam('#3f9a3a')); pos(h, x, y, 0.6); park.add(h); });
    ring(park, trees, 26, 3.2, 4.4);
    // dressing after the art pack's reference: club banners, benches with backrests, parasols and a small stand
    const banner = (txt, bg, fg) => { const tw = R.textW(txt), b = new R.Buf(tw + 8, 9); b.rect(0, 0, tw + 8, 9, bg); b.rect(0, 0, tw + 8, 1, fg); b.rect(0, 8, tw + 8, 1, fg); R.text(b, txt, 4, 2, fg); return new T3.MeshLambertMaterial({ map: b.tex() }); };
    // side banners lie on top of the hedge / on the ground, text running along the court, so the high camera reads them
    const sideBan = (g, x, ys, mat, w = 3.4, h = 0.85, z = 1.21) => ys.forEach(y => { const m = new T3.Mesh(new T3.PlaneGeometry(w, h), mat); m.rotation.set(-Math.PI / 2, 0, x < 0 ? Math.PI / 2 : -Math.PI / 2); pos(m, x, y, z); g.add(m); });
    const banM = banner('RALLY', '#1f4fb0', '#ffffff');
    sideBan(park, -10, [-11, -1, 9], banM); sideBan(park, 10, [-11, -1, 9], banM);
    { const m = new T3.Mesh(new T3.PlaneGeometry(9, 0.95), banner('RALLY PIXEL', '#1f4fb0', '#ffd23f')); pos(m, 0, -16.94, 0.7); park.add(m); }
    const wood = lam('#b07a45'), woodD = lam('#7a4f2a');
    const bench = (g, x, y, sd) => { box(0.6, 2.4, 0.1, wood, x, y, 0.45, g); box(0.1, 2.4, 0.35, woodD, x - sd * 0.3, y, 0.7, g); [-1, 1].forEach(k => box(0.5, 0.1, 0.45, woodD, x, y + k * 1.05, 0.22, g)); };
    const stripe = new R.Buf(16, 2); for (let i = 0; i < 16; i++) stripe.rect(i, 0, 1, 2, i % 4 < 2 ? '#ffffff' : '#2b62b8');
    const parasolM = new T3.MeshLambertMaterial({ map: stripe.tex(), flatShading: true });
    const parasol = (g, x, y) => {
      box(0.06, 0.06, 2.3, chairM, x, y, 1.15, g); box(1, 1, 0.08, lam('#f2f6f7'), x, y, 0.75, g); box(0.1, 0.1, 0.75, chairM, x, y, 0.37, g);
      const u = new T3.Mesh(new T3.ConeGeometry(1.5, 0.6, 16), parasolM); pos(u, x, y, 2.35); g.add(u);
    };
    prop(park, 'bench', -8.3, 3.5, 0.95); prop(park, 'bench', -8.3, -5, 0.95); prop(park, 'bench2', 8.6, -9, 1.2);
    prop(park, 'umbrella', -8.4, -11.5, 2.6); prop(park, 'umbrella', 8.7, 11, 2.6);
    [-15, -5, 5, 15].forEach(y => { prop(park, 'lamp', -9.4, y, 2.6); prop(park, 'lamp', 9.4, y, 2.6); });
    prop(park, 'bin', -8.6, 9, 0.8); prop(park, 'fountain', -13, -23, 2.2); prop(park, 'statue', 13, -22, 3.2);
    backdrop(park, 'sc_town'); fans(park, [[-8.3, 6.6], [-8.6, -7.6], [8.5, -5], [8.3, 5.6]]);
    stand(park, -18.6);
    // meadow: low wooden fence, flowers, trees
    const meadow = venues.meadow = new T3.Group();
    for (let y = -16; y <= 16; y += 2) [-9.8, 9.8].forEach(x => { const p = new T3.Mesh(new T3.BoxGeometry(0.15, 0.8, 0.15), lam('#8a5a32')); pos(p, x, y, 0.4); meadow.add(p); });
    [-9.8, 9.8].forEach(x => { const r = new T3.Mesh(new T3.BoxGeometry(0.1, 0.1, 33), lam('#b07a45')); pos(r, x, 0, 0.65); meadow.add(r); });
    ring(meadow, trees, 22, 3.2, 4.4);
    backdrop(meadow, 'sc_park'); prop(meadow, 'bench', -11, 4, 0.95); prop(meadow, 'bike', 11, -3, 1.1);
    sideBan(meadow, -9, [-8, 8], banner('RALLY', '#2f8a3a', '#ffffff'), 3, 0.8, 0.02); sideBan(meadow, 9, [-8, 8], banner('RALLY', '#2f8a3a', '#ffffff'), 3, 0.8, 0.02);
    stand(meadow, -18); fans(meadow, [[-8.3, 6.4], [-8.7, -3.2], [8.4, -7], [8.6, 5]]); prop(meadow, 'bench', -8.3, 1.4, 0.95); prop(meadow, 'bench', 8.4, 1.6 + 2, 0.95);
    [[-8.6, 11], [8.6, 10.6], [-8.6, -12.4], [8.6, -12]].forEach(([x, y]) => prop(meadow, 'flowers', x, y, 1.3)); [[-8.8, -7], [8.8, -3.4]].forEach(([x, y]) => prop(meadow, 'bush', x, y, 1.3));
    // beach: palms, umbrellas, sea
    const beach = venues.beach = new T3.Group();
    ring(beach, palms, 18, 4, 5.2);
    backdrop(beach, 'sc_beach', 80);
    const sb = new R.Buf(32, 32), sr = R.seed(6); for (let i = 0; i < 1024; i++) sb.px(i % 32, i >> 5, ['#2a78c8', '#2f80d0', '#2672c0'][Math.floor(sr() * 3)]); for (let k = 0; k < 8; k++) sb.rect(Math.floor(sr() * 28), Math.floor(sr() * 30), 4, 1, '#bfe6ff');
    seaT = sb.tex(true); seaT.repeat.set(30, 6);
    flat(240, 60, new T3.MeshBasicMaterial({ map: seaT }), -0.03, 0, -52, beach);
    flat(240, 1.2, new T3.MeshBasicMaterial({ color: '#ffffff' }), -0.025, 0, -22.4, beach);
    [[-8, 6], [8.6, -5], [-8.5, -9], [8, 9]].forEach(([x, y]) => prop(beach, 'umb2', x, y, 3));
    stand(beach, -18, 2); fans(beach, [[-8.2, -1.6], [-8.8, 1.2], [8.6, -9.4], [8.3, 4.6]]); prop(beach, 'banY', -8.6, -13, 1.7); prop(beach, 'banB', 8.6, -13, 1.7);
    // mountain: pines, rocks, distant peaks
    const mountain = venues.mountain = new T3.Group();
    ring(mountain, snowy, 28, 2.6, 4.6);
    backdrop(mountain, 'sc_snow', 80);
    { const rk = spriteMats(['rock', 'rock2']); for (let i = 0; i < 18; i++) { const r = new T3.Sprite(rk[i % 2]), h = 1.3 + tr() * 1.1; r.center.set(0.5, 0.05); r.scale.set(h * rk[i % 2].userData.as, h, 1); pos(r, (i % 2 ? 1 : -1) * (10 + tr() * 2), -16 + i * 1.95, 0); mountain.add(r); } }
    [[-30, -60, 18, 22], [5, -70, 22, 28], [38, -62, 17, 20], [-60, -50, 14, 16], [62, -55, 15, 18]].forEach(([x, y, r, h]) => {
      const m = new T3.Mesh(new T3.ConeGeometry(r, h, 6), new T3.MeshLambertMaterial({ color: '#6a86a8', flatShading: true })); pos(m, x, y, h / 2); mountain.add(m);
      const cap = new T3.Mesh(new T3.ConeGeometry(r * 0.32, h * 0.32, 6), new T3.MeshLambertMaterial({ color: '#f4f8ff', flatShading: true })); pos(cap, x, y, h - h * 0.16 + 0.05); mountain.add(cap);
    });
    stand(mountain, -18.2); fans(mountain, [[-8.3, 6], [-8.7, -4], [8.4, -7], [8.5, 5.4]]); prop(mountain, 'bench', -8.4, 2, 0.95); prop(mountain, 'bench', 8.4, 8.4, 0.95);
    [[-8.6, -9.6], [8.6, -11], [-8.6, 10.4], [8.6, 12.4]].forEach(([x, y]) => prop(mountain, 'banB', x, y, 1.7));
    // volcano: dark rocks, a smoking cone behind the court
    const volcano = venues.volcano = new T3.Group();
    const vrock = new T3.MeshLambertMaterial({ color: '#4a3c3a', flatShading: true });
    const dark = ['rock', 'rock2'].map(n => { const m = hrMat(n); m.color = new T3.Color('#8d6f6c'); return m; });
    for (let i = 0; i < 20; i++) { const r = new T3.Sprite(dark[i % 2]), h = 1.4 + tr() * 1.3; r.center.set(0.5, 0.05); r.scale.set(h * 1.18, h, 1); pos(r, (i % 2 ? 1 : -1) * (10 + tr() * 2.2), -17 + i * 1.8, 0); volcano.add(r); }
    stand(volcano, -18.2); fans(volcano, [[-8.3, 5.4], [-8.7, -4.4], [8.4, -6.6], [8.5, 5.2]]); prop(volcano, 'bench', -8.4, 2, 0.95); prop(volcano, 'bench', 8.4, 8, 0.95);
    [[-8.6, -9.6], [8.6, -10.4], [-8.6, 10], [8.6, 12]].forEach(([x, y]) => prop(volcano, 'banR', x, y, 1.7));
    ring(volcano, palms, 12, 3.4, 4.4);
    const cone = new T3.Mesh(new T3.ConeGeometry(26, 30, 7, 1, true), new T3.MeshLambertMaterial({ color: '#4a3436', flatShading: true })); pos(cone, 0, -78, 14); volcano.add(cone);
    const lavaM = new T3.MeshBasicMaterial({ color: '#ff7a2a' }); lavaM.userData.noTint = true;
    const crater = new T3.Mesh(new T3.CylinderGeometry(6.2, 6.2, 0.4, 10), lavaM); pos(crater, 0, -78, 28.5); volcano.add(crater);
    [[-14, -30], [16, -34], [-30, -40]].forEach(([x, y]) => { const l = new T3.Mesh(new T3.PlaneGeometry(5, 3), lavaM); l.rotation.x = -Math.PI / 2; pos(l, x, y, 0.01); volcano.add(l); });
    // forest: dense pines in the mist
    const forest = venues.forest = new T3.Group();
    ring(forest, pines, 40, 2.8, 5);
    backdrop(forest, 'sc_temple', 80);
    ring(forest, pines, 30, 2.2, 4);
    stand(forest, -18.2); fans(forest, [[-8.3, 6], [-8.7, -4], [8.4, -7], [8.5, 5.4]]); prop(forest, 'bench', -8.4, 2, 0.95); prop(forest, 'bench', 8.4, 8.4, 0.95);
    [[-8.7, -9.4], [8.7, -11], [-8.7, 11], [8.7, 12.4]].forEach(([x, y]) => prop(forest, 'lamp', x, y, 2.6)); [[-8.8, -13], [8.8, -3.4], [-8.8, 8.6]].forEach(([x, y]) => prop(forest, 'bush', x, y, 1.3));
    // stadiums: Arena Ciano (blue) and Estádio Coroa (navy and gold)
    const stadium = (name, c1, c2, flagsC, champ) => {
    const arena = venues[name] = new T3.Group();
    const standM = lam(c1), standM2 = lam(c2), ctex = [R.crowdTex(2), R.crowdTex(8), R.crowdTex(13)];
    for (let k = 0; k < 4; k++) {
      const h = 0.7 * (k + 1);
      for (const sd of [-1, 1]) {
        const st = new T3.Mesh(new T3.BoxGeometry(1.6, h, 30), k % 2 ? standM : standM2); pos(st, sd * (10.6 + k * 1.6), 0, h / 2); arena.add(st);
        const t = ctex[(k + (sd > 0 ? 1 : 0)) % 3].clone(); t.needsUpdate = true; t.repeat.set(10, 1);
        const c = new T3.Mesh(new T3.PlaneGeometry(30, 1), new T3.MeshBasicMaterial({ map: t, alphaTest: 0.5 }));
        c.rotation.y = -sd * Math.PI / 2; pos(c, sd * (10.6 + k * 1.6), 0, h + 0.5); arena.add(c); crowd.push({ m: c, base: h + 0.5, k: k + (sd > 0 ? 4 : 0) });
      }
      if (champ) continue; // the championship court has the illustrated back stand instead
      const bk = new T3.Mesh(new T3.BoxGeometry(24 + k * 3.2, h, 1.6), k % 2 ? standM : standM2); pos(bk, 0, -(17.6 + k * 1.6), h / 2); arena.add(bk);
      const t = ctex[k % 3].clone(); t.needsUpdate = true; t.repeat.set((24 + k * 3.2) / 3, 1);
      const c = new T3.Mesh(new T3.PlaneGeometry(24 + k * 3.2, 1), new T3.MeshBasicMaterial({ map: t, alphaTest: 0.5 })); pos(c, 0, -(17.6 + k * 1.6), h + 0.5); arena.add(c); crowd.push({ m: c, base: h + 0.5, k: k + 8 });
    }
    if (champ) return;
    flagsC.forEach((col, i) => { const b = new T3.Mesh(new T3.BoxGeometry(5, 0.7, 0.1), lam(col)); pos(b, (i - 1) * 6, -16.7, 0.4); arena.add(b); });
    const bm = banner('RALLY', c2, flagsC[1] === '#ffffff' ? '#ffd23f' : '#ffffff'); sideBan(arena, -9.2, [-10, 0, 10], bm, 3.4, 0.9, 0.02); sideBan(arena, 9.2, [-10, 0, 10], bm, 3.4, 0.9, 0.02);
    };
    stadium('arena', '#2c5f8f', '#244f78', null, true);
    stadium('royal', '#2a2f6a', '#3a3f86', ['#ffd23f', '#ffffff', '#ffd23f']);
    backdrop(venues.arena, 'sc_stadium', 90); backdrop(venues.royal, 'sc_city', 70);
    // Arena Ciano dressed after the championship scene reference: green surround, illustrated back stand with the
    // TENNIS CHAMPIONSHIP sign, blue side walls with banners, LED scoreboard, floodlights, palms, flower beds,
    // benches with a parasol and a low front wall
    {
      const g = venues.arena;
      const bw = 26, bh = bw / R.HR_AS.champ_back, back = new T3.Mesh(new T3.PlaneGeometry(bw, bh), new T3.MeshBasicMaterial({ map: R.hr('champ_back') }));
      pos(back, 0, -17.2, bh / 2 - 0.15); g.add(back);
      const wallM = lam('#1f4fa8'), capM = lam('#e8f0ff');
      for (const sd of [-1, 1]) { box(0.3, 30, 0.85, wallM, sd * 9.5, -1, 0.42, g); box(0.34, 30, 0.06, capM, sd * 9.5, -1, 0.87, g); }
      const bm = banner('TENNIS', '#1f4fa8', '#ffffff'); sideBan(g, -9.5, [-11, -2, 7], bm, 3.6, 0.3, 0.9); sideBan(g, 9.5, [-11, -2, 7], bm, 3.6, 0.3, 0.9);
      [[-7.4, -16], [-5.6, -16], [5.6, -16], [7.4, -16], [-7.6, 15.4], [7.6, 15.4]].forEach(([x, y]) => prop(g, 'flowers', x, y, 1.3));
      [[-9.4, -16.4, 4.6], [11.6, -16.8, 4.8], [-9.9, 15.8, 3.8], [9.9, 15.8, 3.8], [-9.3, 9.5, 3], [9.3, -8.5, 3]].forEach(([x, y, h]) => prop(g, 'palm', x, y, h));
      prop(g, 'bench', -8.5, 4, 0.95); prop(g, 'bench', -8.5, -4, 0.95); prop(g, 'umbrella', -8.5, 0.6, 2.8);
      // LED scoreboard on a post behind the right-hand corner
      const sb = new R.Buf(48, 28);
      for (let y = 0; y < 28; y++) for (let x = 0; x < 48; x++) sb.px(x, y, (x % 3 === 0 && y % 3 === 0) ? '#1d6a5a' : '#0a2438');
      for (let y = 0; y < 28; y++) for (let x = 0; x < 48; x++) { const d = Math.hypot(x - 24, y - 14); if (d < 9) sb.px(x, y, Math.abs(Math.hypot(x - 15, y - 14) - 9) < 1 || Math.abs(Math.hypot(x - 33, y - 14) - 9) < 1 ? '#e8ff9a' : d < 8 ? '#9be03a' : '#6ab020'); }
      const board = new T3.Group(); g.add(board); pos(board, 8.9, -15.2, 0);
      box(0.25, 0.25, 4.2, lam('#5a6478'), 0, 0, 2.1, board); box(3.5, 0.3, 2.2, lam('#2a3040'), 0, 0, 5.1, board);
      const scr = new T3.Mesh(new T3.PlaneGeometry(3.2, 1.9), new T3.MeshBasicMaterial({ map: sb.tex() })); pos(scr, 0, 0.17, 5.1); board.add(scr);
      board.rotation.y = 0.3;
      // floodlights: tall posts with a 3x2 lamp panel
      const lb = new R.Buf(12, 8); for (let y = 0; y < 8; y++) for (let x = 0; x < 12; x++) lb.px(x, y, x % 4 && y % 4 ? '#fffbe8' : '#4a5060');
      const lampM = new T3.MeshBasicMaterial({ map: lb.tex() }); lampM.userData.noTint = true;
      [[-12.6, -17.5], [12.6, -17.5], [-13.2, 4], [13.2, 4]].forEach(([x, y]) => {
        box(0.3, 0.3, 9, lam('#8a94a6'), x, y, 4.5, g); box(1.9, 0.35, 1.3, lam('#3a4050'), x, y, 9.3, g);
        const l = new T3.Mesh(new T3.PlaneGeometry(1.7, 1.1), lampM); pos(l, x, y + 0.19, 9.3); g.add(l);
      });
      // low front wall with posts
      box(26, 0.5, 0.7, lam('#2a4f8a'), 0, 17.2, 0.35, g); box(26, 0.56, 0.08, capM, 0, 17.2, 0.72, g);
      for (let x = -12; x <= 12; x += 4) box(0.3, 0.6, 0.95, lam('#8aa0c0'), x, 17.2, 0.48, g);
    }
    fans(venues.arena, [[-8.8, 7], [8.7, -5.6], [8.8, 6]]); [[-8.4, -7], [8.4, -8], [-8.4, 8], [8.4, 7]].forEach(([x, y]) => prop(venues.royal, 'banY', x, y, 1.8)); prop(venues.royal, 'bench', -8.4, 3.4, 0.95); prop(venues.royal, 'bench', -8.4, -3, 0.95); [[-8.2, 12], [8.2, 12], [8.4, -13]].forEach(([x, y]) => prop(venues.royal, 'flowers', x, y, 1.3));
    prop(venues.royal, 'trophy2', -8.6, -12, 1.4); prop(venues.arena, 'trophy', -8.6, -12, 1.1);
    // Venue-specific illuminated court furniture; shared geometry keeps the draw cost small.
    const poleGeo=new T3.BoxGeometry(0.13,4.2,0.13), lampGeo=new T3.BoxGeometry(0.75,0.24,0.35);
    const poleMat=lam('#34485c'), lampMat=new T3.MeshBasicMaterial({color:'#e9f7ff'});lampMat.userData.noTint=true;
    for(const key of ['royal'])for(const x of [-12,12])for(const y of [-13,13]){const pole=new T3.Mesh(poleGeo,poleMat),lamp=new T3.Mesh(lampGeo,lampMat);pos(pole,x,y,2.1);pos(lamp,x,y,4.2);venues[key].add(pole,lamp);}
    Object.values(venues).forEach(g => { g.visible = false; scene.add(g); });

    // ball machine for training
    machine = new T3.Group();
    const mb = new T3.Mesh(new T3.BoxGeometry(1.2, 0.9, 0.9), lam('#ff5d4f')); mb.position.y = 0.45; machine.add(mb);
    const barrel = new T3.Mesh(new T3.CylinderGeometry(0.18, 0.22, 0.8, 10), lam('#2b3a4a')); barrel.rotation.x = Math.PI / 2.6; barrel.position.set(0, 1, 0.35); machine.add(barrel);
    const hopper = new T3.Mesh(new T3.CylinderGeometry(0.5, 0.3, 0.5, 10), lam('#ffd23f')); hopper.position.y = 1.15; machine.add(hopper);
    pos(machine, 0, -12.8, 0); scene.add(machine);
    targets = [0, 1, 2].map(i => { const m = new T3.Mesh(new T3.RingGeometry(0.55, 0.95, 24), new T3.MeshBasicMaterial({ color: ['#ff3df0', '#ffd23f', '#36c46e'][i], transparent: true, opacity: 0.9, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.visible = false; scene.add(m); return { m, x: 0, y: 0 }; });

    P = [{ team: 0, back: true }, { team: 0, back: false }, { team: 1, back: true }, { team: 1, back: false }]
      .map(p => ({ ...p, x: 0, y: 0, gx: 0, gy: 0, chase: false, sw: 0, walk: 0, mv: false, prep: null, pt: 0, rel: -1, spd: 4.6, ctl: 0 }));
    P.forEach(p => { p.spr = new T3.Sprite(new T3.SpriteMaterial({ alphaTest: 0.5, fog: false })); p.spr.material.userData.noTint = true; p.spr.center.set(0.5, 0.05); p.spr.scale.set(2.5, 2.5, 1); scene.add(p.spr); p.sh = blob(1.3); });
    const mkArrow = c => { const ab = new R.Buf(7, 5); [[0, 0, 7], [1, 1, 5], [2, 2, 3], [3, 3, 1]].forEach(([x, y, w]) => ab.rect(x, y, w, 1, c)); ab.outline('#1b1f3a'); const a = new T3.Sprite(new T3.SpriteMaterial({ map: ab.tex(), alphaTest: 0.5 })); a.scale.set(0.6, 0.43, 1); scene.add(a); return a; };
    arrows = [mkArrow('#ffd23f'), mkArrow('#5ab8ff')];
    ballM = new T3.Mesh(new T3.SphereGeometry(0.2, 12, 8), new T3.MeshLambertMaterial({ color: '#e9ff4a', emissive: '#3a4a00', fog: false })); scene.add(ballM);
    ballSh = blob(0.5); ballSh.material = R.shadowMat();
    trail = Array.from({ length: 7 }, (_, i) => { const m = new T3.Mesh(new T3.SphereGeometry(0.17 - i * 0.018, 6, 5), new T3.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.55 - i * 0.07, depthWrite: false })); m.visible = false; scene.add(m); return m; });
    const mkRing = (r0, r1, color) => { const m = new T3.Mesh(new T3.RingGeometry(r0, r1, 20), new T3.MeshBasicMaterial({ color, transparent: true, opacity: 0.85, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.visible = false; scene.add(m); return m; };
    landMk = mkRing(0.22, 0.32, '#ffffff'); smashMk = mkRing(0.55, 0.75, '#ffd23f'); aimMk = mkRing(0.3, 0.42, '#ffffff'); bounceMk = mkRing(0.12, 0.24, '#ffffff');
    const sq = R.squareTex();
    for (let i = 0; i < 70; i++) { const s = new T3.Sprite(new T3.SpriteMaterial({ map: sq, transparent: true, depthWrite: false })); s.visible = false; scene.add(s); parts.push({ s, life: 0 }); }
    ballM.material.userData.noTint = true;
    loadPack();
    whenPack('ball', () => {
      ballSpr = new T3.Sprite(new T3.SpriteMaterial({ map: frameTex('ball'), alphaTest: 0.4 }));
      ballSpr.material.userData.noTint = true; ballSpr.scale.set(0.62, 0.62, 1); scene.add(ballSpr); ballM.visible = false;
    });
    const pool = k => () => { for (let i = 0; i < (k === 'fx' ? 18 : 12); i++) { const m = new T3.SpriteMaterial({ map: frameTex(k), transparent: true, depthWrite: false }); m.userData.noTint = true; const sp = new T3.Sprite(m); sp.visible = false; scene.add(sp); fxs.push({ sp, k, life: 0 }); } };
    whenPack('fx', pool('fx')); whenPack('mo', pool('mo'));
    rain = R.makeRain(scene, 520, 44, 18);
    ball = { x: 0, y: 0, z: 1, vx: 0, vy: 0, vz: 0, ax: 0, bn: 0, last: 0, kind: 'top', serving: false, box: -1, netted: false, land: null, pow: 0 };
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
  // pack effects (hit_effects rows): 0 clean contact, 1 heavy contact, 2 serve flash, 3 smash explosion, 4 slice curve,
  // 5 topspin arc, 7 court dust, 8 slide dust, 9 electric power, 10 water splash, 11 sparkle, 12 score point,
  // 13 perfect shot, 14 racket whoosh, 15 victory burst
  const FX = { clean: 0, heavy: 1, serve: 2, smash: 3, slice: 4, top: 5, dust: 7, slide: 8, elec: 9, splash: 10, sparkle: 11, point: 12, perfect: 13, whoosh: 14, victory: 15 };
  function fx(x, y, z, row, size = 1.2, dur = 0.32, frames = 12, k = 'fx', vz = 0) {
    const f = fxs.find(q => q.life <= 0 && q.k === k); if (!f) return;
    Object.assign(f, { x, y, z, row, size, dur, life: dur, frames, vz }); f.sp.visible = true;
  }
  // match moments sheet (8 frames a row): 0 confetti, 1 trophy, 4 ring, 7 star
  const moment = (x, y, z, row, size, dur, vz = 0) => fx(x, y, z, row, size, dur, 8, 'mo', vz);
  // one-shot high-res bursts (special shots): a few sprites that grow and fade
  const bursts = [];
  function bigBurst(x, y, z, name, size) {
    let b = bursts.find(q => q.life <= 0);
    if (!b) { if (bursts.length >= 4) return; const m = new T3.SpriteMaterial({ map: R.hr(name), transparent: true, depthWrite: false }); m.userData.noTint = true; b = { sp: new T3.Sprite(m), life: 0 }; scene.add(b.sp); bursts.push(b); }
    b.sp.material.map = R.hr(name); Object.assign(b, { x, y, z, size, name, life: 0.45 }); b.sp.visible = true;
  }
  function stepFx(dt) {
    for (const b of bursts) { if (b.life <= 0) continue; if ((b.life -= dt) <= 0) { b.sp.visible = false; continue; } const k = 1 - b.life / 0.45; pos(b.sp, b.x, b.y, b.z); { const sc = b.size * (0.5 + k * 0.8); b.sp.scale.set(sc * (R.HR_AS[b.name] || 1), sc, 1); } b.sp.material.opacity = 1 - k * k; }
    for (const f of fxs) {
      if (f.life <= 0) continue;
      if ((f.life -= dt) <= 0) { f.sp.visible = false; continue; }
      const k = 1 - f.life / f.dur; setCell(f.sp.material.map, f.k, Math.min(f.frames - 1, Math.floor(k * f.frames)), f.row); f.z += (f.vz || 0) * dt;
      pos(f.sp, f.x, f.y, f.z); f.sp.scale.setScalar(f.size); f.sp.material.opacity = k > 0.75 ? (1 - k) * 4 : 1;
    }
  }
  function stepParts(dt) {
    stepFx(dt);
    for (const p of parts) {
      if (p.life <= 0) continue;
      p.life -= dt; p.vz -= 9 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z = Math.max(0.02, p.z + p.vz * dt);
      if (p.life <= 0) { p.s.visible = false; continue; }
      pos(p.s, p.x, p.y, p.z); p.s.scale.setScalar(p.size * Math.min(1, p.life * 3)); p.s.material.opacity = Math.min(1, p.life * 3);
    }
  }
  const sfx = (f, d, v) => R.Audio.sfx(f, d, v);
  // img: a drawn caption (assets/hr/tACE, tPONTO, tGAME, tWIN) shown instead of the big text
  function say(big, small = '', dur = 1.4, img) { const m = $('#msg'), mi = $('#msgImg'); mi.hidden = !img; if (img) mi.src = 'assets/hr/' + img + '.png'; $('#msg .big').textContent = img ? '' : big; $('#msg .small').textContent = small; m.classList.remove('pop'); void m.offsetWidth; m.classList.add('on', 'pop'); S.msgT = dur; }
  const tip = t => { const e = $('#tip'); e.textContent = t; e.classList.toggle('long', t.length > 38); };
  function lab(t) { const a = S.pts[t], b = S.pts[1 - t]; if (a >= 3 && b >= 3) return a === b ? 'Iguais' : a > b ? 'Vant.' : ''; return ['0', '15', '30', '40'][Math.min(a, 3)]; }
  function renderScore() {
    if (S.training) { $('#n0').textContent = 'Acertos'; $('#g0').textContent = S.hits; $('#p0').textContent = ''; $('#n1').textContent = 'Bolas'; $('#g1').textContent = S.balls; $('#p1').textContent = ''; $('#s0').classList.remove('on'); $('#s1').classList.remove('on'); renderGauge(); return; }
    for (const t of [0, 1]) { $('#g' + t).textContent = S.games[t]; $('#p' + t).textContent = lab(t); $('#s' + t).classList.toggle('on', S.srv === t); }
    renderGauge();
  }
  const pw = id => !!(cfg && cfg.pw && cfg.pw.includes(id));
  function renderGauge() {
    for (const t of [0, 1]) { const g = $('#sp' + t); g.hidden = !!S.training; g.firstElementChild.style.width = Math.round(S.sp[t] * 100) + '%'; g.classList.toggle('full', S.sp[t] >= 1); }
  }
  function gauge(t, k) {
    if (t === 0) { if (pw('carga')) k *= 1.3; if (pw('virada') && S.games[0] < S.games[1]) k *= 2; }
    const was = S.sp[t] >= 1; S.sp[t] = Math.min(1, S.sp[t] + k); renderGauge();
    if (!was && S.sp[t] >= 1 && P.some(p => p.ctl && p.team === t)) { sfx(1480, 0.15, 0.05); if (S.st === 'play') tip((cfg.p2 ? (t ? 'J2: ' : 'J1: ') : '') + 'ESPECIAL pronto! Segure o golpe até carregar'); }
  }
  const halfW = () => (cfg.singles ? SW : CW);
  const active = () => P.filter(p => !p.off);
  const inputOf = p => (p.ctl === 2 ? R.input2 : R.input);
  const stats = p => (p.ctl === 2 ? cfg.me2 : cfg.me);

  // ---------- physics ----------
  function stepBall(b, dt, real) {
    const py = b.y; b.vz -= G * dt; if (b.ax && b.bn === 0) b.vx += b.ax * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt;
    let ev = 0;
    if (real && (py > 0) !== (b.y > 0) && b.z < NETH && Math.abs(b.x) < 6) { b.y = py > 0 ? 0.05 : -0.05; b.vy *= -0.12; b.vx *= 0.3; b.netted = true; ev = 2; sfx(110, 0.12); if (S) S.net = 0.5; }
    if (b.z < 0 && b.vz < 0) {
      const k = KIND[b.kind], s = SURF[cfg.surface], we = cfg.rain ? 0.9 : 1, wf = cfg.rain ? 1.06 : 1;
      b.z = 0; b.vz = -b.vz * Math.min(0.95, k.e * s.e * we);
      // the first bounce must always read as a bounce (slices on grass/sand, dive returns, rain) - never a dead roll
      if (b.bn === 0 && !b.netted) b.vz = Math.max(b.vz, b.kind === 'spG' ? 1.7 : 3); else if (b.vz < 0.6) b.vz = 0;
      b.vx *= Math.min(1, k.f * s.f * wf); b.vy *= Math.min(1, k.f * s.f * wf); b.bn++; b.ax = 0; ev = 1;
      if (real) { b.squash = 0.12; if (S) { S.bmk = { x: b.x, y: b.y, t: 0.4 }; mark(b.x, b.y); } fx(b.x, b.y, 0.15, cfg.rain ? FX.splash : FX.dust, 1.1, 0.35); if (s.dust && !cfg.rain) spawn(b.x, b.y, 0.05, s.dust, 6, 1.6, 0.2); if (cfg.rain) spawn(b.x, b.y, 0.05, '#cfe3ff', 5, 1.4, 0.12); if (b.kind === 'spG') spawn(b.x, b.y, 0.05, '#dff8ff', 10, 1.2, 0.2); }
    }
    return ev;
  }
  function sim(b) { const c = { ...b }, out = []; for (let i = 1; i < 240; i++) { stepBall(c, 1 / 60, false); out.push({ x: c.x, y: c.y, z: c.z, t: i / 60, bn: c.bn }); if (c.bn >= 2) break; } return out; }
  function plan() {
    const b = ball, r = 1 - b.last, sm = sim(b);
    b.land = null; for (const s of sm) if (s.bn === 1) { b.land = { x: s.x, y: s.y }; break; }
    const ok = s => Math.sign(s.y) === side(r) && s.bn < 2 && (!b.serving || s.bn >= 1) && s.z < 2.1;
    const est = p => { let last = null; for (const s of sm) { if (!ok(s)) continue; if (Math.hypot(s.x - p.x, s.y - p.y) / p.spd <= s.t) return { s, t: s.t }; last = s; } return last ? { s: last, t: 99 } : null; };
    P.forEach(p => { p.chase = false; p.diveTry = false; p.assist = null; });
    let pick = null, bt = 1e9;
    for (const p of active()) if (p.team === r && !p.ctl) { const e = est(p); if (e && e.t < bt) { bt = e.t; pick = { p, s: e.s }; } }
    const hu = active().find(p => p.team === r && p.ctl);
    if (hu) {
      const e = est(hu); if (e && e.t <= bt + 0.15) pick = null;
      // assisted positioning: when the ball will pass close to a human player, they drift to it on their own (only while no direction is held)
      // aim for the trajectory point that leaves the smallest gap to cover (reach included), within ~4 m
      let best = null, gap = 1e9; const im = hu.team === 0 && pw('ima') ? 1.2 : 1, rc = (1.55 + 0.04 * stats(hu).c) * im;
      for (const s of sm) { if (!ok(s)) continue; const g = Math.hypot(s.x - hu.x, s.y - hu.y) - hu.spd * 0.9 * s.t - rc; if (g < gap) { gap = g; best = s; } if (g <= 0) break; }
      const goingOut = b.land && (Math.abs(b.land.x) > halfW() || Math.abs(b.land.y) > CL);
      if (best && !goingOut && Math.hypot(best.x - hu.x, best.y - hu.y) < 4.2 * im) hu.assist = { x: best.x, y: best.y + side(r) * 0.3 };
    }
    if (pick) { pick.p.chase = true; pick.p.gx = pick.s.x; pick.p.gy = pick.s.y + side(r) * 0.25; pick.p.diveTry = bt >= 99 && Math.random() < 0.65; }
  }
  function shoot(team, tx, ty, kind, power = 0, mult = 1, serve = false) {
    const b = ball, d = Math.hypot(tx - b.x, ty - b.y), minN = kind === 'sl' || kind === 'spG' ? 1 : 1.15;
    const ax = kind === 'spC' ? (tx > b.x ? -1 : 1) * 9 : 0;
    let T = Math.max(kind === 'lob' ? 1.6 : 0.42, d / (KIND[kind].v * mult * (1 + 0.3 * power)));
    for (let k = 0; k < 16; k++) {
      const vx = (tx - b.x) / T - 0.5 * ax * T, vy = (ty - b.y) / T, vz = (-b.z + 0.5 * G * T * T) / T, tn = -b.y / vy;
      let ok = true;
      if (tn > 0 && tn < T) ok = b.z + vz * tn - 0.5 * G * tn * tn > minN;
      if (ok || k === 15) { b.vx = vx; b.vy = vy; b.vz = vz; break; }
      T += 0.06;
    }
    Object.assign(b, { last: team, bn: 0, netted: false, kind, pow: power, serving: serve, ax });
    S.idle = 0; S.rally++;
    if (!S.training && !serve) gauge(team, isSp(kind) ? 0 : 0.11 + power * 0.06);
    R.Audio.hit(kind === 'sm' ? 1 : kind === 'sl' ? 0.25 : kind === 'lob' ? 0.2 : 0.5 + power * 0.4);
    spawn(b.x, b.y, b.z, KIND[kind].c, 5 + Math.round(power * 10), 2.4);
    { const vz = b.z + Math.min(b.z, 0.5) * 0.8 + 0.2;
      if (isSp(kind)) { fx(b.x, b.y, vz, FX.perfect, 3, 0.45); fx(b.x, b.y, vz, FX.elec, 2.6, 0.6); bigBurst(b.x, b.y, vz, kind === 'spT' ? 'burstW' : kind === 'spC' ? 'burstP' : 'burstO', 4); }
      else if (kind === 'sm') fx(b.x, b.y, vz, FX.smash, 2.6, 0.4);
      else if (serve) fx(b.x, b.y, vz, FX.serve, 1.5 + power, 0.3);
      else if (power > 0.6) fx(b.x, b.y, vz, FX.heavy, 1.6 + power, 0.32);
      else fx(b.x, b.y, vz, FX.clean, 1.2, 0.26);
      if (kind === 'sl') fx(b.x, b.y, vz, FX.slice, 1.4, 0.35); else if (kind === 'lob') fx(b.x, b.y, vz, FX.whoosh, 1.4, 0.3); else if (kind === 'top' && power > 0.3) fx(b.x, b.y, vz, FX.top, 1.4, 0.35); }
    if (kind === 'sm' || power > 0.7) S.shake = 0.3;
    if (kind === 'sm' || power > 0.7 || isSp(kind)) S.hold = isSp(kind) ? 0.13 : 0.06;
    if (P.some(q => q.ctl && q.team === team)) R.buzz(isSp(kind) ? 45 : power > 0.7 || kind === 'sm' ? 22 : 10);
    if (isSp(kind)) { S.zoom = 1; S.shake = 0.55; spawn(b.x, b.y, b.z, KIND[kind].c, 26, 4.5, 0.22); sfx(1760, 0.18, 0.07); sfx(220, 0.3, 0.08); }
    plan();
  }
  function special(p) {
    const sp = cfg.spec[p.team];
    S.sp[p.team] = 0; renderGauge();
    say(sp.n + '!', '', 0.9); S.flash = 0.25;
    return sp.k;
  }
  function canHit(p) {
    const b = ball;
    if (p.off || S.st !== 'play' || b.last === p.team || b.bn >= 2 || (b.serving && b.bn < 1)) return false;
    if (Math.sign(b.y) !== side(p.team)) return false;
    if (p.down > 0) return false; // on the ground after a dive
    const reach = (p.ctl ? (1.55 + 0.04 * stats(p).c) * (p.team === 0 && pw('ima') ? 1.2 : 1) : 1.25) + (p.dive ? 0.75 : 0);
    return Math.hypot(b.x - p.x, b.y - p.y) < reach && b.z < (p.dive ? 1.8 : p.ctl ? 2.9 : 2.4);
  }
  // ball marks stay on the court for a while, clearer on clay and sand
  let marks = [], markI = 0;
  function mark(x, y) {
    if (!marks.length) for (let i = 0; i < 14; i++) { const m = new T3.Mesh(new T3.CircleGeometry(0.17, 10), new T3.MeshBasicMaterial({ color: '#1a1410', transparent: true, opacity: 0, depthWrite: false })); m.rotation.x = -Math.PI / 2; scene.add(m); marks.push(m); }
    const m = marks[markI++ % 14]; pos(m, x, y, 0.016); m.scale.set(1, 1.5, 1); m.material.opacity = SURF[cfg.surface].dust ? 0.42 : 0.2;
  }
  function humanShot(p, key, power, assist = false) {
    const b = ball, o = -side(p.team), v = inputOf(p).vec(), me = stats(p), fwd = v.y * o;
    let kind = key === 'a' ? 'top' : key === 'b' ? 'sl' : 'lob';
    if (b.z > 1.75 && kind !== 'lob') kind = 'sm';
    let mult = (0.88 + 0.035 * me.f) * (assist ? 0.86 : 1);
    if (assist) power = 0;
    if (isSp(b.kind)) { mult *= 0.8; power = 0; p.y += side(p.team) * 0.5; S.shake = 0.3; }
    else if (!assist && S.sp[p.team] >= 1 && power >= 0.85 && kind !== 'lob') kind = special(p);
    const sc = Math.max(0.12, 0.75 - 0.06 * me.c), wx = cfg.singles ? 3.3 : 3.9;
    const tx = v.x < -0.3 ? -wx : v.x > 0.3 ? wx : clamp(-b.x * 0.5 + rnd(-1.2, 1.2), -3, 3);
    const ty = kind === 'lob' ? o * rnd(9.8, 10.8) : fwd > 0.3 ? o * rnd(9.6, 10.4) : fwd < -0.3 ? o * (kind === 'sl' ? rnd(2.6, 3.6) : rnd(4.6, 5.8)) : o * rnd(7.8, 9.4);
    shoot(p.team, tx + rnd(-sc, sc), ty + rnd(-sc, sc) * 0.7, kind, isSp(kind) ? 1 : power, mult);
    p.sw = 0.25;
  }
  // Dive: a lunge toward the ball that reaches farther than running. The return is a soft, less accurate
  // slice or lob, and then the player stays on the ground for a moment.
  function startDive(p) {
    const v = p.ctl ? inputOf(p).vec() : { x: 0, y: 0 };
    let dx = v.x, dy = v.y;
    if (Math.hypot(dx, dy) < 0.2) {
      // no direction held: dive toward where the ball can be met on this side
      const pts = ball.last !== p.team ? sim(ball).filter(q => Math.sign(q.y) === side(p.team) && q.z < 1.8) : [];
      const q = pts.sort((a, c) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(c.x - p.x, c.y - p.y))[0] || ball;
      dx = q.x - p.x; dy = q.y - p.y;
    }
    const d = Math.hypot(dx, dy) || 1;
    p.dive = { t: p.team === 0 && pw('mergulho') ? 0.38 : 0.3, dx: dx / d, dy: dy / d }; p.prep = null;
    sfx(520, 0.08, 0.05); setTimeout(() => sfx(380, 0.1, 0.05), 60);
    if (p.ctl) R.buzz(18);
  }
  function diveShot(p) {
    const o = -side(p.team), v = p.ctl ? inputOf(p).vec() : { x: 0, y: 0 }, kind = ball.z < 0.5 || Math.random() < 0.4 ? 'lob' : 'sl';
    const tx = clamp((v.x < -0.3 ? -2.6 : v.x > 0.3 ? 2.6 : -ball.x * 0.4) + rnd(-1.4, 1.4), -3.6, 3.6);
    const ty = o * (kind === 'lob' ? rnd(8.4, 10.4) : rnd(6, 9.4));
    shoot(p.team, tx, ty, kind, 0, 0.8);
    p.sw = 0.25; S.cheer = Math.max(S.cheer, 0.6);
    say('Mergulho!', '', 0.7);
  }
  function aiShot(p) {
    const b = ball, o = -side(p.team), ai = p.team === 0 ? cfg.partner : cfg.ai, opp = active().filter(q => q.team !== p.team), front = Math.abs(p.y) < 5.5;
    let tx = 0, bs = -1;
    const wx = cfg.singles ? 3.5 : 4.2;
    for (let k = 0; k < 4; k++) { const x = rnd(-wx, wx), sc = Math.min(...opp.map(q => Math.abs(q.x - x))); if (sc > bs) { bs = sc; tx = x; } }
    const r = Math.random();
    let kind = b.z > 1.9 ? 'sm' : r < 0.55 ? 'top' : r < 0.85 || front ? 'sl' : 'lob';
    const vsSp = isSp(b.kind);
    if (!vsSp && S.sp[p.team] >= 1 && p.back && Math.random() < 0.55) kind = special(p);
    let ty = kind === 'lob' ? o * rnd(9.5, 10.8) : front ? o * rnd(5, 9.5) : o * rnd(7.5, 10.6);
    if (kind === 'sl' && Math.random() < 0.2) ty = o * rnd(2.6, 3.8);
    if (Math.random() < (vsSp ? Math.max(0.4, ai.err * 3) : ai.err)) { if (Math.random() < 0.5) tx = Math.sign(tx || 1) * (halfW() + rnd(0.4, 1.3)); else ty = o * rnd(12.3, 13.4); }
    if (isSp(kind)) ty = o * rnd(8.5, 10.4);
    shoot(p.team, tx, ty, kind, isSp(kind) ? 1 : Math.random() < 0.2 ? rnd(0.3, 1) : 0, ai.pow * (vsSp ? 0.85 : 1));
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
    P.forEach(p => { p.chase = false; p.sw = 0; p.prep = null; p.dive = null; p.down = 0; });
    hist.length = 0;
    tip(sp.ctl ? (cfg.p2 ? `${sp.ctl === 1 ? 'J1' : 'J2'}: ` : '') + (S.faults ? '2º saque: aperte para lançar' : 'Aperte A ou B para lançar a bola') : '');
    renderScore();
  }
  function startToss(kind) { S.toss = true; S.tossKind = kind; ball.z = 1.3; ball.vz = 5.6; if (S.srvP.ctl) tip('Aperte de novo no alto!'); }
  function serve(kind, q) {
    const s = S.srvP, ss = side(s.team);
    Object.assign(ball, { x: s.x + 0.3 * ss, y: s.y });
    S.toss = false;
    let tx, ty = -ss * rnd(4.4, 5.9), mult;
    if (s.ctl) {
      const v = inputOf(s).vec(), me = stats(s);
      // serving from out wide opens the angle; from the centre it goes down the middle
      tx = S.box * clamp(2.1 + v.x * S.box * 1.5 + (Math.abs(s.x) - 1.5) * 0.45, 0.5, 3.7);
      const sc = (1 - q) * Math.max(0.3, 1.4 - 0.09 * me.s);
      tx += rnd(-sc, sc); ty -= ss * rnd(0, sc);
      mult = (17 + 0.8 * me.s) / 21 * (0.85 + 0.3 * q);
      if (q > 0.85) say('Saque perfeito!', '', 0.7);
    } else {
      const ai = s.team === 0 ? cfg.partner : cfg.ai;
      tx = S.box * rnd(0.8, 3.6);
      if (Math.random() < (S.faults ? 0.03 : 0.12) * (ai.err / 0.1)) ty = -ss * rnd(6.8, 7.6);
      mult = ai.pow * (0.85 + 0.3 * q);
    }
    s.sw = 0.3; S.st = 'play'; tip('');
    shoot(s.team, tx, ty, kind, 0, mult, true);
  }
  function endPoint(w, why) {
    S.st = 'dead'; S.t = 1.6; S.faults = 0; S.cheer = 1.3; R.Audio.crowd(w === 0 || cfg.p2 ? 0.5 + Math.min(0.5, S.rally / 14) : 0.3);
    const l = 1 - w; S.pts[w]++; gauge(w, 0.08); gauge(l, 0.04); S.cel = { t: w, k: 1.1 };
    fx(ball.x, ball.y, 0.6, FX.point, 1.8, 0.5);
    let small = 'Ponto de ' + cfg.names[w], img = why === 'Ponto!' || why === 'Que rally!' ? 'tPONTO' : null;
    if (img && w === S.srv && S.rally <= 1) img = 'tACE';
    if (S.pts[w] >= 4 && S.pts[w] - S.pts[l] >= 2) {
      S.games[w]++; S.pts = [0, 0]; S.srv = 1 - S.srv;
      small = 'Game de ' + cfg.names[w] + '!'; img = 'tGAME';
      if (S.games[w] >= cfg.games) {
        S.st = 'over'; S.win = w; S.t = 1; S.cel = { t: w, k: 1e9 }; renderScore();
        $('#gsm').hidden = !(w === 0 || cfg.p2);
        active().filter(q => q.team === w).forEach(q => { fx(q.x, q.y, 1.6, FX.victory, 3, 0.7); moment(q.x, q.y, q.ctl ? 3.4 : 2.75, 1, 1.1, 1e9); });
        say(cfg.p2 ? (w === 0 ? 'Vitória do J1!' : 'Vitória do J2!') : w === 0 ? 'Vitória!' : 'Derrota', `${S.games[0]} a ${S.games[1]} · maior rally: ${Math.max(S.best, S.rally)} golpes`, 1e9, w === 0 || cfg.p2 ? 'tWIN' : null);
        tip('A para continuar');
        if (w === 0 || cfg.p2) R.Audio.play('win');
        return;
      }
    }
    S.best = Math.max(S.best, S.rally);
    sfx(w === 0 ? 990 : 220, 0.18, 0.06); say(why, small, 1.4, img); renderScore();
  }
  function fault() {
    S.faults++;
    if (S.faults >= 2) { endPoint(1 - S.srv, 'Dupla falta'); return; }
    S.st = 'dead'; S.t = 1.1; say('Falta!', 'Segundo saque');
  }

  // ---------- training (ball machine + targets) ----------
  function placeTarget(tg) { tg.x = rnd(-4.2, 4.2); tg.y = rnd(-10.6, -2.6); pos(tg.m, tg.x, tg.y, 0.03); }
  function feed() {
    const h = P[0];
    Object.assign(ball, { x: rnd(-1.5, 1.5), y: -12.4, z: 1.1, bn: 0, serving: false, land: null });
    S.st = 'play'; S.judged = false;
    shoot(1, clamp(h.x + rnd(-2.6, 2.6), -4.5, 4.5), rnd(6.5, 10.5), Math.random() < 0.7 ? 'top' : 'sl', 0, 0.8 + S.level * 0.05);
    sfx(400, 0.08);
  }
  function trainingNext(hit) {
    S.st = 'dead'; S.t = 0.7; S.balls--;
    if (hit) { S.hits++; S.cheer = 0.6; }
    renderScore();
    if (S.balls <= 0) {
      S.st = 'over'; S.t = 1; say('Fim do treino', `${S.hits} alvo${S.hits === 1 ? '' : 's'} em 15 bolas`, 1e9); tip('A para continuar');
      if (S.hits >= 8) R.Audio.play('win');
    }
  }
  function trainingStep(dt) {
    const b = ball;
    if (S.st === 'dead') { S.t -= dt; stepBall(b, dt, false); if (S.t <= 0) feed(); return; }
    const ev = stepBall(b, dt, true);
    if (ev === 1 && b.last === 0 && b.bn === 1 && !S.judged) {
      S.judged = true;
      const tg = targets.find(t => Math.hypot(t.x - b.x, t.y - b.y) < 1.05);
      if (tg && b.y < 0) { say('Na mosca!', '', 0.6); sfx(1200, 0.12, 0.07); spawn(tg.x, tg.y, 0.2, '#ffd23f', 16, 3); placeTarget(tg); return trainingNext(true); }
      return trainingNext(false);
    }
    if ((ev === 1 && b.last === 1 && b.bn >= 2) || (ev === 2) || (S.idle += dt) > 6) return trainingNext(false);
    const h = P[0];
    if (canHit(h)) {
      if (h.prep) { humanShot(h, h.prep, clamp((h.pt - 0.35) / 0.6, 0, 1)); h.prep = null; }
      else humanShot(h, 'a', 0, !cfg.auto);
    }
  }

  function moveAll(dt) {
    const b = ball;
    for (const p of active()) {
      if (p.down > 0) { if ((p.down -= dt) <= 0) p.dive = null; p.mv = false; continue; }
      if (p.dive) {
        const k = p.spd * 2.7 * dt;
        p.x = clamp(p.x + p.dive.dx * k, -7, 7); p.y = p.team === 0 ? clamp(p.y + p.dive.dy * k, 0.7, 13.4) : clamp(p.y + p.dive.dy * k, -13.4, -0.7);
        if ((p.dive.t -= dt) <= 0) {
          p.down = 0.6; p.dive.land = true; fx(p.x, p.y, 0.2, FX.slide, 1.8, 0.4);
          const s = SURF[cfg.surface]; spawn(p.x, p.y, 0.05, cfg.rain ? '#cfe3ff' : s.dust || s.out, 9, 2.2, 0.16);
          sfx(150, 0.12, 0.08); if (p.ctl) R.buzz(28);
        }
        p.mv = false; continue;
      }
      let tx, ty, sp = p.spd * dt;
      if (p.ctl) {
        const v = inputOf(p).vec(), slow = p.prep && p.pt > 0.35 && p.rel < 0 ? 0.55 : 1;
        if (Math.abs(v.x) + Math.abs(v.y) < 0.1 && p.assist && S.st === 'play' && b.last !== p.team) { tx = p.assist.x; ty = p.assist.y; sp *= 0.9 * slow; }
        else { tx = p.x + v.x * sp * slow; ty = p.y + v.y * sp * slow; }
      }
      else if (p.chase && S.st === 'play') {
        tx = p.gx; ty = p.gy;
        // a rival that can't get there in time sometimes dives for it
        if (p.diveTry && b.last !== p.team) { const d = Math.hypot(b.x - p.x, b.y - p.y); if (d < 2.4 && b.z < 1.8 && Math.sign(b.y) === side(p.team)) { p.diveTry = false; startDive(p); continue; } }
      }
      else { const s = side(p.team); sp *= 0.7; if (p.back) { tx = cfg.singles ? clamp(b.x * 0.6, -2.4, 2.4) : clamp(b.x * 0.5, -3, 3); ty = s * (cfg.singles ? 10.8 : 10.4); } else { tx = clamp(b.x * 0.55 + (p.team ? -0.6 : 0.6), -3.4, 3.4); ty = s * 3.6; } }
      const dx = tx - p.x, dy = ty - p.y, d = Math.hypot(dx, dy);
      if (d > 0.04) { const k = Math.min(1, sp / d); p.x += dx * k; p.y += dy * k; p.walk += Math.min(d, sp); p.mv = true; if ((p.dust = (p.dust || 0) - dt) <= 0 && d > 0.3) { p.dust = 0.16; const s = SURF[cfg.surface]; spawn(p.x, p.y + side(p.team) * 0.1, 0.05, cfg.rain ? '#cfe3ff' : s.dust || s.out, 1, 0.8, 0.13); } } else p.mv = false;
      p.x = clamp(p.x, -7, 7); p.y = p.team === 0 ? clamp(p.y, 0.7, 13.4) : clamp(p.y, -13.4, -0.7);
    }
  }

  function update(dt) {
    if (!S || paused) return;
    const b = ball;
    S.intro = Math.max(0, (S.intro || 0) - dt); S.net = Math.max(0, (S.net || 0) - dt); S.zoom = Math.max(0, (S.zoom || 0) - dt * 1.6);
    if (S.cel) { S.cel.k -= dt; if (S.cel.k <= 0) S.cel = null; }
    if (S.hold > 0) { S.hold -= dt; return; }
    S.clock += dt;
    P.forEach(p => {
      p.sw = Math.max(0, p.sw - dt);
      if (p.prep) { p.pt += dt; if (p.rel >= 0) { p.rel += dt; if (p.rel > 0.65) p.prep = null; } }
    });
    if (S.msgT > 0 && S.msgT < 1e8) { S.msgT -= dt; if (S.msgT <= 0) $('#msg').classList.remove('on'); }
    S.cheer = Math.max(0, S.cheer - dt); S.shake = Math.max(0, S.shake - dt * 1.5);
    b.squash = Math.max(0, (b.squash || 0) - dt);
    S.flash = Math.max(0, (S.flash || 0) - dt);
    rain.update(dt, 0, 2, cfg.rain ? 1 : 0);
    stepParts(dt);
    if (S.st === 'over') { S.t -= dt; return; }
    if (S.training) { if (S.st !== 'intro') { moveAll(dt); trainingStep(dt); } else if ((S.t -= dt) <= 0) feed(); return; }
    if (S.st === 'wait') {
      const sp = S.srvP, ss = side(S.srv);
      if (!S.toss) {
        // the human server can walk sideways along the baseline before tossing (centre mark to sideline)
        if (sp.ctl) {
          const v = inputOf(sp).vec(), sd = Math.sign(sp.gx) || 1, wx = cfg.singles ? 3.2 : 3.9;
          const nx = clamp(sp.x + v.x * sp.spd * 0.75 * dt, sd > 0 ? 0.3 : -wx, sd > 0 ? wx : -0.3);
          sp.mv = Math.abs(nx - sp.x) > 1e-4; if (sp.mv) { sp.walk += Math.abs(nx - sp.x); } sp.x = nx;
        }
        Object.assign(b, { x: sp.x + 0.3 * ss, y: sp.y, z: 0.95 + 0.1 * Math.sin(S.clock * 5.5) });
        S.t -= dt;
        if (!sp.ctl && S.t <= 0) startToss('srv');
        return;
      }
      b.vz -= G * dt; b.z += b.vz * dt;
      if (!sp.ctl && b.vz <= 0.2) serve(Math.random() < 0.65 ? 'srv' : 'sl', rnd(0.45, 1));
      else if (b.z < 1.05 && b.vz < 0) serve(S.tossKind, 0);
      return;
    }
    moveAll(dt);
    if (S.st === 'dead') { S.t -= dt; stepBall(b, dt, false); if (S.t <= 0) setupServe(); return; }
    const ev = stepBall(b, dt, true);
    if (ev === 1) {
      const onOpp = Math.sign(b.y) === -side(b.last);
      if (b.bn === 1) {
        if (b.serving) { if (!(onOpp && Math.abs(b.y) <= SB && Math.abs(b.x) <= SW && Math.sign(b.x) === S.box)) return fault(); }
        else if (!onOpp) return endPoint(1 - b.last, 'Rede!');
        else if (Math.abs(b.x) > halfW() || Math.abs(b.y) > CL) return endPoint(1 - b.last, 'Fora!');
        R.Audio.bounce();
      } else if (b.bn === 2) return endPoint(b.last, S.rally > 6 ? 'Que rally!' : 'Ponto!');
    }
    if ((S.idle += dt) > 9) return endPoint(1 - b.last, 'Ponto!');
    for (const p of active()) {
      if (!canHit(p)) continue;
      if (p.dive && !p.dive.land) { diveShot(p); break; }
      if (p.ctl) {
        if (p.prep) { humanShot(p, p.prep, clamp((p.pt - 0.35) / 0.6, 0, 1)); p.prep = null; }
        // no button pressed in time: still return it (a softer, safer ball); 'Golpe automático' makes it a full shot
        else if (b.bn === 0 && b.land && (Math.abs(b.land.x) > halfW() || Math.abs(b.land.y) > CL)) continue; // let a ball that's going out fly by
        else humanShot(p, 'a', 0, !(cfg.auto && p.ctl === 1));
      } else aiShot(p);
      break;
    }
  }

  function draw(renderer) {
    if (!S) { renderer.render(scene, cam); return; }
    const b = ball, now = performance.now();
    for (const p of P) {
      p.spr.visible = p.sh.visible = !p.off;
      if (p.off) continue;
      const set = p.team === 1 ? p.tex.match.front : p.tex.match.back;
      const step = [1, 0, 2, 0][Math.floor(p.walk * 2.6) % 4];
      // smoothed screen velocity picks the sideways run
      p.vx = R.lerp(p.vx || 0, p.x - (p.lx ?? p.x), 0.3); p.vy = R.lerp(p.vy || 0, p.y - (p.ly ?? p.y), 0.3); p.lx = p.x; p.ly = p.y;
      let f = p.dive ? 9 : S.cel && S.cel.t === p.team ? 8 : S.toss && S.srvP === p ? 7 : p.sw > 0.12 ? 3 : p.sw > 0 ? 10 : p.prep ? 6 : p.mv ? step : S.st === 'play' && !S.training ? 6 : 0;
      if (p.tex.sheet) {
        // sheet characters: forehand or backhand by the ball's side when the swing starts, overhead for serves and high balls, slump on a lost match
        if (p.sw > 0) { if (!p.hand) p.hand = S.srvP === p && !S.rally ? 14 : b.z > 2.3 ? 12 : b.x < p.x - 0.2 ? 11 : 3; if (f === 3 || f === 10) f = p.hand === 3 ? f : p.hand; }
        else p.hand = 0;
        if (S.st === 'over' && S.win >= 0 && S.win !== p.team) f = 13;
      }
      p.spr.material.map = p.tex.sheet && p.mv && (f === step) && Math.abs(p.vx) > Math.abs(p.vy) * 1.2 ? p.tex.match[p.vx < 0 ? 'left' : 'right'][Math.floor(p.walk * 2.8) % 4] : set[f];
      // hop when the team wins a point, swing punch, running bob, idle breathing
      let lift = p.mv && f === 0 ? 0.07 : 0, sx = 2.5, sy = 2.5;
      if (S.cel && S.cel.t === p.team) lift = Math.abs(Math.sin((now / 1000) * 9 + (p.back ? 0 : 1.2))) * 0.45;
      if (p.sw > 0.12) { const k = 1 + (p.sw - 0.12) * 0.9; sx *= k; sy *= k; }
      else if (!p.mv) { const br = Math.sin(now / 380 + p.x) * 0.025; sx *= 1 - br * 0.5; sy *= 1 + br; }
      if (p.tex.k) { sx *= p.tex.k; sy *= p.tex.k; if (p.dive && (p.dive.dx || 0) < 0) sx = -sx; }
      p.spr.scale.set(sx, sy, 1);
      // dive: the sprite tilts toward the dive direction (screen x), then lies on the ground
      const dv = p.dive, lean = dv ? -Math.sign(dv.dx || 1) * Math.min(1, Math.abs(dv.dx) * 1.5 + 0.35) : 0;
      p.spr.material.rotation = !dv || p.tex.sheet ? 0 : p.down > 0 ? lean * 1.45 : lean * 1.05;
      if (dv && !(p.down > 0)) lift = 0.35;
      const charging = p.ctl && p.prep && p.pt > 0.35 && p.rel < 0;
      if (charging && Math.floor(now / 70) % 2) p.spr.material.color.set(S.sp[p.team] >= 1 ? '#ff9a5a' : '#fff27a'); else p.spr.material.color.copy(tint);
      if (charging && Math.random() < 0.3) spawn(p.x + rnd(-0.4, 0.4), p.y, rnd(0.4, 1.8), '#fff27a', 1, 0.6, 0.1);
      pos(p.spr, p.x, p.y, lift); pos(p.sh, p.x, p.y, 0.02); p.sh.scale.setScalar(1 - Math.min(0.5, lift));
    }
    // aim preview while charging: where the shot would land with the current direction
    const me = P.find(p => p.ctl === 1);
    const aim = me && !me.off && me.prep && me.rel < 0 && me.pt > 0.15 && S.st === 'play' && b.last !== me.team;
    aimMk.visible = !!aim;
    if (aim) {
      const o = -side(me.team), v = inputOf(me).vec(), fwd = v.y * o, wx = cfg.singles ? 3.3 : 3.9;
      const tx = v.x < -0.3 ? -wx : v.x > 0.3 ? wx : clamp(-b.x * 0.5, -3, 3);
      const ty = me.prep === 'lob' ? o * 10.3 : fwd > 0.3 ? o * 10 : fwd < -0.3 ? o * (me.prep === 'b' ? 3.1 : 5.2) : o * 8.6;
      const ch = clamp((me.pt - 0.35) / 0.6, 0, 1);
      pos(aimMk, tx, ty, 0.04); aimMk.scale.setScalar(1.25 - ch * 0.35);
      aimMk.material.color.set(ch >= 1 && S.sp[me.team] >= 1 ? '#ff4a1a' : ch >= 1 ? '#ffd23f' : '#ffffff');
    }
    marks.forEach(m => { m.material.opacity *= 0.9985; });
    netG.position.z = S.net > 0 ? Math.sin(now / 25) * S.net * 0.12 : 0;
    // confetti for the winners
    if (S.st === 'over' && (S.win === 0 || cfg.p2)) {
      if (Math.random() < 0.06) fx(rnd(-6, 6), rnd(-4, 12), rnd(1, 4), FX.sparkle, 1.8, 0.9);
      if (Math.random() < 0.05) moment(rnd(-6, 6), rnd(-6, 12), rnd(2, 5), Math.random() < 0.5 ? 7 : 0, 1, 1.2, 1.5);
    }
    if (S.st === 'over' && (S.win === 0 || cfg.p2) && Math.random() < 0.7) spawn(rnd(-8, 8), rnd(-6, 14), 7, ['#ff5d4f', '#ffd23f', '#36c46e', '#3aa0ff', '#ff9de2'][Math.floor(Math.random() * 5)], 1, 1.2, 0.2);
    const up = new T3.Vector3(0, 1, 0).applyQuaternion(cam.quaternion);
    arrows.forEach((a, i) => { const p = P.find(q => q.ctl === i + 1); a.visible = !!p; if (p) { const k = 2.75 + 0.08 * Math.sin(now / 200); a.position.set(p.x + up.x * k, up.y * k, p.y + up.z * k); } });
    const sq = b.squash > 0 ? 1 + b.squash * 3 : 1, big = isSp(b.kind) && b.bn === 0 && S.st === 'play' ? 1.45 : 1;
    // drawn height is exaggerated near the ground (x1.8 in the first half metre) so a bounce reads clearly on a small screen; physics is untouched
    const vzOf = z => z + Math.min(z, 0.5) * 0.8, bz = vzOf(b.z);
    pos(ballM, b.x, b.y, bz + 0.2); ballM.scale.set(sq * big, big / sq, sq * big); { const hs = Math.max(0.45, 1 - b.z * 0.14); ballSh.scale.set(hs * 1.15, hs * 1.15, hs * 1.15); ballSh.material.opacity = 0.6 * hs; }
    if (S.bmk && (S.bmk.t -= 1 / 60) > 0) { const k = 1 - S.bmk.t / 0.4; bounceMk.visible = true; pos(bounceMk, S.bmk.x, S.bmk.y, 0.035); bounceMk.scale.setScalar(1 + k * 2.2); bounceMk.material.opacity = 0.9 * (1 - k); } else bounceMk.visible = false;
    ballM.material.emissive.setHex(big > 1 ? KIND[b.kind].c : 0x3a4a00);
    if (ballSpr) {
      // pack ball: yellow normal, blue slice, red power/smash, purple special; spins faster when it flies fast (the pack's speed-line frames point one way only, so the 3D trail is kept instead)
      const row = isSp(b.kind) ? 3 : b.kind === 'sm' || b.pow > 0.7 ? 2 : b.kind === 'sl' ? 1 : 0;
      const fast = S.st === 'play' && b.bn === 0 && Math.hypot(b.vx, b.vy) > 13;
      setCell(ballSpr.material.map, 'ball', Math.floor(now / (fast ? 45 : 90)) % 4, row);
      pos(ballSpr, b.x, b.y, bz + 0.2); ballSpr.scale.set(0.62 * sq * big, 0.62 * big / sq, 1);
    }
    if (big > 1 && Math.random() < 0.6) spawn(b.x, b.y, b.z + 0.2, KIND[b.kind].c, 1, 0.5, 0.16); pos(ballSh, b.x, b.y, 0.025);
    const live = S.st === 'play' || S.st === 'dead';
    hist.unshift([b.x, b.y, bz + 0.2]); hist.length = Math.min(hist.length, 14);
    const fast = live && b.bn === 0 && b.kind !== 'lob';
    $('#flash').style.opacity = S.flash > 0 ? S.flash * 2.4 : 0;
    trail.forEach((m, i) => { const q = hist[i * 2 + 2]; m.visible = !!(fast && q); if (m.visible) { pos(m, q[0], q[1], q[2]); m.material.color.setHex(KIND[b.kind].c); } });
    const humanTeam = b.last === 1 ? 0 : 1;
    const showLand = S.st === 'play' && b.land && b.bn === 0 && P.some(p => p.ctl && p.team === humanTeam);
    landMk.visible = !!showLand; if (showLand) pos(landMk, b.land.x, b.land.y, 0.03);
    const sm = showLand && b.kind === 'lob'; smashMk.visible = !!sm;
    if (sm) { pos(smashMk, b.land.x, b.land.y, 0.035); smashMk.scale.setScalar(1 + 0.12 * Math.sin(now / 90)); }
    targets.forEach((t, i) => { t.m.visible = !!S.training; if (S.training) t.m.scale.setScalar(1 + 0.08 * Math.sin(now / 150 + i)); });
    crowd.forEach(c => { c.m.position.y = c.base + (S.cheer > 0 ? Math.abs(Math.sin(now / 90 + c.k)) * 0.18 : Math.sin(now / 420 + c.k) * 0.025); });
    if (seaT) seaT.offset.x = now / 40000;
    const shake = S.shake > 0 ? S.shake * 0.5 : 0;
    const cx = R.lerp(S.camX || 0, b.x * 0.18, 0.06); S.camX = cx;
    const it = S.intro > 0 ? S.intro / 1.6 : 0, e = it * it * (3 - 2 * it), zm = 1 - 0.07 * Math.sin(Math.min(1, S.zoom) * Math.PI);
    view(cx, shake, e, zm);
    renderer.render(scene, cam);
  }

  return {
    SURF, _dbg: () => ({ arrows, P, S, ball, cfg, sim: () => sim(ball) }), // read-only view for automated play tests
    start(c, cb) {
      if (!built) build();
      fxs.forEach(f => { f.life = 0; f.sp.visible = false; });
      $('#gsm').hidden = true;
      cfg = { partner: { spd: 1, err: 0.05, pow: 1 }, me2: { f: 5, v: 5, c: 5, s: 5 }, spec: [{ n: 'Raio Solar', k: 'spF' }, { n: 'Trovão', k: 'spT' }], hour: 12, rain: false, ...c };
      done = cb;
      const training = c.mode === 'training';
      const looks = [c.meLook, c.partnerLook, c.opp[0], c.opp[1]];
      P.forEach((p, i) => { p.tex = R.charCache(looks[i]); p.spr.material.map = p.tex.match.back[0]; p.off = (training && i > 0) || (c.singles && !p.back); p.ctl = 0; });
      P[0].ctl = 1; if (c.p2) P[2].ctl = 2; if (c.coop) P[1].ctl = 2;
      P[0].spd = (4.4 + 0.15 * cfg.me.v) * (pw('mola') ? 1.08 : 1); P[1].spd = c.coop ? 4.4 + 0.15 * cfg.me2.v : 4.7 * cfg.partner.spd;
      P[2].spd = c.p2 ? 4.4 + 0.15 * cfg.me2.v : 4.6 * c.ai.spd; P[3].spd = 4.7 * c.ai.spd;
      const s = SURF[c.surface], v = VENUE[c.venue] || VENUE.park;
      courtM.map = surfTex(c.surface); courtM.needsUpdate = true;
      outM.color.set(v.out || s.out); lineM.color.set(s.line);
      Object.entries(venues).forEach(([k, g]) => { g.visible = k === (c.venue || 'park'); });
      groundM.color.set(v.ground); scene.background = new T3.Color(v.sky); scene.fog.color.set(v.sky);
      [groundM, outM, lineM].forEach(m => { m.userData.c0 = null; });
      const sk = R.sky(cfg.hour, cfg.rain ? 1 : 0);
      tint = sk.tint.clone().lerp(new T3.Color(1, 1, 1), LIT[c.venue] ? 0.65 : 0.3); // floodlights
      R.tintScene(scene, tint, new T3.Color(v.sky));
      machine.visible = training;
      $('#n0').textContent = c.names[0]; $('#n1').textContent = c.names[1];
      paused = false; $('#pause').hidden = true;
      S = { intro: 1.6, hold: 0, camX: 0, sp: [pw('largada') ? 0.5 : 0, 0], flash: 0, pts: [0, 0], games: [0, 0], srv: 0, faults: 0, st: 'wait', t: 1, srvP: null, idle: 0, win: -1, msgT: 0, rally: 0, best: 0, clock: 0, cheer: 0, shake: 0, toss: false };
      $('#msg').classList.remove('on');
      view(0, 0, 0, 1);
      if (training) {
        Object.assign(S, { training: true, hits: 0, balls: 15, st: 'intro', t: 1.6, level: c.level || 0 });
        put(P[0], 0, 10); targets.forEach(placeTarget); renderScore(); tip('');
        say('Treino de alvos', 'Devolva as bolas da máquina nos alvos coloridos', 1.8);
      } else {
        setupServe();
        say(c.names[0] + ' × ' + c.names[1], `${s.name} · Melhor de ${c.games * 2 - 1} games: vence quem fizer ${c.games}` + (cfg.rain ? ' · Chuva: a bola escorrega' : cfg.hour >= 19.5 || cfg.hour < 5.5 ? ' · Jogo noturno' : ''), 2.2);
      }
    },
    update,
    draw,
    get paused() { return paused; },
    CAMS,
    get cam() { return camMode; },
    setCam(m) { useCam(m); if (built && camO.aspect) this.fit(camO.aspect); },
    setPause(on) { if (!S || S.st === 'over') return; paused = on; $('#pause').hidden = !on; R.Audio.sfx(on ? 440 : 660, 0.06); },
    forfeit() {
      if (!S) return;
      paused = false; $('#pause').hidden = true; $('#msg').classList.remove('on');
      const r = S.training ? { training: true, hits: S.hits } : { win: false, games: S.games.slice(), forfeit: true };
      S = null; done(r);
    },
    fit(aspect) {
      if (!built) build(); aspectK = Math.max(1, 0.8 / aspect); camO.aspect = aspect;
      camP.aspect = aspect; camP.updateProjectionMatrix();
      // visible height: the whole court lengthwise, and its width plus the side lines on a narrow phone
      fitH = aspect > 1 ? 26.5 : Math.max(29, 18 / aspect);
      const h = fitH * CAMS[camMode].k;
      camO.top = h / 2; camO.bottom = -h / 2; camO.left = -h / 2 * aspect; camO.right = h / 2 * aspect; camO.updateProjectionMatrix();
      // a tall phone has the controls over the bottom of the screen: the view centre moves toward the near team
      CZ = aspect < 0.8 ? 2.2 : 1.2;
    },
    press(k, who = 1) {
      if (!S || paused) return;
      if (S.st === 'over') {
        if (S.t <= 0 && k === 'a') { const r = S.training ? { training: true, hits: S.hits } : { win: S.win === 0, games: S.games.slice() }; S = null; done(r); }
        return;
      }
      const me = P.find(p => p.ctl === who);
      if (!me) return;
      if (!S.training && S.st === 'wait' && S.srvP === me) {
        if (!['a', 'b'].includes(k)) return;
        if (!S.toss) { if (S.t <= 0.6) startToss(k === 'b' ? 'sl' : 'srv'); }
        else serve(S.tossKind, clamp(1 - Math.abs(ball.z - 2.9) / 1.4, 0, 1));
        return;
      }
      if (k === 'dive') { if (S.st === 'play' && !me.dive && !(me.down > 0) && !S.training) startDive(me); return; }
      if (!['a', 'b', 'lob'].includes(k)) return;
      if (me.dive || me.down > 0) return;
      me.prep = k; me.pt = 0; me.rel = -1;
    },
    release(k, who = 1) { if (!S) return; const me = P.find(p => p.ctl === who); if (me && me.prep === k && me.rel < 0) me.rel = 0; }
  };
})();
