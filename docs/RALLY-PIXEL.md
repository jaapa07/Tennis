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
Tuca acabou de entrar na **Academia Maré**, na **Vila Raquete**. Este ano a **Copa Ciano** acontece na Arena, do outro lado do rio. Só disputa a final quem vencer os **cinco rivais da região**: dois na vila, um no Campo do Lago, um na Praia Coral e um no alto do Pico Ventania. A dupla inicial de Tuca é a Lia, que joga na rede e segue Tuca pelo mapa. Cada rival vencido libera o parceiro dele como nova opção de dupla.

### Mapa: cinco regiões (64 × 56 tiles)

| Região | Lugares | Quem está lá |
|---|---|---|
| Vila Raquete (centro) | Academia Maré, Casa da Dona Lurdes, Café, Loja, praça com fonte, casas | Treinadora Marta, Dona Lurdes, Dona Cida (loja), Caio, Nina |
| Vila Raquete, quadras do parque (sul) | Quadra dura e quadra de grama com cercas vivas | Pipo e Nino (rival 1), Duda e Zara (rival 2) |
| Campo do Lago (sul) | Lago, quadra de saibro | Kenji e Rafa (rival 3) |
| Praia Coral (leste) | Areia, mar animado, coqueiros, guarda-sóis, Quiosque, calçadão, cais com barco | Iara e Davi (rival 4), Seu Zé, o pescador |
| Pico Ventania (oeste) | Penhasco com uma passagem, pinheiros, pedras, lagoa, Refúgio, quadra do Pico | Bia Faísca e Téo (rival 5), Velho Tomé |
| Arena Ciano (norte) | Ponte sobre o rio, estádio | Guarda Rui; Otávio Trovão e Vera, a final |

Placas de madeira indicam o caminho para cada região. Ao entrar numa região aparece o nome dela e a música muda (vila, praia, montanha, arena).

### Progressão
- XP e moedas por partida. A primeira vitória sobre um rival vale tudo, a revanche vale 40% e a derrota vale 25% do XP e 5 moedas.

  | Rival | XP | Moedas |
  |---|---|---|
  | Amistoso (Marta) | 20 | 10 |
  | Pipo | 45 | 30 |
  | Duda | 70 | 40 |
  | Kenji | 100 | 50 |
  | Iara | 125 | 60 |
  | Bia | 150 | 80 |
  | Otávio | 260 | 150 |

- O nível N precisa de `40 + 30 × N` XP. Cada nível dá **+3 pontos** para distribuir no menu (Esc).
- Rivais em ordem: cada um só aceita o desafio depois que você vence o anterior. A ponte abre depois dos cinco.
- O progresso é salvo no navegador (`localStorage`, chave `rally-rpg-2`).

### Loja da Dona Cida

| Item | Espaço | Preço | Efeito |
|---|---|---|---|
| Raquete Leve | Raquete | 60 | +1 Controle |
| Raquete Pesada | Raquete | 60 | +1 Força |
| Raquete Trovão | Raquete | 150 | +2 Força, −1 Controle |
| Tênis Turbo | Tênis | 80 | +1 Velocidade |
| Munhequeira | Acessório | 50 | +1 Saque |
| Tênis Nuvem | Tênis | prêmio da missão | +1 Velocidade, +1 Controle |

Um item de cada espaço fica equipado (menu → Equipamento). O bônus aparece em verde nas barras de atributo.

### Duplas
Troque de dupla com a Treinadora Marta.

| Dupla | Libera ao vencer | Velocidade | Erro | Força |
|---|---|---|---|---|
| Lia | desde o início | 1,00 | 5% | 1,00 |
| Nino | Pipo | 0,95 | 7% | 1,05 |
| Zara | Duda | 1,08 | 6% | 0,96 |
| Rafa | Kenji | 0,96 | 3% | 1,00 |
| Davi | Iara | 1,04 | 5% | 1,02 |
| Téo | Bia | 1,08 | 4% | 1,08 |

### Missão: as bolas da Dona Lurdes
O neto da Dona Lurdes espalhou as 6 bolas da sorte dela pelo mapa: perto do Refúgio, no pé do Pico, na praia ao norte, na praia ao sul, perto do lago e ao lado da quadra de grama. Ao devolver todas: 100 moedas, 60 XP e os Tênis Nuvem.

