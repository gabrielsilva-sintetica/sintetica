---
id: primeira-dobra-e-heroi
titulo: "Primeira dobra e herói"
familia: layout
grupo: pagina
pergunta: "na primeira tela, sem rolar, a pessoa entende o que é, para quem é e o que fazer?"
estado: pronto
revisado: 2026-10-28
fontes:
  - "NN/g, A. Schade, The Fold Manifesto: Why the Page Fold Still Matters (2015-02-01), nngroup.com/articles/page-fold-manifesto — 2026-10-28"
  - "web.dev, Optimize Largest Contentful Paint (atualizado 2025-03-31), web.dev/articles/optimize-lcp — 2026-10-28"
  - "Apple HIG, Layout (versão JSON: conteúdo importante no topo e no lado inicial; área segura) — 2026-10-28"
  - "doc 15 §4 (anatomia de landing: herói promete em 5 s, 2 CTAs, py-20 md:py-32) — 2026-10-01"
  - "tópico 28 (receita de landing: 1 h1, CTA no herói, meio e fim) e tópico 04 (100svh, não 100vh) — 2026-10-01"
  - "tópico 11 (herói em camadas e coreografia) — 2026-10-01"
  - "tópico 36 passo 17 (herói = ponto focal = LCP; LV, Farm Rio, Osklen × Louvre, MoMA) — 2026-10-23"
  - "doc 29 §0.3 (pilha e herói de 20 marcas de moda, arte e cultura) — 2026-10-24"
  - "doc 31 R04 (fórmula da primeira dobra; legenda automática) — 2026-10-24"
  - "medição própria: medir-qualidade-layout.py na VM do Colab, 14 páginas iniciais a 1440×900 e 375×812 (h1, ações na dobra, 1º bloco, elemento do LCP) — 2026-10-28"
medidas:
  - "h1 (ou o título que diz o trabalho) termina dentro da 1ª dobra a 375×812 e a 1440×900 | medir-qualidade-layout.py, capturar-telas.mjs | seção Como medir"
  - "ação principal visível na 1ª dobra a 375 px | captura a 375 px, medir-qualidade-layout.py | tópico 28"
  - "elemento do LCP = o herói planejado, LCP ≤ 2,5 s | DevTools Performance, web-vitals | conceito 34"
  - "teste dos 5 segundos: ≥ 4 de 5 pessoas dizem o que é e para quem | 5 pessoas e a captura da dobra | doc 31 R04"
topicos: [28, 11, 04, 36]
docs: [15, 29, 31]
repos: [astrowind, astroship, open-react-template]
vm: []
ferramentas: [medir-qualidade-layout.py, capturar-telas.mjs, detectar-pilha.js]
toolkits: [pesquisa-na-vm, direcao-de-design]
starter_kit: [vanilla, nextjs]
links: [grandes-marcas.md, inspiracao-visual.md]
mcp: [chrome-devtools-mcp]
conceitos: [enfase-e-ponto-focal, hierarquia, velocidade-de-carga, estrutura-e-sequencia-de-secoes, grade-responsiva, estabilidade-visual, titulo-que-diz-o-trabalho, chamada-para-acao, imagem-ilustracao-e-iconografia]
tensoes: [animacao-e-transicao]
---

# 19 — Primeira dobra e herói

## Em uma frase
A primeira tela é onde se decide ficar: nela cabem o título que diz o trabalho, a prova mínima e a ação principal,
num herói que também é o maior conteúdo a carregar — por isso ele é desenhado e medido como layout **e** como LCP.

## Quando importa e quando não usar
- Importa em landing, home, página de produto, página de campanha e na tela inicial de um app ou painel.
- Sinais: herói de tela cheia só com imagem e slogan; ação principal só depois de rolar no celular; carrossel no herói;
  `h1` empurrado para baixo por banner; herói que demora a aparecer.
- Não usar "dobra" como teto: página longa não mata, estrutura ruim mata (doc 31 R04). A sequência depois da dobra é o
  [20](20-estrutura-e-sequencia-de-secoes.md). O texto do título é da família copy (conceito de título que diz o
  trabalho, a ligar no merge); o peso visual é o [08](08-enfase-e-ponto-focal.md).

## O que a evidência diz
- [LIDO 2026-10-28: NN/g, Schade 2015-02-01] A dobra ainda importa: em 57.453 fixações, os 100 px logo acima da dobra
  receberam 102% mais olhares que os 100 px logo abaixo; num estudo de anúncios do Google, 73% de visibilidade acima ×
  44% abaixo. Estimativa do artigo: conteúdo acima recebe ≈ 84% mais atenção. A rolagem existe, mas o que fica acima
  decide se ela acontece.
