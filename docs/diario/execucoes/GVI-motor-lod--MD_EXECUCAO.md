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
- [x] 4. Contrato na main (`805b1326`) e aviso às frentes 2 a 5 (pedido de peças 4K à fábrica, em ordem de prioridade).
- [x] 5. Motor `lod/` + testes (`tests/unit/galaxia-lod.test.ts`).
- [x] 6. Toda peça parada de `PecaNoSvg` (estações, naves, sede, especialistas, workers, sol, planetas) e a base da superfície pelo motor; limite de zoom pelos corpos grandes na vista. O cinturão (`CinturaoDeAsteroides`) desenha a própria imagem e as pedras têm pirâmide (`asteroides/<n>`), mas o componente ainda não passa pelo motor: as pedras são pequenas e não seguram zoom.
- [x] 7. Testes e typecheck na VPS (`~/build/gvi-motor-lod`: `tsc --noEmit` limpo, 7 arquivos da galáxia e das peças com 141/141). Conferido no servidor local (`gvi-motor-lod-web`, porta 3193, dados reais do Fly) em 1440 (estação Vega: a câmera para em ×46 com a estação a ~1536 px e os ladrilhos do nível 1; planeta K2CON até ×412 com a superfície no nível 2 e o close-up) e em 375 (sol no nível 1, sem erro).
- [x] 8. Push na main; Spider (TREINAMENTO §7.x), Distilla (§16), memória `docs/memorias/2026-10-31--claude-code--gvi-motor-lod.md`, Supabase.

## Estado e o que falta (dito, não escondido)
- **Peças no bucket** (`galaxia-lod`, versão `2026-10-31a`, 67 corpos): as peças atuais cortadas, sem ganho de resolução (nível 0 a 2). Por isso as estações e naves param cedo (a ~1,5x da peça: estação Vega em ×46). Cada pedaço 4K que a fábrica publicar empurra o limite daquele corpo 4x para frente, sem deploy.
- **Pedido à fábrica (frente 4):** Real-ESRGAN x4 ou Gemini das estações, naves, sede, worker, satélite, cruzador, fundição, estaleiro e especialistas; depois os planetas e as superfícies em 4096 com pedaços 4K nos nós dos projetos.
- **Seções (`secoes/<projeto>--<seção>`)**: o formato está no contrato; o componente `CorpoEmNiveis` está pronto para a frente 2/3 usar.
- **Achado:** o Storage do Supabase devolve `Cache-Control: private, no-cache` mesmo com o cabeçalho no envio; o disco do navegador vem da Cache API do motor.
- **Ambiente local:** o `node_modules` do checkout principal está incompleto (`@next/env`, `lucide-react`); o worktree usou junções para o `node_modules` do worktree `central-de-comando-c16b94` e `lucide-react` ganhou junção no principal.

## Rodada 2 (31/10): chegar em tudo (pedido do chat de acabamento)
- **Zoom em direção ao corpo:** o botão +, a tecla + e o duplo clique/toque aproximam com o corpo em foco parado no centro da área livre (a seção aberta, o projeto em foco ou, sem foco, o corpo mais perto do centro). Antes o zoom ia ao meio do quadro e o planeta saía da vista. Afastar continua pelo meio.
- **Ir até aqui:** botão em cada seção da lista do projeto e no alto do painel da seção. Usa o `irAteSecao` da frente 2 (o mesmo da busca), agora com voo que segue a base a cada quadro (`seguirRef` + `ondeEstaASecao`: medida na tela quando a base está desenhada; antes disso, a posição girada pelo ângulo do chão). A base chega com ~70% da área livre.
- **Motor:** o aviso de "ladrilho chegou" e o da câmera usam `noProximoQuadro` (rAF com reserva no relógio) e o `img.decode()` tem prazo de 250 ms. Com a aba ou o painel escondidos, o decode não terminava, os 6 pedidos ficavam presos e nenhum ladrilho entrava na tela.
- **Conferido** (Chrome headless pelo Playwright, `next dev` local, dados reais): 1440 e 375. IOCUS com foco do ×6,6 ao ×385 sempre no centro. Seção Site pelo "Ir até aqui" no centro da área livre (acima da gaveta no 375) e no máximo com 1335 px no nível 2 (16 ladrilhos). Estação Vega parada em ~1536 px, nível 1. Typecheck limpo e 720 testes na VPS.
- **Ainda segura o zoom antes do fim:** corpos com peça antiga na vista, como a estação Vega (1024 px) e a estação da Distilla agindo no IOCUS. A nave perto da estação Vega para em ×36 por causa dela. Andam sozinhos quando a fábrica publicar as versões 4K.

