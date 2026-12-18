---
id: estabilidade-visual
titulo: "Estabilidade visual (CLS)"
familia: qualidade
grupo: carga
pergunta: "alguma coisa na tela muda de lugar sem que a pessoa tenha pedido?"
estado: pronto
revisado: 2026-10-28
fontes:
  - "web.dev, Cumulative Layout Shift (atualizado 2023-04-12), web.dev/articles/cls — 2026-10-28"
  - "WCAG 2.2, 2.4.11 Focus Not Obscured (Minimum), w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum — 2026-10-28"
  - "GOV.UK Design System, Cookie banner, design-system.service.gov.uk/components/cookie-banner — 2026-10-28"
  - "tópico 18 (imagens, fontes e CLS) e tópico 17 (content-visibility e placeholders) — 2026-10-01"
  - "tópico 19 (banner fixed: sem CLS) — 2026-10-01"
  - "doc 06 §1 (scrollHeight 3.470 → 16.832 px com CLS lido 0) — 2026-10-01"
  - "doc 31 R10 (modal, cookie e embeds tardios ferem CLS e acessibilidade) — 2026-10-24"
  - "doc 32 via tópico 36 passo 18 (width/height faltando em > 1/3 das imagens em 7 de 10 sites) — 2026-10-23"
  - "medição própria: medir-qualidade-layout.py na VM do Colab, CLS por carga (soma dos deslocamentos sem entrada recente) em 14 páginas, 375 px, mediana de 5 — 2026-10-28"
medidas:
  - "CLS p75 ≤ 0,1 (bom); > 0,25 ruim | web-vitals, CrUX | web.dev/articles/cls"
  - "100% das imagens, vídeos e iframes com width/height ou aspect-ratio | detectar-pilha.js, Lighthouse unsized-images | tópico 18"
  - "0 elementos inseridos acima do conteúdo depois da 1ª pintura | DevTools Layout Shift Regions | tópico 19"
topicos: [18, 17, 19, 26]
docs: [06, 11, 31]
repos: [capsize, fontaine, web-vitals]
vm: []
ferramentas: [medir-qualidade-layout.py, detectar-pilha.js]
toolkits: [pesquisa-na-vm]
starter_kit: [nextjs]
links: [desempenho.md]
mcp: [chrome-devtools-mcp]
conceitos: [velocidade-de-carga, primeira-dobra-e-heroi, seguranca-e-terceiros, tipografia, teclado-e-foco, atrito, estados-e-retorno]
tensoes: []
---

# 36 — Estabilidade visual (CLS)

## Em uma frase
A tela só muda de lugar quando a pessoa pede: todo espaço que vai ser ocupado (imagem, anúncio, banner, fonte, ilha)
é reservado antes de o conteúdo chegar.

## Quando importa e quando não usar
- Importa em toda página com imagem, fonte de marca, banner de cookies, anúncio, embed, carrossel, lista que carrega
  aos poucos, aviso que aparece no topo.
- Sinais: clicar no lugar errado porque o botão desceu; texto que "pula" quando a fonte chega; barra de rolagem que
  muda de tamanho; âncora que para no lugar errado.
- Mudança pedida (abrir sanfona, carregar mais ao clicar) não conta se acontece em até 500 ms da entrada.

## O que a evidência diz
- [LIDO 2026-10-28: web.dev, CLS] Bom ≤ 0,1; ruim > 0,25; p75. CLS é a **maior janela** de deslocamentos (cada um a < 1 s
  do anterior; janela de no máximo 5 s), não a soma de tudo. Deslocamento até 500 ms depois de toque, clique ou tecla
  é excluído; rolar e arrastar não excluem. Causas comuns: mídia sem dimensão, fonte maior ou menor que o fallback,
  anúncio que se redimensiona, conteúdo inserido acima.
- [LIDO 2026-10-01: tópico 18] `width`/`height` no `<img>` geram `aspect-ratio` implícito; fonte com fallback de métricas
  ajustadas (`size-adjust`, `ascent-override`; capsize, fontaine, `next/font`) não move o texto ao trocar.
- [MEDIDO 2026-10-01: doc 06 §1] Site estudado A: CLS lido 0, mas o `scrollHeight` variou 3.470 → 11.337 → 16.832 px por
  `content-visibility` com altura provisória errada — a barra pula e âncoras erram. CLS 0 não prova estabilidade.
- [LIDO 2026-10-28: GOV.UK, Cookie banner] O banner vai no início do `body`, antes do "pular para o conteúdo", **no fluxo**
  e **sem** `position: fixed` (para não cobrir o foco); a versão de servidor existe sem JS.