### Simples, Torneio de Simples e golpes especiais
- **Simples (1 contra 1):** depois de vencer um rival em duplas, ele também aceita um simples. O primeiro simples vencido contra cada rival vale 60% do prêmio. No simples valem as linhas internas da quadra. A Marta também oferece amistoso de simples.
- **Torneio de Simples:** depois da Copa Ciano, o Otávio abre um torneio noturno na Arena com três partidas seguidas (Kenji, Bia e Otávio). Uma derrota recomeça o torneio. O prêmio é de 300 moedas e a Raquete Estrela (+1 Força, +1 Controle, +1 Saque).
- **Golpes especiais:** cada golpe enche a barra de especial ao lado do placar, e ganhar ou perder pontos também enche um pouco. Com a barra cheia, um golpe carregado até o fim vira o especial. Rivais também usam os seus. Devolver um especial é difícil: a IA erra muito mais e o seu golpe sai mais fraco.

  | Especial | Efeito | Como aprender |
  |---|---|---|
  | Raio Solar | bola de fogo rapidíssima | desde o início |
  | Curva Cometa | faz uma curva no ar | vencer a Duda |
  | Gota de Gelo | quica baixinho e morre | vencer o Kenji |
  | Trovão | pancada que quica altíssimo | vencer a Bia |
  | Maré Alta | pancada que quica alto e longe | vencer a Capitã Maré |

  Especial de cada rival: Pipo (Bola Foguete), Duda (Folha Seca), Kenji (Gota de Gelo), Iara (Onda Coral), Bia (Faísca), Otávio (Trovão Ciano), Capitã Maré (Maré Alta). Escolha o seu no menu, em Status.

### Dia, noite e chuva
- O relógio avança 3 horas por minuto de jogo andando pelo mapa (um dia inteiro dura 8 minutos) e aparece no HUD.
- A luz muda ao longo do dia: amanhecer rosado, dia claro, entardecer laranja e noite azul com os postes acesos.
- Cada novo dia tem 40% de chance de chuva por 2 a 4 horas. A chuva cai na vila e nas quadras ao ar livre: a bola quica mais baixo e escorrega mais. A Arena não pega chuva e tem refletores à noite.
- O Velho Tomé deixa descansar no Refúgio até a noite ou até de manhã.

### Missões paralelas
| Missão | Como começa | Objetivo | Prêmio |
|---|---|---|---|
| Bolas da Dona Lurdes | Dona Lurdes | achar 6 bolas espalhadas | 100 moedas, 60 XP, Tênis Nuvem |
| Café quentinho | Nina, no Café | entregar 3 cafés (Marta, Guarda Rui e Velho Tomé) em 90 segundos | 70 moedas, 40 XP, Boné da Nina (+1 Controle, +1 Saque) |
| O barco do Seu Zé | Seu Zé, no cais | buscar a corda com o Velho Tomé e a tinta com a Dona Cida | Raquete Maré (+1 Força, +1 Controle), 60 XP e o segredo da praia |
| A Capitã Maré | depois do barco | vencer a rival secreta, que só aparece à noite na quadra de areia (simples, 3 games) | 200 moedas, 200 XP e o especial Maré Alta |

### Dificuldade
- No menu, em Status, dá para escolher **Fácil**, **Normal** ou **Difícil**.

  | Nível | Velocidade da IA | Erros da IA | Força da IA |
  |---|---|---|---|
  | Fácil | ×0,90 | ×1,5 | ×0,93 |
  | Normal | ×1,00 | ×1,0 | ×1,00 |
  | Difícil | ×1,06 | ×0,7 | ×1,05 |

- **Ajuda discreta:** cada derrota seguida para o mesmo rival deixa ele 2,5% mais lento e com 15% mais erros, até 3 derrotas. Vencer zera o ajuste. Depois de duas derrotas, a dupla sugere treinar, equipar itens ou mudar a dificuldade.

### Treino de alvos (Academia)
Inspirado nos minijogos de treino da série. Uma máquina lança 15 bolas e três anéis coloridos aparecem na quadra adversária. A bola que quica dentro de um anel conta como acerto e o anel muda de lugar. Cada acerto vale 3 XP e 2 moedas. O recorde fica salvo, e passar de 8 dá um prêmio de 40 moedas.

