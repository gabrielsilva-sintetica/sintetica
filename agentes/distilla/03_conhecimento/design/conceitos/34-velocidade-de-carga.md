---
id: velocidade-de-carga
titulo: "Velocidade de carga e orçamento de peso (LCP)"
familia: qualidade
grupo: carga
pergunta: "o que aparece primeiro, e quanto pesa até lá?"
estado: pronto
revisado: 2026-10-28
fontes:
  - "web.dev, Optimize Largest Contentful Paint (2020-04-30, atualizado 2025-03-31), web.dev/articles/optimize-lcp — 2026-10-28"
  - "web.dev, Rendering on the Web (2019-02-06, atualizado 2026-01-05), web.dev/articles/rendering-on-the-web — 2026-10-28"
  - "web.dev, Third-party JavaScript (atualizado 2019-08-13), web.dev/articles/third-party-javascript — 2026-10-28"
  - "tópico 26 (medição, orçamento por tipo de página, doc 11 §C) — 2026-10-01"
  - "tópico 17 (carga e code-splitting) e tópico 18 (imagens e fontes) — 2026-10-01"
  - "doc 11 §0, §1, §11, §C (pesos medidos, web-vitals, Lighthouse, orçamento) — 2026-10-01"
  - "doc 06 §1 e doc 12 §3 (site estudado A: 597 KB gz de JS, lazy que baixa sem rolar) — 2026-10-01"
  - "doc 35 §1–§4 (região da função, cascata, 164 → 134 KB) — 2026-10-24"
  - "doc 31 R16, R17 (desempenho percebido; viés de sobrevivência) — 2026-10-24"
  - "tópico 36 passos 17 e 18 (herói = LCP; fetchpriority usado demais) — 2026-10-23"
  - "medição própria: 04_recursos/ferramentas/medir-qualidade-layout.py na VM do Colab (sessão indice-qualidade-layout), páginas iniciais de 14 marcas, 375 px, CPU 4× e rede 150 ms / 1,6 Mb/s, mediana de 5 cargas frias — 2026-10-28"
medidas:
  - "LCP p75 de campo ≤ 2,5 s (bom), > 4 s ruim | web-vitals em produção, PageSpeed Insights (CrUX) | seção Como medir"
  - "LCP de laboratório, mediana de 5 cargas frias no celular limitado ≤ 2,5 s | Lighthouse ou medir-qualidade-layout.py | tópico 26"
  - "peso da 1ª carga dentro do orçamento do tipo de página (landing estática: JS ≤ 30 KB, total ≤ 600 KB) | DevTools Network, size-limit | tópico 26"
  - "imagem do LCP: 0 com loading=lazy; fetchpriority=high em ≤ 2 imagens | detectar-pilha.js ou DevTools | web.dev optimize-lcp"
topicos: [17, 18, 26, 28, 36]
docs: [06, 11, 12, 35, 31]
repos: [web-vitals, lighthouse, lighthouse-ci, size-limit, unlighthouse, quicklink, instant.page, chrome-devtools-mcp, lighthouse-ci-action]
vm: []
ferramentas: [medir-qualidade-layout.py, detectar-pilha.js]
toolkits: [pesquisa-na-vm]
starter_kit: [vanilla, nextjs]
links: [desempenho.md]
mcp: [chrome-devtools-mcp, lighthouse-mcp]
conceitos: [enfase-e-ponto-focal, primeira-dobra-e-heroi, estabilidade-visual, resposta-a-interacao, fronteira-cliente-servidor, seguranca-e-terceiros, coerencia-de-destino, imagem-ilustracao-e-iconografia, decisao-registrada-e-medicao]
tensoes: [animacao-e-transicao]
---

# 34 — Velocidade de carga e orçamento de peso (LCP)

## Em uma frase
A página vale o que aparece primeiro: o maior conteúdo visível (texto do título ou imagem do herói) precisa chegar em
até 2,5 s no celular, e isso só acontece com um teto de peso escrito antes de construir.

## Quando importa e quando não usar
- Importa em toda página pública: landing, loja, artigo, home; e na primeira tela de um painel.
- Sinais: herói que "pisca" tarde; tela branca até o JS rodar; imagem de 1 MB acima da dobra; Lighthouse acusando
  `lcp-discovery` ou `render-blocking`; JS de chat, A/B ou pixel baixado antes do conteúdo.
