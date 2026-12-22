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
    // Solar Archipelago
    gael: { skin: '#c98a5d', hair: '#ff5d1a', style: 'spiky', shirt: '#c8443a', trim: '#ffd23f', shorts: '#3a2a2a', band: '#ffd23f', racket: '#c8443a' },
    tita: { skin: '#f2c7a0', hair: '#2b1a12', style: 'buns', shirt: '#c8443a', trim: '#ffd23f', shorts: '#3a2a2a', skirt: true, racket: '#c8443a' },
    jade: { skin: '#e8c09a', hair: '#1b1b2a', style: 'long', shirt: '#2e9e7b', trim: '#ffffff', shorts: '#1f5a4a', skirt: true, band: '#2e9e7b', racket: '#2e9e7b', eye: '#2e9e7b' },
    fogareu: { skin: '#8d5a3b', hair: '#ffffff', style: 'short', shirt: '#ff7a2a', trim: '#3a2a2a', shorts: '#3a2a2a', band: '#ff5d1a', racket: '#ff7a2a' },
    cinza: { skin: '#b9784f', hair: '#6a6a6a', style: 'bob', shirt: '#5a5a6a', trim: '#ff7a2a', shorts: '#3a3a4a', racket: '#5a5a6a' },
    lis: { skin: '#f7d6b5', hair: '#b8e0ff', style: 'pony', shirt: '#4a8a7a', trim: '#e8f4ff', shorts: '#2a5a4a', skirt: true, racket: '#4a8a7a', eye: '#4a8aa8' },
    bruma: { skin: '#c98a5d', hair: '#e8e8e8', style: 'short', shirt: '#4a8a7a', trim: '#e8f4ff', shorts: '#2a5a4a', racket: '#4a8a7a' },
    oto: { skin: '#8d5a3b', hair: '#3a5a2a', style: 'afro', shirt: '#6a9a5a', trim: '#ffffff', shorts: '#3a5a2a', racket: '#6a9a5a' },
    neblina: { skin: '#f2c7a0', hair: '#d8e8f0', style: 'long', shirt: '#e8f0f4', trim: '#5a8aa8', shorts: '#5a8aa8', skirt: true, band: '#5a8aa8', racket: '#5a8aa8', eye: '#5a8aa8' },
    ravi: { skin: '#b9784f', hair: '#1b1b2a', style: 'short', shirt: '#6a4ab5', trim: '#ffd23f', shorts: '#2a2a3e', racket: '#6a4ab5' },
    sora: { skin: '#f7d6b5', hair: '#ff9de2', style: 'long', shirt: '#ffffff', trim: '#ff4fa0', shorts: '#ff4fa0', skirt: true, racket: '#ff4fa0' },
    kai: { skin: '#e8c09a', hair: '#ff9de2', style: 'spiky', shirt: '#ffffff', trim: '#ff4fa0', shorts: '#ff4fa0', racket: '#ff4fa0' },
    ivo: { skin: '#e8b48a', hair: '#7a4a2a', style: 'cap', cap: '#2a2f6a', shirt: '#2a2f6a', trim: '#ffd23f', shorts: '#ffffff', racket: '#2a2f6a' },
    elis: { skin: '#8d5a3b', hair: '#ffd23f', style: 'buns', shirt: '#b8860b', trim: '#ffffff', shorts: '#ffffff', skirt: true, band: '#ffffff', racket: '#b8860b' },
    noa: { skin: '#c98a5d', hair: '#ffd23f', style: 'short', shirt: '#b8860b', trim: '#ffffff', shorts: '#ffffff', racket: '#b8860b' },
    leandro: { skin: '#e8c09a', hair: '#ffd23f', style: 'spiky', shirt: '#ffffff', trim: '#b8860b', shorts: '#2a2f6a', band: '#b8860b', racket: '#ffd23f', eye: '#b8860b' },
    sombra: { skin: '#7a7a9a', hair: '#1b1b2a', style: 'long', shirt: '#1b1b2a', trim: '#8a5cf0', shorts: '#1b1b2a', racket: '#8a5cf0', eye: '#ff4fa0' },
    bel: { skin: '#f2c7a0', hair: '#ff8a1e', style: 'bob', shirt: '#3a7bd5', trim: '#ffffff', shorts: '#2a3a6a', skirt: true },
    rosa: { skin: '#c98a5d', hair: '#5a3a22', style: 'buns', shirt: '#f0a020', trim: '#ffffff', shorts: '#8a4a2a', skirt: true },
    toni: { skin: '#e8b48a', hair: '#3a2a1a', style: 'short', shirt: '#e0602a', trim: '#ffffff', shorts: '#4a3a2a' },
    pepe: { skin: '#b9784f', hair: '#2b1a12', style: 'spiky', shirt: '#ffd23f', trim: '#c8443a', shorts: '#3a5aa8' },
    flor: { skin: '#f7d6b5', hair: '#e8e8e8', style: 'buns', shirt: '#6a9a5a', trim: '#ffffff', shorts: '#3a5a2a', skirt: true },
    lu: { skin: '#b9784f', hair: '#1b1b2a', style: 'bob', shirt: '#7a5ad0', trim: '#ffd23f', shorts: '#2a2a3e', skirt: true },
    vigia: { skin: '#c98a5d', hair: '#2b1a12', style: 'cap', cap: '#c8443a', shirt: '#c8443a', trim: '#ffd23f', shorts: '#2a2a3a' },
    sentinela: { skin: '#e8c09a', hair: '#3a2a1a', style: 'cap', cap: '#2a2f6a', shirt: '#2a2f6a', trim: '#ffd23f', shorts: '#2a2a3a' },
    // people inside the houses
    breno: { skin: '#8d5a3b', hair: '#1b1b2a', style: 'short', shirt: '#ff5d4f', trim: '#ffffff', shorts: '#2a2a3a' },
    dina: { skin: '#f2c7a0', hair: '#e8e8e8', style: 'buns', shirt: '#a05ad8', trim: '#ffd23f', shorts: '#5a3a7a', skirt: true },
    gil: { skin: '#c98a5d', hair: '#3a2a1a', style: 'cap', cap: '#3a7bd5', shirt: '#ffffff', trim: '#3a7bd5', shorts: '#2a2a3a' },
    beto: { skin: '#e8b48a', hair: '#7a4a2a', style: 'short', shirt: '#5aa84a', trim: '#ffffff', shorts: '#3a3a5a' },
    mila: { skin: '#b9784f', hair: '#ff8a1e', style: 'pony', shirt: '#ff9de2', trim: '#ffffff', shorts: '#5a6ad0', skirt: true },
    vito: { skin: '#f7d6b5', hair: '#c0c0c0', style: 'short', shirt: '#5a6ad0', trim: '#ffd23f', shorts: '#2a2a3a' },
    coco: { skin: '#8d5a3b', hair: '#1b1b2a', style: 'afro', shirt: '#ff8a3d', trim: '#ffffff', shorts: '#1f8a4c' },
    nara: { skin: '#c98a5d', hair: '#2b1a12', style: 'long', shirt: '#a0522d', trim: '#ffd23f', shorts: '#3a2a1a', skirt: true },
    monge: { skin: '#e8c09a', hair: '#3a6a5a', style: 'short', shirt: '#3a6a5a', trim: '#ffd23f', shorts: '#2a3a3a' },
    ume: { skin: '#f2c7a0', hair: '#1b1b2a', style: 'bob', shirt: '#6a9a5a', trim: '#ffffff', shorts: '#2a3a2a', skirt: true },
    // 2P exhibition outfit for player 2
    p2: { skin: '#f2c7a0', hair: '#ff5d4f', style: 'spiky', shirt: '#36c46e', trim: '#ffffff', shorts: '#1f5a3a', band: '#ffffff', racket: '#36c46e' },
    p2b: { skin: '#8d5a3b', hair: '#1b1b2a', style: 'buns', shirt: '#36c46e', trim: '#ffd23f', shorts: '#1f5a3a', skirt: true, racket: '#36c46e' }
  };
  Object.keys(LOOK).forEach(k => { LOOK[k].id = k; });
  // high-res portraits from the v4 art pack (assets/hr), matched to the cast by hair and style
  // item art from the interface sheet (assets/hr/i_*) for powers and gifts
  const ICON = { carga: 'i_bottleB', largada: 'i_bottleR', mergulho: 'i_potionO', mola: 'i_ticket', ima: 'i_key', virada: 'i_gem', sorte: 'i_bag', suco: 'i_potionP', bolo: 'i_gift', flores: 'i_leaf' };
  const PORTRAIT = {}; // every character now uses the face from their sprite (assets/chars/<id>_f.png)
  const NAME = { tuca: 'Tuca', lia: 'Lia', marta: 'Treinadora Marta', bento: 'Bento', pipo: 'Pipo', nino: 'Nino', duda: 'Duda', zara: 'Zara', kenji: 'Kenji', rafa: 'Rafa', iara: 'Iara', davi: 'Davi', bia: 'Bia Faísca', teo: 'Téo', otavio: 'Otávio Trovão', vera: 'Vera', guarda: 'Guarda Rui', lurdes: 'Dona Lurdes', caio: 'Caio', nina: 'Nina', lojista: 'Dona Cida', ze: 'Seu Zé', tome: 'Velho Tomé', capita: 'Capitã Maré', sign: 'Placa',
    gael: 'Gael', tita: 'Tita', jade: 'Jade', fogareu: 'Mestre Fogaréu', cinza: 'Cinza', lis: 'Lis', bruma: 'Bruma', oto: 'Oto', neblina: 'Sábia Neblina',
    ravi: 'Duque Ravi', sora: 'Lady Sora', kai: 'Kai', ivo: 'Barão Ivo', elis: 'Rainha Elis', noa: 'Noa', leandro: 'Rei Leandro', sombra: 'Sombra',
    bel: 'Locutora Bel', rosa: 'Dona Rosa', toni: 'Seu Toninho', pepe: 'Pepe', flor: 'Dona Flor', lu: 'Madame Lu', vigia: 'Vigia Duda Brasa', sentinela: 'Sentinela Real', ze2: 'Seu Zé', bel2: 'Locutora Bel', vigia2: 'Vigia Névoa', hotel: 'Recepcionista', p2: 'J2', p2b: 'J2',
    breno: 'Prof. Breno', dina: 'Vovó Dina', gil: 'Gil do Café', beto: 'Beto', mila: 'Mila', vito: 'Seu Vito', coco: 'Coco', nara: 'Nara', monge: 'Monge Sereno', ume: 'Ume', bau: 'Baú', cama: 'Cama' };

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
  Object.assign(RIVALS, {
    gael: { id: 'gael', partner: 'tita', surface: 'brasa', venue: 'volcano', games: 2, xp: 300, coins: 150, ai: { spd: 1.1, err: 0.06, pow: 1.1 }, req: () => st.arch, reqText: 'Chegou agora? Descansa um pouco e depois a gente joga.',
      hi: ['Bem-vinda à Ilha Brasa! Aqui a quadra é de pedra vulcânica: a bola quica alto e voa.', 'Eu e a Tita somos a dupla mais quente do porto. Encara?'],
      won: ['Você joga quente mesmo! A Tita vai querer ser sua dupla.', 'O Mestre Fogaréu, perto do vulcão, só joga com quem venceu eu e a Jade.'], lost: ['Queimou a largada, hein? Volta depois!'] },
    jade: { id: 'jade', partner: 'tita', surface: 'brasa', venue: 'volcano', games: 2, xp: 320, coins: 160, singles: true, ai: { spd: 1.13, err: 0.055, pow: 1.12 }, req: () => st.arch, reqText: '...',
      hi: ['Jade. Eu só jogo simples: sem dupla para culpar.', 'Na Brasa, quem hesita perde. Vamos?'], won: ['Hm. Você é boa. O Mestre vai gostar de você.'], lost: ['Hesitou. Eu avisei.'] },
    fogareu: { id: 'fogareu', partner: 'cinza', surface: 'brasa', venue: 'volcano', games: 3, xp: 450, coins: 250, ai: { spd: 1.16, err: 0.045, pow: 1.17 }, req: () => st.beat.gael && st.beat.jade, reqText: 'Primeiro vença o Gael e a Jade. Depois venha falar com este velho.',
      hi: ['Então você é a campeã da Copa Ciano. Eu treinei o Otávio, sabia?', 'Aqui ao pé do vulcão eu guardo a Insígnia Brasa. Eu e o Cinza vamos ver do que você é feita.'],
      won: ['Ha! Fazia anos que ninguém me vencia. A Insígnia Brasa é sua.', 'Leve também meu golpe, o Vulcão. E a ponte para a Ilha Névoa está aberta, ao norte.'], lost: ['O fogo ainda está baixo em você. Treine e volte.'] },
    lis: { id: 'lis', partner: 'bruma', surface: 'musgo', venue: 'forest', games: 2, xp: 380, coins: 180, ai: { spd: 1.17, err: 0.045, pow: 1.15 }, req: () => st.beat.fogareu, reqText: 'A ponte só abre para quem tem a Insígnia Brasa.',
      hi: ['Shhh... na Névoa a gente joga em silêncio. O musgo segura a bola e ela quica baixinho.', 'Eu e a Bruma topamos uma partida. Mas fale baixo, tá?'], won: ['Que lindo jogo. A Bruma vai querer jogar com você.'], lost: ['A névoa confunde, não é? Volte quando enxergar melhor.'] },
    oto: { id: 'oto', partner: 'bruma', surface: 'musgo', venue: 'forest', games: 2, xp: 400, coins: 190, singles: true, ai: { spd: 1.19, err: 0.04, pow: 1.16 }, req: () => st.beat.fogareu, reqText: 'Ainda não. Traga a Insígnia Brasa.',
      hi: ['Eu sou o Oto. Corro atrás de toda bola, até das impossíveis.', 'Simples, só eu e você. Pronta?'], won: ['Ufa! Essa você buscou longe. A Sábia Neblina te espera no Templo.'], lost: ['Tô fresquinho ainda! Volta quando quiser.'] },
    neblina: { id: 'neblina', partner: 'bruma', surface: 'musgo', venue: 'forest', games: 3, xp: 550, coins: 300, singles: true, ai: { spd: 1.21, err: 0.035, pow: 1.18 }, req: () => st.beat.lis && st.beat.oto, reqText: 'Vença a Lis e o Oto. Depois, a névoa vai se abrir para você.',
      hi: ['Bem-vinda ao Templo da Névoa, Tuca. Eu vi você chegar de longe.', 'Quem vence a névoa enxerga a bola antes dela existir. Uma partida de simples. Venha.'],
      won: ['Você enxergou. A Insígnia Névoa é sua, e o meu golpe também: Bruma.', 'A ponte para a Ilha Coroa está aberta, a leste. Lá acontece a Liga Real.'], lost: ['Feche os olhos e escute a bola. Depois volte.'] },
    ravi: { id: 'ravi', partner: 'kai', surface: 'real', venue: 'royal', games: 2, xp: 300, coins: 150, singles: true, liga: true, ai: { spd: 1.22, err: 0.035, pow: 1.2 }, hi: ['Duque Ravi, primeiro do Quarteto Real. Nada pessoal, campeã.'], won: ['Elegante. Siga em frente.'], lost: ['A Liga não perdoa.'] },
    sora: { id: 'sora', partner: 'kai', surface: 'real', venue: 'royal', games: 2, xp: 300, coins: 150, liga: true, ai: { spd: 1.23, err: 0.03, pow: 1.2 }, hi: ['Lady Sora e Kai! Duplas, querida. Traga sua parceira.'], won: ['Que química! Kai, você viu isso?'], lost: ['Ah, que pena. A gente se vê na próxima Liga.'] },
    ivo: { id: 'ivo', partner: 'kai', surface: 'real', venue: 'royal', games: 2, xp: 300, coins: 150, singles: true, liga: true, ai: { spd: 1.25, err: 0.03, pow: 1.22 }, hi: ['Barão Ivo. Meu saque já derrubou campeões. Prepare-se.'], won: ['Impossível... meu saque...'], lost: ['Como eu disse.'] },
    elis: { id: 'elis', partner: 'noa', surface: 'real', venue: 'royal', games: 2, xp: 300, coins: 150, liga: true, ai: { spd: 1.26, err: 0.028, pow: 1.24 }, hi: ['Rainha Elis. Eu e o Noa somos a última muralha antes do Rei.'], won: ['A muralha caiu. O Rei está esperando.'], lost: ['A muralha segue de pé.'] },
    leandro: { id: 'leandro', partner: 'noa', surface: 'real', venue: 'royal', games: 3, xp: 400, coins: 200, singles: true, liga: true, ai: { spd: 1.28, err: 0.025, pow: 1.26 }, hi: ['Então você é a Tuca. Eu sou o Rei Leandro, campeão da Liga Solar há sete anos.', 'Sete anos sem perder um set. Mostre por que veio até aqui.'], won: ['...Então é assim que é perder. Obrigado, Tuca. A coroa é sua.'], lost: ['Ainda não, menina. Mas você chega lá.'] },
    sombra: { id: 'sombra', partner: 'bruma', surface: 'musgo', venue: 'forest', games: 3, xp: 700, coins: 500, singles: true, ai: { spd: 1.32, err: 0.02, pow: 1.3 }, req: () => st.ligaWon, reqText: '...',
      hi: ['...', 'Você venceu o Rei. Mas ainda não me venceu.', 'Uma partida, sob a névoa da meia-noite.'], won: ['...Enfim. A sombra é sua. Leve o Eclipse.'], lost: ['A névoa é minha casa.'] }
  });
  const ACT2 = ['gael', 'jade', 'fogareu', 'lis', 'oto', 'neblina'];
  const LIGA = ['ravi', 'sora', 'ivo', 'elis', 'leandro'];
  const ORDER = ['pipo', 'duda', 'kenji', 'iara', 'bia'];
  // special shots: Tuca learns one from some rivals; every rival has its own
  const SPECS = {
    fogo: { n: 'Raio Solar', k: 'spF', d: 'bola de fogo rapidíssima' },
    curva: { n: 'Curva Cometa', k: 'spC', d: 'faz uma curva no ar', by: 'duda' },
    gelo: { n: 'Gota de Gelo', k: 'spG', d: 'quica baixinho e morre', by: 'kenji' },
    trovao: { n: 'Trovão', k: 'spT', d: 'pancada que quica altíssimo', by: 'bia' },
    mare: { n: 'Maré Alta', k: 'spT', d: 'pancada que quica altíssimo e longe', by: 'capita' },
    vulcao: { n: 'Vulcão', k: 'spF', d: 'bola de fogo que explode no quique', by: 'fogareu' },
    bruma: { n: 'Bruma', k: 'spC', d: 'curva que some na névoa', by: 'neblina' },
    real: { n: 'Golpe Real', k: 'spT', d: 'pancada dourada, quique altíssimo', by: 'leandro' },
    eclipse: { n: 'Eclipse', k: 'spG', d: 'bola escura que morre no chão', by: 'sombra' },
    // team moves: unlocked at bond level 5 with that partner
    b_lia: { n: 'Sintonia', k: 'spC', d: 'golpe em dupla com a Lia: curva longa e certeira', bond: 'lia' },
    b_nino: { n: 'Foguete Duplo', k: 'spF', d: 'golpe em dupla com o Nino: bola de fogo pesada', bond: 'nino' },
    b_zara: { n: 'Vendaval', k: 'spC', d: 'golpe em dupla com a Zara: curva rápida como o vento', bond: 'zara' },
    b_rafa: { n: 'Muro Duplo', k: 'spG', d: 'golpe em dupla com o Rafa: bola que morre no chão', bond: 'rafa' },
    b_davi: { n: 'Pôr do Sol', k: 'spT', d: 'golpe em dupla com o Davi: pancada que quica alto', bond: 'davi' },
    b_teo: { n: 'Faísca Dupla', k: 'spF', d: 'golpe em dupla com o Téo: bola elétrica rapidíssima', bond: 'teo' },
    b_tita: { n: 'Brasa Viva', k: 'spF', d: 'golpe em dupla com a Tita: fogo que acelera no quique', bond: 'tita' },
    b_cinza: { n: 'Cinza Ardente', k: 'spT', d: 'golpe em dupla com o Cinza: pancada de veterano', bond: 'cinza' },
    b_bruma: { n: 'Véu de Névoa', k: 'spG', d: 'golpe em dupla com a Bruma: some e morre baixinho', bond: 'bruma' },
    b_kai: { n: 'Reflexo Real', k: 'spC', d: 'golpe em dupla com o Kai: curva de elite', bond: 'kai' },
    b_noa: { n: 'Coroa Dupla', k: 'spT', d: 'golpe em dupla com o Noa: pancada dourada', bond: 'noa' }
  };
  const RSPEC = { marta: ['Saque Mestre', 'spT'], pipo: ['Bola Foguete', 'spF'], duda: ['Folha Seca', 'spC'], kenji: ['Gota de Gelo', 'spG'], iara: ['Onda Coral', 'spC'], bia: ['Faísca', 'spF'], otavio: ['Trovão Ciano', 'spT'], capita: ['Maré Alta', 'spT'], p2: ['Curva Rubi', 'spC'],
    gael: ['Labareda', 'spF'], jade: ['Chicote Jade', 'spC'], fogareu: ['Vulcão', 'spF'], lis: ['Garoa', 'spG'], oto: ['Bumerangue', 'spC'], neblina: ['Bruma', 'spC'],
    ravi: ['Florete', 'spC'], sora: ['Pétala', 'spG'], ivo: ['Canhão', 'spF'], elis: ['Muralha', 'spT'], leandro: ['Golpe Real', 'spT'], sombra: ['Eclipse', 'spG'], rk: ['Golpe de Ouro', 'spF'] };
  const rspec = id => ({ n: (RSPEC[id] || RSPEC.rk)[0], k: (RSPEC[id] || RSPEC.rk)[1] });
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
    teo: { spd: 1.08, err: 0.04, pow: 1.08, by: 'bia', d: 'O mais completo da vila' },
    tita: { spd: 1.1, err: 0.04, pow: 1.06, by: 'gael', d: 'Rápida e corajosa na rede' },
    cinza: { spd: 1.04, err: 0.03, pow: 1.14, by: 'fogareu', d: 'Golpes pesados de veterano' },
    bruma: { spd: 1.13, err: 0.03, pow: 1.06, by: 'lis', d: 'Silenciosa e muito rápida' },
    kai: { spd: 1.16, err: 0.03, pow: 1.1, by: 'sora', d: 'Reflexo de elite' },
    noa: { spd: 1.14, err: 0.022, pow: 1.16, by: 'elis', d: 'O parceiro perfeito' }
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
    munhe: { n: 'Munhequeira', slot: 'acc', price: 50, b: { s: 1 }, d: '+1 Saque' },
    rbrasa: { n: 'Raquete Brasa', slot: 'racket', price: 320, b: { f: 2, c: 1 }, d: '+2 Força, +1 Controle' },
    vento: { n: 'Tênis Vento', slot: 'shoes', price: 300, b: { v: 2 }, d: '+2 Velocidade' },
    ouro: { n: 'Munhequeira de Ouro', slot: 'acc', price: 300, b: { s: 2 }, d: '+2 Saque' },
    faixa: { n: 'Faixa Brasa', slot: 'acc', price: 260, b: { f: 1, v: 1 }, d: '+1 Força, +1 Velocidade' },
    rreal: { n: 'Raquete Real', slot: 'racket', price: 1100, b: { f: 3, c: 2 }, d: '+3 Força, +2 Controle' },
    cometa: { n: 'Tênis Cometa', slot: 'shoes', price: 1000, b: { v: 3, c: 1 }, d: '+3 Velocidade, +1 Controle' },
    freal: { n: 'Faixa Real', slot: 'acc', price: 900, b: { c: 2, s: 2 }, d: '+2 Controle, +2 Saque' },
    tita2: { n: 'Raquete Titã', slot: 'racket', price: 1400, b: { f: 4, c: -1, s: 1 }, d: '+4 Força, −1 Controle, +1 Saque' },
    tnevoa: { n: 'Tênis Névoa', slot: 'shoes', price: 0, b: { v: 1, c: 2 }, d: '+1 Velocidade, +2 Controle', gift: true },
    autog: { n: 'Raquete Autografada', slot: 'racket', price: 0, b: { f: 2, s: 1 }, d: '+2 Força, +1 Saque', gift: true },
    cselo: { n: 'Coroa de Selos', slot: 'acc', price: 0, b: { f: 1, v: 1, c: 1, s: 1 }, d: '+1 em tudo', gift: true },
    eclipse: { n: 'Raquete Eclipse', slot: 'racket', price: 0, b: { f: 3, c: 3, s: 1 }, d: '+3 Força, +3 Controle, +1 Saque', gift: true },
    rouro: { n: 'Raquete de Ouro', slot: 'racket', price: 0, b: { f: 3, c: 2, s: 2 }, d: '+3 Força, +2 Controle, +2 Saque', gift: true },
    solar: { n: 'Tênis Solares', slot: 'shoes', price: 0, b: { v: 3, c: 2 }, d: '+3 Velocidade, +2 Controle', gift: true },
    pao: { n: 'Avental da Rosa', slot: 'acc', price: 0, b: { v: 1, s: 1 }, d: '+1 Velocidade, +1 Saque', gift: true },
    listra: { n: 'Faixa Listrada', slot: 'acc', price: 0, b: { v: 1 }, d: '+1 Velocidade', gift: true },
    botas: { n: 'Botas do Refúgio', slot: 'shoes', price: 0, b: { v: 1, s: 1 }, d: '+1 Velocidade, +1 Saque', gift: true },
    lenco: { n: 'Lenço da Vovó', slot: 'acc', price: 0, b: { c: 1, v: 1, s: 1 }, d: '+1 Controle, +1 Velocidade, +1 Saque', gift: true },
    zen: { n: 'Colar Zen', slot: 'acc', price: 0, b: { c: 2, s: 1 }, d: '+2 Controle, +1 Saque', gift: true },
    rcoroa: { n: 'Raquete da Coroa', slot: 'racket', price: 0, b: { f: 2, c: 2 }, d: '+2 Força, +2 Controle', gift: true }
  };
  // powers: bought with coins at the shops, equipped from the menu (2 slots, +1 at bond level 3, +1 at bond level 5)
  const POWERS = {
    carga: { n: 'Carga Rápida', price: 250, d: 'a barra de especial enche 30% mais rápido' },
    largada: { n: 'Largada Especial', price: 300, d: 'começa cada partida com meia barra de especial' },
    mergulho: { n: 'Mergulho Longo', price: 250, d: 'o mergulho vai mais longe' },
    mola: { n: 'Pernas de Mola', price: 300, d: 'a Tuca corre 8% mais rápido' },
    ima: { n: 'Ímã de Bola', price: 350, d: 'alcance 20% maior; a devolução assistida busca mais longe' },
    virada: { n: 'Virada', price: 400, d: 'perdendo em games, a barra de especial enche em dobro' },
    sorte: { n: 'Sorte Grande', price: 450, d: '+50% de moedas nas partidas' }
  };
  // gifts raise the bond with a partner (bought at the shops, given from the Vínculos tab)
  const GIFTS = {
    suco: { n: 'Suco de Laranja', price: 30, b: 3 },
    bolo: { n: 'Bolo de Fubá', price: 70, b: 8 },
    flores: { n: 'Buquê de Flores', price: 120, b: 14 }
  };
  const BOND = [0, 12, 30, 55, 90]; // bond points needed for levels 1 to 5
  const BOND_N = ['Conhecidos', 'Colegas de treino', 'Amigos', 'Dupla afinada', 'Alma gêmea'];
  const BOND_D = ['', '+2,5% de velocidade e força em quadra', 'erra 20% menos · +1 encaixe de poder (vale para qualquer dupla)', '+7,5% de velocidade e força · erra 30% menos', 'golpe especial em dupla · +1 encaixe de poder'];
  const BOND_LINE = ['', 'Tô curtindo jogar com você, Tuca!', 'A gente já se entende só no olhar, né?', 'Eu sei pra onde você vai antes de você ir. Que dupla!', 'Inventei um golpe só nosso. Bora usar na próxima?'];
  const SHOP2 = ['rbrasa', 'vento', 'ouro', 'faixa'], SHOP3 = ['rreal', 'cometa', 'freal', 'tita2'];
  // golden seals hidden on both maps (Madame Lu collects them)
  const SELOS = [[5.5, 52.5], [14.5, 15.5], [57.5, 14.5], [44.5, 51.5], [2.5, 3.5], [55.5, 4.5], [27.5, 53.5], [15.5, 40.5],
    [73.5, 32.5], [97.5, 51.5], [92.5, 41.5], [79.5, 52.5], [73.5, 3.5], [97.5, 24.5], [97.5, 3.5], [76.5, 24.5], [105.5, 4.5], [125.5, 47.5], [105.5, 46.5], [125.5, 4.5]]
    .map(([x, y], i) => ({ id: 's' + i, x, y, kind: 'selo' }));
  const SLOT = { racket: 'Raquete', shoes: 'Tênis', acc: 'Acessório' };
  const SHOP = ['leve', 'pesada', 'turbo', 'munhe', 'trovao'];
  // Dona Lurdes's lost balls
  const BALLS = [
    { id: 'b1', x: 4.5, y: 29.5 }, { id: 'b2', x: 12.5, y: 52.5 }, { id: 'b3', x: 56.5, y: 15.5 },
    { id: 'b4', x: 47.5, y: 50.5 }, { id: 'b5', x: 23.5, y: 52.5 }, { id: 'b6', x: 44.5, y: 35.5 }
  ];

  // ---------- world ranking ----------
  const TIERS = [
    { n: 'Challenger', p: 120, rounds: 3, need: 100, coins: 50, xp: 50 },
    { n: 'Série 250', p: 250, rounds: 3, need: 90, coins: 90, xp: 75 },
    { n: 'Série 500', p: 500, rounds: 4, need: 60, coins: 150, xp: 105 },
    { n: 'Masters', p: 1000, rounds: 4, need: 35, coins: 250, xp: 150 },
    { n: 'Grand Slam', p: 2000, rounds: 5, need: 15, coins: 400, xp: 210 }
  ];
  const TOURS = [
    { id: 'cvila', n: 'Challenger da Vila', t: 0, surface: 'hard', venue: 'park' },
    { id: 'cpraia', n: 'Challenger da Praia', t: 0, surface: 'sand', venue: 'beach' },
    { id: 'l250', n: 'Série 250 do Lago', t: 1, surface: 'clay', venue: 'meadow' },
    { id: 'b250', n: 'Série 250 da Brasa', t: 1, surface: 'brasa', venue: 'volcano', arch: true },
    { id: 'v500', n: 'Série 500 Ventania · Duplas', t: 2, surface: 'peak', venue: 'mountain', dbl: true },
    { id: 'n500', n: 'Série 500 da Névoa', t: 2, surface: 'musgo', venue: 'forest', arch: true },
    { id: 'mciano', n: 'Masters Ciano', t: 3, surface: 'hard', venue: 'arena' },
    { id: 'mcoroa', n: 'Masters Coroa · Duplas', t: 3, surface: 'real', venue: 'royal', dbl: true, arch: true },
    { id: 'gareia', n: 'Aberto da Areia', t: 4, surface: 'sand', venue: 'beach', slam: true },
    { id: 'ggrama', n: 'Clássico da Grama', t: 4, surface: 'grass', venue: 'park', slam: true },
    { id: 'gsaibro', n: 'Aberto do Saibro', t: 4, surface: 'clay', venue: 'meadow', slam: true },
    { id: 'gciano', n: 'Aberto Ciano', t: 4, surface: 'hard', venue: 'arena', slam: true }
  ];
  const SLAMS = TOURS.filter(t => t.slam).map(t => t.id);
  const aiPts = i => Math.round(12000 * Math.pow(0.953, i - 1));
  const FIRST = ['Alan', 'Bruna', 'Cauã', 'Dani', 'Enzo', 'Fabi', 'Gui', 'Helô', 'Ícaro', 'Júlia', 'Léo', 'Malu', 'Nico', 'Olívia', 'Pedro', 'Quézia', 'Rui', 'Sofia', 'Tomás', 'Uli', 'Vivi', 'Wil', 'Yara', 'Zeca', 'Lara', 'Mateus', 'Nara', 'Otto', 'Paula', 'Raul', 'Sami', 'Tati', 'Vini', 'Bela', 'Caco', 'Dora', 'Edu', 'Fê', 'Gabi', 'Hugo', 'Iris', 'João', 'Kika', 'Luan', 'Maya', 'Nina R.', 'Oli', 'Pri'];
  const LAST = ['Lima', 'Rocha', 'Prado', 'Vento', 'Marés', 'Sol', 'Brito', 'Campos', 'Torres', 'Nunes', 'Reis', 'Pires', 'Dias', 'Lobo', 'Neves', 'Serra', 'Costa', 'Melo', 'Luz', 'Brisa'];
  const SKINS = ['#f7d6b5', '#f2c7a0', '#e8c09a', '#e8b48a', '#c98a5d', '#b9784f', '#8d5a3b'], HAIRS = ['#1b1b2a', '#2b1a12', '#5a3a22', '#7a4a2a', '#ffcf3a', '#ff8a1e', '#e8e8e8', '#ff4fa0', '#36c46e', '#3a6ad8', '#b23a8a'];
  const CLOTH = ['#3aa0ff', '#ff5d4f', '#36c46e', '#ffd23f', '#8a5cf0', '#ff8a3d', '#2a2a3e', '#ffffff', '#2e9e7b', '#e84a5f', '#2f6fb5', '#b8860b'];
  const STYLES = ['spiky', 'pony', 'short', 'long', 'bob', 'buns', 'afro', 'cap'];
  const proCache = {};
  const PRO_NAMES = (() => { const r = R.seed(99), all = []; FIRST.forEach(f => LAST.forEach(l => all.push(f + ' ' + l))); for (let i = all.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [all[i], all[j]] = [all[j], all[i]]; } const used = new Set(), out = []; for (const n of all) { const f = n.split(' ')[0]; if (out.length < 30 && used.has(f)) continue; used.add(f); out.push(n); if (out.length === 99) break; } return out; })();
  // the computer players of the ranking: the same name and look for each position, always
  function pro(rk) {
    if (proCache[rk]) return proCache[rk];
    const r = R.seed((rk * 2654435761) % 1000003 + 17), q = a => a[Math.floor(r() * a.length)]; r(); r();
    const style = q(STYLES), shirt = q(CLOTH), trim = q(CLOTH.filter(c => c !== shirt));
    const look = { id: 'rk' + rk, skin: q(SKINS), hair: q(HAIRS), style, cap: shirt, shirt, trim, shorts: q(['#2a2a3e', '#ffffff', '#1b3a7a', '#3a3a5a', trim]), skirt: ['pony', 'long', 'buns', 'bob'].includes(style) && r() < 0.6, racket: trim, band: r() < 0.4 ? trim : undefined };
    const name = PRO_NAMES[rk - 1];
    const k = (rk - 1) / 98, ai = { spd: 1.3 - 0.4 * k, err: 0.022 + 0.13 * k, pow: 1.27 - 0.33 * k };
    return (proCache[rk] = { rk, look, name, ai });
  }

  // ---------- state ----------
  const SAVE = 'rally-rpg-2';
  const fresh = () => ({ lv: 1, xp: 0, pts: 0, f: 3, v: 3, c: 3, s: 3, beat: {}, x: 22, y: 22.2, dir: 'down', champ: false, intro: false, wins: 0, matches: 0, auto: false,
    coins: 20, inv: [], eq: { racket: null, shoes: null, acc: null }, partner: 'lia', balls: [], quest: 0, train: 0, seen: {},
    spec: 'fogo', single: {}, cup: 0, cupWon: false, hour: 8, day: 1, wx: null, diff: 1, loss: {}, qNina: 0, cafe: [], cafeT: 0, qZe: 0, ze: {}, capita: false,
    arch: false, ins: {}, liga: 0, ligaWon: false, rk: [], tour: null, titles: {}, best: 100, selos: [], lu: 0, ach: {}, qRosa: 0, pao: [], paoT: 0, qFlor: 0, flor: {}, qPepe: 0, autog: [], baus: [], dina: 0, gym: 0, gymDay: 0, quizDay: 0, cocoDay: 0, chaDay: 0, talkN: {}, pw: [], pwEq: [], bond: {}, gifts: {} });
  let st = fresh();
  const hasSave = () => { try { return !!localStorage.getItem(SAVE); } catch (e) { return false; } };
  const load = () => { try { const d = JSON.parse(localStorage.getItem(SAVE)); if (d && typeof d.lv === 'number') return { ...fresh(), ...d, eq: { ...fresh().eq, ...d.eq } }; } catch (e) {} return null; };
  let campaign = false; // only a started/continued story may write the save (2P from the title never does)
  const save = () => {
    if (!campaign) return;
    if (scene === 'world' && mode === 'play') { const p = R.World.player; st.x = +p.x.toFixed(2); st.y = +p.y.toFixed(2); st.dir = p.dir; }
    try { localStorage.setItem(SAVE, JSON.stringify(st)); } catch (e) {}
  };
  const need = lv => 40 + 30 * lv + (lv > 15 ? (lv - 15) * 25 : 0);
  const CAP = 14; // base attribute cap (equipment adds on top)
  const myPts = () => st.rk.reduce((a, e) => a + e.p, 0);
  const myRank = () => { const p = myPts(); let n = 1; for (let i = 1; i <= 99; i++) if (aiPts(i) >= p) n++; return n; };
  const rankOn = () => st.champ;
  const beatCount = () => ORDER.filter(k => st.beat[k]).length;
  const STATS = [['f', 'Força', 'golpes mais rápidos'], ['v', 'Velocidade', 'corre mais na quadra'], ['c', 'Controle', 'mira precisa e alcance maior'], ['s', 'Saque', 'saque forte e certeiro']];
  const rainNow = () => !!(st.wx && st.hour >= st.wx[0] && st.hour < st.wx[1]);
  const isNight = () => st.hour >= 20 || st.hour < 5.5;
  const bondPts = k => (st.bond && st.bond[k]) || 0;
  const bondLv = k => BOND.filter(x => bondPts(k) >= x).length;
  const bondMax = () => Math.max(...Object.keys(PARTNERS).map(bondLv));
  const pwSlots = () => 2 + (bondMax() >= 3 ? 1 : 0) + (bondMax() >= 5 ? 1 : 0);
  // returns the level reached when it goes up, else 0
  function addBond(k, n) { const l0 = bondLv(k); st.bond[k] = Math.min(BOND[4], bondPts(k) + n); const l1 = bondLv(k); return l1 > l0 ? l1 : 0; }
  const specsOwned = () => Object.keys(SPECS).filter(k => SPECS[k].bond ? bondLv(SPECS[k].bond) >= 5 : !SPECS[k].by || st.beat[SPECS[k].by] || (k === 'mare' && st.capita));
  const bonus = k => Object.values(st.eq).reduce((a, id) => a + ((id && ITEMS[id].b[k]) || 0), 0);
  const eff = () => { const o = {}; STATS.forEach(([k]) => { o[k] = R.clamp(st[k] + bonus(k), 1, 18); }); return o; };

  // ---------- input (player 1 and, in 2P, player 2) ----------
  const held = { u: 0, d: 0, l: 0, r: 0 }, held2 = { u: 0, d: 0, l: 0, r: 0 };
  let shift = 0, bHeld = 0;
  const vecOf = h => () => { if (h.an) return { x: h.ax, y: h.ay }; const x = h.r - h.l, y = h.d - h.u, m = Math.hypot(x, y) || 1; return { x: x / m, y: y / m }; };
  R.input = { held, get run() { return !!(shift || bHeld); }, vec: vecOf(held) };
  R.input2 = { held: held2, run: false, vec: vecOf(held2) };
  const KEYS = { ArrowUp: 'u', KeyW: 'u', ArrowDown: 'd', KeyS: 'd', ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r' };
  const ACT = { KeyJ: 'a', Space: 'a', KeyZ: 'a', Enter: 'a', KeyK: 'b', KeyX: 'b', KeyL: 'lob', KeyC: 'lob', KeyV: 'dive', Semicolon: 'dive', Escape: 'menu', KeyM: 'menu', Tab: 'menu' };
  // in 2P: P1 = WASD + F/G/H, P2 = arrows + K/L/O (or numpad 1/2/3)
  const K2P1 = { KeyW: 'u', KeyS: 'd', KeyA: 'l', KeyD: 'r', KeyF: 'a', KeyG: 'b', KeyH: 'lob', KeyR: 'dive', Space: 'a' };
  const K2P2 = { ArrowUp: 'u', ArrowDown: 'd', ArrowLeft: 'l', ArrowRight: 'r', KeyK: 'a', KeyL: 'b', KeyO: 'lob', KeyP: 'dive', Numpad1: 'a', Numpad2: 'b', Numpad3: 'lob', Numpad4: 'dive', Enter: 'a' };
  const twoP = () => scene === 'match' && matchCfg && (matchCfg.p2 || matchCfg.coop);
  addEventListener('keydown', e => {
    if (twoP()) {
      const k1 = K2P1[e.code], k2 = K2P2[e.code];
      if (k1 || k2 || e.code === 'Escape') e.preventDefault();
      if (e.repeat) return;
      if (k1) { if ('udlr'.includes(k1) && k1.length === 1) held[k1] = 1; press(k1, 1); }
      if (k2) { if ('udlr'.includes(k2) && k2.length === 1) held2[k2] = 1; press(k2, 2); }
      return;
    }
    if (e.code === 'KeyQ' && scene === 'match' && !e.repeat) { const i = CAM_ORDER.indexOf(R.Match.cam); setCam(CAM_ORDER[(i + 1) % CAM_ORDER.length]); return; }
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
  addEventListener('blur', () => { for (const k in held) held[k] = 0; for (const k in held2) held2[k] = 0; shift = bHeld = 0; });
  // touch analog stick: the knob follows the thumb, speed grows with the distance from the centre.
  // Player 2 gets a second pad, turned upside down at the top (2 players on one phone): screen-space input works for both.
  function mkPad(root, H, who) {
    const dp = root.querySelector('.dpad'), knob = dp.querySelector('.knob');
    let dpId = null;
    function dpSet(x, y) {
      const r = dp.getBoundingClientRect(), R0 = r.width / 2, max = R0 * 0.62;
      let dx = x - r.left - R0, dy = y - r.top - R0;
      const d = Math.hypot(dx, dy); if (d > max) { dx *= max / d; dy *= max / d; }
      const flip = who === 2 && getComputedStyle(root).transform !== 'none'; // upside down only in portrait
      knob.style.transform = flip ? `translate(${-dx}px,${-dy}px)` : `translate(${dx}px,${dy}px)`;
      const nx = dx / max, ny = dy / max, m = Math.hypot(nx, ny), dead = 0.16;
      const g = m < dead ? 0 : Math.min(1, (m - dead) / (1 - dead) * 1.15) / m;
      H.an = 1; H.ax = nx * g; H.ay = ny * g;
      const nv = { u: 0, d: 0, l: 0, r: 0 };
      if (m > 0.45) {
        const o = Math.round(Math.atan2(dy, dx) / (Math.PI / 4));
        if ([-1, 0, 1].includes(o)) nv.r = 1; if ([3, 4, -4, -3].includes(o)) nv.l = 1;
        if ([1, 2, 3].includes(o)) nv.d = 1; if ([-1, -2, -3].includes(o)) nv.u = 1;
      }
      for (const k of 'udlr') { if (nv[k] && !H[k]) press(k, who); H[k] = nv[k]; }
    }
    dp.addEventListener('pointerdown', e => { e.preventDefault(); dpId = e.pointerId; dp.classList.add('on'); try { dp.setPointerCapture(e.pointerId); } catch (er) {} dpSet(e.clientX, e.clientY); });
    dp.addEventListener('pointermove', e => { if (e.pointerId === dpId) dpSet(e.clientX, e.clientY); });
    const dpEnd = e => { if (e.pointerId !== dpId) return; dpId = null; dp.classList.remove('on'); knob.style.transform = ''; H.an = H.ax = H.ay = 0; for (const k of 'udlr') H[k] = 0; };
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(t => dp.addEventListener(t, dpEnd));
    dp.addEventListener('contextmenu', e => e.preventDefault());
    root.querySelectorAll('.btns button').forEach(bt => {
      const k = bt.dataset.k;
      const dn = e => { e.preventDefault(); try { bt.setPointerCapture(e.pointerId); } catch (er) {} bt.classList.add('dn'); if (k === 'b' && who === 1) bHeld = 1; R.buzz(6); press(k, who); };
      const up = () => { if (!bt.classList.contains('dn')) return; bt.classList.remove('dn'); if (k === 'b' && who === 1) bHeld = 0; release(k, who); };
      bt.addEventListener('pointerdown', dn);
      ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(t => bt.addEventListener(t, up));
      bt.addEventListener('contextmenu', e => e.preventDefault());
    });
  }
  // touch screens get the on-screen pads even when the browser doesn't report a coarse pointer
  document.body.dataset.touch = matchMedia('(pointer:coarse)').matches ? '1' : '';
  addEventListener('touchstart', () => { document.body.dataset.touch = '1'; }, { passive: true, capture: true }); // touch laptops: only once a finger is used
  mkPad($('.pad'), held, 1);
  mkPad($('.pad2'), held2, 2);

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
    $('#trophies').innerHTML = ORDER.map(k => `<span class="tr${st.beat[k] ? ' on' : ''}" title="${NAME[k]}"></span>`).join('') + `<span class="tr crown${st.champ ? ' on' : ''}" title="Copa Ciano"></span>` +
      (st.arch ? ['fogareu', 'neblina'].map(k => `<span class="tr ins${st.ins[k] ? ' on' : ''}" title="Insígnia ${k === 'fogareu' ? 'Brasa' : 'Névoa'}"></span>`).join('') + `<span class="tr crown gold${st.ligaWon ? ' on' : ''}" title="Liga Solar"></span>` : '');
    $('#ptsBadge').hidden = !st.pts;
    $('#ptsBadge').textContent = `+${st.pts} pontos · Esc`;
  }
  let bannerT = 0;
  function banner(text) { const b = $('#banner'); b.textContent = text; b.classList.add('on'); clearTimeout(bannerT); bannerT = setTimeout(() => b.classList.remove('on'), 2200); }
  function toast(text) { const t = $('#toast'); t.textContent = text; t.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('on'), 1800); }
  const MUSIC = { north: 'arena', mountain: 'mountain', beach: 'beach', meadow: 'town', village: 'town', brasa: 'beach', nevoa: 'mountain', coroa: 'arena' };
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
    if (p.who && LOOK[p.who]) { const hr = PORTRAIT[p.who]; face.src = hr ? 'assets/hr/' + hr + '.png' : R.charCache(LOOK[p.who]).face; face.classList.toggle('hr', !!hr); face.hidden = false; } else face.hidden = true;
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
  function rivalReady(id) { const r = RIVALS[id]; if (id === 'capita') return st.qZe >= 2; if (r.liga) return st.ligaWon; if (r.req) return !!r.req(); return r.order === 5 ? beatCount() === 5 : r.order === 0 || st.beat[ORDER[r.order - 1]]; }
  function talkRival(id) {
    const r = RIVALS[id];
    if (!st.intro) return talk(say(id, 'Você é nova por aqui? Fale com a Treinadora Marta primeiro, na porta da Academia.'));
    if (autographFor(id)) return;
    if (r.liga && !st.ligaWon) return talk(say(id, ...r.hi, 'Nos vemos na Liga Real. Fale com a Sentinela, na porta do Estádio.'));
    if (!rivalReady(id)) return talk(say(id, r.reqText || `Ainda não é hora. Vença ${NAME[ORDER[r.order - 1]]} primeiro e depois a gente conversa.`));
    if (r.singles) {
      const pg = (id === 'capita' ? st.capita : st.beat[id]) ? say(id, id === 'capita' ? 'De novo sob a lua? Vamos lá.' : 'Revanche? Vamos lá.') : say(id, ...r.hi);
      pg[pg.length - 1].choices = [{ t: 'Desafiar (simples)', v: 1 }, { t: 'Agora não', v: 0 }];
      return talk(pg, v => { if (v) startMatch(id, true); });
    }
    if (st.beat[id]) return talk([{ who: id, text: st.single[id] ? 'Bora jogar de novo? Duplas ou simples, você escolhe.' : 'Quer uma revanche? Ou um simples, só eu e você? O primeiro simples que você vencer vale prêmio!', choices: [{ t: 'Duplas', v: 1 }, { t: 'Simples 1×1', v: 2 }, { t: 'Agora não', v: 0 }] }], v => { if (v) startMatch(id, v === 2); });
    const pages = say(id, ...r.hi);
    pages[pages.length - 1].choices = [{ t: 'Desafiar!', v: 1 }, { t: 'Agora não', v: 0 }];
    talk(pages, v => { if (v) startMatch(id); else talk(say(id, 'Tô aqui quando quiser.')); });
  }
  const unlockedPartners = () => Object.keys(PARTNERS).filter(k => !PARTNERS[k].by || st.beat[PARTNERS[k].by]);
  function choosePartner(who = 'marta') {
    const list = unlockedPartners();
    talk([{ who, text: list.length > 1 ? 'Quem vai ser sua dupla? Cada um tem um jeito de jogar.' : 'Por enquanto só a Lia está livre. Vença os rivais e os parceiros deles vão querer jogar com você!', choices: list.map(k => ({ t: NAME[k] + (st.partner === k ? ' ✓' : ''), v: k })).concat({ t: 'Voltar', v: 0 }) }], v => {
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
  // ---- Act 2 helpers ----
  function travel(toArch) {
    fade(() => {
      if (toArch) { R.World.place(71, 44.9, 'right'); if (!st.arch) { st.arch = true; save(); setTimeout(() => talk([...say('ze2', 'Chegamos! Ilha Brasa, porta de entrada do Arquipélago Solar.', 'Ao norte fica a Ilha Névoa, e a leste, a Ilha Coroa, onde acontece a Liga Real.', 'Quando quiser voltar pra Vila Raquete, é só falar comigo aqui no cais.'), ...say(st.partner, 'Olha esse vulcão, Tuca! Bora conhecer o pessoal daqui!')], () => hud()), 500); } }
      else R.World.place(60, 43.1, 'left');
      R.Audio.sfx(520, 0.2, 0.05);
    });
  }
  function autographFor(id) {
    const need = ['pipo', 'kenji', 'iara', 'gael', 'oto'];
    if (st.qPepe !== 1 || !need.includes(id) || st.autog.includes(id)) return false;
    st.autog.push(id); save(); R.Audio.sfx(1200, 0.1, 0.06);
    talk(say(id, pick(['Um autógrafo pro Pepe? Claro!', 'Pra um fã? Com todo carinho.', 'Hehe, assino sim! Manda um abraço pra ele.'])), () => toast(`Autógrafo de ${NAME[id]}! ${st.autog.length}/5`));
    return true;
  }
  function deliverPao(id) {
    if (st.qRosa !== 1 || st.paoT <= 0 || st.pao.includes(id)) return false;
    st.pao.push(id); R.Audio.sfx(1200, 0.1, 0.06); save();
    const line = { fogareu: 'Pão de mandioca da Rosa! O melhor da ilha. Obrigado, menina.', toni: 'Ainda quentinho! A Rosa é uma artista.', gael: 'Opa, pão! Valeu, Tuca! Treinar dá fome.' }[id];
    talk(say(id, line), () => { if (st.pao.length >= 3) { st.paoT = 0; toast('Pães entregues! Volte à Dona Rosa.'); } else toast(`Pão entregue! ${st.pao.length}/3`); });
    return true;
  }
  // entry menu of every shop: equipment, powers or gifts
  function shopMenu(who, hello, equip) {
    talk([{ who, text: `${hello} Você tem ${st.coins} moedas. O que procura?`, choices: [{ t: 'Equipamento', v: 1 }, { t: 'Poderes', v: 2 }, { t: 'Presentes', v: 3 }, { t: 'Sair', v: 0 }] }], v => {
      if (v === 1) equip(); else if (v === 2) powerShop(who, hello, equip); else if (v === 3) giftShop(who, hello, equip);
    });
  }
  function powerShop(who, hello, equip) {
    const opts = Object.keys(POWERS).map(id => { const p = POWERS[id], own = st.pw.includes(id); return { t: `${p.n} · ${own ? 'ok' : p.price}`, v: id, off: own || st.coins < p.price }; });
    talk([{ who, text: `Poderes valem para sempre; preços em moedas. Equipe até ${pwSlots()} no menu, em Equipamento. Você tem ${st.coins} moedas.`, choices: opts.concat({ t: 'Voltar', v: 0 }) }], id => {
      if (!id) return shopMenu(who, hello, equip);
      const p = POWERS[id];
      if (st.pw.includes(id) || st.coins < p.price) return talk(say(who, st.pw.includes(id) ? 'Você já tem esse poder!' : `Faltam ${p.price - st.coins} moedas.`), () => powerShop(who, hello, equip));
      st.coins -= p.price; st.pw.push(id);
      const eq = st.pwEq.length < pwSlots(); if (eq) st.pwEq.push(id);
      R.Audio.sfx(1320, 0.1, 0.06); hud(); save();
      talk(say(who, `${p.n}: ${p.d}. ${eq ? 'Já está equipado!' : 'Seus encaixes estão cheios: troque no menu, em Equipamento.'}`), () => powerShop(who, hello, equip));
    });
  }
  function giftShop(who, hello, equip) {
    const opts = Object.keys(GIFTS).map(id => { const g = GIFTS[id]; return { t: `${g.n.split(' ')[0]} · ${g.price}`, v: id, off: st.coins < g.price }; });
    talk([{ who, text: `Presentes deixam a sua dupla mais unida: Suco +3, Bolo +8 e Buquê +14 de vínculo. Entregue pelo menu, na aba Vínculos. Você tem ${st.coins} moedas.`, choices: opts.concat({ t: 'Voltar', v: 0 }) }], id => {
      if (!id) return shopMenu(who, hello, equip);
      const g = GIFTS[id];
      if (st.coins < g.price) return talk(say(who, `Faltam ${g.price - st.coins} moedas.`), () => giftShop(who, hello, equip));
      st.coins -= g.price; st.gifts[id] = (st.gifts[id] || 0) + 1;
      R.Audio.sfx(1320, 0.1, 0.06); hud(); save();
      talk(say(who, `${g.n} embrulhado! Você tem ${st.gifts[id]}.`), () => giftShop(who, hello, equip));
    });
  }
  function shopOf(who, list, hello) {
    const opts = list.map(id => { const it = ITEMS[id], own = st.inv.includes(id); return { t: `${it.n} · ${own ? 'comprado' : it.price + ' moedas'}`, v: id, off: own || st.coins < it.price }; });
    talk([{ who, text: `${hello} Você tem ${st.coins} moedas.`, choices: opts.concat({ t: 'Poderes e presentes', v: '_pw' }, { t: 'Sair', v: 0 }) }], id => {
      if (!id) return;
      if (id === '_pw') return shopMenu(who, hello, () => shopOf(who, list, hello));
      const it = ITEMS[id];
      if (st.inv.includes(id) || st.coins < it.price) return talk(say(who, st.inv.includes(id) ? 'Você já tem esse!' : `Faltam ${it.price - st.coins} moedas.`), () => shopOf(who, list, hello));
      st.coins -= it.price; st.inv.push(id); if (!st.eq[it.slot]) st.eq[it.slot] = id;
      R.Audio.sfx(1320, 0.1, 0.06); hud(); save(); checkAch();
      talk(say(who, `${it.n}: ${it.d}. Equipe pelo menu quando quiser.`), () => shopOf(who, list, hello));
    });
  }
  function restAt(who) {
    talk([{ who, text: 'Quer descansar um pouco?', choices: [{ t: 'Até a noite', v: 21 }, { t: 'Até de manhã', v: 7 }, { t: 'Não, obrigada', v: 0 }] }], v => {
      if (!v) return;
      fade(() => { if (v < st.hour) st.day++; st.hour = v; rollWeather(); applySky(true); save(); toast(v === 21 ? 'Você descansou até a noite.' : 'Bom dia! Você descansou até de manhã.'); });
    });
  }
  // ---- ranking: tournaments at Bel's desk ----
  const roundName = left => ({ 1: 'Final', 2: 'Semifinal', 3: 'Quartas de final', 4: 'Oitavas de final', 5: '1ª rodada' })[left] || 'Rodada';
  function tourOpp(tr, r) {
    const T = TIERS[tr.t], lo = [96, 82, 58, 32, 14][tr.t], hi = [62, 40, 18, 6, 1][tr.t];
    return Math.max(1, Math.round(lo + (hi - lo) * r / (T.rounds - 1)));
  }
  function tourOpen(tr) { return myRank() <= TIERS[tr.t].need && (!tr.arch || st.arch); }
  function belTalk() {
    if (!rankOn()) return talk(say('bel', 'Oi! Eu narro o Ranking Mundial. Ele abre para quem vencer a Copa Ciano. Boa sorte, Tuca!'));
    if (st.tour) {
      const tr = TOURS.find(t => t.id === st.tour.id), T = TIERS[tr.t], o = pro(tourOpp(tr, st.tour.r));
      return talk([{ who: 'bel', text: `${tr.n}: ${roundName(T.rounds - st.tour.r)} contra ${o.name}, nº ${o.rk} do mundo. Pronta?`, choices: [{ t: 'Jogar!', v: 1 }, { t: 'Abandonar o torneio', v: 2 }, { t: 'Depois', v: 0 }] }], v => {
        if (v === 1) startTour();
        if (v === 2) { recordTour(tr, st.tour.r, false); st.tour = null; save(); talk(say('bel', 'Tudo bem. Os pontos da sua campanha foram somados.')); }
      });
    }
    const rk = myRank();
    talk([{ who: 'bel', text: `Você é a nº ${rk} do mundo, com ${myPts()} pontos. Qual torneio?`, choices: TOURS.map(t => ({ t: `${t.n}${st.titles[t.id] ? ' ★' + st.titles[t.id] : ''}`, v: t.id, off: !tourOpen(t) })).concat({ t: 'Como funciona?', v: 'help' }, { t: 'Sair', v: 0 }) }], v => {
      if (!v) return;
      if (v === 'help') return talk(say('bel', 'Cada torneio tem várias rodadas seguidas. Quanto mais longe você vai, mais pontos ganha.', 'Seu ranking soma os pontos dos seus últimos 12 torneios. Por isso, continue jogando!', 'Challenger: qualquer um. Série 250: até o nº 90. Série 500: até o nº 60. Masters: até o nº 35. Grand Slam: até o nº 15.', 'Torneios marcados com Duplas você joga com a sua dupla. Os da Brasa, da Névoa e da Coroa abrem depois que você visitar o Arquipélago Solar.'), belTalk);
      const tr = TOURS.find(t => t.id === v);
      st.tour = { id: tr.id, r: 0 }; save();
      belTalk();
    });
  }
  function startTour() {
    const tr = TOURS.find(t => t.id === st.tour.id), T = TIERS[tr.t], r = st.tour.r, o = pro(tourOpp(tr, r)), o2 = pro(Math.min(99, o.rk + 1));
    const left = T.rounds - r, pa = st.partner;
    const c = {
      singles: !tr.dbl, me: eff(), meLook: LOOK.tuca, partnerLook: LOOK[pa], partner: PARTNERS[pa], opp: [o.look, o2.look],
      names: tr.dbl ? [`Tuca e ${NAME[pa]}`, `${o.name.split(' ')[0]} e ${o2.name.split(' ')[0]}`] : ['Tuca', `${o.name} · nº ${o.rk}`],
      surface: tr.surface, venue: tr.venue, games: tr.slam && left === 1 ? 3 : 2, ai: aiFor('rk' + o.rk, o.ai, !tr.dbl), auto: st.auto,
      spec: [SPECS[st.spec], rspec('rk')], hour: tr.venue === 'arena' || tr.venue === 'royal' ? 20.5 : st.hour, rain: rainNow() && !['arena', 'royal'].includes(tr.venue)
    };
    enterMatch(c, res => finishTour(tr, res, o), ['arena', 'royal'].includes(tr.venue) || left === 1 ? 'arena' : 'match');
  }
  const FRAC = { 1: 0.6, 2: 0.36, 3: 0.18, 4: 0.1, 5: 0.05 };
  function recordTour(tr, r, won) {
    const T = TIERS[tr.t], p = won ? T.p : Math.round(T.p * FRAC[T.rounds - r]);
    st.rk.push({ id: tr.id, p }); if (st.rk.length > 12) st.rk.shift();
    st.best = Math.min(st.best, myRank());
    return p;
  }
  function finishTour(tr, res, o) {
    const T = TIERS[tr.t], r = st.tour.r, left = T.rounds - r, rk0 = myRank(), lv0 = st.lv;
    st.matches++; if (res.win) st.wins++;
    st.loss['rk' + o.rk] = res.win ? 0 : (st.loss['rk' + o.rk] || 0) + 1;
    const xp = res.win ? T.xp : Math.round(T.xp * 0.3);
    let coins = res.win ? T.coins : 10, html = `<p>${tr.n} · ${roundName(left)}</p><p>Placar: <b>${res.games[0]} × ${res.games[1]}</b> contra ${o.name}</p>`, title = res.win ? 'Vitória!' : res.forfeit ? 'Desistência' : 'Eliminada';
    if (res.win && left === 1) {
      const p = recordTour(tr, r, true); coins += T.coins * 2; st.titles[tr.id] = (st.titles[tr.id] || 0) + 1; st.tour = null; title = 'Campeã!';
      html += `<p class="up">Título do ${tr.n}! +${p} pontos no ranking.</p>`;
      if (tr.slam && SLAMS.every(id => st.titles[id]) && !st.inv.includes('rouro')) { giveItem('rouro'); html += '<p class="up">Grand Slam de Ouro! Você ganhou a Raquete de Ouro.</p>'; }
    } else if (res.win) { st.tour.r++; html += `<p>Próxima: ${roundName(left - 1)} contra ${pro(tourOpp(tr, st.tour.r)).name}.</p>`; }
    else { const p = recordTour(tr, r, false); st.tour = null; html += `<p>Fim da campanha: +${p} pontos no ranking.</p>`; }
    st.coins += coins;
    const ups = gainXP(xp), rk1 = myRank();
    if (rk1 < rk0) html += `<p class="up">Ranking: nº ${rk0} → nº ${rk1}!</p>`;
    showResult(res.win, title, html + `<p class="xp">+${xp} XP · +${coins} moedas</p>` + lvLine(ups, lv0), () => {
      const after = [];
      if (ups) after.push({ who: st.partner, text: `Você subiu para o nível ${st.lv}! Abra o menu (Esc) para usar os pontos.` });
      if (rk1 === 1 && rk0 > 1) after.push(...say('bel', 'ATENÇÃO, MUNDO! TUCA É A NOVA NÚMERO 1 DO RANKING MUNDIAL!'));
      if (st.tour) after.push({ who: 'bel', text: `Próxima rodada do ${tr.n}. Jogar agora?`, choices: [{ t: 'Jogar!', v: 1 }, { t: 'Depois', v: 0 }] });
      if (after.length) talk(after, v => { hud(); if (v === 1) startTour(); });
    });
  }
  // ---- Liga Real: five matches in a row ----
  function ligaTalk() {
    if (st.ligaWon) return talk(say('sentinela', 'Salve, campeã da Liga Solar! O estádio é seu.'));
    const n = Object.keys(st.ins).length, rk = myRank();
    if (n < 2 || rk > 30) return talk(say('sentinela', 'A Liga Real só recebe quem tem as duas insígnias do arquipélago e está entre os 30 melhores do Ranking Mundial.', `Você tem ${n} de 2 insígnias e é a nº ${rankOn() ? rk : '—'}. ${rk > 30 ? 'Jogue torneios com a Locutora Bel, aqui do lado.' : ''}`));
    const id = LIGA[st.liga];
    talk([{ who: 'sentinela', text: st.liga ? `Liga Real, partida ${st.liga + 1} de 5: ${NAME[id]}. Se perder, recomeça do início. Pronta?` : 'Você pode entrar. A Liga Real são 5 partidas seguidas: o Quarteto Real e, no fim, o Rei Leandro. Se perder, recomeça do início. Pronta?', choices: [{ t: `Jogar: ${NAME[id]}`, v: 1 }, { t: 'Depois', v: 0 }] }], v => { if (v) startLiga(); });
  }
  function startLiga() {
    const id = LIGA[st.liga], r = RIVALS[id], c = matchCfgFor(id, r.singles, { hour: 20.5, rain: false });
    c.names[1] += ` · Liga ${st.liga + 1}/5`;
    talk(say(id, ...r.hi), () => enterMatch(c, res => finishLiga(id, res), 'arena'));
  }
  function finishLiga(id, res) {
    const lv0 = st.lv, last = st.liga === LIGA.length - 1, xp = res.win ? 260 + st.liga * 40 : 60;
    let coins = res.win ? 150 + st.liga * 50 : 10;
    st.matches++; if (res.win) st.wins++;
    st.loss[id] = res.win ? 0 : (st.loss[id] || 0) + 1;
    let html = `<p>Liga Real · partida ${st.liga + 1} de 5</p><p>Placar: <b>${res.games[0]} × ${res.games[1]}</b></p>`;
    const r = RIVALS[id], newPartner = res.win && PARTNERS[r.partner] && PARTNERS[r.partner].by === id && !st.beat[id] ? r.partner : null;
    if (res.win) st.beat[id] = true;
    if (res.win && last) { st.ligaWon = true; st.liga = 0; giveItem('solar'); coins += 1000; html += '<p class="up">Campeã da Liga Solar! +1000 moedas, Tênis Solares e o golpe Golpe Real.</p>'; }
    else if (res.win) { st.liga++; html += `<p>Próxima: ${NAME[LIGA[st.liga]]}.</p>`; }
    else { st.liga = 0; html += '<p>Eliminada! A Liga recomeça da primeira partida.</p>'; }
    if (newPartner) html += `<p class="up">${NAME[newPartner]} agora pode ser sua dupla!</p>`;
    st.coins += coins;
    const ups = gainXP(xp);
    showResult(res.win, res.win ? (last ? 'Campeã da Liga!' : 'Vitória!') : 'Eliminada', html + `<p class="xp">+${xp} XP · +${coins} moedas</p>` + lvLine(ups, lv0), () => {
      const after = say(id, ...(res.win ? r.won : r.lost));
      if (res.win && last) after.push(...say(st.partner, 'TUCA!!! CAMPEÃ DA LIGA SOLAR! A MELHOR DO ARQUIPÉLAGO!'), ...say('leandro', 'Mas ouça: dizem que à meia-noite, na Ilha Névoa, alguém joga sozinho na névoa. Ninguém sabe quem é.'), { who: '', text: 'Fim da história principal. Obrigado por jogar! Agora: chegue ao nº 1 do mundo, vença os 4 Grand Slams, ache os 20 selos e descubra a Sombra.' });
      else if (res.win) after.push({ who: 'sentinela', text: `Próxima partida: ${NAME[LIGA[st.liga]]}. Agora?`, choices: [{ t: 'Jogar!', v: 1 }, { t: 'Depois', v: 0 }] });
      if (ups) after.push({ who: st.partner, text: `Você subiu para o nível ${st.lv}! Abra o menu (Esc) para usar os pontos.` });
      talk(after, v => { hud(); if (v === 1) startLiga(); });
    });
  }
  // ---- achievements ----
  const ACH = [
    ['v1', 'Primeira vitória', 'Vença uma partida', 20, () => st.wins >= 1],
    ['v10', 'Embalada', 'Vença 10 partidas', 50, () => st.wins >= 10],
    ['v50', 'Veterana', 'Vença 50 partidas', 150, () => st.wins >= 50],
    ['v150', 'Lenda das quadras', 'Vença 150 partidas', 400, () => st.wins >= 150],
    ['copa', 'Copa Ciano', 'Vença a Copa Ciano', 100, () => st.champ],
    ['simp', 'Torneio de Simples', 'Vença o Torneio de Simples do Otávio', 150, () => st.cupWon],
    ['lua', 'Sob a lua', 'Vença a Capitã Maré', 150, () => st.capita],
    ['mira', 'Mira de ouro', 'Acerte 12 alvos no treino', 100, () => st.train >= 12],
    ['ins1', 'Insígnia Brasa', 'Vença o Mestre Fogaréu', 150, () => st.ins.fogareu],
    ['ins2', 'Insígnia Névoa', 'Vença a Sábia Neblina', 150, () => st.ins.neblina],
    ['liga', 'Liga Solar', 'Vença a Liga Real', 500, () => st.ligaWon],
    ['sombra', '???', 'Um segredo da Ilha Névoa', 500, () => st.beat.sombra],
    ['r50', 'Top 50', 'Chegue ao nº 50 do ranking', 100, () => st.best <= 50],
    ['r10', 'Top 10', 'Chegue ao nº 10 do ranking', 300, () => st.best <= 10],
    ['r1', 'Número 1', 'Chegue ao nº 1 do ranking', 1000, () => st.best <= 1],
    ['t1', 'Primeiro título', 'Vença um torneio do ranking', 80, () => Object.keys(st.titles).length >= 1],
    ['t10', 'Colecionadora de taças', 'Vença 10 torneios do ranking', 300, () => Object.values(st.titles).reduce((a, b) => a + b, 0) >= 10],
    ['slam', 'Grand Slam de Ouro', 'Vença os 4 Grand Slams', 1500, () => SLAMS.every(id => st.titles[id])],
    ['selos', 'Caçadora de selos', 'Ache os 20 selos dourados', 300, () => st.selos.length >= 20],
    ['ajuda', 'Boa vizinha', 'Conclua as 6 missões de ajuda', 200, () => st.quest === 2 && st.qNina === 2 && st.qZe >= 2 && st.qRosa === 2 && st.qFlor === 2 && st.qPepe === 2],
    ['n20', 'Nível 20', 'Chegue ao nível 20', 100, () => st.lv >= 20],
    ['n35', 'Nível 35', 'Chegue ao nível 35', 300, () => st.lv >= 35],
    ['simall', 'Mestre do simples', 'Vença os 5 rivais da Vila no simples', 200, () => ORDER.every(k => st.single[k])],
    ['estilo', 'Estilista', 'Tenha 12 itens de equipamento', 100, () => st.inv.length >= 12],
    ['bau9', 'Vizinha curiosa', 'Abra os 9 baús das casas da Vila', 80, () => VILA.every(k => st.baus.includes(k))],
    ['bau16', 'Conhece cada casa', 'Abra os 16 baús das casas', 250, () => st.baus.length >= 16],
    ['forte', 'Rata de academia', 'Treine 5 vezes com o Prof. Breno', 120, () => st.gym >= 5]
  ];
  function checkAch() {
    const got = ACH.filter(([id, , , , ok]) => !st.ach[id] && ok());
    if (!got.length) return;
    let c = 0; got.forEach(([id, , , coins]) => { st.ach[id] = 1; c += coins; });
    st.coins += c; save(); hud();
    setTimeout(() => { toast(`Conquista: ${got.map(a => a[1]).join(', ')} (+${c} moedas)`); [988, 1319, 1568].forEach((f, i) => setTimeout(() => R.Audio.sfx(f, 0.1, 0.05), i * 80)); }, 600);
  }

  const TALK = {
    marta() {
      if (coffeeFor('marta')) return;
      if (!st.intro) {
        st.intro = true; save();
        return talk([
          ...say('marta', 'Tuca! Bem-vinda à Academia Maré, na Vila Raquete.', 'Este ano a Copa Ciano vai ser na Arena, do outro lado do rio. Só joga a final quem vencer os 5 rivais da região.', 'Tem rival na vila, no Campo do Lago, na Praia Coral e lá em cima, no Pico Ventania.', 'A Lia vai ser sua dupla. Ela cuida da rede, você cuida do fundo.'),
          ...say('lia', 'Oi, Tuca! Bora ganhar essa copa juntas!'),
          ...say('marta', 'Na quadra: A é topspin, B é slice e L é balão. Segure o botão antes da bola chegar para carregar o golpe.', 'Bola longe demais? Use o Mergulho (V): você se joga na direção da bola e devolve fraquinho, mas fica um instante no chão.', 'Cada partida vale XP e moedas. Com moedas você compra raquetes e tênis na Loja.', 'Comece pelo Pipo, na quadra do parque, logo ao sul. Boa sorte!')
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
      shopMenu('lojista', 'Bem-vinda à Loja!', shopTalk);
    },
    capita: () => talkRival('capita'),
    ze() {
      if (st.qZe === 0) {
        st.qZe = 1; save();
        return talk(say('ze', 'Ô, menina. Meu barco tá parado: a corda da vela arrebentou e o casco tá descascando.', 'O Velho Tomé, lá no Refúgio do Pico, guarda corda boa. E a Dona Cida, da Loja, tem tinta.', 'Me traz as duas coisas e eu te conto um segredo da praia...'+ (st.champ ? ' E te levo de barco pro Arquipélago Solar!' : '')));
      }
      if (st.qZe === 1) {
        const falta = [!st.ze.corda && 'a corda do Tomé', !st.ze.tinta && 'a tinta da Dona Cida'].filter(Boolean);
        if (falta.length) return talk(say('ze', `Ainda falta ${falta.join(' e ')}.` + (st.champ ? ' Com o barco consertado, eu te levo pro Arquipélago Solar!' : '')));
        st.qZe = 2; giveItem('mare'); gainXP(60); hud(); save(); R.Audio.play('win');
        return talk(say('ze', 'Isso! Corda nova e casco azulzinho. O barco tá novo!', 'Fiz esta raquete com a madeira que sobrou: a Raquete Maré.', 'E o segredo: quando a lua sobe, a Capitã Maré aparece na quadra de areia. Ninguém nunca venceu ela.', 'Se quiser esperar a noite, o Velho Tomé deixa descansar no Refúgio.'), () => { R.Audio.play(MUSIC[curRegion]); toast('Missão concluída! Raquete Maré, +60 XP'); });
      }
      if (st.champ) return talk([{ who: 'ze', text: st.arch ? 'Bora pro Arquipélago Solar?' : 'Campeã da Copa Ciano! Agora o barco tá pronto pra uma viagem de verdade: o Arquipélago Solar, a leste. Lá tem a Liga Real. Vamos?', choices: [{ t: 'Viajar ao Arquipélago', v: 1 }, { t: 'Agora não', v: 0 }] }], v => { if (v) travel(true); });
      talk(say('ze', pick(['Peixe hoje, nada. Mas achei uma bolinha de tênis boiando outro dia!', 'Daqui do cais dá pra ver a Arena brilhando à noite.', 'A Iara treina descalça na areia desde pequena. Pernas de aço!', 'Lá longe, no mar, tem um arquipélago. Quando você for campeã, eu te levo.']))); },
    ze2() { talk([{ who: 'ze2', text: 'Voltamos pra Vila Raquete?', choices: [{ t: 'Voltar à Vila', v: 1 }, { t: 'Ficar aqui', v: 0 }] }], v => { if (v) travel(false); }); },
    bel: () => belTalk(),
    bel2: () => belTalk(),
    sentinela: () => ligaTalk(),
    vigia() { talk(say('vigia', st.ins.fogareu ? 'Insígnia Brasa! Pode passar, a Ilha Névoa é logo ali.' : 'A ponte para a Ilha Névoa só abre para quem tem a Insígnia Brasa. Vença o Mestre Fogaréu, perto do vulcão.')); },
    vigia2() { talk(say('vigia2', st.ins.neblina ? 'A ponte para a Ilha Coroa está aberta. Boa sorte na Liga!' : 'A ponte para a Ilha Coroa só abre com a Insígnia Névoa. A Sábia Neblina fica no Templo, ao norte.')); },
    toni() { if (deliverPao('toni')) return; shopOf('toni', SHOP2, 'Loja Brasa, do Seu Toninho! Equipamento forjado no calor do vulcão.'); },
    lu() {
      const n = st.selos.length, prizes = [[5, 'coins'], [10, 'ouro'], [15, 'cometa'], [20, 'cselo']];
      const due = prizes.filter(([k], i) => n >= k && st.lu <= i);
      if (due.length) {
        const lines = [];
        due.forEach(([k, it]) => { st.lu++; if (it === 'coins') { st.coins += 300; lines.push(`${k} selos: 300 moedas!`); } else { giveItem(it); lines.push(`${k} selos: ${ITEMS[it].n}!`); } });
        save(); hud(); checkAch(); R.Audio.sfx(1320, 0.12, 0.06);
        return talk(say('lu', 'Que maravilha, selos dourados!', ...lines), () => TALK.lu());
      }
      talk([{ who: 'lu', text: n ? `Você tem ${n} de 20 selos dourados. Prêmios aos 5, 10, 15 e 20!` : 'Querida, eu coleciono selos dourados. Tem 20 escondidos pela Vila e pelo Arquipélago. Traga e eu pago bem!', choices: [{ t: 'Ver a Boutique', v: 1 }, { t: 'Tchau', v: 0 }] }], v => { if (v) shopOf('lu', SHOP3, 'Boutique da Madame Lu: só o melhor da realeza.'); });
    },
    rosa() {
      if (st.qRosa === 0) return talk([...say('rosa', 'Seja bem-vinda à Pousada, menina! Que bom ver gente nova.', 'Me ajuda? Fiz pão de mandioca para o Mestre Fogaréu, o Seu Toninho da loja e o Gael. Mas pão bom é pão quente!'), { who: 'rosa', text: 'Você tem 70 segundos. Topa?', choices: [{ t: 'Deixa comigo!', v: 1 }, { t: 'Agora não', v: 0 }] }], v => { if (v) { st.qRosa = 1; st.pao = []; st.paoT = 70; save(); toast('Entregue os 3 pães em 70 segundos!'); } });
      if (st.qRosa === 1 && st.paoT > 0) return talk(say('rosa', `Corre! Faltam ${3 - st.pao.length} pães.`));
      if (st.qRosa === 1 && st.pao.length >= 3) { st.qRosa = 2; st.coins += 150; giveItem('pao'); gainXP(120); hud(); save(); checkAch(); R.Audio.sfx(1320, 0.12, 0.06); return talk(say('rosa', 'Todos elogiaram! Tome 150 moedas e o meu avental da sorte.'), () => toast('Missão concluída! +150 moedas, +120 XP, Avental da Rosa')); }
      if (st.qRosa === 1) return talk([{ who: 'rosa', text: 'Esfriou? Eu asso outra fornada. Tenta de novo?', choices: [{ t: 'Tentar de novo', v: 1 }, { t: 'Depois', v: 0 }] }], v => { if (v) { st.pao = []; st.paoT = 70; save(); toast('Entregue os 3 pães em 70 segundos!'); } });
      talk([{ who: 'rosa', text: 'Precisa de alguma coisa, querida?', choices: [{ t: 'Descansar', v: 1 }, { t: 'Trocar de dupla', v: 2 }, { t: 'Tchau', v: 0 }] }], v => { if (v === 1) restAt('rosa'); if (v === 2) choosePartner('rosa'); });
    },
    flor() {
      if (st.qFlor === 0) { st.qFlor = 1; save(); return talk(say('flor', 'Chá de névoa é o melhor do mundo, mas me faltam dois ingredientes.', 'Uma folha de névoa, que só a Sábia Neblina sabe colher, e mel da Ilha Brasa. A Dona Rosa, da Pousada, tem o melhor.', 'Traz os dois e eu te dou uma coisa que fiz com carinho.')); }
      if (st.qFlor === 1) {
        const falta = [!st.flor.folha && 'a folha (Sábia Neblina)', !st.flor.mel && 'o mel (Dona Rosa, na Brasa)'].filter(Boolean);
        if (falta.length) return talk(say('flor', `Ainda falta ${falta.join(' e ')}.`));
        st.qFlor = 2; giveItem('tnevoa'); gainXP(140); st.coins += 100; hud(); save(); checkAch(); R.Audio.play('win');
        return talk(say('flor', 'Que cheiro! O chá ficou perfeito.', 'Tome: os Tênis Névoa. Leves como a neblina. E 100 moedas.'), () => { R.Audio.play(MUSIC[curRegion]); toast('Missão concluída! Tênis Névoa, +100 moedas, +140 XP'); });
      }
      talk([{ who: 'flor', text: pick(['Na Névoa a bola quica baixo. Dobre os joelhos!', 'A Lis e o Oto treinam aqui desde crianças.', 'Dizem que à meia-noite alguém joga sozinho no fundo da ilha...']) + ' Quer descansar um pouco?', choices: [{ t: 'Até a noite', v: 21 }, { t: 'Até meia-noite', v: 23.6 }, { t: 'Até de manhã', v: 7 }, { t: 'Não, obrigada', v: 0 }] }], v => {
        if (!v) return;
        fade(() => { if (v < st.hour) st.day++; st.hour = v; rollWeather(); applySky(true); save(); toast('Você descansou na Casa de Chá.'); });
      });
    },
    pepe() {
      if (st.qPepe === 0) { st.qPepe = 1; save(); return talk(say('pepe', 'VOCÊ É A TUCA?! A campeã da Copa Ciano?!', 'Eu coleciono autógrafos! Me falta o do Pipo, do Kenji e da Iara, lá da Vila, e do Gael e do Oto, daqui do arquipélago.', 'Pega pra mim? Por favooor!')); }
      if (st.qPepe === 1 && st.autog.length < 5) return talk(say('pepe', `Já tenho ${st.autog.length} de 5! Falta: ${['pipo', 'kenji', 'iara', 'gael', 'oto'].filter(k => !st.autog.includes(k)).map(k => NAME[k]).join(', ')}.`));
      if (st.qPepe === 1) { st.qPepe = 2; giveItem('autog'); gainXP(140); hud(); save(); checkAch(); R.Audio.play('win'); return talk(say('pepe', 'TODOS OS CINCO!!! Você é a melhor!', 'Toma, é a raquete que todo mundo assinou. Ela é sua!'), () => { R.Audio.play(MUSIC[curRegion]); toast('Missão concluída! Raquete Autografada, +140 XP'); }); }
      talk(say('pepe', pick(['Quando eu crescer vou jogar a Liga Real!', 'Você viu a fumaça do vulcão? Dá medo!', 'O Rei Leandro nunca perdeu um set. Nunquinha!'])));
    },
    s_porto() { talk(say('sign', 'PORTO BRASA · Pousada da Rosa, Loja Brasa. Ao norte: ponte para a Ilha Névoa.')); },
    s_nevoa() { talk(say('sign', 'ILHA NÉVOA · Templo da Sábia Neblina e Casa de Chá. A leste: ponte para a Ilha Coroa.')); },
    s_coroa() { talk(say('sign', 'ILHA COROA · Estádio Coroa, Boutique, Hotel Real. Liga Real e Ranking Mundial.')); },
    hotel() { restAt('hotel'); },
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
  ALL.concat(ACT2, LIGA, ['sombra']).forEach(id => { TALK[id] = () => talkRival(id); });
  const wrapTalk = (id, fn) => { const base = TALK[id]; TALK[id] = () => fn() || base(); };
  wrapTalk('neblina', () => { if (st.qFlor === 1 && !st.flor.folha) { st.flor.folha = 1; save(); talk(say('neblina', 'Uma folha de névoa para a Flor? Ela faz o melhor chá. Leve.'), () => toast('Pegou: folha de névoa')); return true; } });
  wrapTalk('rosa', () => { if (st.qFlor === 1 && !st.flor.mel && st.qRosa !== 1) { st.flor.mel = 1; save(); talk(say('rosa', 'Mel pra Flor? Leva este pote, é do melhor!'), () => toast('Pegou: pote de mel')); return true; } });
  ['fogareu', 'gael'].forEach(id => wrapTalk(id, () => deliverPao(id)));
  TALK.otavio = () => {
    if (!st.champ) return talkRival('otavio');
    const next = CUP[st.cup];
    talk([{ who: 'otavio', text: st.cupWon ? 'Campeã de duplas e de simples. Quer jogar só por diversão?' : `Agora que é campeã, encara o Torneio de Simples? Três partidas seguidas, 1 contra 1. ${st.cup ? `Você está na rodada ${st.cup + 1}: ${NAME[next]}.` : 'Kenji, Bia e eu, nessa ordem.'}`, choices: [{ t: st.cupWon ? 'Duplas' : `Torneio: vs ${NAME[next].split(' ')[0]}`, v: 1 }, { t: 'Simples 1×1', v: 2 }, { t: 'Agora não', v: 0 }] }], v => {
      if (v === 1 && !st.cupWon) return startCup();
      if (v) startMatch('otavio', v === 2);
    });
  };

  // ---------- inside the houses ----------
  // Every house has a chest (Vovó Dina rewards opening them) and several have someone with something to offer.
  const VILA = ['acad', 'lurdes', 'cafe', 'loja', 'c2', 'c3', 'c4', 'kiosk', 'cabin'];
  const BAU = { acad: { c: 60 }, lurdes: { c: 40 }, cafe: { c: 50 }, loja: { c: 70 }, c2: { c: 45 }, c3: { item: 'listra' }, c4: { c: 80, xp: 40 }, kiosk: { c: 55 }, cabin: { item: 'botas' },
    pousada: { c: 150 }, loja2: { c: 200 }, casa5: { c: 160, xp: 80 }, templo: { item: 'zen' }, cha: { c: 180 }, boutique: { c: 300 }, hotel: { item: 'rcoroa' } };
  const HOUSE_NAME = { acad: 'Academia Maré', lurdes: 'Casa da Dona Lurdes', cafe: 'Café da Nina', loja: 'Loja da Dona Cida', c2: 'Casa do Beto', c3: 'Casa da Mila', c4: 'Casa do Seu Vito', kiosk: 'Quiosque do Coco', cabin: 'Refúgio do Pico',
    pousada: 'Pousada da Rosa', loja2: 'Loja Brasa', casa5: 'Casa da Nara', templo: 'Templo da Névoa', cha: 'Casa de Chá', boutique: 'Boutique da Lu', hotel: 'Hotel Real' };
  const RESIDENTS = [['breno', 'acad', 9.5, 3.5], ['dina', 'lurdes', 6.5, 2.5], ['gil', 'cafe', 3, 2.5], ['beto', 'c2', 7.5, 3.5], ['mila', 'c3', 2.5, 4.5], ['vito', 'c4', 7.5, 3.5],
    ['coco', 'kiosk', 3.5, 2.5], ['nara', 'casa5', 7.5, 3.5], ['monge', 'templo', 7.5, 3.5], ['ume', 'cha', 3, 2.5]];
  const houseDefs = () => [
    ...RESIDENTS.map(([id, room, x, y]) => ({ id, ...R.World.roomXY(room, x, y), dir: 'down' })),
    ...Object.keys(BAU).map(room => ({ id: 'bau_' + room, ...R.World.chestXY(room), ghost: true, sign: true })),
    ...['cabin', 'pousada', 'hotel'].map(room => ({ id: 'cama_' + room, ...R.World.roomXY(room, 1.5, 2.6), ghost: true, sign: true }))
  ];
  function openChest(room) {
    if (st.baus.includes(room)) return talk(say('bau', 'O baú está vazio. Você já pegou o que tinha aqui.'));
    const b = BAU[room]; st.baus.push(room); R.World.setChest(room, true);
    let got;
    if (b.item) { giveItem(b.item); got = `${ITEMS[b.item].n}! (${ITEMS[b.item].d})`; } else { st.coins += b.c; got = `${b.c} moedas${b.xp ? ` e ${b.xp} XP` : ''}!`; }
    const ups = b.xp ? gainXP(b.xp) : 0;
    [784, 1047, 1319].forEach((f, i) => setTimeout(() => R.Audio.sfx(f, 0.1, 0.05), i * 70));
    hud(); save(); checkAch();
    const lines = [`Você abriu o baú: ${got}`, `Baús abertos: ${st.baus.length} de ${Object.keys(BAU).length}.`];
    if (!st.dina) lines.push('Dizem que a Vovó Dina, na casa da Dona Lurdes, guarda as histórias desses baús.');
    if (ups) lines.push(`Você subiu para o nível ${st.lv}!`);
    talk(say('bau', ...lines));
  }
  const vilaBaus = () => VILA.filter(k => st.baus.includes(k)).length;
  const rotate = (id, lines) => { const n = st.talkN[id] || 0; st.talkN[id] = n + 1; return lines[n % lines.length]; };
  const QUIZ = [
    ['Depois de 15, 30 e 40, o próximo ponto vale...', ['o game', '50', '60']],
    ['A bola quicou duas vezes do seu lado. O ponto é de quem?', ['do adversário', 'seu', 'ninguém, repete']],
    ['No saque, a bola precisa cair em que lugar?', ['na área de saque cruzada', 'em qualquer lugar', 'perto da linha de fundo']],
    ['Que golpe passa por cima de quem está na rede?', ['o balão', 'o slice', 'o voleio']],
    ['O que o topspin faz com a bola?', ['cai rápido e quica alto', 'para no ar', 'vai reta sem quicar']],
    ['Em que piso a bola fica mais lenta e alta?', ['saibro', 'grama', 'quadra rápida']],
    ['O tie-break comum vai até quantos pontos?', ['7', '10', '5']],
    ['Na dupla, quantos jogadores ficam de cada lado?', ['2', '1', '4']],
    ['O saque tocou a rede e caiu na área certa. E agora?', ['repete o saque', 'ponto do sacador', 'é falta']],
    ['O slice faz a bola...', ['quicar baixo e escorregar', 'subir muito', 'voltar para você']]
  ];
  function quiz() {
    const qs = QUIZ.slice().sort(() => Math.random() - 0.5).slice(0, 3);
    let right = 0;
    const ask = i => {
      if (i === qs.length) {
        st.quizDay = st.day; const c = right * 20, ups = gainXP(right * 15); st.coins += c; hud(); save(); checkAch();
        if (right) R.Audio.sfx(1320, 0.12, 0.06);
        return talk(say('gil', right === 3 ? 'Três de três! Você manja de tênis.' : `Você acertou ${right} de 3.`, right ? `Tome ${c} moedas e ${right * 15} XP. Volte amanhã!` : 'Amanhã tem mais. Estude, hein!', ...(ups ? [`Você subiu para o nível ${st.lv}!`] : [])));
      }
      const [q, a] = qs[i], order = a.map((t, k) => ({ t, v: k + 1 })).sort(() => Math.random() - 0.5);
      talk([{ who: 'gil', text: `Pergunta ${i + 1}: ${q}`, choices: order }], v => { if (v === 1) { right++; R.Audio.sfx(1175, 0.06, 0.05); toast('Certo!'); } else { R.Audio.sfx(330, 0.08, 0.05); toast(`Era: ${a[0]}`); } setTimeout(() => ask(i + 1), 250); });
    };
    ask(0);
  }
  function seloHint() {
    const p = R.World.player, left = SELOS.filter(o => !st.selos.includes(o.id) && (st.arch || o.x < 64));
    if (!left.length) return st.selos.length >= 20 ? 'Você achou todos os selos dourados! Impressionante.' : 'Os selos que faltam estão no Arquipélago Solar. Peça ao Seu Zé para levar você.';
    const o = left.sort((a, b) => Math.hypot(a.x - 22, a.y - 22) - Math.hypot(b.x - 22, b.y - 22))[0];
    return `Ouvi falar de um selo dourado em ${R.World.REGION[R.World.regionAt(o.x, o.y)]}, ${o.y < 20 ? 'bem ao norte' : o.y > 40 ? 'lá no sul' : 'no meio do caminho'}${o.x % 64 < 20 ? ', do lado oeste' : o.x % 64 > 44 ? ', do lado leste' : ''}.`;
  }
  Object.assign(TALK, {
    breno() {
      if (st.gym >= 15) return talk(say('breno', 'Você já é a aluna mais forte da Academia. Não tenho mais o que ensinar!'));
      if (st.gymDay === st.day) return talk(say('breno', 'Músculo também precisa descansar. Volte amanhã!'));
      const price = 60 + 40 * st.gym;
      talk([{ who: 'breno', text: `Treino de força: um ponto de atributo a mais, por ${price} moedas. Um treino por dia. Vamos?`, choices: [{ t: `Treinar · ${price} moedas`, v: 1, off: st.coins < price }, { t: 'Agora não', v: 0 }] }], v => {
        if (!v) return;
        if (st.coins < price) return talk(say('breno', `Faltam ${price - st.coins} moedas.`));
        fade(() => { st.coins -= price; st.pts++; st.gym++; st.gymDay = st.day; hud(); save(); R.Audio.sfx(990, 0.1, 0.06); toast('+1 ponto de atributo! Use pelo menu.'); });
      });
    },
    dina() {
      if (!st.dina) { st.dina = 1; save(); return talk(say('dina', 'Ora, uma visita! Sou a Vovó Dina, mãe da Lurdes.', 'Sabia que toda casa da região guarda um baú de lembranças? Cada um tem um presentinho dentro.', `Abra os ${VILA.length} baús da Vila Raquete e venha me contar. E os do Arquipélago também contam!`)); }
      if (st.dina === 1 && vilaBaus() >= VILA.length) { st.dina = 2; giveItem('lenco'); gainXP(100); hud(); save(); checkAch(); R.Audio.play('win'); return talk(say('dina', 'Todos os baús da Vila! Você é curiosa como eu era.', 'Tome o meu Lenço da Vovó. Deu sorte em muita final!'), () => R.Audio.play(MUSIC[curRegion])); }
      if (st.dina === 2 && st.baus.length >= Object.keys(BAU).length) { st.dina = 3; st.coins += 400; const ups = gainXP(200); hud(); save(); checkAch(); R.Audio.play('win'); return talk(say('dina', 'Todos os baús, até os do Arquipélago!', 'Tome 400 moedas. E pode contar: você conhece cada casa desse mundo.', ...(ups ? [`Você subiu para o nível ${st.lv}!`] : [])), () => R.Audio.play(MUSIC[curRegion])); }
      if (st.dina === 3) return talk(say('dina', 'Senta um pouco, querida. Quer um bolinho?'));
      talk(say('dina', st.dina === 1 ? `Baús da Vila: ${vilaBaus()} de ${VILA.length}. Tem um em cada casa: Academia, Café, Loja, Quiosque, Refúgio...` : `Baús do Arquipélago: ${st.baus.length - vilaBaus()} de ${Object.keys(BAU).length - VILA.length}. Pousada, lojas, templo, casa de chá, boutique e hotel.`));
    },
    gil() {
      if (st.quizDay === st.day) return talk(say('gil', 'Já fizemos o quiz de hoje. Volte amanhã!'));
      talk([{ who: 'gil', text: 'Quiz do Café! Três perguntas de tênis, 20 moedas por acerto. Topa?', choices: [{ t: 'Topo!', v: 1 }, { t: 'Agora não', v: 0 }] }], v => { if (v) quiz(); });
    },
    beto() { talk(say('beto', rotate('beto', ['Eu adoro procurar selos dourados.', 'Sempre que tiver dúvida, me pergunte sobre os selos.']), seloHint())); },
    mila() { talk(say('mila', rotate('mila', ['Na quadra, segure o botão antes da bola chegar: o golpe sai mais forte!', 'O balão é ótimo quando o rival sobe para a rede.', 'O mergulho salva bola perdida, mas use só quando precisar: você fica no chão depois.', 'Na chuva a bola escorrega mais. Cuidado!', 'Cada piso é diferente: no saibro a bola fica lenta, na grama ela corre.', 'Quando a barra de especial enche, aperte o botão do especial!']))); },
    vito() { talk(say('vito', rotate('vito', ['Joguei a Copa Ciano de 79 com a Lurdes. Que final!', 'Dizem que na Ilha Névoa aparece alguém à meia-noite... depois que a Liga Real tem campeã.', 'O Otávio é duro no simples. Treine com a Marta antes de encarar ele.', 'No ranking, os torneios grandes valem muito mais pontos. Mas precisa estar bem colocada para entrar.']))); },
    coco() {
      if (st.cocoDay === st.day) return talk(say('coco', 'Acabou o coco de hoje! Amanhã tem mais.'));
      talk([{ who: 'coco', text: 'Água de coco geladinha! 10 moedas. Dá um gás pro treino.', choices: [{ t: 'Quero · 10 moedas', v: 1, off: st.coins < 10 }, { t: 'Não, valeu', v: 0 }] }], v => {
        if (!v || st.coins < 10) return;
        st.coins -= 10; st.cocoDay = st.day; const ups = gainXP(30); hud(); save(); R.Audio.sfx(1175, 0.08, 0.05); toast(ups ? `Refrescante! +30 XP · nível ${st.lv}!` : 'Refrescante! +30 XP');
      });
    },
    nara() { talk(say('nara', rotate('nara', st.qPepe === 2 ? ['O Pepe não larga a raquete autografada. Obrigada!', 'Ele quer ser igual a você quando crescer.'] : ['Sou a mãe do Pepe. Ele fala de você o dia todo!', 'Se encontrar o Pepe, fale com ele. Ele tem um pedido.']))); },
    monge() {
      const spent = ['f', 'v', 'c', 's'].reduce((a, k) => a + st[k] - 3, 0);
      if (!spent) return talk(say('monge', 'Sua mente está leve. Não há pontos para redistribuir.'));
      talk([{ who: 'monge', text: `A meditação devolve os ${spent} pontos que você pôs nos atributos, para distribuir de novo. Custa 100 moedas.`, choices: [{ t: 'Meditar · 100 moedas', v: 1, off: st.coins < 100 }, { t: 'Agora não', v: 0 }] }], v => {
        if (!v || st.coins < 100) return;
        fade(() => { st.coins -= 100; st.pts += spent; ['f', 'v', 'c', 's'].forEach(k => { st[k] = 3; }); hud(); save(); toast(`+${spent} pontos livres. Distribua pelo menu.`); });
      });
    },
    ume() {
      if (st.chaDay === st.day) return talk(say('ume', 'Um chá por dia é o segredo. Volte amanhã.'));
      st.chaDay = st.day; const ups = gainXP(40); hud(); save(); R.Audio.sfx(880, 0.1, 0.05);
      talk(say('ume', 'Chá de névoa, para clarear a mente. Por conta da casa.', ups ? `+40 XP. Você subiu para o nível ${st.lv}!` : '+40 XP.'));
    }
  });
  Object.keys(BAU).forEach(room => { TALK['bau_' + room] = () => openChest(room); });
  ['cabin', 'pousada', 'hotel'].forEach(room => { TALK['cama_' + room] = () => restAt('cama'); });
  function onDoor(id, goIn) {
    if (D.open || menuOpen) return;
    fade(() => {
      if (goIn) { R.World.enterRoom(id); banner(HOUSE_NAME[id] || 'Casa'); } else { leftHouse = true; R.World.exitRoom(id); }
      R.Audio.sfx(goIn ? 660 : 520, 0.08, 0.04);
    });
  }
  let leftHouse = false;

  const rv = id => () => st.intro && rivalReady(id) && !st.beat[id];
  const NPCS = [
    { id: 'marta', x: 23.6, y: 21.2, dir: 'down' },
    { id: 'pipo', x: 22.5, y: 35.4, dir: 'down', rival: rv('pipo') },
    { id: 'duda', x: 37.5, y: 35.4, dir: 'down', rival: rv('duda') },
    { id: 'kenji', x: 31.6, y: 43.8, dir: 'down', rival: rv('kenji') },
    { id: 'iara', x: 50.5, y: 30.2, dir: 'down', rival: rv('iara') },
    { id: 'bia', x: 9.5, y: 23.4, dir: 'down', rival: rv('bia') },
    { id: 'otavio', x: 32, y: 8.6, dir: 'down', rival: rv('otavio') },
    { id: 'guarda', x: 32, y: 13.6, dir: 'down' },
    { id: 'lurdes', x: 30.6, y: 20.7, dir: 'down' },
    { id: 'caio', x: 29.5, y: 22, dir: 'right', wander: true },
    { id: 'nina', x: 42.2, y: 21, dir: 'down', wander: true },
    { id: 'lojista', x: 42.6, y: 26.6, dir: 'down', kind: 'shop' },
    { id: 'ze', x: 61.5, y: 42.6, dir: 'left' },
    { id: 'tome', x: 8.6, y: 35.6, dir: 'down' },
    { id: 'capita', x: 53.5, y: 30.2, dir: 'down', rival: () => st.qZe >= 2 && !st.capita },
    { id: 's_pico', x: 17.5, y: 25.2, sign: true },
    { id: 's_praia', x: 45.5, y: 25.2, sign: true },
    { id: 's_lago', x: 33.6, y: 44.4, sign: true },
    { id: 's_arena', x: 30.2, y: 13.4, sign: true },
    { id: 's_vila', x: 18.5, y: 25.2, sign: true },
    { id: 'bel', x: 27.5, y: 8.8, dir: 'down' },
    // Solar Archipelago
    { id: 'ze2', x: 69.2, y: 44.4, dir: 'right' },
    { id: 's_porto', x: 74.5, y: 43.2, sign: true },
    { id: 'rosa', x: 80.2, y: 41.9, dir: 'down' },
    { id: 'toni', x: 89.5, y: 42.6, dir: 'down', kind: 'shop' },
    { id: 'pepe', x: 81, y: 35.5, dir: 'down', wander: true },
    { id: 'gael', x: 78.5, y: 46.2, dir: 'down', rival: rv('gael') },
    { id: 'jade', x: 91.5, y: 46.2, dir: 'down', rival: rv('jade') },
    { id: 'fogareu', x: 93.5, y: 43.2, dir: 'down', rival: rv('fogareu') },
    { id: 'vigia', x: 87, y: 32.6, dir: 'down' },
    { id: 's_nevoa', x: 83, y: 24.6, sign: true },
    { id: 'lis', x: 78.5, y: 15.2, dir: 'down', rival: rv('lis') },
    { id: 'oto', x: 91.5, y: 15.2, dir: 'down', rival: rv('oto') },
    { id: 'neblina', x: 82.3, y: 8.8, dir: 'down', rival: rv('neblina') },
    { id: 'flor', x: 93.8, y: 9.8, dir: 'down' },
    { id: 'vigia2', x: 97.6, y: 14.8, dir: 'left' },
    { id: 'sombra', x: 94.5, y: 22.5, dir: 'down', rival: () => st.ligaWon && !st.beat.sombra },
    { id: 's_coroa', x: 106, y: 14.6, sign: true },
    { id: 'sentinela', x: 115, y: 10.8, dir: 'down' },
    { id: 'bel2', x: 111.5, y: 11, dir: 'down' },
    { id: 'lu', x: 110.8, y: 21.8, dir: 'down', kind: 'shop' },
    { id: 'hotel', x: 122.3, y: 21.8, dir: 'down', look: 'rosa' },
    { id: 'ravi', x: 108.5, y: 26.6, dir: 'down' },
    { id: 'sora', x: 121.5, y: 26.6, dir: 'down' },
    { id: 'ivo', x: 108.5, y: 37.4, dir: 'down' },
    { id: 'elis', x: 121.5, y: 37.4, dir: 'down' },
    { id: 'leandro', x: 119.5, y: 11, dir: 'down' },
    ...houseDefs()
  ].map(d => ({ ...d, look: d.sign ? null : LOOK[d.look || { ze2: 'ze', bel2: 'bel', vigia2: 'vigia' }[d.id] || d.id] }));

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
    syncWorld();
    $('#clock').textContent = (st.qNina === 1 && st.cafeT > 0 ? `Café ${Math.ceil(st.cafeT)}s · ` : '') + (st.qRosa === 1 && st.paoT > 0 ? `Pão ${Math.ceil(st.paoT)}s · ` : '') + (rankOn() ? `nº ${myRank()} · ` : '') + `Dia ${st.day} · ${R.clockText(st.hour)} · ${r ? 'chuva' : isNight() ? 'noite' : sk.night > 0.05 ? (st.hour < 12 ? 'amanhecer' : 'entardecer') : 'sol'}`;
    if (lastRain !== null && r !== lastRain && !force && mode === 'play' && scene === 'world') toast(r ? 'Começou a chover!' : 'A chuva parou.');
    lastRain = r;
  }
  function syncWorld() {
    R.World.setGate('q', !!st.ins.fogareu); R.World.setGate('u', !!st.ins.neblina);
    Object.keys(BAU).forEach(room => R.World.setChest(room, st.baus.includes(room)));
    R.World.show('sombra', isNight() && (st.hour >= 23 || st.hour < 3) && st.ligaWon);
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
    if (rg === 'casa') return; // inside a house: keep the music and the region of the street outside
    if (leftHouse) { leftHouse = false; if (rg === curRegion) return; }
    curRegion = rg;
    if (mode !== 'play' || scene !== 'world') return;
    banner(R.World.REGION[rg]);
    R.Audio.play(MUSIC[rg]);
    if (!st.seen[rg]) { st.seen[rg] = 1; save(); }
  }
  function onPickup(p) {
    if (p.kind === 'selo') {
      if (st.selos.includes(p.id)) return;
      st.selos.push(p.id); R.Audio.sfx(1568, 0.12, 0.07); setTimeout(() => R.Audio.sfx(2093, 0.12, 0.05), 90); save();
      toast(`Selo dourado! ${st.selos.length}/20`); checkAch(); return;
    }
    if (st.balls.includes(p.id)) return;
    st.balls.push(p.id); R.Audio.sfx(1200, 0.12, 0.07); save();
    toast(st.quest ? `Bola da Dona Lurdes! ${st.balls.length}/6` : `Achou uma bola antiga! (${st.balls.length}/6)`);
  }

  // ---------- matches ----------
  // match HUD avatars: the art-pack portrait when the character has one, else the pixel face
  const avatar = look => { const id = Object.keys(LOOK).find(k => LOOK[k] === look); return id && PORTRAIT[id] ? 'assets/hr/' + PORTRAIT[id] + '.png' : look ? R.charCache(look).face : ''; };
  let coinMark = null, bondNote = '';
  function enterMatch(c, cb, music) {
    const story = !c.p2 && !c.cup && !c.quick && c.mode !== 'training', pa = st.partner, team = story && !c.singles && c.partner === PARTNERS[pa];
    if (story) c.pw = st.pwEq.filter(id => POWERS[id]);
    if (team) { const l = bondLv(pa) - 1, p0 = c.partner; c.partner = { ...p0, spd: p0.spd * (1 + 0.025 * Math.min(l, 3)), pow: p0.pow * (1 + 0.025 * Math.min(l, 3)), err: p0.err * (l >= 3 ? 0.7 : l >= 2 ? 0.8 : 1) }; }
    const cb0 = cb;
    cb = res => {
      bondNote = ''; coinMark = story ? st.coins : null;
      if (team && !res.forfeit) {
        const up = addBond(pa, res.win ? 4 : 2);
        if (up) bondNote = `<p class="up">Vínculo com ${NAME[pa]}: nível ${up} · ${BOND_N[up - 1]}!</p><p>${NAME[pa]}: “${BOND_LINE[up - 1]}”</p>` + (up === 5 ? `<p class="up">Novo golpe em dupla: ${SPECS['b_' + pa].n}! Escolha no menu, em Status.</p>` : '');
      }
      cb0(res);
    };
    fade(() => {
      setScene('match'); matchCfg = c;
      $('#av0').src = avatar(c.meLook); $('#av1').src = avatar(c.opp && c.opp[0]);
      document.body.dataset.p2 = c.p2 || c.coop ? '1' : '';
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
      spec: [SPECS[st.spec], rspec(r.id)], hour: id === 'capita' ? 22 : id === 'sombra' ? 0.5 : st.hour, rain: rainNow() && !['arena', 'royal'].includes(r.venue), ...extra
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
    if (coinMark !== null) {
      const got = st.coins - coinMark;
      if (got > 0 && st.pwEq.includes('sorte')) { const extra = Math.round(got * 0.5); st.coins += extra; html += `<p class="xp">Sorte Grande: +${extra} moedas</p>`; }
      html += bondNote; coinMark = null; bondNote = '';
    }
    $('#rTitle').textContent = title; $('#rTitle').className = win ? 'win' : 'lose';
    $('#rBody').innerHTML = html.replace(/\+(\d+) (XP|moedas)/g, '+<span class="cnt" data-to="$1">0</span> $2'); $('#result').hidden = false;
    const t0 = performance.now(), cs = $('#rBody').querySelectorAll('.cnt');
    const tick = () => { const k = Math.min(1, (performance.now() - t0 - 250) / 700); cs.forEach(c => { c.textContent = Math.round(+c.dataset.to * Math.max(0, k)); }); if (k < 1 && !$('#result').hidden) requestAnimationFrame(tick); else if (k >= 1 && cs.length) R.Audio.sfx(1320, 0.08, 0.05); };
    requestAnimationFrame(tick);
    if ($('#rBody .up')) setTimeout(() => { [784, 988, 1175, 1568].forEach((f, i) => setTimeout(() => R.Audio.sfx(f, 0.1, 0.05), i * 90)); }, 950);
    resultCb = () => { $('#result').hidden = true; fade(() => { $('#flash').style.opacity = 0; matchCfg = null; document.body.dataset.p2 = ''; setScene('world'); R.Audio.play(MUSIC[curRegion]); syncBridge(); syncWorld(); hud(); save(); checkAch(); after && after(); }); };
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
    const newPartner = res.win && first && !sOnly && PARTNERS[r.partner] && PARTNERS[r.partner].by === id ? r.partner : null;
    const insig = res.win && ['fogareu', 'neblina'].includes(id) && !st.ins[id];
    if (insig) st.ins[id] = 1;
    if (res.win && id === 'sombra' && !st.inv.includes('eclipse')) giveItem('eclipse');
    showResult(res.win, res.win ? 'Vitória!' : res.forfeit ? 'Desistência' : 'Derrota', `<p>${single ? 'Simples · ' : ''}Placar: <b>${res.games[0]} × ${res.games[1]}</b></p><p class="xp">+${xp} XP · +${coins} moedas</p>` + lvLine(ups, lv0) + (newPartner ? `<p class="up">${NAME[newPartner]} agora pode ser sua dupla!</p>` : '') + (learned ? `<p class="up">Novo especial: ${SPECS[learned].n}!</p>` : '') + (insig ? `<p class="up">Insígnia ${id === 'fogareu' ? 'Brasa' : 'Névoa'} conquistada!</p>` : ''), () => {
      const after = [];
      if (learned) after.push(...say(id, `Gostei de você. Vou te ensinar meu golpe: ${SPECS[learned].n}. Escolha ele no menu, em Status.`));
      if (sOnly && res.win && first) after.push(...say(id, 'No simples não tem onde se esconder. Você mereceu!'));
      if (!res.win && (st.loss[id] || 0) >= 2 && id !== 'treino') after.push(...say(st.partner, 'Tá difícil, né? Treinar na Academia e comprar equipamento na Loja ajuda. No menu dá para mudar a dificuldade também.'));
      if (r.won && res.win && first && !sOnly) after.push(...say(id, ...r.won));
      else if (r.lost && !res.win) after.push(...say(id, ...r.lost));
      else if (id === 'treino') after.push(...say('marta', res.win ? 'Muito bem! Continue assim.' : 'Treino é pra errar. De novo quando quiser!'));
      if (newPartner) after.push(...say(newPartner, `Joguei contra você e curti. Se quiser, fala com ${st.arch ? 'a Dona Rosa, na Pousada,' : 'a Marta'} e eu viro sua dupla!`));
      if (insig) { syncWorld(); after.push({ who: '', text: id === 'fogareu' ? 'A ponte para a Ilha Névoa foi aberta!' : 'A ponte para a Ilha Coroa foi aberta!' }); }
      if (!wasOpen && nowOpen) after.push(...say('guarda', 'Atenção! A ponte para a Arena Ciano está aberta!'));
      if (id === 'otavio' && res.win && first && !sOnly) { st.champ = true; save(); hud(); after.push(...say(st.partner, 'A GENTE CONSEGUIU, TUCA! CAMPEÃS DA COPA CIANO!'), ...say('otavio', 'Campeã... agora você pode entrar no Ranking Mundial. A Locutora Bel, aqui na Arena, cuida das inscrições.', 'E se quiser um desafio de verdade: a leste do mar fica o Arquipélago Solar, onde acontece a Liga Real. O Seu Zé, no cais da praia, conhece o caminho.'), { who: '', text: 'Fim do Ato 1! Começa o Ato 2: o Arquipélago Solar e o Ranking Mundial.' }); }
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
  const COURTS2 = [['hard', 'park', 'Quadra dura · Parque'], ['grass', 'park', 'Grama · Parque'], ['clay', 'meadow', 'Saibro · Lago'], ['sand', 'beach', 'Areia · Praia'], ['peak', 'mountain', 'Pico · Montanha'], ['hard', 'arena', 'Arena Ciano'], ['brasa', 'volcano', 'Brasa · Vulcão'], ['musgo', 'forest', 'Musgo · Névoa'], ['real', 'royal', 'Estádio Coroa']];
  let p2single = false, exPl = 2;
  function start2P(ci) {
    const [surface, venue] = COURTS2[ci], base = { f: 6, v: 6, c: 6, s: 6 };
    mode = 'play'; document.body.dataset.mode = 'play'; $('#title').hidden = true;
    const back2P = () => { mode = 'title'; titleSky = 0; document.body.dataset.mode = 'title'; $('#title').hidden = false; tview = 'main'; tsel = 0; renderTitle(); R.Audio.play('town'); };
    const two = exPl === 2;
    enterMatch({ p2: two, quick: true, singles: p2single, spec: [SPECS.fogo, rspec('p2')], hour: 14, me: base, me2: base, meLook: LOOK.tuca, partnerLook: LOOK.lia, opp: [LOOK.p2, LOOK.p2b],
      names: two ? (p2single ? ['J1 · Tuca', 'J2 · Rubi'] : ['J1 · Tuca e Lia', 'J2 · Rubi e Mel']) : (p2single ? ['Tuca', 'Rubi'] : ['Tuca e Lia', 'Rubi e Mel']), partner: PARTNERS.lia, surface, venue, games: 2,
      ai: two ? { spd: 1, err: 0.05, pow: 1 } : { spd: 0.95 * CUP_DM[cupSet.dif].spd, err: Math.min(0.3, 0.1 * CUP_DM[cupSet.dif].err), pow: 0.97 * CUP_DM[cupSet.dif].pow }, auto: false }, res => {
      if (res.forfeit) return fade(() => { matchCfg = null; document.body.dataset.p2 = ''; setScene('world'); back2P(); });
      showResult(two || res.win, two ? (res.win ? 'Vitória do J1!' : 'Vitória do J2!') : res.win ? 'Vitória!' : 'Derrota', `<p>Placar: <b>${res.games[0]} × ${res.games[1]}</b></p><p>Partida rápida em ${COURTS2[ci][2]}</p>`, back2P);
    }, venue === 'arena' || venue === 'royal' ? 'arena' : 'match');
  }

  // ---------- quick tournament from the title (just for fun: nothing is saved but the trophy count) ----------
  const CUP_ROUND = ['Quartas de final', 'Semifinal', 'Final'], CUP_DIF = ['Fácil', 'Normal', 'Difícil'];
  const CUP_AI = [{ spd: 0.9, err: 0.14, pow: 0.92 }, { spd: 1, err: 0.09, pow: 1 }, { spd: 1.08, err: 0.06, pow: 1.08 }];
  const CUP_DM = [{ spd: 0.92, err: 1.4, pow: 0.95 }, { spd: 1, err: 1, pow: 1 }, { spd: 1.06, err: 0.7, pow: 1.05 }];
  const cupSet = { pl: 1, single: false, dif: 1 };
  let cup = null;
  const cupWins = () => { try { return +localStorage.getItem('rally-cup-wins') || 0; } catch (e) { return 0; } };
  const teamName = (a, b, single) => single ? NAME[a] : `${NAME[a]} e ${NAME[b]}`;
  function newCup() {
    const pairs = Object.values(RIVALS).filter(r => r.order !== undefined && LOOK[r.id] && LOOK[r.partner]).map(r => [r.id, r.partner]);
    for (let i = pairs.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [pairs[i], pairs[j]] = [pairs[j], pairs[i]]; }
    const field = pairs.slice(0, 7);
    const courts = COURTS2.map((c, i) => i).filter(i => COURTS2[i][1] !== 'arena').sort(() => Math.random() - 0.5);
    cup = { ...cupSet, single: cupSet.pl === 2 ? false : cupSet.single, round: 0, field, opp: [field[0], field[1], field[3]], courts: [courts[0], courts[1], COURTS2.findIndex(c => c[1] === 'arena')], res: [] };
    startCupMatch();
  }
  function cupBracket() {
    const me = cup.pl === 2 ? 'J1 e J2' : teamName('tuca', 'lia', cup.single);
    return '<div class="cupB">' + CUP_ROUND.map((r, i) => {
      const o = cup.opp[i], st2 = cup.res[i];
      return `<div class="${i === cup.round && st2 === undefined ? 'now' : st2 ? 'ok' : st2 === false ? 'ko' : ''}"><small>${r}</small><b>${me} × ${teamName(o[0], o[1], cup.single)}</b>${st2 !== undefined ? `<i>${cup.score[i]}</i>` : ''}</div>`;
    }).join('') + '</div>';
  }
  function backTitle() { cup = null; mode = 'title'; titleSky = 0; document.body.dataset.mode = 'title'; $('#title').hidden = false; tview = 'main'; tsel = 0; renderTitle(); R.Audio.play('town'); }
  function startCupMatch() {
    const r = cup.round, [a, b] = cup.opp[r], [surface, venue] = COURTS2[cup.courts[r]], base = { f: 6, v: 6, c: 6, s: 6 };
    const ai = CUP_AI[r], dm = CUP_DM[cup.dif], coop = cup.pl === 2;
    mode = 'play'; document.body.dataset.mode = 'play'; $('#title').hidden = true;
    enterMatch({ p2: false, coop, cup: true, singles: cup.single, spec: [SPECS.fogo, rspec(a)], hour: r === 2 ? 20 : 14, me: base, me2: base, meLook: LOOK.tuca, partnerLook: LOOK.lia, opp: [LOOK[a], LOOK[b]],
      names: [coop ? 'J1 e J2' : teamName('tuca', 'lia', cup.single), teamName(a, b, cup.single)], partner: PARTNERS.lia, surface, venue, games: r === 2 ? 3 : 2,
      ai: { spd: ai.spd * dm.spd, err: Math.min(0.3, ai.err * dm.err), pow: ai.pow * dm.pow }, auto: false }, res => {
      if (res.forfeit) return fade(() => { matchCfg = null; setScene('world'); backTitle(); });
      cup.res[r] = res.win; (cup.score = cup.score || [])[r] = `${res.games[0]} × ${res.games[1]}`;
      if (!res.win) return showResult(false, 'Fim do torneio', `<p>${CUP_ROUND[r]}: ${res.games[0]} × ${res.games[1]}</p>${cupBracket()}<p>Foi por diversão! Tente de novo na tela inicial.</p>`, backTitle);
      if (r === 2) {
        const n = cupWins() + 1; try { localStorage.setItem('rally-cup-wins', n); } catch (e) {}
        return showResult(true, 'Campeões!', `<img class="cupT" src="assets/hr/trophy2.png" alt=""><p>Vocês venceram o Torneio Relâmpago (${CUP_DIF[cup.dif]})!</p>${cupBracket()}<p class="xp">Troféus relâmpago: ${n}</p>`, backTitle);
      }
      cup.round++;
      const [na, nb] = cup.opp[cup.round];
      showResult(true, 'Vitória!', `${cupBracket()}<p>Próxima: <b>${CUP_ROUND[cup.round]}</b> contra ${teamName(na, nb, cup.single)} em ${COURTS2[cup.courts[cup.round]][2]}.</p>`, () => setTimeout(startCupMatch, 450));
    }, venue === 'arena' || venue === 'royal' ? 'arena' : 'match');
  }

  // ---------- menu (tabs) ----------
  let menuOpen = false, msel = 0, tab = 0;
  const TAB_ICO = ['t_status', 't_equip', 't_quest', 't_map', 't_opts', 't_rank', 't_ach', 't_bond'];
  const TABS = ['Status', 'Equipamento', 'Missões', 'Mapa', 'Opções', 'Ranking', 'Conquistas', 'Vínculos'];
  function bar(v, b) { return Array.from({ length: 18 }, (_, j) => `<i class="${j < v ? 'on' : j < v + b ? 'bn' : ''}"></i>`).join(''); }
  const QUAL = { alta: { n: 'Alta', d: 2, max: 1500 }, media: { n: 'Média', d: 1.25, max: 1000 }, baixa: { n: 'Baixa (leve)', d: 0.66, max: 540 } };
  let qual = (() => { try { const v = localStorage.getItem('rally-q'); return QUAL[v] ? v : 'alta'; } catch (e) { return 'alta'; } })();
  function renderMenu() {
    $('#mStore').appendChild($('#mOpts')); // options row lives in a hidden store between renders
    $('#mTabs').innerHTML = TABS.map((t, i) => `<button class="${i === tab ? 'sel' : ''}" data-t="${i}"><img class="tico" src="assets/hr/${TAB_ICO[i]}.png" alt="">${t}</button>`).join('');
    $('#mTabs').querySelectorAll('button').forEach(b => b.addEventListener('click', () => { tab = +b.dataset.t; msel = 0; renderMenu(); }));
    $('#mLvl').textContent = 'Nv ' + st.lv; $('#mXp').style.width = Math.min(100, st.xp / need(st.lv) * 100) + '%';
    $('#mLv').textContent = `${st.xp}/${need(st.lv)} XP · ${st.coins} moedas · ${st.wins} vitórias em ${st.matches} partidas`;
    const body = $('#mBody');
    if (tab === 0) {
      body.innerHTML = `<div id="mPts">${st.pts ? `Pontos livres: ${st.pts}` : 'Sem pontos livres. Jogue para subir de nível.'}</div>` +
        STATS.map(([k, n, d], i) => { const b = bonus(k); return `<div class="stat${i === msel ? ' sel' : ''}"><div><b>${n}${b ? ` <em>${b > 0 ? '+' : ''}${b}</em>` : ''}</b><small>${d}</small></div><div class="bar">${bar(st[k], Math.max(0, b))}</div><button data-k="${k}" ${st.pts && st[k] < CAP ? '' : 'disabled'} aria-label="Aumentar ${n}">+</button></div>`; }).join('') +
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
        own.forEach(id => rows.push(`<div class="item${st.eq[slot] === id ? ' on' : ''}"><img class="ico" src="assets/hr/e_${slot}.png" alt=""><div><b>${ITEMS[id].n}</b><small>${ITEMS[id].d}</small></div><button data-id="${id}">${st.eq[slot] === id ? 'Tirar' : 'Equipar'}</button></div>`));
      });
      const slots = pwSlots();
      rows.push(`<h3>Poderes · ${st.pwEq.length} de ${slots} equipados</h3>`);
      if (!st.pw.length) rows.push('<p class="note">Nenhum ainda. Compre na Loja, na opção Poderes.</p>');
      st.pw.forEach(id => { const on = st.pwEq.includes(id), full = !on && st.pwEq.length >= slots; rows.push(`<div class="item${on ? ' on' : ''}"><img class="ico" src="assets/hr/${ICON[id]}.png" alt=""><div><b>${POWERS[id].n}</b><small>${POWERS[id].d}</small></div><button data-pw="${id}" ${full ? 'disabled' : ''}>${on ? 'Tirar' : full ? 'Cheio' : 'Equipar'}</button></div>`); });
      if (st.pw.length) rows.push(`<p class="note">${slots < 4 ? 'Mais encaixes: vínculo nível 3 com alguém (+1) e nível 5 (+1).' : 'Todos os 4 encaixes liberados!'}</p>`);
      body.innerHTML = rows.join('');
      body.querySelectorAll('[data-pw]').forEach(b => b.addEventListener('click', () => { const id = b.dataset.pw; st.pwEq = st.pwEq.includes(id) ? st.pwEq.filter(x => x !== id) : st.pwEq.concat(id).slice(0, pwSlots()); R.Audio.sfx(990, 0.05); save(); renderMenu(); }));
      body.querySelectorAll('.item button[data-id]').forEach(b => b.addEventListener('click', () => { const it = ITEMS[b.dataset.id]; st.eq[it.slot] = st.eq[it.slot] === b.dataset.id ? null : b.dataset.id; R.Audio.sfx(990, 0.05); save(); renderMenu(); }));
    } else if (tab === 2) {
      body.innerHTML = '<h3>Circuito Ciano</h3><ol id="mRiv">' + ALL.concat(st.qZe >= 2 ? ['capita'] : []).map(k => `<li class="${st.beat[k] ? 'ok' : rivalReady(k) ? 'next' : ''}"><span>${NAME[k]}</span><small>${k === 'capita' ? (st.capita ? 'vencida' : 'só à noite, na praia') : st.beat[k] ? 'vencido' + (st.single[k] ? ' · simples também' : '') : rivalReady(k) ? 'próximo desafio' : 'bloqueado'} · ${R.Match.SURF[RIVALS[k].surface].name}</small></li>`).join('') + '</ol>' +
        `<h3>Bolas da Dona Lurdes</h3><p class="note">${st.quest === 2 ? 'Concluída! Você ganhou os Tênis Nuvem.' : st.quest === 1 ? `Achadas: ${st.balls.length} de 6. Leve todas para a casa dela, ao lado da Academia.` : st.balls.length ? `Você achou ${st.balls.length} bolas antigas. Quem será a dona?` : 'Converse com a Dona Lurdes, na casinha roxa ao lado da Academia.'}</p>` +
        `<h3>Café quentinho</h3><p class="note">${st.qNina === 2 ? 'Concluída! Você ganhou o Boné da Nina.' : st.qNina === 1 ? (st.cafeT > 0 ? `Entregues: ${st.cafe.length} de 3 (Marta, Guarda Rui, Velho Tomé). Corra!` : st.cafe.length >= 3 ? 'Todos entregues! Volte à Nina.' : 'O café esfriou. Fale com a Nina para tentar de novo.') : 'A Nina, do Café, está precisando de ajuda.'}</p>` +
        `<h3>O barco do Seu Zé</h3><p class="note">${st.qZe >= 2 ? (st.capita ? 'Concluída! E você venceu a Capitã Maré.' : 'Barco consertado! À noite, a Capitã Maré joga na quadra de areia.') : st.qZe === 1 ? `Leve ${[!st.ze.corda && 'a corda (Velho Tomé)', !st.ze.tinta && 'a tinta (Dona Cida)'].filter(Boolean).join(' e ') || 'tudo de volta ao Seu Zé'}.` : 'O Seu Zé, no fim do cais da praia, parece preocupado.'}</p>` +
        `<h3>Torneio de Simples</h3><p class="note">${st.cupWon ? 'Campeã!' : st.champ ? `Rodada ${st.cup + 1} de 3. Fale com o Otávio na Arena.` : 'Abre depois que você vencer a Copa Ciano.'}</p>` +
        `<h3>Baús das casas</h3><p class="note">${st.baus.length} de ${Object.keys(BAU).length} abertos (Vila: ${vilaBaus()} de ${VILA.length}). ${st.dina >= 3 ? 'A Vovó Dina já te deu todos os presentes.' : st.dina ? 'Conte para a Vovó Dina, na casa da Dona Lurdes.' : 'Encoste na porta de uma casa para entrar.'}</p>` +
        `<h3>Treino de alvos</h3><p class="note">Recorde: ${st.train} de 15. ${st.train >= 8 ? 'Prêmio conquistado!' : 'Passe de 8 para ganhar 40 moedas.'}</p>` +
        (st.champ ? '<h3>Arquipélago Solar</h3><ol id="mRiv">' + ACT2.concat(st.ligaWon ? ['sombra'] : []).map(k => `<li class="${st.beat[k] ? 'ok' : rivalReady(k) ? 'next' : ''}"><span>${NAME[k]}</span><small>${st.beat[k] ? 'vencido' : rivalReady(k) ? (k === 'sombra' ? 'Ilha Névoa, à meia-noite' : 'próximo desafio') : 'bloqueado'} · ${R.Match.SURF[RIVALS[k].surface].name}</small></li>`).join('') +
          `<li class="${st.ligaWon ? 'ok' : Object.keys(st.ins).length === 2 ? 'next' : ''}"><span>Liga Real</span><small>${st.ligaWon ? 'campeã!' : Object.keys(st.ins).length === 2 ? (myRank() <= 30 ? `partida ${st.liga + 1} de 5 · fale com a Sentinela` : `precisa estar no Top 30 (você é nº ${myRank()})`) : 'precisa das 2 insígnias'}</small></li></ol>` +
          `<p class="note">${st.arch ? '' : 'O Seu Zé, no cais da Praia Coral, leva você até lá. '}</p>` +
          `<h3>Pães da Dona Rosa</h3><p class="note">${st.qRosa === 2 ? 'Concluída! Você ganhou o Avental da Rosa.' : st.qRosa === 1 ? (st.paoT > 0 ? `Entregues: ${st.pao.length} de 3 (Mestre Fogaréu, Seu Toninho, Gael). Corra!` : st.pao.length >= 3 ? 'Todos entregues! Volte à Dona Rosa.' : 'Os pães esfriaram. Fale com a Dona Rosa.') : 'A Dona Rosa, da Pousada na Ilha Brasa, precisa de ajuda.'}</p>` +
          `<h3>Chá da Dona Flor</h3><p class="note">${st.qFlor === 2 ? 'Concluída! Você ganhou os Tênis Névoa.' : st.qFlor === 1 ? `Leve ${[!st.flor.folha && 'a folha (Sábia Neblina)', !st.flor.mel && 'o mel (Dona Rosa)'].filter(Boolean).join(' e ') || 'tudo para a Dona Flor'}.` : 'A Dona Flor, da Casa de Chá na Ilha Névoa, quer conversar.'}</p>` +
          `<h3>Autógrafos do Pepe</h3><p class="note">${st.qPepe === 2 ? 'Concluída! Você ganhou a Raquete Autografada.' : st.qPepe === 1 ? `Autógrafos: ${st.autog.length} de 5 (Pipo, Kenji, Iara, Gael, Oto). Fale com cada um.` : 'O Pepe, um menino de Porto Brasa, é seu fã.'}</p>` +
          `<h3>Selos dourados</h3><p class="note">${st.selos.length} de 20. A Madame Lu, da Boutique na Ilha Coroa, troca selos por prêmios.</p>` : '');
    } else if (tab === 4) {
      body.innerHTML = '<h3>Opções</h3>';
      body.appendChild($('#mOpts'));
    } else if (tab === 5) {
      if (!rankOn()) body.innerHTML = '<h3>Ranking Mundial</h3><p class="note">Abre depois que você vencer a Copa Ciano. A Locutora Bel fica na porta da Arena.</p>';
      else {
        const me = myPts(), rk = myRank();
        const all = Array.from({ length: 99 }, (_, i) => ({ n: pro(i + 1).name, p: aiPts(i + 1) }));
        all.splice(rk - 1, 0, { n: 'Tuca', p: me, me: true });
        const rows = all.slice(0, 10).map((e, i) => `<li class="${e.me ? 'ok' : ''}"><span>${i + 1}. ${e.n}</span><small>${e.p} pts</small></li>`);
        if (rk > 10) rows.push(`<li class="ok"><span>${rk}. Tuca</span><small>${me} pts</small></li>`);
        body.innerHTML = `<h3>Ranking Mundial</h3><p class="note">Você: nº ${rk} · ${me} pontos (soma dos últimos 12 torneios) · melhor posição: nº ${st.best}</p><ol id="mRiv">${rows.join('')}</ol>` +
          `<h3>Torneios</h3><ol id="mRiv">${TOURS.map(t => `<li class="${st.titles[t.id] ? 'ok' : tourOpen(t) ? 'next' : ''}"><span>${t.n}</span><small>${TIERS[t.t].n} · ${R.Match.SURF[t.surface].name}${t.dbl ? ' · duplas' : ''} · ${st.titles[t.id] ? `${st.titles[t.id]} título${st.titles[t.id] > 1 ? 's' : ''}` : tourOpen(t) ? 'aberto' : t.arch && !st.arch ? 'visite o Arquipélago' : `até o nº ${TIERS[t.t].need}`}</small></li>`).join('')}</ol>` +
          `<p class="note">Inscrições com a Locutora Bel: na porta da Arena Ciano ou no Estádio Coroa.</p>`;
      }
    } else if (tab === 7) {
      const gifts = Object.keys(GIFTS).filter(g => st.gifts[g] > 0);
      body.innerHTML = `<p class="note">Jogar em dupla aumenta o vínculo (+4 na vitória, +2 na derrota). Presentes da Loja também. ${gifts.length ? 'Seus presentes: ' + gifts.map(g => `${GIFTS[g].n} ×${st.gifts[g]}`).join(', ') + '.' : 'Você não tem presentes.'}</p>` +
        unlockedPartners().map(k => {
          const lv = bondLv(k), pts = bondPts(k), next = BOND[lv], pc = lv >= 5 ? 100 : Math.round((pts - BOND[lv - 1]) / (next - BOND[lv - 1]) * 100);
          const perks = BOND_D.slice(1, lv).filter(Boolean).join(' · ');
          return `<div class="item bond${st.partner === k ? ' on' : ''}"><img class="bface" src="${avatar(LOOK[k])}" alt=""><div><b>${NAME[k]} · nível ${lv}</b><span class="hearts" aria-label="${lv} de 5">${'♥'.repeat(lv)}<s>${'♥'.repeat(5 - lv)}</s></span><small>${BOND_N[lv - 1]}${st.partner === k ? ' · sua dupla' : ''} · ${lv >= 5 ? 'vínculo máximo' : `${pts}/${next} para o nível ${lv + 1}`}</small><i class="bbar"><i style="width:${pc}%"></i></i><small>${perks || 'Próximo: ' + BOND_D[1]}${lv < 5 && perks ? ' · próximo: ' + BOND_D[lv] : ''}</small></div>` +
            `<span class="gifts">${gifts.map(g => `<button data-gift="${g}" data-to="${k}" ${lv >= 5 ? 'disabled' : ''} aria-label="Dar ${GIFTS[g].n} para ${NAME[k]}"><img class="ico s" src="assets/hr/${ICON[g]}.png" alt="">${GIFTS[g].n.split(' ')[0]}</button>`).join('')}</span></div>`;
        }).join('') + '<p class="note">Troque de dupla com a Treinadora Marta ou com a Dona Rosa, na Pousada.</p>';
      body.querySelectorAll('[data-gift]').forEach(b => b.addEventListener('click', () => {
        const g = b.dataset.gift, k = b.dataset.to; if (!(st.gifts[g] > 0)) return;
        st.gifts[g]--; const up = addBond(k, GIFTS[g].b); save(); R.Audio.sfx(1175, 0.08, 0.05);
        toast(up ? `${NAME[k]}: vínculo nível ${up}! ${BOND_LINE[up - 1]}` : `${NAME[k]} adorou o ${GIFTS[g].n.toLowerCase()}! +${GIFTS[g].b} de vínculo`);
        renderMenu();
      }));
    } else if (tab === 6) {
      const n = ACH.filter(a => st.ach[a[0]]).length;
      body.innerHTML = `<h3>Conquistas: ${n} de ${ACH.length}</h3><ol id="mRiv">${ACH.map(([id, nm, d, c]) => `<li class="${st.ach[id] ? 'ok' : ''}"><span>${st.ach[id] ? '★ ' : ''}${id === 'sombra' && !st.ach[id] ? '???' : nm}</span><small>${d} · ${c} moedas</small></li>`).join('')}</ol>`;
    } else {
      // inside a house the map shows its door
      const pl = R.World.inside() ? (B => ({ x: B.x + B.w / 2, y: B.y + B.h }))(Object.values(R.World.ROOM).find(r => Math.abs(R.World.player.x - r.ox - r.rw / 2) < 12).B) : R.World.player;
      const x0 = pl.x >= 64 ? 64 : 0, mx = x => ((x - x0) / 64) * 100, inMap = x => x >= x0 && x < x0 + 64;
      const marks = ALL.concat(ACT2).filter(k => rivalReady(k) && !st.beat[k] && st.intro).map(k => R.World.npc(k)).filter(n => n && !n.hidden && inMap(n.x));
      body.innerHTML = `<div class="map"><img src="${R.World.minimap()}" alt="Mapa da região" style="margin-left:${x0 ? -100 : 0}%"><i class="me" style="left:${mx(pl.x)}%;top:${(pl.y / R.World.H) * 100}%"></i>${marks.map(n => `<i class="rv" style="left:${mx(n.x)}%;top:${(n.y / R.World.H) * 100}%"></i>`).join('')}</div><p class="note">Amarelo: você · Vermelho: próximo rival · ${R.World.REGION[curRegion]}${x0 ? ' · Arquipélago Solar' : ''}</p>`;
    }
    $('#mMute').textContent = 'Som: ' + (R.Audio.muted ? 'desligado' : 'ligado');
    $('#mAuto').textContent = 'Golpe automático: ' + (st.auto ? 'ligado' : 'desligado');
    $('#mCam').textContent = 'Câmera da quadra: ' + R.Match.CAMS[R.Match.cam].n;
    $('#mQual').textContent = 'Qualidade: ' + QUAL[qual].n;
    $('#mBuzz').textContent = 'Vibração: ' + (R.haptics ? 'ligada' : 'desligada'); $('#mBuzz').hidden = !navigator.vibrate;
  }
  function addStat(k) { if (st.pts > 0 && st[k] < CAP) { st[k]++; st.pts--; R.Audio.sfx(990, 0.06); save(); hud(); renderMenu(); } }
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
  $('#mQual').addEventListener('click', () => { const ks = Object.keys(QUAL); qual = ks[(ks.indexOf(qual) + 1) % ks.length]; try { localStorage.setItem('rally-q', qual); } catch (e) {} fit(); R.Audio.sfx(560, 0.05); renderMenu(); });
  $('#mBuzz').addEventListener('click', () => { R.haptics = !R.haptics; try { localStorage.setItem('rally-haptics', R.haptics ? '1' : '0'); } catch (e) {} R.buzz(30); renderMenu(); });
  $('#mAuto').addEventListener('click', () => { st.auto = !st.auto; save(); renderMenu(); });
  $('#mReset').addEventListener('click', () => { if ($('#mReset').dataset.sure) { try { localStorage.removeItem(SAVE); } catch (e) {} location.reload(); } else { $('#mReset').dataset.sure = 1; $('#mReset').textContent = 'Confirmar: apagar progresso'; } });
  $('#menuBtn').addEventListener('click', () => { R.Audio.init(); if (mode === 'play' && scene === 'world' && !D.open) menuOpen ? closeMenu() : openMenu(); });

  // ---------- title ----------
  let tsel = 0, tview = 'main';
  function titleOpts() {
    if (tview === '2p') return [['xpl', exPl === 2 ? 'Jogadores: 2 · J1 × J2' : 'Jogadores: 1 · contra CPU'], ['mode', p2single ? 'Modo: Simples 1×1' : 'Modo: Duplas']].concat(exPl === 1 ? [['cdif', 'Nível: ' + CUP_DIF[cupSet.dif]]] : [], COURTS2.map((c, i) => [i, c[2]]), [['back', 'Voltar']]);
    if (tview === 'cup') return [['cpl', cupSet.pl === 2 ? 'Jogadores: 2 (juntos)' : 'Jogadores: 1']].concat(cupSet.pl === 1 ? [['cmode', cupSet.single ? 'Modo: Simples' : 'Modo: Duplas']] : [], [['cdif', 'Nível: ' + CUP_DIF[cupSet.dif]], ['cgo', 'Começar torneio'], ['back', 'Voltar']]);
    return (hasSave() ? [['cont', 'Continuar'], ['new', 'Novo jogo']] : [['new', 'Novo jogo']]).concat([['cup', 'Torneio Relâmpago'], ['2p', 'Partida rápida']]);
  }
  function renderTitle() {
    $('#tSub').textContent = tview === '2p' ? 'Partida rápida · escolha a quadra' : tview === 'cup' ? `Só por diversão · 3 partidas${cupWins() ? ` · troféus: ${cupWins()}` : ''}` : 'Circuito Ciano · Arquipélago Solar';
    $('#tOpts').innerHTML = titleOpts().map(([v, t], i) => `<button class="${i === tsel ? 'sel' : ''}" data-v="${v}">${t}</button>`).join('');
    $('#tOpts').querySelectorAll('button').forEach((b, i) => b.addEventListener('click', () => { tsel = i; titlePress('a'); }));
    $('#tKeys').innerHTML = (tview === '2p' && exPl === 2) || (tview === 'cup' && cupSet.pl === 2) ? '<b>J1</b> WASD · F topspin · G slice · H balão · R mergulho<br><b>J2</b> setas · K topspin · L slice · O balão · P mergulho' : '<b>Setas/WASD</b> andar · <b>J</b> ou <b>Espaço</b> A · <b>K</b> B · <b>L</b> balão · <b>V</b> mergulho · <b>Esc</b> menu';
  }
  function titlePress(k) {
    const o = titleOpts();
    if (k === 'u') { tsel = (tsel + o.length - 1) % o.length; renderTitle(); return; }
    if (k === 'd') { tsel = (tsel + 1) % o.length; renderTitle(); return; }
    if (k === 'b' && tview !== 'main') { tview = 'main'; tsel = 0; renderTitle(); return; }
    if (k !== 'a') return;
    R.Audio.init();
    const v = o[tsel][0];
    if (v === '2p' || v === 'cup') { tview = v; tsel = 0; renderTitle(); return; }
    if (v === 'xpl') { exPl = exPl === 1 ? 2 : 1; renderTitle(); return; }
    if (v === 'cpl') { cupSet.pl = cupSet.pl === 1 ? 2 : 1; renderTitle(); return; }
    if (v === 'cmode') { cupSet.single = !cupSet.single; renderTitle(); return; }
    if (v === 'cdif') { cupSet.dif = (cupSet.dif + 1) % 3; renderTitle(); return; }
    if (v === 'cgo') return newCup();
    if (v === 'back') { tview = 'main'; tsel = 0; renderTitle(); return; }
    if (v === 'mode') { p2single = !p2single; renderTitle(); return; }
    if (typeof v === 'number') return start2P(v);
    if (v === 'new') { try { localStorage.removeItem(SAVE); } catch (e) {} st = fresh(); }
    else st = load() || fresh();
    campaign = true;
    fade(() => {
      mode = 'play'; document.body.dataset.mode = 'play'; $('#title').hidden = true; setScene('world');
      R.World.setPartner(LOOK[st.partner] || LOOK.lia); R.World.setTaken(st.balls.concat(st.selos));
      R.World.place(st.x, st.y, st.dir); syncBridge(); syncWorld(); hud(); checkAch(); lastRain = null; applySky(true);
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
      if (k === 'menu') { psel = 0; renderPause(); return R.Match.setPause(!R.Match.paused); }
      if (R.Match.paused) return pausePress(k);
      R.Match.press(k, who);
    }
  }
  // pause overlay in matches: A continues, B (or the button) gives up
  let psel = 0;
  const CAM_ORDER = ['flat', 'alta', 'perto', 'tv'];
  function setCam(m) { R.Match.setCam(m); try { localStorage.setItem('rally-cam', m); } catch (e) {} document.querySelectorAll('#camBar button').forEach(b => b.classList.toggle('on', b.dataset.cam === R.Match.cam)); }
  document.querySelectorAll('#camBar button').forEach(b => b.addEventListener('click', e => { e.stopPropagation(); R.Audio.init(); setCam(b.dataset.cam); R.Audio.sfx(560, 0.05); if (R.Match.paused) renderPause(); b.blur(); }));
  function cycleCam() { const i = CAM_ORDER.indexOf(R.Match.cam); setCam(CAM_ORDER[(i + 1) % CAM_ORDER.length]); R.Audio.sfx(560, 0.05); renderPause(); }
  setCam((() => { try { return localStorage.getItem('rally-cam') || 'flat'; } catch (e) { return 'flat'; } })());
  function pausePress(k) {
    if (k === 'u' || k === 'd') { psel = (psel + (k === 'd' ? 1 : 2)) % 3; renderPause(); return; }
    if (k === 'l' || k === 'r') { if (psel === 1) cycleCam(); return; }
    if (k === 'a') return psel === 2 ? R.Match.forfeit() : psel === 1 ? cycleCam() : R.Match.setPause(false);
    if (k === 'b') R.Match.setPause(false);
  }
  function renderPause() { $('#pCam').textContent = 'Câmera: ' + R.Match.CAMS[R.Match.cam].n; $('#pause').querySelectorAll('button').forEach((b, i) => b.classList.toggle('sel', i === psel)); }
  $('#result').addEventListener('click', () => { if (busy || !resultCb) return; const c = resultCb; resultCb = null; c(); });
  $('#pResume').addEventListener('click', () => R.Match.setPause(false));
  $('#pQuit').addEventListener('click', () => R.Match.forfeit());
  $('#pCam').addEventListener('click', () => { psel = 1; cycleCam(); });
  $('#mCam').addEventListener('click', () => { const i = CAM_ORDER.indexOf(R.Match.cam); setCam(CAM_ORDER[(i + 1) % CAM_ORDER.length]); renderMenu(); });
  $('#pauseBtn').addEventListener('click', () => { R.Audio.init(); if (scene === 'match' && !busy) { psel = 0; renderPause(); R.Match.setPause(!R.Match.paused); } });
  // phone switched apps / tab hidden: pause the match and save
  document.addEventListener('visibilitychange', () => { if (document.hidden) { if (mode === 'play') save(); if (scene === 'match' && !R.Match.paused) R.Match.setPause(true); } });
  function release(k, who = 1) { if (mode === 'play' && scene === 'match') R.Match.release(k, who); }

  // ---------- render loop ----------
  const cv = $('#gl'), stage = $('#stage');
  const renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: false });
  renderer.setPixelRatio(1);
  // installed on an iPhone, the page can come up shorter than the screen (a dark strip under the controls): use the real height
  const app = navigator.standalone || matchMedia('(display-mode:standalone),(display-mode:fullscreen)').matches;
  function appH() {
    if (!app) return;
    const a = Math.max(screen.width, screen.height), b = Math.min(screen.width, screen.height), full = innerHeight > innerWidth ? a : b, gap = full - innerHeight;
    stage.style.height = navigator.standalone && gap > 0 && gap < 110 ? full + 'px' : '';
    stage.style.bottom = stage.style.height ? 'auto' : '';
  }
  appH(); addEventListener('resize', appH); addEventListener('orientationchange', () => setTimeout(appH, 300));
  function fit() {
    const w = cv.clientWidth || stage.clientWidth, h = cv.clientHeight || stage.clientHeight;
    if (!w || !h) return;
    // render near the screen's real pixel density so the hand-drawn sprites stay sharp; lower levels for weak phones
    const q = QUAL[qual], dpr = Math.min(window.devicePixelRatio || 1, q.d);
    const ih = Math.round(Math.min(R.clamp(h * dpr, 280, q.max), Math.floor(q.max * 1.6 * h / w)));
    renderer.setSize(Math.round(ih * w / h), ih, false);
    R.World.fit(w / h); R.Match.fit(w / h);
  }
  const fitObs = new ResizeObserver(fit); fitObs.observe(stage); fitObs.observe(cv);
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
          if (st.qRosa === 1 && st.paoT > 0) { st.paoT -= DT; if (st.paoT <= 0) { st.paoT = 0; if (st.pao.length < 3) toast('Os pães esfriaram... Volte à Dona Rosa.'); } }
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
    R.World.init(LOOK.tuca, LOOK.lia, NPCS, BALLS.concat(SELOS), { region: onRegion, pickup: onPickup, door: onDoor });
    R.World.show('capita', false);
    $('#hudFace').src = avatar(LOOK.tuca);
    $('#load').remove();
    fit(); setScene('world'); renderTitle(); hud();
    requestAnimationFrame(frame);
  }
  // installable app: offline cache when served from a real web address (not inside the artifact viewer)
  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol) && window.top === window) navigator.serviceWorker.register('sw.js').catch(() => {});
  window.claude?.hot?.snapshot?.(() => ({ st }));
  window.claude?.hot?.ready ? window.claude.hot.ready(start) : start(window.claude?.hot?.data ?? {});
  $('#cast').innerHTML = ['tuca', 'lia', 'pipo', 'bia', 'kenji', 'iara', 'otavio', 'gael', 'jade', 'sora', 'leandro', 'oto'].map(p => `<img src="assets/chars/${p}_f.png" alt="">`).join('');
  RP.debug = { talk: id => TALK[id](), get st() { return st; }, startMatch, startTraining, start2P, press, release, get scene() { return scene; }, get mode() { return mode; }, openMenu, closeMenu, set tab(v) { tab = v; renderMenu(); }, travel, myRank, myPts, pro, TOURS, startTour, startLiga, checkAch, syncWorld };
}