### Exibição para 2 jogadores
No título, **2 jogadores** abre uma partida local no mesmo teclado, em qualquer uma das seis quadras. O J1 joga no fundo de baixo com a Lia, e o J2 joga no fundo de cima com a dupla Rubi e Mel. Os dois parceiros são controlados pelo computador. Os dois jogadores usam atributos iguais (6).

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
| Iara e Davi | Areia | 2 | 1,00 | 9% | 1,04 |
| Bia e Téo | Pico | 3 | 1,05 | 7,5% | 1,08 |
| Otávio e Vera | Dura (Arena) | 3 | 1,12 | 5% | 1,14 |

### Pisos

| Piso | Quique | Velocidade mantida | Visual |
|---|---|---|---|
| Dura | 1,0× | 1,0× | Ciano |
| Saibro | 1,12× (alto) | 0,86× (lento) | Laranja, levanta poeira |
| Grama | 0,80× (baixo) | 1,05× (rápido) | Verde com faixas de corte |
| Areia | 0,72× (muito baixo) | 0,80× (morre rápido) | Bege com linhas azuis, levanta areia |
| Pico | 1,04× | 1,08× (o mais rápido) | Lilás |

### Controles

| Ação | Teclado | Toque |
|---|---|---|
| Andar / mover | Setas ou WASD | D-pad |
| Falar / topspin / confirmar | J, Espaço, Z ou Enter | A |
| Correr (vila) / slice | Shift (vila); K ou X | B |
| Balão | L ou C | Balão |
| Menu / pausar a partida | Esc, M ou Tab | botão Menu · botão II na partida |
| 2 jogadores: J1 | WASD, F (topspin), G (slice), H (balão) | — |
| 2 jogadores: J2 | Setas, K (topspin), L (slice), O (balão) | — |
| Golpe especial | barra cheia + segurar o golpe até carregar | igual |

- **Mirar:** a direção na hora do golpe escolhe o lado (← →) e a profundidade (↑ fundo, ↓ curto). Slice com ↓ vira curtinha.
- **Carregar:** segure o botão antes da bola chegar. O personagem pisca, solta faíscas e anda mais devagar.
- **Saque:** A ou B lança a bola. Aperte de novo no ponto mais alto para um saque forte e preciso.
- **Golpe automático:** opção no menu, para quem quer só explorar a história.
- **Mira na quadra:** enquanto carrega, um anel mostra onde a bola vai cair. Fica amarelo com carga cheia e laranja quando o especial está pronto.
- **Direcional deslizante (toque):** arraste o dedo sem soltar para mudar de direção, inclusive nas diagonais.
- **Pausa:** Continuar ou Desistir (conta como derrota). Ao trocar de aba ou bloquear o celular, o jogo salva e pausa sozinho.

### Regras
- Pontos: 0, 15, 30, 40, Iguais, Vantagem.
- Saque em diagonal no quadrado de serviço. Duas faltas seguidas são dupla falta.
- Valem os corredores de duplas.
- A devolução do saque precisa esperar o quique.

## 5. Visual e áudio
- **Pixel art procedural:** personagens chibi 32×32 (cabeça grande, olhos com brilho, bochechas, oito estilos de cabelo, faixa e boné) com sombreado e contorno automático, em quatro direções com passos de caminhada, mais quadros com raquete e golpe para a partida. Tudo é gerado em código (`DataTexture`, filtro *nearest*), sem imagens externas.
- **Mundo 2.5D:** o chão é uma textura pixelada desenhada tile a tile (grama clara e escura com flores, terra, pedra, areia com conchas, mar e rio com espuma e brilho animado, madeira do cais e da ponte). Pinheiros, coqueiros, pedras 3D, guarda-sóis, barco balançando. Prédios 3D com fachadas pixeladas e placas, telhados, fonte com jatos d'água, lampiões, cercas vivas, bandeiras ao vento e árvores em billboard.
- **Quadras:** cinco pisos com textura própria e cinco cenários: parque (cercas vivas), lago (cerca de madeira), praia (mar, coqueiros e guarda-sóis), montanha (pinheiros, pedras e picos nevados) e arena (arquibancadas com torcida que pula a cada ponto).
- **Efeitos:**
  - rastro da bola na cor do golpe;
  - faíscas no impacto;
  - poeira no saibro;
  - bola que achata ao quicar;
  - tremor de câmera no smash;
  - sombras pontilhadas (dithering).
