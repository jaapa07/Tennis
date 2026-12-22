# Rally Pixel: Circuito Ciano

RPG de tênis em pixel art 2.5D feito com **three.js**. Explore a Vila Raquete, a Praia Coral, o Pico Ventania e o Campo do Lago. Converse com os moradores e desafie cinco duplas rivais em quadras de piso duro, grama, saibro, areia e montanha. Ganhe XP e moedas, compre raquetes e tênis e escolha sua dupla. Ajude a Dona Lurdes a achar as bolas perdidas e bata recordes no treino de alvos até a final na Arena Ciano. Jogue duplas ou simples, aprenda golpes especiais e enfrente o dia, a noite e a chuva. Faça as missões da Nina e do Seu Zé e descubra a rival secreta que só aparece à noite na praia. Tem também uma exibição para 2 jogadores no mesmo teclado, em duplas ou simples.

## O que tem no jogo

- **Ato 1, Circuito Ciano:** 5 rivais pela Vila Raquete, Copa Ciano na Arena, Torneio de Simples e a Capitã Maré.
- **Ato 2, Arquipélago Solar:** três ilhas (Brasa, Névoa e Coroa), 6 rivais, 2 insígnias, a Liga Real de 5 partidas e um chefe secreto.
- **Ranking Mundial:** 100 tenistas, 12 torneios e 4 Grand Slams. O objetivo é chegar ao nº 1.
- **Pacote de arte v3:** 16 efeitos de golpe (batida limpa, forte, saque, smash, curva do slice, arco do topspin, poeira, deslize do mergulho, respingo na chuva, energia do especial, ponto marcado, explosão de vitória), troféu, estrelas e confete na vitória, botões redondos com ícones e placar azul-marinho.
- **Visual inspirado no pacote de arte (assets/pack):** bola com costura nas cores de cada golpe (amarela normal, azul slice, vermelha forte ou smash, roxa especial), brilho na raquetada, anéis de força, poeira no quique e brilhos na vitória vêm das folhas de sprites do pacote. Quadras com as cores e faixas da referência, faixas RALLY, cadeira de juiz com escada, bancos, guarda-sóis e arquibancada no parque, e botões com borda branca.
- **Devolução assistida:** quando a bola passa perto, a personagem se ajeita sozinha e devolve mesmo sem apertar nada (uma bola mais segura e fraca). Apertando A, B ou Balão o golpe sai com força e direção; o toque vale por um tempinho antes da bola chegar.
- **Mergulho:** nas partidas, o botão amarelo Mergulho (V no teclado) joga a personagem na direção da bola para salvar as bolas longe. A devolução sai fraca e ela fica um instante no chão. Os rivais também mergulham.
- **Casas:** encoste na porta de qualquer casa para entrar. São 16 interiores, cada um com um baú. A Vovó Dina, na casa da Dona Lurdes, dá prêmios por abrir os baús. Alguns moradores ajudam:
  - Prof. Breno, na Academia: treino de força, que dá +1 ponto de atributo por dia.
  - Gil, no Café: quiz de tênis diário.
  - Monge Sereno, no Templo: redistribui os pontos de atributo.
  - Coco, no Quiosque, e Ume, na Casa de Chá: dão XP uma vez por dia.
  - Beto: dicas de onde estão os selos.
  - Refúgio, Pousada e Hotel: camas para descansar.
- **Extras:** 6 missões, 20 selos dourados, 27 conquistas, 11 parceiros de dupla, 9 especiais e mais de 30 equipamentos.
- **Duração estimada:** de 12 a 15 horas para fazer tudo.

## Como jogar

O jogo roda no PC (teclado) e no celular (controles de toque na tela), em pé ou deitado. Não precisa de internet: o three.js vem junto, em `js/vendor/`.

### Instalar como app (PC e celular)

1. O GitHub Pages já publica o jogo sozinho a cada envio para a branch `main` (workflow em `.github/workflows/pages.yml`). O endereço é `https://jaapa07.github.io/Tennis/`.
2. Abra esse endereço:
   - **Android (Chrome):** menu ⋮ → **Instalar app** ou **Adicionar à tela inicial**.
   - **iPhone (Safari):** botão Compartilhar → **Adicionar à Tela de Início**.
   - **PC (Chrome ou Edge):** ícone de instalar na barra de endereço → **Instalar**.
3. O app abre em tela cheia, com ícone próprio, e funciona offline depois da primeira visita.

No navegador comum dá para jogar em tela cheia pelo menu → **Tela cheia** (no celular, ele tenta girar para deitado).

Para testar localmente:

