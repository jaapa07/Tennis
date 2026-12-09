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
    capita: { skin: '#b9784f', hair: '#e8f4ff', style: 'long', shirt: '#1f4f8a', trim: '#7ad8ff', shorts: '#1f4f8a', skirt: true, band: '#7ad8ff', racket: '#2fb0ff', eye: '#2fb0ff' },
    // 2P exhibition outfit for player 2
    p2: { skin: '#f2c7a0', hair: '#ff5d4f', style: 'spiky', shirt: '#36c46e', trim: '#ffffff', shorts: '#1f5a3a', band: '#ffffff', racket: '#36c46e' },
    p2b: { skin: '#8d5a3b', hair: '#1b1b2a', style: 'buns', shirt: '#36c46e', trim: '#ffd23f', shorts: '#1f5a3a', skirt: true, racket: '#36c46e' }
  };
  Object.keys(LOOK).forEach(k => { LOOK[k].id = k; });
  const NAME = { tuca: 'Tuca', lia: 'Lia', marta: 'Treinadora Marta', bento: 'Bento', pipo: 'Pipo', nino: 'Nino', duda: 'Duda', zara: 'Zara', kenji: 'Kenji', rafa: 'Rafa', iara: 'Iara', davi: 'Davi', bia: 'Bia Faísca', teo: 'Téo', otavio: 'Otávio Trovão', vera: 'Vera', guarda: 'Guarda Rui', lurdes: 'Dona Lurdes', caio: 'Caio', nina: 'Nina', lojista: 'Dona Cida', ze: 'Seu Zé', tome: 'Velho Tomé', capita: 'Capitã Maré', sign: 'Placa', p2: 'J2', p2b: 'J2' };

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
  RIVALS.capita = { id: 'capita', partner: null, surface: 'sand', venue: 'beach', games: 3, xp: 200, coins: 200, singles: true, ai: { spd: 1.12, err: 0.05, pow: 1.12 },
    hi: ['Hm. Uma tenista na minha praia a esta hora? Sou a Capitã Maré.', 'O Zé contou que você consertou o barco dele. Aqui só jogo simples, sob a lua. Encara?'],
    won: ['A maré virou a seu favor... Leve a minha jogada: Maré Alta. Use com sabedoria.'], lost: ['A maré sempre volta. E você também, imagino.'] };
  const ORDER = ['pipo', 'duda', 'kenji', 'iara', 'bia'];
  // special shots: Tuca learns one from some rivals; every rival has its own
  const SPECS = {
    fogo: { n: 'Raio Solar', k: 'spF', d: 'bola de fogo rapidíssima' },
    curva: { n: 'Curva Cometa', k: 'spC', d: 'faz uma curva no ar', by: 'duda' },
    gelo: { n: 'Gota de Gelo', k: 'spG', d: 'quica baixinho e morre', by: 'kenji' },
    trovao: { n: 'Trovão', k: 'spT', d: 'pancada que quica altíssimo', by: 'bia' },
    mare: { n: 'Maré Alta', k: 'spT', d: 'pancada que quica altíssimo e longe', by: 'capita' }
  };
  const RSPEC = { marta: ['Saque Mestre', 'spT'], pipo: ['Bola Foguete', 'spF'], duda: ['Folha Seca', 'spC'], kenji: ['Gota de Gelo', 'spG'], iara: ['Onda Coral', 'spC'], bia: ['Faísca', 'spF'], otavio: ['Trovão Ciano', 'spT'], capita: ['Maré Alta', 'spT'], p2: ['Curva Rubi', 'spC'] };
  const rspec = id => ({ n: RSPEC[id][0], k: RSPEC[id][1] });
  const DIFF = [['Fácil', { spd: 0.9, err: 1.5, pow: 0.93 }], ['Normal', { spd: 1, err: 1, pow: 1 }], ['Difícil', { spd: 1.06, err: 0.7, pow: 1.05 }]];
  // singles cup: three singles matches in a row in the Arena, after the title
  const CUP = ['kenji', 'bia', 'otavio'];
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
    mare: { n: 'Raquete Maré', slot: 'racket', price: 0, b: { f: 1, c: 1 }, d: '+1 Força, +1 Controle', gift: true },
    bone: { n: 'Boné da Nina', slot: 'acc', price: 0, b: { c: 1, s: 1 }, d: '+1 Controle, +1 Saque', gift: true },
    estrela: { n: 'Raquete Estrela', slot: 'racket', price: 0, b: { f: 1, c: 1, s: 1 }, d: '+1 Força, +1 Controle, +1 Saque', gift: true },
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
    coins: 20, inv: [], eq: { racket: null, shoes: null, acc: null }, partner: 'lia', balls: [], quest: 0, train: 0, seen: {},
    spec: 'fogo', single: {}, cup: 0, cupWon: false, hour: 8, day: 1, wx: null, diff: 1, loss: {}, qNina: 0, cafe: [], cafeT: 0, qZe: 0, ze: {}, capita: false });
  let st = fresh();
  const hasSave = () => { try { return !!localStorage.getItem(SAVE); } catch (e) { return false; } };
  const load = () => { try { const d = JSON.parse(localStorage.getItem(SAVE)); if (d && typeof d.lv === 'number') return { ...fresh(), ...d, eq: { ...fresh().eq, ...d.eq } }; } catch (e) {} return null; };
  let campaign = false; // only a started/continued story may write the save (2P from the title never does)
  const save = () => {
    if (!campaign) return;
    if (scene === 'world' && mode === 'play') { const p = R.World.player; st.x = +p.x.toFixed(2); st.y = +p.y.toFixed(2); st.dir = p.dir; }
    try { localStorage.setItem(SAVE, JSON.stringify(st)); } catch (e) {}
  };
  const need = lv => 40 + 30 * lv;
  const beatCount = () => ORDER.filter(k => st.beat[k]).length;
  const STATS = [['f', 'Força', 'golpes mais rápidos'], ['v', 'Velocidade', 'corre mais na quadra'], ['c', 'Controle', 'mira precisa e alcance maior'], ['s', 'Saque', 'saque forte e certeiro']];
  const rainNow = () => !!(st.wx && st.hour >= st.wx[0] && st.hour < st.wx[1]);
  const isNight = () => st.hour >= 20 || st.hour < 5.5;
  const specsOwned = () => Object.keys(SPECS).filter(k => !SPECS[k].by || st.beat[SPECS[k].by] || (k === 'mare' && st.capita));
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
  // touch d-pad works like a joystick: slide the thumb, diagonals included
  const dp = $('.dpad');
  let dpId = null;
  function dpSet(x, y) {
    const r = dp.getBoundingClientRect(), dx = (x - r.left - r.width / 2) / (r.width / 2), dy = (y - r.top - r.height / 2) / (r.height / 2);
    const nv = { u: 0, d: 0, l: 0, r: 0 };
    if (Math.hypot(dx, dy) > 0.22) {
      const o = Math.round(Math.atan2(dy, dx) / (Math.PI / 4));
      if ([-1, 0, 1].includes(o)) nv.r = 1; if ([3, 4, -4, -3].includes(o)) nv.l = 1;
      if ([1, 2, 3].includes(o)) nv.d = 1; if ([-1, -2, -3].includes(o)) nv.u = 1;
    }
    for (const k of 'udlr') { if (nv[k] && !held[k]) press(k); held[k] = nv[k]; dp.querySelector(`[data-k="${k}"]`).classList.toggle('dn', !!nv[k]); }
  }
  dp.addEventListener('pointerdown', e => { e.preventDefault(); dpId = e.pointerId; try { dp.setPointerCapture(e.pointerId); } catch (er) {} dpSet(e.clientX, e.clientY); });
  dp.addEventListener('pointermove', e => { if (e.pointerId === dpId) dpSet(e.clientX, e.clientY); });
  const dpEnd = e => { if (e.pointerId !== dpId) return; dpId = null; for (const k of 'udlr') { held[k] = 0; dp.querySelector(`[data-k="${k}"]`).classList.remove('dn'); } };
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(t => dp.addEventListener(t, dpEnd));
  dp.addEventListener('contextmenu', e => e.preventDefault());
  document.querySelectorAll('.pad .btns button').forEach(bt => {
    const k = bt.dataset.k;
    const dn = e => { e.preventDefault(); try { bt.setPointerCapture(e.pointerId); } catch (er) {} bt.classList.add('dn'); if (k === 'b') bHeld = 1; R.buzz(6); press(k); };
    const up = () => { if (!bt.classList.contains('dn')) return; bt.classList.remove('dn'); if (k === 'b') bHeld = 0; release(k); };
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
    if ($('#coins').textContent !== String(st.coins)) { const c = $('#coinRow'); c.classList.remove('bump'); void c.offsetWidth; c.classList.add('bump'); }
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
  // tapping/clicking the dialogue box advances it (choices keep their own buttons)
  $('#dialog').addEventListener('click', e => { if (!D.open || e.target.closest('#dchoices button')) return; const pg = D.pages[D.i]; if (pg.choices && D.shown >= pg.text.length) return; R.Audio.init(); dialogPress('a'); });
  const pick = a => a[Math.floor(Math.random() * a.length)];

  // ---------- NPC talk ----------
  function rivalReady(id) { const r = RIVALS[id]; if (id === 'capita') return st.qZe >= 2; return r.order === 5 ? beatCount() === 5 : r.order === 0 || st.beat[ORDER[r.order - 1]]; }
  function talkRival(id) {
    const r = RIVALS[id];
    if (!st.intro) return talk(say(id, 'Você é nova por aqui? Fale com a Treinadora Marta primeiro, na porta da Academia.'));
    if (!rivalReady(id)) return talk(say(id, `Ainda não é hora. Vença ${NAME[ORDER[r.order - 1]]} primeiro e depois a gente conversa.`));
    if (r.singles) {
      const pg = st.capita ? say(id, 'De novo sob a lua? Vamos lá.') : say(id, ...r.hi);
      pg[pg.length - 1].choices = [{ t: 'Desafiar (simples)', v: 1 }, { t: 'Agora não', v: 0 }];
      return talk(pg, v => { if (v) startMatch(id, true); });
    }
    if (st.beat[id]) return talk([{ who: id, text: st.single[id] ? 'Bora jogar de novo? Duplas ou simples, você escolhe.' : 'Quer uma revanche? Ou um simples, só eu e você? O primeiro simples que você vencer vale prêmio!', choices: [{ t: 'Duplas', v: 1 }, { t: 'Simples 1×1', v: 2 }, { t: 'Agora não', v: 0 }] }], v => { if (v) startMatch(id, v === 2); });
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
      if (coffeeFor('marta')) return;
      if (!st.intro) {
        st.intro = true; save();
        return talk([
          ...say('marta', 'Tuca! Bem-vinda à Academia Maré, na Vila Raquete.', 'Este ano a Copa Ciano vai ser na Arena, do outro lado do rio. Só joga a final quem vencer os 5 rivais da região.', 'Tem rival na vila, no Campo do Lago, na Praia Coral e lá em cima, no Pico Ventania.', 'A Lia vai ser sua dupla. Ela cuida da rede, você cuida do fundo.'),
          ...say('lia', 'Oi, Tuca! Bora ganhar essa copa juntas!'),
          ...say('marta', 'Na quadra: A é topspin, B é slice e L é balão. Segure o botão antes da bola chegar para carregar o golpe.', 'Cada partida vale XP e moedas. Com moedas você compra raquetes e tênis na Loja.', 'Comece pelo Pipo, na quadra do parque, logo ao sul. Boa sorte!')
        ], () => hud());
      }
      talk([{ who: 'marta', text: 'Precisa de alguma coisa?', choices: [{ t: 'Treino de alvos', v: 'alvo' }, { t: 'Amistoso', v: 'treino' }, { t: 'Amistoso simples', v: 'treino1' }, { t: 'Trocar dupla', v: 'dupla' }, { t: 'Dicas', v: 'dica' }, { t: 'Tchau', v: 0 }] }], v => {
        if (v === 'treino') startMatch('treino');
        if (v === 'treino1') startMatch('treino', true);
        if (v === 'alvo') training();
        if (v === 'dupla') choosePartner();
        if (v === 'dica') talk(say('marta', pick(['Com ↓ na hora do slice sai uma curtinha. Funciona bem contra quem joga no fundo.', 'Na grama a bola quica baixo: chegue antes dela.', 'No saibro a bola sobe alto: é a hora do smash.', 'Na areia a bola morre rápido. Fique perto da rede!', 'No Pico a quadra é rápida: saque forte rende muito.', 'No saque, aperte A para lançar e de novo quando a bola estiver no alto.', 'Quando o rival dá um balão, aparece um anel amarelo no chão. Esteja lá e bata forte!', 'A barra ao lado do placar é o Especial. Quando ela pisca, segure o golpe até carregar tudo!', 'Golpe especial do rival vindo? Segure firme: devolver já é uma vitória.', 'Na chuva a bola escorrega e quica mais baixo.'])));
      });
    },
    guarda() {
      if (coffeeFor('guarda')) return;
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
    nina() {
      if (st.qNina === 0) {
        return talk([...say('nina', 'Tuca, socorro! O entregador faltou e tenho três cafés para entregar.', 'Um para a Treinadora Marta, um para o Guarda Rui, na ponte, e um para o Velho Tomé, lá no Refúgio do Pico.'),
          { who: 'nina', text: 'Café frio ninguém quer: você tem 90 segundos! Topa?', choices: [{ t: 'Deixa comigo!', v: 1 }, { t: 'Agora não', v: 0 }] }], v => { if (v) startCoffee(); });
      }
      if (st.qNina === 1 && st.cafeT > 0) return talk(say('nina', `Corre, Tuca! Faltam ${3 - st.cafe.length} cafés.`));
      if (st.qNina === 1 && st.cafe.length >= 3) {
        st.qNina = 2; st.coins += 70; giveItem('bone'); gainXP(40); hud(); save(); R.Audio.sfx(1320, 0.12, 0.06);
        return talk(say('nina', 'Todo mundo elogiou o café! Você é rápida mesmo.', 'Tome 70 moedas e o meu boné da sorte. Combina com você!'), () => toast('Missão concluída! +70 moedas, +40 XP, Boné da Nina'));
      }
      if (st.qNina === 1) return talk([{ who: 'nina', text: 'Esfriou, né? Tudo bem, eu passo mais um. Tenta de novo?', choices: [{ t: 'Tentar de novo', v: 1 }, { t: 'Depois', v: 0 }] }], v => { if (v) startCoffee(); });
      talk(say('nina', pick(['O café daqui é ótimo antes das partidas. Dizem que a Bia Faísca toma três por dia...', 'Você viu o barco do Seu Zé? Ele pesca no fim do cais da praia.', 'A loja da Dona Cida tem uma Raquete Trovão caríssima. Dizem que é do Otávio!']))); },
    lojista() {
      if (st.qZe === 1 && !st.ze.tinta) {
        st.ze.tinta = 1; save(); R.Audio.sfx(990, 0.08);
        return talk(say('lojista', 'Tinta para o barco do Seu Zé? Esse homem... Pode levar, é presente. Diz que mandei um beijo!'), () => toast('Pegou: lata de tinta azul'));
      }
      shopTalk();
    },
    capita: () => talkRival('capita'),
    ze() {
      if (st.qZe === 0) {
        st.qZe = 1; save();
        return talk(say('ze', 'Ô, menina. Meu barco tá parado: a corda da vela arrebentou e o casco tá descascando.', 'O Velho Tomé, lá no Refúgio do Pico, guarda corda boa. E a Dona Cida, da Loja, tem tinta.', 'Me traz as duas coisas e eu te conto um segredo da praia...'));
      }
      if (st.qZe === 1) {
        const falta = [!st.ze.corda && 'a corda do Tomé', !st.ze.tinta && 'a tinta da Dona Cida'].filter(Boolean);
        if (falta.length) return talk(say('ze', `Ainda falta ${falta.join(' e ')}.`));
        st.qZe = 2; giveItem('mare'); gainXP(60); hud(); save(); R.Audio.play('win');
        return talk(say('ze', 'Isso! Corda nova e casco azulzinho. O barco tá novo!', 'Fiz esta raquete com a madeira que sobrou: a Raquete Maré.', 'E o segredo: quando a lua sobe, a Capitã Maré aparece na quadra de areia. Ninguém nunca venceu ela.', 'Se quiser esperar a noite, o Velho Tomé deixa descansar no Refúgio.'), () => { R.Audio.play(MUSIC[curRegion]); toast('Missão concluída! Raquete Maré, +60 XP'); });
      }
      talk(say('ze', pick(['Peixe hoje, nada. Mas achei uma bolinha de tênis boiando outro dia!', 'Daqui do cais dá pra ver a Arena brilhando à noite.', 'A Iara treina descalça na areia desde pequena. Pernas de aço!']))); },
    tome() {
      if (coffeeFor('tome')) return;
      if (st.qZe === 1 && !st.ze.corda) {
        st.ze.corda = 1; save(); R.Audio.sfx(990, 0.08);
        return talk(say('tome', 'Corda para o barco do Zé? Aquele teimoso. Tome, é de cânhamo, aguenta qualquer vento.'), () => toast('Pegou: corda de cânhamo'));
      }
      talk([{ who: 'tome', text: pick(['Aqui no Pico Ventania o vento ajuda quem saca forte.', 'A Bia sobe correndo até aqui todo dia. Por isso é tão rápida.', 'Cuidado no desfiladeiro: só tem uma passagem, no meio do penhasco.']) + ' Quer descansar um pouco no Refúgio?', choices: [{ t: 'Até a noite', v: 21 }, { t: 'Até de manhã', v: 7 }, { t: 'Não, obrigada', v: 0 }] }], v => {
        if (!v) return;
        fade(() => { if (v < st.hour) st.day++; st.hour = v; rollWeather(); applySky(true); save(); toast(v === 21 ? 'Você descansou até a noite.' : 'Bom dia! Você descansou até de manhã.'); });
      });
    },
    lia() { talk(say(st.partner, 'Tô logo atrás de você, Tuca!')); },
    s_pico() { talk(say('sign', '← PICO VENTANIA · Quadra do Pico e Refúgio. Rival: Bia Faísca.')); },
    s_praia() { talk(say('sign', 'PRAIA CORAL → · Quadra de areia, Quiosque e cais.')); },
    s_lago() { talk(say('sign', '↓ CAMPO DO LAGO · Quadra de saibro.')); },
    s_arena() { talk(say('sign', '↑ ARENA CIANO · Final da Copa Ciano. Ponte aberta só para quem venceu os 5 rivais.')); },
    s_vila() { talk(say('sign', 'VILA RAQUETE · Academia Maré, Café, Loja da Dona Cida.')); }
  };
  ALL.forEach(id => { TALK[id] = () => talkRival(id); });
  TALK.otavio = () => {
    if (!st.champ) return talkRival('otavio');
    const next = CUP[st.cup];
    talk([{ who: 'otavio', text: st.cupWon ? 'Campeã de duplas e de simples. Quer jogar só por diversão?' : `Agora que é campeã, encara o Torneio de Simples? Três partidas seguidas, 1 contra 1. ${st.cup ? `Você está na rodada ${st.cup + 1}: ${NAME[next]}.` : 'Kenji, Bia e eu, nessa ordem.'}`, choices: [{ t: st.cupWon ? 'Duplas' : `Torneio: vs ${NAME[next].split(' ')[0]}`, v: 1 }, { t: 'Simples 1×1', v: 2 }, { t: 'Agora não', v: 0 }] }], v => {
      if (v === 1 && !st.cupWon) return startCup();
      if (v) startMatch('otavio', v === 2);
    });
  };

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
    { id: 'capita', x: 53.5, y: 30.2, dir: 'down', rival: () => st.qZe >= 2 && !st.capita },
    { id: 's_pico', x: 17.5, y: 25.2, sign: true },
    { id: 's_praia', x: 45.5, y: 25.2, sign: true },
    { id: 's_lago', x: 33.6, y: 44.4, sign: true },
    { id: 's_arena', x: 30.2, y: 13.4, sign: true },
    { id: 's_vila', x: 18.5, y: 25.2, sign: true }
  ].map(d => ({ ...d, look: d.sign ? null : LOOK[d.id] }));

  function giveItem(id) { if (!st.inv.includes(id)) st.inv.push(id); if (!st.eq[ITEMS[id].slot]) st.eq[ITEMS[id].slot] = id; }
  function startCoffee() { st.qNina = 1; st.cafe = []; st.cafeT = 90; save(); toast('Entregue os 3 cafés em 90 segundos!'); }
  function coffeeFor(id) {
    if (st.qNina !== 1 || st.cafeT <= 0 || st.cafe.includes(id)) return false;
    st.cafe.push(id); R.Audio.sfx(1200, 0.1, 0.06); save();
    const line = { marta: 'Café da Nina? Ainda quentinho! Obrigada, Tuca.', guarda: 'Um café em serviço... ninguém viu, hein? Valeu!', tome: 'Café quente aqui em cima? Que maravilha. A Nina é um anjo.' }[id];
    talk(say(id, line), () => { if (st.cafe.length >= 3) { st.cafeT = 0; toast('Três cafés entregues! Volte à Nina.'); } else toast(`Café entregue! ${st.cafe.length}/3`); });
    return true;
  }
  function rollWeather() { st.wx = Math.random() < 0.4 ? (a => [a, a + 2 + Math.random() * 2])(9 + Math.random() * 10) : null; }
  let lastRain = null;
  function applySky(force) {
    const r = rainNow();
    const sk = R.World.setSky(st.hour, r);
    R.World.show('capita', isNight() && st.qZe >= 2);
    $('#clock').textContent = (st.qNina === 1 && st.cafeT > 0 ? `Café ${Math.ceil(st.cafeT)}s · ` : '') + `Dia ${st.day} · ${R.clockText(st.hour)} · ${r ? 'chuva' : isNight() ? 'noite' : sk.night > 0.05 ? (st.hour < 12 ? 'amanhecer' : 'entardecer') : 'sol'}`;
    if (lastRain !== null && r !== lastRain && !force && mode === 'play' && scene === 'world') toast(r ? 'Começou a chover!' : 'A chuva parou.');
    lastRain = r;
  }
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
  // AI stats after the difficulty setting and a gentle catch-up after repeated losses
  function aiFor(id, base, single) {
    const d = DIFF[st.diff][1], l = Math.min(3, st.loss[id] || 0);
    return { spd: base.spd * d.spd * (1 - 0.025 * l) * (single ? 0.97 : 1), err: Math.min(0.35, base.err * d.err * (1 + 0.15 * l)), pow: base.pow * d.pow * (1 - 0.015 * l) };
  }
  function matchCfgFor(id, single, extra = {}) {
    const r = RIVALS[id], pa = st.partner, one = single || r.singles;
    return {
      singles: one, me: eff(), meLook: LOOK.tuca, partnerLook: LOOK[pa], partner: PARTNERS[pa], opp: [LOOK[r.id], LOOK[r.partner || 'bento']],
      names: one ? ['Tuca', NAME[r.id].split(' ')[0]] : [`Tuca e ${NAME[pa]}`, `${NAME[r.id].split(' ')[0]} e ${NAME[r.partner]}`],
      surface: r.surface, venue: r.venue, games: one && !r.singles ? 2 : r.games, ai: aiFor(id, r.ai, one), auto: st.auto,
      spec: [SPECS[st.spec], rspec(r.id)], hour: id === 'capita' ? 22 : st.hour, rain: rainNow() && r.venue !== 'arena', ...extra
    };
  }
  function startMatch(id, single) {
    enterMatch(matchCfgFor(id, single), res => finishMatch(id, res, single || RIVALS[id].singles), id === 'otavio' || id === 'capita' ? 'arena' : 'match');
  }
  function startCup() {
    const id = CUP[st.cup], c = matchCfgFor(id, true, { venue: 'arena', surface: 'hard', games: 2, hour: 20.5, rain: false });
    c.ai = aiFor(id, { spd: RIVALS[id].ai.spd * 1.04, err: RIVALS[id].ai.err * 0.85, pow: RIVALS[id].ai.pow * 1.03 }, true);
    c.names = ['Tuca', `${NAME[id].split(' ')[0]} · rodada ${st.cup + 1}/3`];
    enterMatch(c, res => finishCup(id, res), 'arena');
  }
  function startTraining() {
    enterMatch({ spec: [SPECS[st.spec], rspec('marta')], hour: st.hour, mode: 'training', me: eff(), meLook: LOOK.tuca, partnerLook: LOOK[st.partner], opp: [LOOK.marta, LOOK.bento], names: ['Tuca', 'Máquina'], surface: 'hard', venue: 'park', games: 1, ai: { spd: 1, err: 0, pow: 1 }, auto: st.auto, level: Math.min(4, Math.floor(st.lv / 2)) }, res => finishTraining(res));
  }
  function gainXP(n) { let ups = 0; st.xp += n; while (st.xp >= need(st.lv)) { st.xp -= need(st.lv); st.lv++; st.pts += 3; ups++; } return ups; }
  let resultCb = null;
  function showResult(win, title, html, after) {
    $('#rTitle').textContent = title; $('#rTitle').className = win ? 'win' : 'lose';
    $('#rBody').innerHTML = html.replace(/\+(\d+) (XP|moedas)/g, '+<span class="cnt" data-to="$1">0</span> $2'); $('#result').hidden = false;
    const t0 = performance.now(), cs = $('#rBody').querySelectorAll('.cnt');
    const tick = () => { const k = Math.min(1, (performance.now() - t0 - 250) / 700); cs.forEach(c => { c.textContent = Math.round(+c.dataset.to * Math.max(0, k)); }); if (k < 1 && !$('#result').hidden) requestAnimationFrame(tick); else if (k >= 1 && cs.length) R.Audio.sfx(1320, 0.08, 0.05); };
    requestAnimationFrame(tick);
    if ($('#rBody .up')) setTimeout(() => { [784, 988, 1175, 1568].forEach((f, i) => setTimeout(() => R.Audio.sfx(f, 0.1, 0.05), i * 90)); }, 950);
    resultCb = () => { $('#result').hidden = true; fade(() => { $('#flash').style.opacity = 0; matchCfg = null; document.body.dataset.p2 = ''; setScene('world'); R.Audio.play(MUSIC[curRegion]); syncBridge(); hud(); save(); after && after(); }); };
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
  function finishMatch(id, res, single) {
    const r = RIVALS[id];
    if (id === 'capita') return finishCapita(res);
    const sOnly = single && st.beat[id], first = id !== 'treino' && (sOnly ? !st.single[id] : !st.beat[id]);
    const scale = sOnly && first ? 0.6 : 1;
    const xp = Math.round((res.win ? (id === 'treino' || first ? r.xp : r.xp * 0.4) : r.xp * 0.25) * scale);
    const coins = Math.round(res.win ? (first || id === 'treino' ? r.coins : r.coins * 0.4) * scale : 5);
    st.matches++; if (res.win) st.wins++;
    if (id !== 'treino') st.loss[id] = res.win ? 0 : (st.loss[id] || 0) + 1;
    if (res.win && sOnly) st.single[id] = true;
    const learned = res.win && !st.beat[id] ? Object.keys(SPECS).find(k => SPECS[k].by === id) : null;
    const wasOpen = beatCount() === 5;
    if (res.win && id !== 'treino') { st.beat[id] = true; if (single) st.single[id] = true; }
    st.coins += coins;
    const lv0 = st.lv, ups = gainXP(xp), nowOpen = beatCount() === 5;
    const newPartner = res.win && first && !sOnly && PARTNERS[r.partner] ? r.partner : null;
    showResult(res.win, res.win ? 'Vitória!' : res.forfeit ? 'Desistência' : 'Derrota', `<p>${single ? 'Simples · ' : ''}Placar: <b>${res.games[0]} × ${res.games[1]}</b></p><p class="xp">+${xp} XP · +${coins} moedas</p>` + lvLine(ups, lv0) + (newPartner ? `<p class="up">${NAME[newPartner]} agora pode ser sua dupla!</p>` : '') + (learned ? `<p class="up">Novo especial: ${SPECS[learned].n}!</p>` : ''), () => {
      const after = [];
      if (learned) after.push(...say(id, `Gostei de você. Vou te ensinar meu golpe: ${SPECS[learned].n}. Escolha ele no menu, em Status.`));
      if (sOnly && res.win && first) after.push(...say(id, 'No simples não tem onde se esconder. Você mereceu!'));
      if (!res.win && (st.loss[id] || 0) >= 2 && id !== 'treino') after.push(...say(st.partner, 'Tá difícil, né? Treinar na Academia e comprar equipamento na Loja ajuda. No menu dá para mudar a dificuldade também.'));
      if (r.won && res.win && first && !sOnly) after.push(...say(id, ...r.won));
      else if (r.lost && !res.win) after.push(...say(id, ...r.lost));
      else if (id === 'treino') after.push(...say('marta', res.win ? 'Muito bem! Continue assim.' : 'Treino é pra errar. De novo quando quiser!'));
      if (newPartner) after.push(...say(newPartner, 'Joguei contra você e curti. Se quiser, fala com a Marta e eu viro sua dupla!'));
      if (!wasOpen && nowOpen) after.push(...say('guarda', 'Atenção! A ponte para a Arena Ciano está aberta!'));
      if (id === 'otavio' && res.win && first && !sOnly) { st.champ = true; save(); hud(); after.push(...say(st.partner, 'A GENTE CONSEGUIU, TUCA! CAMPEÃS DA COPA CIANO!'), { who: '', text: 'Fim do Circuito Ciano. Obrigado por jogar! Continue explorando, complete a missão da Dona Lurdes e jogue revanches.' }); }
      if (ups) after.push({ who: st.partner, text: `Você subiu para o nível ${st.lv}! Abra o menu (Esc) para usar os pontos.` });
      if (after.length) talk(after, () => hud());
    });
  }
  function finishCup(id, res) {
    const lv0 = st.lv, xp = res.win ? 90 : 25, last = st.cup === CUP.length - 1;
    st.matches++; if (res.win) st.wins++;
    let html = `<p>Torneio de Simples · rodada ${st.cup + 1}/3</p><p>Placar: <b>${res.games[0]} × ${res.games[1]}</b></p>`;
    if (res.win && last) { st.cupWon = true; st.cup = 0; st.coins += 300; giveItem('estrela'); html += '<p class="up">Campeã do Torneio de Simples! +300 moedas e a Raquete Estrela.</p>'; }
    else if (res.win) { st.cup++; html += `<p>Próxima rodada: ${NAME[CUP[st.cup]]}. Fale com o Otávio.</p>`; }
    else { st.cup = 0; html += '<p>Eliminada! O torneio recomeça da primeira rodada.</p>'; }
    const ups = gainXP(xp);
    showResult(res.win, res.win ? (last ? 'Campeã!' : 'Vitória!') : 'Eliminada', html + `<p class="xp">+${xp} XP</p>` + lvLine(ups, lv0), () => {
      if (st.cupWon && res.win && last) talk([...say('otavio', 'Duplas e simples. Ninguém na história da Copa Ciano fez isso.'), ...say(st.partner, 'TUCA! VOCÊ É LENDA!')], () => hud());
    });
  }
  function finishCapita(res) {
    const first = res.win && !st.capita, lv0 = st.lv, xp = res.win ? (first ? 200 : 60) : 40, coins = res.win ? (first ? 200 : 40) : 5;
    st.matches++; if (res.win) st.wins++;
    if (res.win) st.capita = true;
    st.coins += coins;
    const ups = gainXP(xp);
    showResult(res.win, res.win ? 'Vitória sob a lua!' : 'Derrota', `<p>Simples · Placar: <b>${res.games[0]} × ${res.games[1]}</b></p><p class="xp">+${xp} XP · +${coins} moedas</p>` + lvLine(ups, lv0) + (first ? '<p class="up">Novo especial: Maré Alta!</p>' : ''), () => {
      const r = RIVALS.capita;
      talk(say('capita', ...(res.win ? (first ? r.won : ['Boa partida. A lua gosta de você.']) : r.lost)), () => hud());
    });
  }
  // 2-player exhibition from the title screen
  const COURTS2 = [['hard', 'park', 'Quadra dura · Parque'], ['grass', 'park', 'Grama · Parque'], ['clay', 'meadow', 'Saibro · Lago'], ['sand', 'beach', 'Areia · Praia'], ['peak', 'mountain', 'Pico · Montanha'], ['hard', 'arena', 'Arena Ciano']];
  let p2single = false;
  function start2P(ci) {
    const [surface, venue] = COURTS2[ci], base = { f: 6, v: 6, c: 6, s: 6 };
    mode = 'play'; document.body.dataset.mode = 'play'; $('#title').hidden = true;
    const back2P = () => { mode = 'title'; titleSky = 0; document.body.dataset.mode = 'title'; $('#title').hidden = false; tview = 'main'; tsel = 0; renderTitle(); R.Audio.play('town'); };
    enterMatch({ p2: true, singles: p2single, spec: [SPECS.fogo, rspec('p2')], hour: 14, me: base, me2: base, meLook: LOOK.tuca, partnerLook: LOOK.lia, opp: [LOOK.p2, LOOK.p2b], names: p2single ? ['J1 · Tuca', 'J2 · Rubi'] : ['J1 · Tuca e Lia', 'J2 · Rubi e Mel'], partner: PARTNERS.lia, surface, venue, games: 2, ai: { spd: 1, err: 0.05, pow: 1 }, auto: false }, res => {
      if (res.forfeit) return fade(() => { matchCfg = null; document.body.dataset.p2 = ''; setScene('world'); back2P(); });
      showResult(true, res.win ? 'Vitória do J1!' : 'Vitória do J2!', `<p>Placar: <b>${res.games[0]} × ${res.games[1]}</b></p><p>Exibição em ${COURTS2[ci][2]}</p>`, back2P);
    }, venue === 'arena' ? 'arena' : 'match');
  }

  // ---------- menu (tabs) ----------
  let menuOpen = false, msel = 0, tab = 0;
  const TABS = ['Status', 'Equipamento', 'Missões', 'Mapa', 'Opções'];
  function bar(v, b) { return Array.from({ length: 12 }, (_, j) => `<i class="${j < v ? 'on' : j < v + b ? 'bn' : ''}"></i>`).join(''); }
  function renderMenu() {
    $('#mStore').appendChild($('#mOpts')); // options row lives in a hidden store between renders
    $('#mTabs').innerHTML = TABS.map((t, i) => `<button class="${i === tab ? 'sel' : ''}" data-t="${i}">${t}</button>`).join('');
    $('#mTabs').querySelectorAll('button').forEach(b => b.addEventListener('click', () => { tab = +b.dataset.t; msel = 0; renderMenu(); }));
    $('#mLv').textContent = `Nível ${st.lv} · ${st.xp}/${need(st.lv)} XP · ${st.coins} moedas · ${st.wins} vitórias em ${st.matches} partidas`;
    const body = $('#mBody');
    if (tab === 0) {
      body.innerHTML = `<div id="mPts">${st.pts ? `Pontos livres: ${st.pts}` : 'Sem pontos livres. Jogue para subir de nível.'}</div>` +
        STATS.map(([k, n, d], i) => { const b = bonus(k); return `<div class="stat${i === msel ? ' sel' : ''}"><div><b>${n}${b ? ` <em>${b > 0 ? '+' : ''}${b}</em>` : ''}</b><small>${d}</small></div><div class="bar">${bar(st[k], Math.max(0, b))}</div><button data-k="${k}" ${st.pts && st[k] < 10 ? '' : 'disabled'} aria-label="Aumentar ${n}">+</button></div>`; }).join('') +
        `<h3>Golpe especial</h3><div class="row specs">${specsOwned().map(k => `<button data-sp="${k}" class="${st.spec === k ? 'sel' : ''}" title="${SPECS[k].d}">${SPECS[k].n}</button>`).join('')}</div><p class="note">${SPECS[st.spec].n}: ${SPECS[st.spec].d}. Encha a barra ao lado do placar e segure o golpe até carregar.</p>` +
        `<h3>Dupla: ${NAME[st.partner]}</h3><p class="note">${PARTNERS[st.partner].d}. Troque com a Treinadora Marta.</p>` +
        `<h3>Dificuldade</h3><div class="row specs">${DIFF.map(([n], i) => `<button data-df="${i}" class="${st.diff === i ? 'sel' : ''}">${n}</button>`).join('')}</div>`;
      body.querySelectorAll('[data-sp]').forEach(b => b.addEventListener('click', () => { st.spec = b.dataset.sp; R.Audio.sfx(990, 0.05); save(); renderMenu(); }));
      body.querySelectorAll('[data-df]').forEach(b => b.addEventListener('click', () => { st.diff = +b.dataset.df; R.Audio.sfx(990, 0.05); save(); renderMenu(); }));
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
      body.innerHTML = '<h3>Circuito Ciano</h3><ol id="mRiv">' + ALL.concat(st.qZe >= 2 ? ['capita'] : []).map(k => `<li class="${st.beat[k] ? 'ok' : rivalReady(k) ? 'next' : ''}"><span>${NAME[k]}</span><small>${k === 'capita' ? (st.capita ? 'vencida' : 'só à noite, na praia') : st.beat[k] ? 'vencido' + (st.single[k] ? ' · simples também' : '') : rivalReady(k) ? 'próximo desafio' : 'bloqueado'} · ${R.Match.SURF[RIVALS[k].surface].name}</small></li>`).join('') + '</ol>' +
        `<h3>Bolas da Dona Lurdes</h3><p class="note">${st.quest === 2 ? 'Concluída! Você ganhou os Tênis Nuvem.' : st.quest === 1 ? `Achadas: ${st.balls.length} de 6. Leve todas para a casa dela, ao lado da Academia.` : st.balls.length ? `Você achou ${st.balls.length} bolas antigas. Quem será a dona?` : 'Converse com a Dona Lurdes, na casinha roxa ao lado da Academia.'}</p>` +
        `<h3>Café quentinho</h3><p class="note">${st.qNina === 2 ? 'Concluída! Você ganhou o Boné da Nina.' : st.qNina === 1 ? (st.cafeT > 0 ? `Entregues: ${st.cafe.length} de 3 (Marta, Guarda Rui, Velho Tomé). Corra!` : st.cafe.length >= 3 ? 'Todos entregues! Volte à Nina.' : 'O café esfriou. Fale com a Nina para tentar de novo.') : 'A Nina, do Café, está precisando de ajuda.'}</p>` +
        `<h3>O barco do Seu Zé</h3><p class="note">${st.qZe >= 2 ? (st.capita ? 'Concluída! E você venceu a Capitã Maré.' : 'Barco consertado! À noite, a Capitã Maré joga na quadra de areia.') : st.qZe === 1 ? `Leve ${[!st.ze.corda && 'a corda (Velho Tomé)', !st.ze.tinta && 'a tinta (Dona Cida)'].filter(Boolean).join(' e ') || 'tudo de volta ao Seu Zé'}.` : 'O Seu Zé, no fim do cais da praia, parece preocupado.'}</p>` +
        `<h3>Torneio de Simples</h3><p class="note">${st.cupWon ? 'Campeã!' : st.champ ? `Rodada ${st.cup + 1} de 3. Fale com o Otávio na Arena.` : 'Abre depois que você vencer a Copa Ciano.'}</p>` +
        `<h3>Treino de alvos</h3><p class="note">Recorde: ${st.train} de 15. ${st.train >= 8 ? 'Prêmio conquistado!' : 'Passe de 8 para ganhar 40 moedas.'}</p>`;
    } else if (tab === 4) {
      body.innerHTML = '<h3>Opções</h3>';
      body.appendChild($('#mOpts'));
    } else {
      body.innerHTML = `<div class="map"><img src="${R.World.minimap()}" alt="Mapa da região"><i class="me" style="left:${(R.World.player.x / R.World.W) * 100}%;top:${(R.World.player.y / R.World.H) * 100}%"></i>${ALL.filter(k => rivalReady(k) && !st.beat[k] && st.intro).map(k => { const n = R.World.npc(k); return n ? `<i class="rv" style="left:${(n.x / R.World.W) * 100}%;top:${(n.y / R.World.H) * 100}%"></i>` : ''; }).join('')}</div><p class="note">Amarelo: você · Vermelho: próximo rival · ${R.World.REGION[curRegion]}</p>`;
    }
    $('#mMute').textContent = 'Som: ' + (R.Audio.muted ? 'desligado' : 'ligado');
    $('#mAuto').textContent = 'Golpe automático: ' + (st.auto ? 'ligado' : 'desligado');
    $('#mBuzz').textContent = 'Vibração: ' + (R.haptics ? 'ligada' : 'desligada'); $('#mBuzz').hidden = !navigator.vibrate;
  }
  function addStat(k) { if (st.pts > 0 && st[k] < 10) { st[k]++; st.pts--; R.Audio.sfx(990, 0.06); save(); hud(); renderMenu(); } }
  function openMenu() { menuOpen = true; msel = 0; renderMenu(); $('#menu').hidden = false; }
  function closeMenu() { menuOpen = false; $('#menu').hidden = true; save(); }
  function menuPress(k) {
    if (k === 'menu' || k === 'b') return closeMenu();
    if (k === 'l') tab = (tab + TABS.length - 1) % TABS.length; else if (k === 'r') tab = (tab + 1) % TABS.length;
    else if (tab === 0 && k === 'u') msel = (msel + 3) % 4; else if (tab === 0 && k === 'd') msel = (msel + 1) % 4;
    else if (tab === 0 && k === 'a') addStat(STATS[msel][0]);
    else return;
    renderMenu();
  }
  $('#mClose').addEventListener('click', closeMenu);
  // fullscreen (and landscape lock on phones, where the browser allows it)
  const canFull = !!document.documentElement.requestFullscreen;
  $('#mFull').hidden = !canFull;
  $('#mFull').addEventListener('click', async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else { await document.documentElement.requestFullscreen({ navigationUI: 'hide' }); await screen.orientation?.lock?.('landscape').catch(() => {}); }
    } catch (e) {}
  });
  $('#mMute').addEventListener('click', () => { R.Audio.toggle(); renderMenu(); });
  $('#mBuzz').addEventListener('click', () => { R.haptics = !R.haptics; try { localStorage.setItem('rally-haptics', R.haptics ? '1' : '0'); } catch (e) {} R.buzz(30); renderMenu(); });
  $('#mAuto').addEventListener('click', () => { st.auto = !st.auto; save(); renderMenu(); });
  $('#mReset').addEventListener('click', () => { if ($('#mReset').dataset.sure) { try { localStorage.removeItem(SAVE); } catch (e) {} location.reload(); } else { $('#mReset').dataset.sure = 1; $('#mReset').textContent = 'Confirmar: apagar progresso'; } });
  $('#menuBtn').addEventListener('click', () => { R.Audio.init(); if (mode === 'play' && scene === 'world' && !D.open) menuOpen ? closeMenu() : openMenu(); });

  // ---------- title ----------
  let tsel = 0, tview = 'main';
  function titleOpts() {
    if (tview === '2p') return [['mode', p2single ? 'Modo: Simples 1×1' : 'Modo: Duplas']].concat(COURTS2.map((c, i) => [i, c[2]]), [['back', 'Voltar']]);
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
    if (v === 'mode') { p2single = !p2single; renderTitle(); return; }
    if (typeof v === 'number') return start2P(v);
    if (v === 'new') { try { localStorage.removeItem(SAVE); } catch (e) {} st = fresh(); }
    else st = load() || fresh();
    campaign = true;
    fade(() => {
      mode = 'play'; document.body.dataset.mode = 'play'; $('#title').hidden = true; setScene('world');
      R.World.setPartner(LOOK[st.partner] || LOOK.lia); R.World.setTaken(st.balls);
      R.World.place(st.x, st.y, st.dir); syncBridge(); hud(); lastRain = null; applySky(true);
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
    if (scene === 'match') {
      if (k === 'menu') return R.Match.setPause(!R.Match.paused);
      if (R.Match.paused) return pausePress(k);
      R.Match.press(k, who);
    }
  }
  // pause overlay in matches: A continues, B (or the button) gives up
  let psel = 0;
  function pausePress(k) {
    if (k === 'u' || k === 'd') { psel = 1 - psel; renderPause(); return; }
    if (k === 'a') return psel ? R.Match.forfeit() : R.Match.setPause(false);
    if (k === 'b') R.Match.setPause(false);
  }
  function renderPause() { $('#pause').querySelectorAll('button').forEach((b, i) => b.classList.toggle('sel', i === psel)); }
  $('#result').addEventListener('click', () => { if (busy || !resultCb) return; const c = resultCb; resultCb = null; c(); });
  $('#pResume').addEventListener('click', () => R.Match.setPause(false));
  $('#pQuit').addEventListener('click', () => R.Match.forfeit());
  $('#pauseBtn').addEventListener('click', () => { R.Audio.init(); if (scene === 'match' && !busy) { psel = 0; renderPause(); R.Match.setPause(!R.Match.paused); } });
  // phone switched apps / tab hidden: pause the match and save
  document.addEventListener('visibilitychange', () => { if (document.hidden) { if (mode === 'play') save(); if (scene === 'match' && !R.Match.paused) R.Match.setPause(true); } });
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
  let last = performance.now(), acc = 0, tt = 0, saveT = 0, skyT = 0;
  const DT = 1 / 60;
  let titleSky = 0;
  function frame(now) {
    acc += Math.min(0.1, (now - last) / 1000); last = now;
    while (acc >= DT) {
      acc -= DT; tt += DT;
      dialogUpdate(DT);
      if (mode === 'title') continue;
      if (scene === 'world') {
        const frozen = D.open || menuOpen || busy || !$('#result').hidden;
        R.World.update(DT, frozen);
        if (!frozen) {
          st.hour += DT * 0.05; if (st.hour >= 24) { st.hour -= 24; st.day++; rollWeather(); }
          if (st.qNina === 1 && st.cafeT > 0) { st.cafeT -= DT; if (st.cafeT <= 0) { st.cafeT = 0; if (st.cafe.length < 3) toast('Os cafés esfriaram... Volte à Nina.'); } }
        }
        if ((skyT += DT) > 0.25) { skyT = 0; applySky(); }
        if ((saveT += DT) > 5) { saveT = 0; save(); }
      }
      else R.Match.update(DT);
    }
    if (mode === 'title') { if (!titleSky) { titleSky = 1; R.World.setSky(17.6, false); } R.World.titleCam(tt); renderer.render(R.World.scene, R.World.cam); }
    else if (scene === 'world') renderer.render(R.World.scene, R.World.cam);
    else R.Match.draw(renderer);
    requestAnimationFrame(frame);
  }

  // ---------- boot ----------
  function start(data) {
    if (data && data.st && typeof data.st.lv === 'number') { st = { ...fresh(), ...data.st }; try { localStorage.setItem(SAVE, JSON.stringify(st)); } catch (e) {} }
    R.World.init(LOOK.tuca, LOOK.lia, NPCS, BALLS, { region: onRegion, pickup: onPickup });
    R.World.show('capita', false);
    $('#hudFace').src = R.charCache(LOOK.tuca).face;
    $('#load').remove();
    fit(); setScene('world'); renderTitle(); hud();
    requestAnimationFrame(frame);
  }
  // installable app: offline cache when served from a real web address (not inside the artifact viewer)
  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol) && window.top === window) navigator.serviceWorker.register('sw.js').catch(() => {});
  window.claude?.hot?.snapshot?.(() => ({ st }));
  window.claude?.hot?.ready ? window.claude.hot.ready(start) : start(window.claude?.hot?.data ?? {});
  RP.debug = { talk: id => TALK[id](), get st() { return st; }, startMatch, startTraining, start2P, press, release, get scene() { return scene; }, get mode() { return mode; }, openMenu, closeMenu, set tab(v) { tab = v; renderMenu(); } };
}
