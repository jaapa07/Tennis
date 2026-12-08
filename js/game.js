// RPG layer: cast, dialogue, progression (XP, levels, stats, coins, gear, partners, quests), menus, saving and the main loop.
{
  const R = RP, $ = s => document.querySelector(s);
  if (!window.THREE) { $('#load').textContent = 'Não consegui carregar o three.js. Confira a conexão e recarregue.'; throw new Error('three.js missing'); }

  // ---------- cast (all original) ----------
  const LOOK = {
    tuca: { skin: '#e8b48a', hair: '#ffcf3a', style: 'spiky', shirt: '#8a5cf0', trim: '#ffd23f', shorts: '#2b3270', band: '#ff5d4f', racket: '#ff5d4f', eye: '#3a6ad8' },
    lia: { skin: '#b9784f', hair: '#36c46e', style: 'pony', shirt: '#ffffff', trim: '#36c46e', shorts: '#1f8a4c', skirt: true, racket: '#36c46e', eye: '#2e9e5b' },
    marta: { skin: '#8d5a3b', hair: '#e8e8e8', style: 'cap', cap: '#e84a5f', shirt: '#e84a5f', trim: '#ffffff', shorts: '#2a2a3a' },
    bento: { skin: '#f2c7a0', hair: '#7a4a2a', style: 'short', shirt: '#ffb03a', trim: '#ffffff', shorts: '#3a3a5a' },
    pipo: { skin: '#f7d6b5', hair: '#ff8a1e', style: 'spiky', shirt: '#3aa0ff', trim: '#ffffff', shorts: '#1b3a7a', band: '#ffd23f', racket: '#3aa0ff' },
    nino: { skin: '#c98a5d', hair: '#2b1a12', style: 'short', shirt: '#3aa0ff', trim: '#ffffff', shorts: '#1b3a7a', racket: '#3aa0ff' },
    duda: { skin: '#8d5a3b', hair: '#2b1a12', style: 'afro', shirt: '#ffd23f', trim: '#e84a5f', shorts: '#e84a5f', skirt: true, racket: '#e84a5f' },
    zara: { skin: '#f2c7a0', hair: '#b23a8a', style: 'buns', shirt: '#ffd23f', trim: '#e84a5f', shorts: '#e84a5f', skirt: true, racket: '#e84a5f' },
    kenji: { skin: '#e8c09a', hair: '#1b1b2a', style: 'cap', cap: '#2e9e5b', shirt: '#2e9e5b', trim: '#ffffff', shorts: '#f4f4f4', racket: '#2e9e5b' },
    rafa: { skin: '#b9784f', hair: '#5a3a22', style: 'long', shirt: '#2e9e5b', trim: '#ffffff', shorts: '#f4f4f4', racket: '#2e9e5b' },
    iara: { skin: '#c98a5d', hair: '#1b2a4a', style: 'long', shirt: '#ff8a3d', trim: '#ffffff', shorts: '#2f6fb5', skirt: true, band: '#ffffff', racket: '#ff8a3d', eye: '#2a6a8a' },
    davi: { skin: '#e8b48a', hair: '#e8c070', style: 'bob', shirt: '#2f6fb5', trim: '#ff8a3d', shorts: '#ff8a3d', racket: '#2f6fb5' },
    bia: { skin: '#f7d6b5', hair: '#ff4fa0', style: 'pony', shirt: '#2a2a3e', trim: '#ff4fa0', shorts: '#2a2a3e', skirt: true, band: '#ff4fa0', racket: '#ff4fa0' },
    teo: { skin: '#8d5a3b', hair: '#1b1b2a', style: 'spiky', shirt: '#2a2a3e', trim: '#ff4fa0', shorts: '#2a2a3e', racket: '#ff4fa0' },
    otavio: { skin: '#e8b48a', hair: '#c0c0d0', style: 'short', shirt: '#ffffff', trim: '#d4a017', shorts: '#ffffff', band: '#d4a017', racket: '#d4a017' },
    vera: { skin: '#c98a5d', hair: '#d4a017', style: 'long', shirt: '#ffffff', trim: '#d4a017', shorts: '#ffffff', skirt: true, racket: '#d4a017' },
    guarda: { skin: '#e8b48a', hair: '#3a2a1a', style: 'cap', cap: '#1f4fb8', shirt: '#1f4fb8', trim: '#ffd23f', shorts: '#2a2a3a' },
    lurdes: { skin: '#f2c7a0', hair: '#d8d8e0', style: 'buns', shirt: '#a05ad8', trim: '#ffffff', shorts: '#5a3a8a', skirt: true },
    caio: { skin: '#8d5a3b', hair: '#1b1b2a', style: 'cap', cap: '#ff5d4f', shirt: '#ffd23f', trim: '#ff5d4f', shorts: '#3a5aa8' },
    nina: { skin: '#e8b48a', hair: '#7a3a1a', style: 'long', shirt: '#36c46e', trim: '#ffffff', shorts: '#2a6a4a', skirt: true },
    lojista: { skin: '#f2c7a0', hair: '#4a2a1a', style: 'bob', shirt: '#f0a020', trim: '#ffffff', shorts: '#6a4a2a', skirt: true },
    ze: { skin: '#b9784f', hair: '#e8e8e8', style: 'cap', cap: '#f4e2b0', shirt: '#3a7bd5', trim: '#ffffff', shorts: '#4a4a5a' },
    tome: { skin: '#e8c09a', hair: '#ffffff', style: 'short', shirt: '#8a5a32', trim: '#e8c070', shorts: '#4a3a2a' },
    // 2P exhibition outfit for player 2
    p2: { skin: '#f2c7a0', hair: '#ff5d4f', style: 'spiky', shirt: '#36c46e', trim: '#ffffff', shorts: '#1f5a3a', band: '#ffffff', racket: '#36c46e' },
    p2b: { skin: '#8d5a3b', hair: '#1b1b2a', style: 'buns', shirt: '#36c46e', trim: '#ffd23f', shorts: '#1f5a3a', skirt: true, racket: '#36c46e' }
  };
  Object.keys(LOOK).forEach(k => { LOOK[k].id = k; });
  const NAME = { tuca: 'Tuca', lia: 'Lia', marta: 'Treinadora Marta', bento: 'Bento', pipo: 'Pipo', nino: 'Nino', duda: 'Duda', zara: 'Zara', kenji: 'Kenji', rafa: 'Rafa', iara: 'Iara', davi: 'Davi', bia: 'Bia Faísca', teo: 'Téo', otavio: 'Otávio Trovão', vera: 'Vera', guarda: 'Guarda Rui', lurdes: 'Dona Lurdes', caio: 'Caio', nina: 'Nina', lojista: 'Dona Cida', ze: 'Seu Zé', tome: 'Velho Tomé', sign: 'Placa', p2: 'J2', p2b: 'J2' };

  const RIVALS = {
    treino: { id: 'marta', partner: 'bento', surface: 'hard', venue: 'park', games: 1, xp: 20, coins: 10, ai: { spd: 0.75, err: 0.2, pow: 0.85 } },
    pipo: { id: 'pipo', partner: 'nino', order: 0, surface: 'hard', venue: 'park', games: 2, xp: 45, coins: 30, ai: { spd: 0.82, err: 0.17, pow: 0.9 },
      hi: ['Ei, novata da Academia! Eu sou o Pipo, o rei da quadra do parque.', 'Topa uma partida de duplas? Eu e o Nino contra você e a sua dupla!'],
      won: ['Tá bom, tá bom... você manda bem. A Duda, na quadra de grama ali do lado, é bem mais difícil.', 'Ah, e o Nino disse que quer jogar com você qualquer dia. Fala com a Marta!'], lost: ['Hehe! Volta quando treinar mais!'] },
    duda: { id: 'duda', partner: 'zara', order: 1, surface: 'grass', venue: 'park', games: 2, xp: 70, coins: 40, ai: { spd: 0.9, err: 0.13, pow: 0.97 },
      hi: ['Você venceu o Pipo? Legal! Eu jogo na grama: a bola corre baixa e rápida.', 'Eu e a Zara topamos. Vamos?'],
      won: ['Que reflexo! O Kenji joga no saibro, lá no Campo do Lago, ao sul. Paciência lá, hein!'], lost: ['Na grama tem que chegar antes da bola. Tente de novo!'] },
    kenji: { id: 'kenji', partner: 'rafa', order: 2, surface: 'clay', venue: 'meadow', games: 2, xp: 100, coins: 50, ai: { spd: 0.98, err: 0.1, pow: 1.02 },
      hi: ['No saibro a bola sobe alto e anda devagar. Os pontos ficam longos.', 'Eu e o Rafa não erramos fácil. Aceita o desafio?'],
      won: ['Excelente. Agora vá para a Praia Coral, a leste. A Iara joga na areia descalça!'], lost: ['No saibro, constância vence força. Volte mais forte.'] },
    iara: { id: 'iara', partner: 'davi', order: 3, surface: 'sand', venue: 'beach', games: 2, xp: 125, coins: 60, ai: { spd: 1, err: 0.09, pow: 1.04 },
      hi: ['Oi! Bem-vinda à Praia Coral. Aqui a areia segura a bola: ela quica baixinho e morre rápido.', 'Eu e o Davi somos a dupla do pôr do sol. Encara?'],
      won: ['Que pernas! A Bia Faísca treina lá no Pico Ventania, a oeste, depois do desfiladeiro. Boa sorte na subida!'], lost: ['Na areia, chegue perto da bola e use o slice. Volta depois!'] },
    bia: { id: 'bia', partner: 'teo', order: 4, surface: 'peak', venue: 'mountain', games: 3, xp: 150, coins: 80, ai: { spd: 1.05, err: 0.075, pow: 1.08 },
      hi: ['Então você é quem anda ganhando de todo mundo? Subiu o Pico só pra me ver?', 'Aqui em cima o ar é fino e a bola voa. Sou a Bia Faísca. Se passar por mim, o Guarda libera a Arena.'],
      won: ['Uau... você mereceu. A ponte para a Arena Ciano está aberta. O Otávio te espera!'], lost: ['Rápido demais pra você? Treine a velocidade e volte!'] },
    otavio: { id: 'otavio', partner: 'vera', order: 5, surface: 'hard', venue: 'arena', games: 3, xp: 260, coins: 150, ai: { spd: 1.12, err: 0.05, pow: 1.14 },
      hi: ['Então você chegou até a Arena Ciano. Eu sou Otávio Trovão, campeão invicto.', 'Eu e a Vera jogamos diante de toda a torcida. Pronta para a final da Copa Ciano?'],
      won: ['...Inacreditável. A Copa Ciano é sua. Bem-vinda ao topo, campeã.'], lost: ['A torcida esperava mais. Volte quando estiver à altura.'] }
  };
  const ORDER = ['pipo', 'duda', 'kenji', 'iara', 'bia'];
  const ALL = ORDER.concat('otavio');

  // partners: Lia from the start, each rival's partner joins after you beat that rival
  const PARTNERS = {
    lia: { spd: 1, err: 0.05, pow: 1, d: 'Equilibrada, cobre bem a rede' },
    nino: { spd: 0.95, err: 0.07, pow: 1.05, by: 'pipo', d: 'Bate forte, erra um pouco mais' },
    zara: { spd: 1.08, err: 0.06, pow: 0.96, by: 'duda', d: 'Muito rápida, golpes leves' },
    rafa: { spd: 0.96, err: 0.03, pow: 1, by: 'kenji', d: 'Quase nunca erra' },
    davi: { spd: 1.04, err: 0.05, pow: 1.02, by: 'iara', d: 'Rápido e firme' },
    teo: { spd: 1.08, err: 0.04, pow: 1.08, by: 'bia', d: 'O mais completo da vila' }
  };
  const ITEMS = {
    leve: { n: 'Raquete Leve', slot: 'racket', price: 60, b: { c: 1 }, d: '+1 Controle' },
    pesada: { n: 'Raquete Pesada', slot: 'racket', price: 60, b: { f: 1 }, d: '+1 Força' },
    trovao: { n: 'Raquete Trovão', slot: 'racket', price: 150, b: { f: 2, c: -1 }, d: '+2 Força, −1 Controle' },
    turbo: { n: 'Tênis Turbo', slot: 'shoes', price: 80, b: { v: 1 }, d: '+1 Velocidade' },
    nuvem: { n: 'Tênis Nuvem', slot: 'shoes', price: 0, b: { v: 1, c: 1 }, d: '+1 Velocidade, +1 Controle', gift: true },
    munhe: { n: 'Munhequeira', slot: 'acc', price: 50, b: { s: 1 }, d: '+1 Saque' }
  };
  const SLOT = { racket: 'Raquete', shoes: 'Tênis', acc: 'Acessório' };
  const SHOP = ['leve', 'pesada', 'turbo', 'munhe', 'trovao'];
  // Dona Lurdes's lost balls
  const BALLS = [
    { id: 'b1', x: 4.5, y: 29.5 }, { id: 'b2', x: 12.5, y: 52.5 }, { id: 'b3', x: 56.5, y: 15.5 },
    { id: 'b4', x: 47.5, y: 50.5 }, { id: 'b5', x: 24.5, y: 49.3 }, { id: 'b6', x: 44.5, y: 35.5 }
  ];

  // ---------- state ----------
  const SAVE = 'rally-rpg-2';
  const fresh = () => ({ lv: 1, xp: 0, pts: 0, f: 3, v: 3, c: 3, s: 3, beat: {}, x: 22, y: 22.2, dir: 'down', champ: false, intro: false, wins: 0, matches: 0, auto: false,
    coins: 20, inv: [], eq: { racket: null, shoes: null, acc: null }, partner: 'lia', balls: [], quest: 0, train: 0, seen: {} });
  let st = fresh();
  const hasSave = () => { try { return !!localStorage.getItem(SAVE); } catch (e) { return false; } };
  const load = () => { try { const d = JSON.parse(localStorage.getItem(SAVE)); if (d && typeof d.lv === 'number') return { ...fresh(), ...d, eq: { ...fresh().eq, ...d.eq } }; } catch (e) {} return null; };
  const save = () => {
    if (scene === 'world' && mode === 'play') { const p = R.World.player; st.x = +p.x.toFixed(2); st.y = +p.y.toFixed(2); st.dir = p.dir; }
    try { localStorage.setItem(SAVE, JSON.stringify(st)); } catch (e) {}
  };
  const need = lv => 40 + 30 * lv;
  const beatCount = () => ORDER.filter(k => st.beat[k]).length;
  const STATS = [['f', 'Força', 'golpes mais rápidos'], ['v', 'Velocidade', 'corre mais na quadra'], ['c', 'Controle', 'mira precisa e alcance maior'], ['s', 'Saque', 'saque forte e certeiro']];
  const bonus = k => Object.values(st.eq).reduce((a, id) => a + ((id && ITEMS[id].b[k]) || 0), 0);
  const eff = () => { const o = {}; STATS.forEach(([k]) => { o[k] = R.clamp(st[k] + bonus(k), 1, 12); }); return o; };

  // ---------- input (player 1 and, in 2P, player 2) ----------
  const held = { u: 0, d: 0, l: 0, r: 0 }, held2 = { u: 0, d: 0, l: 0, r: 0 };
  let shift = 0, bHeld = 0;
  const vecOf = h => () => { const x = h.r - h.l, y = h.d - h.u, m = Math.hypot(x, y) || 1; return { x: x / m, y: y / m }; };
  R.input = { held, get run() { return !!(shift || bHeld); }, vec: vecOf(held) };
  R.input2 = { held: held2, run: false, vec: vecOf(held2) };
  const KEYS = { ArrowUp: 'u', KeyW: 'u', ArrowDown: 'd', KeyS: 'd', ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r' };
  const ACT = { KeyJ: 'a', Space: 'a', KeyZ: 'a', Enter: 'a', KeyK: 'b', KeyX: 'b', KeyL: 'lob', KeyC: 'lob', Escape: 'menu', KeyM: 'menu', Tab: 'menu' };
  // in 2P: P1 = WASD + F/G/H, P2 = arrows + K/L/O (or numpad 1/2/3)
  const K2P1 = { KeyW: 'u', KeyS: 'd', KeyA: 'l', KeyD: 'r', KeyF: 'a', KeyG: 'b', KeyH: 'lob', Space: 'a' };
  const K2P2 = { ArrowUp: 'u', ArrowDown: 'd', ArrowLeft: 'l', ArrowRight: 'r', KeyK: 'a', KeyL: 'b', KeyO: 'lob', Numpad1: 'a', Numpad2: 'b', Numpad3: 'lob', Enter: 'a' };
  const twoP = () => scene === 'match' && matchCfg && matchCfg.p2;
  addEventListener('keydown', e => {
    if (twoP()) {
      const k1 = K2P1[e.code], k2 = K2P2[e.code];
      if (k1 || k2 || e.code === 'Escape') e.preventDefault();
      if (e.repeat) return;
      if (k1) { if ('udlr'.includes(k1) && k1.length === 1) held[k1] = 1; press(k1, 1); }
      if (k2) { if ('udlr'.includes(k2) && k2.length === 1) held2[k2] = 1; press(k2, 2); }
      return;
    }
    if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') shift = 1;
    const m = KEYS[e.code], a = ACT[e.code];
    if (m || a) e.preventDefault();
    if (e.repeat) return;
    if (m) { held[m] = 1; press(m); }
    if (a) { if (a === 'b') bHeld = 1; press(a); }
  });
  addEventListener('keyup', e => {
    if (twoP()) {
      const k1 = K2P1[e.code], k2 = K2P2[e.code];
      if (k1) { if (k1 in held) held[k1] = 0; release(k1, 1); }
      if (k2) { if (k2 in held2) held2[k2] = 0; release(k2, 2); }
      return;
    }
    if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') shift = 0;
    const m = KEYS[e.code], a = ACT[e.code];
    if (m) held[m] = 0;
    if (a) { if (a === 'b') bHeld = 0; release(a); }
  });
  addEventListener('blur', () => { for (const k in held) held[k] = held2[k] = 0; shift = bHeld = 0; });
  document.querySelectorAll('.pad button').forEach(bt => {
    const k = bt.dataset.k, mv = 'udlr'.includes(k) && k.length === 1;
    const dn = e => { e.preventDefault(); bt.setPointerCapture?.(e.pointerId); bt.classList.add('dn'); if (mv) held[k] = 1; if (k === 'b') bHeld = 1; press(k); };
    const up = () => { if (!bt.classList.contains('dn')) return; bt.classList.remove('dn'); if (mv) held[k] = 0; if (k === 'b') bHeld = 0; release(k); };
    bt.addEventListener('pointerdown', dn);
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(t => bt.addEventListener(t, up));
    bt.addEventListener('contextmenu', e => e.preventDefault());
  });

  // ---------- UI helpers ----------
  let mode = 'title', scene = 'world', busy = false, matchCfg = null;
  function fade(fn) {
    if (busy) return; busy = true;
    const f = $('#fade'); f.classList.add('on');
    setTimeout(() => { fn(); setTimeout(() => { f.classList.remove('on'); busy = false; }, 120); }, 320);
  }
  function setScene(s) { scene = s; document.body.dataset.scene = s; }
  function hud() {
    $('#lv').textContent = 'Nv ' + st.lv;
    $('#xpbar i').style.width = Math.min(100, (st.xp / need(st.lv)) * 100) + '%';
    $('#xpt').textContent = `${st.xp}/${need(st.lv)} XP`;
    $('#coins').textContent = st.coins;
    $('#trophies').innerHTML = ORDER.map(k => `<span class="tr${st.beat[k] ? ' on' : ''}" title="${NAME[k]}"></span>`).join('') + `<span class="tr crown${st.champ ? ' on' : ''}" title="Copa Ciano"></span>`;
    $('#ptsBadge').hidden = !st.pts;
    $('#ptsBadge').textContent = `+${st.pts} pontos · Esc`;
  }
  let bannerT = 0;
  function banner(text) { const b = $('#banner'); b.textContent = text; b.classList.add('on'); clearTimeout(bannerT); bannerT = setTimeout(() => b.classList.remove('on'), 2200); }
  function toast(text) { const t = $('#toast'); t.textContent = text; t.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('on'), 1800); }
  const MUSIC = { north: 'arena', mountain: 'mountain', beach: 'beach', meadow: 'town', village: 'town' };
  let curRegion = 'village';

  // ---------- dialogue ----------
  const D = { open: false, pages: [], i: 0, shown: 0, sel: 0, cb: null, result: null };
  function talk(pages, cb) {
    D.open = true; D.pages = pages; D.i = 0; D.cb = cb || null; D.result = null;
    $('#dialog').hidden = false; showPage();
  }
  function showPage() {
    const p = D.pages[D.i];
    D.shown = 0; D.sel = 0;
    $('#dname').textContent = p.who ? NAME[p.who] || p.who : '';
    const face = $('#dface');
    if (p.who && LOOK[p.who]) { face.src = R.charCache(LOOK[p.who]).face; face.hidden = false; } else face.hidden = true;
    $('#dtext').textContent = '';
    $('#dchoices').innerHTML = '';
    $('#dnext').hidden = true;
  }
  function renderChoices() {
    const p = D.pages[D.i];
    $('#dchoices').innerHTML = (p.choices || []).map((c, i) => `<button class="${i === D.sel ? 'sel' : ''}${c.off ? ' off' : ''}" data-i="${i}">${c.t}</button>`).join('');
    $('#dchoices').querySelectorAll('button').forEach(b => b.addEventListener('click', () => { D.sel = +b.dataset.i; dialogPress('a'); }));
  }
  function dialogUpdate(dt) {
    if (!D.open) return;
    const p = D.pages[D.i];
    if (D.shown < p.text.length) {
      const before = Math.floor(D.shown);
      D.shown = Math.min(p.text.length, D.shown + dt * 48);
      if (Math.floor(D.shown) !== before && before % 3 === 0) R.Audio.sfx(760, 0.02, 0.015);
      $('#dtext').textContent = p.text.slice(0, Math.floor(D.shown));
      if (D.shown >= p.text.length) { if (p.choices) renderChoices(); else $('#dnext').hidden = false; }
    }
  }
  function dialogPress(k) {
    const p = D.pages[D.i];
    if (D.shown < p.text.length) {
      if (k === 'a' || k === 'b') { D.shown = p.text.length; $('#dtext').textContent = p.text; if (p.choices) renderChoices(); else $('#dnext').hidden = false; }
      return;
    }
    if (p.choices) {
      if (k === 'u' || k === 'l') { D.sel = (D.sel + p.choices.length - 1) % p.choices.length; renderChoices(); return; }
      if (k === 'd' || k === 'r') { D.sel = (D.sel + 1) % p.choices.length; renderChoices(); return; }
      if (k === 'b') { D.sel = p.choices.length - 1; }
      if (k !== 'a' && k !== 'b') return;
      D.result = p.choices[D.sel].v;
      R.Audio.sfx(880, 0.05);
    } else if (k !== 'a' && k !== 'b') return;
    if (D.i < D.pages.length - 1 && !p.choices) { D.i++; showPage(); return; }
    D.open = false; $('#dialog').hidden = true;
    const cb = D.cb, res = D.result; D.cb = null;
    if (cb) cb(res);
  }
  const say = (who, ...lines) => lines.map(text => ({ who, text }));
  const pick = a => a[Math.floor(Math.random() * a.length)];

  // ---------- NPC talk ----------
  function rivalReady(id) { const r = RIVALS[id]; return r.order === 5 ? beatCount() === 5 : r.order === 0 || st.beat[ORDER[r.order - 1]]; }
  function talkRival(id) {
    const r = RIVALS[id];
    if (!st.intro) return talk(say(id, 'Você é nova por aqui? Fale com a Treinadora Marta primeiro, na porta da Academia.'));
    if (!rivalReady(id)) return talk(say(id, `Ainda não é hora. Vença ${NAME[ORDER[r.order - 1]]} primeiro e depois a gente conversa.`));
    if (st.beat[id]) return talk([{ who: id, text: 'Quer uma revanche? Desta vez vale menos XP, mas é um bom treino.', choices: [{ t: 'Revanche!', v: 1 }, { t: 'Agora não', v: 0 }] }], v => { if (v) startMatch(id); });
    const pages = say(id, ...r.hi);
    pages[pages.length - 1].choices = [{ t: 'Desafiar!', v: 1 }, { t: 'Agora não', v: 0 }];
    talk(pages, v => { if (v) startMatch(id); else talk(say(id, 'Tô aqui quando quiser.')); });
  }
  const unlockedPartners = () => Object.keys(PARTNERS).filter(k => !PARTNERS[k].by || st.beat[PARTNERS[k].by]);
  function choosePartner() {
    const list = unlockedPartners();
    talk([{ who: 'marta', text: list.length > 1 ? 'Quem vai ser sua dupla? Cada um tem um jeito de jogar.' : 'Por enquanto só a Lia está livre. Vença os rivais e os parceiros deles vão querer jogar com você!', choices: list.map(k => ({ t: NAME[k] + (st.partner === k ? ' ✓' : ''), v: k })).concat({ t: 'Voltar', v: 0 }) }], v => {
      if (!v) return;
      st.partner = v; R.World.setPartner(LOOK[v]); save();
      talk(say(v, v === 'lia' ? 'Juntas de novo, Tuca!' : `Valeu, Tuca! ${PARTNERS[v].d}. Bora!`));
    });
  }
  function training() {
    talk(say('marta', 'Treino de alvos: a máquina lança 15 bolas. Devolva nos anéis coloridos do outro lado.', `Seu recorde: ${st.train} alvos. Passe de 8 e ganha um prêmio!`), () => startTraining());
  }
  function shopTalk() {
    const opts = SHOP.map(id => { const it = ITEMS[id], own = st.inv.includes(id); return { t: `${it.n} · ${own ? 'comprado' : it.price + ' moedas'}`, v: id, off: own || st.coins < it.price }; });
    talk([{ who: 'lojista', text: `Bem-vinda à Loja! Você tem ${st.coins} moedas. O que vai levar?`, choices: opts.concat({ t: 'Sair', v: 0 }) }], id => {
      if (!id) return talk(say('lojista', 'Volte sempre! Os itens comprados ficam em Equipamento, no menu.'));
      const it = ITEMS[id];
      if (st.inv.includes(id)) return talk(say('lojista', 'Você já tem esse! Equipe pelo menu (Esc).'), shopTalk);
      if (st.coins < it.price) return talk(say('lojista', `Faltam ${it.price - st.coins} moedas. Vença partidas para ganhar mais!`), shopTalk);
      st.coins -= it.price; st.inv.push(id); if (!st.eq[it.slot]) st.eq[it.slot] = id;
      R.Audio.sfx(1320, 0.1, 0.06); hud(); save();
      talk(say('lojista', `${it.n}: ${it.d}. ${st.eq[it.slot] === id ? 'Já está equipado!' : 'Equipe pelo menu quando quiser.'}`), shopTalk);
    });
  }
  const TALK = {
    marta() {
      if (!st.intro) {
        st.intro = true; save();
        return talk([
          ...say('marta', 'Tuca! Bem-vinda à Academia Maré, na Vila Raquete.', 'Este ano a Copa Ciano vai ser na Arena, do outro lado do rio. Só joga a final quem vencer os 5 rivais da região.', 'Tem rival na vila, no Campo do Lago, na Praia Coral e lá em cima, no Pico Ventania.', 'A Lia vai ser sua dupla. Ela cuida da rede, você cuida do fundo.'),
          ...say('lia', 'Oi, Tuca! Bora ganhar essa copa juntas!'),
          ...say('marta', 'Na quadra: A é topspin, B é slice e L é balão. Segure o botão antes da bola chegar para carregar o golpe.', 'Cada partida vale XP e moedas. Com moedas você compra raquetes e tênis na Loja.', 'Comece pelo Pipo, na quadra do parque, logo ao sul. Boa sorte!')
        ], () => hud());
      }
      talk([{ who: 'marta', text: 'Precisa de alguma coisa?', choices: [{ t: 'Treino de alvos', v: 'alvo' }, { t: 'Amistoso', v: 'treino' }, { t: 'Trocar dupla', v: 'dupla' }, { t: 'Dicas', v: 'dica' }, { t: 'Tchau', v: 0 }] }], v => {
        if (v === 'treino') startMatch('treino');
        if (v === 'alvo') training();
        if (v === 'dupla') choosePartner();
        if (v === 'dica') talk(say('marta', pick(['Com ↓ na hora do slice sai uma curtinha. Funciona bem contra quem joga no fundo.', 'Na grama a bola quica baixo: chegue antes dela.', 'No saibro a bola sobe alto: é a hora do smash.', 'Na areia a bola morre rápido. Fique perto da rede!', 'No Pico a quadra é rápida: saque forte rende muito.', 'No saque, aperte A para lançar e de novo quando a bola estiver no alto.', 'Quando o rival dá um balão, aparece um anel amarelo no chão. Esteja lá e bata forte!'])));
      });
    },
    guarda() {
      const n = beatCount();
      if (n < 5) return talk(say('guarda', `A ponte para a Arena Ciano só abre para quem venceu os 5 rivais da região. Você tem ${n} de 5.`));
      talk(say('guarda', st.champ ? 'Salve, campeã! A Arena é sua casa agora.' : 'Os 5 rivais vencidos! Pode passar. O Otávio te espera na porta da Arena.'));
    },
    lurdes() {
      const got = st.balls.length;
      if (st.quest === 0) {
        st.quest = 1; save();
        return talk(say('lurdes', 'Ai, menina, que bom que você apareceu! Meu neto levou minhas bolas da sorte e perdeu todas pela região.', 'São 6 bolinhas amarelas. Uma está até lá no Pico, outra na praia... Se achar, me traga?', 'Eu ganhei três Copas Ciano com elas. Te dou uma coisa especial em troca!'), () => { if (st.balls.length >= 6) TALK.lurdes(); });
      }
      if (st.quest === 1 && got < 6) return talk(say('lurdes', `Você já achou ${got} de 6. ${pick(['Procure perto do Refúgio, na montanha.', 'Olhe pela praia e pelo cais.', 'Uma rolou para perto do lago.', 'Tem uma perto do Quiosque, eu acho.'])}`));
      if (st.quest === 1) {
        st.quest = 2; st.coins += 100; if (!st.inv.includes('nuvem')) st.inv.push('nuvem'); if (!st.eq.shoes) st.eq.shoes = 'nuvem';
        gainXP(60); R.Audio.play('win'); hud(); save();
        return talk(say('lurdes', 'Todas as seis! Que alegria!', 'Tome: 100 moedas e os meus Tênis Nuvem da final de 79. Velocidade e controle, menina!'), () => { R.Audio.play(MUSIC[curRegion]); toast('Missão concluída! +100 moedas, +60 XP, Tênis Nuvem'); });
      }
      talk(say('lurdes', pick(['O segredo é não correr atrás da bola: é chegar onde ela vai estar.', 'Segure Shift (ou B) para correr, menina.', 'Esses tênis ainda servem? Fico tão feliz!'])));
    },
    caio() { talk(say('caio', st.champ ? 'VOCÊ É A CAMPEÃ! Me dá um autógrafo?!' : `Eu vi! Você já venceu ${beatCount()} rival${beatCount() === 1 ? '' : 'es'}! Um dia eu vou jogar igual a você!`)); },
    nina() { talk(say('nina', pick(['O café daqui é ótimo antes das partidas. Dizem que a Bia Faísca toma três por dia...', 'Você viu o barco do Seu Zé? Ele pesca no fim do cais da praia.', 'A loja da Dona Cida tem uma Raquete Trovão caríssima. Dizem que é do Otávio!']))); },
    lojista: shopTalk,
    ze() { talk(say('ze', pick(['Peixe hoje, nada. Mas achei uma bolinha de tênis boiando outro dia!', 'Daqui do cais dá pra ver a Arena brilhando à noite.', 'A Iara treina descalça na areia desde pequena. Pernas de aço!']))); },
    tome() { talk(say('tome', pick(['Aqui no Pico Ventania o vento ajuda quem saca forte.', 'A Bia sobe correndo até aqui todo dia. Por isso é tão rápida.', 'Cuidado no desfiladeiro: só tem uma passagem, no meio do penhasco.']))); },
    lia() { talk(say(st.partner, 'Tô logo atrás de você, Tuca!')); },
    s_pico() { talk(say('sign', '← PICO VENTANIA · Quadra do Pico e Refúgio. Rival: Bia Faísca.')); },
    s_praia() { talk(say('sign', 'PRAIA CORAL → · Quadra de areia, Quiosque e cais.')); },
    s_lago() { talk(say('sign', '↓ CAMPO DO LAGO · Quadra de saibro.')); },
    s_arena() { talk(say('sign', '↑ ARENA CIANO · Final da Copa Ciano. Ponte aberta só para quem venceu os 5 rivais.')); },
    s_vila() { talk(say('sign', 'VILA RAQUETE · Academia Maré, Café, Loja da Dona Cida.')); }
  };
  ALL.forEach(id => { TALK[id] = () => talkRival(id); });

  const rv = id => () => st.intro && rivalReady(id) && !st.beat[id];
  const NPCS = [
    { id: 'marta', x: 23.6, y: 21.2, dir: 'down' },
    { id: 'pipo', x: 22.5, y: 35.4, dir: 'down', rival: rv('pipo') },
    { id: 'duda', x: 37.5, y: 35.4, dir: 'down', rival: rv('duda') },
    { id: 'kenji', x: 34.5, y: 44.6, dir: 'down', rival: rv('kenji') },
    { id: 'iara', x: 50.5, y: 30.2, dir: 'down', rival: rv('iara') },
    { id: 'bia', x: 9.5, y: 23.4, dir: 'down', rival: rv('bia') },
    { id: 'otavio', x: 32, y: 8.6, dir: 'down', rival: rv('otavio') },
    { id: 'guarda', x: 32, y: 13.6, dir: 'down' },
    { id: 'lurdes', x: 29, y: 20.6, dir: 'down' },
    { id: 'caio', x: 29.5, y: 22, dir: 'right', wander: true },
    { id: 'nina', x: 40, y: 20.8, dir: 'down', wander: true },
    { id: 'lojista', x: 41, y: 26.6, dir: 'down', kind: 'shop' },
    { id: 'ze', x: 61.5, y: 42.6, dir: 'left' },
    { id: 'tome', x: 7, y: 35.6, dir: 'down' },
    { id: 's_pico', x: 17.5, y: 25.2, sign: true },
    { id: 's_praia', x: 45.5, y: 25.2, sign: true },
    { id: 's_lago', x: 33.6, y: 44.4, sign: true },
    { id: 's_arena', x: 30.2, y: 13.4, sign: true },
    { id: 's_vila', x: 18.5, y: 25.2, sign: true }
  ].map(d => ({ ...d, look: d.sign ? null : LOOK[d.id] }));

  function interact() {
    const n = R.World.target();
    if (!n) return;
    R.World.face(n, R.World.player);
    (TALK[n.id] || (() => {}))();
  }
  function syncBridge() {
    const open = beatCount() === 5;
    R.World.setBridge(open);
    if (open) R.World.moveNPC('guarda', 34, 13.6, 'left'); else R.World.moveNPC('guarda', 32, 13.6, 'down');
  }
  function onRegion(rg) {
    curRegion = rg;
    if (mode !== 'play' || scene !== 'world') return;
    banner(R.World.REGION[rg]);
    R.Audio.play(MUSIC[rg]);
    if (!st.seen[rg]) { st.seen[rg] = 1; save(); }
  }
  function onPickup(p) {
    if (st.balls.includes(p.id)) return;
    st.balls.push(p.id); R.Audio.sfx(1200, 0.12, 0.07); save();
    toast(st.quest ? `Bola da Dona Lurdes! ${st.balls.length}/6` : `Achou uma bola antiga! (${st.balls.length}/6)`);
  }

  // ---------- matches ----------
  function enterMatch(c, cb, music) {
    fade(() => {
      setScene('match'); matchCfg = c;
      document.body.dataset.p2 = c.p2 ? '1' : '';
      R.Match.start(c, cb);
      R.Audio.play(music || 'match');
    });
  }
  function startMatch(id) {
    const r = RIVALS[id], pa = st.partner;
    enterMatch({
      me: eff(), meLook: LOOK.tuca, partnerLook: LOOK[pa], partner: PARTNERS[pa], opp: [LOOK[r.id], LOOK[r.partner]],
      names: [`Tuca e ${NAME[pa]}`, `${NAME[r.id].split(' ')[0]} e ${NAME[r.partner]}`],
      surface: r.surface, venue: r.venue, games: r.games, ai: r.ai, auto: st.auto
    }, res => finishMatch(id, res), id === 'otavio' ? 'arena' : 'match');
  }
  function startTraining() {
    enterMatch({ mode: 'training', me: eff(), meLook: LOOK.tuca, partnerLook: LOOK[st.partner], opp: [LOOK.marta, LOOK.bento], names: ['Tuca', 'Máquina'], surface: 'hard', venue: 'park', games: 1, ai: { spd: 1, err: 0, pow: 1 }, auto: st.auto, level: Math.min(4, Math.floor(st.lv / 2)) }, res => finishTraining(res));
  }
  function gainXP(n) { let ups = 0; st.xp += n; while (st.xp >= need(st.lv)) { st.xp -= need(st.lv); st.lv++; st.pts += 3; ups++; } return ups; }
  let resultCb = null;
  function showResult(win, title, html, after) {
    $('#rTitle').textContent = title; $('#rTitle').className = win ? 'win' : 'lose';
    $('#rBody').innerHTML = html; $('#result').hidden = false;
    resultCb = () => { $('#result').hidden = true; fade(() => { matchCfg = null; document.body.dataset.p2 = ''; setScene('world'); R.Audio.play(MUSIC[curRegion]); syncBridge(); hud(); save(); after && after(); }); };
  }
  const lvLine = (ups, lv0) => (ups ? `<p class="up">Subiu para o nível ${st.lv}! +${3 * ups} pontos de atributo.</p>` : `<p>Faltam ${need(st.lv) - st.xp} XP para o nível ${lv0 + 1}.</p>`);
  function finishTraining(res) {
    const rec = res.hits > st.train, prize = res.hits >= 8 && st.train < 8;
    const xp = 8 + res.hits * 3, coins = res.hits * 2 + (prize ? 40 : 0);
    if (rec) st.train = res.hits;
    st.coins += coins;
    const lv0 = st.lv, ups = gainXP(xp);
    showResult(res.hits >= 8, rec ? 'Recorde!' : 'Treino', `<p>Alvos: <b>${res.hits} / 15</b></p><p class="xp">+${xp} XP · +${coins} moedas</p>` + lvLine(ups, lv0), () => {
      const a = say('marta', res.hits >= 8 ? 'Mira de campeã! Continue assim.' : 'Boa! Mire com as setas na hora do golpe: ← e → escolhem o lado, ↑ manda fundo.');
      if (prize) a.push(...say('marta', 'Passou de 8! Tome 40 moedas de prêmio.'));
      if (ups) a.push({ who: st.partner, text: `Você subiu para o nível ${st.lv}! Abra o menu (Esc) para usar os pontos.` });
      talk(a, () => hud());
    });
  }
  function finishMatch(id, res) {
    const r = RIVALS[id], first = id !== 'treino' && !st.beat[id];
    const xp = res.win ? (id === 'treino' || first ? r.xp : Math.round(r.xp * 0.4)) : Math.round(r.xp * 0.25);
    const coins = res.win ? (first || id === 'treino' ? r.coins : Math.round(r.coins * 0.4)) : 5;
    st.matches++; if (res.win) st.wins++;
    const wasOpen = beatCount() === 5;
    if (res.win && id !== 'treino') st.beat[id] = true;
    st.coins += coins;
    const lv0 = st.lv, ups = gainXP(xp), nowOpen = beatCount() === 5;
    const newPartner = res.win && first && PARTNERS[r.partner] ? r.partner : null;
    showResult(res.win, res.win ? 'Vitória!' : 'Derrota', `<p>Placar: <b>${res.games[0]} × ${res.games[1]}</b></p><p class="xp">+${xp} XP · +${coins} moedas</p>` + lvLine(ups, lv0) + (newPartner ? `<p class="up">${NAME[newPartner]} agora pode ser sua dupla!</p>` : ''), () => {
      const after = [];
      if (r.won && res.win && first) after.push(...say(id, ...r.won));
      else if (r.lost && !res.win) after.push(...say(id, ...r.lost));
      else if (id === 'treino') after.push(...say('marta', res.win ? 'Muito bem! Continue assim.' : 'Treino é pra errar. De novo quando quiser!'));
      if (newPartner) after.push(...say(newPartner, 'Joguei contra você e curti. Se quiser, fala com a Marta e eu viro sua dupla!'));
      if (!wasOpen && nowOpen) after.push(...say('guarda', 'Atenção! A ponte para a Arena Ciano está aberta!'));
      if (id === 'otavio' && res.win && first) { st.champ = true; save(); hud(); after.push(...say(st.partner, 'A GENTE CONSEGUIU, TUCA! CAMPEÃS DA COPA CIANO!'), { who: '', text: 'Fim do Circuito Ciano. Obrigado por jogar! Continue explorando, complete a missão da Dona Lurdes e jogue revanches.' }); }
      if (ups) after.push({ who: st.partner, text: `Você subiu para o nível ${st.lv}! Abra o menu (Esc) para usar os pontos.` });
      if (after.length) talk(after, () => hud());
    });
  }
  // 2-player exhibition from the title screen
  const COURTS2 = [['hard', 'park', 'Quadra dura · Parque'], ['grass', 'park', 'Grama · Parque'], ['clay', 'meadow', 'Saibro · Lago'], ['sand', 'beach', 'Areia · Praia'], ['peak', 'mountain', 'Pico · Montanha'], ['hard', 'arena', 'Arena Ciano']];
  function start2P(ci) {
    const [surface, venue] = COURTS2[ci], base = { f: 6, v: 6, c: 6, s: 6 };
    mode = 'play'; document.body.dataset.mode = 'play'; $('#title').hidden = true;
    enterMatch({ p2: true, me: base, me2: base, meLook: LOOK.tuca, partnerLook: LOOK.lia, opp: [LOOK.p2, LOOK.p2b], names: ['J1 · Tuca e Lia', 'J2 · Rubi e Mel'], partner: PARTNERS.lia, surface, venue, games: 2, ai: { spd: 1, err: 0.05, pow: 1 }, auto: false }, res => {
      showResult(true, res.win ? 'Vitória do J1!' : 'Vitória do J2!', `<p>Placar: <b>${res.games[0]} × ${res.games[1]}</b></p><p>Exibição em ${COURTS2[ci][2]}</p>`, () => { mode = 'title'; document.body.dataset.mode = 'title'; $('#title').hidden = false; tview = 'main'; tsel = 0; renderTitle(); R.Audio.play('town'); });
    }, venue === 'arena' ? 'arena' : 'match');
  }

  // ---------- menu (tabs) ----------
  let menuOpen = false, msel = 0, tab = 0;
  const TABS = ['Status', 'Equipamento', 'Missões', 'Mapa'];
  function bar(v, b) { return Array.from({ length: 12 }, (_, j) => `<i class="${j < v ? 'on' : j < v + b ? 'bn' : ''}"></i>`).join(''); }
  function renderMenu() {
    $('#mTabs').innerHTML = TABS.map((t, i) => `<button class="${i === tab ? 'sel' : ''}" data-t="${i}">${t}</button>`).join('');
    $('#mTabs').querySelectorAll('button').forEach(b => b.addEventListener('click', () => { tab = +b.dataset.t; msel = 0; renderMenu(); }));
    $('#mLv').textContent = `Nível ${st.lv} · ${st.xp}/${need(st.lv)} XP · ${st.coins} moedas · ${st.wins} vitórias em ${st.matches} partidas`;
    const body = $('#mBody');
    if (tab === 0) {
      body.innerHTML = `<div id="mPts">${st.pts ? `Pontos livres: ${st.pts}` : 'Sem pontos livres. Jogue para subir de nível.'}</div>` +
        STATS.map(([k, n, d], i) => { const b = bonus(k); return `<div class="stat${i === msel ? ' sel' : ''}"><div><b>${n}${b ? ` <em>${b > 0 ? '+' : ''}${b}</em>` : ''}</b><small>${d}</small></div><div class="bar">${bar(st[k], Math.max(0, b))}</div><button data-k="${k}" ${st.pts && st[k] < 10 ? '' : 'disabled'} aria-label="Aumentar ${n}">+</button></div>`; }).join('') +
        `<h3>Dupla: ${NAME[st.partner]}</h3><p class="note">${PARTNERS[st.partner].d}. Troque com a Treinadora Marta.</p>`;
      body.querySelectorAll('.stat button').forEach(b => b.addEventListener('click', () => addStat(b.dataset.k)));
    } else if (tab === 1) {
      const rows = [];
      Object.keys(SLOT).forEach(slot => {
        const own = st.inv.filter(id => ITEMS[id].slot === slot);
        rows.push(`<h3>${SLOT[slot]}</h3>`);
        if (!own.length) rows.push('<p class="note">Nada ainda. Visite a Loja da Dona Cida.</p>');
        own.forEach(id => rows.push(`<div class="item${st.eq[slot] === id ? ' on' : ''}"><div><b>${ITEMS[id].n}</b><small>${ITEMS[id].d}</small></div><button data-id="${id}">${st.eq[slot] === id ? 'Tirar' : 'Equipar'}</button></div>`));
      });
      body.innerHTML = rows.join('');
      body.querySelectorAll('.item button').forEach(b => b.addEventListener('click', () => { const it = ITEMS[b.dataset.id]; st.eq[it.slot] = st.eq[it.slot] === b.dataset.id ? null : b.dataset.id; R.Audio.sfx(990, 0.05); save(); renderMenu(); }));
    } else if (tab === 2) {
      body.innerHTML = '<h3>Circuito Ciano</h3><ol id="mRiv">' + ALL.map(k => `<li class="${st.beat[k] ? 'ok' : rivalReady(k) ? 'next' : ''}"><span>${NAME[k]}</span><small>${st.beat[k] ? 'vencido' : rivalReady(k) ? 'próximo desafio' : 'bloqueado'} · ${R.Match.SURF[RIVALS[k].surface].name}</small></li>`).join('') + '</ol>' +
        `<h3>Bolas da Dona Lurdes</h3><p class="note">${st.quest === 2 ? 'Concluída! Você ganhou os Tênis Nuvem.' : st.quest === 1 ? `Achadas: ${st.balls.length} de 6. Leve todas para a casa dela, ao lado da Academia.` : st.balls.length ? `Você achou ${st.balls.length} bolas antigas. Quem será a dona?` : 'Converse com a Dona Lurdes, na casinha roxa ao lado da Academia.'}</p>` +
        `<h3>Treino de alvos</h3><p class="note">Recorde: ${st.train} de 15. ${st.train >= 8 ? 'Prêmio conquistado!' : 'Passe de 8 para ganhar 40 moedas.'}</p>`;
    } else {
      body.innerHTML = `<div class="map"><img src="${R.World.minimap()}" alt="Mapa da região"><i class="me" style="left:${(R.World.player.x / R.World.W) * 100}%;top:${(R.World.player.y / R.World.H) * 100}%"></i>${ALL.filter(k => rivalReady(k) && !st.beat[k] && st.intro).map(k => { const n = R.World.npc(k); return n ? `<i class="rv" style="left:${(n.x / R.World.W) * 100}%;top:${(n.y / R.World.H) * 100}%"></i>` : ''; }).join('')}</div><p class="note">Amarelo: você · Vermelho: próximo rival · ${R.World.REGION[curRegion]}</p>`;
    }
    $('#mMute').textContent = 'Som: ' + (R.Audio.muted ? 'desligado' : 'ligado');
    $('#mAuto').textContent = 'Golpe automático: ' + (st.auto ? 'ligado' : 'desligado');
  }
  function addStat(k) { if (st.pts > 0 && st[k] < 10) { st[k]++; st.pts--; R.Audio.sfx(990, 0.06); save(); hud(); renderMenu(); } }
  function openMenu() { menuOpen = true; msel = 0; renderMenu(); $('#menu').hidden = false; }
  function closeMenu() { menuOpen = false; $('#menu').hidden = true; save(); }
  function menuPress(k) {
    if (k === 'menu' || k === 'b') return closeMenu();
    if (k === 'l') tab = (tab + 3) % 4; else if (k === 'r') tab = (tab + 1) % 4;
    else if (tab === 0 && k === 'u') msel = (msel + 3) % 4; else if (tab === 0 && k === 'd') msel = (msel + 1) % 4;
    else if (tab === 0 && k === 'a') addStat(STATS[msel][0]);
    else return;
    renderMenu();
  }
  $('#mClose').addEventListener('click', closeMenu);
  $('#mMute').addEventListener('click', () => { R.Audio.toggle(); renderMenu(); });
  $('#mAuto').addEventListener('click', () => { st.auto = !st.auto; save(); renderMenu(); });
  $('#mReset').addEventListener('click', () => { if ($('#mReset').dataset.sure) { try { localStorage.removeItem(SAVE); } catch (e) {} location.reload(); } else { $('#mReset').dataset.sure = 1; $('#mReset').textContent = 'Confirmar: apagar progresso'; } });
  $('#menuBtn').addEventListener('click', () => { R.Audio.init(); if (mode === 'play' && scene === 'world' && !D.open) menuOpen ? closeMenu() : openMenu(); });

  // ---------- title ----------
  let tsel = 0, tview = 'main';
  function titleOpts() {
    if (tview === '2p') return COURTS2.map((c, i) => [i, c[2]]).concat([['back', 'Voltar']]);
    return (hasSave() ? [['cont', 'Continuar'], ['new', 'Novo jogo']] : [['new', 'Novo jogo']]).concat([['2p', '2 jogadores']]);
  }
  function renderTitle() {
    $('#tSub').textContent = tview === '2p' ? 'Exibição · escolha a quadra' : 'Circuito Ciano';
    $('#tOpts').innerHTML = titleOpts().map(([v, t], i) => `<button class="${i === tsel ? 'sel' : ''}" data-v="${v}">${t}</button>`).join('');
    $('#tOpts').querySelectorAll('button').forEach((b, i) => b.addEventListener('click', () => { tsel = i; titlePress('a'); }));
    $('#tKeys').innerHTML = tview === '2p' ? '<b>J1</b> WASD · F topspin · G slice · H balão<br><b>J2</b> setas · K topspin · L slice · O balão' : '<b>Setas/WASD</b> andar · <b>J</b> ou <b>Espaço</b> A · <b>K</b> B · <b>L</b> balão · <b>Esc</b> menu';
  }
  function titlePress(k) {
    const o = titleOpts();
    if (k === 'u') { tsel = (tsel + o.length - 1) % o.length; renderTitle(); return; }
    if (k === 'd') { tsel = (tsel + 1) % o.length; renderTitle(); return; }
    if (k === 'b' && tview === '2p') { tview = 'main'; tsel = 0; renderTitle(); return; }
    if (k !== 'a') return;
    R.Audio.init();
    const v = o[tsel][0];
    if (v === '2p') { tview = '2p'; tsel = 0; renderTitle(); return; }
    if (v === 'back') { tview = 'main'; tsel = 0; renderTitle(); return; }
    if (typeof v === 'number') return start2P(v);
    if (v === 'new') { try { localStorage.removeItem(SAVE); } catch (e) {} st = fresh(); }
    else st = load() || fresh();
    fade(() => {
      mode = 'play'; document.body.dataset.mode = 'play'; $('#title').hidden = true; setScene('world');
      R.World.setPartner(LOOK[st.partner] || LOOK.lia); R.World.setTaken(st.balls);
      R.World.place(st.x, st.y, st.dir); syncBridge(); hud();
      if (!st.intro) setTimeout(() => TALK.marta(), 400);
    });
  }

  // ---------- routing ----------
  function press(k, who = 1) {
    R.Audio.init();
    if (mode === 'title') return titlePress(k);
    if (busy) return;
    if (!$('#result').hidden) { if (k === 'a' && resultCb) { const c = resultCb; resultCb = null; c(); } return; }
    if (D.open) return dialogPress(k);
    if (menuOpen) return menuPress(k);
    if (scene === 'world') { if (k === 'a') interact(); else if (k === 'menu') openMenu(); return; }
    if (scene === 'match') R.Match.press(k, who);
  }
  function release(k, who = 1) { if (mode === 'play' && scene === 'match') R.Match.release(k, who); }

  // ---------- render loop ----------
  const cv = $('#gl'), stage = $('#stage');
  const renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: false });
  renderer.setPixelRatio(1);
  function fit() {
    const w = stage.clientWidth, h = stage.clientHeight;
    if (!w || !h) return;
    const ih = Math.round(R.clamp(h / 2, 240, 420));
    renderer.setSize(Math.round(ih * w / h), ih, false);
    R.World.fit(w / h); R.Match.fit(w / h);
  }
  const fitObs = new ResizeObserver(fit); fitObs.observe(stage);
  let last = performance.now(), acc = 0, tt = 0, saveT = 0;
  const DT = 1 / 60;
  function frame(now) {
    acc += Math.min(0.1, (now - last) / 1000); last = now;
    while (acc >= DT) {
      acc -= DT; tt += DT;
      dialogUpdate(DT);
      if (mode === 'title') continue;
      if (scene === 'world') { R.World.update(DT, D.open || menuOpen || busy || !$('#result').hidden); if ((saveT += DT) > 5) { saveT = 0; save(); } }
      else R.Match.update(DT);
    }
    if (mode === 'title') { R.World.titleCam(tt); renderer.render(R.World.scene, R.World.cam); }
    else if (scene === 'world') renderer.render(R.World.scene, R.World.cam);
    else R.Match.draw(renderer);
    requestAnimationFrame(frame);
  }

  // ---------- boot ----------
  function start(data) {
    if (data && data.st && typeof data.st.lv === 'number') { st = { ...fresh(), ...data.st }; try { localStorage.setItem(SAVE, JSON.stringify(st)); } catch (e) {} }
    R.World.init(LOOK.tuca, LOOK.lia, NPCS, BALLS, { region: onRegion, pickup: onPickup });
    $('#hudFace').src = R.charCache(LOOK.tuca).face;
    $('#load').remove();
    fit(); setScene('world'); renderTitle(); hud();
    requestAnimationFrame(frame);
  }
  window.claude?.hot?.snapshot?.(() => ({ st }));
  window.claude?.hot?.ready ? window.claude.hot.ready(start) : start(window.claude?.hot?.data ?? {});
  RP.debug = { get st() { return st; }, startMatch, startTraining, start2P, press, release, get scene() { return scene; }, get mode() { return mode; }, openMenu, closeMenu, set tab(v) { tab = v; renderMenu(); } };
}