- [LIDO 2026-10-28: Apple HIG, Layout] O conteúdo mais importante vai no topo e no lado inicial (onde se lê primeiro);
  respeitar a área segura; o layout se adapta à classe de tamanho, não ao aparelho.
- [LIDO 2026-10-28: web.dev, optimize-lcp] O herói costuma ser o LCP: descoberto no HTML, sem `lazy`, com prioridade.
- [LIDO 2026-10-01: doc 15 §4] Consenso de 5 modelos de landing: o herói promete o resultado em 5 s, `h1` com a
  palavra-chave, subtítulo de 1–2 linhas, 2 CTAs (primário + secundário), mídia ao lado; espaçamento de ≈ 80 → 128 px
  (`py-20 md:py-32`); uma só imagem prioritária; sem carrossel.
- [LIDO 2026-10-01: tópico 04] Altura de herói em `svh`/`dvh`, não `vh` (salto da barra do navegador no celular).
- [MEDIDO 2026-10-24: doc 29 §0.3; tópico 36 passo 17] LV, Farm Rio e Osklen: herói com `fetchpriority="high"`; Louvre com
  herói `lazy`; MoMA sem `alt`; 9 de 20 marcas com `h1` ausente, vazio ou repetido.
- [LIDO 2026-10-24: doc 31 R04, legenda automática] Fórmula da dobra: título com o benefício, subtítulo que explica,
  ação, prova perto da ação.

## Regras de decisão
- **O `h1` (ou o título que diz o trabalho) termina dentro da 1ª dobra a 375×812 e a 1440×900** (NN/g, Schade 2015:
  ≈ 84% mais atenção acima; medição de 2026-10-28: 11 de 11 marcas com `h1` visível cumprem; BBC não tem `h1`).
- **Ação principal visível na 1ª dobra a 375 px**; secundária ao lado ou abaixo, com peso menor (doc 15 §4; tópico 28).
- **Herói = 1 imagem ou 1 bloco de texto como LCP**: `fetchpriority="high"` uma vez, sem `lazy`, `width`/`height`,
  LCP ≤ 2,5 s ([34](34-velocidade-de-carga.md); web.dev, optimize-lcp).
- **Altura do herói ≤ 100svh**; se a mídia é decorativa, ≤ 0,9 da altura para a próxima seção "vazar" e mostrar que há
  mais [INFERÊNCIA 2026-10-28: o 0,9 é desta frente, a partir da medição — Stripe 0,64, Shopify 0,88, Figma 0,89 da
  altura no celular].
- **Sem carrossel automático no herói** (doc 15 §4; doc 31 R10: fere LCP, INP e teclado).
- **Banner, aviso ou barra de app não empurram o `h1` para fora da dobra a 375 px**: meça com eles abertos (medição de
  2026-10-28: GOV.UK com o banner de cookies leva o `h1` a 736 px de 812).
- **Herói editorial (imagem dominante, moda, arte) ainda tem `h1` real e `alt` de função** (tópico 36 passo 17).

## Como vira interface
```html
<section class="heroi" aria-labelledby="h">
  <div class="heroi__texto">
    <h1 id="h">Conciliação bancária em minutos, não em dias</h1>
    <p>Para times financeiros de 5 a 50 pessoas.</p>
    <a class="botao botao--primario" href="/comecar">Começar grátis</a> <a href="/demo">Ver demonstração</a>
  </div>
  <img src="/heroi-960.avif" width="1600" height="900" alt="Painel de conciliação" fetchpriority="high">
</section>
```
```css
.heroi { min-height: min(100svh, 56rem); display: grid; align-content: center;
  padding-block: clamp(3rem, 8vw, 8rem); grid-template-columns: 1fr; }
@media (width >= 64rem) { .heroi { grid-template-columns: 1.1fr 1fr; } }
```

## Tokens e componentes
- Tokens: `--heroi-altura-max`, `--espaco-secao` (escala fluida 48 → 128 px), tamanho do `h1` fluido (medição: 32–56 px
  no celular, 48–112 px no desktop).
- Componente `Heroi` com variantes: produto (texto + mídia), editorial (imagem dominante + `h1` sobreposto com contraste
  medido), utilitário (busca ou tarefa como herói: GOV.UK, Airbnb).