- [LIDO 2026-10-28: WCAG 2.4.11] Banner ou rodapé fixo que cobre inteiramente o elemento focado falha (AA); passa com
  `scroll-padding`, com banner modal ou fechando o aviso ao perder o foco.
- [LIDO 2026-10-24: doc 31 R10, legenda] Modal ou pop-up inserido tarde e embeds tardios ferem CLS **e** acessibilidade.

## Regras de decisão
- **CLS p75 ≤ 0,1**; > 0,25 bloqueia a entrega (web.dev, CLS).
- **100% da mídia com `width`/`height` ou `aspect-ratio`**; ilha, embed e esqueleto com `min-height` igual à altura real
  ± 10% (tópico 18; tópico 17 para `contain-intrinsic-size`).
- **Banner de cookies**: ou **no fluxo, no topo, renderizado no servidor** (GOV.UK), ou `position: fixed` no rodapé com
  `scroll-padding-bottom` igual à altura dele (WCAG 2.4.11; tópico 19). Nunca injetado por JS acima do conteúdo
  depois da pintura.
- **Fonte web → fallback com métricas ajustadas** ou `font-display: optional`; fonte do sistema = 0 deslocamento
  (tópico 18).
- **Conteúdo novo entra abaixo do que a pessoa vê**, ou só depois de um clique (exclusão de 500 ms, web.dev CLS).
- **Animação só com `transform`/`opacity`**: mudar `top`, `height` ou `margin` conta como deslocamento (web.dev, CLS).

## Como vira interface
```css
img, video, iframe { max-width: 100%; height: auto; }
.embed { aspect-ratio: 16 / 9; }
.ilha  { min-height: var(--altura-real, 420px); }
.secao-longa { content-visibility: auto; contain-intrinsic-size: auto var(--altura-medida); }
html { scroll-padding-bottom: var(--altura-barra-fixa, 0px); }
@font-face { font-family: "Marca Fallback"; src: local("Arial"); size-adjust: 104%; ascent-override: 92%; }
```

## Tokens e componentes
- Proporções como tokens (`--proporcao-heroi: 16/9`, `--proporcao-cartao: 4/5`) usadas pelo componente de imagem e pelo
  esqueleto — o mesmo valor nos dois.
