// Procedural pixel art: characters (24x32, 4 directions + racket frames), trees, bubbles, crowd.
{
  const R = RP;
  const OUT = '#1b1f3a', EYE = [27, 31, 58], BR = '#3b2a20', STR = [244, 239, 226];

  function hairFront(b, L, H, Hd, Hl) {
    const st = L.style;
    if (st === 'afro') {
      b.rect(6, 1, 12, 7, H); b.rect(5, 3, 1, 4, H); b.rect(18, 3, 1, 4, H);
      b.clear(6, 1); b.clear(17, 1); b.rect(8, 2, 4, 1, Hl); b.rect(8, 7, 8, 1, Hd);
      return;
    }
    if (st === 'cap') {
      const C = R.rgb(L.cap), Cd = R.shade(C, -0.3);
      b.rect(7, 5, 1, 4, H); b.rect(16, 5, 1, 4, H);
      b.rect(8, 2, 8, 4, C); b.rect(9, 2, 3, 1, R.shade(C, 0.3)); b.clear(8, 2); b.clear(15, 2);
      b.rect(7, 6, 10, 1, Cd); b.px(11, 3, '#ffffff'); b.px(12, 3, '#ffffff');
      return;
    }
    b.rect(8, 3, 8, 3, H); b.rect(7, 4, 1, 4, H); b.rect(16, 4, 1, 4, H);
    b.clear(8, 3); b.clear(15, 3);
    [8, 9, 11, 14, 15].forEach(x => b.px(x, 6, H)); b.px(10, 6, Hd);
    b.rect(9, 3, 3, 1, Hl);
    if (st === 'spiky') { [[8, 2], [10, 1], [10, 2], [12, 1], [12, 2], [13, 2], [15, 2], [7, 3]].forEach(([x, y]) => b.px(x, y, H)); b.px(10, 1, Hl); }
    if (st === 'buns') { b.rect(5, 1, 3, 3, H); b.rect(16, 1, 3, 3, H); b.px(6, 1, Hl); b.px(17, 1, Hl); }
    if (st === 'long') { b.rect(7, 8, 1, 7, H); b.rect(16, 8, 1, 7, H); b.px(7, 14, Hd); b.px(16, 14, Hd); }
    if (st === 'pony') b.rect(16, 3, 2, 2, H);
    if (L.band) { const B = R.rgb(L.band); b.rect(8, 5, 8, 1, B); b.px(7, 5, B); b.px(16, 5, B); }
  }
  function hairBack(b, L, H, Hd, Hl) {
    const st = L.style;
    if (st === 'afro') {
      b.rect(6, 1, 12, 10, H); b.rect(5, 3, 1, 6, H); b.rect(18, 3, 1, 6, H);
      b.clear(6, 1); b.clear(17, 1); b.clear(6, 10); b.clear(17, 10); b.rect(8, 2, 4, 1, Hl); b.rect(7, 9, 10, 1, Hd);
      return;
    }
    b.rect(8, 3, 8, 8, H); b.rect(7, 4, 1, 6, H); b.rect(16, 4, 1, 6, H);
    b.clear(8, 3); b.clear(15, 3); b.rect(9, 3, 4, 1, Hl); b.rect(8, 10, 8, 1, Hd);
    if (st === 'cap') { const C = R.rgb(L.cap); b.rect(8, 2, 8, 4, C); b.clear(8, 2); b.clear(15, 2); b.rect(10, 5, 4, 1, R.shade(C, -0.35)); b.rect(9, 2, 3, 1, R.shade(C, 0.3)); }
    if (st === 'spiky') [[8, 2], [10, 1], [10, 2], [12, 1], [12, 2], [13, 2], [15, 2]].forEach(([x, y]) => b.px(x, y, H));
    if (st === 'buns') { b.rect(5, 1, 3, 3, H); b.rect(16, 1, 3, 3, H); }
    if (st === 'long') { b.rect(8, 11, 8, 4, H); b.rect(7, 10, 1, 4, H); b.rect(16, 10, 1, 4, H); b.rect(8, 14, 8, 1, Hd); }
    if (st === 'pony') { b.rect(11, 10, 2, 6, H); b.px(11, 15, Hd); b.px(12, 15, Hd); b.rect(10, 9, 4, 1, L.band ? R.rgb(L.band) : Hd); }
    if (L.band && st !== 'cap') { const B = R.rgb(L.band); b.rect(8, 5, 8, 1, B); b.px(7, 5, B); b.px(16, 5, B); }
  }
  function hairSide(b, L, H, Hd, Hl) {
    const st = L.style;
    if (st === 'afro') { b.rect(7, 1, 10, 7, H); b.rect(7, 8, 4, 3, H); b.clear(7, 1); b.clear(16, 1); b.rect(10, 2, 4, 1, Hl); return; }
    b.rect(9, 3, 7, 3, H); b.rect(9, 6, 3, 4, H); b.clear(15, 3); b.px(15, 6, H); b.px(14, 6, H);
    b.rect(11, 3, 3, 1, Hl); b.rect(9, 9, 2, 1, Hd);
    if (st === 'cap') { const C = R.rgb(L.cap); b.rect(9, 2, 7, 4, C); b.clear(9, 2); b.rect(15, 5, 4, 1, R.shade(C, -0.35)); b.rect(11, 2, 3, 1, R.shade(C, 0.3)); }
    if (st === 'spiky') [[9, 2], [11, 1], [11, 2], [13, 1], [13, 2], [15, 2], [8, 3]].forEach(([x, y]) => b.px(x, y, H));
    if (st === 'buns') b.rect(10, 0, 4, 3, H);
    if (st === 'long') { b.rect(9, 10, 3, 5, H); b.px(9, 14, Hd); }
    if (st === 'pony') { b.rect(7, 5, 2, 2, H); b.rect(6, 7, 2, 5, H); b.px(6, 11, Hd); }
    if (L.band && st !== 'cap') b.rect(9, 5, 7, 1, R.rgb(L.band));
  }

  // dir: 'down' | 'up' | 'side' (facing right). fr: 0 stand, 1/2 walk, 3 swing.
  function drawChar(L, dir, fr, racket) {
    const b = new R.Buf(24, 32);
    const S = R.rgb(L.skin), Sd = R.shade(S, -0.25), H = R.rgb(L.hair), Hd = R.shade(H, -0.3), Hl = R.shade(H, 0.35);
    const T = R.rgb(L.shirt), Td = R.shade(T, -0.28), Tl = R.shade(T, 0.3), T2 = R.rgb(L.trim);
    const P = R.rgb(L.shorts), Pd = R.shade(P, -0.3), W = R.rgb(L.shoes || '#f4f4f4'), Wd = R.shade(W, -0.5);
    const RC = R.rgb(L.racket || '#ff5d4f');
    const walk = fr === 1 ? 1 : fr === 2 ? -1 : 0, sw = fr === 3;
    if (dir !== 'side') {
      const front = dir === 'down';
      const leg = (x, lift) => { b.rect(x, 24, 2, 5 - lift, S); b.rect(x + 1, 24, 1, 5 - lift, Sd); b.rect(x - 1, 29 - lift, 3, 1, W); b.rect(x - 1, 30 - lift, 3, 1, Wd); };
      leg(9, walk > 0 ? 1 : 0); leg(13, walk < 0 ? 1 : 0);
      if (L.skirt) { b.rect(7, 20, 10, 3, P); b.rect(6, 23, 12, 1, P); b.rect(14, 20, 3, 3, Pd); b.rect(15, 23, 3, 1, Pd); }
      else { b.rect(8, 20, 8, 4, P); b.rect(14, 20, 2, 4, Pd); b.rect(11, 22, 2, 2, Pd); }
      b.rect(7, 13, 10, 7, T); b.rect(7, 13, 1, 7, Tl); b.rect(16, 13, 1, 7, Td); b.rect(7, 17, 10, 1, T2);
      if (front) { b.rect(10, 13, 4, 1, T2); b.px(11, 14, T2); b.px(12, 14, T2); }
      const arm = (x, dy) => { b.rect(x, 13, 2, 3, T); b.rect(x, 16 + dy, 2, 3, S); b.rect(x, 19 + dy, 2, 1, Sd); };
      arm(5, walk);
      if (racket && sw) { b.rect(17, 13, 2, 2, T); b.rect(18, 9, 2, 5, S); } else arm(17, -walk);
      b.rect(11, 12, 2, 1, Sd);
      b.rect(8, 4, 8, 8, S); b.rect(15, 5, 1, 6, Sd); b.rect(9, 11, 6, 1, Sd);
      b.clear(8, 4); b.clear(15, 4); b.clear(8, 11); b.clear(15, 11);
      if (front) {
        b.rect(10, 8, 1, 2, EYE); b.rect(13, 8, 1, 2, EYE);
        b.rect(11, 10, 2, 1, R.shade(S, -0.4));
        const blush = R.mix(S, '#ff7b8a', 0.35); b.px(9, 10, blush); b.px(14, 10, blush);
        hairFront(b, L, H, Hd, Hl);
      } else hairBack(b, L, H, Hd, Hl);
      if (racket) {
        if (sw) {
          b.rect(19, 6, 1, 4, BR); b.rect(18, 0, 5, 6, RC); b.rect(19, 1, 3, 4, STR);
          b.clear(18, 0); b.clear(22, 0); b.clear(18, 5); b.clear(22, 5);
          [[1, 17], [2, 16], [3, 15], [4, 14], [5, 14], [6, 13], [7, 12]].forEach(([x, y]) => b.px(x, y, [255, 255, 255], 140));
        } else {
          b.rect(19, 7, 5, 7, RC); b.rect(20, 8, 3, 5, STR);
          b.clear(19, 7); b.clear(23, 7); b.clear(19, 13); b.clear(23, 13);
          b.px(21, 14, RC); b.rect(21, 15, 1, 4, BR); b.rect(19, 19, 2, 1, BR);
        }
      }
    } else {
      if (walk === 0) { b.rect(11, 24, 2, 5, S); b.rect(11, 29, 4, 1, W); b.rect(11, 30, 4, 1, Wd); }
      else {
        const f = walk > 0 ? 13 : 9, k = walk > 0 ? 9 : 13;
        b.rect(k, 24, 2, 5, Sd); b.rect(k - 1, 29, 3, 1, W); b.rect(k - 1, 30, 3, 1, Wd);
        b.rect(f, 24, 2, 4, S); b.rect(f, 28, 3, 1, W); b.rect(f, 29, 3, 1, Wd);
      }
      if (L.skirt) { b.rect(8, 20, 8, 3, P); b.rect(7, 23, 10, 1, P); } else { b.rect(9, 20, 6, 4, P); b.rect(9, 20, 1, 4, Pd); }
      b.rect(9, 13, 6, 7, T); b.rect(14, 13, 1, 7, Td); b.rect(9, 13, 1, 7, Tl); b.rect(9, 17, 6, 1, T2);
      b.rect(11, 12, 2, 1, Sd);
      b.rect(9, 4, 7, 8, S); b.rect(9, 11, 7, 1, Sd); b.clear(9, 4); b.clear(15, 4); b.clear(9, 11);
      b.px(16, 8, S); b.px(16, 9, Sd);
      b.rect(14, 7, 1, 2, EYE); b.px(15, 10, R.shade(S, -0.4)); b.px(11, 8, Sd);
      hairSide(b, L, H, Hd, Hl);
      const ax = walk;
      b.rect(11, 13, 2, 3, Td); b.rect(11 + ax, 16, 2, 3, S); b.rect(11 + ax, 19, 2, 1, Sd);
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
    const face = drawChar(L, 'down', 0, false).url(4, 0, 16, 16);
    return { walk, match, face };
  };
  const cache = {};
  R.charCache = L => cache[L.id] || (cache[L.id] = R.makeChar(L));

  // Round, lit tree crown made of overlapping blobs.
  R.treeTex = (seed, kind = 0) => {
    const b = new R.Buf(32, 44), rn = R.seed(seed);
    const PAL = [
      ['#86e07a', '#4dbb5a', '#2f8f4a', '#1f6b3a'],
      ['#9be27a', '#5fbf4a', '#3a9440', '#246a30'],
      ['#7fd6a0', '#3fae7a', '#2a8a5f', '#1a5f45']
    ][kind % 3];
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

  R.bubbleTex = kind => {
    const b = new R.Buf(13, 12), bg = kind === 'rival' ? '#ff5d4f' : '#ffffff', fg = kind === 'rival' ? '#ffffff' : '#1b1f3a';
    b.rect(2, 1, 9, 7, bg); b.rect(1, 2, 11, 5, bg); b.rect(5, 8, 3, 1, bg); b.px(6, 9, bg);
    if (kind === 'rival') { b.rect(6, 2, 1, 3, fg); b.px(6, 6, fg); } else { b.px(4, 4, fg); b.px(6, 4, fg); b.px(8, 4, fg); }
    b.outline(OUT);
    return b.tex();
  };

  // A strip of spectators, repeated along the stands.
  R.crowdTex = seed => {
    const b = new R.Buf(48, 16), rn = R.seed(seed);
    const skins = ['#f7d6b5', '#e8b48a', '#c98a5d', '#8d5a3b'], shirts = ['#ff5d4f', '#ffd23f', '#3aa0ff', '#ffffff', '#36c46e', '#8a5cf0', '#ff8a1e'], hairs = ['#2b1a12', '#ffcf3a', '#5a3a22', '#1b1b2a', '#c0c0d0'];
    for (let i = 0; i < 8; i++) {
      const x0 = i * 6, dy = Math.floor(rn() * 2), sk = skins[Math.floor(rn() * 4)];
      b.rect(x0 + 1, 8 + dy, 5, 8 - dy, shirts[Math.floor(rn() * shirts.length)]);
      b.rect(x0 + 2, 3 + dy, 3, 4, sk); b.rect(x0 + 2, 2 + dy, 3, 2, hairs[Math.floor(rn() * hairs.length)]);
      if (rn() < 0.3) { b.rect(x0, 4 + dy, 1, 4, sk); }
    }
    return b.tex(true);
  };

  R.squareTex = () => { const b = new R.Buf(2, 2); b.rect(0, 0, 2, 2, '#ffffff'); return b.tex(); };
}
