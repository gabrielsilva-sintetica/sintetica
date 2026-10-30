# Peças da galáxia da frota (D1, D1b, D1c)

Peças paradas desenhadas no ChatGPT (GPT Imagem) com a marca do Vega embutida; loops no Grok Imagine a partir delas (primeiro quadro = último quadro = a fonte); o sol em loop do Veo (Antigravity). Tratamento por `scripts/pecas/` e fluxo em `docs/integracoes/pecas-visuais.md`. A tela lê tudo pelo catálogo `apps/painel/components/pecas/catalogo.ts`. Originais, máscaras e vídeos brutos em `C:\dev\_painel_assets_originais\galaxia\` (fora do Git).

| Arquivo | O que é na tela | Tamanho |
|---|---|---|
| `sol.webp` / `sol-loop.webm` | o sol no centro: o Vega, cérebro do painel (loop Veo com alfa) | 720 px / 384 px |
| `estacao-de-batalha.webp` / `-loop.webm` | estação de batalha de um Grok Bot central, estilo Star Wars: o prato do superlaser é o monograma do Vega; loop com janelas piscando, monograma pulsando e luz correndo na trincheira | 560 px / 480 px, 6 s |
| `estacao-vega.webp` / `-loop.webm` | estação de comando do Vega: anel cortado pelo corte lilás, monograma no núcleo; hangares respirando | 560 px / 480 px, 6 s |
| `estacao.webp` / `-loop.webm` | bot de tarefa em órbita do planeta: módulo com a máscara e painéis em forma de corte; células cintilando | 320 px / 384 px, 6 s |
| `lua.webp` / `-loop.webm` | agente em órbita: lua com o monograma desenhado pelas crateras, que acendem e respiram | 320 px / 384 px, 6 s |
| `nave.webp` / `-loop.webm` | nave nas rotas do Vega: monograma deitado; motores pulsando (na galáxia fica parada) | 256 px / 384 px, 6 s |
| `planeta-1.webp` a `planeta-6.webp` / `-loop.webm` | um planeta por projeto (variação estável pelo slug), cada um com a marca: anel com o corte, fenda do corte, aurora da máscara, olho da tempestade na máscara, lava e luzes de cidade no monograma; loop com o projeto trabalhando ou focado | 320 px / 384 px, 6 s |
| `worker.webp` / `-loop.webm` | worker: agente num chat de navegador; drone com a máscara como cabeça e o corte nas asas, perto de quem o comanda | 192 px / 256 px, 6 s |
| `carga.webp` / `-loop.webm` | carga: o resultado que um worker acabou de entregar, voando até a estação | 160 px / 192 px, 6 s |
| `fontes/*.jpg` | fontes 1080 de fundo preto para o Grok Imagine (precisam estar no ar para o Grok carregar) | 1080 px |

Todos os loops são WebM VP9 com alfa (`yuva420p`), casco sólido pela máscara do corpo; sem MP4 (não tem alfa). O céu ao fundo é `../vega/gpt-ceu-constelacao-1672.webp`. Descritores em `assets-src/galaxia/`. Quem usa: `features/agentes/frota/GalaxiaDaFrota.tsx` por `components/pecas/PecaVisual.tsx`.
