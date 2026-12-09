// Procedural pixel art. Characters are chibi sprites (32x32): big head, big shiny eyes, shaded hair and clothes,
// 4 walking directions for the overworld and racket / swing frames for matches. Plus trees, palms, pines, props.
{
  const R = RP;
  const OUT = '#1b1f3a', EYE = '#1b1f3a', GRIP = '#3b2a20';
  const inEl = (x, y, cx, cy, rx, ry) => { const a = (x + 0.5 - cx) / rx, b = (y + 0.5 - cy) / ry; return a * a + b * b <= 1; };
  const tri = c => { c = R.rgb(c); return [R.shade(c, 0.32), c, R.shade(c, -0.3)]; };
  // Fill an ellipse lit from the top-left with three tones.
  function ell(b, cx, cy, rx, ry, pal, test) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++)
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        if (!inEl(x, y, cx, cy, rx, ry) || (test && !test(x, y))) continue;
        const l = -(((x + 0.5 - cx) / rx) * 0.55 + ((y + 0.5 - cy) / ry) * 0.8);
        b.px(x, y, l > 0.42 ? pal[0] : l < -0.4 ? pal[2] : pal[1]);
      }
  }
  // Hair volume: a slightly larger ellipse than the head.
  const HV = (x, y) => inEl(x, y, 16, 9.8, 7.4, 6.9);
  const HVs = (x, y) => inEl(x, y, 16.2, 9.8, 7.1, 6.9);
  function hairShade(H, x, y) { const l = -(((x + 0.5 - 16) / 8) * 0.5 + ((y + 0.5 - 6) / 6) * 0.9); return l > 0.55 ? H[0] : l < -0.35 ? H[2] : H[1]; }

  // ---------- hair: drawn behind the head ----------
  function hairBehind(b, L, H, dir) {
    const st = L.style;
    if (st === 'afro') { ell(b, dir === 'side' ? 15 : 16, 8.5, 9, 7.2, H); return; }
    if (st === 'long') {
      if (dir === 'down') { b.rect(8, 9, 3, 11, H[1]); b.rect(21, 9, 3, 11, H[1]); b.rect(8, 9, 1, 10, H[0]); b.rect(23, 9, 1, 11, H[2]); b.clear(8, 19); b.clear(23, 19); }
      if (dir === 'up') { for (let y = 12; y <= 21; y++) for (let x = 9; x <= 22; x++) if (!(y === 21 && (x === 9 || x === 22))) b.px(x, y, y > 19 ? H[2] : x < 12 ? H[0] : H[1]); }
      if (dir === 'side') { for (let y = 10; y <= 20; y++) for (let x = 10; x <= 16; x++) if (!(y === 20 && x === 10)) b.px(x, y, x < 12 ? H[2] : H[1]); }
    }
    if (st === 'pony') {
      if (dir === 'down') { b.rect(23, 6, 2, 8, H[1]); b.rect(24, 7, 1, 6, H[2]); }
      if (dir === 'side') { b.rect(7, 7, 3, 9, H[1]); b.rect(7, 7, 1, 9, H[2]); b.rect(8, 16, 2, 1, H[2]); }
    }
    if (st === 'buns') {
      if (dir === 'side') ell(b, 12.5, 4, 2.6, 2.6, H);
      else { ell(b, 9.5, 4.5, 2.6, 2.6, H); ell(b, 22.5, 4.5, 2.6, 2.6, H); }
    }
  }
  // ---------- hair: drawn over the head ----------
  function hairFront(b, L, H, C) {
    const st = L.style, band = L.band && R.rgb(L.band);
    if (st === 'cap') {
      for (let y = 0; y < 9; y++) for (let x = 0; x < 32; x++) if (HV(x, y) && y < 8) b.px(x, y, hairShade(C, x, y));
      b.rect(8, 8, 16, 1, C[2]); b.rect(9, 9, 14, 1, R.shade(C[2], -0.25));
      b.px(15, 4, '#ffffff'); b.px(16, 4, '#ffffff'); b.px(15, 5, '#ffffff');
      for (let y = 9; y <= 12; y++) { b.px(9, y, H[1]); b.px(22, y, H[2]); }
      return;
    }
    const fr = st === 'spiky' ? [10, 11, 13, 14, 16, 17, 19, 20, 21] : st === 'bob' ? [9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22] : [10, 11, 12, 14, 15, 18, 19, 20, 21];
    for (let y = 0; y < 17; y++) for (let x = 0; x < 32; x++) {
      if (!HV(x, y)) continue;
      const sideH = st === 'bob' ? 14 : st === 'afro' ? 9 : 12;
      if (y < 8 || (y === 8 && fr.includes(x)) || ((x <= 10 || x >= 21) && y <= sideH)) b.px(x, y, hairShade(H, x, y));
    }
    if (st === 'spiky') {
      [[10, 2], [10, 3], [11, 1], [11, 2], [13, 0], [13, 1], [14, 1], [14, 2], [17, 0], [17, 1], [18, 1], [18, 2], [20, 2], [20, 3], [21, 3], [8, 4], [23, 4]].forEach(([x, y]) => b.px(x, y, y < 2 ? H[0] : H[1]));
      [11, 14, 17, 20].forEach(x => b.px(x, 9, H[1]));
    }
    if (band) { for (let x = 0; x < 32; x++) if (HV(x, 6)) b.px(x, 6, band); b.px(9, 7, band); }
    if (st === 'pony') { b.px(22, 6, band || C[1]); b.px(22, 7, band || C[1]); }
  }
  function hairBack(b, L, H, C) {
    const st = L.style, band = L.band && R.rgb(L.band);
    for (let y = 0; y < 17; y++) for (let x = 0; x < 32; x++) if (HV(x, y) && y <= 14) b.px(x, y, hairShade(H, x, y));
    if (st === 'cap') { for (let y = 0; y < 8; y++) for (let x = 0; x < 32; x++) if (HV(x, y)) b.px(x, y, hairShade(C, x, y)); b.rect(13, 7, 6, 1, C[2]); b.rect(14, 8, 4, 1, R.rgb('#e8e8e8')); }
    if (st === 'spiky') [[10, 2], [11, 1], [13, 0], [14, 1], [17, 0], [18, 1], [20, 2], [21, 3], [8, 4], [23, 4]].forEach(([x, y]) => b.px(x, y, H[1]));
    if (st === 'pony') { b.rect(15, 13, 2, 8, H[1]); b.px(16, 14, H[2]); b.rect(15, 20, 2, 1, H[2]); b.rect(14, 12, 4, 1, band || C[1]); }
    if (band && st !== 'cap') for (let x = 0; x < 32; x++) if (HV(x, 6)) b.px(x, 6, band);
  }
  function hairSide(b, L, H, C) {
    const st = L.style, band = L.band && R.rgb(L.band);
    if (st === 'cap') {
      for (let y = 0; y < 14; y++) for (let x = 0; x < 32; x++) if (HVs(x, y) && (y < 8 || (x <= 14 && y <= 12))) b.px(x, y, y < 8 ? hairShade(C, x, y) : H[1]);
      b.rect(18, 8, 8, 1, C[2]); b.rect(19, 9, 6, 1, R.shade(C[2], -0.25));
      return;
    }
    for (let y = 0; y < 17; y++) for (let x = 0; x < 32; x++) {
      if (!HVs(x, y)) continue;
      if (y < 8 || (x <= 15 && y <= (st === 'bob' ? 15 : 13)) || (y === 8 && x <= 21 && x % 2 === 0)) b.px(x, y, hairShade(H, x, y));
    }
    if (st === 'spiky') [[11, 1], [12, 2], [14, 0], [15, 1], [18, 1], [19, 2], [21, 3], [22, 4], [9, 3], [8, 5]].forEach(([x, y]) => b.px(x, y, H[1]));
    if (band) for (let x = 0; x < 32; x++) if (HVs(x, 6)) b.px(x, 6, band);
    if (st === 'pony') { b.px(10, 7, band || C[1]); b.px(10, 8, band || C[1]); }
  }

  function racket(b, L, swing) {
    const RC = tri(L.racket || '#ff5d4f'), ST = ['#f4efe6', '#cfc8b8'];
    const head = (cx, cy, rx, ry) => {
      for (let y = Math.floor(cy - ry - 1); y <= cy + ry + 1; y++) for (let x = Math.floor(cx - rx - 1); x <= cx + rx + 1; x++) {
        if (!inEl(x, y, cx, cy, rx, ry)) continue;
        if (inEl(x, y, cx, cy, rx - 1.15, ry - 1.15)) b.px(x, y, (x + y) % 2 ? ST[0] : ST[1]);
        else b.px(x, y, y < cy - 1 ? RC[0] : x > cx ? RC[2] : RC[1]);
      }
    };
    if (swing) {
      b.rect(20, 18, 4, 2, R.rgb(L.skin)); b.rect(20, 19, 4, 1, R.shade(L.skin, -0.25)); b.px(24, 18, R.rgb(L.skin));
      b.rect(25, 18, 2, 1, GRIP); head(29.3, 17.5, 2.7, 3.8);
      for (let a = 3.5; a < 5.9; a += 0.12) { const x = Math.round(16 + Math.cos(a) * 13), y = Math.round(16 + Math.sin(a) * 11); b.px(x, y, [255, 255, 255], 135); }
    } else {
      [[22, 21], [22, 20], [23, 19], [23, 18]].forEach(([x, y]) => b.px(x, y, GRIP));
      b.px(24, 17, RC[1]); head(25.6, 12.2, 3.2, 4.4);
    }
  }

  // dir: 'down' | 'up' | 'side' (facing right). fr: 0 stand, 1/2 walk, 3 swing.
  function drawChar(L, dir, fr, withRacket) {
    const b = new R.Buf(32, 32);
    const S = tri(L.skin), H = tri(L.hair), T = tri(L.shirt), P = tri(L.shorts), W = tri(L.shoes || '#f4f4f4'), C = tri(L.cap || L.trim);
    const TR = R.rgb(L.trim), IRIS = L.eye || '#6b4a2a', MOUTH = '#b8454f', BL = R.mix(S[1], '#ff6f8a', 0.45), SOCK = '#f4f4f4';
    const walk = fr === 1 ? 1 : fr === 2 ? -1 : 0, sw = fr === 3 && withRacket;
    if (dir !== 'side') {
      const front = dir === 'down';
      // legs + shoes
      const leg = (x, lift, out) => {
        b.rect(x, 24, 2, 3 - lift, S[1]); b.px(x + (out < 0 ? 1 : 0), 24, S[2]);
        b.rect(x, 27 - lift, 2, 1, SOCK);
        const sx = out < 0 ? x - 1 : x;
        b.rect(sx, 28 - lift, 3, 2, W[1]); b.px(sx + (out < 0 ? 0 : 2), 28 - lift, W[0]); b.rect(sx, 29 - lift, 3, 1, W[2]);
      };
      leg(13, walk > 0 ? 1 : 0, -1); leg(17, walk < 0 ? 1 : 0, 1);
      // shorts / skirt
      if (L.skirt) { b.rect(11, 21, 10, 2, P[1]); b.rect(10, 23, 12, 1, P[1]); b.rect(18, 21, 3, 3, P[2]); b.px(11, 21, P[0]); [12, 15, 18].forEach(x => b.px(x, 23, P[2])); }
      else { b.rect(12, 21, 8, 3, P[1]); b.rect(18, 21, 2, 3, P[2]); b.px(12, 21, P[0]); b.rect(15, 23, 2, 1, P[2]); }
      // torso
      b.rect(12, 17, 8, 5, T[1]); b.rect(12, 17, 1, 5, T[0]); b.rect(18, 17, 2, 5, T[2]);
      if (front) { b.px(14, 17, TR); b.px(17, 17, TR); b.px(15, 18, TR); b.px(16, 18, TR); b.px(15, 17, S[2]); b.px(16, 17, S[2]); }
      else b.rect(13, 17, 6, 1, TR);
      b.rect(12, 21, 8, 1, TR);
      // arms
      const arm = (x, dy, light) => {
        b.rect(x, 17, 2, 2, light ? T[0] : T[2]); b.rect(x, 18, 2, 1, TR);
        b.rect(x, 19 + dy, 2, 2, S[1]); b.px(light ? x : x + 1, 19 + dy, light ? S[0] : S[2]);
        b.rect(x, 21 + dy, 2, 1, S[2]);
      };
      arm(10, walk, true);
      if (!sw) arm(20, -walk, false); else { b.rect(20, 17, 2, 1, T[2]); }
      // head
      hairBehind(b, L, H, dir);
      ell(b, 16, 10.5, 6.6, 6.3, S);
      if (front) { b.px(9, 11, S[1]); b.px(9, 12, S[2]); b.px(22, 11, S[1]); b.px(22, 12, S[2]); }
      if (front) {
        for (const x0 of [12, 18]) { b.rect(x0, 10, 2, 3, EYE); b.px(x0 + 1, 12, IRIS); b.px(x0, 10, '#ffffff'); }
        b.px(15, 14, MOUTH); b.px(16, 14, MOUTH); b.px(11, 13, BL); b.px(20, 13, BL);
        hairFront(b, L, H, C);
      } else hairBack(b, L, H, C);
      if (withRacket) racket(b, L, sw);
    } else {
      // side view, facing right
      if (walk === 0) {
        b.rect(15, 24, 2, 3, S[1]); b.rect(15, 27, 2, 1, SOCK); b.rect(15, 28, 4, 2, W[1]); b.px(18, 28, W[0]); b.rect(15, 29, 4, 1, W[2]);
      } else {
        const f = walk > 0 ? 18 : 13, k = walk > 0 ? 13 : 18;
        b.rect(k, 24, 2, 3, S[2]); b.rect(k, 27, 2, 1, '#d8d8d8'); b.rect(k - 1, 28, 3, 2, W[2]);
        b.rect(f, 24, 2, 3, S[1]); b.rect(f, 27, 2, 1, SOCK); b.rect(f, 27, 3, 2, W[1]); b.rect(f, 28, 3, 1, W[2]); b.px(f + 2, 27, W[0]);
      }
      if (L.skirt) { b.rect(12, 21, 8, 2, P[1]); b.rect(11, 23, 10, 1, P[1]); b.rect(12, 21, 2, 3, P[2]); }
      else { b.rect(13, 21, 6, 3, P[1]); b.rect(13, 21, 2, 3, P[2]); }
      b.rect(13, 17, 6, 5, T[1]); b.rect(13, 17, 2, 5, T[2]); b.rect(18, 17, 1, 5, T[0]); b.rect(13, 21, 6, 1, TR);
      hairBehind(b, L, H, 'side');
      ell(b, 16.5, 10.5, 6.3, 6.3, S);
      b.px(23, 12, S[1]);
      b.rect(20, 10, 2, 3, EYE); b.px(21, 12, IRIS); b.px(20, 10, '#ffffff');
      b.px(21, 14, MOUTH); b.px(19, 13, BL);
      hairSide(b, L, H, C);
      b.px(15, 11, S[1]); b.px(15, 12, S[2]);
      const ax = walk;
      b.rect(15, 17, 2, 2, T[2]); b.rect(15, 18, 2, 1, TR); b.rect(15 + ax, 19, 2, 2, S[1]); b.rect(15 + ax, 21, 2, 1, S[2]);
    }
    b.outline(OUT);
    return b;
  }

  R.makeChar = L => {
    const walk = {};
    for (const d of ['down', 'up']) walk[d] = [0, 1, 2].map(f => drawChar(L, d, f, false).tex());
    const side = [0, 1, 2].map(f => drawChar(L, 'side', f, false));
    walk.right = side.map(b => b.tex());
    walk.left = side.map(b => b.flipX().tex());
    const match = {
      front: [0, 1, 2, 3].map(f => drawChar(L, 'down', f, true).tex()),
      back: [0, 1, 2, 3].map(f => drawChar(L, 'up', f, true).tex())
    };
    const face = drawChar(L, 'down', 0, false).url(6, 0, 20, 20);
    return { walk, match, face };
  };
  R.drawChar = drawChar;
  const cache = {};
  R.charCache = L => cache[L.id] || (cache[L.id] = R.makeChar(L));

  // ---------- vegetation ----------
  R.treeTex = (seed, kind = 0) => {
    const b = new R.Buf(32, 44), rn = R.seed(seed);
    const PAL = [['#86e07a', '#4dbb5a', '#2f8f4a', '#1f6b3a'], ['#9be27a', '#5fbf4a', '#3a9440', '#246a30'], ['#7fd6a0', '#3fae7a', '#2a8a5f', '#1a5f45']][kind % 3];
    b.rect(14, 28, 4, 13, '#7a4a2a'); b.rect(16, 28, 2, 13, '#5a3418'); b.rect(12, 40, 8, 1, '#5a3418'); b.px(13, 39, '#7a4a2a'); b.px(18, 39, '#5a3418');
    const blobs = [[16, 12, 10], [8, 19, 7.5], [24, 19, 7.5], [16, 22, 8.5]];
    for (let y = 0; y < 34; y++) for (let x = 0; x < 32; x++) {
      let best = null, bv = 0;
      for (const bl of blobs) { const v = 1 - Math.hypot(x - bl[0], y - bl[1]) / bl[2]; if (v > bv) { bv = v; best = bl; } }
      if (!best) continue;
      const l = -((x - best[0]) * 0.55 + (y - best[1]) * 0.8) / best[2] + (rn() - 0.5) * 0.35;
      b.px(x, y, l > 0.45 ? PAL[0] : l > -0.1 ? PAL[1] : l > -0.6 ? PAL[2] : PAL[3]);
    }
    if (kind === 1) for (let k = 0; k < 6; k++) { const x = 6 + Math.floor(rn() * 20), y = 6 + Math.floor(rn() * 18); b.px(x, y, '#ff7bb0'); b.px(x + 1, y, '#ffd0e4'); }
    b.outline('#173a24');
    return b.tex();
  };
  R.pineTex = seed => {
    const b = new R.Buf(26, 46), rn = R.seed(seed), G = ['#5fae6a', '#2f7d4a', '#1f5e3a', '#163f2a'];
    b.rect(12, 38, 3, 7, '#6a3e22'); b.rect(13, 38, 2, 7, '#4a2a16');
    for (let t = 0; t < 4; t++) {
      const top = 2 + t * 8, h = 12, w0 = 4 + t * 2.2;
      for (let y = 0; y < h; y++) for (let x = 0; x < 26; x++) {
        const half = 1 + (y / h) * w0; if (Math.abs(x + 0.5 - 13) > half) continue;
        const l = -((x + 0.5 - 13) / half) * 0.6 - (y / h) * 0.5 + 0.2 + (rn() - 0.5) * 0.3;
        b.px(x, top + y, l > 0.35 ? G[0] : l > -0.15 ? G[1] : l > -0.6 ? G[2] : G[3]);
      }
    }
    b.outline('#10301f');
    return b.tex();
  };
  R.palmTex = seed => {
    const b = new R.Buf(40, 52), rn = R.seed(seed);
    for (let y = 18; y < 51; y++) { const x = Math.round(19 + Math.sin((y - 18) / 33 * 1.6) * 4); b.rect(x, y, 4, 1, (y % 4 === 0) ? '#8a5a32' : '#b07a45'); b.px(x + 3, y, '#7a4a2a'); }
    const leaf = (ang, len) => {
      for (let i = 0; i < len; i++) {
        const t = i / len, x = 20 + Math.cos(ang) * i, y = 16 + Math.sin(ang) * i + t * t * 9;
        for (let w = -2; w <= 2; w++) { const dx = -Math.sin(ang) * w * (1 - t), dy = Math.cos(ang) * w * (1 - t); b.px(Math.round(x + dx), Math.round(y + dy), w < 0 ? '#7ed957' : w > 0 ? '#2f8f3a' : '#4dbb4a'); }
      }
    };
    [-2.9, -2.3, -1.7, -1.2, -0.5, 0.1, -0.2 + Math.PI].forEach(a => leaf(a, 15 + rn() * 4));
    [[18, 18], [21, 19], [19, 20]].forEach(([x, y]) => { b.rect(x, y, 2, 2, '#6b4a22'); b.px(x, y, '#8a6a3a'); });
    b.outline('#173a24');
    return b.tex();
  };

  // ---------- props ----------
  R.bubbleTex = kind => {
    const b = new R.Buf(13, 12), bg = kind === 'rival' ? '#ff5d4f' : kind === 'shop' ? '#ffd23f' : '#ffffff', fg = kind === 'rival' ? '#ffffff' : '#1b1f3a';
    b.rect(2, 1, 9, 7, bg); b.rect(1, 2, 11, 5, bg); b.rect(5, 8, 3, 1, bg); b.px(6, 9, bg);
    if (kind === 'rival') { b.rect(6, 2, 1, 3, fg); b.px(6, 6, fg); }
    else if (kind === 'shop') { b.rect(5, 3, 3, 1, fg); b.rect(5, 5, 3, 1, fg); b.rect(6, 2, 1, 5, fg); }
    else { b.px(4, 4, fg); b.px(6, 4, fg); b.px(8, 4, fg); }
    b.outline(OUT);
    return b.tex();
  };
  R.signTex = () => {
    const b = new R.Buf(18, 18);
    b.rect(8, 9, 2, 8, '#6b3f22'); b.rect(1, 2, 16, 8, '#c08a52'); b.rect(1, 2, 16, 1, '#e0b07a'); b.rect(1, 9, 16, 1, '#8a5a32');
    [4, 6].forEach(y => b.rect(4, y, 10, 1, '#6b3f22'));
    b.outline(OUT);
    return b.tex();
  };
  R.pickupTex = () => {
    const b = new R.Buf(12, 12);
    for (let y = 0; y < 12; y++) for (let x = 0; x < 12; x++) if (inEl(x, y, 6, 6, 4.6, 4.6)) b.px(x, y, inEl(x, y, 4.8, 4.6, 2.2, 2.2) ? '#f6ff9a' : '#d8ef3a');
    for (let a = 0.5; a < 2.7; a += 0.25) b.px(Math.round(6 + Math.cos(a) * 3.4), Math.round(3 + Math.sin(a) * 3), '#ffffff');
    b.outline(OUT);
    return b.tex();
  };
  // golden seal (collectible star)
  R.sealTex = () => {
    const b = new R.Buf(13, 13);
    const pts = []; for (let i = 0; i < 10; i++) { const r = i % 2 ? 2.6 : 6, an = -Math.PI / 2 + i * Math.PI / 5; pts.push([6.5 + Math.cos(an) * r, 6.6 + Math.sin(an) * r]); }
    const inside = (x, y) => { let c = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const [xi, yi] = pts[i], [xj, yj] = pts[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c; } return c; };
    for (let y = 0; y < 13; y++) for (let x = 0; x < 13; x++) if (inside(x + 0.5, y + 0.5)) b.px(x, y, y < 6 ? '#fff2a0' : '#ffc928');
    b.px(5, 5, '#ffffff'); b.px(6, 4, '#ffffff');
    b.outline(OUT);
    return b.tex();
  };
  R.crowdTex = seed => {
    const b = new R.Buf(48, 16), rn = R.seed(seed);
    const skins = ['#f7d6b5', '#e8b48a', '#c98a5d', '#8d5a3b'], shirts = ['#ff5d4f', '#ffd23f', '#3aa0ff', '#ffffff', '#36c46e', '#8a5cf0', '#ff8a1e'], hairs = ['#2b1a12', '#ffcf3a', '#5a3a22', '#1b1b2a', '#c0c0d0'];
    for (let i = 0; i < 8; i++) {
      const x0 = i * 6, dy = Math.floor(rn() * 2), sk = skins[Math.floor(rn() * 4)];
      b.rect(x0 + 1, 8 + dy, 5, 8 - dy, shirts[Math.floor(rn() * shirts.length)]);
      b.rect(x0 + 2, 3 + dy, 3, 4, sk); b.rect(x0 + 2, 2 + dy, 3, 2, hairs[Math.floor(rn() * hairs.length)]);
      if (rn() < 0.3) b.rect(x0, 4 + dy, 1, 4, sk);
    }
    return b.tex(true);
  };
  R.squareTex = () => { const b = new R.Buf(2, 2); b.rect(0, 0, 2, 2, '#ffffff'); return b.tex(); };
  // ambient critters (two-frame flaps) and a falling leaf
  R.butterflyTex = (c, open) => {
    const b = new R.Buf(7, 5), d = R.shade(R.rgb(c), -0.3);
    if (open) { b.rect(0, 0, 3, 2, c); b.rect(4, 0, 3, 2, c); b.rect(1, 2, 2, 2, d); b.rect(4, 2, 2, 2, d); }
    else { b.rect(1, 0, 2, 3, c); b.rect(4, 0, 2, 3, c); }
    b.rect(3, 0, 1, 5, '#2b2233'); return b.tex();
  };
  R.gullTex = up => {
    const b = new R.Buf(11, 5);
    if (up) { b.px(0, 0, '#5a6470'); b.rect(1, 1, 3, 1, '#f4f8fb'); b.rect(4, 2, 3, 2, '#ffffff'); b.rect(7, 1, 3, 1, '#f4f8fb'); b.px(10, 0, '#5a6470'); }
    else { b.rect(0, 3, 4, 1, '#f4f8fb'); b.rect(4, 2, 3, 2, '#ffffff'); b.rect(7, 3, 4, 1, '#f4f8fb'); b.px(0, 4, '#5a6470'); b.px(10, 4, '#5a6470'); }
    b.px(7, 2, '#ffb03a'); return b.tex();
  };
  R.leafTex = c => { const b = new R.Buf(4, 3); b.rect(1, 0, 2, 1, c); b.rect(0, 1, 4, 1, c); b.px(1, 2, R.shade(R.rgb(c), -0.25)); return b.tex(); };
  R.bangTex = () => { const b = new R.Buf(7, 11); b.rect(2, 0, 3, 7, '#ff5d4f'); b.rect(2, 8, 3, 3, '#ff5d4f'); b.rect(3, 1, 1, 5, '#ffd0c8'); b.outline(OUT); return b.tex(); };
}
