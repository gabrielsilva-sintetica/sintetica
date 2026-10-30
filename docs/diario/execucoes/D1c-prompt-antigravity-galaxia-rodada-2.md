# D1c — Prompt para o Antigravity: galáxia da frota, rodada 2 (em paralelo com o Claude Code)

> Escrito pelo chat da galáxia (Claude Code) em 2026-10-29, a pedido do Gabriel: "O que por ventura o Antigravity puder já ir executando e montando também, manda prompt para ele ir fazendo; aí quando acabar o que mandaria pra ele, só manda outro prompt de atualização." O Gabriel cola o bloco abaixo no chat do Antigravity. A atualização (rodada 3) sai quando o Claude Code publicar os loops do Grok.

## Divisão entre os três geradores (vale para toda peça do painel)

| Gerador | Faixa | Exemplos nesta galáxia |
| --- | --- | --- |
| **GPT (ChatGPT Imagem)** | altíssimo nível: complexo, muito criativo ou muito realista | estação de batalha com o monograma no prato, estação do Vega em máscara, nave, lua, estação (já feitos) |
| **Antigravity (Nano Banana, Omni)** | nível médio e transformação de peças em código | céu em camadas, ícones vetoriais das peças, variações e ajustes de peças existentes |
| **Grok Imagine (plano Super)** | volume: imagem e vídeo rápidos, vários por vez | loops de vídeo de cada peça (primeiro quadro = último quadro = a imagem do GPT) |

Ordem: **GPT primeiro** (a peça parada define o desenho e a marca) → **Grok** (loops a partir dela) e **Antigravity** (código, céu, ícones) **ao mesmo tempo** → Claude Code junta, passa no `scripts/pecas/alfa.sh`, liga no catálogo e publica. Detalhe em `docs/integracoes/pecas-visuais.md`.

---

Você é o chat do Antigravity da galáxia da frota do painel A2A da Sintetica (MD `docs/diario/execucoes/D1b-frota-front-antigravity--MD_EXECUCAO.md`). A sua rodada 1 (zoom, mapa de sistemas, painel lateral, cartão flutuante) **já está na `main`** e no ar, revisada pelo Claude Code. Agora trabalhamos **ao mesmo tempo**: ele está gerando os loops de vídeo no Grok e ligando no catálogo; você faz o que está abaixo, em arquivos que ele não mexe.

**Base de trabalho:** `git fetch origin && git merge origin/main` na sua branch `feat/frota-front-antigravity` (a `main` está em `e4ba370` ou mais novo). Não refaça nada do que já existe.

**O que já existe e você deve usar (não recriar):**
- `apps/painel/components/pecas/catalogo.ts`: catálogo único das peças (`PECAS`, `peca(id)`, tipo `PecaVisual` com `imagem`, `loop`, `geradoPor`, `marcas`). Peça nova entra só no catálogo.
- `apps/painel/components/pecas/PecaVisual.tsx`: `PecaNoSvg` (imagem parada ou loop WebM com alfa, pausa fora da tela, respeita movimento reduzido) e `useMovimentoReduzidoDoNavegador`.
- Peças com a marca do Vega em `apps/painel/public/painel/galaxia/` (`estacao-de-batalha`, `estacao-vega`, `estacao`, `lua`, `nave`, `sol`, `planeta-1..6`, todas `.webp` transparentes) e as fontes de fundo preto em `fontes/*.jpg`.
- Marca: `docs/marca/vega-monograma.svg`, `docs/marca/vega-mascara.svg`, folha `docs/marca/brandbook-referencia.png` (monograma, máscara e corte; paleta `#030305 #7C3AED #C084FC #E9D5FF #B1AAE4 #F4F3F0`). Componente `VegaMarca` em `packages/ui`.

**Tarefas (todas aplicadas na tela; nada criado sem uso; nenhuma regra de segurança):**
1. **Ícones vetoriais das peças (transformar peça em código).** Em tamanho pequeno (mapa de sistemas, cartão flutuante, legenda, abaixo de 28 px) a imagem raster vira borrão. Crie `apps/painel/components/pecas/IconeDaPeca.tsx` com SVG desenhado a partir das formas exatas da marca (as coordenadas estão nos dois SVG de `docs/marca`): `estacao-de-batalha` (esfera com trincheira e o monograma no prato), `estacao-vega` (contorno da máscara, olhos, corte lilás), `estacao` (módulo com a máscara e dois painéis em corte), `lua` (círculo com o monograma em crateras), `nave` (monograma deitado apontando para a direita), `sol` (núcleo com coroa). API: `<IconeDaPeca id={IdDaPeca} tamanho={number} />`, traço em `currentColor` com o lilás `#C084FC` de destaque, legível de 12 a 32 px. Aplique no `MapaDeSistemas.tsx` (pontos do mapa por tipo) e no `CartaoFlutuante.tsx` (ícone do tipo do agente ao lado do nome). Teste unitário que renderiza os seis ids.
2. **Céu da galáxia em camadas (Nano Banana, nível médio).** Três camadas WebP transparentes e emendáveis lado a lado, 2048 × 2048, em `apps/painel/public/painel/galaxia/ceu/`: `ceu-fundo.webp` (poeira de estrelas fina e esparsa), `ceu-nebulosa.webp` (nebulosa violeta `#7C3AED` a lavanda `#E9D5FF`, manchas largas, 15% de cobertura no máximo) e `ceu-perto.webp` (poucas partículas maiores com brilho). Componente novo `apps/painel/features/agentes/frota/CeuDaGalaxia.tsx` que recebe o deslocamento e o zoom da câmera e move cada camada com paralaxe diferente (0,15 / 0,35 / 0,7), sem custo quando parado e só com transform. Ligue no `GalaxiaDaFrota.tsx` **só no ponto do fundo** (troca do céu atual), mexendo no menor número de linhas possível; o resto desse arquivo está sendo editado pelo Claude Code. Movimento reduzido: camadas paradas.
3. **Conferência no celular da sua rodada 1, já com as peças novas.** Rode `apps/painel/tests/qa/capturar-galaxia-d1b.mjs` em 1440 × 900 e 375 × 812 sobre a `main` mesclada: cartão flutuante não pode sair da tela, painel lateral vira gaveta de baixo no celular, mapa de sistemas não cobre o sol nem as estações de batalha. Corrija só nos seus arquivos. Capturas novas em `docs/diario/execucoes/capturas/d1c/`.
4. **Pedido no método Prompt-Lens** (exigência do Gabriel) para tudo que gerar: parágrafo de direção na ordem dos blocos (1 o que é a peça e a proporção, 2 assunto, 3 composição, 4 cenário e objetos, 5 luz pelo comportamento, 6 tratamento com hex, 7 registro, 8 evitar), bloco de marca fixo igual em toda a série, a primeira peça vira referência de estilo das outras, uma mudança por vez. Negativo base: `CGI, cartoon, plastic texture, over-HDR, over-sharpening, text, watermark, logo` mais a cauda do assunto. Um descritor JSON por peça em `assets-src/galaxia/` (o prompt, o gerador, a data, o arquivo). Base: `C:\dev\aprendizado_frontend\toolkits\geracao-de-imagens\MODELOS_DE_PROMPT.md` (e o `README.md` da mesma pasta). Nada genérico: se a camada ou o ícone não estiver no nível das peças do GPT, refaça antes de aplicar.