## Rodada 3 (31/10, noite): conferir o limite com as peças 4K da fábrica
Método do Prompt-Lens aplicado à conferência: um corpo por vez, medir na tela, ver a imagem, anotar, só então o próximo.

- **Bucket** (`indice.json`, lido nesta rodada): a fábrica publicou as versões `f`/`g` com pirâmide até o nível 3 (4096 px) de todas as estações, naves, sede, worker, satélite, cruzador, fundição, estaleiro, porto, planetas, superfícies do IOCUS e do K2CON, 19 seções, aranhas e peças de ação. Ficaram na versão `a`: **sol (nível 1, a peça tem 720 px)**, `servico-*` (nível 0, 384 px; não aparecem mais como corpo na galáxia, só as `estacao-servico-*`), `parte-*`, `portal-de-salto`, `spider-hero*` (nível 1), astronauta, carga, cargueiro, edwin, asteroides (nível 0) e as superfícies 1, 2, Áurea, Fensor e Via Permuta (nível 2; não seguram a câmera, ficam com o relevo por cima).
- **Medido na tela** (Chrome headless pelo Playwright, `next dev` local na porta 3193 com `PAINEL_API_URL` do Fly; roda do mouse sobre o corpo até ele parar de crescer):

| corpo | 1440 (antes → agora) | 375 |
|---|---|---|
| estação Vega | ×46, nível 1 → **×149**, 6144 px, nível 3 | **×122**, 3072 px (6144 do aparelho), nível 3 |
| sede | → **×140**, 6144 px, nível 3 | — |
| planeta IOCUS | ×412 (já ia) | **×412**, superfície e Admin no nível 3 |
| **sol** | **×18**, 1537 px, nível 1 | **×15**, nível 1 |

- **O que ainda segura o zoom antes do fim: o sol.** Pedido à fábrica feito no código: `sol` entrou na lista `CATALOGO` do `scripts/pecas/fabrica_pedidos_gvi.py` (Real-ESRGAN x4 com o alfa original, como as 25 de antes). **Não rodado:** esta máquina não tem acesso SSH à VPS. Para entrar na fila, na VPS, depois do merge desta branch na main: `cd ~/fabrica-repo && git pull && python3 scripts/pecas/fabrica_pedidos_gvi.py` (só acrescenta o que falta). Quando publicar, o limite do sol anda sozinho, sem deploy.
- **Nitidez no máximo:** a estação Vega em ×122 (375) mostra o acabamento do Real-ESRGAN: liso, sem pixel nem borrão de esticar, mas sem detalhe novo. Detalhe novo por ladrilho é o modo `gpt` da fábrica (o que as seções usaram).
- **Achados de ambiente (fatos, não regras):** (1) o Chrome headless desta máquina caiu ("Target crashed") no zoom fundo quando ela tinha ~1,6 GB livres; com ~4 GB livres não caiu. O processo da página vai de ~700 MB a ~1,3 GB quando um corpo passa de ~4500 px na tela, e o mesmo pico aparece sem os filtros `drop-shadow` e com `overflow: hidden` no SVG (testado por CSS injetado): não é regra do painel, é a rasterização em software sem GPU. (2) o `git fetch` falha com o `GH_TOKEN` do ambiente (conta `aureacustodia`); funciona com `env -u GH_TOKEN`. (3) `node_modules` por link simbólico para o worktree `gvi-projetos-dos-planetas-69e02f` (raiz, `apps/painel`, `packages/ui`).
- **Script da conferência** (fica fora do Git, no scratchpad da sessão): `zoom.cjs <largura> <altura> <corpo,...>` com `DPR`, `RODA`, `LOG`, `CSS`, `SEMFILTRO`; mantém o ponteiro dentro do palco (com o ponteiro fora, a roda rola a página e o corpo "para" sem ser o limite: foi o que pareceu na primeira medida em 375).
