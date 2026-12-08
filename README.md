# Rally Pixel: Circuito Ciano

RPG de tênis em pixel art 2.5D feito com **three.js**. Ande pela Vila Raquete, converse com os moradores, desafie quatro duplas rivais em quadras de piso duro, grama e saibro, ganhe XP, suba de nível e distribua atributos até a final contra o campeão na Arena Ciano.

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
| Menu (atributos, som, progresso) | Esc | Menu |

Na partida:
- **Mirar:** a direção na hora do golpe escolhe o lado e a profundidade (↓ com slice faz uma curtinha).
- **Carregar:** segure o botão antes da bola chegar para um golpe carregado.
- **Sacar:** aperte uma vez para lançar a bola e de novo no ponto mais alto.

## Estrutura

```
index.html        HUD, diálogos, menus, controles de toque
js/core.js        utilidades e buffer de pixels
js/pixel.js       gerador de sprites (personagens, árvores, torcida)
js/audio.js       música chiptune e efeitos
js/world.js       a vila (mapa, prédios, NPCs, câmera)
js/match.js       a partida de duplas (física, IA, regras)
js/game.js        RPG: elenco, diálogos, XP, menu, save, loop
docs/             referências e documento de design
prototipo/        primeira versão (só a partida)
```

O design completo e as referências estão em [`docs/RALLY-PIXEL.md`](docs/RALLY-PIXEL.md).

Projeto original: os personagens, nomes, arte e música foram criados para este jogo.
