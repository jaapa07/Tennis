// RPG layer: cast, dialogue, progression (XP, levels, stats), menus, saving and the main loop.
{
  const R = RP, $ = s => document.querySelector(s);
  if (!window.THREE) { $('#load').textContent = 'Não consegui carregar o three.js. Confira a conexão e recarregue.'; throw new Error('three.js missing'); }

  // ---------- cast (all original) ----------
  const LOOK = {
    tuca: { skin: '#e8b48a', hair: '#ffcf3a', style: 'spiky', shirt: '#8a5cf0', trim: '#ffd23f', shorts: '#2b3270', band: '#ff5d4f', racket: '#ff5d4f' },
    lia: { skin: '#b9784f', hair: '#36c46e', style: 'pony', shirt: '#ffffff', trim: '#36c46e', shorts: '#1f8a4c', skirt: true, racket: '#36c46e' },
    marta: { skin: '#8d5a3b', hair: '#e8e8e8', style: 'cap', cap: '#e84a5f', shirt: '#e84a5f', trim: '#ffffff', shorts: '#2a2a3a' },
    bento: { skin: '#f2c7a0', hair: '#7a4a2a', style: 'short', shirt: '#ffb03a', trim: '#ffffff', shorts: '#3a3a5a' },
    pipo: { skin: '#f7d6b5', hair: '#ff8a1e', style: 'spiky', shirt: '#3aa0ff', trim: '#ffffff', shorts: '#1b3a7a', band: '#ffd23f', racket: '#3aa0ff' },
    nino: { skin: '#c98a5d', hair: '#2b1a12', style: 'short', shirt: '#3aa0ff', trim: '#ffffff', shorts: '#1b3a7a', racket: '#3aa0ff' },
    duda: { skin: '#8d5a3b', hair: '#2b1a12', style: 'afro', shirt: '#ffd23f', trim: '#e84a5f', shorts: '#e84a5f', skirt: true, racket: '#e84a5f' },
    zara: { skin: '#f2c7a0', hair: '#b23a8a', style: 'buns', shirt: '#ffd23f', trim: '#e84a5f', shorts: '#e84a5f', skirt: true, racket: '#e84a5f' },
    kenji: { skin: '#e8c09a', hair: '#1b1b2a', style: 'cap', cap: '#2e9e5b', shirt: '#2e9e5b', trim: '#ffffff', shorts: '#f4f4f4', racket: '#2e9e5b' },
    rafa: { skin: '#b9784f', hair: '#5a3a22', style: 'long', shirt: '#2e9e5b', trim: '#ffffff', shorts: '#f4f4f4', racket: '#2e9e5b' },
    bia: { skin: '#f7d6b5', hair: '#ff4fa0', style: 'pony', shirt: '#2a2a3e', trim: '#ff4fa0', shorts: '#2a2a3e', skirt: true, band: '#ff4fa0', racket: '#ff4fa0' },
    teo: { skin: '#8d5a3b', hair: '#1b1b2a', style: 'spiky', shirt: '#2a2a3e', trim: '#ff4fa0', shorts: '#2a2a3e', racket: '#ff4fa0' },
    otavio: { skin: '#e8b48a', hair: '#c0c0d0', style: 'short', shirt: '#ffffff', trim: '#d4a017', shorts: '#ffffff', band: '#d4a017', racket: '#d4a017' },
    vera: { skin: '#c98a5d', hair: '#d4a017', style: 'long', shirt: '#ffffff', trim: '#d4a017', shorts: '#ffffff', skirt: true, racket: '#d4a017' },
    guarda: { skin: '#e8b48a', hair: '#3a2a1a', style: 'cap', cap: '#1f4fb8', shirt: '#1f4fb8', trim: '#ffd23f', shorts: '#2a2a3a' },
    lurdes: { skin: '#f2c7a0', hair: '#d8d8e0', style: 'buns', shirt: '#a05ad8', trim: '#ffffff', shorts: '#5a3a8a', skirt: true },
    caio: { skin: '#8d5a3b', hair: '#1b1b2a', style: 'cap', cap: '#ff5d4f', shirt: '#ffd23f', trim: '#ff5d4f', shorts: '#3a5aa8' },
    nina: { skin: '#e8b48a', hair: '#7a3a1a', style: 'long', shirt: '#36c46e', trim: '#ffffff', shorts: '#2a6a4a', skirt: true }
  };
  Object.keys(LOOK).forEach(k => { LOOK[k].id = k; });
  const NAME = { tuca: 'Tuca', lia: 'Lia', marta: 'Treinadora Marta', bento: 'Bento', pipo: 'Pipo', nino: 'Nino', duda: 'Duda', zara: 'Zara', kenji: 'Kenji', rafa: 'Rafa', bia: 'Bia Faísca', teo: 'Téo', otavio: 'Otávio Trovão', vera: 'Vera', guarda: 'Guarda Rui', lurdes: 'Dona Lurdes', caio: 'Caio', nina: 'Nina' };

  const RIVALS = {
    treino: { id: 'marta', partner: 'bento', surface: 'hard', venue: 'park', games: 1, xp: 20, ai: { spd: 0.75, err: 0.2, pow: 0.85 } },
    pipo: { id: 'pipo', partner: 'nino', order: 0, surface: 'hard', venue: 'park', games: 2, xp: 45, ai: { spd: 0.82, err: 0.17, pow: 0.9 },
      hi: ['Ei, novata da Academia! Eu sou o Pipo, o rei da quadra do parque.', 'Topa uma partida de duplas? Eu e o Nino contra você e a Lia!'],
      won: ['Tá bom, tá bom... você manda bem. A Duda, lá na praça, é bem mais difícil.'], lost: ['Hehe! Volta quando treinar mais!'] },
    duda: { id: 'duda', partner: 'zara', order: 1, surface: 'grass', venue: 'park', games: 2, xp: 70, ai: { spd: 0.9, err: 0.13, pow: 0.97 },
      hi: ['Você venceu o Pipo? Legal! Eu jogo na grama: a bola corre baixa e rápida.', 'Eu e a Zara topamos. Vamos?'],
      won: ['Que reflexo! O Kenji, perto do lago, joga no saibro. Paciência lá, hein!'], lost: ['Na grama tem que chegar antes da bola. Tente de novo!'] },
    kenji: { id: 'kenji', partner: 'rafa', order: 2, surface: 'clay', venue: 'park', games: 2, xp: 100, ai: { spd: 0.98, err: 0.1, pow: 1.02 },
      hi: ['No saibro a bola sobe alto e anda devagar. Os pontos ficam longos.', 'Eu e o Rafa não erramos fácil. Aceita o desafio?'],
      won: ['Excelente. Só falta a Bia Faísca, lá perto do Café. Ela é rápida demais.'], lost: ['No saibro, constância vence força. Volte mais forte.'] },
    bia: { id: 'bia', partner: 'teo', order: 3, surface: 'hard', venue: 'park', games: 3, xp: 140, ai: { spd: 1.05, err: 0.075, pow: 1.08 },
      hi: ['Então você é quem anda ganhando de todo mundo?', 'Sou a Bia Faísca, número 1 da vila. Se passar por mim, o Guarda libera a Arena.'],
      won: ['Uau... você mereceu. A ponte para a Arena Ciano está aberta. O Otávio te espera!'], lost: ['Rápido demais pra você? Treine a velocidade e volte!'] },
    otavio: { id: 'otavio', partner: 'vera', order: 4, surface: 'hard', venue: 'arena', games: 3, xp: 260, ai: { spd: 1.12, err: 0.05, pow: 1.14 },
      hi: ['Então você chegou até a Arena Ciano. Eu sou Otávio Trovão, campeão invicto.', 'Eu e a Vera jogamos diante de toda a torcida. Pronta para a final da Copa Ciano?'],
      won: ['...Inacreditável. A Copa Ciano é sua. Bem-vinda ao topo, campeã.'], lost: ['A torcida esperava mais. Volte quando estiver à altura.'] }
  };
  const ORDER = ['pipo', 'duda', 'kenji', 'bia'];

  // ---------- state ----------
  const SAVE = 'rally-rpg-1';
  const fresh = () => ({ lv: 1, xp: 0, pts: 0, f: 3, v: 3, c: 3, s: 3, beat: {}, x: 7, y: 18.4, dir: 'down', champ: false, intro: false, wins: 0, matches: 0, auto: false });
  let st = fresh();
  const hasSave = () => { try { return !!localStorage.getItem(SAVE); } catch (e) { return false; } };
  const load = () => { try { const d = JSON.parse(localStorage.getItem(SAVE)); if (d && typeof d.lv === 'number') return { ...fresh(), ...d }; } catch (e) {} return null; };
  const save = () => {
    if (scene === 'world') { const p = R.World.player; st.x = +p.x.toFixed(2); st.y = +p.y.toFixed(2); st.dir = p.dir; }
    try { localStorage.setItem(SAVE, JSON.stringify(st)); } catch (e) {}
  };
  const need = lv => 40 + 30 * lv;
  const beatCount = () => ORDER.filter(k => st.beat[k]).length;
  const STATS = [['f', 'Força', 'golpes mais rápidos'], ['v', 'Velocidade', 'corre mais na quadra'], ['c', 'Controle', 'mira precisa e alcance maior'], ['s', 'Saque', 'saque forte e certeiro']];

  // ---------- input ----------
  const held = { u: 0, d: 0, l: 0, r: 0 };
  let shift = 0, bHeld = 0;
  R.input = {
    held,
    get run() { return !!(shift || bHeld); },
    vec() { let x = held.r - held.l, y = held.d - held.u; const m = Math.hypot(x, y) || 1; return { x: x / m, y: y / m }; }
  };
  const KEYS = { ArrowUp: 'u', KeyW: 'u', ArrowDown: 'd', KeyS: 'd', ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r' };
  const ACT = { KeyJ: 'a', Space: 'a', KeyZ: 'a', Enter: 'a', KeyK: 'b', KeyX: 'b', KeyL: 'lob', KeyC: 'lob', Escape: 'menu', KeyM: 'menu', Tab: 'menu' };
  addEventListener('keydown', e => {
    if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') shift = 1;
    const m = KEYS[e.code], a = ACT[e.code];
    if (m || a) e.preventDefault();
    if (e.repeat) return;
    if (m) { held[m] = 1; press(m); }
    if (a) { if (a === 'b') bHeld = 1; press(a); }
  });
  addEventListener('keyup', e => {
    if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') shift = 0;
    const m = KEYS[e.code], a = ACT[e.code];
    if (m) held[m] = 0;
    if (a) { if (a === 'b') bHeld = 0; release(a); }
  });
  addEventListener('blur', () => { for (const k in held) held[k] = 0; shift = bHeld = 0; });
  document.querySelectorAll('.pad button').forEach(bt => {
    const k = bt.dataset.k, mv = 'udlr'.includes(k) && k.length === 1;
    const dn = e => { e.preventDefault(); bt.setPointerCapture?.(e.pointerId); bt.classList.add('dn'); if (mv) held[k] = 1; if (k === 'b') bHeld = 1; press(k); };
    const up = () => { if (!bt.classList.contains('dn')) return; bt.classList.remove('dn'); if (mv) held[k] = 0; if (k === 'b') bHeld = 0; release(k); };
    bt.addEventListener('pointerdown', dn);
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(t => bt.addEventListener(t, up));
    bt.addEventListener('contextmenu', e => e.preventDefault());
  });

  // ---------- UI helpers ----------
  let mode = 'title', scene = 'world', busy = false;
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
    $('#trophies').innerHTML = ORDER.map(k => `<span class="tr${st.beat[k] ? ' on' : ''}" title="${NAME[k]}"></span>`).join('') + `<span class="tr crown${st.champ ? ' on' : ''}" title="Copa Ciano"></span>`;
    $('#ptsBadge').hidden = !st.pts;
    $('#ptsBadge').textContent = `+${st.pts} pontos · Esc`;
  }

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
    $('#dchoices').innerHTML = (p.choices || []).map((c, i) => `<button class="${i === D.sel ? 'sel' : ''}" data-i="${i}">${c.t}</button>`).join('');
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

  // ---------- NPC talk ----------
  function rivalReady(id) { const r = RIVALS[id]; return r.order === 4 ? beatCount() === 4 : r.order === 0 || st.beat[ORDER[r.order - 1]]; }
  function talkRival(id) {
    const r = RIVALS[id];
    if (!st.intro) return talk(say(id, 'Você é nova por aqui? Fale com a Treinadora Marta primeiro, na porta da Academia.'));
    if (!rivalReady(id)) {
      const prev = ORDER[r.order - 1];
      return talk(say(id, `Ainda não é hora. Vença ${NAME[prev]} primeiro e depois a gente conversa.`));
    }
    if (st.beat[id]) {
      return talk([{ who: id, text: 'Quer uma revanche? Desta vez vale menos XP, mas é um bom treino.', choices: [{ t: 'Revanche!', v: 1 }, { t: 'Agora não', v: 0 }] }], v => { if (v) startMatch(id); });
    }
    const pages = say(id, ...r.hi);
    pages[pages.length - 1].choices = [{ t: 'Desafiar!', v: 1 }, { t: 'Agora não', v: 0 }];
    talk(pages, v => { if (v) startMatch(id); else talk(say(id, 'Tô aqui quando quiser.')); });
  }
  const TALK = {
    marta() {
      if (!st.intro) {
        st.intro = true; save();
        return talk([
          ...say('marta', 'Tuca! Bem-vinda à Academia Maré, na Vila Raquete.', 'Este ano a Copa Ciano vai ser na Arena, do outro lado do rio. Só joga a final quem vencer os 4 rivais da vila.', 'A Lia vai ser sua dupla. Ela cuida da rede, você cuida do fundo.'),
          ...say('lia', 'Oi, Tuca! Bora ganhar essa copa juntas!'),
          ...say('marta', 'Na quadra: A é topspin, B é slice e L é balão. Segure o botão antes da bola chegar para carregar o golpe.', 'Cada partida vale XP. Quando subir de nível, abra o menu (Esc) e distribua os pontos.', 'Comece pelo Pipo, na quadra do parque, a oeste. Boa sorte!')
        ], () => hud());
      }
      talk([{ who: 'marta', text: 'Precisa de alguma coisa?', choices: [{ t: 'Treinar (amistoso)', v: 'treino' }, { t: 'Dicas', v: 'dica' }, { t: 'Tchau', v: 0 }] }], v => {
        if (v === 'treino') startMatch('treino');
        if (v === 'dica') talk(say('marta', ['Com ↓ na hora do slice sai uma curtinha. Funciona bem contra quem joga no fundo.', 'Na grama a bola quica baixo: chegue antes dela.', 'No saibro a bola sobe alto: é a hora do smash.', 'No saque, aperte A para lançar e de novo quando a bola estiver no alto.', 'Quando o rival dá um balão, aparece um anel amarelo no chão. Esteja lá e bata forte!'][Math.floor(Math.random() * 5)]));
      });
    },
    guarda() {
      const n = beatCount();
      if (n < 4) return talk(say('guarda', `A ponte para a Arena Ciano só abre para quem venceu os 4 rivais da vila. Você tem ${n} de 4.`));
      talk(say('guarda', st.champ ? 'Salve, campeã! A Arena é sua casa agora.' : 'Os 4 rivais vencidos! Pode passar. O Otávio te espera na porta da Arena.'));
    },
    lurdes() { talk(say('lurdes', ['Quando eu era jovem, ganhei três Copas Ciano seguidas. Hoje só jogo dominó.', 'O segredo é não correr atrás da bola: é chegar onde ela vai estar.', 'Segure Shift (ou B) para correr pela vila, menina.'][Math.floor(Math.random() * 3)])); },
    caio() { talk(say('caio', st.champ ? 'VOCÊ É A CAMPEÃ! Me dá um autógrafo?!' : `Eu vi! Você já venceu ${beatCount()} rival${beatCount() === 1 ? '' : 'es'}! Um dia eu vou jogar igual a você!`)); },
    nina() { talk(say('nina', 'O café daqui é ótimo antes das partidas. Dizem que a Bia Faísca toma três por dia...')); },
    lia() { talk(say('lia', 'Tô logo atrás de você, Tuca!')); }
  };
  ORDER.concat('otavio').forEach(id => { TALK[id] = () => talkRival(id); });

  const NPCS = [
    { id: 'marta', x: 9.2, y: 18.3, dir: 'down' },
    { id: 'pipo', x: 5.5, y: 25.6, dir: 'down', rival: () => rivalReady('pipo') && !st.beat.pipo },
    { id: 'duda', x: 23.2, y: 22.2, dir: 'left', rival: () => rivalReady('duda') && !st.beat.duda },
    { id: 'kenji', x: 27, y: 22.4, dir: 'down', rival: () => rivalReady('kenji') && !st.beat.kenji },
    { id: 'bia', x: 35.5, y: 20.6, dir: 'left', rival: () => rivalReady('bia') && !st.beat.bia },
    { id: 'otavio', x: 20, y: 8.4, dir: 'down', rival: () => rivalReady('otavio') && !st.beat.otavio },
    { id: 'guarda', x: 20, y: 11.6, dir: 'down' },
    { id: 'lurdes', x: 13.4, y: 17.4, dir: 'down', wander: true },
    { id: 'caio', x: 16.5, y: 25.4, dir: 'right', wander: true },
    { id: 'nina', x: 31.2, y: 17.7, dir: 'down', wander: true }
  ].map(d => ({ ...d, look: LOOK[d.id] }));

  function interact() {
    const n = R.World.target();
    if (!n) return;
    R.World.face(n, R.World.player);
    (TALK[n.id] || (() => {}))();
  }
  function syncBridge() {
    const open = beatCount() === 4;
    R.World.setBridge(open);
    if (open) R.World.moveNPC('guarda', 22.4, 11.6, 'left'); else R.World.moveNPC('guarda', 20, 11.6, 'down');
  }

  // ---------- matches ----------
  let lastRival = null;
  function startMatch(id) {
    const r = RIVALS[id]; lastRival = id;
    fade(() => {
      setScene('match');
      R.Match.start({
        me: st, meLook: LOOK.tuca, partnerLook: LOOK.lia, opp: [LOOK[r.id], LOOK[r.partner]],
        names: ['Tuca e Lia', `${NAME[r.id].split(' ')[0]} e ${NAME[r.partner]}`],
        surface: r.surface, venue: r.venue, games: r.games, ai: r.ai, auto: st.auto
      }, res => finishMatch(id, res));
      R.Audio.play('match');
    });
  }
  function gainXP(n) { let ups = 0; st.xp += n; while (st.xp >= need(st.lv)) { st.xp -= need(st.lv); st.lv++; st.pts += 3; ups++; } return ups; }
  function finishMatch(id, res) {
    const r = RIVALS[id], first = id !== 'treino' && !st.beat[id];
    const xp = res.win ? (id === 'treino' ? r.xp : first ? r.xp : Math.round(r.xp * 0.4)) : Math.round(r.xp * 0.25);
    st.matches++; if (res.win) st.wins++;
    const wasOpen = beatCount() === 4;
    if (res.win && id !== 'treino') st.beat[id] = true;
    const lv0 = st.lv, ups = gainXP(xp);
    const nowOpen = beatCount() === 4;
    $('#rTitle').textContent = res.win ? 'Vitória!' : 'Derrota';
    $('#rTitle').className = res.win ? 'win' : 'lose';
    $('#rBody').innerHTML = `<p>Placar: <b>${res.games[0]} × ${res.games[1]}</b></p><p class="xp">+${xp} XP</p>` +
      (ups ? `<p class="up">Subiu para o nível ${st.lv}! +${3 * ups} pontos de atributo.</p>` : `<p>Faltam ${need(st.lv) - st.xp} XP para o nível ${lv0 + 1}.</p>`);
    $('#result').hidden = false;
    resultCb = () => {
      $('#result').hidden = true;
      fade(() => {
        setScene('world'); R.Audio.play('town'); syncBridge(); hud(); save();
        const after = [];
        if (r.won && res.win && first) after.push(...say(id, ...r.won));
        else if (r.lost && !res.win) after.push(...say(id, ...r.lost));
        else if (id === 'treino') after.push(...say('marta', res.win ? 'Muito bem! Continue assim.' : 'Treino é pra errar. De novo quando quiser!'));
        if (!wasOpen && nowOpen) after.push(...say('guarda', 'Atenção! A ponte para a Arena Ciano está aberta!'));
        if (id === 'otavio' && res.win && first) { st.champ = true; save(); hud(); after.push(...say('lia', 'A GENTE CONSEGUIU, TUCA! CAMPEÃS DA COPA CIANO!'), { who: '', text: 'Fim do Circuito Ciano. Obrigado por jogar! Você pode continuar explorando e jogando revanches.' }); }
        if (ups) after.push({ who: 'lia', text: `Você subiu para o nível ${st.lv}! Abra o menu (Esc) para usar os pontos.` });
        if (after.length) talk(after, () => hud());
      });
    };
  }
  let resultCb = null;

  // ---------- menu ----------
  let menuOpen = false, msel = 0;
  function renderMenu() {
    $('#mLv').textContent = `Nível ${st.lv} · ${st.xp}/${need(st.lv)} XP · ${st.wins} vitórias em ${st.matches} partidas`;
    $('#mPts').textContent = st.pts ? `Pontos livres: ${st.pts}` : 'Sem pontos livres. Jogue para subir de nível.';
    $('#mStats').innerHTML = STATS.map(([k, n, d], i) => `<div class="stat${i === msel ? ' sel' : ''}"><div><b>${n}</b><small>${d}</small></div><div class="bar">${Array.from({ length: 10 }, (_, j) => `<i class="${j < st[k] ? 'on' : ''}"></i>`).join('')}</div><button data-k="${k}" ${st.pts && st[k] < 10 ? '' : 'disabled'} aria-label="Aumentar ${n}">+</button></div>`).join('');
    $('#mStats').querySelectorAll('button').forEach(b => b.addEventListener('click', () => addStat(b.dataset.k)));
    $('#mRiv').innerHTML = ORDER.concat('otavio').map(k => `<li class="${st.beat[k] ? 'ok' : rivalReady(k) ? 'next' : ''}"><span>${NAME[k]}</span><small>${st.beat[k] ? 'vencido' : rivalReady(k) ? 'próximo desafio' : 'bloqueado'} · ${R.Match.SURF[RIVALS[k].surface].name}</small></li>`).join('');
    $('#mMute').textContent = 'Som: ' + (R.Audio.muted ? 'desligado' : 'ligado');
    $('#mAuto').textContent = 'Golpe automático: ' + (st.auto ? 'ligado' : 'desligado');
  }
  function addStat(k) { if (st.pts > 0 && st[k] < 10) { st[k]++; st.pts--; R.Audio.sfx(990, 0.06); save(); hud(); renderMenu(); } }
  function openMenu() { menuOpen = true; msel = 0; renderMenu(); $('#menu').hidden = false; }
  function closeMenu() { menuOpen = false; $('#menu').hidden = true; save(); }
  function menuPress(k) {
    if (k === 'menu' || k === 'b') return closeMenu();
    if (k === 'u') msel = (msel + 3) % 4; else if (k === 'd') msel = (msel + 1) % 4; else if (k === 'a' || k === 'r') addStat(STATS[msel][0]); else return;
    renderMenu();
  }
  $('#mClose').addEventListener('click', closeMenu);
  $('#mMute').addEventListener('click', () => { R.Audio.toggle(); renderMenu(); });
  $('#mAuto').addEventListener('click', () => { st.auto = !st.auto; save(); renderMenu(); });
  $('#mReset').addEventListener('click', () => { if ($('#mReset').dataset.sure) { try { localStorage.removeItem(SAVE); } catch (e) {} location.reload(); } else { $('#mReset').dataset.sure = 1; $('#mReset').textContent = 'Confirmar: apagar progresso'; } });
  $('#menuBtn').addEventListener('click', () => { R.Audio.init(); if (mode === 'play' && scene === 'world' && !D.open) menuOpen ? closeMenu() : openMenu(); });

  // ---------- title ----------
  let tsel = 0;
  function titleOpts() { return hasSave() ? [['cont', 'Continuar'], ['new', 'Novo jogo']] : [['new', 'Novo jogo']]; }
  function renderTitle() { $('#tOpts').innerHTML = titleOpts().map(([v, t], i) => `<button class="${i === tsel ? 'sel' : ''}" data-v="${v}">${t}</button>`).join(''); $('#tOpts').querySelectorAll('button').forEach((b, i) => b.addEventListener('click', () => { tsel = i; titlePress('a'); })); }
  function titlePress(k) {
    const o = titleOpts();
    if (k === 'u' || k === 'd') { tsel = (tsel + 1) % o.length; renderTitle(); return; }
    if (k !== 'a') return;
    R.Audio.init();
    const v = o[tsel][0];
    if (v === 'new') { try { localStorage.removeItem(SAVE); } catch (e) {} st = fresh(); }
    else st = load() || fresh();
    fade(() => {
      mode = 'play'; document.body.dataset.mode = 'play'; $('#title').hidden = true; setScene('world');
      R.World.place(st.x, st.y, st.dir); syncBridge(); hud(); R.Audio.play('town');
      if (!st.intro) setTimeout(() => TALK.marta(), 400);
    });
  }

  // ---------- routing ----------
  function press(k) {
    R.Audio.init();
    if (mode === 'title') return titlePress(k);
    if (busy) return;
    if (!$('#result').hidden) { if (k === 'a' && resultCb) { const c = resultCb; resultCb = null; c(); } return; }
    if (D.open) return dialogPress(k);
    if (menuOpen) return menuPress(k);
    if (scene === 'world') { if (k === 'a') interact(); else if (k === 'menu') openMenu(); return; }
    if (scene === 'match') R.Match.press(k);
  }
  function release(k) { if (mode === 'play' && scene === 'match') R.Match.release(k); }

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
    R.World.init(LOOK.tuca, LOOK.lia, NPCS);
    $('#hudFace').src = R.charCache(LOOK.tuca).face;
    $('#load').remove();
    fit(); setScene('world'); renderTitle(); hud();
    requestAnimationFrame(frame);
  }
  window.claude?.hot?.snapshot?.(() => ({ st }));
  window.claude?.hot?.ready ? window.claude.hot.ready(start) : start(window.claude?.hot?.data ?? {});
  RP.debug = { get st() { return st; }, startMatch, press, get scene() { return scene; }, get mode() { return mode; } };
}