- Componente `Esqueleto` herda a proporção do conteúdo final; `Aviso` de sistema entra em região reservada.
- Peças: [tópico 18](../../topicos/18-imagens-fontes-cls.md), [tópico 17](../../topicos/17-performance-carga-codesplitting.md),
  [tópico 19](../../topicos/19-terceiros-consent-analytics.md); `04_recursos/ferramentas/detectar-pilha.js` (imagens sem dimensão);
  `04_recursos/ferramentas/medir-qualidade-layout.py` (CLS por carga em lote, na VM); `04_recursos/starter_kit/nextjs` (`next/font` com fallback
  ajustado); referências **não clonadas nesta máquina**: [capsize](https://github.com/seek-oss/capsize) e
  [fontaine](https://github.com/unjs/fontaine) (métricas de fallback), [web-vitals](https://github.com/GoogleChrome/web-vitals)
  (CLS com attribution).

## Piso técnico
- Foco nunca escondido por barra fixa (WCAG 2.4.11, AA).
- Banner e avisos funcionam sem JS (versão de servidor).
- Zero JS necessário para reservar espaço: é HTML e CSS.

## Evidência de mercado
[MEDIDO 2026-10-28: medir-qualidade-layout.py na VM] 375 px, mediana de 5 cargas frias. O script soma os deslocamentos
sem entrada recente (≥ o CLS de janela do web.dev), então é teto, não o CLS oficial:
- Shopify 0 em 5 de 5; Vercel 0 (uma carga com 0,16); Linear 0,0001; Apple 0,006; GitHub mediana 0,011 com cargas de
  0,12 e 0,13; Stripe 0 com duas cargas de 0,047; GOV.UK 0 com **uma carga de 0,61** (banner de cookies no fluxo,
  visita sem consentimento); Mercado Livre 0,002 com **uma carga de 0,74**; IBM 0,06 com cargas de 0,23 e 0,31;
  BBC 0,013; Figma 0,003; Nubank e Notion 0.
- Leitura: as marcas acertam na mediana; os picos isolados (GitHub, GOV.UK) mostram por que o web.dev usa p75 de campo
  e por que conteúdo que entra acima — mesmo um banner bem-feito — precisa chegar no HTML, não depois.
- [LIDO 2026-10-28: GOV.UK, Cookie banner] Banner no fluxo e sem `fixed`, escolha guardada por 1 ano.
- [OBSERVADO 2026-10-23: tópico 36 passo 18; doc 32] 7 de 10 marcas de consumo com `width`/`height` faltando em mais de
  1/3 das imagens.
- [MEDIDO 2026-10-24: doc 29 §0.3] Chanel e The Met usam fonte de fallback ajustada ("arial-adjusted", "Inter Fallback").

## Como medir
1. **Campo:** `onCLS` com attribution (qual elemento mexeu). Limiar ≤ 0,1.
2. **Laboratório:** DevTools → Rendering → "Layout Shift Regions" ao carregar sem cache e ao rolar; Lighthouse
   `cls-culprits`, `unsized-images`.
3. **Altura da página:** medir `document.documentElement.scrollHeight` em laço durante a carga; variação > 10% depois
   da 1ª pintura é instabilidade mesmo com CLS 0 (doc 06).
4. **Foco × barra fixa:** Tab até o fim da página com o banner aberto; nenhum foco totalmente coberto.

## Treino
1. Ache numa página real o elemento que mais desloca (attribution) e corrija só com HTML/CSS; entregue CLS antes × depois.
2. Gere o fallback de uma fonte de marca com capsize ou fontaine e mostre o texto parado na troca (gravação do trace).
3. Reescreva um banner de cookies injetado por JS como formulário de servidor no fluxo.

## Tensões e erros comuns
- **Banner no fluxo × dobra**: empurra o herói para baixo (GOV.UK: `h1` a 565 px no celular com o banner, ver
  [19](19-primeira-dobra-e-heroi.md)); banner fixo × foco escondido. Escolha e meça.
- Esqueleto com altura diferente do conteúdo; carrossel que só sabe a altura depois do JS; anúncio sem espaço reservado.

## Onde aplicar
- **Landing:** herói com dimensão, fonte com fallback ajustado, banner resolvido no servidor.
- **Loja:** grade de produtos com `aspect-ratio` fixo; avaliações e recomendações em espaço reservado.
- **SaaS/painel:** tabelas e gráficos com altura de esqueleto igual; avisos em região própria.
- **App web:** listas infinitas que acrescentam abaixo e preservam a posição.

<!-- ligacoes:inicio (gerado por 04_recursos/ferramentas/gerar-mapa-de-design.mjs; não editar à mão) -->
## Ligações (gerado)

- **Tópicos:** [18](../../topicos/18-imagens-fontes-cls.md) · [17](../../topicos/17-performance-carga-codesplitting.md) · [19](../../topicos/19-terceiros-consent-analytics.md) · [26](../../topicos/26-medicao-lighthouse-webvitals-orcamento.md)
- **Docs:** [06](../../../02_estudos/03_sites-e-marcas/06_webstar_runtime_medido.md) · [11](../../../02_estudos/04_repositorios/11_repos_frontend_leve_performance.md) · [31](../../../02_estudos/05_videos-ux/31_rodada8_videos.md)
- **Clones (`05_terceiros/repos_ref/`, fora do Git):** [capsize](https://github.com/seek-oss/capsize) · [fontaine](https://github.com/unjs/fontaine) · [web-vitals](https://github.com/GoogleChrome/web-vitals)
- **Ferramentas:** [medir-qualidade-layout.py](../../../04_recursos/ferramentas/medir-qualidade-layout.py) · [detectar-pilha.js](../../../04_recursos/ferramentas/detectar-pilha.js)
- **Toolkits:** [pesquisa-na-vm](../../../04_recursos/toolkits/pesquisa-na-vm)
- **Kits de partida:** [nextjs](../../../04_recursos/starter_kit/nextjs)
- **Links:** [desempenho.md](../../../04_recursos/links/desempenho.md)
- **MCPs:** [chrome-devtools-mcp](../../../04_recursos/mcp/catalogo.md)
- **Vizinhos:** [Velocidade de carga e orçamento de peso](34-velocidade-de-carga.md) · [Primeira dobra e herói](19-primeira-dobra-e-heroi.md) · [Segurança e terceiros](42-seguranca-e-terceiros.md) · [Tipografia](05-tipografia.md) · [Acessibilidade: teclado e foco](40-teclado-e-foco.md) · [Atrito: pedir pouco](59-atrito.md) · [Estados e retorno](29-estados-e-retorno.md)
- **Quem aponta para cá:** [Tipografia](05-tipografia.md) · [Primeira dobra e herói](19-primeira-dobra-e-heroi.md) · [Estados e retorno](29-estados-e-retorno.md) · [Velocidade de carga e orçamento de peso](34-velocidade-de-carga.md) · [Acessibilidade: teclado e foco](40-teclado-e-foco.md) · [Segurança e terceiros](42-seguranca-e-terceiros.md) · [Atrito: pedir pouco](59-atrito.md)
<!-- ligacoes:fim -->