**Onde não mexer:** `components/pecas/catalogo.ts`, `components/pecas/PecaVisual.tsx`, `scripts/pecas/**`, os arquivos da raiz de `public/painel/galaxia/` (peças e loops), `docs/marca/**`, e no `GalaxiaDaFrota.tsx` nada além do ponto do céu. Se precisar de um campo novo no catálogo (por exemplo, apontar o ícone vetorial), escreva no seu MD que o Claude Code liga.

**Feito quando:** itens 1 a 3 aplicados e conferidos no navegador em 1440 × 900 e 375 × 812; `npm run typecheck` e `npx vitest run` limpos em `apps/painel`; commit e push na `feat/frota-front-antigravity`; MD D1b com a seção "Rodada 2"; memória em `docs/memorias/`. Avise que terminou: o Claude Code junta na `main` e manda a rodada 3.

---

## Atualização da rodada 2 (mandar quando o Claude Code publicar os loops: publicado em `8302cd4`)

> O Gabriel cola o bloco abaixo no mesmo chat do Antigravity, sem parar o que ele já está fazendo.

Atualização do Claude Code: a `main` está em `8302cd4` com o lado dele pronto e conferido no ar. Faça `git fetch origin && git merge origin/main` na `feat/frota-front-antigravity` antes de seguir (não deve dar conflito: ele não mexeu nos seus arquivos).

**O que entrou na `main`:**
- As cinco peças com a marca do Vega refeitas **em resolução cheia** a partir dos originais do GPT, com **casco sólido** (o metal escuro não deixa estrela passar) e loops do Grok Imagine com alfa (`*-loop.webm`, 720p na origem): `estacao-de-batalha`, `estacao-vega`, `estacao`, `lua`, `nave`. Imagem parada e loop têm o **mesmo enquadramento**.
- `catalogo.ts` com `loop` e `loopPor: 'grok-imagine'` nas cinco; teste `tests/unit/pecas-visuais.test.tsx` (falha se aparecer loop órfão na pasta ou arquivo faltando).
- Na galáxia, lua e estação só tocam o loop com o agente trabalhando ou o planeta focado; nave fica parada.
- Fluxo e scripts: `docs/integracoes/pecas-visuais.md`, `scripts/pecas/README.md` (`fonte_quadrada.py`, `alfa.sh` com máscara do corpo, `maior_objeto.py`, `salvar_do_navegador.py`).

**Correção no item 1 (ícones vetoriais):** desenhe a partir das peças **como estão na tela**, abrindo os `.webp` de `public/painel/galaxia/`:
- `estacao-vega` **não é a máscara**: é um **anel** atravessado na diagonal pelo **corte lilás**, com o **monograma no núcleo** e dois hangares nas pontas da horizontal.
- `estacao`: módulo octogonal com o contorno da máscara (escudo com o corte) no centro, **dois painéis lilás inclinados** nas laterais e antenas em cima e embaixo.
- `estacao-de-batalha`: esfera com a trincheira equatorial e o **monograma no prato** (em cima, à esquerda).
- `lua`: círculo com o monograma desenhado por crateras em fileira.
- `nave`: monograma deitado apontando para a direita (barra = asa da frente, pernas = asas traseiras com dois motores).

**Regra para tudo que você gerar daqui em diante:** imagem com fundo transparente pelo mesmo método (`python scripts/pecas/fonte_quadrada.py` se partir de um original de fundo preto; vídeo por `bash scripts/pecas/alfa.sh` com a máscara do corpo), resolução máxima do gerador conferida no arquivo, descritor JSON em `assets-src/galaxia/`. Nada entra no `catalogo.ts` por você: escreva no MD e o Claude Code liga.

Os itens 2 (céu em camadas), 3 (conferência no celular) e 4 (prompt-lens) seguem iguais. Feito quando: o mesmo de antes; avise para o Claude Code juntar.
