# Peças visuais do painel: fluxo GPT → Grok / Antigravity → catálogo

> Escrito na galáxia da frota (D1c) em 2026-10-29. Vale para toda peça desenhada do painel (estações, naves, luas, planetas, ícones, fundos). O caminho de geração em geral (contas, limites, cotas) está em `geracao-de-midia.md`; aqui fica a **ordem**, os **scripts** e o **lugar de cada peça no código**, para não refazer nada.

## 1. Quem gera o quê (decisão do Gabriel, 2026-10-29)

| Gerador | Faixa | Usar para |
| --- | --- | --- |
| **GPT** (ChatGPT Imagem, navegador) | altíssimo nível: complexo, muito criativo ou muito realista | a peça parada que define o desenho e a marca (ex.: estação de batalha com o monograma no prato) |
| **Antigravity** (Nano Banana, Omni) | nível médio e **transformação de peça em código** | ícones vetoriais a partir das peças, fundos em camadas, variações e ajustes de peças existentes, componentes |
| **Grok Imagine** (plano xAI Super, navegador) | **volume**: imagem e vídeo muito rápidos, vários por vez | loops de vídeo de cada peça, variações em lote, peças simples em série |

Os três rodam **ao mesmo tempo** sempre que uma etapa não depende da outra; a ideia é ir rápido **e** manter toda peça no nível alto (nada genérico, nada mal enquadrado).

## 2. Ordem

```
marca (docs/marca) ──► GPT: peça parada ──► fonte_quadrada.py ──┬─► Grok Imagine: loop (várias abas) ──► alfa.sh ──┐
                                                               ├─► Antigravity: ícone vetorial, céu, código ─────────┤
                                                               └─► imagem parada transparente ──────────────────────┴─► catalogo.ts ─► PecaNoSvg
```

1. **Em sequência:** a marca (`docs/marca/brandbook-referencia.png`, monograma, máscara, corte, paleta) entra no GPT; a peça do GPT é a referência de tudo que vem depois.
2. **Em paralelo:** com a peça parada pronta, o Grok faz os loops (uma aba por peça, todas de uma vez) e o Antigravity faz o que é código ou nível médio. Peças diferentes do GPT também saem em paralelo (um chat por peça, a primeira vira referência de estilo das outras).
3. **Em sequência de novo:** tratamento por script, catálogo, tela, publicação e conferência no ar.

## 3. Passo a passo com os scripts (`scripts/pecas/`)

1. **GPT.** Um chat por peça, folha da marca anexada (`anexar_brandbook` no navegador: desenha a folha num canvas e põe no campo de arquivo), prompt no mini prompt-lens (seção 4). Trazer a imagem **em resolução cheia** (canvas no `naturalWidth` → `toDataURL('image/webp', 0.95)` → o resultado da ferramenta vai para um arquivo) e decodificar com `python scripts/pecas/salvar_do_navegador.py <arquivo do resultado> <destino>`. Original em `C:\dev\_painel_assets_originais\<frente>\gpt-original\`, fora do Git.
2. **Fonte e imagem parada:** `python scripts/pecas/fonte_quadrada.py <original> <peca> [--disco cx,cy,r | --sem-disco cx,cy,r] --lado-parada <px>` grava a fonte 1080 de fundo preto (`public/painel/galaxia/fontes/<peca>.jpg`), a imagem parada transparente (`<peca>.webp`) e a máscara do corpo (`<peca>-corpo.png`, junto do original), as três com o **mesmo enquadramento**. Tira sozinho fragmentos soltos (lasca de peça vizinha da folha); `--disco` e `--sem-disco` separam peças que dividem a mesma folha.
3. **Publicar a fonte** (push na `main`): o Grok só aceita imagem carregada do domínio do painel (`Image()` com `crossOrigin`), então a fonte precisa estar no ar antes do vídeo.
4. **Grok Imagine:** uma aba por peça, modo Vídeo, fonte como **primeiro e último quadro** (loop sem emenda), 1:1, 6 s, **720p** (o máximo com quadros; 1080p só existe no vídeo sem imagem). O preenchimento é por script na página (anexa a fonte, escreve o prompt, põe o último quadro interceptando o seletor de arquivo, escolhe proporção e resolução pelos itens `menuitemradio`). Trazer cada vídeo por `fetch` na própria página → data URL → `salvar_do_navegador.py` (sem download nem confirmação). Conferir quadros (início, meio, fim) e a emenda; usar a outra variação quando a primeira deformar a marca.
5. **Alfa:** `bash scripts/pecas/alfa.sh <video> public/painel/galaxia/<peca>-loop.webm <lado> [limpeza.png|-] [<peca>-corpo.png]` → WebM VP9 com alfa de verdade. Com a máscara do corpo o casco fica sólido (as estrelas não passam pelo metal escuro), igual à imagem parada.
6. **Catálogo:** `apps/painel/components/pecas/catalogo.ts` ganha `imagem`, `loop`, `geradoPor`, `loopPor`, `marcas`. Descritor da peça em `assets-src/<frente>/<peca>.json` (prompt literal, variação escolhida, tratamento, originais).
7. **Tela:** `PecaNoSvg` (em `components/pecas/PecaVisual.tsx`) mostra o loop quando existe e o movimento é permitido, a imagem parada no resto; cada vídeo se pausa fora da tela. Na galáxia, luas e estações só tocam o loop quando o agente está trabalhando ou o planeta está focado (poucos vídeos ao mesmo tempo); naves ficam paradas (muitas cópias).
8. **Publicar e conferir no ar** (push na `main`, Vercel), em 1440 e 375 de largura.

## 4. Prompt (mini prompt-lens)

Sempre na ordem dos 8 blocos, compilada num texto só: 1 o que é a peça · 2 assunto · 3 composição · 4 cenário e objetos · 5 luz pelo comportamento · 6 tratamento com hex · 7 registro · 8 evitar (negativo base `CGI, cartoon, plastic texture, over-HDR, over-sharpening, text, watermark, logo` + cauda do assunto). Tamanho, proporção, fundo e duração no fim. Bloco de marca fixo na série, uma mudança por vez. Para loop: câmera fixa, objeto "no mesmo lugar e tamanho da imagem", só luz se mexe, nada gira. Base: `C:\dev\aprendizado_frontend\toolkits\geracao-de-imagens\MODELOS_DE_PROMPT.md`.

## 5. Falhas conhecidas

| Falha | O que fazer |
| --- | --- |
| Quadrado preto em volta do vídeo | era VP9 sem alfa ou `mix-blend-mode` (não funciona em `foreignObject`); usar `alfa.sh` |
| Metal escuro translúcido | faltou a máscara do corpo no `alfa.sh` / imagem parada antiga |
| Lasca de peça vizinha | `fonte_quadrada.py` tira; para imagem já pronta, `maior_objeto.py` |
| Grok deformou a marca (ex.: máscara virando rosto) | usar a outra variação ou reforçar no bloco 8 ("mudar o desenho da máscara, rosto") |
| Imagem do GPT pequena (640 px) | foi exportada da prévia; refazer pelo `naturalWidth` do `<img>` do chat |
| `curl` do vídeo do Grok dá 403 | baixar dentro da página (`fetch` com o login) |

## Conexões
`geracao-de-midia.md` (contas e limites), `docs/marca/` (marca), `scripts/pecas/README.md`, `apps/painel/components/pecas/README.md`, `apps/painel/public/painel/galaxia/README.md`, `docs/diario/execucoes/D1c-prompt-antigravity-galaxia-rodada-2.md` (rodada do Antigravity).
