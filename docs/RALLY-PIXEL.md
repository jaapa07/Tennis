# Rally Pixel: Circuito Ciano

Documento de referências e de design do jogo.

**Rally Pixel** é um RPG de tênis em 2.5D feito em **three.js**. Você anda pela Vila Raquete, conversa com os moradores, desafia duplas rivais e ganha XP e níveis até a final na Arena Ciano. O mundo e as quadras são 3D; os personagens são pixel art (billboards) dentro da cena.

> O jogo é **original**. Ele se inspira em mecânicas do gênero (tênis arcade + RPG portátil). Não usa personagens, nomes, arte, logotipos nem músicas de nenhum jogo existente.

---

## 1. Referência principal: Mario Tennis (Game Boy Color, 2000)

| Item | O que encontramos |
|---|---|
| Desenvolvedora / editora | Camelot / Nintendo |
| Diferencial | Modo história com RPG ("Mario Tour"), que não existe na versão de N64 |
| Estrutura | O jogador escolhe um novato, anda pela academia e arredores, conversa com personagens, desafia rivais, ganha XP e sobe atributos até enfrentar o campeão |
| Recepção | A crítica destaca a "sensação" do tênis e a satisfação de evoluir o personagem por XP |
| Visual (da captura enviada) | Quadra vista de cima levemente inclinada, quadra dura azul-ciano, linhas brancas, logo no chão nas duas metades, duplas, sprites com contorno escuro |

### Sistema de golpes da família (versão de N64, mesma época)

| Golpe | Comportamento |
|---|---|
| Topspin | Golpe básico, arco alto, fica mais forte com dois toques |
| Slice | Trajetória baixa, quica pouco |
| Balão (lob) | Passa por cima de quem está na rede |
| Curtinha (drop) | Cai logo depois da rede |
| Golpe carregado | Segurar o botão antes da bola chegar |
| Smash no ponto marcado | Balão fraco marca no chão onde a bola cai; quem ataca dali bate mais forte |

## 2. Outras referências do gênero

| Jogo | Plataforma / ano | O que interessa |
|---|---|---|
| Tennis | NES, 1984 | Base do gênero: vista de cima, controle simples |
| Smash Tennis / Super Family Tennis (Namco) | SNES, 1993 | Arcade de duplas vista de cima |
| Tennis Ace | Master System | Vista de cima nítida, duplas cooperativas |
| Virtua Tennis (Sega) | Arcade/Dreamcast, 1999 | Base do tênis arcade 3D: posicionamento e "timing" |
| World Court Tennis | PC Engine | Partida arcade + modo aventura, parecido com o RPG do GBC |

## 3. O que levamos e o que não levamos

- **Levamos (mecânicas do gênero):**
  - mundo para explorar e rivais para desafiar;
  - XP, níveis e atributos;
  - duplas em quadras com pisos diferentes;
  - topspin, slice, balão e curtinha;
  - golpe carregado;
  - marcador de quique e zona de smash;
  - placar real de tênis.
- **Não levamos:** personagens, nomes, sprites, logos, músicas, mapas ou telas de qualquer jogo existente.

---

## 4. O jogo

### História
Tuca acabou de entrar na **Academia Maré**, na **Vila Raquete**. Este ano a **Copa Ciano** acontece na Arena, do outro lado do rio. Só disputa a final quem vencer os quatro rivais da vila. A dupla de Tuca é a Lia, que joga na rede e segue Tuca pela vila.

### Mapa: Vila Raquete (40 × 32 tiles)

| Lugar | O que tem |
|---|---|
| Academia Maré (oeste) | Treinadora Marta: introdução, dicas e treino amistoso |
| Quadra do parque (sudoeste) | Pipo e Nino, rival 1 (quadra dura) |
| Praça da fonte (centro) | Duda e Zara, rival 2 (grama), e o menino Caio |
| Lago (sudeste) | Kenji e Rafa, rival 3 (saibro) |
| Café (leste) | Bia Faísca e Téo, rival 4 (quadra dura, melhor de 5), e a Nina |
| Ponte sobre o rio | Guarda Rui: libera a passagem depois dos 4 rivais |
| Arena Ciano (norte) | Otávio Trovão e Vera, a final com torcida |

### Progressão
- XP por partida. A primeira vitória sobre um rival vale o XP cheio, a revanche vale 40% e a derrota vale 25%.

  | Rival | XP |
  |---|---|
  | Treino | 20 |
  | Pipo | 45 |
  | Duda | 70 |
  | Kenji | 100 |
  | Bia | 140 |
  | Otávio | 260 |

- O nível N precisa de `40 + 30 × N` XP. Cada nível dá **+3 pontos** para distribuir no menu (Esc).
- Rivais em ordem: cada um só aceita o desafio depois que você vence o anterior.
- O progresso é salvo no navegador (`localStorage`, chave `rally-rpg-1`).

### Atributos (1 a 10, começam em 3)

| Atributo | Efeito na quadra |
|---|---|
| Força | Velocidade dos golpes: ×(0,88 + 0,035·F) |
| Velocidade | Velocidade de corrida: 4,4 + 0,15·V m/s |
| Controle | Dispersão da mira (0,75 − 0,06·C m) e alcance da raquete (1,3 + 0,035·C m) |
| Saque | Velocidade do saque: (17 + 0,8·S) m/s, e precisão quando o tempo do saque não é perfeito |

### Rivais (IA)

| Dupla | Piso | Games para vencer | Velocidade | Erro | Força |
|---|---|---|---|---|---|
| Marta e Bento (treino) | Dura | 1 | 0,75 | 20% | 0,85 |
| Pipo e Nino | Dura | 2 | 0,82 | 17% | 0,90 |
| Duda e Zara | Grama | 2 | 0,90 | 13% | 0,97 |
| Kenji e Rafa | Saibro | 2 | 0,98 | 10% | 1,02 |
| Bia e Téo | Dura | 3 | 1,05 | 7,5% | 1,08 |
| Otávio e Vera | Dura (Arena) | 3 | 1,12 | 5% | 1,14 |

