# Visualizações criativas no celular — auditoria e correções (2026-10-30)

Pedido do Gabriel: "Garanta que todas as visualizações criativas que temos na plataforma funcionem no mobile também! Vai auditorando elas todas por favor".

Método: painel local (Next dev) lendo a API real em modo só leitura (espelho local), emulação de 375×812 (celular) e 768×1024 (tablet); em cada tela, medidor de estouro horizontal (`scrollWidth`, elementos fora da viewport sem rolagem própria), alvos de toque pequenos, texto miúdo, e capturas rolando até o desenho.

## Quadro das visualizações

| Visualização | Onde | Celular | O que foi feito |
|---|---|---|---|
| Galáxia da frota | `/` | retrato próprio (viewBox 720×1000), toque, pinça | Antes do polimento da outra sessão (câmera com voo, mundo esticado, controles retráteis) o nome de planeta saía do quadro no retrato; a correção própria (`manterONomeNoQuadro`) foi retirada porque o mundo agora passa do quadro e a câmera enquadra. **No celular os três grupos de controles (Navegação, Buscar, Camadas) empilham sobre o topo do desenho e cobrem o planeta de cima (Áurea) e o Spider**: aviso enviado à sessão da galáxia, dona do HUD, que resolveu (main `20d49a2`): no celular as cabeças dos grupos ficam numa linha só e o grupo aberto ocupa a linha inteira |
| Mapa do Spider | `/spider` | canvas com HUD sobre o desenho | **Controles cobriam ~40% do mapa**: auditado antes da sessão do Spider recolher os controles em grupos ("Busca e camadas", "Zoom", "Minimapa", "Situação e legenda"); mesclado por cima do layout dela: filtros numa linha que rola de lado, alvos de 36 px e o "Limpar/Ocultar controles" acima da linha da legenda (cobria o botão dela) |
| Núcleo do Vega | `/vega` | nós da órbita saíam da seção ("Code", "API do…" cortados) | abaixo de 560 px os nós vão para uma fileira sob o logotipo (`VegaNucleo.tsx`) |
| Mapa A2A | `/vega?aba=conexoes`, `/conexoes` | diagrama de 760 px rolando de lado, começando no canto vazio | abre centralizado no Vega e na infraestrutura (`VegaMapaA2A.tsx`) |
| Central de comando (mapa da operação) | `/comando` | pilha vertical, sem estouro | rótulos de 8,5 px sobem para 10,5 px |
| Painel do projeto na galáxia | `/` | gaveta de baixo | idade do agente 8,5 px → 10,5 px |
| Cabeçalho do painel | todas | "Centro de comando" quebrava em 3 linhas | nome da tela numa linha só, com reticências (`AppShell.tsx`) |
| Edwin (gravador) | `/edwin` | cabe e funciona | nada |
| Carta comercial | `/clientes/comercial` | retrato próprio, pinça | sem estouro; os botões de zoom ficam sobre a linha "Fechado" na parte de baixo (não corrigido) |
| Conversa / roteamento | `/chat` | cabe | nada |
| Carteira, Workers, VMs, Projetos, Tarefas, Execuções | idem | sem estouro horizontal | nada |

## Achados que não são desta mudança
- `@painel/vega` não exporta o `DistillaMarca` (a pasta `src/distilla` existe, o `index.ts` não a reexporta): `SubagenteCard` quebra e 2 testes de `chat-distilla` falham.
- `sem-mock-fora-da-demonstracao.test.ts` não conhece a página `/spider` (lista de telas desatualizada).
- Avisos de console antigos: `<svg height="auto">` e o atributo `arrastando` passado a um elemento DOM.
- Botões "Detalhes" de Conexões têm 27 px de altura.

## Como repetir
Subir `next dev` com `PAINEL_API_URL` apontando para um espelho local só de leitura (GET repassado ao Fly com a chave interna; login local), emular 375 e 768 e rodar o medidor de estouro em cada rota.

## Remedição (2026-10-31, conta nova)
Build de produção do Next na VPS (`~/build/galaxia-posicoes`, `next build` + `next start` em 127.0.0.1:3150, túnel SSH), dado real pelo espelho só-leitura (GET ao Fly; a chave interna fica no computador do Gabriel, a VPS chega ao espelho por túnel reverso). Medidor: elemento com caixa fora da largura e sem ancestral que o recorte, mais `scrollWidth` do documento.

| Tela | 375 | 768 |
|---|---|---|
| Galáxia `/` (44 corpos carregados) | 0 fora, scrollWidth 375 | 0 fora, scrollWidth 762 |
| Mapa do Spider `/spider` | 0 | 0 |
| Núcleo do Vega `/vega` | 0 | 0 |
| Mapa A2A `/vega?aba=conexoes` | 0 | 0 |

Visto de passagem (não é estouro): o cartão de instalação (APK no celular, Windows no tablet) abre por cima do desenho até ser fechado; é da frente dos cascos Android/Windows.

