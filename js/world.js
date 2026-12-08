// Overworld: Vila Raquete. Tile map painted into one pixel texture, 3D buildings, billboard trees and characters.
RP.World = (() => {
  const R = RP, T3 = THREE;
  const W = 40, H = 32, TS = 16;
  const map = Array.from({ length: H }, () => Array(W).fill('.'));
  const fill = (x, y, w, h, c) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (map[j] && map[j][i] !== undefined) map[j][i] = c; };
  const at = (x, y) => (map[y] && map[y][x] !== undefined ? map[y][x] : 'T');

  // ---------- layout ----------
  fill(0, 0, W, 1, 'T'); fill(0, H - 1, W, 1, 'T'); fill(0, 0, 1, H, 'T'); fill(W - 1, 0, 1, H, 'T');
  fill(1, 9, W - 2, 2, 'w'); fill(19, 9, 2, 2, 'b');
  fill(11, 7, 18, 2, 'p');
  const BLD = [
    { id: 'arena', x: 12, y: 1, w: 16, h: 6, hgt: 4.2, wall: '#eef3f6', trim: '#2b6cb0', roof: '#2b6cb0', sign: 'ARENA CIANO', arena: true },
    { id: 'acad', x: 3, y: 12, w: 8, h: 5, hgt: 2.6, wall: '#f3e4c4', trim: '#b5523b', roof: '#d9534f', sign: 'ACADEMIA' },
    { id: 'cafe', x: 29, y: 12, w: 8, h: 5, hgt: 2.6, wall: '#d8eef4', trim: '#2f6fb5', roof: '#3a7bd5', sign: 'CAFE' }
  ];
  BLD.forEach(b => fill(b.x, b.y, b.w, b.h, 'B'));
  fill(19, 11, 2, 20, '='); fill(2, 18, 36, 2, '='); fill(6, 17, 2, 1, '='); fill(32, 17, 2, 1, '=');
  fill(15, 21, 10, 6, 'p'); fill(19, 23, 2, 2, 'F');
  fill(2, 21, 11, 10, 'f'); fill(3, 22, 9, 8, 'c'); fill(7, 20, 1, 2, '=');
  fill(28, 23, 8, 6, 'w'); [[28, 23], [35, 23], [28, 28], [35, 28]].forEach(([x, y]) => { map[y][x] = '.'; });
  const rn = R.seed(7);
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) if (map[y][x] === '.' && rn() < 0.07) map[y][x] = ',';
  const nearSolid = (x, y) => { for (let j = y - 1; j <= y + 1; j++) for (let i = x - 1; i <= x + 1; i++) if ('=pBFcfwb'.includes(at(i, j))) return true; return false; };
  const keep = [[7, 18], [9, 18], [13, 17], [16, 25], [23, 22], [27, 22], [35, 20], [31, 17], [20, 11], [22, 11], [20, 8]];
  for (let k = 0, n = 0; k < 500 && n < 46; k++) {
    const x = 1 + Math.floor(rn() * (W - 2)), y = 1 + Math.floor(rn() * (H - 2));
    if ('.,'.includes(at(x, y)) && !nearSolid(x, y) && !keep.some(([a, b]) => Math.abs(a - x) < 2 && Math.abs(b - y) < 2)) { map[y][x] = 'T'; n++; }
  }

  let bridgeOpen = false;
  const solid = (x, y) => { const c = at(Math.floor(x), Math.floor(y)); return 'TwBFf'.includes(c) || (c === 'b' && !bridgeOpen); };

  // ---------- ground texture ----------
  function paint() {
    const b = new R.Buf(W * TS, H * TS), rn = R.seed(11);
    const grass = ['#5cbf4c', '#57b847', '#62c653', '#54b345'], sand = ['#e3c58c', '#dcbc80', '#e8cd98'];
    const stone = ['#d6cfc2', '#dcd5c9', '#cfc8ba'], water = ['#3b8fd8', '#3786d0', '#4096dd'];
    const GR = ch => '.,Tf'.includes(ch);
    for (let ty = 0; ty < H; ty++) for (let tx = 0; tx < W; tx++) {
      const c = at(tx, ty), ox = tx * TS, oy = ty * TS;
      const nb = [at(tx, ty - 1), at(tx + 1, ty), at(tx, ty + 1), at(tx - 1, ty)];
      const edge = (test, col, w = 1) => nb.forEach((n, i) => {
        if (!test(n)) return;
        for (let k = 0; k < TS; k++) for (let q = 0; q < w; q++) {
          const p = [[k, q], [TS - 1 - q, k], [k, TS - 1 - q], [q, k]][i];
          b.px(ox + p[0], oy + p[1], col);
        }
      });
      if (GR(c)) {
        for (let y = 0; y < TS; y++) for (let x = 0; x < TS; x++) b.px(ox + x, oy + y, grass[Math.floor(rn() * 4)]);
        for (let k = 0; k < 5; k++) { const x = ox + 1 + Math.floor(rn() * 14), y = oy + 2 + Math.floor(rn() * 13); b.px(x, y, '#3f9a3a'); b.px(x, y - 1, '#4aa63e'); }
        if (c === ',') for (let k = 0; k < 3; k++) {
          const x = ox + 3 + Math.floor(rn() * 10), y = oy + 3 + Math.floor(rn() * 10), col = ['#ffffff', '#ffd23f', '#ff7bb0', '#b98cff'][Math.floor(rn() * 4)];
          b.px(x - 1, y, col); b.px(x + 1, y, col); b.px(x, y - 1, col); b.px(x, y + 1, col); b.px(x, y, '#ffb03a');
        }
      } else if (c === '=') {
        for (let y = 0; y < TS; y++) for (let x = 0; x < TS; x++) b.px(ox + x, oy + y, sand[Math.floor(rn() * 3)]);
        for (let k = 0; k < 4; k++) { const x = ox + 1 + Math.floor(rn() * 13), y = oy + 1 + Math.floor(rn() * 14); b.px(x, y, '#c09a62'); b.px(x + 1, y, '#f1dcae'); }
        edge(GR, '#c4a066', 1);
      } else if ('pBF'.includes(c)) {
        for (let y = 0; y < TS; y++) for (let x = 0; x < TS; x++) {
          const g = x % 8 === 0 || y % 8 === 0;
          b.px(ox + x, oy + y, g ? '#b8ae9e' : x % 8 === 1 || y % 8 === 1 ? '#e8e2d8' : stone[Math.floor(rn() * 3)]);
        }
        edge(GR, '#a59a88', 1);
      } else if (c === 'w') {
        for (let y = 0; y < TS; y++) for (let x = 0; x < TS; x++) b.px(ox + x, oy + y, water[Math.floor(rn() * 3)]);
        for (let k = 0; k < 2; k++) { const x = ox + 2 + Math.floor(rn() * 9), y = oy + 3 + Math.floor(rn() * 10); b.rect(x, y, 4, 1, '#79bdf2'); }
        edge(n => n !== 'w' && n !== 'b', '#2a6db0', 3);
        edge(n => n !== 'w' && n !== 'b', '#cfeeff', 1);
      } else if (c === 'b') {
        for (let y = 0; y < TS; y++) for (let x = 0; x < TS; x++) b.px(ox + x, oy + y, y % 4 === 3 ? '#7a4f2a' : x % 7 === 0 ? '#a06c3c' : '#b98048');
      } else if (c === 'c') {
        for (let y = 0; y < TS; y++) for (let x = 0; x < TS; x++) b.px(ox + x, oy + y, rn() < 0.5 ? '#4cc6e2' : '#48c0dc');
      }
    }
    // park court lines (court tiles x3..11, y22..29)
    const cx0 = 3 * TS + 6, cy0 = 22 * TS + 8, cw = 9 * TS - 12, ch = 8 * TS - 16, wl = '#f4fbff';
    b.rect(cx0, cy0, cw, 1, wl); b.rect(cx0, cy0 + ch, cw + 1, 1, wl); b.rect(cx0, cy0, 1, ch, wl); b.rect(cx0 + cw, cy0, 1, ch, wl);
    b.rect(cx0, cy0 + 14, cw, 1, wl); b.rect(cx0, cy0 + ch - 14, cw, 1, wl);
    const mx = cx0 + (cw >> 1);
    b.rect(cx0 + 30, cy0 + 14, 1, ch - 28, wl); b.rect(cx0 + cw - 30, cy0 + 14, 1, ch - 28, wl); b.rect(cx0 + 30, cy0 + (ch >> 1), cw - 60, 1, wl);
    for (let y = cy0 - 2; y < cy0 + ch + 3; y++) b.px(mx, y, (y & 1) ? '#1b1f3a' : '#f4fbff');
    return b.tex();
  }

  // ---------- scene ----------
  const scene = new T3.Scene();
  scene.background = new T3.Color('#2d7a3e');
  scene.fog = new T3.Fog('#2d7a3e', 17, 36);
  const cam = new T3.PerspectiveCamera(40, 1, 0.5, 120);
  scene.add(new T3.HemisphereLight(0xffffff, 0x507a50, 0.85));
  const sun = new T3.DirectionalLight(0xfff3dc, 0.75); sun.position.set(-8, 16, 10); scene.add(sun);
  const ground = new T3.Mesh(new T3.PlaneGeometry(W, H), new T3.MeshBasicMaterial({ map: paint() }));
  ground.rotation.x = -Math.PI / 2; ground.position.set(W / 2, 0, H / 2); scene.add(ground);
  const outside = new T3.Mesh(new T3.PlaneGeometry(140, 140), new T3.MeshBasicMaterial({ color: '#3f9a3a' }));
  outside.rotation.x = -Math.PI / 2; outside.position.set(W / 2, -0.03, H / 2); scene.add(outside);
  const shadowM = R.shadowMat();
  const blob = (x, z, s) => { const m = new T3.Mesh(new T3.PlaneGeometry(s, s * 0.55), shadowM); m.rotation.x = -Math.PI / 2; m.position.set(x, 0.02, z); scene.add(m); return m; };

  // sparkle overlay on water
  const spB = new R.Buf(32, 32), spR = R.seed(3);
  for (let k = 0; k < 7; k++) { const x = Math.floor(spR() * 30), y = Math.floor(spR() * 30); spB.rect(x, y, 2, 1, '#e6f6ff'); }
  const spT = spB.tex(true);
  const waterM = new T3.MeshBasicMaterial({ map: spT, transparent: true, opacity: 0.7, depthWrite: false });
  const wplane = (x, y, w, h) => { const t = spT.clone(); t.needsUpdate = true; t.repeat.set(w / 2, h / 2); const m = new T3.Mesh(new T3.PlaneGeometry(w, h), waterM.clone()); m.material.map = t; m.rotation.x = -Math.PI / 2; m.position.set(x + w / 2, 0.01, y + h / 2); scene.add(m); return m; };
  const waters = [wplane(1, 9, 18, 2), wplane(21, 9, 18, 2), wplane(28.5, 23.3, 7, 5.4)];

  // buildings
  function wallTex(B, front) {
    const w = Math.round((front ? B.w : B.h) * TS), h = Math.round(B.hgt * TS), b = new R.Buf(w, h);
    const Wc = R.rgb(B.wall), Wd = R.shade(Wc, -0.1), Tr = R.rgb(B.trim), Trd = R.shade(Tr, -0.3);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) b.px(x, y, B.arena ? (Math.floor(x / 12) % 2 ? Wc : Wd) : y % 6 === 5 ? Wd : Wc);
    b.rect(0, h - 4, w, 4, '#8a8f9a'); b.rect(0, h - 4, w, 1, '#a8adb6'); b.rect(0, 0, w, 2, Tr);
    if (!front) {
      for (let x = 10; x < w - 14; x += 26) { b.rect(x, 10, 12, 10, Tr); b.rect(x + 1, 11, 10, 8, '#9ad8ff'); b.rect(x + 1, 11, 3, 2, '#e8f8ff'); b.rect(x + 6, 11, 1, 8, Tr); }
      return b.tex();
    }
    if (B.arena) {
      for (let i = 0; i < 5; i++) {
        const ax = Math.round(w * (i + 0.5) / 5) - 9, isDoor = i === 2;
        b.rect(ax, h - 4 - 26, 18, 26, isDoor ? '#3b2a20' : '#1e4f82'); b.rect(ax + 2, h - 4 - 28, 14, 2, isDoor ? '#3b2a20' : '#1e4f82');
        b.rect(ax - 1, h - 4 - 29, 20, 1, Tr);
        if (isDoor) { b.rect(ax + 8, h - 4 - 26, 2, 26, '#5a3e2a'); b.px(ax + 6, h - 16, '#ffd23f'); b.px(ax + 11, h - 16, '#ffd23f'); }
      }
      const sw = R.textW(B.sign, 2) + 10;
      b.rect((w - sw) >> 1, 6, sw, 16, Tr); b.rect(((w - sw) >> 1) + 1, 7, sw - 2, 14, Trd);
      R.text(b, B.sign, ((w - sw) >> 1) + 5, 9, '#ffffff', 2);
      return b.tex();
    }
    const dx = Math.round(w / 2 - 11);
    b.rect(dx - 2, h - 32, 26, 28, Tr); b.rect(dx, h - 30, 22, 26, '#8a5a32'); b.rect(dx + 10, h - 30, 2, 26, '#6e4424'); b.px(dx + 8, h - 17, '#ffd23f'); b.px(dx + 13, h - 17, '#ffd23f');
    for (const x of [10, w - 32]) {
      b.rect(x, 12, 22, 16, Tr); b.rect(x + 2, 14, 18, 12, '#9ad8ff'); b.rect(x + 2, 14, 6, 3, '#e8f8ff'); b.rect(x + 10, 14, 2, 12, Tr); b.rect(x + 2, 19, 18, 1, Tr);
      b.rect(x - 1, 28, 24, 3, '#7a4a2a'); [3, 8, 13, 18].forEach(k => { b.px(x + k, 27, '#ff7bb0'); b.px(x + k + 1, 26, '#ffd23f'); });
    }
    const sw = R.textW(B.sign) + 8;
    b.rect((w - sw) >> 1, 3, sw, 9, '#fdf6e3'); b.rect((w - sw) >> 1, 3, sw, 1, Trd); b.rect((w - sw) >> 1, 11, sw, 1, Trd);
    R.text(b, B.sign, ((w - sw) >> 1) + 4, 5, Trd);
    return b.tex();
  }
  const flags = [];
  BLD.forEach(B => {
    const side = new T3.MeshLambertMaterial({ map: wallTex(B, false) }), top = new T3.MeshLambertMaterial({ color: B.roof });
    const box = new T3.Mesh(new T3.BoxGeometry(B.w, B.hgt, B.h), [side, side, top, top, new T3.MeshLambertMaterial({ map: wallTex(B, true) }), side]);
    box.position.set(B.x + B.w / 2, B.hgt / 2, B.y + B.h / 2); scene.add(box);
    if (B.arena) {
      const rim = new T3.MeshLambertMaterial({ color: B.trim });
      for (let i = 0; i < 16; i += 2) { const c = new T3.Mesh(new T3.BoxGeometry(0.9, 0.5, 0.5), rim); c.position.set(B.x + i + 0.5, B.hgt + 0.25, B.y + B.h - 0.25); scene.add(c); }
      [['#ff5d4f', B.x + 1.5], ['#ffd23f', B.x + 8], ['#36c46e', B.x + B.w - 1.5]].forEach(([col, x]) => {
        const pole = new T3.Mesh(new T3.CylinderGeometry(0.05, 0.05, 2.2, 6), new T3.MeshLambertMaterial({ color: '#dfe6ea' }));
        pole.position.set(x, B.hgt + 1.1, B.y + 1); scene.add(pole);
        const fl = new T3.Mesh(new T3.PlaneGeometry(1.1, 0.6), new T3.MeshLambertMaterial({ color: col, side: T3.DoubleSide }));
        fl.position.set(x + 0.55, B.hgt + 1.85, B.y + 1); scene.add(fl); flags.push(fl);
      });
    } else {
      const g = new T3.ConeGeometry(0.7071, 1, 4); g.rotateY(Math.PI / 4);
      const roof = new T3.Mesh(g, new T3.MeshLambertMaterial({ color: B.roof, flatShading: true }));
      roof.scale.set(B.w + 0.7, 1.7, B.h + 0.7); roof.position.set(B.x + B.w / 2, B.hgt + 0.85, B.y + B.h / 2); scene.add(roof);
      const ch = new T3.Mesh(new T3.BoxGeometry(0.6, 1, 0.6), new T3.MeshLambertMaterial({ color: '#9a5a44' }));
      ch.position.set(B.x + B.w - 1.6, B.hgt + 1.1, B.y + 1.6); scene.add(ch);
    }
  });

  // hedges, fountain, bridge rails, lamps
  const hedgeT = (() => { const b = new R.Buf(16, 16), r = R.seed(9); for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) b.px(x, y, ['#3f9a3a', '#4aab42', '#368a33', '#5cbf4c'][Math.floor(r() * 4)]); return b.tex(); })();
  const hedges = []; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (map[y][x] === 'f') hedges.push([x, y]);
  const hedge = new T3.InstancedMesh(new T3.BoxGeometry(1, 0.75, 1), new T3.MeshLambertMaterial({ map: hedgeT }), hedges.length);
  const mtx = new T3.Matrix4();
  hedges.forEach(([x, y], i) => { mtx.makeTranslation(x + 0.5, 0.375, y + 0.5); hedge.setMatrixAt(i, mtx); });
  scene.add(hedge);
  const stoneM = new T3.MeshLambertMaterial({ color: '#cfc8ba' }), waterTopM = new T3.MeshLambertMaterial({ color: '#5ab8ff', emissive: '#103a5a' });
  const add = (geo, mat, x, y, z) => { const m = new T3.Mesh(geo, mat); m.position.set(x, y, z); scene.add(m); return m; };
  add(new T3.CylinderGeometry(1.05, 1.15, 0.45, 18), stoneM, 20, 0.22, 24);
  add(new T3.CylinderGeometry(0.9, 0.9, 0.06, 18), waterTopM, 20, 0.44, 24);
  add(new T3.CylinderGeometry(0.14, 0.2, 1.1, 8), stoneM, 20, 0.6, 24);
  add(new T3.CylinderGeometry(0.45, 0.28, 0.16, 12), stoneM, 20, 1.15, 24);
  const sprayT = R.squareTex(), spray = [];
  for (let i = 0; i < 10; i++) { const s = new T3.Sprite(new T3.SpriteMaterial({ map: sprayT, color: '#cfeeff' })); s.scale.set(0.09, 0.09, 1); scene.add(s); spray.push({ s, t: i / 10, a: i * 2.4 }); }
  const woodM = new T3.MeshLambertMaterial({ color: '#8a5a32' });
  [18.95, 21.05].forEach(x => { add(new T3.BoxGeometry(0.12, 0.12, 2.2), woodM, x, 0.55, 10); [8.95, 10, 11.05].forEach(z => add(new T3.BoxGeometry(0.16, 0.6, 0.16), woodM, x, 0.3, z)); });
  const lampM = new T3.MeshLambertMaterial({ color: '#2b3a4a' }), glowM = new T3.MeshBasicMaterial({ color: '#fff2b0' });
  [[14.6, 20.6], [25.4, 20.6], [14.6, 27.3], [25.4, 27.3], [11.3, 8.4], [28.7, 8.4]].forEach(([x, z]) => { add(new T3.CylinderGeometry(0.06, 0.08, 1.8, 6), lampM, x, 0.9, z); add(new T3.BoxGeometry(0.28, 0.32, 0.28), glowM, x, 1.9, z); blob(x, z, 0.6); });
  [[7.5, 21.6], [7.5, 30.4]].forEach(([x, z]) => add(new T3.CylinderGeometry(0.05, 0.05, 0.9, 6), lampM, x, 0.45, z));

  // trees inside and around the map
  const treeTx = [R.treeTex(21, 0), R.treeTex(33, 1), R.treeTex(45, 2)], trR = R.seed(17);
  const treeMats = treeTx.map(m => new T3.SpriteMaterial({ map: m, alphaTest: 0.5 }));
  const tree = (x, y, sh = true) => { const s = new T3.Sprite(treeMats[Math.floor(trR() * 3)]); s.center.set(0.5, 0.02); s.scale.set(2, 2.75, 1); s.position.set(x + 0.5, 0, y + 0.75); scene.add(s); if (sh) blob(x + 0.5, y + 0.7, 1.7); };
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (map[y][x] === 'T') tree(x, y);
  for (let x = -2; x < W + 2; x++) for (const y of [-2, -1, H, H + 1]) tree(x, y, false);
  for (let y = 0; y < H; y++) for (const x of [-2, -1, W, W + 1]) tree(x, y, false);

  // ---------- characters ----------
  const bubbleTalk = R.bubbleTex('talk'), bubbleRival = R.bubbleTex('rival');
  const bubble = new T3.Sprite(new T3.SpriteMaterial({ map: bubbleTalk, alphaTest: 0.5 })); bubble.scale.set(0.8, 0.74, 1); bubble.visible = false; scene.add(bubble);
  const ents = [];
  function ent(look, x, y, dir) {
    const e = { look, tex: R.charCache(look), x, y, dir: dir || 'down', walk: 0, mv: false, sx: x, sy: y };
    e.spr = new T3.Sprite(new T3.SpriteMaterial({ map: e.tex.walk[e.dir][0], alphaTest: 0.5 }));
    e.spr.center.set(0.5, 0.03); e.spr.scale.set(1.5, 2, 1); scene.add(e.spr);
    e.sh = blob(x, y, 1); ents.push(e);
    return e;
  }
  let player = null, follower = null;
  const npcs = [];
  const trail = [];

  const dirOf = (dx, dy) => (Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up');
  const FACE = { down: [0, 1], up: [0, -1], right: [1, 0], left: [-1, 0] };
  function blocked(x, y, self) {
    const r = 0.3;
    for (const [dx, dy] of [[-r, -0.15], [r, -0.15], [-r, 0.18], [r, 0.18]]) if (solid(x + dx, y + dy)) return true;
    for (const n of npcs) if (n !== self && n.solid !== false && Math.hypot(n.x - x, n.y - y) < 0.62) return true;
    return false;
  }
  let camX = 20, camY = 20, aspectK = 1, t = 0, target = null;

  function setFrame(e) {
    const f = e.mv ? 1 + (Math.floor(e.walk * 3.2) % 2) : 0;
    e.spr.material.map = e.tex.walk[e.dir][f];
    e.spr.position.set(e.x, 0, e.y); e.sh.position.set(e.x, 0.02, e.y);
  }

  return {
    scene, cam, W, H, map, BLD,
    init(look, partnerLook, defs) {
      player = ent(look, 7, 18.4, 'down');
      follower = ent(partnerLook, 7, 17.8, 'down');
      defs.forEach(d => {
        const tile = map[Math.floor(d.y)] && map[Math.floor(d.y)][Math.floor(d.x)];
        if (tile === 'T') map[Math.floor(d.y)][Math.floor(d.x)] = '.';
        const e = ent(d.look, d.x, d.y, d.dir);
        Object.assign(e, { id: d.id, def: d, home: [d.x, d.y], wander: d.wander, wt: 1 + Math.random() * 2 });
        npcs.push(e);
      });
    },
    get player() { return player; },
    npc: id => npcs.find(n => n.id === id),
    place(x, y, dir) {
      player.x = x; player.y = y; player.dir = dir || 'down';
      follower.x = x; follower.y = y - 0.6; trail.length = 0;
      camX = x; camY = y;
    },
    setBridge(open) { bridgeOpen = open; },
    moveNPC(id, x, y, dir) { const n = this.npc(id); if (n) { n.x = x; n.y = y; n.home = [x, y]; if (dir) n.dir = dir; } },
    face(n, e) { n.dir = dirOf(e.x - n.x, e.y - n.y); },
    target: () => target,
    fit(aspect) { aspectK = Math.max(1, 0.95 / aspect); cam.aspect = aspect; cam.updateProjectionMatrix(); },
    update(dt, frozen) {
      t += dt;
      const v = frozen ? { x: 0, y: 0 } : R.input.vec();
      player.mv = !!(v.x || v.y);
      if (player.mv) {
        player.dir = dirOf(v.x, v.y);
        const sp = (R.input.run ? 5.8 : 3.5) * dt, ox = player.x, oy = player.y;
        const nx = player.x + v.x * sp; if (!blocked(nx, player.y, player)) player.x = nx;
        const ny = player.y + v.y * sp; if (!blocked(player.x, ny, player)) player.y = ny;
        const d = Math.hypot(player.x - ox, player.y - oy);
        player.walk += d;
        if (d > 0) trail.push([player.x, player.y]);
        if (trail.length > 80) trail.shift();
      }
      // partner follows the trail
      const tgt = trail.length > 16 ? trail[trail.length - 16] : null;
      if (tgt) {
        const dx = tgt[0] - follower.x, dy = tgt[1] - follower.y, d = Math.hypot(dx, dy);
        follower.mv = d > 0.02 && player.mv;
        if (d > 0.02) { follower.dir = dirOf(dx, dy); follower.x = tgt[0]; follower.y = tgt[1]; follower.walk += d; }
      } else follower.mv = false;
      // NPC idle wander
      for (const n of npcs) {
        n.mv = false;
        if (!n.wander || frozen) continue;
        n.wt -= dt;
        if (n.wt < 0) { n.wt = 1.5 + Math.random() * 2.5; n.goal = Math.random() < 0.5 ? null : [n.home[0] + R.rnd(-1.5, 1.5), n.home[1] + R.rnd(-1, 1)]; }
        if (n.goal) {
          const dx = n.goal[0] - n.x, dy = n.goal[1] - n.y, d = Math.hypot(dx, dy);
          if (d < 0.05) { n.goal = null; continue; }
          const s = Math.min(d, 1.4 * dt), nx = n.x + dx / d * s, ny = n.y + dy / d * s;
          if (!blocked(nx, ny, n) && Math.hypot(nx - player.x, ny - player.y) > 0.7) { n.x = nx; n.y = ny; n.walk += s; n.mv = true; n.dir = dirOf(dx, dy); } else n.goal = null;
        }
      }
      ents.forEach(setFrame);
      // interaction target
      target = null;
      const f = FACE[player.dir];
      let best = 1.6;
      for (const n of npcs) {
        const dx = n.x - player.x, dy = n.y - player.y, d = Math.hypot(dx, dy);
        if (d < best && (dx * f[0] + dy * f[1]) / (d || 1) > 0.35) { best = d; target = n; }
      }
      bubble.visible = !!target && !frozen;
      if (target) { bubble.material.map = target.def.rival && target.def.rival() ? bubbleRival : bubbleTalk; bubble.position.set(target.x, 2.35 + Math.sin(t * 5) * 0.06, target.y); }
      // ambient animation
      flags.forEach((fl, i) => { fl.rotation.y = Math.sin(t * 3 + i) * 0.35; });
      waters.forEach((w, i) => { w.material.map.offset.set(t * 0.03 * (i ? -1 : 1), Math.sin(t * 0.6 + i) * 0.04); });
      spray.forEach(p => { const k = (t * 0.9 + p.t) % 1; p.s.position.set(20 + Math.cos(p.a) * k * 0.7, 1.25 + k * 0.9 - k * k * 1.3, 24 + Math.sin(p.a) * k * 0.7); });
      // camera
      camX = R.lerp(camX, R.clamp(player.x, 9, W - 9), 0.1);
      camY = R.lerp(camY, R.clamp(player.y, 5, H - 4), 0.1);
      cam.position.set(camX, 10.5 * aspectK, camY + 9.4 * aspectK);
      cam.lookAt(camX, 0.4, camY - 0.5);
    },
    titleCam(tt) {
      t += 1 / 60;
      const a = tt * 0.08;
      cam.position.set(20 + Math.sin(a) * 6, 13 * aspectK, 21 + Math.cos(a) * 3);
      cam.lookAt(20, 0, 14);
      flags.forEach((fl, i) => { fl.rotation.y = Math.sin(t * 3 + i) * 0.35; });
      ents.forEach(setFrame);
    }
  };
})();
