// Overworld: Vila Raquete, Pico Ventania (mountain), Praia Coral (beach), Campo do Lago (meadow) and the Arena.
// The tile map is painted into one pixel texture; buildings, rocks, hedges and props are 3D; plants and people are sprites.
RP.World = (() => {
  const R = RP, T3 = THREE;
  const W = 128, H = 56, TS = 16, W0 = 64; // W0: the home island; x >= 64 is the Solar Archipelago
  const map = Array.from({ length: H }, () => Array(W).fill('.'));
  const fill = (x, y, w, h, c) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (map[j] && map[j][i] !== undefined) map[j][i] = c; };
  const at = (x, y) => (map[y] && map[y][x] !== undefined ? map[y][x] : x >= 58 || (y >= 53 && x >= 36) ? 'o' : 'T');
  const round = (x, y, w, h, base) => [[x, y], [x + w - 1, y], [x, y + h - 1], [x + w - 1, y + h - 1]].forEach(([i, j]) => { map[j][i] = base; });

  // ---------- layout ----------
  fill(58, 0, W - 58, H, 'o'); fill(36, 53, 28, 3, 'o');
  fill(46, 13, 12, 40, 's'); fill(36, 50, 22, 3, 's');
  fill(1, 13, 16, 42, 'd');
  fill(1, 11, 57, 2, 'w'); fill(31, 11, 2, 2, 'b');
  fill(0, 0, 58, 1, 'T'); fill(0, 0, 1, H, 'T'); fill(0, H - 1, 36, 1, 'T');
  for (let y = 13; y < H - 1; y++) if (y < 25 || y > 28) map[y][16] = 'r';
  const BLD = [
    { id: 'arena', x: 24, y: 1, w: 16, h: 6, hgt: 4.4, wall: '#eef3f6', trim: '#2b6cb0', roof: '#2b6cb0', sign: 'ARENA CIANO', arena: true },
    { id: 'acad', x: 18, y: 15, w: 8, h: 5, hgt: 2.7, wall: '#f3e4c4', trim: '#b5523b', roof: '#d9534f', sign: 'ACADEMIA' },
    { id: 'lurdes', x: 27, y: 16, w: 4, h: 4, hgt: 2.2, wall: '#fbe3ec', trim: '#a05ad8', roof: '#a05ad8', sign: 'CASA' },
    { id: 'cafe', x: 36, y: 15, w: 8, h: 5, hgt: 2.7, wall: '#d8eef4', trim: '#2f6fb5', roof: '#3a7bd5', sign: 'CAFE' },
    { id: 'loja', x: 38, y: 22, w: 6, h: 4, hgt: 2.4, wall: '#fff3c4', trim: '#c27a12', roof: '#f0a020', sign: 'LOJA' },
    { id: 'c2', x: 19, y: 29, w: 5, h: 4, hgt: 2.2, wall: '#e6f2d8', trim: '#4a8a3a', roof: '#5aa84a' },
    { id: 'c3', x: 25, y: 29, w: 5, h: 4, hgt: 2.2, wall: '#f6e0cc', trim: '#b5523b', roof: '#c8643c' },
    { id: 'c4', x: 36, y: 29, w: 5, h: 4, hgt: 2.2, wall: '#e2e6f6', trim: '#4a5ab5', roof: '#5a6ad0' },
    { id: 'kiosk', x: 49, y: 17, w: 6, h: 4, hgt: 2.3, wall: '#fdf0d8', trim: '#ff8a3d', roof: '#ff8a3d', sign: 'QUIOSQUE', straw: true },
    { id: 'cabin', x: 3, y: 31, w: 7, h: 4, hgt: 2.4, wall: '#c89a6a', trim: '#6b3f22', roof: '#7a4a2a', sign: 'REFUGIO', log: true },
    // Solar Archipelago: Ilha Brasa (south), Ilha Névoa (north), Ilha Coroa (east)
    { id: 'pousada', x: 75, y: 37, w: 7, h: 4, hgt: 2.5, wall: '#fbe0c8', trim: '#b5523b', roof: '#c8443a', sign: 'POUSADA' },
    { id: 'loja2', x: 86, y: 37, w: 6, h: 4, hgt: 2.4, wall: '#fff0d0', trim: '#a8321e', roof: '#e0602a', sign: 'LOJA BRASA' },
    { id: 'casa5', x: 76, y: 33, w: 4, h: 3, hgt: 2.1, wall: '#f2d8c0', trim: '#7a4a2a', roof: '#a0522d' },
    { id: 'templo', x: 77, y: 4, w: 7, h: 4, hgt: 2.6, wall: '#dfe8e4', trim: '#3a6a5a', roof: '#4a7a6a', sign: 'TEMPLO', log: true },
    { id: 'cha', x: 89, y: 5, w: 6, h: 4, hgt: 2.3, wall: '#e8f0e0', trim: '#5a8a4a', roof: '#6a9a5a', sign: 'CASA DE CHA' },
    { id: 'estadio', x: 107, y: 4, w: 16, h: 6, hgt: 4.8, wall: '#f6f2e6', trim: '#b8860b', roof: '#2a2f6a', sign: 'ESTADIO COROA', arena: true },
    { id: 'boutique', x: 106, y: 17, w: 6, h: 4, hgt: 2.5, wall: '#f4ecff', trim: '#6a4ab5', roof: '#7a5ad0', sign: 'BOUTIQUE' },
    { id: 'hotel', x: 117, y: 17, w: 7, h: 4, hgt: 2.8, wall: '#fff6e0', trim: '#b8860b', roof: '#c8a030', sign: 'HOTEL REAL' }
  ];
  // archipelago ground: sand rims, ash and lava on Brasa, misty moss on Névoa, royal city on Coroa
  fill(72, 31, 28, 23, 's'); fill(73, 32, 26, 21, '.');
  fill(92, 32, 7, 11, 'v'); fill(94, 34, 3, 4, 'h');
  fill(72, 2, 28, 25, 's'); fill(73, 3, 26, 23, 'n');
  fill(104, 3, 23, 46, 's'); fill(105, 4, 21, 44, '.');
  fill(68, 44, 5, 2, 'j'); fill(84, 27, 2, 4, 'q'); fill(100, 12, 4, 2, 'u');
  fill(73, 44, 24, 2, '='); fill(84, 32, 2, 12, '='); fill(84, 46, 2, 6, '=');
  fill(84, 6, 2, 21, '='); fill(74, 12, 26, 2, '='); fill(80, 8, 2, 4, '=');
  fill(104, 12, 22, 2, 'p'); fill(113, 10, 4, 36, 'p'); fill(108, 23, 16, 2, 'p'); fill(105, 40, 20, 2, 'p');
  // roads first, buildings and courts over them
  fill(22, 7, 20, 3, 'p'); fill(31, 10, 2, 1, '=');
  fill(2, 26, 50, 2, '='); fill(31, 13, 2, 33, '='); fill(18, 20, 28, 2, '='); fill(18, 33, 28, 2, '=');
  fill(26, 22, 12, 4, 'p'); fill(31, 23, 2, 2, 'F');
  BLD.forEach(b => fill(b.x, b.y, b.w, b.h, 'B'));
  const COURTS = [
    { id: 'park', x: 20, y: 37, w: 9, h: 7, t: 'c', hedge: true, gate: [24, 36] },
    { id: 'lawn', x: 35, y: 37, w: 9, h: 7, t: 'g', hedge: true, gate: [39, 36] },
    { id: 'clay', x: 30, y: 46, w: 9, h: 6, t: 'k', hedge: true, gate: [31, 45] },
    { id: 'sand', x: 48, y: 31, w: 8, h: 7, t: 'a' },
    { id: 'peak', x: 3, y: 15, w: 9, h: 7, t: 'm' },
    { id: 'brasa1', x: 74, y: 47, w: 9, h: 5, t: 'x' }, { id: 'brasa2', x: 87, y: 47, w: 9, h: 5, t: 'x' },
    { id: 'nevoa1', x: 74, y: 16, w: 9, h: 6, t: 'y' }, { id: 'nevoa2', x: 87, y: 16, w: 9, h: 6, t: 'y' },
    { id: 'real1', x: 105, y: 28, w: 7, h: 8, t: 'z' }, { id: 'real2', x: 118, y: 28, w: 7, h: 8, t: 'z' }
  ];
  COURTS.forEach(c => {
    if (c.hedge) { fill(c.x - 1, c.y - 1, c.w + 2, c.h + 2, 'f'); map[c.gate[1]][c.gate[0]] = '='; if (c.id === 'clay') map[45][32] = '='; }
    fill(c.x, c.y, c.w, c.h, c.t);
  });
  fill(24, 35, 1, 1, '='); fill(39, 35, 1, 1, '=');
  fill(19, 46, 8, 6, 'w'); round(19, 46, 8, 6, '.');
  fill(9, 45, 6, 6, 'w'); round(9, 45, 6, 6, 'd');
  fill(46, 26, 6, 2, 'j'); fill(51, 21, 2, 5, 'j'); fill(56, 42, 7, 2, 'j');
  fill(7, 22, 2, 4, '='); fill(11, 28, 2, 8, '='); fill(5, 35, 8, 2, '=');
  // vegetation, kept away from paths, buildings and story spots
  const rn = R.seed(7);
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
    if (map[y][x] === '.' && rn() < 0.08) map[y][x] = ',';
    if (map[y][x] === 'd' && rn() < 0.05) map[y][x] = 'e';
  }
  const busy = '=pBFcfwbjgkamoqqxyzhu';
  const nearBusy = (x, y, r = 1) => { for (let j = y - r; j <= y + r; j++) for (let i = x - r; i <= x + r; i++) if (busy.includes(at(i, j))) return true; return false; };
  const KEEP = [];
  const keep = (x, y) => KEEP.push([x, y]);
  const kept = (x, y) => KEEP.some(([a, b]) => Math.abs(a - x) < 2 && Math.abs(b - y) < 2);
  function scatter(n, base, ch, r = 1, x0 = 1, x1 = W0 - 1) {
    for (let k = 0, c = 0; k < n * 20 && c < n; k++) {
      const x = x0 + Math.floor(rn() * (x1 - x0)), y = 1 + Math.floor(rn() * (H - 2));
      if (base.includes(at(x, y)) && !nearBusy(x, y, r) && !kept(x, y)) { map[y][x] = ch; c++; }
    }
  }

  const gates = { b: false, q: false, u: false };
  // ---------- house interiors ----------
  // Every house (not the arenas) has a room. Rooms live far east of the map (x >= RX), one beside the other,
  // each with walls, a door at the bottom middle, furniture and a chest. Their floor cells are the only walkable cells there.
  const RX = 300, ROOMS = [], ROOM = {}, floorSet = new Set();
  const ck = (x, y) => x + ',' + y;
  const FURN = {
    home: [['bed', 1, 1, 1, 2], ['table', 4, 3, 2, 1], ['shelf', 3, 1, 2, 1], ['rug', 3, 2, 3, 3]],
    acad: [['bench', 1, 1, 2, 1], ['bench', 4, 1, 2, 1], ['rack', 7, 1, 2, 1], ['mat', 2, 3, 5, 2]],
    cafe: [['counter', 1, 1, 4, 1], ['table', 2, 3, 1, 1], ['table', 6, 3, 1, 1], ['plant', 6, 1, 1, 1]],
    shop: [['shelf', 1, 1, 3, 1], ['shelf', 5, 1, 2, 1], ['counter', 1, 3, 2, 1], ['plant', 8, 4, 1, 1]],
    inn: [['bed', 1, 1, 1, 2], ['bed', 3, 1, 1, 2], ['table', 6, 3, 1, 1], ['rug', 5, 2, 3, 2]],
    temple: [['statue', 4, 1, 2, 1], ['candle', 2, 1, 1, 1], ['candle', 7, 1, 1, 1], ['rug', 3, 3, 4, 2]]
  };
  const KIND = { acad: 'acad', cafe: 'cafe', kiosk: 'cafe', cha: 'cafe', loja: 'shop', loja2: 'shop', boutique: 'shop', pousada: 'inn', hotel: 'inn', cabin: 'inn', templo: 'temple' };
  BLD.filter(B => !B.arena).forEach((B, i) => {
    const rw = Math.max(10, Math.min(12, B.w + 4)), rh = 7, ox = RX + i * 24, oz = 8;
    const r = { id: B.id, B, i, ox, oz, rw, rh, door: ox + (rw >> 1), kind: KIND[B.id] || 'home', furn: [] };
    for (let y = oz + 1; y < oz + rh - 1; y++) for (let x = ox + 1; x < ox + rw - 1; x++) floorSet.add(ck(x, y));
    floorSet.add(ck(r.door, oz + rh - 1));
    FURN[r.kind].forEach(([k, x, y, w, h]) => {
      const f = { k, x: ox + x, y: oz + y, w, h }; r.furn.push(f);
      if (k !== 'rug' && k !== 'mat') for (let j = 0; j < h; j++) for (let q = 0; q < w; q++) floorSet.delete(ck(f.x + q, f.y + j));
    });
    // the chest sits in the back right corner
    r.chest = { x: ox + rw - 2, y: oz + 1 }; floorSet.delete(ck(r.chest.x, r.chest.y));
    ROOMS.push(r); ROOM[B.id] = r;
  });
  const roomOf = x => ROOMS.find(r => x >= r.ox - 2 && x < r.ox + r.rw + 2);
  const solid = (x, y) => {
    if (x >= RX - 4) return !floorSet.has(ck(Math.floor(x), Math.floor(y)));
    const c = at(Math.floor(x), Math.floor(y)); return 'TNPrwoBFfh'.includes(c) || gates[c] === false;
  };

  // ---------- ground texture ----------
  let groundBuf = null;
  function paint() {
    const b = new R.Buf(W * TS, H * TS), rn = R.seed(11);
    const grass = ['#5cbf4c', '#57b847', '#62c653', '#54b345'], dark = ['#3f9a4a', '#3a9245', '#45a250', '#37893f'];
    const sand = ['#e3c58c', '#dcbc80', '#e8cd98'], beach = ['#f2dca6', '#ecd49a', '#f6e4b4'];
    const stone = ['#d6cfc2', '#dcd5c9', '#cfc8ba'], water = ['#3b8fd8', '#3786d0', '#4096dd'], ocean = ['#2a78c8', '#2672c0', '#2f80d0'];
    const isGrass = ch => '.,TfeNdrnv'.includes(ch);
    const isLand = ch => !'wobqu'.includes(ch);
    const COURT = { c: ['#4cc6e2', '#48c0dc'], g: ['#62c258', '#5aba50'], k: ['#d9774a', '#d0703f'], a: ['#efdcaa', '#e8d49e'], m: ['#7b6fd6', '#7468cf'], x: ['#b8432f', '#b03d2a'], y: ['#5e9a72', '#58926b'], z: ['#2b3f9a', '#283a90'] };
    for (let ty = 0; ty < H; ty++) for (let tx = 0; tx < W; tx++) {
      const c = at(tx, ty), ox = tx * TS, oy = ty * TS;
      const nb = [at(tx, ty - 1), at(tx + 1, ty), at(tx, ty + 1), at(tx - 1, ty)];
      const edge = (test, col, w = 1) => nb.forEach((n, i) => {
        if (!test(n)) return;
        for (let k = 0; k < TS; k++) for (let q = 0; q < w; q++) { const p = [[k, q], [TS - 1 - q, k], [k, TS - 1 - q], [q, k]][i]; b.px(ox + p[0], oy + p[1], col); }
      });
      const noise = (pal, k = pal.length) => { for (let y = 0; y < TS; y++) for (let x = 0; x < TS; x++) b.px(ox + x, oy + y, pal[Math.floor(rn() * k)]); };
      const flowers = cols => { for (let k = 0; k < 3; k++) { const x = ox + 3 + Math.floor(rn() * 10), y = oy + 3 + Math.floor(rn() * 10), col = cols[Math.floor(rn() * cols.length)]; b.px(x - 1, y, col); b.px(x + 1, y, col); b.px(x, y - 1, col); b.px(x, y + 1, col); b.px(x, y, '#ffb03a'); } };
      if ('.,Tf'.includes(c)) {
        noise(grass);
        for (let k = 0; k < 5; k++) { const x = ox + 1 + Math.floor(rn() * 14), y = oy + 2 + Math.floor(rn() * 13); b.px(x, y, '#3f9a3a'); b.px(x, y - 1, '#4aa63e'); }
        if (c === ',') flowers(['#ffffff', '#ffd23f', '#ff7bb0', '#b98cff']);
      } else if ('deNr'.includes(c)) {
        noise(dark);
        for (let k = 0; k < 4; k++) { const x = ox + 1 + Math.floor(rn() * 14), y = oy + 2 + Math.floor(rn() * 13); b.px(x, y, '#2f7a3a'); }
        if (c === 'e') flowers(['#d8d8ff', '#ffffff', '#9ad0ff']);
        if (c === 'r') for (let k = 0; k < 6; k++) b.px(ox + Math.floor(rn() * 16), oy + Math.floor(rn() * 16), '#7a8a7a');
      } else if (c === '=') {
        noise(sand, 3);
        for (let k = 0; k < 4; k++) { const x = ox + 1 + Math.floor(rn() * 13), y = oy + 1 + Math.floor(rn() * 14); b.px(x, y, '#c09a62'); b.px(x + 1, y, '#f1dcae'); }
        edge(isGrass, '#c4a066', 1);
      } else if ('pBF'.includes(c)) {
        for (let y = 0; y < TS; y++) for (let x = 0; x < TS; x++) b.px(ox + x, oy + y, x % 8 === 0 || y % 8 === 0 ? '#b8ae9e' : x % 8 === 1 || y % 8 === 1 ? '#e8e2d8' : stone[Math.floor(rn() * 3)]);
        edge(isGrass, '#a59a88', 1);
      } else if (c === 's' || c === 'P') {
        noise(beach);
        if (rn() < 0.15) { const x = ox + 3 + Math.floor(rn() * 10), y = oy + 3 + Math.floor(rn() * 10); b.rect(x, y, 2, 1, '#ff8a7a'); b.px(x, y + 1, '#ffb0a0'); }
        if (rn() < 0.2) b.px(ox + Math.floor(rn() * 16), oy + Math.floor(rn() * 16), '#c8a870');
        edge(isGrass, '#d8bf86', 2);
      } else if (c === 'w') {
        noise(water, 3);
        for (let k = 0; k < 2; k++) b.rect(ox + 2 + Math.floor(rn() * 9), oy + 3 + Math.floor(rn() * 10), 4, 1, '#79bdf2');
        edge(n => isLand(n), '#2a6db0', 3); edge(n => isLand(n), '#cfeeff', 1);
      } else if (c === 'o') {
        noise(ocean, 3);
        for (let k = 0; k < 2; k++) b.rect(ox + 2 + Math.floor(rn() * 9), oy + 3 + Math.floor(rn() * 10), 5, 1, '#5aa6e8');
        edge(n => isLand(n) && n !== 'j', '#7cc8f0', 3); edge(n => isLand(n) && n !== 'j', '#ffffff', 1);
      } else if (c === 'n') {
        noise(['#4f9a86', '#4a9280', '#55a08c', '#468a78']);
        for (let k = 0; k < 4; k++) { const x = ox + 1 + Math.floor(rn() * 14), y = oy + 2 + Math.floor(rn() * 13); b.px(x, y, '#3a7a68'); b.px(x, y - 1, '#6ab8a0'); }
        if (rn() < 0.1) b.px(ox + 4 + Math.floor(rn() * 8), oy + 4 + Math.floor(rn() * 8), '#e8f4ff');
      } else if (c === 'v') {
        noise(['#5a4c4a', '#54464a', '#605250', '#4c4042']);
        for (let k = 0; k < 3; k++) b.px(ox + Math.floor(rn() * 16), oy + Math.floor(rn() * 16), '#3a2e2e');
      } else if (c === 'h') {
        for (let y = 0; y < TS; y++) for (let x = 0; x < TS; x++) b.px(ox + x, oy + y, ['#ff6a1a', '#ff8a2a', '#ffb03a', '#e8501a'][Math.floor(rn() * 4)]);
        edge(n => n !== 'h', '#3a2020', 2);
      } else if ('bjqu'.includes(c)) {
        const vert = c === 'q';
        for (let y = 0; y < TS; y++) for (let x = 0; x < TS; x++) b.px(ox + x, oy + y, ((c === 'b' || c === 'u') ? y : vert ? x : x) % 4 === 3 ? '#7a4f2a' : ((c === 'b' || c === 'u') ? x : y) % 7 === 0 ? '#a06c3c' : '#b98048');
      } else if (COURT[c]) {
        const pal = COURT[c];
        for (let y = 0; y < TS; y++) for (let x = 0; x < TS; x++) b.px(ox + x, oy + y, c === 'g' ? pal[(tx % 2)] : pal[rn() < 0.5 ? 0 : 1]);
      }
    }
    // Region-specific ground decoration, deterministic and separate from collision data.
    for(let ty=0;ty<H;ty++)for(let tx=0;tx<W;tx++){
      const c=at(tx,ty), x=tx*TS,y=ty*TS, k=(tx*37+ty*71)%11;
      if('.,TfeNdrnv'.includes(c)&&k<4){const col=tx>=100?'#b8c8a0':tx>=64?(ty<29?'#9ccdb9':'#aa7770'):tx<17?'#b9d5a0':'#a2d46d';b.px(x+4,y+5,col);b.px(x+5,y+4,col);b.px(x+11,y+11,col);}
      if('pBF'.includes(c)&&k===0){b.rect(x+3,y+3,3,1,'#eee8da');b.rect(x+11,y+11,2,1,'#a59a88');}
      if(c==='h'&&k<4)b.rect(x+3,y+7,7,1,'#ffd071');
    }
    // court markings
    COURTS.forEach(c => {
      const wl = c.t === 'a' ? '#2f6fb5' : c.t === 'k' ? '#f8efe2' : c.t === 'z' ? '#ffd23f' : c.t === 'x' ? '#ffe2a0' : '#f4fbff';
      const x0 = c.x * TS + 6, y0 = c.y * TS + 6, cw = c.w * TS - 12, ch = c.h * TS - 12;
      b.rect(x0, y0, cw, 1, wl); b.rect(x0, y0 + ch, cw + 1, 1, wl); b.rect(x0, y0, 1, ch, wl); b.rect(x0 + cw, y0, 1, ch, wl);
      b.rect(x0, y0 + 12, cw, 1, wl); b.rect(x0, y0 + ch - 12, cw, 1, wl);
      const q = Math.round(cw * 0.22);
      b.rect(x0 + q, y0 + 12, 1, ch - 24, wl); b.rect(x0 + cw - q, y0 + 12, 1, ch - 24, wl); b.rect(x0 + q, y0 + (ch >> 1), cw - 2 * q, 1, wl);
    });
    groundBuf = b;
    return b.tex();
  }

  // ---------- scene ----------
  const scene = new T3.Scene();
  scene.background = new T3.Color('#2d7a3e');
  scene.fog = new T3.Fog('#2d7a3e', 18, 38);
  // orthographic camera, tilted 60°: no perspective, so lines stay parallel and everything keeps its size, like a 2D
  // top-down game; view() sets the visible height in world units and the look-at point
  const cam = new T3.OrthographicCamera(-1, 1, 1, -1, 0.5, 260); cam.aspect = 1;
  const PITCH = 60 * Math.PI / 180, CD = 60;
  let viewH = 0;
  function view(h, x, y, z, pitch = PITCH) {
    if (Math.abs(h - viewH) > 1e-3 || cam.userData.a !== cam.aspect) { viewH = h; cam.userData.a = cam.aspect; cam.top = h / 2; cam.bottom = -h / 2; cam.left = -h / 2 * cam.aspect; cam.right = h / 2 * cam.aspect; cam.updateProjectionMatrix(); }
    cam.position.set(x, y + CD * Math.sin(pitch), z + CD * Math.cos(pitch)); cam.lookAt(x, y, z);
  }
  scene.add(new T3.HemisphereLight(0xffffff, 0x507a50, 0.85));
  const sun = new T3.DirectionalLight(0xfff3dc, 0.75); sun.position.set(-8, 16, 10); scene.add(sun);
  const shadowM = R.shadowMat();
  const blob = (x, z, s) => { const m = new T3.Mesh(new T3.PlaneGeometry(s, s * 0.55), shadowM); m.rotation.x = -Math.PI / 2; m.position.set(x, 0.02, z); scene.add(m); return m; };
  const add = (geo, mat, x, y, z) => { const m = new T3.Mesh(geo, mat); m.position.set(x, y, z); scene.add(m); return m; };
  const lam = c => new T3.MeshLambertMaterial({ color: c });
  let built = false, ground;
  let lavaGlow = null;
  const flags = [], waters = [], spray = [], pickups = [], ents = [], npcs = [], trail = [], glows = [];
  const BASE_BG = new T3.Color('#2d7a3e');
  let rain = null, rainAmt = 0, rainTo = 0;
  // ambience: dust puffs, critters, cloud shadows, rival "!" emote
  const fx = [], critters = [], clouds = [];
  let smokeT = 0, nightF = 0, bubbleK = '', bubbleT = 0, bang = null, bangT = 0, bangOn = null, dustT = 0;
  const seenRival = {};
  let player = null, follower = null, bubble, bubbleTx = {};

  function wallTex(B, front) {
    const w = Math.round((front ? B.w : B.h) * TS), h = Math.round(B.hgt * TS), b = new R.Buf(w, h);
    const Wc = R.rgb(B.wall), Wd = R.shade(Wc, -0.1), Tr = R.rgb(B.trim), Trd = R.shade(Tr, -0.3);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) b.px(x, y, B.arena ? (Math.floor(x / 12) % 2 ? Wc : Wd) : B.log ? (y % 5 === 4 ? R.shade(Wc, -0.3) : y % 5 === 0 ? R.shade(Wc, 0.15) : Wc) : y % 6 === 5 ? Wd : Wc);
    for(let y=5;y<h-4;y+=6)for(let x=4+(y%4)*3;x<w-2;x+=17)b.px(x,y,R.shade(Wc,0.16));
    b.rect(0, h - 4, w, 4, B.log ? '#6a5a4a' : '#8a8f9a'); b.rect(0, h - 4, w, 1, '#a8adb6'); b.rect(0, 0, w, 2, Tr);
    const win = (x, y) => { b.rect(x, y, 14, 12, Tr); b.rect(x + 2, y + 2, 10, 8, '#9ad8ff'); b.rect(x + 2, y + 2, 4, 2, '#e8f8ff'); b.rect(x + 6, y + 2, 2, 8, Tr); b.rect(x + 2, y + 6, 10, 1, Tr); };
    if (!front) { for (let x = 8; x < w - 14; x += 26) win(x, 10); return b.tex(); }
    if (B.arena) {
      for (let i = 0; i < 5; i++) {
        const ax = Math.round(w * (i + 0.5) / 5) - 9, isDoor = i === 2;
        b.rect(ax, h - 4 - 26, 18, 26, isDoor ? '#3b2a20' : '#1e4f82'); b.rect(ax + 2, h - 4 - 28, 14, 2, isDoor ? '#3b2a20' : '#1e4f82'); b.rect(ax - 1, h - 4 - 29, 20, 1, Tr);
        if (isDoor) { b.rect(ax + 8, h - 4 - 26, 2, 26, '#5a3e2a'); b.px(ax + 6, h - 16, '#ffd23f'); b.px(ax + 11, h - 16, '#ffd23f'); }
      }
      const sw = R.textW(B.sign, 2) + 10;
      b.rect((w - sw) >> 1, 6, sw, 16, Tr); b.rect(((w - sw) >> 1) + 1, 7, sw - 2, 14, Trd); R.text(b, B.sign, ((w - sw) >> 1) + 5, 9, '#ffffff', 2);
      return b.tex();
    }
    const dx = Math.round(w / 2 - 9);
    b.rect(dx - 2, h - 30, 22, 26, Tr); b.rect(dx, h - 28, 18, 24, '#8a5a32'); b.rect(dx + 8, h - 28, 2, 24, '#6e4424'); b.px(dx + 6, h - 16, '#ffd23f'); b.px(dx + 11, h - 16, '#ffd23f');
    if (w >= 90) for (const x of [8, w - 22]) { win(x, 12); b.rect(x - 1, 25, 16, 3, '#7a4a2a'); [2, 6, 10].forEach(k => { b.px(x + k, 24, '#ff7bb0'); b.px(x + k + 1, 23, '#ffd23f'); }); }
    else if (w >= 64) win(4, 12);
    if (B.sign) {
      const sw = R.textW(B.sign) + 8, sx = (w - sw) >> 1;
      b.rect(sx, 3, sw, 9, '#fdf6e3'); b.rect(sx, 3, sw, 1, Trd); b.rect(sx, 11, sw, 1, Trd); R.text(b, B.sign, sx + 4, 5, Trd);
    }
    return b.tex();
  }

  function build() {
    built = true;
    ground = new T3.Mesh(new T3.PlaneGeometry(W, H), new T3.MeshBasicMaterial({ map: paint() }));
    ground.rotation.x = -Math.PI / 2; ground.position.set(W / 2, 0, H / 2); scene.add(ground);
    const outside = new T3.Mesh(new T3.PlaneGeometry(200, 200), new T3.MeshBasicMaterial({ color: '#3f9a3a' }));
    outside.rotation.x = -Math.PI / 2; outside.position.set(W0 / 2 - 60, -0.04, H / 2 - 60); scene.add(outside);
    const sea = new T3.Mesh(new T3.PlaneGeometry(200, 200), new T3.MeshBasicMaterial({ color: '#2672c0' }));
    sea.rotation.x = -Math.PI / 2; sea.position.set(W0 + 100 - 6, -0.05, H / 2 + 40); scene.add(sea);
    const sea2 = sea.clone(); sea2.position.set(W0 / 2 + 40, -0.05, H + 100 - 3); scene.add(sea2);
    const sea3 = sea.clone(); sea3.position.set(W0 + 100, -0.05, -90); scene.add(sea3);

    // water sparkle overlays
    const spB = new R.Buf(32, 32), spR = R.seed(3);
    for (let k = 0; k < 7; k++) { const x = Math.floor(spR() * 30), y = Math.floor(spR() * 30); spB.rect(x, y, 2, 1, '#e6f6ff'); }
    const spT = spB.tex(true);
    // one mesh covers only the water cells (runs of 'w' and 'o'), so the glints never land on the islands
    const wmesh = (quads, dir) => {
      const ps = [], uv = [], ix = [];
      quads.forEach(([x, y, w, h]) => { const n = ps.length / 3; ps.push(x, 0, y, x + w, 0, y, x + w, 0, y + h, x, 0, y + h); uv.push(x / 2, -y / 2, (x + w) / 2, -y / 2, (x + w) / 2, -(y + h) / 2, x / 2, -(y + h) / 2); ix.push(n, n + 2, n + 1, n, n + 3, n + 2); });
      const g = new T3.BufferGeometry(); g.setAttribute('position', new T3.Float32BufferAttribute(ps, 3)); g.setAttribute('uv', new T3.Float32BufferAttribute(uv, 2)); g.setIndex(ix);
      const m = new T3.Mesh(g, new T3.MeshBasicMaterial({ map: Object.assign(spT.clone(), { needsUpdate: true }), transparent: true, opacity: 0.7, depthWrite: false })); m.position.y = 0.01; scene.add(m); waters.push({ m, dir });
    };
    const runs = ch => { const out = []; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (map[y][x] === ch) { let n = 1; while (x + n < W && map[y][x + n] === ch) n++; out.push([x, y, n, 1]); x += n; } return out; };
    wmesh(runs('w'), 1); wmesh(runs('o').concat([[36, H, 102, 24], [W, 0, 10, H], [58, -30, 80, 30]]), -1);

    // buildings
    const FACADE_AS = {"arena": [1.992, 0.355, 0.598, 24, 92], "acad": [1.731, 0.44], "lurdes": [0.793, 0.44], "cafe": [0.774, 0.19], "loja": [0.766, 0.44], "c2": [1.049, 0.44], "c3": [0.793, 0.44], "c4": [1.049, 0.44], "kiosk": [0.727, 0.55], "cabin": [1.049, 0.44], "pousada": [1.731, 0.44], "loja2": [0.766, 0.44], "casa5": [0.793, 0.44], "templo": [1.731, 0.44], "cha": [0.745, 0.6], "estadio": [1.992, 0.355, 0.598, 24, 92], "boutique": [0.766, 0.44], "hotel": [1.731, 0.44]}; // id: [width/height, name plate height (fraction) or null]
    function facade(B) {
      const [as, plateY, plateX = 0.5, plateH = B.id === 'cafe' ? 14 : 11, plateW = B.id === 'cafe' ? 44 : 0] = FACADE_AS[B.id], w = B.w + 0.3, h = Math.min(w / as, 0.87 * B.h + 3.4);
      B.cover = Math.max(0, (h - 0.87 * B.h) / 0.87) + 0.6;
      const cv = document.createElement('canvas'), img = new Image(), t = new T3.CanvasTexture(cv);
      t.magFilter = t.minFilter = T3.NearestFilter; t.generateMipmaps = false;
      img.onload = () => {
        const k = 4; cv.width = img.width * k; cv.height = img.height * k;
        const g = cv.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(img, 0, 0, cv.width, cv.height);
        if (B.sign && plateY != null) {
          // name plate under the roof line
          g.font = `bold ${Math.round(7.5 * k)}px monospace`; const tw = Math.max(g.measureText(B.sign).width + 8 * k, plateW * k), py = Math.round(cv.height * plateY);
          const px = cv.width * plateX - tw / 2; const big = plateH > 20; g.fillStyle = big ? '#e8f0ff' : '#1b2440'; g.fillRect(px, py, tw, plateH * k); if (big) { g.fillStyle = '#1d48c8'; g.fillRect(px + 2 * k, py + 2 * k, tw - 4 * k, (plateH - 4) * k); } g.fillStyle = B.trim; g.fillRect(px, py + (plateH - 1) * k, tw, k);
          g.fillStyle = '#ffffff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(B.sign, cv.width * plateX, py + plateH / 2 * k);
        }
        t.needsUpdate = true;
      };
      img.src = 'assets/hr/f_' + B.id + '.png';
      const m = new T3.MeshLambertMaterial({ map: t, alphaTest: 0.5 });
      const pl = new T3.Mesh(new T3.PlaneGeometry(w, h).translate(0, h / 2, 0), m);
      pl.rotation.x = -(Math.PI / 2 - PITCH); pl.position.set(B.x + B.w / 2, 0, B.y + B.h + 0.05); scene.add(pl);
      return m;
    }
    BLD.forEach(B => {
      const side = new T3.MeshLambertMaterial({ map: wallTex(B, false) }), top = lam(B.roof), front = new T3.MeshLambertMaterial({ map: wallTex(B, true) });
      const box = new T3.Mesh(new T3.BoxGeometry(B.w, B.hgt, B.h), [side, side, top, top, front, side]);
      // a house between the camera and the player fades out (see update)
      B.mats = [side, top, front]; B.fadeK = 1;
      box.position.set(B.x + B.w / 2, B.hgt / 2, B.y + B.h / 2); scene.add(box);
      if (FACADE_AS[B.id]) {
        // drawn facade (assets/hr/f_<id>.png): a plane facing the camera standing on the front edge; the box stays for the fade logic only
        box.visible = false; B.mats = [facade(B)];
      } else if (B.arena) {
        const rim = lam(B.trim);
        for (let i = 0; i < 16; i += 2) add(new T3.BoxGeometry(0.9, 0.5, 0.5), rim, B.x + i + 0.5, B.hgt + 0.25, B.y + B.h - 0.25);
        [['#ff5d4f', B.x + 1.5], ['#ffd23f', B.x + 8], ['#36c46e', B.x + B.w - 1.5]].forEach(([col, x]) => {
          add(new T3.CylinderGeometry(0.05, 0.05, 2.2, 6), lam('#dfe6ea'), x, B.hgt + 1.1, B.y + 1);
          const fl = add(new T3.PlaneGeometry(1.1, 0.6), new T3.MeshLambertMaterial({ color: col, side: T3.DoubleSide }), x + 0.55, B.hgt + 1.85, B.y + 1); flags.push(fl);
        });
      } else {
        const g = new T3.ConeGeometry(0.7071, 1, 4); g.rotateY(Math.PI / 4);
        const roofM = new T3.MeshLambertMaterial({ color: B.roof, flatShading: true }); B.mats.push(roofM);
        const roof = new T3.Mesh(g, roofM);
        const rh = B.straw ? 1.2 : Math.min(1.8, 0.9 + B.w * 0.11);
        // small eaves at the sides and front, so a head next to a house isn't hidden under the roof
        roof.scale.set(B.w + 0.16, rh, B.h + 0.5); roof.position.set(B.x + B.w / 2, B.hgt + rh / 2, B.y + B.h / 2 - 0.12); scene.add(roof);
        if (!B.straw) { const cm = lam('#9a5a44'); B.mats.push(cm); add(new T3.BoxGeometry(0.5, 0.9, 0.5), cm, B.x + B.w - 1.2, B.hgt + 0.9, B.y + 1.2); }
      }
      blob(B.x + B.w / 2 + 0.6, B.y + B.h + 0.2, B.w * 0.9);
    });

    buildRooms();

    // hedges and rocks (instanced)
    const hedgeT = (() => { const b = new R.Buf(16, 16), r = R.seed(9); for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) b.px(x, y, ['#3f9a3a', '#4aab42', '#368a33', '#5cbf4c'][Math.floor(r() * 4)]); return b.tex(); })();
    const cells = ch => { const out = []; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (map[y][x] === ch) out.push([x, y]); return out; };
    const hedges = cells('f'), mtx = new T3.Matrix4();
    const hedge = new T3.InstancedMesh(new T3.BoxGeometry(1, 0.8, 1), new T3.MeshLambertMaterial({ map: R.hr('hedge') }), hedges.length);
    hedges.forEach(([x, y], i) => { mtx.makeTranslation(x + 0.5, 0.4, y + 0.5); hedge.setMatrixAt(i, mtx); }); scene.add(hedge);
    const rocks = cells('r'), rr = R.seed(23), rockN = rocks.length * 2;
    const rock = new T3.InstancedMesh(new T3.IcosahedronGeometry(0.6, 0), new T3.MeshLambertMaterial({ color: '#ffffff', flatShading: true }), rockN);
    const q = new T3.Quaternion(), e = new T3.Euler(), sc = new T3.Vector3(), ps = new T3.Vector3(), col = new T3.Color();
    rocks.forEach(([x, y], i) => {
      for (let k = 0; k < 2; k++) {
        const s = 0.55 + rr() * 0.5; e.set(rr() * 3, rr() * 3, rr() * 3); q.setFromEuler(e); sc.set(s * (1 + rr() * 0.4), s * (0.8 + rr() * 0.6), s);
        ps.set(x + 0.3 + rr() * 0.4, s * 0.35, y + 0.3 + rr() * 0.4); mtx.compose(ps, q, sc); rock.setMatrixAt(i * 2 + k, mtx);
        rock.setColorAt(i * 2 + k, col.set(['#8f9a94', '#a3ada6', '#7b8680'][Math.floor(rr() * 3)]));
      }
    });
    // drawn rocks (one or two per rock cell) instead of the instanced stones
    rock.visible = false;
    const rockS = ['rock', 'rock2'].map(n => new T3.SpriteMaterial({ map: R.hr(n), alphaTest: 0.5 })), rs = R.seed(29);
    rocks.forEach(([x, y]) => { const k = Math.floor(rs() * 2), sz = 0.85 + rs() * 0.35, sp = new T3.Sprite(rockS[k]); sp.center.set(0.5, 0.05); sp.scale.set(sz * R.HR_AS[k ? 'rock2' : 'rock'], sz, 1); sp.position.set(x + 0.5, 0, y + 0.6); scene.add(sp); });
    scene.add(rock);

    // fountain, lamps, bridge rails, pier, umbrellas, boat, court nets
    const stoneM = lam('#cfc8ba');
    { const f = new T3.Sprite(new T3.SpriteMaterial({ map: R.hr('fountain'), alphaTest: 0.5 })); f.center.set(0.5, 0.12); f.scale.set(2.6 * R.HR_AS.fountain, 2.6, 1); f.position.set(32, 0, 24.6); scene.add(f); }
    const sq = R.squareTex();
    for (let i = 0; i < 12; i++) { const s = new T3.Sprite(new T3.SpriteMaterial({ map: sq, color: '#cfeeff' })); s.scale.set(0.09, 0.09, 1); scene.add(s); spray.push({ s, t: i / 12, a: i * 2.1 }); }
    const woodM = lam('#8a5a32'), lampM = lam('#2b3a4a'), glowM = new T3.MeshBasicMaterial({ color: '#fff2b0' }); glowM.userData.noTint = true;
    const lampS = new T3.SpriteMaterial({ map: R.hr('lamp'), alphaTest: 0.5 });
    const glowS = new T3.SpriteMaterial({ map: R.glowTex(), blending: T3.AdditiveBlending, transparent: true, depthWrite: false, opacity: 0 }); glowS.userData.noTint = true;
    [30.95, 33.05].forEach(x => { add(new T3.BoxGeometry(0.12, 0.12, 2.2), woodM, x, 0.55, 12); [10.95, 12, 13.05].forEach(z => add(new T3.BoxGeometry(0.16, 0.6, 0.16), woodM, x, 0.3, z)); });
    for (let x = 56; x <= 63; x += 1.5) [41.9, 44.1].forEach(z => add(new T3.BoxGeometry(0.18, 0.9, 0.18), woodM, x, 0.2, z));
    for (let x = 68; x <= 72.5; x += 1.5) [43.9, 46.1].forEach(z => add(new T3.BoxGeometry(0.18, 0.9, 0.18), woodM, x, 0.2, z));
    [83.95, 86.05].forEach(x => { add(new T3.BoxGeometry(0.12, 0.12, 4.2), woodM, x, 0.55, 29); [27, 28.4, 29.6, 31].forEach(z => add(new T3.BoxGeometry(0.16, 0.6, 0.16), woodM, x, 0.3, z)); });
    [11.95, 14.05].forEach(z => { add(new T3.BoxGeometry(4.2, 0.12, 0.12), woodM, 102, 0.55, z); [100, 101.4, 102.6, 104].forEach(x => add(new T3.BoxGeometry(0.16, 0.6, 0.16), woodM, x, 0.3, z)); });
    // the volcano of Ilha Brasa: a cone over the lava pool, glowing crater
    const lavaM = new T3.MeshBasicMaterial({ color: '#ff7a2a' }); lavaM.userData.noTint = true;
    add(new T3.CylinderGeometry(1.1, 3.4, 4.2, 9, 1, true), new T3.MeshLambertMaterial({ color: '#5a4446', flatShading: true }), 95.5, 2.1, 36);
    add(new T3.CylinderGeometry(1.05, 1.05, 0.1, 9), lavaM, 95.5, 4.1, 36);
    const lavaS = new T3.SpriteMaterial({ map: R.glowTex(), color: '#ff8a3a', blending: T3.AdditiveBlending, transparent: true, depthWrite: false, opacity: 0.5 }); lavaS.userData.noTint = true;
    [[95.5, 4.4, 36, 3], [94.5, 0.4, 38.2, 1.8], [97, 0.4, 34.5, 1.6]].forEach(([x, y, z, k]) => { const g = new T3.Sprite(lavaS); g.scale.set(k, k, 1); g.position.set(x, y, z); scene.add(g); });
    lavaGlow = lavaS;
    // a stone fountain and gold statues for Ilha Coroa
    { const f = new T3.Sprite(new T3.SpriteMaterial({ map: R.hr('fountain'), alphaTest: 0.5 })); f.center.set(0.5, 0.12); f.scale.set(2.6 * R.HR_AS.fountain, 2.6, 1); f.position.set(115, 0, 32.2); scene.add(f); }
    [[112.5, 26.5], [117.5, 26.5]].forEach(([x, z]) => { const s = new T3.Sprite(new T3.SpriteMaterial({ map: R.hr('trophy2'), alphaTest: 0.5 })); s.center.set(0.5, 0.03); s.scale.set(1.9 * R.HR_AS.trophy2, 1.9, 1); s.position.set(x, 0, z + 0.4); scene.add(s); });
    [[25.6, 21.6], [38.4, 21.6], [25.6, 26.4], [21.4, 9.6], [42.6, 9.6], [17.6, 34.6], [45.4, 34.6], [30.4, 44.6], [11.4, 27.6], [52.6, 28.4],
      [74.6, 43.4], [83.4, 41.6], [86.6, 46.6], [96.6, 43.4], [83.4, 14.6], [86.6, 10.6], [76, 11.4], [97, 11.4],
      [112.4, 11], [117.6, 11], [112.4, 22], [117.6, 22], [112.4, 38.5], [117.6, 38.5], [106, 25.2], [124, 25.2]].forEach(([x, z]) => { { const l = new T3.Sprite(lampS); l.center.set(0.5, 0.02); l.scale.set(2.3 * R.HR_AS.lamp, 2.3, 1); l.position.set(x, 0, z); scene.add(l); } blob(x, z, 0.6); const g = new T3.Sprite(glowS); g.scale.set(1.5, 1.5, 1); g.position.set(x, 1.9, z); scene.add(g); glows.push(g); });
    rain = R.makeRain(scene);
    buildAmbience();
    const ur = R.seed(41), umbS = new T3.SpriteMaterial({ map: R.hr('umbrella'), alphaTest: 0.5 });
    [[47.5, 40], [50.5, 42.5], [53.5, 40.5], [47, 46], [52, 47.5], [55.5, 45], [48.5, 23.5], [55.5, 24]].forEach(([x, z], i) => {
      const cc = ['#ff5d4f', '#ffd23f', '#3aa0ff', '#36c46e'][i % 4];
      { const u = new T3.Sprite(umbS); u.center.set(0.5, 0.03); u.scale.set(2.2 * R.HR_AS.umbrella, 2.2, 1); u.position.set(x, 0, z); scene.add(u); ur(); }
      { // striped beach towel with a fringe
        const tb = new R.Buf(10, 20); tb.rect(0, 0, 10, 20, '#ffffff'); for (let k = 1; k < 19; k += 4) tb.rect(0, k, 10, 2, cc); tb.rect(0, 0, 10, 1, '#e8e2d0'); tb.rect(0, 19, 10, 1, '#e8e2d0'); tb.rect(0, 0, 1, 20, cc); tb.rect(9, 0, 1, 20, cc);
        const tw = add(new T3.PlaneGeometry(0.75, 1.5), new T3.MeshBasicMaterial({ map: tb.tex() }), x + 0.9, 0.03, z + 0.4); tw.rotation.x = -Math.PI / 2; }
      blob(x + 0.4, z + 0.3, 1.8);
    });
    const mkBoat = (bx, bz) => {
    const boat = new T3.Group();
    { // drawn sailboat: outlined sails, mast, white hull with a red stripe and foam at the waterline
      const b = new R.Buf(48, 52), K = '#1b2440';
      for (let y = 2; y < 36; y++) {
        const l = Math.round((y - 2) * 0.55), r = Math.round((y - 6) * 0.42);
        for (let x = 0; x <= l; x++) b.px(23 - x, y, x === l || y === 35 ? K : x > l - 4 ? '#e4d6b4' : y > 22 && y < 27 ? '#f2503c' : '#fff8e6');
        if (y > 6) for (let x = 0; x <= r; x++) b.px(27 + x, y, x === r || y === 35 ? K : x > r - 3 ? '#a9c9ee' : '#dcecff');
      }
      b.rect(24, 0, 3, 40, K); b.rect(25, 1, 1, 39, '#b07a45');
      for (let y = 38; y < 49; y++) { const a = 3 + Math.floor((y - 38) * 0.8), z = 45 - Math.floor((y - 38) * 0.6); b.rect(a, y, z - a, 1, y === 38 || y === 48 ? K : y < 41 ? '#c98a4e' : y < 44 ? '#ffffff' : y < 46 ? '#f2503c' : '#cfd8ea'); b.px(a, y, K); b.px(z - 1, y, K); }
      b.rect(6, 49, 36, 1, '#e6f6ff'); b.rect(2, 50, 14, 1, '#bfe6ff'); b.rect(24, 50, 20, 1, '#bfe6ff');
      const s = new T3.Sprite(new T3.SpriteMaterial({ map: b.tex(), alphaTest: 0.5 })); s.center.set(0.5, 0.05); s.scale.set(3.4, 3.7, 1); boat.add(s);
    }
    boat.position.set(bx, 0, bz); scene.add(boat); flags.push(boat);
    };
    mkBoat(60.5, 47); mkBoat(66.6, 46.8);
    const nb = new R.Buf(2, 2); nb.px(0, 0, '#12202a'); nb.px(1, 1, '#12202a');
    const netT = nb.tex(true);
    COURTS.forEach(c => {
      const t = netT.clone(); t.needsUpdate = true; t.repeat.set(c.h * 6, 3);
      const n = add(new T3.PlaneGeometry(c.h - 0.6, 0.5), new T3.MeshBasicMaterial({ map: t, alphaTest: 0.5, side: T3.DoubleSide }), c.x + c.w / 2, 0.25, c.y + c.h / 2);
      n.rotation.y = Math.PI / 2;
      add(new T3.BoxGeometry(0.05, 0.05, c.h - 0.6), new T3.MeshBasicMaterial({ color: '#ffffff' }), c.x + c.w / 2, 0.5, c.y + c.h / 2);
      [c.y + 0.3, c.y + c.h - 0.3].forEach(z => add(new T3.CylinderGeometry(0.04, 0.04, 0.55, 6), lampM, c.x + c.w / 2, 0.27, z));
    });

    // plants
    // high-res trees from the art pack; each material remembers its width/height so sprites keep the drawing's shape
    const mats = names => names.map(n => { const m = new T3.SpriteMaterial({ map: R.hr(n), alphaTest: 0.5 }); m.userData.as = R.HR_AS[n]; return m; });
    const treeM = mats(['tree', 'tree2', 'tree3', 'tree4', 'cherry2', 'tree5']), pineM = mats(['pine', 'pine2']), palmM = mats(['palm', 'palm2']);
    const tr = R.seed(17);
    const plant = (m, x, y, sx, sy, sh) => { const s = new T3.Sprite(m); s.center.set(0.5, 0.02); sy *= 1.12; if (m.userData.as) sx = sy * m.userData.as; s.scale.set(sx, sy, 1); s.position.set(x, 0, y); scene.add(s); if (sh) blob(x, y - 0.05, sx * 0.8); };
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const c = map[y][x];
      if (c === 'T') plant(treeM[Math.floor(tr() * 6)], x + 0.5, y + 0.75, 2.3, 2.35, true);
      if (c === 'N') plant(pineM[Math.floor(tr() * 2)], x + 0.5, y + 0.8, 1.8, 2.75, true);
      if (c === 'P') plant(palmM[Math.floor(tr() * 2)], x + 0.5, y + 0.75, 2.8, 2.9, true);
    }
    for (let x = -2; x < 58; x++) for (const y of [-2, -1]) plant(treeM[Math.floor(tr() * 6)], x + 0.5, y + 0.75, 2, 2.4, false);
    for (let x = -2; x < 36; x++) for (const y of [H, H + 1]) plant(treeM[Math.floor(tr() * 6)], x + 0.5, y + 0.75, 2, 2.4, false);
    for (let y = 0; y < H; y++) for (const x of [-2, -1]) plant((y > 13 ? pineM : treeM)[0], x + 0.5, y + 0.75, y > 13 ? 1.6 : 2, y > 13 ? 2.6 : 2.4, false);

    ['talk', 'rival', 'shop'].forEach(k => { bubbleTx[k] = R.bubbleTex(k); });
    bubble = new T3.Sprite(new T3.SpriteMaterial({ map: bubbleTx.talk, alphaTest: 0.5 })); bubble.scale.set(0.8, 0.74, 1); bubble.visible = false; scene.add(bubble);
  }

  // ---------- characters ----------
  // interiors: floor, three walls, a low front wall with the door gap, furniture and a chest with a lid
  const chests = {};
  function buildRooms() {
    const dark = new T3.Mesh(new T3.PlaneGeometry(ROOMS.length * 24 + 60, 60), new T3.MeshBasicMaterial({ color: '#17120e' }));
    dark.rotation.x = -Math.PI / 2; dark.position.set(RX + ROOMS.length * 12, -0.03, 18); dark.userData.noTint = true; scene.add(dark);
    // a dark curtain behind the rooms so nothing of the outside shows above the back walls
    const back = new T3.Mesh(new T3.PlaneGeometry(ROOMS.length * 24 + 60, 40), new T3.MeshBasicMaterial({ color: '#17120e', fog: false }));
    back.position.set(RX + ROOMS.length * 12, 20, 7.9); back.userData.noTint = true; scene.add(back);
    dark.material.fog = false;
    const nt = m => { m.userData.noTint = true; return m; };
    const box = (w, h, d, mat, x, y, z) => { const m = add(new T3.BoxGeometry(w, h, d), mat, x, y, z); m.userData.noTint = true; return m; };
    ROOMS.forEach(r => {
      const B = r.B, hgt = 2.3;
      // floor: wooden planks (houses, inns, shops) or tiles (café, gym, temple)
      const fb = new R.Buf(16, 16), tiles = ['cafe', 'acad', 'temple'].includes(r.kind), base = R.rgb(tiles ? (r.kind === 'temple' ? '#a8b8ae' : r.kind === 'acad' ? '#b8bcc8' : '#d0c4ae') : '#c08a52');
      for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) fb.px(x, y, tiles ? (x % 8 === 7 || y % 8 === 7 ? R.shade(base, -0.3) : ((x >> 3) + (y >> 3)) % 2 ? base : R.shade(base, -0.14)) : y % 4 === 3 ? R.shade(base, -0.25) : (x + (y >> 2) * 5) % 16 === 0 ? R.shade(base, -0.18) : R.shade(base, ((x * 7 + y * 3) % 5) * 0.01));
      const ft = fb.tex(true); ft.repeat.set(r.rw - 2, r.rh - 1);
      const floor = new T3.Mesh(new T3.PlaneGeometry(r.rw - 2, r.rh - 1), nt(new T3.MeshLambertMaterial({ map: ft })));
      floor.rotation.x = -Math.PI / 2; floor.position.set(r.ox + r.rw / 2, 0.01, r.oz + (r.rh - 1) / 2 + 0.5); floor.userData.noTint = true; scene.add(floor);
      const wb = new R.Buf(r.rw * 16, 37), Wc = R.rgb(B.wall);
      for (let y = 0; y < 37; y++) for (let x = 0; x < r.rw * 16; x++) wb.px(x, y, y > 30 ? R.shade(Wc, -0.35) : y % 8 === 7 ? R.shade(Wc, -0.08) : Wc);
      wb.rect(0, 0, r.rw * 16, 2, B.trim);
      for (let x = 30; x < r.rw * 16 - 40; x += 56) { wb.rect(x, 8, 16, 13, B.trim); wb.rect(x + 2, 10, 12, 9, '#9ad8ff'); wb.rect(x + 2, 10, 4, 2, '#e8f8ff'); wb.rect(x + 7, 10, 2, 9, B.trim); }
      const wallM = nt(new T3.MeshLambertMaterial({ map: wb.tex() })), sideM = nt(new T3.MeshLambertMaterial({ color: new T3.Color(B.wall).multiplyScalar(0.62) }));
      box(r.rw, hgt, 1, wallM, r.ox + r.rw / 2, hgt / 2, r.oz + 0.5);
      box(1, hgt, r.rh, sideM, r.ox + 0.5, hgt / 2, r.oz + r.rh / 2);
      box(1, hgt, r.rh, sideM, r.ox + r.rw - 0.5, hgt / 2, r.oz + r.rh / 2);
      const lowM = nt(lam(B.trim)), fy = r.oz + r.rh - 0.5;
      box(r.door - r.ox - 1, 0.35, 1, lowM, (r.ox + 1 + r.door) / 2, 0.175, fy);
      box(r.ox + r.rw - 1 - r.door - 1, 0.35, 1, lowM, (r.door + 1 + r.ox + r.rw - 1) / 2, 0.175, fy);
      const mat = add(new T3.PlaneGeometry(0.9, 0.7), nt(lam('#b5523b')), r.door + 0.5, 0.02, fy); mat.rotation.x = -Math.PI / 2; mat.userData.noTint = true;
      r.furn.forEach(f => furnish(f, box, B));
      // chest: base and a lid hinged at the back
      const cx = r.chest.x + 0.5, cz = r.chest.y + 0.55, wood = nt(lam('#8a5a32')), gold = nt(lam('#ffd23f'));
      box(0.8, 0.42, 0.55, wood, cx, 0.21, cz); box(0.82, 0.06, 0.57, gold, cx, 0.3, cz);
      const lid = new T3.Group(); lid.position.set(cx, 0.42, cz - 0.275); scene.add(lid);
      const l1 = new T3.Mesh(new T3.BoxGeometry(0.82, 0.16, 0.57), wood); l1.position.set(0, 0.08, 0.285); lid.add(l1);
      const l2 = new T3.Mesh(new T3.BoxGeometry(0.14, 0.1, 0.08), gold); l2.position.set(0, 0.06, 0.58); lid.add(l2);
      l1.userData.noTint = l2.userData.noTint = true;
      chests[r.id] = lid;
    });
  }
  function furnish(f, box, B) {
    const cx = f.x + f.w / 2, cz = f.y + f.h / 2, L = c => { const m = lam(c); m.userData.noTint = true; return m; };
    if (f.k === 'bed') { box(f.w * 0.9, 0.35, f.h * 0.95, L('#f4f0e8'), cx, 0.18, cz); box(f.w * 0.92, 0.12, f.h * 0.6, L(B.roof), cx, 0.4, cz + f.h * 0.18); box(f.w * 0.7, 0.14, 0.35, L('#ffffff'), cx, 0.42, f.y + 0.3); box(f.w * 0.95, 0.7, 0.1, L('#8a5a32'), cx, 0.35, f.y + 0.05); }
    else if (f.k === 'table') { box(f.w * 0.85, 0.08, f.h * 0.75, L('#a8703e'), cx, 0.62, cz); box(0.12, 0.58, 0.12, L('#7a4a2a'), cx, 0.29, cz); box(0.35, 0.12, 0.25, L('#ffffff'), cx + 0.1, 0.72, cz - 0.05); }
    else if (f.k === 'shelf' || f.k === 'rack') {
      box(f.w * 0.95, 1.7, 0.5, L('#8a5a32'), cx, 0.85, f.y + 0.3);
      const cols = f.k === 'rack' ? ['#3a3a4a', '#5a5a6a', '#3a3a4a'] : ['#ff5d4f', '#3aa0ff', '#ffd23f', '#36c46e', '#a05ad8'];
      for (let row = 0; row < 3; row++) for (let i = 0; i < f.w * 3; i++) box(0.22, 0.3, 0.2, L(cols[(i + row) % cols.length]), f.x + 0.2 + i * 0.32, 0.45 + row * 0.5, f.y + 0.5);
    }
    else if (f.k === 'counter') { box(f.w * 0.98, 0.9, f.h * 0.8, L(B.trim), cx, 0.45, cz); box(f.w, 0.08, f.h * 0.9, L('#f4f0e8'), cx, 0.92, cz); }
    else if (f.k === 'bench') { box(f.w * 0.9, 0.3, 0.5, L('#3a3a4a'), cx, 0.35, cz); box(0.1, 1.2, 0.1, L('#9aa0aa'), f.x + 0.2, 0.6, cz); box(0.1, 1.2, 0.1, L('#9aa0aa'), f.x + f.w - 0.2, 0.6, cz); box(f.w * 0.95, 0.06, 0.06, L('#9aa0aa'), cx, 1.15, cz); box(0.12, 0.32, 0.32, L('#2a2a2a'), f.x + 0.15, 1.15, cz); box(0.12, 0.32, 0.32, L('#2a2a2a'), f.x + f.w - 0.15, 1.15, cz); }
    else if (f.k === 'plant') { box(0.4, 0.4, 0.4, L('#c8643c'), cx, 0.2, cz); const c = add(new T3.ConeGeometry(0.4, 1, 6), L('#36a04a'), cx, 0.9, cz); c.userData.noTint = true; }
    else if (f.k === 'statue') { box(1.2, 0.5, 0.8, L('#9aa8a0'), cx, 0.25, cz); box(0.6, 1.3, 0.5, L('#c8d4cc'), cx, 1.15, cz); const h = add(new T3.SphereGeometry(0.28, 8, 6), L('#c8d4cc'), cx, 2, cz); h.userData.noTint = true; }
    else if (f.k === 'candle') { box(0.3, 0.8, 0.3, L('#6a5a4a'), cx, 0.4, cz); box(0.12, 0.25, 0.12, L('#fff6e0'), cx, 0.92, cz); const g = add(new T3.SphereGeometry(0.08, 6, 4), L('#ffd23f'), cx, 1.1, cz); g.userData.noTint = true; }
    else if (f.k === 'rug' || f.k === 'mat') { const m = add(new T3.PlaneGeometry(f.w - 0.2, f.h - 0.2), L(f.k === 'mat' ? '#3a7bd5' : B.trim), cx, 0.015, cz); m.rotation.x = -Math.PI / 2; m.material.transparent = true; m.material.opacity = 0.75; m.userData.noTint = true; }
  }
  function buildAmbience() {
    const sq = R.squareTex();
    for (let i = 0; i < 60; i++) { const sp = new T3.Sprite(new T3.SpriteMaterial({ map: sq, transparent: true, depthWrite: false })); sp.visible = false; scene.add(sp); fx.push({ s: sp, life: 0 }); }
    const rn = R.seed(77);
    const BF = ['#ffd23f', '#ff9de2', '#ffffff', '#7ad8ff', '#ff8a3d'];
    [[28, 23], [36, 24], [22, 31], [41, 31], [25, 44], [41, 46], [6, 41], [33, 29]].forEach(([x, y], i) => {
      const c = BF[i % BF.length], tex = [R.butterflyTex(c, true), R.butterflyTex(c, false)];
      const m = new T3.SpriteMaterial({ map: tex[0], alphaTest: 0.5 }), sp = new T3.Sprite(m); sp.scale.set(0.32, 0.23, 1); scene.add(sp);
      critters.push({ k: 'bf', s: sp, tex, hx: x, hy: y, ph: rn() * 9, sp: 0.6 + rn() * 0.5 });
    });
    const gt = [R.gullTex(true), R.gullTex(false)];
    [[53, 36, 5], [57, 22, 4], [52, 47, 6], [60, 30, 3.5], [44, 8, 5]].forEach(([x, y, r], i) => {
      const sp = new T3.Sprite(new T3.SpriteMaterial({ map: gt[0], alphaTest: 0.5 })); sp.scale.set(0.6, 0.27, 1); scene.add(sp);
      critters.push({ k: 'gull', s: sp, tex: gt, hx: x, hy: y, r, ph: i * 1.7, sp: 0.35 + rn() * 0.2 });
    });
    const lt = [R.leafTex('#e8a040'), R.leafTex('#c8d860'), R.leafTex('#d86a3a')];
    for (let i = 0; i < 10; i++) { const sp = new T3.Sprite(new T3.SpriteMaterial({ map: lt[i % 3], alphaTest: 0.5 })); sp.scale.set(0.16, 0.12, 1); scene.add(sp); critters.push({ k: 'leaf', s: sp, x: 1 + rn() * 15, y: 14 + rn() * 40, z: rn() * 3, ph: rn() * 9 }); }
    const gm = new T3.SpriteMaterial({ map: R.glowTex(), blending: T3.AdditiveBlending, transparent: true, depthWrite: false, color: '#d8ff7a' }); gm.userData.noTint = true;
    [[24, 46], [27, 50], [38, 48], [10, 46], [13, 49], [6, 38], [20, 33], [44, 33], [34, 23], [29, 30], [8, 44], [42, 41], [23, 52], [12, 31]].forEach(([x, y]) => {
      const sp = new T3.Sprite(gm); sp.scale.set(0.42, 0.42, 1); scene.add(sp); critters.push({ k: 'fly', s: sp, hx: x, hy: y, ph: rn() * 9 });
    });
    const cm = new T3.MeshBasicMaterial({ map: R.shadowTex(), transparent: true, opacity: 0.16, depthWrite: false });
    for (let i = 0; i < 5; i++) { const m = new T3.Mesh(new T3.PlaneGeometry(11, 6.5), cm); m.rotation.x = -Math.PI / 2; m.position.set(rn() * W, 0.05, 8 + rn() * (H - 12)); scene.add(m); clouds.push(m); }
    bang = new T3.Sprite(new T3.SpriteMaterial({ map: R.bangTex(), alphaTest: 0.5 })); bang.visible = false; scene.add(bang);
  }
  function puff(x, y, c, n = 3) {
    for (let i = 0; i < n; i++) {
      const p = fx.find(q => q.life <= 0); if (!p) return;
      Object.assign(p, { x: x + R.rnd(-0.15, 0.15), y: y + R.rnd(-0.05, 0.1), z: 0.05, vx: R.rnd(-0.4, 0.4), vz: R.rnd(0.3, 0.8), life: 0.45 + Math.random() * 0.25 });
      p.s.material.color.set(c); p.s.visible = true;
    }
  }
  const GROUND = { s: '#f6e8c0', a: '#f6e8c0', '=': '#ecdcb0', p: '#e4dccb', c: '#bfe8f2', g: '#cfe8a0', m: '#c8c0f0', '.': '#cfe8a0', ',': '#cfe8a0', d: '#a8d088', e: '#a8d088', k: '#efb08a', j: '#c89a6a', b: '#c89a6a' };
  function ambience(dt) {
    for (const p of fx) {
      if (p.life <= 0) continue;
      p.life -= dt; p.x += p.vx * dt; p.z += p.vz * dt; p.vz -= (p.z > 3 ? 0.6 : 1.2) * dt;
      if (p.life <= 0) { p.s.visible = false; continue; }
      p.s.position.set(p.x, Math.max(0.03, p.z), p.y); const k = Math.min(1, p.life * 2.5); p.s.scale.setScalar(p.z > 3 ? 0.4 + (1.6 - p.life) * 0.5 : 0.16 + (1 - k) * 0.2); p.s.material.opacity = k * 0.8;
    }
    const day = 1 - nightF, wet = rainAmt;
    for (const c of critters) {
      if (c.k === 'bf') {
        c.s.visible = day > 0.4 && wet < 0.5;
        if (!c.s.visible) continue;
        const a = t * c.sp + c.ph;
        c.s.position.set(c.hx + Math.sin(a) * 1.6 + Math.sin(a * 2.3) * 0.4, 0.55 + Math.abs(Math.sin(a * 3.1)) * 0.5, c.hy + Math.cos(a * 0.8) * 1.1);
        c.s.material.map = c.tex[Math.floor(t * 9 + c.ph) % 2];
      } else if (c.k === 'gull') {
        c.s.visible = day > 0.3;
        if (!c.s.visible) continue;
        const a = t * c.sp + c.ph;
        c.s.position.set(c.hx + Math.cos(a) * c.r, 4.2 + Math.sin(a * 2) * 0.3, c.hy + Math.sin(a) * c.r * 0.6);
        c.s.material.map = c.tex[Math.sin(t * 5 + c.ph) > 0.2 ? 0 : 1];
      } else if (c.k === 'leaf') {
        c.z -= dt * 0.5; if (c.z < 0) { c.z = 2.5 + Math.random(); c.x = 1 + Math.random() * 15; c.y = 14 + Math.random() * 40; }
        c.s.position.set(c.x + Math.sin(t * 1.7 + c.ph) * 0.5, c.z, c.y); c.s.material.rotation = Math.sin(t * 3 + c.ph);
      } else if (c.k === 'fly') {
        const a = t * 0.7 + c.ph, k = Math.max(0, nightF - 0.3) / 0.7 * (0.5 + 0.5 * Math.sin(t * 4 + c.ph * 3));
        c.s.visible = k > 0.02; c.s.material.opacity = k;
        c.s.position.set(c.hx + Math.sin(a) * 1.4, 0.5 + Math.sin(a * 1.9) * 0.35, c.hy + Math.cos(a * 1.3) * 1);
      }
    }
    if ((smokeT -= dt) <= 0) { smokeT = 0.35; const p = fx.find(q => q.life <= 0); if (p && Math.abs(player ? player.x - 95 : 99) < 22) { Object.assign(p, { x: 95.5 + R.rnd(-0.3, 0.3), y: 36, z: 4.3, vx: R.rnd(-0.1, 0.3), vz: 1.6, life: 1.6 }); p.s.material.color.set(nightF > 0.5 ? '#8a6a6a' : '#b8aaa8'); p.s.visible = true; } }
    for (const m of clouds) { m.position.x += dt * (0.5 + wet * 0.6); m.position.z += dt * 0.12; if (m.position.x > W + 8) { m.position.x = -8; m.position.z = 8 + Math.random() * (H - 12); } if (m.position.z > H) m.position.z = 6; m.material.opacity = 0.16 * day + wet * 0.08; }
  }
  const signTx = () => (signTx.t = signTx.t || R.signTex());
  // People and signs stand upright (a vertical plane facing the camera's side) rather than as camera-facing sprites:
  // a sprite leans back with the camera and its head went into the wall when someone stood by a house.
  // The camera looks down at 60°, so the plane is stretched by UP to keep the same look on screen.
  const UP = 0.95 / Math.cos(PITCH), CH = 1.75, PERSON = new T3.PlaneGeometry(1, 1).translate(0, 0.45, 0), SIGNP = new T3.PlaneGeometry(1, 1).translate(0, 0.48, 0);
  function ent(look, x, y, dir, ghost) {
    const e = { look, x, y, dir: dir || 'down', walk: 0, mv: false };
    if (ghost) {
      // an invisible thing you can talk to (a chest, a bed)
      e.sign = true; e.ghost = true;
      e.spr = new T3.Object3D();
    } else if (look) {
      e.tex = R.charCache(look);
      e.spr = new T3.Mesh(PERSON, new T3.MeshBasicMaterial({ map: e.tex.walk[e.dir][0], alphaTest: 0.5 }));
      e.spr.scale.set(CH * (e.tex.k || 1), CH * (e.tex.k || 1) * UP, 1);
      e.sh = blob(x, y, 0.8);
    } else {
      e.sign = true;
      e.spr = new T3.Mesh(SIGNP, new T3.MeshBasicMaterial({ map: signTx(), alphaTest: 0.5 }));
      e.spr.scale.set(1.1, 1.1 * UP, 1);
    }
    scene.add(e.spr); ents.push(e);
    return e;
  }
  const dirOf = (dx, dy) => (Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up');
  const FACE = { down: [0, 1], up: [0, -1], right: [1, 0], left: [-1, 0] };
  function blocked(x, y, self) {
    const r = 0.3;
    for (const [dx, dy] of [[-r, -0.15], [r, -0.15], [-r, 0.18], [r, 0.18]]) if (solid(x + dx, y + dy)) return true;
    // keep a little more room beside house walls: the drawn body is wider than the feet
    if (x < RX - 4) for (const [dx, dy] of [[-0.42, -0.1], [0.42, -0.1], [-0.42, 0.18], [0.42, 0.18]]) if (at(Math.floor(x + dx), Math.floor(y + dy)) === 'B') return true;
    for (const n of npcs) if (n !== self && !n.hidden && Math.hypot(n.x - x, n.y - y) < (n.sign ? 0.5 : 0.62)) return true;
    return false;
  }
  const STEP = [1, 3, 0, 4, 2, 4, 0, 3];
  function setFrame(e) {
    let lift = 0;
    if (!e.sign) {
      const ph = Math.floor(e.walk * 9.2) % 8, f = e.mv ? STEP[ph] : 0;
      e.spr.material.map = e.tex.walk[e.dir][f];
      e.sh.position.set(e.x, 0.02, e.y);
      if (e.mv) { lift = Math.abs(Math.sin(e.walk * 5.2 * Math.PI / 2)) * 0.065; e.spr.scale.set(CH * (e.tex.k || 1) * (1 - lift * 0.25), CH * (e.tex.k || 1) * UP * (1 + lift * 0.25), 1); }
      else { const br = Math.sin(t * 2.6 + e.x * 1.3) * 0.022; e.spr.scale.set(CH * (e.tex.k || 1) * (1 - br * 0.5), CH * (e.tex.k || 1) * UP * (1 + br), 1); }
      e.sh.scale.setScalar(1 - lift * 2);
    }
    e.spr.position.set(e.x, lift, e.y);
    e.spr.visible = !e.hidden && !e.ghost; if (e.sh) e.sh.visible = !e.hidden;
  }
  const REGION = { north: 'Arena Ciano', mountain: 'Pico Ventania', beach: 'Praia Coral', meadow: 'Campo do Lago', village: 'Vila Raquete', brasa: 'Ilha Brasa', nevoa: 'Ilha Névoa', coroa: 'Ilha Coroa', casa: '' };
  const regionAt = (x, y) => (x >= RX - 4 ? 'casa' : x >= 64 ? (x >= 100 ? 'coroa' : y < 28.5 ? 'nevoa' : 'brasa') : y < 11 ? 'north' : x < 17 ? 'mountain' : x >= 46 ? 'beach' : y >= 45 ? 'meadow' : 'village');
  let fogK = 0, camX = 22, camY = 22, aspectK = 1, t = 0, target = null, region = null, onRegion = null, onPickup = null, onDoor = null;
  const camGoal = () => { const r = player.x >= RX - 4 && roomOf(player.x); return r ? [r.ox + r.rw / 2, r.oz + r.rh / 2 + 0.2] : [R.clamp(player.x, 9, W - 7), R.clamp(player.y, 4, H - 4)]; };

  return {
    scene, cam, W, H, map, BLD, REGION, regionAt, ROOM, RX,
    inside: () => !!player && player.x >= RX - 4,
    // put someone or something in a room, in room cells (1,1 is the back left corner of the floor)
    roomXY: (id, x, y) => ({ x: ROOM[id].ox + x, y: ROOM[id].oz + y }),
    chestXY: id => ({ x: ROOM[id].chest.x + 0.5, y: ROOM[id].chest.y + 0.5 }),
    setChest(id, open) { const l = chests[id]; if (l) l.rotation.x = open ? -1.9 : 0; },
    enterRoom(id) { const r = ROOM[id]; this.place(r.door + 0.5, r.oz + r.rh - 1.5, 'up'); },
    exitRoom(id) { const B = ROOM[id].B; this.place(B.x + B.w / 2, B.y + B.h + 0.55, 'down'); },
    // reserve story spots before vegetation is scattered, then build the scene
    init(look, partnerLook, defs, items, cbs) {
      defs.forEach(d => keep(Math.floor(d.x), Math.floor(d.y)));
      items.forEach(p => keep(Math.floor(p.x), Math.floor(p.y)));
      keep(22, 21);
      // no trees right in front of a door (the start spot is at the academy's)
      BLD.forEach(B => { const dx0 = Math.floor(B.x + B.w / 2), dy0 = Math.ceil(B.y + B.h); for (let dx = -2; dx <= 2; dx++) for (let dy = 0; dy <= 2; dy++) keep(dx0 + dx, dy0 + dy); });
      scatter(70, '.,', 'T'); scatter(55, 'de', 'N'); scatter(26, 'de', 'r'); scatter(24, 's', 'P');
      // Praia Coral: palms at least three cells apart, so the umbrellas and people stay visible
      { const kp = []; for (let y = 13; y < 53; y++) for (let x = 36; x < 58; x++) if (map[y][x] === 'P') { if (kp.some(([a, c]) => Math.abs(a - x) < 3 && Math.abs(c - y) < 3)) map[y][x] = 's'; else kp.push([x, y]); } }
      scatter(34, '.', 'P', 1, 73, 92); scatter(10, '.', 'T', 1, 73, 99); scatter(16, 'v', 'r', 0, 92, 99);
      scatter(70, 'n', 'N', 1, 73, 99); scatter(12, 'n', 'r', 1, 73, 99);
      scatter(26, '.', 'T', 1, 105, 126); scatter(14, 's', 'P', 1, 104, 127);
      defs.concat(items).forEach(d => { const x = Math.floor(d.x), y = Math.floor(d.y); if ('TNPr'.includes(map[y][x])) map[y][x] = x >= 64 ? (x < 100 && y < 27 ? 'n' : '.') : x < 17 ? 'd' : x >= 46 ? 's' : '.'; });
      build();
      player = ent(look, 22, 21.5, 'down');
      follower = ent(partnerLook, 22, 21, 'down');
      defs.forEach(d => {
        const e = ent(d.look, d.x, d.y, d.dir, d.ghost);
        Object.assign(e, { id: d.id, def: d, home: [d.x, d.y], wander: d.wander, wt: 1 + Math.random() * 2 });
        npcs.push(e);
      });
      const pt = R.pickupTex(), stT = R.sealTex();
      items.forEach(p => { const s = new T3.Sprite(new T3.SpriteMaterial({ map: p.kind === 'selo' ? stT : pt, alphaTest: 0.5 })); s.scale.set(0.55, 0.55, 1); scene.add(s); pickups.push({ ...p, s, sh: blob(p.x, p.y, 0.5) }); });
      onRegion = cbs.region; onPickup = cbs.pickup; onDoor = cbs.door;
    },
    get player() { return player; },
    get npcs() { return npcs; }, solid, // read-only, for automated play tests
    npc: id => npcs.find(n => n.id === id),
    setPartner(look) { follower.look = look; follower.tex = R.charCache(look); },
    setTaken(ids) { pickups.forEach(p => { p.taken = ids.includes(p.id); p.s.visible = p.sh.visible = !p.taken; }); },
    place(x, y, dir) {
      player.x = x; player.y = y; player.dir = dir || 'down';
      follower.x = x; follower.y = y + (dir === 'down' ? -0.3 : dir === 'up' ? 0.6 : -0.6); trail.length = 0;
      [camX, camY] = camGoal(); region = null;
    },
    setBridge(open) { gates.b = open; },
    setGate(ch, open) { gates[ch] = open; },
    show(id, on) { const n = this.npc(id); if (n) n.hidden = !on; },
    // hour 0..24, rain 0..1 target; tints the whole town, lights the lamps at night
    setSky(hour, rainOn) {
      rainTo = rainOn ? 1 : 0;
      const sk = R.sky(hour, rainAmt);
      R.tintScene(scene, sk.tint, BASE_BG);
      nightF = sk.night;
      glows.forEach(g => { g.material.opacity = Math.min(1, sk.night * 1.2) * 0.55; });
      if (lavaGlow) lavaGlow.opacity = 0.35 + sk.night * 0.45;
      return sk;
    },
    moveNPC(id, x, y, dir) { const n = this.npc(id); if (n) { n.x = x; n.y = y; n.home = [x, y]; if (dir) n.dir = dir; } },
    face(n, e) { if (!n.sign) n.dir = dirOf(e.x - n.x, e.y - n.y); },
    target: () => target,
    minimap() { return groundBuf.url(); },
    fit(aspect) { aspectK = Math.max(1, 0.95 / aspect); cam.aspect = aspect; cam.updateProjectionMatrix(); },
    update(dt, frozen) {
      t += dt;
      const v = frozen ? { x: 0, y: 0 } : R.input.vec();
      player.mv = !!(v.x || v.y);
      if (player.mv) {
        player.dir = dirOf(v.x, v.y);
        const sp = (R.input.run ? 6 : 3.6) * (R.input.speedMul || 1) * dt, ox = player.x, oy = player.y;
        const nx = player.x + v.x * sp; if (!blocked(nx, player.y, player)) player.x = nx;
        const ny = player.y + v.y * sp; if (!blocked(player.x, ny, player)) player.y = ny;
        const d = Math.hypot(player.x - ox, player.y - oy);
        player.walk += d;
        if (d > 0) trail.push([player.x, player.y]);
        if (d > 0 && (dustT -= dt) <= 0) { const run = R.input.run; dustT = run ? 0.09 : 0.22; const g = GROUND[(map[Math.floor(player.y)] || [])[Math.floor(player.x)]]; if (g && (run || 'sak='.includes(map[Math.floor(player.y)][Math.floor(player.x)]))) puff(player.x - v.x * 0.2, player.y - v.y * 0.1, g, run ? 2 : 1); }
        if (trail.length > 80) trail.shift();
      }
      // doors: push up against a house door to go in, walk out through the door at the bottom of a room to leave
      if (!frozen && onDoor) {
        if (player.x >= RX - 4) { const r = roomOf(player.x); if (r && v.y > 0 && player.y > r.oz + r.rh - 1.75 && Math.abs(player.x - r.door - 0.5) < 0.9) onDoor(r.id, false); }
        else if (v.y < 0) for (const r of ROOMS) { const B = r.B; if (Math.abs(player.x - (B.x + B.w / 2)) < 0.6 && player.y > B.y + B.h && player.y < B.y + B.h + 0.34) { onDoor(r.id, true); break; } }
      }
      const tgt = trail.length > 22 ? trail[trail.length - 22] : null; // a step and a half behind, so the two sprites don't overlap
      if (tgt) {
        const dx = tgt[0] - follower.x, dy = tgt[1] - follower.y, d = Math.hypot(dx, dy);
        follower.mv = d > 0.02 && player.mv;
        if (d > 0.02) { follower.dir = dirOf(dx, dy); follower.x = tgt[0]; follower.y = tgt[1]; follower.walk += d; }
      } else follower.mv = false;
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
      // pickups
      for (const p of pickups) {
        if (p.taken) continue;
        p.s.position.set(p.x, 0.45 + Math.sin(t * 3 + p.x) * 0.12, p.y);
        if (!frozen && Math.hypot(p.x - player.x, p.y - player.y) < 0.7) { p.taken = true; p.s.visible = p.sh.visible = false; onPickup && onPickup(p); }
      }
      // interaction target
      target = null;
      const f = FACE[player.dir];
      let best = 1.6;
      for (const n of npcs) {
        if (n.hidden) continue;
        const dx = n.x - player.x, dy = n.y - player.y, d = Math.hypot(dx, dy);
        if (d < best && (dx * f[0] + dy * f[1]) / (d || 1) > 0.35) { best = d; target = n; }
      }
      bubble.visible = !!target && !frozen;
      if (target) {
        const k = target.def.kind === 'shop' ? 'shop' : target.def.rival && target.def.rival() ? 'rival' : 'talk';
        if (bubbleK !== target.id + k) { bubbleK = target.id + k; bubbleT = 0; }
        bubbleT += dt; const pop = bubbleT < 0.22 ? Math.sin(bubbleT / 0.22 * Math.PI * 0.75) * 1.25 : 1;
        bubble.material.map = bubbleTx[k]; bubble.scale.set(0.8 * pop, 0.74 * pop, 1);
        bubble.position.set(target.x, (target.ghost ? 1.3 : target.sign ? 2 : 2.7) + Math.sin(t * 5) * 0.06, target.y);
      } else bubbleK = '';
      // a ready rival notices you: "!" pops over their head once per visit
      if (!frozen && !bangOn) for (const n of npcs) {
        if (n.hidden || !n.def.rival || !n.def.rival()) continue;
        const d = Math.hypot(n.x - player.x, n.y - player.y);
        if (d < 4.5 && !seenRival[n.id]) { seenRival[n.id] = 1; bangOn = n; bangT = 0; n.dir = dirOf(player.x - n.x, player.y - n.y); R.Audio.sfx(1320, 0.06, 0.05); setTimeout(() => R.Audio.sfx(1760, 0.08, 0.05), 70); }
        else if (d > 9) seenRival[n.id] = 0;
      }
      if (bangOn) {
        bangT += dt; const k = bangT < 0.15 ? bangT / 0.15 * 1.3 : bangT < 0.25 ? 1.3 - (bangT - 0.15) * 3 : 1;
        bang.visible = bangT < 1.3; bang.scale.set(0.42 * k, 0.66 * k, 1); bang.position.set(bangOn.x, 2.35 + Math.min(bangT, 0.15) * 1.2, bangOn.y);
        if (bangT >= 1.3) bangOn = null;
      }
      ambience(dt);
      // a house between the camera and the player turns see-through
      for (const B of BLD) {
        if (!B.mats) continue;
        const behind = player.x > B.x - 0.7 && player.x < B.x + B.w + 0.7 && player.y < B.y + 0.3 && player.y > B.y - (B.cover || B.hgt * 1.6);
        const goal = behind ? 0.38 : 1;
        if (B.fadeK === goal) continue;
        B.fadeK = Math.abs(goal - B.fadeK) < 0.01 ? goal : R.lerp(B.fadeK, goal, 0.15);
        B.mats.forEach(m => { m.opacity = B.fadeK; m.transparent = B.fadeK < 1; m.depthWrite = B.fadeK === 1; m.needsUpdate = true; });
      }
      // region
      const rg = regionAt(player.x, player.y);
      if (rg !== region) { region = rg; onRegion && onRegion(rg); }
      // ambience
      flags.forEach((fl, i) => { if (fl.isGroup) { fl.position.y = Math.sin(t * 1.4) * 0.06; fl.rotation.z = Math.sin(t * 1.1) * 0.04; } else fl.rotation.y = Math.sin(t * 3 + i) * 0.35; });
      waters.forEach((w, i) => { w.m.material.map.offset.set(t * 0.03 * (w.dir || 0.5), Math.sin(t * 0.6 + i) * 0.04 + (w.dir < 0 ? t * 0.02 : 0)); });
      spray.forEach(p => { const k = (t * 0.9 + p.t) % 1; p.s.position.set(32 + Math.cos(p.a) * k * 0.7, 1.25 + k * 0.9 - k * k * 1.3, 24 + Math.sin(p.a) * k * 0.7); });
      const mist = region === 'nevoa' ? 1 : 0; fogK = R.lerp(fogK, mist, 0.03);
      const indoor = player.x >= RX - 4;
      rainAmt = R.clamp(rainAmt + Math.sign(rainTo - rainAmt) * dt * 0.4, 0, 1);
      rain.update(dt, camX, camY - 2, player.x >= RX - 4 ? 0 : rainAmt);
      const cg = camGoal();
      camX = R.lerp(camX, cg[0], 0.1);
      camY = R.lerp(camY, cg[1], 0.1);
      // rooms wider than the view (on a narrow phone) get a little more distance
      const rr = player.x >= RX - 4 && roomOf(player.x), k = rr ? Math.max(aspectK, (rr.rw + 0.6) / (11 * cam.aspect)) : aspectK;
      view(10.4 * k, camX, 0.4, camY - 0.4);
      // fog follows the camera distance (a tall phone screen pulls the camera back): the mist of Ilha Névoa thickens
      // the distance but never swallows the player
      scene.fog.near = indoor ? 300 : CD + 4 - fogK * 6; scene.fog.far = indoor ? 400 : CD + 26 - fogK * 15;
    },
    titleCam(tt) {
      t += 1 / 60;
      const a = tt * 0.06;
      view(22 * aspectK, 32 + Math.sin(a) * 4, 0, 23 + Math.cos(a) * 2, 50 * Math.PI / 180);
      scene.fog.near = CD + 6; scene.fog.far = CD + 40;
      flags.forEach((fl, i) => { if (!fl.isGroup) fl.rotation.y = Math.sin(t * 3 + i) * 0.35; });
      waters.forEach((w, i) => { w.m.material.map.offset.set(t * 0.03 * (w.dir || 0.5), Math.sin(t * 0.6 + i) * 0.04); });
      spray.forEach(p => { const k = (t * 0.9 + p.t) % 1; p.s.position.set(32 + Math.cos(p.a) * k * 0.7, 1.25 + k * 0.9 - k * k * 1.3, 24 + Math.sin(p.a) * k * 0.7); });
      ents.forEach(setFrame);
      ambience(1 / 60);
    }
  };
})();