- Peças: [tópico 28](../../topicos/28-receita-nova-landing-page.md), [tópico 11](../../topicos/11-hero-aneis-orbitas-coreografia.md),
  [tópico 04](../../topicos/04-layout-container-grid-espacamento.md), [tópico 36](../../topicos/36-padroes-de-grandes-marcas.md);
  `04_recursos/ferramentas/medir-qualidade-layout.py` (posição do `h1`, ações e 1º bloco em lote, na VM via `04_recursos/toolkits/pesquisa-na-vm`),
  `04_recursos/ferramentas/capturar-telas.mjs` (captura da dobra para o teste de 5 s), `04_recursos/ferramentas/detectar-pilha.js`;
  `04_recursos/toolkits/direcao-de-design` (brief que decide o tipo de herói); kits `04_recursos/starter_kit/vanilla` e `04_recursos/starter_kit/nextjs`;
  modelos de landing **não clonados nesta máquina**: [astrowind](https://github.com/onwidget/astrowind),
  [astroship](https://github.com/surjithctly/astroship), [open-react-template](https://github.com/cruip/open-react-template).

## Piso técnico
- `h1` e ação no HTML entregue, visíveis sem JS ([38](38-melhoria-progressiva.md)).
- Texto sobre imagem com contraste ≥ 4,5:1 medido em todas as larguras (doc 31 R11).
- Movimento do herói com versão reduzida ([41](41-preferencias-do-usuario.md)); sem reservar espaço = CLS
  ([36](36-estabilidade-visual.md)).

## Evidência de mercado
[MEDIDO 2026-10-28: medir-qualidade-layout.py na VM do Colab, página inicial, sem consentimento de cookies]

| Marca | `h1` a 375×812 (topo → base) | `h1` no celular | 1ª ação no conteúdo a 375 (base) | 1º bloco ÷ altura da tela (375) | LCP |
|---|---|---|---|---|---|
| Stripe | 191 → 296 px | 34 px | "Get started", 380 px | 0,64 | imagem |
| Shopify | 150 → 271 | 56 | "Comece gratuitamente", 562 | 0,88 | imagem |
| Figma | 118 → 190 | 36 | "Comece agora", 760 | 0,89 | bloco com fundo |
| Notion | 176 → 321 | 42 | logos de clientes, 637 | 0,74 | texto do `h1` |
| GitHub | 341 → 571 | 40 | cadastro no cabeçalho (fora do `main`) | — | texto do `h1` |
| IBM | 183 → 265 | 33 | "See the TechXchange", 515 | — | parágrafo |
| Nubank | 258 → 484 | 48 | "Continuar", 740 | — | texto do `h1` |
| Vercel | 412 → 524 | 48 | não detectada no `main` | — | texto do `h1` |
| Linear | 196 → 363 | 38 | não detectada no `main` | — | texto |
| GOV.UK (com banner de cookies) | 565 → 736 | 40 | busca (herói utilitário) | 0,41 | texto do `h1` |
| Apple | `h1` oculto ("Apple"); produto como herói | — | "Learn more", 258 | 1,88 (heróis empilhados) | imagem |

- Leitura: todas põem o título na 1ª dobra no celular; a maioria com ação visível antes de 812 px. Stripe é o caso mais
  compacto (título e ação até 380 px). Metade usa **texto** como LCP — herói de texto é o caminho mais barato para LCP
  rápido. "Não detectada" = o script exclui `header`/`nav`, onde algumas marcas põem o CTA do herói (limite do método).
- [LIDO 2026-10-28: NN/g, Schade 2015] e [LIDO 2026-10-28: Apple HIG] sustentam "o que decide vai no topo".
- [MEDIDO 2026-10-24: doc 29 §0.3] LV (foto 1440×810 com prioridade) × Louvre (`lazy` no herói).

## Como medir
1. `medir-qualidade-layout.py` (na VM) ou DevTools a 375×812 e 1440×900: base do `h1` < altura da tela; 1ª ação visível.
2. Captura da dobra (`capturar-telas.mjs`) com banner e barra de app abertos.
3. Teste dos 5 segundos com 5 pessoas: ≥ 4 dizem o que é e para quem (doc 31 R04).
4. DevTools Performance: o elemento do LCP é o herói planejado e chega ≤ 2,5 s.

## Treino
1. Meça a dobra de 3 concorrentes com o script; desenhe a tabela acima para eles e diga o padrão do setor.
2. Reescreva um herói de tela cheia com carrossel como herói de texto + 1 imagem; entregue LCP e posição da ação antes × depois.
3. Faça a versão 375 px de um herói desktop sem esconder a ação: ordem do DOM, tamanhos e espaço.

## Tensões e erros comuns
- **Animação × herói** ([18](18-animacao-e-transicao.md)): entrada animada com `opacity:0` atrasa o LCP e some sem JS.
- Ênfase × velocidade: imagem enorme para "impacto" (Apple: LCP de imagem 6,4 s na condição medida).
- Herói alto demais com "role para baixo"; banner de cookies ou app empurrando tudo; dois `h1` (Stripe).

## Onde aplicar
- **Landing:** título que diz o trabalho + ação + prova curta, herói de texto ou 1 imagem.
- **Loja:** a página de produto é o herói: imagem, preço, ação e entrega na dobra a 375 px.
- **SaaS/painel:** a primeira tela mostra o estado e a próxima ação, não boas-vindas.
- **App web:** a tarefa principal (busca, criar) é o herói (GOV.UK, Airbnb).

<!-- ligacoes:inicio (gerado por 04_recursos/ferramentas/gerar-mapa-de-design.mjs; não editar à mão) -->
## Ligações (gerado)

- **Tópicos:** [28](../../topicos/28-receita-nova-landing-page.md) · [11](../../topicos/11-hero-aneis-orbitas-coreografia.md) · [04](../../topicos/04-layout-container-grid-espacamento.md) · [36](../../topicos/36-padroes-de-grandes-marcas.md)
- **Docs:** [15](../../../02_estudos/06_componentes-e-ferramentas/15_templates_landing_estudados.md) · [29](../../../02_estudos/07_rodadas-5-a-8/29_rodada7_repos_links_sites_apps.md) · [31](../../../02_estudos/05_videos-ux/31_rodada8_videos.md)
- **Clones (`05_terceiros/repos_ref/`, fora do Git):** [astrowind](https://github.com/onwidget/astrowind) · [astroship](https://github.com/surjithctly/astroship) · [open-react-template](https://github.com/cruip/open-react-template)
- **Ferramentas:** [medir-qualidade-layout.py](../../../04_recursos/ferramentas/medir-qualidade-layout.py) · [capturar-telas.mjs](../../../04_recursos/ferramentas/capturar-telas.mjs) · [detectar-pilha.js](../../../04_recursos/ferramentas/detectar-pilha.js)
- **Toolkits:** [pesquisa-na-vm](../../../04_recursos/toolkits/pesquisa-na-vm) · [direcao-de-design](../../../04_recursos/toolkits/direcao-de-design)
- **Kits de partida:** [vanilla](../../../04_recursos/starter_kit/vanilla) · [nextjs](../../../04_recursos/starter_kit/nextjs)
- **Links:** [grandes-marcas.md](../../../04_recursos/links/grandes-marcas.md) · [inspiracao-visual.md](../../../04_recursos/links/inspiracao-visual.md)
- **MCPs:** [chrome-devtools-mcp](../../../04_recursos/mcp/catalogo.md)
- **Vizinhos:** [Ênfase e ponto focal](08-enfase-e-ponto-focal.md) · [Hierarquia](14-hierarquia.md) · [Velocidade de carga e orçamento de peso](34-velocidade-de-carga.md) · [Estrutura e sequência de seções](20-estrutura-e-sequencia-de-secoes.md) · [Grade responsiva e adaptação](22-grade-responsiva.md) · [Estabilidade visual](36-estabilidade-visual.md) · [Título que diz o trabalho](49-titulo-que-diz-o-trabalho.md) · [Chamada para ação](56-chamada-para-acao.md) · [Imagem, ilustração e iconografia](48-imagem-ilustracao-e-iconografia.md)
- **Em tensão com:** [Animação e transição](18-animacao-e-transicao.md)
- **Quem aponta para cá:** [Ênfase e ponto focal](08-enfase-e-ponto-focal.md) · [Hierarquia](14-hierarquia.md) · [Estrutura e sequência de seções](20-estrutura-e-sequencia-de-secoes.md) · [Grade responsiva e adaptação](22-grade-responsiva.md) · [Velocidade de carga e orçamento de peso](34-velocidade-de-carga.md) · [Estabilidade visual](36-estabilidade-visual.md) · [Imagem, ilustração e iconografia](48-imagem-ilustracao-e-iconografia.md) · [Título que diz o trabalho](49-titulo-que-diz-o-trabalho.md) · [Chamada para ação](56-chamada-para-acao.md)
<!-- ligacoes:fim -->