## Arrastar a galáxia no celular e no APK (2026-10-31, 3h)
Relato do Gabriel: "ao tentar movimentar a galáxia, ela só fica movimentando o plano de fundo em relação ao sol central, não movimenta mais nada e não mostra mais nenhum elemento".
- O emulador do desktop **não reproduz**: o transform da câmera muda certo com toque sintético; o problema é da GPU e do vídeo do Android.
- Causas tratadas (só com `pointer: coarse`; o desktop fica igual):
  1. `will-change: transform` ligado na camada do mundo a cada arrasto (desde `f317f53`): a camada inteira vira textura acima do limite do celular e some; só o céu (canvas) continua desenhando. No toque não liga mais (`toqueRef` em `aplicar`).
  2. O sol era o único vídeo no toque, dentro de `foreignObject`: no Chrome do Android e no WebView do APK o vídeo é camada própria e não segue o transform (o sol "parado no meio"). No toque o sol é imagem (`PecaNoSvg`).
  3. 68 filtros CSS e 25 de gravação (`feSpecularLighting`) repintados a cada quadro: no toque saem durante o arraste, sem transição, e voltam ao soltar (`.ceu.arrastando .svg *`).
- Conferido no build de produção da VPS em 375 (toque emulado: arraste move a câmera, sol `<image>`, nenhum vídeo, `will-change` vazio, 0 filtros no meio do arraste e 68 de volta depois) e em 1440 (sol em vídeo e filtros como antes). Publicado na main `e6c3ee6`, Vercel READY. **Falta o Gabriel olhar no aparelho** (no APK, reabrir o app para buscar a versão nova).
- Armadilha de conferência: o primeiro print logo depois de navegar sai com a galáxia e o HUD vazios (quadro de entrada); o segundo vem certo.

### Segunda rodada (Gabriel: "Ainda falha")
- Toque **real** pelo DevTools (`Input.dispatchTouchEvent`) num Chromium de celular na VPS (Playwright, 393×851, DPR 2,75, `isMobile`, `hasTouch`): arraste e pinça movem a câmera e todos os corpos. Não reproduz; o que falha é a pintura no aparelho (o Chrome do Android mostra o fundo onde o desenho não foi rasterizado, e só o céu em canvas segue).
- Corte de custo de pintura no toque: nenhum filtro no SVG (gravação das logos com `feSpecularLighting` e as sombras), e `--inv` gravado no `<svg>` só quando o zoom muda (antes, a cada quadro, recalculando o estilo do desenho inteiro). Com CPU 6x mais lenta: 17 quadros/s no arraste.
- Main `3a19752`, Vercel READY. Script do teste: `toque-real.mjs` (receita no Spider §7.5).

### Terceira rodada (Gabriel: "Ainda falha"; "a visualização do Spider funciona perfeitamente")
- A pista do Gabriel: o mapa do Spider e o céu da galáxia são `<canvas>` e andam; o que trava é o SVG, repintado inteiro a cada quadro do arraste. No emulador do desktop a GPU do PC dá conta; no celular e no tablet de verdade, não.
- Mudança (só no toque): durante o gesto o SVG **não se repinta**. O desenho já pintado anda inteiro como camada do compositor (`transform: translate3d(...) scale(...)` no `<svg>`, `transform-origin: 0 0`), calculado da câmera do começo do gesto (`toqueBaseRef`); ao soltar, a câmera entra no `<g>` numa repintura só e o `<svg>` volta ao lugar. O `<svg>` no toque fica com `overflow: hidden` (a camada é do tamanho da tela, nunca do mundo). O render do React durante o gesto usa a câmera do começo (sem andar em dobro).
- Conferido na VPS com toque real (CDP): no meio do arraste a câmera do `<g>` fica igual e o `<svg>` anda 56×42 px (7 passos de 8×6); depois do arraste a câmera fica no lugar certo; pinça leva o zoom de 0,59 a 2,17. Capturas no meio e no fim com todos os corpos. Tipos e 620 testes verdes.
- Main `23896e3`, Vercel READY.

### Quarta rodada: a causa achada num Android de verdade na VPS (Gabriel: "usar um simulador de android na VPS")
- Android 15 em Docker (redroid, sem KVM) na VPS, com o WebView 128 do sistema (o motor do APK), toque do próprio Android (`adb input swipe`) e modo toque ligado pelo DevTools. Receita e scripts: `scripts/android-na-vps/`.
- **Reproduzido**: em modo toque, depois do arraste, o sol e os planetas somem da tela; ficam céu, asteroides e naves. Sem modo toque, o mesmo build funciona.
- **Onde quebra**: a pintura do navegador (captura pelo DevTools) tem tudo no lugar certo; a tela do Android não. Os `<image>` estão no DOM, carregados e dentro da tela. É o compositor do Android que mostra o quadro sem as imagens: decodificação de imagem em segundo plano ("checker-imaging"), que com a galáxia mudando a cada quadro nunca alcança. O desktop não usa esse caminho, por isso nenhum emulador de desktop mostrava.
- **Correção**: `decoding="sync"` em todo `<image>` dos SVGs da câmera (`components/pecas/decodificar.ts`, espalhado em `PecaVisual`, `LogoGravada`, `CinturaoDeAsteroides`, `SuperficieDoPlaneta`, `lod/CorpoEmNiveis`). Com ele, no mesmo Android, o sol e os planetas ficam na tela depois do arraste. Sem ele, três rodadas seguidas perderam os corpos.
- Tipos e 681 testes verdes na VPS. Main `a4cde1f`, Vercel READY.
- Depois de pinça pelo DevTools, a tela do redroid alterna entre dois quadros de momentos diferentes. O zoom aplica (×4,1 na pintura), mas o `screencap` não serve para julgar o zoom.