```bash
python3 -m http.server 8000
# abra http://localhost:8000
```

| Ação | Teclado | Toque |
|---|---|---|
| Andar | Setas / WASD | D-pad |
| Falar / topspin / confirmar | J, Espaço ou Enter | A |
| Correr / slice | Shift (vila) · K | B |
| Balão | L | Balão |
| Menu (status, equipamento, missões, mapa, opções) | Esc | Menu |
| Pausar a partida | Esc | II |

Na partida:
- **Mirar:** a direção na hora do golpe escolhe o lado e a profundidade (↓ com slice faz uma curtinha).
- **Carregar:** segure o botão antes da bola chegar para um golpe carregado.
- **Sacar:** aperte uma vez para lançar a bola e de novo no ponto mais alto.
- **Mira:** enquanto carrega, um anel na quadra mostra onde a bola vai cair.
- **Especial:** quando a barra ao lado do placar piscar, segure o golpe até carregar tudo.

2 jogadores (título → 2 jogadores): **J1** WASD + F/G/H · **J2** setas + K/L/O.

## Estrutura

```
index.html        HUD, diálogos, menus, controles de toque
manifest.webmanifest, sw.js, icons/   app instalável e cache offline
js/vendor/        three.js r128 (MIT)
js/core.js        utilidades e buffer de pixels
js/pixel.js       gerador de sprites (personagens, árvores, torcida)
js/audio.js       música chiptune e efeitos
js/world.js       o mundo (mapa de 5 regiões, prédios, NPCs, itens, câmera)
js/match.js       a partida de duplas (física, IA, regras, treino, 2P)
js/game.js        RPG: elenco, diálogos, XP, moedas, loja, duplas, missões, menu, save, loop
docs/             referências e documento de design
prototipo/        primeira versão (só a partida)
```

O design completo e as referências estão em [`docs/RALLY-PIXEL.md`](docs/RALLY-PIXEL.md).

Projeto original: os personagens, nomes, arte e música foram criados para este jogo.

### Pack v4 alta resolução (versão 17)
- Retratos ilustrados dos 12 personagens no diálogo, no placar (HUD) e na tela de título.
- Árvores, pinheiros, palmeiras e cerejeiras ilustradas no mundo e ao redor das quadras.
- Props do parque (bancos, postes, fonte, estátua, guarda-sóis, lixeira, bicicleta, troféus).
- Cenários de fundo ilustrados atrás de cada quadra (cidade, praia, neve, templo, estádio).
- Botões A/B/Balão/Mergulho, direcional e pausa com a arte do pack; faixa "Game, Set e Match!" e explosões nos especiais.

### Cena do campeonato (versão 18)
- A Arena Ciano segue a imagem de referência "Tennis Championship": entorno verde, arquibancada do fundo ilustrada com a faixa TENNIS CHAMPIONSHIP, muretas azuis com faixas TENNIS, telão, refletores, palmeiras, canteiros de flores, coolers, guarda-sol no juiz e mureta na frente.
- Placar no estilo da referência: moldura azul, game em célula escura, pontos em amarelo e bolinha marcando quem saca.

### Versão 19 (junção com a "Championship Edition")
- Personagens desenhados em 64×64, com poses novas na partida: preparação, saque, golpe com finalização, mergulho e vitória; caminhada em 8 passos com balanço suave. Cabelo com luz no alto e sombra lateral (sem a hachura diagonal da versão recebida).
- Música com melodia em camadas, baixo e percussão; torcida que se mexe de leve o tempo todo; abertura da partida com "time × time".
- Menus e título com novo acabamento; quadras com textura 128×256 e contorno duplo; refletores no Estádio Coroa.
- Árvores, palmeira, pinheiro, cerejeira e fonte sem fragmentos de recorte.
- Resolução interna até 540 px de altura (meio-termo entre nitidez e desempenho no celular).
- Mantidos da versão 18: a Arena Ciano do campeonato e o placar novo.

### Versão 20: poderes e vínculos
- **Loja de Poderes**: a Dona Cida (e as lojas das ilhas, em "Poderes e presentes") vende poderes permanentes com moedas: Carga Rápida (250), Largada Especial (300), Mergulho Longo (250), Pernas de Mola (300), Ímã de Bola (350), Virada (400) e Sorte Grande (450). Equipe até 2 no menu, em Equipamento; vínculo nível 3 com qualquer dupla dá +1 encaixe e nível 5 dá mais +1.
- **Vínculos**: cada parceira ou parceiro tem 5 níveis (Conhecidos, Colegas de treino, Amigos, Dupla afinada, Alma gêmea). Sobe jogando em dupla (+4 na vitória, +2 na derrota) e com presentes da loja (Suco +3, Bolo +8, Buquê +14), entregues na nova aba Vínculos do menu.
- Cada nível deixa a dupla melhor em quadra (até +7,5% de velocidade e força e 30% menos erros); no nível 5 ela ensina um golpe especial em dupla, um para cada personagem (Sintonia, Foguete Duplo, Vendaval, Muro Duplo, Pôr do Sol, Faísca Dupla, Brasa Viva, Cinza Ardente, Véu de Névoa, Reflexo Real e Coroa Dupla).

