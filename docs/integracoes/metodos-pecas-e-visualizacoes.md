# Métodos replicáveis: peças de arte e visualizações (galáxia, mapa do Spider, universo)

Escrito em 2026-10-31 pelo chat do polimento da galáxia (`GAL`, branch `claude/galaxia-polimento-9049e4`) para o **Spider** e para todo chat que gere arte ou monte visualização. Cada método diz o que fazer, por que, e a armadilha que já custou tempo. Fluxo geral dos geradores: `docs/integracoes/pecas-visuais.md`.

## 1. Prompt de imagem: PromptLens, sempre (Gabriel, 28/10 e 31/10, "para de fazer prompt mal feito")
**Mini de 8 blocos em linha única, em inglês**, do geral ao particular, fechando com o que não pode ser:
`Create an image.` + uma frase de direção · `SUBJECT:` (inventário do que existe, com números: "nine asteroids, three rows…") · `COMPOSITION:` (enquadramento em %, fundo preto puro #000000, nada tocando nem cortado) · `LIGHT:` (uma fonte, de onde vem, o que brilha) · `TREATMENT:` (material + **paleta em hex**: basalto #1c1b22 e #3a3744, borda #c084fc, brilho #5eead4; nenhum outro matiz) · `REGISTER:` ("premium photoreal sci-fi space concept art, same family as the fleet's stations and planets") · `AVOID:` (núcleo fixo + cauda do assunto) · `1:1, highest resolution.`
- Núcleo fixo do AVOID: `CGI cartoon look, plastic texture, over-HDR, text, watermark, logo`, mais o que é específico (estrelas, nebulosa, moldura, borda).
- **Se a saída destoar, ajuste o bloco, nunca remende com pedido solto.** Caso real: a folha de asteroides saiu *pintada, estilo ilustração* porque o TREATMENT dizia só "basalt"; trocar por "photoreal macro rock surface with fine grain, pores and micro-cracks" e pôr `painted look, illustration, cartoon` no AVOID resolveu na rodada seguinte. Guarde as três rodadas no descritor (`assets-src/<frente>/<peca>.json`, modelo `assets-src/spider/estacao-spider.json`).
- Imagem para **máscara circular** (superfície de planeta): peça "full-bleed square… no horizon, no planet limb, no black margins, evenly detailed so any circular crop works".

## 2. Geradores: qual, como, e as armadilhas
| Gerador | Para quê | Como |
|---|---|---|
| **Gemini Pro** (navegador, conta do Gabriel já logada) | folha/peça em **2048 px direto**; upscaling fiel de peça de outro gerador | `gemini.google.com/app` → campo de pedido → enviar → botão "Download full size image" salva sozinho em `~/Downloads/Gemini_Generated_Image_*.jpg` (2048²) |
| **ChatGPT Imagens** | altíssimo nível de uma peça-herói (1254² ou 1536×1024) | uma aba por peça, `div.ProseMirror` + `execCommand('insertText')`, botão Enviar; trazer por link compartilhado (`scripts/pecas/baixar_link_compartilhado.py`) ou `naturalWidth` → `salvar_do_navegador.py` |
| **Grok Imagine** | loops de vídeo (6 s, 1:1, 720p com primeiro e último quadro) | `alfa.sh` transforma em WebM com alfa |

Armadilhas do navegador do app (todas já aconteceram):
- A aba do gerador tem de estar **em primeiro plano** (`tabs_select`) para o envio funcionar; em segundo plano o botão só mostra a dica.
- Digitar com `computer type` antes de o campo ter foco **perde o texto ou duplica** (aparece "…resolution.real satellite imagery…" no fim). Receita: clicar no campo → `ctrl+a Delete` → digitar **uma vez** → esperar 3 s → conferir por captura que há uma cópia só → enviar.
- O Enter do Gemini não envia: clicar no botão azul (ou `find "Submit"`). O do ChatGPT envia.
- Painel do navegador escondido: `screenshot` dá timeout, `javascript_tool` funciona.
- Originais fora do Git em `C:\dev\_painel_assets_originais\<frente>\`; o descritor aponta para eles.

## 3. Alfa de verdade (nada de quadrado preto)
- **Peça luminosa** (nave, estação com luz, joia): fundo preto puro e luz aditiva → `alfa = maior canal (com piso)`, `cor = rgb/alfa` (`scripts/pecas/mapa_spider.py`, `alfa.sh` para vídeo).
- **Peça escura** (rocha, metal escuro): luminância deixaria o corpo **translúcido** → alfa = **silhueta**: `rocha = lum > 16`; o fundo é só o fundo **largo** ligado ao canto (pontos a mais de `fecha` px de qualquer rocha, achado por inundação) devolvido ao tamanho; rachadura fina até a borda fica opaca, vão entre pedras de um aglomerado fica transparente (`scripts/pecas/asteroides.py`; `fecha` 9 nas rochas partidas, 3 nas outras).
- Armadilhas do script: `Image.fromarray(...)` **não aceita `ImageDraw.floodfill`** (falha em silêncio): usar `.copy()`. O filtro de máximo/mínimo do PIL é lentíssimo em 683²: dilatar com `numpy.roll`. Fechamento grande demais cria **blocos pretos entre as pedras**.
- **Conferir sempre sobre fundo magenta** (`alpha_composite` num PNG rosa) antes de publicar; foi assim que os blocos pretos apareceram. Também medir: canto com alfa 0, e fração de pixels escuros opacos.
- Versão pequena de 256 px em `mini/` (a galáxia troca por zoom; o teste `pecas-visuais` exige).

## 4. Visualização em SVG com câmera de canvas (galáxia)
- **Câmera em ref** (`x, y, zoom`; `lib/universo/camera.ts`): wheel `exp(-deltaY)`, arrasto e pinça por ponteiros, voo `aproximar`; o `transform` do `<g>` é escrito direto a cada quadro, sem renderizar a árvore. Só o **degrau de zoom** (7%) vira estado (para detalhe).
- **Texto de tamanho fixo na tela**: variável `--inv = 1 / (px por unidade)` posta no `<svg>` a cada quadro; `font-size`, contorno, espaçamento e distância do rótulo em `calc(var(--inv) * Npx)`. Nunca ilegível, nunca gigante.
- **Nomes desligados por padrão** (Gabriel, 31/10): nome só com mouse, foco ou o corpo mais perto do centro de perto (`data-proximo`); ao aproximar, abre o painel e o rádio fala. Chave "Nomes" desligada.
- **Mais espaço, mesmo desenho**: um fator `ESPACO` multiplica os raios; corpos mantêm o tamanho; quadro inicial = caixa de todos os corpos.
- **Céu vetorial** (`ceu.ts` + canvas): 4 camadas com paralaxe, estrelas de raio fixo em px, nebulosas com gradiente, filamentos em Bézier; a mesma lista vira SVG (`ceuEmSvg`). Determinístico (semente), sem `Math.random`.
- **Controles retráteis**: cada grupo tem cabeça que recolhe; estado em `localStorage` com `try/catch`; no celular, sem estado lembrado, abre recolhido; cabeças em linha.
- **Foco por URL**: `/?foco=<slug>` (volta do Spider) e `/spider?foco=<slug>` (ida).

## 5. Testar sem login e publicar
- Local sem login: API falsa (Node, `fleet` e `clients` de exemplo, `stream` como `text/event-stream`) + `next dev` com `PAINEL_API_URL` nela + cookie `sintetica_session` = base64url de `{userId,email,role,createdAt,expiresAt}`. Num worktree, `node_modules` por junção do checkout principal; o `@painel/ui` vem de lá (tokens novos podem faltar localmente: `--spider-a12` indefinido pinta de preto; na Vercel vem do código publicado).
- **Antes de empurrar**: `git fetch` + `git merge origin/main`, `npx tsc --noEmit` olhando `features/<sua pasta>` (a Vercel mostra um erro de tipo por vez e um build com erro **trava todos os chats**; `loading` e `decoding` não existem em `<image>` de SVG).
- Conferir no ar em 1440 e 375 (`?v=N` por causa do service worker), console sem erro, capturas.

## 6. Checklist de peça nova
descritor em `assets-src/` com o prompt PromptLens e as rodadas · original fora do Git · alfa conferido sobre magenta · `mini/` 256 px · catálogo/uso · teste · conferida na tela em 1440 e 375 · MD de execução e memória atualizados.

## Conexões
`docs/integracoes/pecas-visuais.md` (fluxo e catálogo), `scripts/pecas/README.md`, `apps/painel/features/agentes/frota/README.md` e `POSICOES.md`, `docs/diario/execucoes/GAL-galaxia-polimento--MD_EXECUCAO.md`, `GAL-docas-e-niveis--MD_EXECUCAO.md` (chat de posições), `docs/memorias/2026-10-31--claude-code--galaxia-polimento.md`.
