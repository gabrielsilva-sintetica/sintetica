# GVI-motor-lod — motor de níveis de detalhe da galáxia (frente 1 da galáxia viva)

Branch `claude/gvi-motor-lod-8ec4a4` (worktree `gvi-motor-lod-8ec4a4`). Início 31/10/2026. Plano mestre: `GVI-galaxia-viva--MD_EXECUCAO.md`. Contrato: `docs/integracoes/niveis-de-detalhe.md`. Código: `apps/painel/features/agentes/frota/lod/`. Cortador: `scripts/pecas/piramide.py`.

## Pedido
Zoom total sem perda de definição em toda a galáxia (Gabriel, 31/10), com estudo de renderização de videogame: níveis de zoom, entrada em seções e estações, cache e memória, pedaços 4K coesos.

## Estudo: como jogos e mapas fazem zoom profundo, e o que serve à galáxia

### O problema medido
- A câmera vai de 0,5x a 400x do quadro inteiro. Em 1440 px de largura o quadro inteiro dá ~1 px de tela por unidade do SVG; no máximo, ~400 px por unidade, ~800 px no aparelho com `devicePixelRatio` 2.
- As peças paradas têm 384 a 1024 px (estação 768, nave 512, sede 1024, worker 512, serviço 384). Uma estação de 92 unidades no zoom máximo ocupa ~73.000 px do aparelho: a peça fica esticada ~70 vezes. A nave de 16 unidades, ~25 vezes.
- Só os planetas tinham degraus: 1536 → `hd/` 2048 → ladrilhos `perto/` de 1024 com relevo, no planeta sob o centro.
- Nenhuma peça a mais resolve isso sozinha: uma estação nítida no zoom máximo pediria uma imagem de 73.000 px (~20 GB descomprimida). Jogos e mapas resolvem com três coisas juntas: **pirâmide** (só o pedaço visível, no nível certo), **limite pela peça** (não se aproxima além do que existe; ali começa outro lugar) e **detalhe procedural** (textura de detalhe repetida por cima, como o relevo da superfície).

### Técnicas estudadas
| Técnica | Onde nasceu | Como funciona | Serve aqui? |
|---|---|---|---|
| **Mipmap** | texturas de GPU (Williams, 1983) | a mesma textura em metades sucessivas; a GPU lê o nível cujo texel ≈ pixel de tela | Sim, é o nível `z` de cada corpo. O navegador já faz mipmap de cada `<image>`, mas só para baixo: não inventa detalhe para cima |
| **Pirâmide de ladrilhos em quadtree** | mapas (Google Maps, XYZ/TMS), Deep Zoom (Seadragon), IIIF | cada nível dobra o lado; o nível é cortado em ladrilhos de 256/512 px com nome `z/x/y`; a tela pede só os ladrilhos que cruzam a vista | **Sim, o centro do motor.** 512 px (menos pedidos que 256 e o WebP comprime melhor) |
| **Textura virtual / megatextura** | id Tech 5 (Rage), Unreal Virtual Texturing, Far Cry | uma textura gigante que nunca está inteira na memória: um "feedback" diz quais páginas a câmera vê e só elas são carregadas, com o pai no lugar enquanto o filho chega | Sim: a mesma ideia num navegador, com o ancestral esticado e recortado no lugar do ladrilho que falta (nunca um buraco) |
| **LOD por distância na tela** | jogos 3D (Unreal, Unity LOD Group) | troca o modelo pelo tamanho que ele ocupa na tela, com histerese para não piscar | Sim: o nível sai de `lado na tela / 512`, com 15% de folga |
| **Streaming por prioridade** | mundo aberto (GTA, Spider-Man, Flight Simulator) | fila de pedidos pela importância: o que está no centro e perto primeiro; cancela o que saiu da vista | Sim: fila ordenada pela distância ao centro, 6 pedidos ao mesmo tempo, cancelamento |
| **Orçamento de memória com LRU** | todo motor de jogo (texture pool) | um teto de memória de textura; ao passar, descarta a menos usada recentemente que não está na vista | Sim: 192 MB (96 MB em toque), contando 1 MB por ladrilho decodificado |
| **Cache em disco** | navegador (Cache API, Service Worker), apps de mapa offline | ladrilho baixado fica no disco; a segunda visita não usa rede | Sim, pela Cache API direto na página (sem Service Worker: não há outro Service Worker no painel e um novo mudaria o comportamento de todas as rotas) |
| **Troca suave entre níveis** | geomorphing, cross-fade de LOD, "trilinear" | o nível novo entra por cima do velho com opacidade de 0 a 1 | Sim: o nível de baixo fica embaixo enquanto o de cima chega e entra com fade curto |
| **Detail texture** | Unreal 1, terrenos | textura pequena repetida por cima quando a principal já esticou | Já existe na superfície (relevo e `perto/`); continua depois do último nível |
| **Portais / streaming de níveis** | Portal, Ratchet & Clank Rift Apart, Elite (pouso planetário), No Man's Sky | ao chegar perto, troca-se de cena; o mundo de dentro é outro conjunto de dados | Sim: é o motor do `/universo` (36% do palco entra). O corpo que esgota a própria pirâmide é o lugar da porta |
| **Limite de zoom pela fonte** | mapas (o nível 21 do satélite só existe em cidades), Deep Zoom | a câmera para no nível mais fundo que existe ali | Sim: o limite de zoom passa a ser o do corpo mais raso que cruza o meio da tela |