### Versão 36

- Elenco refeito a partir dos desenhos de frente (`tools/build_cast.py`): 56 personagens agora mexem as pernas, correm de lado, têm costas desenhadas e golpes com braço e raquete, vistos de frente e de costas.
- Tuca, Lia e os outros três animados à mão seguram a raquete também parados e correndo.
- Correções de arte: cabelos de duas cores (Nara, Ume, Dina, Lurdes, Neblina, Flor) e a perna que faltava no Pepê.
- Quadras: piso com o dobro de detalhe e desgaste nas linhas de fundo, marcas de deslize e de bola, rede nova com sombra, juiz na cadeira, gandulas, arquibancadas desenhadas, torcida, bandeiras e pedras desenhadas.
- Câmera Perto: no celular em pé, o personagem não fica mais atrás do analógico.

### Versão 35

- Botões A, B, Balão e Mergulho redesenhados em vetor (sem bordas serrilhadas); os de quadra somem quando você está no mapa.
- Painéis do mapa e das conversas no mesmo estilo azul do menu.
- Quadras: cadeira do juiz e guarda-sóis desenhados, faixa "RALLY PIXEL" com o X, dica de saque perto dos controles e nomes longos sem cobrir a pausa.
- Mapa: sombras limpas, reflexos só na água, fonte e troféus desenhados na Ilha Coroa e um veleiro novo.
- Praia com palmeiras mais espaçadas e estádio com flores e bancos desenhados.
- Som de raquete, quique e torcida. O lugar de onde você saca muda o ângulo do saque.
- 2 jogadores no toque também com o celular deitado, cada um com seu lado da tela.
- Correção para a faixa escura embaixo no iPhone com o jogo instalado.

### Versão 34: botões de toque sempre visíveis

- O jogo detecta tela de toque também pelo número de toques do aparelho, não só pelo tipo de ponteiro: os botões aparecem em qualquer celular ou tablet, inclusive nas partidas de 2 jogadores.

### Versão 33: controles de toque para 2 jogadores e partida rápida

- 2 jogadores no mesmo celular: o J2 ganha o próprio analógico e botões no topo da tela, de cabeça para baixo (cada um segura de um lado). A quadra encaixa entre os dois controles. Vale na Partida rápida (J1 × J2) e no Torneio Relâmpago com 2 jogadores.
- "2 jogadores" virou Partida rápida: 1 jogador contra o computador (com nível) ou 2 jogadores, em qualquer quadra, sem mexer no save.

### Versão 32: Torneio Relâmpago

- Na tela inicial: Torneio Relâmpago, só por diversão (não mexe no save da história). Chave de 8 duplas: quartas, semifinal e final na Arena, à noite.
- 1 jogador (duplas com a Lia ou simples) ou 2 jogadores juntos na mesma dupla (J1 Tuca, J2 Lia, no teclado). Níveis Fácil, Normal e Difícil.
- Tela de chave entre as partidas e contador de troféus relâmpago.
- Ícones do app renomeados para o celular trocar a logo antiga guardada em cache.

### Versão 31: logo nova e menu reformulado

- Ícone do app novo (raquetes cruzadas, bola e o nome RALLY PIXEL em pixel art) e logo nova na tela inicial.
- Menu com moldura no estilo do placar: cabeçalho com retrato do Tuca, nível e barra de XP; abas em grade com ícones grandes; cartões e botões azuis com destaque dourado.
- Tela inicial e pausa no mesmo visual.

### Versão 30: adversários sem névoa

- Na câmera TV, a névoa de distância deixava os jogadores do outro lado claros, quase transparentes. Agora jogadores e bola ignoram a névoa, e ela só começa bem depois da quadra.

### Versão 29: opção de qualidade

- Menu → Opções → Qualidade: Alta (padrão, até 2x a densidade da tela), Média ou Baixa (leve, a resolução antiga) para celulares mais fracos. A escolha fica salva.

### Versão 28: árvores no tamanho certo e personagens nítidos