- **Áudio:** música chiptune gerada com WebAudio (temas da vila, da praia, da montanha, da arena e da partida, mais a fanfarra de vitória) e efeitos de som. Dá para desligar no menu.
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

O loop tem passo fixo de 1/60 s. O three.js r128 (build UMD, licença MIT) vai junto em `js/vendor/`, então o jogo não depende de CDN.

### PC e celular
- **App instalável (PWA):** `manifest.webmanifest`, ícones em `icons/` e `sw.js`, que guarda os arquivos para jogar offline. O app abre em tela cheia. O service worker só é registrado quando o jogo é servido de um endereço próprio, como o GitHub Pages, e não dentro de um iframe.
- **Telas:** o layout se ajusta a PC, celular em pé e celular deitado (D-pad e botões menores, diálogo entre os controles). Respeita as bordas do iPhone (`safe-area-inset`).
- **Tela cheia:** botão no menu, que no celular também tenta travar a tela deitada.
- **Escala no mapa:** personagens com 1,55 de altura e árvores com 3,15, pinheiros com 3,3 e coqueiros com 3,6, para os bonecos ficarem bem menores que a vegetação.

## 7. Histórico
### Versão 3
1. ✅ Mais áreas: Praia Coral (quadra de areia), Pico Ventania (quadra rápida) e Campo do Lago.
2. ✅ Escolha de dupla entre personagens desbloqueados.
3. ✅ Loja com raquetes, tênis e munhequeira.
4. ✅ Multiplayer local para 2 jogadores.
5. ✅ Missão das bolas da Dona Lurdes e treino de alvos.
6. ✅ Personagens chibi.

### Versão 4
0. ✅ App instalável para PC e celular, com layout para tela deitada e personagens menores que as árvores.
1. ✅ Partidas de simples (1 contra 1), Torneio de Simples e simples no modo 2 jogadores.
2. ✅ Golpes especiais com barra de energia, cinco especiais para aprender e um especial por rival.
3. ✅ Ciclo de dia e noite, postes acesos, chuva com efeito na física e descanso no Refúgio.
4. ✅ Missões do café da Nina e do barco do Seu Zé, e a rival secreta Capitã Maré.
5. ✅ Ajuste de dificuldade: três níveis e ajuda discreta depois de derrotas.

### Versão 5 (animações e QA)
1. ✅ Animações: passo de caminhada em 4 tempos, respiração parada, impacto no golpe, pausa de impacto, câmera de abertura, comemoração e confete, rede que balança, poeira ao correr.
2. ✅ Vida no cenário: borboletas, gaivotas, folhas na montanha, vaga-lumes à noite, sombras de nuvens, "!" quando um rival te vê.
3. ✅ Interface: transição em círculo, caixas que surgem com animação, XP e moedas contando, vibração no celular (desligável), aba Opções no menu.
4. ✅ QA em 6 telas (PC 1366×768 e 1024×600, iPhone 13 em pé e deitado, Pixel 5, iPhone SE), todas a 60 FPS. Erros corrigidos: tocar no diálogo não avançava; tocar no texto escolhia a 1ª opção; tela de resultado não aceitava toque; menu com botões fora da tela no celular; HUD sobreposto no iPhone SE; modo 2 jogadores apagava o save; partida sem pausa nem desistência.

### Versão 6 (jogo longo: mais de 12 horas)
1. ✅ **Ato 2: Arquipélago Solar.** Depois da Copa Ciano, o Seu Zé leva a Tuca de barco (precisa do barco consertado) a três ilhas novas:
   - **Ilha Brasa:** Porto Brasa, Pousada da Dona Rosa, Loja Brasa e um vulcão. Rivais: Gael e Tita (duplas), Jade (simples) e o Mestre Fogaréu, que dá a Insígnia Brasa.
   - **Ilha Névoa:** floresta com neblina, Templo e Casa de Chá. Rivais: Lis e Bruma (duplas), Oto (simples) e a Sábia Neblina, que dá a Insígnia Névoa.
   - **Ilha Coroa:** Estádio Coroa, Boutique da Madame Lu e Hotel Real. A **Liga Real** são 5 partidas seguidas (Duque Ravi, Lady Sora e Kai, Barão Ivo, Rainha Elis e Noa, Rei Leandro). Se perder, recomeça. Para entrar: as 2 insígnias e estar no Top 30 do ranking.
   - Pontes entre as ilhas abrem com as insígnias. Chefe secreto: a Sombra, à meia-noite na Ilha Névoa, depois da Liga.