- O que acontece **depois** da carga (clique lento) é o [35 — resposta à interação](35-resposta-a-interacao.md); o que
  pula na tela é o [36 — estabilidade visual](36-estabilidade-visual.md); onde o JS nasce é o
  [37 — fronteira cliente/servidor](37-fronteira-cliente-servidor.md).
- Não otimize pela nota do Lighthouse isolada (varia ± 5 pontos entre rodadas, tópico 26): otimize LCP real.

## O que a evidência diz
- [LIDO 2026-10-28: web.dev, Optimize LCP] Bom é LCP ≤ 2,5 s em 75% das visitas; acima de 4 s é ruim. O LCP se divide em
  quatro partes, com proporção-guia: tempo até o 1º byte ≈ 40%, atraso até começar a baixar o recurso < 10%, download
  ≈ 40%, atraso de renderização < 10%. `fetchpriority="high"` em mais de uma ou duas imagens deixa de ajudar; a
  imagem do LCP nunca é `lazy`; recurso citado só no CSS ou no JS precisa de `preload`.
- [LIDO 2026-10-28: web.dev, Rendering on the Web] HTML estático ou gerado no servidor com pouco JS dá o primeiro conteúdo
  mais cedo; renderização no cliente piora o celular conforme o pacote cresce; hidratar tudo "raramente é a melhor opção".
- [LIDO 2026-10-28: web.dev, Third-party JavaScript] Terceiro síncrono no caminho crítico atrasa o documento; se o servidor
  dele cai, a página pode ficar presa de 10 a 80 s. Orçamento também para terceiros.
- [LIDO 2026-10-01: doc 11 §11; tópico 26] Nota do Lighthouse = FCP 10% + LCP 25% + TBT 30% + CLS 25% + SI 10%: JS e
  imagem do herói mandam. Meça em build de produção, celular limitado, mediana de 3–5 rodadas.
- [LIDO 2026-10-01: doc 11 §C; tópico 26] Orçamento por tipo (1ª carga no celular, comprimido): landing estática JS ≤ 30 KB,
  CSS ≤ 15 KB, herói ≤ 100 KB, total ≤ 600 KB; landing com animação JS ≤ 90 KB, total ≤ 1,0 MB; site/app em React JS
  ≤ 170 KB (React ≈ 69 KB já incluso). O orçamento é teto, não meta. São valores do repositório, derivados de medição
  de bibliotecas, não norma externa.
- [MEDIDO 2026-10-01: doc 06 §1] Site estudado A: 50 requisições, ≈ 1,03 MB, JS ≈ 597 KB gz (≈ 6,6× o teto da landing com
  animação); 196 KB gz de biblioteca de markdown só para o chat.
- [MEDIDO 2026-10-24: doc 35 §3–§4] A primeira "otimização" de pacote piorou (154 → 164 KB); medir antes e depois levou a
  134 KB (−13%), com piso de ≈ 70 KB do react-dom + ≈ 49 KB do runtime do Next.
- [LIDO 2026-10-24: doc 31 R17] Caso "Feather" do YouTube: ao ficar leve, as métricas médias pioraram porque quem antes
  desistia passou a conseguir entrar. Quem a lentidão expulsa nem aparece na amostra.

## Regras de decisão
- **LCP p75 ≤ 2,5 s no celular** é o piso; > 4 s é falha a corrigir antes de qualquer polimento (web.dev, optimize-lcp).
- **Escolha o orçamento antes do primeiro componente**: landing estática JS ≤ 30 KB e total ≤ 600 KB; com animação
  JS ≤ 90 KB e total ≤ 1,0 MB; app React JS ≤ 170 KB (tópico 26, doc 11 §C). Estourou → corte na ordem: decoração,
  terceiros, animação; conteúdo e acessibilidade nunca (tópico 28).
- **Imagem do LCP: 0 `loading="lazy"`, `fetchpriority="high"` em 1 imagem (≤ 2 no máximo)**, `width`/`height` e
  `srcset` (web.dev, optimize-lcp; tópico 36 passo 18: Mailchimp com 7× é o anti-exemplo).
- **Se o herói é fundo de CSS → `<link rel="preload" as="image" fetchpriority="high">`**; melhor ainda, troque por `<img>`
  (web.dev, optimize-lcp).
- **Se o tempo até o 1º byte passa de ≈ 40% do LCP → olhe o servidor antes do código**: região da função igual à dos
  dados, buscas em paralelo (doc 35 §1–§2; web.dev, optimize-lcp).
