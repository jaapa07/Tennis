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
    // Fine costume accents, distinct from skin and hair, on every animation frame.
    if (dir === 'down') {
      b.px(13, 19, T[0]); b.px(17, 19, TR); b.px(17, 20, T[2]);
      b.px(13, 22, P[0]); b.px(18, 22, P[2]);
      b.px(14, 15, S[0]); b.px(17, 15, S[2]);
    } else if (dir === 'up') { b.rect(15, 19, 2, 2, TR); b.px(13, 20, T[0]); }
    else { b.px(18, 19, TR); b.px(17, 20, T[0]); }
    b.outline(OUT);
    return b;
  }

  // Edge-aware 2x pixel reconstruction. No blurred sampling or changes to anchors.
  function hdChar(src) {
    const out = new R.Buf(64, 64);
    const at = (x,y) => x<0 || y<0 || x>=32 || y>=32 ? [0,0,0,0] : Array.from(src.d.subarray((y*32+x)*4,(y*32+x)*4+4));
    const eq = (a,b) => a[3]===0 && b[3]===0 || a.every((v,i)=>v===b[i]);
    for(let y=0;y<32;y++) for(let x=0;x<32;x++) {
      const e=at(x,y), n=at(x,y-1), w=at(x-1,y), r=at(x+1,y), z=at(x,y+1);
      const smooth=!eq(n,z)&&!eq(w,r);
      const q=[smooth&&eq(w,n)?w:e,smooth&&eq(n,r)?r:e,smooth&&eq(w,z)?w:e,smooth&&eq(z,r)?r:e];
      q.forEach((c,i)=>out.px(x*2+i%2,y*2+(i>>1),c));
    }
    return out;
  }
  R.hdChar = hdChar;
  // Native 64px character art: articulated limbs, layered fabric, hair strands and racket strings.
  function studioChar(L, dir, pose, racketOn) {
    const b = new R.Buf(64,64), S=tri(L.skin), H=tri(L.hair), T=tri(L.shirt), P=tri(L.shorts), W=tri(L.shoes||'#f4f4f4'), A=L.trim;
    const side=dir==='side', back=dir==='up', stride=pose===1?1:pose===2?-1:pose===4?0.5:pose===5?-0.5:0;
    const swing=pose===3, ready=pose===6, serve=pose===7, win=pose===8, dive=pose===9, follow=pose===10;
    const cx=32, headY=20+(ready?3:0)+(dive?4:0), waist=43+(ready?2:0);
    const oval=(x,y,rx,ry,p)=>ell(b,x,y,rx,ry,p);
    const line=(x,y,X,Y,r,p)=>{const n=Math.max(1,Math.ceil(Math.hypot(X-x,Y-y)*1.5));for(let i=0;i<=n;i++)oval(x+(X-x)*i/n,y+(Y-y)*i/n,r,r,p);};
    // rear hair silhouette, ponytails and individual locks
    if(L.style==='long') {oval(22,26,5,15,H);oval(42,26,5,15,H);}
    if(L.style==='pony') {oval(side?18:44,20,5,12,H);oval(side?19:43,12,4,4,tri(A));}
    if(L.style==='buns'){oval(18,9,6,6,H);oval(45,9,6,6,H);}
    if(L.style==='afro')oval(32,16,18,15,H);
    // knees, socks, shoes; pose-dependent stride and crouch
    for(const k of [-1,1]){const x=cx+k*(side?3:6), foot=x+k*stride*5+(dive?k*5:0), fy=57-Math.max(0,k*stride)*3;
      line(x,waist,foot,fy-4,3,S);line(foot,fy-5,foot,fy-2,3,W);oval(foot+(side?3:k*2),fy,5,3,W);b.rect(foot-3,fy+2,7,1,W[2]);}
    if(L.skirt){for(let y=waist-3;y<waist+6;y++){const w=9+Math.floor((y-waist+3)/3);b.rect(cx-w,y,w*2,1,P[1]);b.px(cx-w,y,P[0]);b.px(cx+w-1,y,P[2]);}for(let x=24;x<42;x+=5)b.rect(x,waist+3,1,2,P[2]);}
    else {oval(27,waist,6,6,P);oval(37,waist,6,6,P);b.rect(31,waist+2,2,4,P[2]);}
    oval(cx,37,side?8:11,10,T);b.rect(24,42,16,2,A);b.rect(29,29,6,3,S[2]);
    if(!back){b.rect(29,32,6,1,A);b.px(31,33,A);b.rect(35,35,3,3,A);b.px(36,36,'#ffffff');}else{b.rect(29,34,6,5,A);b.rect(31,35,2,3,T[2]);}
    const lx=win?17:serve?19:ready?22:20, ly=win?17:serve?13:ready?40:44+stride*3;
    const rx=win?47:serve?45:swing?48:follow?19:ready?43:44, ry=win?17:serve?13:swing?34:follow?30:ready?40:43-stride*3;
    line(23,34,lx,ly,3,S);line(41,34,rx,ry,3,S);oval(23,34,4,4,T);oval(41,34,4,4,T);oval(lx,ly,3,3,S);oval(rx,ry,3,3,S);
    oval(cx,headY,13,13,S);oval(19,headY+2,3,4,S);oval(45,headY+2,3,4,S);
    if(!back){for(const x of (side?[39]:[25,38])){oval(x,headY+1,3,4,tri('#26324a'));b.rect(x-1,headY,2,4,L.eye||'#76513b');b.px(x-1,headY-1,'#ffffff');b.px(x,headY+2,'#ffffff');b.rect(x-3,headY-5,5,1,H[2]);}b.rect(side?39:30,headY+8,4,1,'#9f4850');b.px(side?42:32,headY+5,S[0]);b.rect(21,headY+5,3,1,R.mix(S[1],'#ff7b8a',0.4));}
    const hp=L.style==='cap'?tri(L.cap||A):H;
    for(let y=3;y<headY+11;y++)for(let x=15;x<50;x++)if(inEl(x,y,32,headY-3,15,13)&&(back||y<headY-5+(Math.sin(x*0.65)*2)||x<21||(!side&&x>43))){b.px(x,y,inEl(x,y,27,headY-11,7,3)?hp[0]:x>41||(back&&(y>headY+6||(y>headY-3&&x%6===2)))?hp[2]:hp[1]);}
    if(L.style==='spiky')for(let k=0;k<5;k++){const x=21+k*5;line(x,headY-11,x-2+(k%2)*4,Math.max(2,headY-19+(k%2)*3),2,H);}
    if(L.style==='cap'){b.rect(side?34:18,headY-7,side?17:29,3,hp[2]);b.rect(29,headY-14,6,3,tri(A)[0]);}
    if(L.band){b.rect(20,headY-8,24,2,L.band);b.rect(30,headY-8,4,2,'#ffffff');}
    if(racketOn){const tx=serve?47:swing?56:follow?9:ready?48:48, ty=serve?5:swing?30:follow?20:ready?29:25;line(rx,ry,tx,ty+6,1.5,tri('#62483a'));const rc=tri(L.racket||A);for(let y=ty-8;y<=ty+8;y++)for(let x=tx-6;x<=tx+6;x++){if(!inEl(x,y,tx,ty,6,8))continue;if(!inEl(x,y,tx,ty,4,6))b.px(x,y,x<tx?rc[0]:rc[2]);else if(x%2===0||y%2===0)b.px(x,y,'#dce8ef');}}
    b.outline(OUT);return b;
  }
  R.studioChar=studioChar;
  R.makeChar = L => {
    const frames=(dir,poses,r)=>poses.map(f=>studioChar(L,dir,f,r));
    const walk={};for(const d of ['down','up'])walk[d]=frames(d,[0,1,2,4,5],false).map(b=>b.tex());
    const side=frames('side',[0,1,2,4,5],false);walk.right=side.map(b=>b.tex());walk.left=side.map(b=>b.flipX().tex());
    const match={front:frames('down',[0,1,2,3,4,5,6,7,8,9,10],true).map(b=>b.tex()),back:frames('up',[0,1,2,3,4,5,6,7,8,9,10],true).map(b=>b.tex())};
    return {walk,match,face:studioChar(L,'down',0,false).url(12,0,40,40)};
  };
  R.drawChar = drawChar;
  // Hand-drawn sprite sheets (assets/chars/<id>.png): 5 cells per row, built by tools/build_cast.py; cells 0-11 walk (0-1 front, 2-5 back,
  // 6-11 side facing left), 12-24 match poses. Standing height in px per sheet sets the size multiplier k.
  // id: [standing height px, cell px]; the 5 full sheets are hand-animated, the rest are built from front sprites (back view, racket poses)
  R.SHEETS = {"leandro":[90,136],"nino":[90,136],"jade":[87,136],"sora":[86,136],"ivo":[87,136],"iara":[88,136],"fogareu":[89,136],"gael":[90,136],"oto":[88,136],"elis":[85,136],"tome":[69,136],"kenji":[74,136],"lis":[68,136],"vera":[69,136],"caio":[70,136],"vito":[72,136],"rosa":[69,136],"ze":[68,136],"coco":[76,136],"guarda":[72,136],"marta":[70,136],"bento":[100,136],"duda":[72,136],"zara":[98,136],"rafa":[98,136],"davi":[100,136],"teo":[72,136],"lurdes":[69,136],"nina":[97,136],"lojista":[85,136],"capita":[70,136],"tita":[73,136],"cinza":[99,136],"bruma":[73,136],"neblina":[69,136],"ravi":[73,136],"kai":[102,136],"noa":[90,136],"sombra":[71,136],"bel":[85,136],"toni":[73,136],"pepe":[72,136],"flor":[69,136],"lu":[99,136],"vigia":[72,136],"sentinela":[72,136],"breno":[100,136],"dina":[69,136],"gil":[71,136],"beto":[72,136],"mila":[86,136],"monge":[69,136],"ume":[88,136],"p2":[90,136],"p2b":[86,136],"nara":[88,136],"bia":[77,112],"tuca":[78,112],"lia":[76,112],"pipo":[76,112],"otavio":[76,112]};
  const P0 = 12, POOL = Object.keys(R.SHEETS).filter(k => !['tuca', 'lia'].includes(k));
  function sheetChar(id) {
    const img = new Image(), jobs = [], SC = R.SHEETS[id][1];
    const fr = (i, flip) => {
      const c = document.createElement('canvas'); c.width = c.height = SC;
      const t = new THREE.CanvasTexture(c); t.magFilter = t.minFilter = THREE.NearestFilter; t.generateMipmaps = false;
      jobs.push(() => { const g = c.getContext('2d'); g.imageSmoothingEnabled = false; if (flip) { g.translate(SC, 0); g.scale(-1, 1); } g.drawImage(img, (i % 5) * SC, Math.floor(i / 5) * SC, SC, SC, 0, 0, SC, SC); t.needsUpdate = true; });
      return t;
    };
    const p = k => fr(P0 + k), side = [6, 7, 9, 8, 10], full = SC === 112; // full: hand-animated, no poses drawn from behind
    const walk = { down: [fr(0), fr(1), fr(1, true), fr(0), fr(1)], up: [fr(4), fr(3), fr(5), fr(4), fr(2)], left: side.map(i => fr(i)), right: side.map(i => fr(i, true)) };
    // match frames are built on first use, so people who only walk around the map stay light
    // 0 stand, 1/2/4/5 run, 3 forehand, 6 ready, 7 toss, 8 win, 9 dive, 10 follow-through, 11 backhand, 12 smash, 13 lost, 14 serve swing
    let mt = null;
    const poses = () => {
      const POSE = { 3: 3, 7: 1, 8: 11, 9: 8, 10: 4, 11: 5, 12: 7, 13: 12, 14: 2 }, front = [], back = [], rf = [fr(38), fr(39)], rb = [fr(40), fr(41)];
      front[0] = p(6); front[6] = p(0); back[0] = fr(31); back[6] = full ? back[0] : fr(25);
      front[1] = front[4] = rf[0]; front[2] = front[5] = rf[1]; back[1] = back[4] = rb[0]; back[2] = back[5] = rb[1];
      for (const f in POSE) { front[f] = p(POSE[f]); back[f] = full ? front[f] : fr(25 + POSE[f]); }
      return { front, back, left: [43, 42, 44, 42].map(i => fr(i)), right: [43, 42, 44, 42].map(i => fr(i, true)) };
    };
    img.onload = () => { jobs.splice(0).forEach(j => j()); };
    img.src = 'assets/chars/' + id + '.png';
    return { walk, get match() { if (!mt) { mt = poses(); if (img.complete && img.naturalWidth) jobs.splice(0).forEach(j => j()); } return mt; }, face: 'assets/chars/' + id + '_f.png', k: 0.89 * SC / R.SHEETS[id][0], sheet: true };
  }
  const cache = {};
  // looks without their own sprite (random ranking players) borrow one from the cast, picked by their id
  const sheetOf = L => R.SHEETS[L.id] ? L.id : POOL[[...String(L.id)].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7) % POOL.length];
  R.charCache = L => { const k = sheetOf(L); return cache[k] || (cache[k] = sheetChar(k)); };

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
  // crowd strip: three drawn fans (assets/hr/fan1-6) side by side, same 3:1 shape as the old procedural strip
  const fanImgs = [1, 2, 3, 4, 5, 6].map(n => { const im = new Image(); im.src = 'assets/hr/fan' + n + '.png'; return im; });
  R.crowdTex = seed => {
    const rn = R.seed(seed), cv = document.createElement('canvas'); cv.width = 120; cv.height = 40;
    const t = new THREE.CanvasTexture(cv); t.magFilter = t.minFilter = THREE.NearestFilter; t.generateMipmaps = false; t.wrapS = THREE.RepeatWrapping;
    const pick = [0, 1, 2].map(() => fanImgs[Math.floor(rn() * 6)]), flip = [0, 1, 2].map(() => rn() < 0.5), all = [t];
    t.clone = function () { const c = THREE.Texture.prototype.clone.call(this); all.push(c); return c; }; // clones share the canvas and refresh with it
    const draw = () => {
      if (!pick.every(im => im.complete && im.naturalWidth)) return;
      const g = cv.getContext('2d'); g.imageSmoothingEnabled = false; g.clearRect(0, 0, 120, 40);
      pick.forEach((im, i) => { g.save(); g.translate(i * 40 + 20, 40 - im.height); if (flip[i]) g.scale(-1, 1); g.drawImage(im, -im.width / 2, 0); g.restore(); });
      all.forEach(x => { x.needsUpdate = true; });
    };
    pick.forEach(im => im.addEventListener('load', draw)); draw();
    return t;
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