- Árvores, pinheiros e palmeiras menores, na proporção dos personagens; nenhuma árvore na frente das portas.
- Personagens um pouco maiores no mundo.
- O jogo desenha na densidade real da tela (até 2x), em vez de esticar uma imagem pequena: personagens, prédios e textos ficam nítidos no celular.
- Toalhas listradas na praia.

### Versão 27: analógico e posição no saque

- O direcional de toque virou um analógico: o manche segue o dedo e a velocidade cresce com a distância do centro (no mundo e na quadra).
- Antes de lançar a bola no saque, dá para andar para os lados na linha de fundo, entre a marca central e a lateral.

### Versão 26: câmeras durante a partida

- Barra de câmeras na quadra, abaixo do botão de pausa: 2D, Alta, Perto e TV. Troca na hora, sem pausar, e a escolha fica salva.
- Teclado: Q alterna a câmera durante a partida.

### Versão 25: mais sprites e cenário (3ª folha)

- 23 personagens novos da 3ª folha substituem as variações recoloridas: Kai, Bento, Zara, Rafa, Lu, Cinza, Breno, Davi, Nina, Vito, Gil, Duda, Treinadora Marta, Tita, Pepe, Toni, Sombra, Téo, Beto, Capitã Maré, Bruma, Duque Ravi e Monge.
- Retratos novos: Tuca (diálogo e HUD), Kai e Zara.
- Arena Ciano e Estádio Coroa com a fachada do estádio TORNEIO (placa com o nome); Academia, lojas, quiosque (banca) e Casa de Chá (tenda) com as construções novas.
- Palmeiras, cerejeira, árvore, árvore de neve (na montanha), fonte da praça e cercas vivas novas.
- Ícones nas abas do menu e nos equipamentos (raquete, tênis, boné).

### Versão 24: elenco e cenário da folha de interface

- **Todo o elenco** usa sprites desenhados. Os 20 personagens da 2ª imagem viraram rivais e moradores (Leandro, Nino, Jade, Sora, Ivo, Iara, Fogaréu, Gael, Oto, Elis, Tomé, Kenji, Lis, Vera, Caio, Vito, Rosa, Zé, Coco e Guarda Rui). Os demais são variações recoloridas com as cores de cada um. Tuca, Lia, Pipo, Bia e Otávio continuam com as animações completas da v23.
- Para quem só tinha sprite de frente: costas geradas a partir do cabelo e raquete encaixada em cada pose (espera, saque, forehand, backhand, smash, mergulho, vitória e derrota).
- **Mapa:** casas com fachadas desenhadas (telhado na cor de cada casa e placa com o nome), árvores novas (4 verdes, cerejeira, outono, pinheiros), postes, pedras e guarda-sóis.
- **Quadra:** cores de piso da folha, bancos, postes, lixeira e guarda-sol novos, torcida com os torcedores desenhados.
- **Efeitos:** letreiros ACE!, PONTO!, GAME! e VITÓRIA!; explosões e cometa dos especiais.
- **Interface:** direcional, botões A, B, Balão, Mergulho e pausa novos; moeda e ícones de poderes e presentes.

### Versão 23: novos sprites dos personagens

- Tuca, Lia, Pipo, Bia e Otávio usam os sprites desenhados à mão (`assets/chars/`): andar em 4 direções no mapa e, na quadra, prontidão, saque (lançamento e golpe), forehand, backhand, smash, mergulho, comemoração e derrota.
- Forehand ou backhand conforme o lado da bola; golpe por cima no saque e em bolas altas; mergulho espelhado para o lado do salto.
- Rostos novos no diálogo, no HUD e na tela de título. Os outros personagens continuam com o visual gerado até chegarem sprites para eles.

### Versão 22: câmeras da quadra

- Quatro câmeras na partida: **2D** (padrão), **Alta** (quase de cima), **Perto** (segue você e a bola) e **TV 3D** (a câmera clássica em perspectiva).
- Troque durante o jogo na **Pausa → Câmera** (A ou ◀ ▶ com o item selecionado) ou no **Menu → Opções → Câmera da quadra**. A escolha fica salva no aparelho.

### Versão 21: visual 2D
- Câmeras ortográficas no mundo (60°) e nas partidas (50°): sem perspectiva, as linhas das quadras ficam retas e paralelas, árvores e pessoas têm o mesmo tamanho em qualquer ponto da tela e nada perto da câmera cresce sobre os controles.
- Personagens do mundo com a altura compensada para a nova inclinação; a dupla segue um passo e meio atrás para não sobrepor a Tuca.
- Partida: enquadramento ajustado para celular em pé (quadra inteira entre o placar e os controles) e deitado.