- **Herói ≤ 100 KB (estática) ou ≤ 150 KB (com animação); nenhuma imagem > 150 KB acima da dobra no celular**
  (tópico 18, doc 11 §C).
- **Terceiro (chat, A/B, pixel) nunca antes do LCP**: depois do consentimento, em ocioso ou no clique; cada um entra
  no orçamento (web.dev, third-party; tópico 19). Ver [42](42-seguranca-e-terceiros.md).
- **Toda otimização medida antes e depois**, mediana de ≥ 3 rodadas (doc 35 §3: a 1ª otimização piorou 6%).

## Como vira interface
```html
<link rel="preconnect" href="https://cdn.exemplo.com" crossorigin>
<picture>
  <source type="image/avif" srcset="/h-480.avif 480w, /h-960.avif 960w, /h-1600.avif 1600w" sizes="100vw">
  <img src="/h-960.jpg" width="1600" height="900" alt="O produto em uso" fetchpriority="high" decoding="async">
</picture>
<!-- o resto: loading="lazy" decoding="async" com width/height -->
```
- Conteúdo no HTML (estático ou servidor); JS só nas ilhas ([37](37-fronteira-cliente-servidor.md),
  [38](38-melhoria-progressiva.md)).
- Fonte: ≤ 2 famílias, woff2, subset, 1 `preload` com `crossorigin`, fallback com métricas ajustadas (tópico 18).
- Seções pesadas abaixo da dobra por `IntersectionObserver` + `import()` com altura reservada (tópico 17).
- Orçamento no CI: `size-limit` e `lighthouse --budget-path` (tópico 26).

## Tokens e componentes
- O orçamento é um "token de projeto": `budget.json` e `size-limit` versionados no repositório (tópico 26), escolhidos
  pela linha do tipo de página.
