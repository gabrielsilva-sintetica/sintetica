# Peças da galáxia da frota (D1, D1b, D1c)

<!-- aviso-do-metodo -->
> MÉTODO DO GABRIEL (leia sempre; fonte: [processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md](../../../../../processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md); regras na íntegra: processo/06 e 07)
> 1. Leitura pesada (repositório, banco, Spider, índices, arquivos) NÃO fica na conversa do Vega: vai para o leitor (CLI do Cursor, workers de IA gratuitos pelo navegador como DeepSeek/GPT/Grok, API do Gemini para busca por sentido).
> 2. O leitor não resume: entrega o EXATO: arquivo, link e caminho exatos, o índice do que mais ler, quais toolkits, scripts, máquinas, VMs e workers usar e quais regras seguir.
> 3. O agente repassa aos Diretores e Gerentes só o que cada um precisa, com esse mapa; eles fazem o processamento pesado.
> 6a. NUNCA, NUNCA, JAMAIS, diga que algo funciona ou não funciona sem testar de fato (palavras do Gabriel, 01/11: "Para de pressupor"). Rode o teste real, cite o que observou; sem teste, diga "não testei".
> 7. Método completo (tudo que o Gabriel definiu e está montado): [processo/09_METODO_COMPLETO_DE_EFICIENCIA.md](../../../../../processo/09_METODO_COMPLETO_DE_EFICIENCIA.md)
<!-- /aviso-do-metodo -->

Peças paradas desenhadas no ChatGPT (GPT Imagem) com a marca do Vega embutida (a máscara e o corte; o monograma é da Sintetica e não entra nas peças do Vega, rodada de 2026-10-30); loops no Grok Imagine a partir delas (primeiro quadro = último quadro = a fonte); o sol em loop do Veo (Antigravity). Tratamento por `scripts/pecas/` e fluxo em `docs/integracoes/pecas-visuais.md`. A tela lê tudo pelo catálogo `apps/painel/components/pecas/catalogo.ts`. Originais, máscaras e vídeos brutos em `C:\dev\_painel_assets_originais\galaxia\` (fora do Git).

| Arquivo | O que é na tela | Tamanho |
|---|---|---|
| `sol.webp` / `sol-loop.webm` | o sol no centro: o Vega, cérebro do painel (loop Veo com alfa) | 720 px / 384 px |
| `estacao-de-batalha.webp` / `-loop.webm` | estação de batalha de um Grok Bot central, estilo Star Wars: a máscara do Vega acesa no prato do superlaser, selos do corte no casco; loop com a máscara pulsando e luz correndo na trincheira | 1024 px / 720 px, 6 s |
| `estacao-vega.webp` / `-loop.webm` | estação de comando do Vega: anel cortado pelo corte lilás, a máscara acesa no núcleo; hangares e máscara respirando | 1024 px / 720 px, 6 s |
| `estacao.webp` / `-loop.webm` | bot de tarefa em órbita do planeta: módulo com a máscara e painéis em forma de corte; células cintilando | 320 px / 384 px, 6 s |
| `nave.webp` / `-loop.webm` | nave nas rotas do Vega: caça esguio apontando para a direita, as fendas dos olhos no nariz e o corte na fuselagem; motores pulsando (na galáxia fica parada) | 512 px / 384 px, 6 s |
| `planeta-1.webp` a `planeta-6.webp` / `-loop.webm` | um planeta por projeto (variação estável pelo slug), cada um com a marca do Vega: anel com o corte, fenda do corte, aurora da máscara, olho da tempestade na máscara, lava e luzes de cidade desenhando a máscara e o corte; loop com o projeto trabalhando ou focado | 1024 px / 720 px, 6 s |
| `planeta-<slug>.webp` / `-loop.webm` | planeta próprio de cada **cliente** (K2CON, Áurea Custódia, IOCUS, FENSOR, Via Permuta), com a logo da empresa como parte do planeta, sem a marca do Vega | 1024 px / 720 px, 6 s |
| `sede-sintetica.webp` / `-loop.webm` | a **sede da Sintetica** (o Painel A2A), no canto: estação-quartel-general com o monograma da Sintetica no núcleo | 1024 px / 720 px, 6 s |
| `estacao-<slug>.webp` / `-loop.webm` | estação de cada **projeto da Sintetica** (Veluna, Distilla, Site), com a logo do projeto | 768 px / 512 px, 6 s |
| `servico-*.webp` | módulos da infraestrutura real em órbita da sede: Supabase, Fly.io, Vercel, GitHub, Google Drive (paradas) | 384 px |
| `cruzador.webp` | gerente (Claude Code, Antigravity, GPT de desktop, Cursor CLI): cruzador com a logo gravada na placa do flanco. GPT + upscaling no Gemini Pro | 512 px (mini 256); loop do Wan 2.2 (T4 do Colab, i2v fp16, ida e volta sem emenda, alfa por `alfa.sh`) 384 px, 417 KB |
| `fundicao.webp` / `-loop.webm` | indústria de GPU (Colab, Kaggle, Lightning AI, Modal): fundição com o cadinho âmbar e a logo na placa. GPT + upscaling no Gemini Pro (2048) | 512 px (mini 256); loop do Wan 2.2 (ida e volta, alfa por `alfa.sh`) 384 px, 417 KB |
| `estaleiro.webp` | fábrica (Cursor Cloud, Colab, VM): estaleiro orbital em U com a nave em construção; a logo da ferramenta é gravada na placa redonda (`placa` no catálogo). GPT + upscaling no Gemini Pro (2048) | 512 px (mini 256) |
| `worker.webp` / `-loop.webm` | worker: agente num chat de navegador; drone com a máscara como cabeça e o corte nas asas, perto de quem o comanda | 192 px / 256 px, 6 s |
| `carga.webp` / `-loop.webm` | carga: o resultado que um worker acabou de entregar, voando até a estação; contêiner com a máscara na face | 384 px / 192 px, 6 s |
| `mini/*.webp` | a mesma imagem parada em 256 px: a galáxia usa de longe (nível de detalhe por zoom, `NivelDeDetalheContexto` em `components/pecas/PecaVisual.tsx`); toda imagem nova da pasta precisa da mini (o teste confere) | 256 px |
| `fontes/*.jpg` | fontes 1080 de fundo preto para o Grok Imagine (precisam estar no ar para o Grok carregar) | 1080 px |

Todos os loops são WebM VP9 com alfa (`yuva420p`), casco sólido pela máscara do corpo; sem MP4 (não tem alfa). O céu ao fundo é `../vega/gpt-ceu-constelacao-1672.webp`. Descritores em `assets-src/galaxia/`. Quem usa: `features/agentes/frota/GalaxiaDaFrota.tsx` por `components/pecas/PecaVisual.tsx`.
