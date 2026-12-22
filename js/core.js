// Shared helpers: math, colours, pixel buffers and a tiny pixel font.
window.RP = {};
{
  const R = RP;
  R.clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  R.rnd = (a, b) => a + Math.random() * (b - a);
  R.lerp = (a, b, t) => a + (b - a) * t;
  R.side = t => (t === 0 ? 1 : -1);
  R.rgb = h => {
    if (Array.isArray(h)) return h;
    const n = parseInt(h.slice(1), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  };
  const DK = [24, 26, 56], LT = [255, 250, 230];
  // k < 0 darkens toward a cool ink, k > 0 lightens toward a warm white
  R.shade = (c, k) => {
    c = R.rgb(c);
    const t = k < 0 ? DK : LT, a = Math.abs(k);
    return c.map((v, i) => Math.round(v + (t[i] - v) * a));
  };
  R.mix = (a, b, t) => {
    a = R.rgb(a); b = R.rgb(b);
    return a.map((v, i) => Math.round(v + (b[i] - v) * t));
  };
  R.seed = s => () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;

  class Buf {
    constructor(w, h) { this.w = w; this.h = h; this.d = new Uint8ClampedArray(w * h * 4); }
    px(x, y, c, a = 255) {
      x |= 0; y |= 0;
      if (x < 0 || y < 0 || x >= this.w || y >= this.h || !c) return;
      c = R.rgb(c);
      const i = (y * this.w + x) * 4;
      this.d[i] = c[0]; this.d[i + 1] = c[1]; this.d[i + 2] = c[2]; this.d[i + 3] = c[3] ?? a;
    }
    rect(x, y, w, h, c, a) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.px(x + i, y + j, c, a); }
    clear(x, y) { if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.d[(y * this.w + x) * 4 + 3] = 0; }
    a(x, y) { return x < 0 || y < 0 || x >= this.w || y >= this.h ? 0 : this.d[(y * this.w + x) * 4 + 3]; }
    outline(c) {
      const m = [];
      for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++)
        if (this.a(x, y) < 150 && (this.a(x - 1, y) > 150 || this.a(x + 1, y) > 150 || this.a(x, y - 1) > 150 || this.a(x, y + 1) > 150)) m.push(x, y);
      for (let i = 0; i < m.length; i += 2) this.px(m[i], m[i + 1], c);
    }
    flipX() {
      const b = new Buf(this.w, this.h);
      for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) {
        const s = (y * this.w + x) * 4, t = (y * this.w + this.w - 1 - x) * 4;
        for (let k = 0; k < 4; k++) b.d[t + k] = this.d[s + k];
      }
      return b;
    }
    tex(repeat) {
      const d = new Uint8Array(this.w * this.h * 4);
      for (let y = 0; y < this.h; y++) d.set(this.d.subarray(y * this.w * 4, (y + 1) * this.w * 4), (this.h - 1 - y) * this.w * 4);
      const t = new THREE.DataTexture(d, this.w, this.h, THREE.RGBAFormat);
      t.magFilter = t.minFilter = THREE.NearestFilter;
      if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
      t.needsUpdate = true;
      return t;
    }
    url(x = 0, y = 0, w = this.w, h = this.h) {
      const c = document.createElement('canvas');
      c.width = w; c.height = h;
      const id = new ImageData(w, h);
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
        const s = ((y + j) * this.w + x + i) * 4, t = (j * w + i) * 4;
        for (let k = 0; k < 4; k++) id.data[t + k] = this.d[s + k];
      }
      c.getContext('2d').putImageData(id, 0, 0);
      return c.toDataURL();
    }
  }
  R.Buf = Buf;

  R.FONT = {
    A: ['010', '101', '111', '101', '101'], B: ['110', '101', '110', '101', '110'], C: ['011', '100', '100', '100', '011'],
    D: ['110', '101', '101', '101', '110'], E: ['111', '100', '110', '100', '111'], F: ['111', '100', '110', '100', '100'],
    G: ['011', '100', '101', '101', '011'], H: ['101', '101', '111', '101', '101'], I: ['111', '010', '010', '010', '111'],
    L: ['100', '100', '100', '100', '111'], M: ['10001', '11011', '10101', '10001', '10001'], N: ['1001', '1101', '1011', '1001', '1001'],
    O: ['010', '101', '101', '101', '010'], P: ['110', '101', '110', '100', '100'], R: ['110', '101', '110', '101', '101'],
    S: ['011', '100', '010', '001', '110'], T: ['111', '010', '010', '010', '010'], U: ['101', '101', '101', '101', '111'],
    X: ['101', '101', '010', '101', '101'], V: ['101', '101', '101', '101', '010'], Y: ['101', '101', '010', '010', '010'],
    Q: ['010', '101', '101', '110', '011'], J: ['001', '001', '001', '101', '010'], K: ['101', '101', '110', '101', '101'], W: ['10001', '10001', '10101', '11011', '10001'], Z: ['111', '001', '010', '100', '111'], ' ': ['00', '00', '00', '00', '00']
  };
  R.textW = (s, k = 1) => ([...s].reduce((w, ch) => w + (R.FONT[ch] || R.FONT[' '])[0].length + 1, 0) - 1) * k;
  R.text = (b, s, x, y, c, k = 1) => {
    for (const ch of s) {
      const g = R.FONT[ch] || R.FONT[' '];
      g.forEach((row, j) => { for (let i = 0; i < row.length; i++) if (row[i] === '1') b.rect(x + i * k, y + j * k, k, k, c); });
      x += (g[0].length + 1) * k;
    }
  };

  let shT = null;
  R.shadowTex = () => {
    if (shT) return shT;
    // a clean ellipse in three alpha steps
    const N = 48, b = new Buf(N, N);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const d = Math.hypot(x - 23.5, y - 23.5) / 24;
      if (d < 1) b.px(x, y, [6, 30, 44], d < 0.72 ? 255 : d < 0.87 ? 165 : 80);
    }
    shT = b.tex();
    return shT;
  };
  // high-resolution art (assets/hr, cut from the v4 high-res pack): textures load once and are shared; HR_AS gives
  // width/height so sprites keep their proportions before the image arrives
  const hrCache = {};
  R.HR_AS = { stands: 3.64, fan1: 1.05, fan2: 1.08, fan3: 0.95, fan4: 0.83, fan5: 0.9, fan6: 0.93, tree: 0.64, cherry: 0.73, pine: 0.62, pine2: 0.62, palm: 0.75, autumn: 0.83, bench: 2.23, bench2: 1.49, lamp: 0.38, lamp2: 0.59, bin: 0.7,
    fountain: 1.3, umbrella: 0.82, statue: 0.47, trophy: 1.11, trophy2: 0.75, bike: 0.89, burstW: 1.44, burstP: 1.5, burstO: 1.23, comet: 2.69, gsm: 4.31,
    sc_beach: 1.42, sc_stadium: 1.33, sc_temple: 1.34, sc_snow: 1.29, sc_harbor: 0.94, sc_town: 1.02, sc_park: 1.0, sc_city: 0.86, champ_back: 3.39,
    tree: 0.88, tree2: 0.85, tree3: 0.89, tree4: 0.85, cherry: 0.85, autumn: 0.89, pine: 0.48, pine2: 0.6, bench: 1.89, bench2: 1.89, lamp: 0.32, lamp2: 0.3, bin: 0.94, umbrella: 0.86, umb2: 0.9, chair: 0.57,
    rock: 1.12, rock2: 1.26, vend: 0.68, banB: 0.8, banR: 0.78, banY: 0.78, board: 1.17, flood: 0.51, flowers: 1.11, bush: 1.0, fence: 1.77,
    palm: 0.81, palm2: 0.91, snowtree: 0.8, tree5: 0.88, cherry2: 0.98, autumn: 0.9, fountain: 1.02, hedge: 1.74, signpost: 0.64 };
  R.hr = name => {
    if (hrCache[name]) return hrCache[name];
    const t = new THREE.TextureLoader().load('assets/hr/' + name + '.png');
    t.magFilter = t.minFilter = THREE.NearestFilter; t.generateMipmaps = false;
    return (hrCache[name] = t);
  };
  R.shadowMat = () => new THREE.MeshBasicMaterial({ map: R.shadowTex(), transparent: true, opacity: 0.42, depthWrite: false });

  // short vibration on phones (can be turned off in the menu)
  R.haptics = (() => { try { return localStorage.getItem('rally-haptics') !== '0'; } catch (e) { return true; } })();
  R.buzz = ms => { if (R.haptics && navigator.vibrate) try { navigator.vibrate(ms); } catch (e) {} };
  // ---------- sky: time of day, rain, scene tinting ----------
  // hour 0..24 -> tint colour + night factor (0 day .. 1 night)
  const SKY = [[0, '#5a68ac', 1], [4.5, '#5a68ac', 1], [5.6, '#a89cc8', 0.6], [6.4, '#ffd0b0', 0.15], [8, '#ffffff', 0], [16.5, '#ffffff', 0], [18, '#ffc08a', 0.1], [19.2, '#a88cc0', 0.55], [20.3, '#5a68ac', 1], [24, '#5a68ac', 1]];
  R.sky = (hour, rain = 0) => {
    let i = 0; while (i < SKY.length - 2 && hour >= SKY[i + 1][0]) i++;
    const [h0, c0, n0] = SKY[i], [h1, c1, n1] = SKY[i + 1], k = (hour - h0) / (h1 - h0 || 1);
    const c = new THREE.Color(c0).lerp(new THREE.Color(c1), k);
    if (rain) c.lerp(new THREE.Color('#7c8aa2'), 0.45 * rain);
    return { tint: c, night: n0 + (n1 - n0) * k };
  };
  R.clockText = hour => { const h = Math.floor(hour) % 24, m = Math.floor((hour % 1) * 60 / 10) * 10; return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`; };
  // multiply every material colour in a scene by tint (originals cached); userData.noTint skips
  R.tintScene = (scene, tint, base) => {
    scene.traverse(o => {
      if (o.userData.noTint) return;
      const ms = Array.isArray(o.material) ? o.material : o.material ? [o.material] : [];
      for (const m of ms) {
        if (!m.color || m.userData.noTint) continue;
        if (!m.userData.c0) m.userData.c0 = m.color.clone();
        m.color.copy(m.userData.c0).multiply(tint);
      }
    });
    if (base) { scene.background.copy(base).multiply(tint); if (scene.fog) scene.fog.color.copy(scene.background); }
  };
  // soft round glow (additive) for lamps at night
  let glT = null;
  R.glowTex = () => {
    if (glT) return glT;
    const b = new Buf(16, 16), B = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
      const v = (1 - Math.hypot(x - 7.5, y - 7.5) / 8) * 20;
      if (v > B[y % 4][x % 4]) b.px(x, y, v > 12 ? [255, 236, 170] : [200, 160, 90]);
    }
    return (glT = b.tex());
  };
  // falling rain streaks around a moving centre
  R.makeRain = (scene, n = 420, box = 26, top = 14) => {
    const pos = new Float32Array(n * 6), sp = new Float32Array(n);
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const mat = new THREE.LineBasicMaterial({ color: '#d4e6ff', transparent: true, opacity: 0.55 }); mat.userData.noTint = true;
    const lines = new THREE.LineSegments(geo, mat); lines.frustumCulled = false; lines.visible = false; scene.add(lines);
    const seed = () => [Math.random() * box - box / 2, Math.random() * top, Math.random() * box - box / 2];
    const P = Array.from({ length: n }, (_, i) => { sp[i] = 16 + Math.random() * 8; return seed(); });
    return {
      lines,
      update(dt, cx, cz, amt) {
        lines.visible = amt > 0.02; if (!lines.visible) return;
        mat.opacity = 0.55 * amt;
        const show = Math.floor(n * amt);
        for (let i = 0; i < n; i++) {
          const p = P[i]; p[1] -= sp[i] * dt; p[0] -= dt * 2;
          if (p[1] < 0) { p[1] = top; p[0] = Math.random() * box - box / 2; p[2] = Math.random() * box - box / 2; }
          const o = i * 6, x = cx + p[0], z = cz + p[2], y = i < show ? p[1] : -50;
          pos[o] = x; pos[o + 1] = y; pos[o + 2] = z; pos[o + 3] = x + 0.08; pos[o + 4] = y + 0.55; pos[o + 5] = z;
        }
        geo.attributes.position.needsUpdate = true;
      }
    };
  };
}