2. ✅ **Três quadras e cenários novos:** Brasa (rápida, quique alto), Musgo (lenta, quique baixo) e Tapete Real (muito rápida), com cenários de vulcão, floresta e estádio dourado.
3. ✅ **Ranking Mundial:** 100 tenistas (sempre com o mesmo nome e visual) e 12 torneios em 5 níveis: Challenger, Série 250, Série 500, Masters e 4 Grand Slams. Cada torneio tem 3 a 5 rodadas seguidas. O ranking soma os últimos 12 torneios. Inscrições com a Locutora Bel (Arena Ciano e Estádio Coroa).
4. ✅ **Mais conteúdo:** 3 missões novas (pães da Dona Rosa, chá da Dona Flor, autógrafos do Pepe), 20 selos dourados escondidos, 24 conquistas com prêmio em moedas, 5 parceiros novos, 4 especiais novos e 15 equipamentos novos.
5. ✅ **Progressão mais longa:** atributo máximo 14 (até 18 com equipamento) e níveis mais caros depois do 15.

**Tempo estimado de jogo** (estimativa a partir do conteúdo; partidas de 3 a 5 minutos):

| Parte | Partidas (aprox.) | Tempo |
|---|---|---|
| Ato 1: Circuito Ciano, missões e Capitã Maré | 30 | 2 a 3 h |
| Ato 2: 6 rivais, 2 insígnias, 3 missões | 20 | 2 a 3 h |
| Ranking até o Top 30 (para entrar na Liga) | 30 | 2 h |
| Liga Real (com derrotas e recomeços) | 10 | 1 h |
| Ranking até o nº 1 e os 4 Grand Slams | 60 | 4 a 5 h |
| Selos, conquistas e a Sombra | 10 | 1 h |
| **Total** | **~160** | **12 a 15 h** |

### Versão 7 (teste de ponta a ponta)
- Um bot jogou o jogo inteiro só pelos controles, do início ao nº 1 do ranking: 14h09 de jogo no ritmo dele, 150 partidas e nenhum erro de JavaScript.
- Bugs corrigidos:
  - todo saque para a direita era falta;
  - uma bola da missão estava dentro do lago;
  - o Kenji estava preso numa cerca viva;
  - o Seu Toninho, parado na quina de um tile, travava a missão dos pães.
- GitHub Pages publica sozinho a cada envio para a `main`.

### Versão 8 (casas e personagens de pé)
- Personagens e placas são planos verticais em vez de sprites virados para a câmera. Antes, perto de uma parede, o topo do sprite entrava na casa e a cabeça sumia. O balão de fala subiu para não cobrir a cabeça.
- 16 casas com interior. Para entrar, ande para cima encostado na porta; para sair, ande para baixo pela porta. Os cômodos ficam a leste do mapa (x ≥ 300), com colisão própria.
- Cada casa tem um baú. A Vovó Dina dá o Lenço da Vovó pelos 9 baús da Vila e 400 moedas pelos 16.
- Moradores com função: treino de força (Breno), quiz (Gil), redistribuir pontos (Monge Sereno), XP diário (Coco e Ume), dica de selos (Beto) e camas para descansar.
- Quem ficava na frente de uma porta saiu para o lado.
- Telhados com beiral menor, um pouco mais de distância das paredes laterais, e a casa que fica entre a câmera e a jogadora fica semitransparente. Assim nenhuma cabeça some perto das casas.
- 3 conquistas novas.

### Versão 9 (mergulho)
- Mergulho nas partidas:
  - botão amarelo Mergulho no celular, V no teclado;
  - em 2P, R para J1 e P para J2.
- A personagem se joga na direção segurada ou, sem direção, para onde a bola pode ser alcançada. O alcance aumenta durante o mergulho.
- A devolução sai fraca: um slice ou um balão, com menos precisão. Depois ela fica 0,6 s no chão.
- Rivais que não chegam a tempo mergulham às vezes.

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