### Pisos

| Piso | Quique | Velocidade mantida | Visual |
|---|---|---|---|
| Dura | 1,0× | 1,0× | Ciano |
| Saibro | 1,12× (alto) | 0,86× (lento) | Laranja, levanta poeira |
| Grama | 0,80× (baixo) | 1,05× (rápido) | Verde com faixas de corte |

### Controles

| Ação | Teclado | Toque |
|---|---|---|
| Andar / mover | Setas ou WASD | D-pad |
| Falar / topspin / confirmar | J, Espaço, Z ou Enter | A |
| Correr (vila) / slice | Shift (vila); K ou X | B |
| Balão | L ou C | Balão |
| Menu | Esc, M ou Tab | botão Menu |

- **Mirar:** a direção na hora do golpe escolhe o lado (← →) e a profundidade (↑ fundo, ↓ curto). Slice com ↓ vira curtinha.
- **Carregar:** segure o botão antes da bola chegar. O personagem pisca, solta faíscas e anda mais devagar.
- **Saque:** A ou B lança a bola. Aperte de novo no ponto mais alto para um saque forte e preciso.
- **Golpe automático:** opção no menu, para quem quer só explorar a história.

### Regras
- Pontos: 0, 15, 30, 40, Iguais, Vantagem.
- Saque em diagonal no quadrado de serviço. Duas faltas seguidas são dupla falta.
- Valem os corredores de duplas.
- A devolução do saque precisa esperar o quique.

## 5. Visual e áudio
- **Pixel art procedural:** personagens 24×32 com sombreado de luz e sombra e contorno automático, em quatro direções com passos de caminhada, mais quadros com raquete e golpe para a partida. Tudo é gerado em código (`DataTexture`, filtro *nearest*), sem imagens externas.
- **Vila 2.5D:** o chão é uma textura pixelada desenhada tile a tile (grama com flores, terra, pedra, água com espuma e brilho animado, ponte de madeira). Prédios 3D com fachadas pixeladas e placas, telhados, fonte com jatos d'água, lampiões, cercas vivas, bandeiras ao vento e árvores em billboard.
- **Quadras:** três pisos com textura própria. O parque tem cercas e árvores; a arena tem arquibancadas com torcida que pula a cada ponto.
- **Efeitos:**
  - rastro da bola na cor do golpe;
  - faíscas no impacto;
  - poeira no saibro;
  - bola que achata ao quicar;
  - tremor de câmera no smash;
  - sombras pontilhadas (dithering).
- **Áudio:** música chiptune gerada com WebAudio (tema da vila, tema da partida e fanfarra de vitória) e efeitos de som. Dá para desligar no menu.
- **Render:** resolução interna baixa (240 a 420 px de altura) ampliada com `image-rendering: pixelated`.

## 6. Arquitetura

| Arquivo | Papel |
|---|---|
| `index.html` | HUD, diálogos, menu, título, controles de toque e estilos |
| `js/core.js` | Utilidades: cores, `Buf` (buffer de pixels → textura), fonte 3×5, sombra pontilhada |
| `js/pixel.js` | Gerador de personagens, árvores, balões de fala e torcida |
| `js/audio.js` | Sequenciador chiptune e efeitos sonoros |
| `js/world.js` | Mapa, cena da vila, colisão, NPCs, parceira que segue o jogador, câmera |
| `js/match.js` | Partida: cena da quadra, física, IA, regras, efeitos |
| `js/game.js` | Elenco, diálogos, XP e atributos, menu, save, entrada e loop principal |
| `prototipo/rally-pixel-v1.html` | Primeira versão (só a partida) |

O loop tem passo fixo de 1/60 s. O three.js r128 é carregado do cdnjs (build UMD).

## 7. Próximos passos
1. Mais áreas: praia (quadra de areia, quique baixo) e montanha (ar rarefeito, bola rápida).
2. Escolher a dupla entre personagens desbloqueados, cada um com atributos próprios.
3. Itens: raquetes e tênis que mudam atributos, comprados no Café.
4. Multiplayer local (dois jogadores no mesmo teclado).
5. Diálogos com ramificações e missões paralelas (por exemplo, achar as bolas perdidas da Dona Lurdes).

## Fontes
- [Mario Tennis (Game Boy Color), Super Mario Wiki](https://www.mariowiki.com/Mario_Tennis_(Game_Boy_Color))
- [Mario Tennis (Nintendo 64), Super Mario Wiki](https://www.mariowiki.com/Mario_Tennis_(Nintendo_64))
- [Mario Tennis, Nintendo UK](https://nintendo.co.uk/Games/Game-Boy-Color/Mario-Tennis-265988.html)
- [Mario Tennis, review da Nintendo Life](https://www.nintendolife.com/reviews/gbc/mario-tennis)
- [Mario Tennis, Wikipedia](https://en.wikipedia.com/wiki/Mario_Tennis)
- [Smash Tennis, review da Nintendo Life](https://nintendolife.com/reviews/snes/smash_tennis)
- [Tennis Ace (Master System), Retro Replay](https://retro-replay.com/db/sega-master-system/tennis-ace)
- [Retro spotlight: World Court Tennis](https://retroxp.substack.com/p/retro-spotlight-world-court-tennis)
- [The best tennis games, TheGamer](https://www.thegamer.com/the-best-tennis-games-arcade-realistic/)
- [The evolution of tennis video games, HEAD](https://www.head.com/en_HR/rs/stories/the-evolution-of-tennis-video-games)