- Componente `Imagem` com `prioridade` (só o herói) e `Ilha` com `quando` (visível, ocioso, interação).
- Peças: [tópico 17](../../topicos/17-performance-carga-codesplitting.md), [18](../../topicos/18-imagens-fontes-cls.md),
  [26](../../topicos/26-medicao-lighthouse-webvitals-orcamento.md); `04_recursos/ferramentas/medir-qualidade-layout.py` (LCP,
  bytes por tipo e terceiros em lote, na VM); `04_recursos/ferramentas/detectar-pilha.js` (sinais de imagem e terceiros);
  `04_recursos/toolkits/pesquisa-na-vm` (medição em lote fora da máquina local); kits `04_recursos/starter_kit/vanilla` e `04_recursos/starter_kit/nextjs`
  (base leve); repositórios de referência, todos **não clonados nesta máquina**:
  [web-vitals](https://github.com/GoogleChrome/web-vitals) (medir em campo),
  [lighthouse](https://github.com/GoogleChrome/lighthouse) e [lighthouse-ci](https://github.com/GoogleChrome/lighthouse-ci)
  (laboratório e CI), [size-limit](https://github.com/ai/size-limit) (teto de KB no CI),
  [unlighthouse](https://github.com/harlan-zw/unlighthouse) (site inteiro),
  [quicklink](https://github.com/GoogleChromeLabs/quicklink) e [instant.page](https://github.com/instantpage/instant.page)
  (pré-busca da próxima página).

## Piso técnico
- Sem JS obrigatório para o primeiro conteúdo: o `h1` e o herói estão no HTML entregue.
- Nada de `opacity:0` no HTML esperando JS (tópico 17; doc 07 §1.4).
- `alt` de função no herói; `width`/`height` sempre (protege também o [36](36-estabilidade-visual.md)).
- CSP estrita não impede nada disto: `preload`, `<picture>` e ilhas por `import()` funcionam com nonce/hash.

## Evidência de mercado
[MEDIDO 2026-10-28: medir-qualidade-layout.py na VM do Colab] Página inicial, 375 px, CPU 4× e rede 150 ms / 1,6 Mb/s,
mediana de 5 cargas frias (laboratório, não campo; a CPU da VM não foi calibrada, então os números servem para comparar
as marcas entre si, não com o CrUX):

| Marca | LCP (mediana) | Peso total | JS | Fontes | Elemento do LCP |
|---|---|---|---|---|---|
| GOV.UK | 1,44 s | 191 KB | 55 KB | 64 KB | texto do `h1` |
| Shopify | 2,16 s | 584 KB | 305 KB | 55 KB | imagem do herói |
| Linear (4 de 5 cargas) | 3,32 s | 2,15 MB | 1,13 MB | 503 KB | texto |
| Vercel | 3,36 s | 1,09 MB | 578 KB | 223 KB | texto do `h1` |
| Apple | 6,38 s | 1,79 MB | 419 KB | 916 KB | imagem do herói |
| Stripe | 7,44 s | 1,82 MB | 1,27 MB | 70 KB | imagem do herói |
| GitHub | 12,42 s | 2,66 MB | 1,95 MB | 251 KB | texto do `h1` |
| Nubank | 2,10 s | 4,37 MB (2,49 MB de imagem) | 1,38 MB | 345 KB | texto do `h1` |
| Figma | 2,50 s | 2,31 MB | 1,03 MB | 309 KB | bloco com fundo |
| Notion | 2,80 s | 1,54 MB | 549 KB | 239 KB | texto do `h1` |
| Mercado Livre | 3,52 s | 1,38 MB | 660 KB | 107 KB | imagem (faixa) |
| BBC | 5,37 s | 1,96 MB | 1,25 MB | 393 KB | imagem |
| IBM | 25,70 s | 6,63 MB | 4,19 MB | 453 KB | parágrafo (55 hosts de terceiros) |

A Airbnb entregou à VM uma variante de 30 KB (33 caracteres sem JS): não comparável, fora da tabela.

- Leitura: 4 de 13 ficaram ≤ 2,5 s nesta condição (GOV.UK, Nubank, Shopify, Figma no limite); GOV.UK é a única dentro
  do orçamento de "landing estática" (≤ 600 KB; JS 55 KB contra 30 KB do teto). O LCP de texto chega cedo mesmo com
  página pesada (Nubank: 4,4 MB, LCP 2,1 s, porque o `h1` pinta antes das imagens) — mas o GitHub mostra que um `h1`
  de texto também atrasa quando 1,95 MB de JS disputam a CPU, e a IBM, com 55 terceiros, é o pior caso do lote.
- [LIDO 2026-10-28: web.dev, optimize-lcp] O próprio Google (equipe Chrome) publica a divisão em quatro partes e a regra
  de `fetchpriority` em 1–2 imagens.
- [MEDIDO 2026-10-24: doc 29 §0.3] Louis Vuitton, Farm Rio e Osklen marcam o herói com `fetchpriority="high"`; o Louvre
  põe `loading="lazy"` no herói (anti-exemplo); o Rijksmuseum entrega HTML de 115 KB.

## Como medir
1. **Campo:** `web-vitals` (≈ 3 KB) com `onLCP` + `sendBeacon`, p75 por rota e por aparelho; PageSpeed Insights mostra o
   CrUX. Limiar: ≤ 2,5 s.
2. **Laboratório:** `npx lighthouse <url> --form-factor=mobile --throttling-method=simulate` 5×, mediana; ou
   `python3 -u 04_recursos/ferramentas/medir-qualidade-layout.py lista.tsv saida/` na VM (`04_recursos/toolkits/pesquisa-na-vm`). Leia os
   insights `lcp-discovery`, `lcp-breakdown`, `render-blocking`, `third-parties`.
3. **Peso:** DevTools → Network (sem cache), somar por tipo e comparar com a linha do orçamento; `size-limit` no CI.
4. **Partes do LCP:** DevTools → Performance → Insights → LCP por fase; se o 1º byte > 40%, é servidor.

## Treino
1. Escolha uma página pública, meça 5× e preencha a tabela acima com ela; diga qual linha do orçamento ela estoura e
   o primeiro corte.
2. Pegue um herói em `background-image` e reescreva como `<img>` com `srcset` e `fetchpriority`; entregue LCP antes ×
   depois (mediana de 5).
3. Monte o `budget.json` e o `size-limit` de uma landing estática e faça o CI falhar com um pacote de 40 KB.

## Tensões e erros comuns
- **Animação × carga** ([18](18-animacao-e-transicao.md)): herói animado por JS atrasa o LCP; anime depois do conteúdo e
  dentro de ≤ 30 KB (tópico 27).
- Fonte de marca pesada (Apple: 916 KB de fonte na medição acima) × LCP: subset, ≤ 2 famílias, `font-display`.
- "Lazy" que baixa sozinho 3 s depois do load (doc 06 §1) não é lazy.
- `fetchpriority="high"` espalhado; `preload` de imagem que não é o LCP; medir em servidor de desenvolvimento.

## Onde aplicar
- **Landing:** linha "landing estática" do orçamento; herói de texto ou 1 imagem ≤ 100 KB.
- **Loja:** imagem de produto como LCP com prioridade; terceiros (avaliações, chat) depois.
- **SaaS/painel:** a casca e o primeiro dado no HTML do servidor; tabela pesada em ilha.
- **App web:** pré-busca da próxima tela (quicklink, Speculation Rules) em vez de pacote único.

<!-- ligacoes:inicio (gerado por 04_recursos/ferramentas/gerar-mapa-de-design.mjs; não editar à mão) -->
## Ligações (gerado)

- **Tópicos:** [17](../../topicos/17-performance-carga-codesplitting.md) · [18](../../topicos/18-imagens-fontes-cls.md) · [26](../../topicos/26-medicao-lighthouse-webvitals-orcamento.md) · [28](../../topicos/28-receita-nova-landing-page.md) · [36](../../topicos/36-padroes-de-grandes-marcas.md)
- **Docs:** [06](../../../02_estudos/03_sites-e-marcas/06_webstar_runtime_medido.md) · [11](../../../02_estudos/04_repositorios/11_repos_frontend_leve_performance.md) · [12](../../../02_estudos/03_sites-e-marcas/12_webstar_chunks_lazy_resolvidos.md) · [35](../../../02_estudos/01_sintese-e-comparativos/35_licoes_aplicacao_rodadas_5_6.md) · [31](../../../02_estudos/05_videos-ux/31_rodada8_videos.md)
- **Clones (`05_terceiros/repos_ref/`, fora do Git):** [web-vitals](https://github.com/GoogleChrome/web-vitals) · [lighthouse](https://github.com/GoogleChrome/lighthouse) · [lighthouse-ci](https://github.com/GoogleChrome/lighthouse-ci) · [size-limit](https://github.com/ai/size-limit) · [unlighthouse](https://github.com/harlan-zw/unlighthouse) · [quicklink](https://github.com/GoogleChromeLabs/quicklink) · [instant.page](https://github.com/instantpage/instant.page) · [chrome-devtools-mcp](https://github.com/ChromeDevTools/chrome-devtools-mcp) · [lighthouse-ci-action](https://github.com/treosh/lighthouse-ci-action)
- **Ferramentas:** [medir-qualidade-layout.py](../../../04_recursos/ferramentas/medir-qualidade-layout.py) · [detectar-pilha.js](../../../04_recursos/ferramentas/detectar-pilha.js)
- **Toolkits:** [pesquisa-na-vm](../../../04_recursos/toolkits/pesquisa-na-vm)
- **Kits de partida:** [vanilla](../../../04_recursos/starter_kit/vanilla) · [nextjs](../../../04_recursos/starter_kit/nextjs)
- **Links:** [desempenho.md](../../../04_recursos/links/desempenho.md)
- **MCPs:** [chrome-devtools-mcp](../../../04_recursos/mcp/catalogo.md) · [lighthouse-mcp](../../../04_recursos/mcp/catalogo.md)
- **Vizinhos:** [Ênfase e ponto focal](08-enfase-e-ponto-focal.md) · [Primeira dobra e herói](19-primeira-dobra-e-heroi.md) · [Estabilidade visual](36-estabilidade-visual.md) · [Resposta à interação (INP) e desempenho percebido](35-resposta-a-interacao.md) · [Fronteira cliente/servidor e modo de renderização](37-fronteira-cliente-servidor.md) · [Segurança e terceiros](42-seguranca-e-terceiros.md) · [Coerência de destino](60-coerencia-de-destino.md) · [Imagem, ilustração e iconografia](48-imagem-ilustracao-e-iconografia.md) · [Decisão registrada e medição](64-decisao-registrada-e-medicao.md)
- **Em tensão com:** [Animação e transição](18-animacao-e-transicao.md)
- **Quem aponta para cá:** [Ênfase e ponto focal](08-enfase-e-ponto-focal.md) · [Primeira dobra e herói](19-primeira-dobra-e-heroi.md) · [Resposta à interação (INP) e desempenho percebido](35-resposta-a-interacao.md) · [Estabilidade visual](36-estabilidade-visual.md) · [Fronteira cliente/servidor e modo de renderização](37-fronteira-cliente-servidor.md) · [Segurança e terceiros](42-seguranca-e-terceiros.md) · [Imagem, ilustração e iconografia](48-imagem-ilustracao-e-iconografia.md) · [Coerência de destino](60-coerencia-de-destino.md) · [Decisão registrada e medição](64-decisao-registrada-e-medicao.md)
<!-- ligacoes:fim -->
