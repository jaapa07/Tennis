# Rally Pixel: Circuito Ciano

RPG de tênis em pixel art 2.5D feito com **three.js**. Explore a Vila Raquete, a Praia Coral, o Pico Ventania e o Campo do Lago. Converse com os moradores e desafie cinco duplas rivais em quadras de piso duro, grama, saibro, areia e montanha. Ganhe XP e moedas, compre raquetes e tênis e escolha sua dupla. Ajude a Dona Lurdes a achar as bolas perdidas e bata recordes no treino de alvos até a final na Arena Ciano. Jogue duplas ou simples, aprenda golpes especiais e enfrente o dia, a noite e a chuva. Faça as missões da Nina e do Seu Zé e descubra a rival secreta que só aparece à noite na praia. Tem também uma exibição para 2 jogadores no mesmo teclado, em duplas ou simples.

## Como jogar

Abra o `index.html` em um navegador moderno. Ele carrega o three.js do cdnjs, então precisa de internet. Se o navegador bloquear scripts locais, sirva a pasta:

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
| Menu (status, equipamento, missões, mapa) | Esc | Menu |

Na partida:
- **Mirar:** a direção na hora do golpe escolhe o lado e a profundidade (↓ com slice faz uma curtinha).
- **Carregar:** segure o botão antes da bola chegar para um golpe carregado.
- **Sacar:** aperte uma vez para lançar a bola e de novo no ponto mais alto.
- **Especial:** quando a barra ao lado do placar piscar, segure o golpe até carregar tudo.

2 jogadores (título → 2 jogadores): **J1** WASD + F/G/H · **J2** setas + K/L/O.

## Estrutura

```
index.html        HUD, diálogos, menus, controles de toque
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