### SVG, canvas ou WebGL por camada (medido antes de decidir)
- O gargalo de nitidez não é o SVG: é a imagem de origem e o `will-change` (já resolvido: só no movimento). O Chrome rasteriza `<image>` do SVG com o mipmap da imagem e, parado, redesenha na escala real; com a fonte certa, fica nítido em qualquer zoom.
- O gargalo de memória e de quadro é o **número de imagens e vídeos** desenhados. A pirâmide põe no máximo os ladrilhos da vista (com 512 px numa tela de 2880×1800 do aparelho, ~24 ladrilhos por corpo grande) e só no corpo que precisa.
- WebGL ganharia em quadro com milhares de corpos, mas a galáxia tem dezenas, cada um é botão acessível, tem rádio por `data-corpo`, órbitas em CSS e loops com alfa. Trocar a camada custaria tudo isso sem ganho de nitidez. **Decisão: os corpos ficam em SVG; o céu já é canvas; a pirâmide entra como `<image>` dentro do grupo de cada corpo.** Se um dia o número de corpos passar de centenas, a camada candidata a WebGL é a do cinturão (pedras sem interação).

### Decisões
1. Contrato da pirâmide (`niveis-de-detalhe.md`): ladrilho 512, `z/x-y.webp`, versão na pasta (cache imutável), níveis esparsos, pedaço 4K = enxerto de três níveis num nó, manifesto por corpo e índice no bucket público `galaxia-lod`.
2. Motor (`lod/`): funções puras (nível, ladrilhos da vista, ancestral, limite) testadas; carregador com fila por prioridade, LRU e Cache API; componente `CorpoEmNiveis` que `PecaNoSvg` e `SuperficieDoPlaneta` usam.
3. Limite de zoom pelo corpo do centro: nada borra; o corpo que esgota pede peça à fábrica ou vira porta.

## Tópicos
- [x] 1. Leitura (plano mestre, universo, POSICOES, GAL, memória do zoom máximo, código da galáxia e das peças).
- [x] 2. Estudo (acima) e contrato `docs/integracoes/niveis-de-detalhe.md`.
- [x] 3. Cortador `scripts/pecas/piramide.py` (cortar, enxertar, publicar, catálogo).
- [ ] 4. Contrato na main e aviso às frentes 2 a 5.
- [ ] 5. Motor `lod/` + testes.
- [ ] 6. Planetas, estações, naves, sede, especialistas, workers, cinturão pelo motor; limite de zoom.
- [ ] 7. Testes e typecheck na VPS; conferência local em 1440 e 375.
- [ ] 8. Push na main; Spider, Distilla, memória, Supabase.
