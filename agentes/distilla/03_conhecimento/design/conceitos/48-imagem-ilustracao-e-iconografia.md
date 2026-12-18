---
id: imagem-ilustracao-e-iconografia
titulo: "Imagem, ilustração e iconografia"
familia: marca
grupo: imagem
pergunta: "esta imagem, ilustração ou ícone informa algo que o texto não diz — e pertence ao mesmo conjunto?"
estado: pronto
revisado: 2026-10-28
fontes:
  - "NN/g, A. Harley, Icon Usability (2014-07-27), nngroup.com/articles/icon-usability — 2026-10-28"
  - "NN/g, J. Nielsen, Photos as Web Content (2010-10-31; revisado 2026-08-13), nngroup.com/articles/photos-as-web-content — 2026-10-28"
  - "IBM Carbon, Icons — Usage (16/20/24/32 px; alvo ≥ 44 px; contraste 4,5:1), carbondesignsystem.com/elements/icons/usage — 2026-10-28"
  - "Atlassian Design, Iconography (caixa de 16 px, traço 1,5 px, 12 px com parcimônia) e Illustrations (spot, UI de baixa fidelidade, padrão ambiente), atlassian.design/foundations — 2026-10-28"
  - "GOV.UK Design System, Images (evitar decorativa; alt ≤ 2 frases; sem texto na imagem; ilustração chapada), design-system.service.gov.uk/styles/images — 2026-10-28"
  - "doc 32 §0.2, §1, §2, §4, §5.3 (10 sites de consumo medidos: tamanho declarado, AVIF, sprite × fonte de ícone, fetchpriority) — 2026-10-24"
  - "doc 30 M04 e §1.9 (receita de foto de marca com IA; quadros lidos no trecho 19:30–23:30) — 2026-10-24"
  - "tópico 36 passo 18 (imagem, ícone e vetor nas marcas de consumo) — 2026-10-24"
medidas:
  - "ícone sempre com rótulo visível (exceto lupa, casa, imprimir) | inventário de botões só com ícone | NN/g Icon Usability"
  - "ícone em 16/20/24/32 px, contraste ≥ 4,5:1 com o fundo e alvo ≥ 44 px quando é controle | DevTools/axe | IBM Carbon"
  - "imagens sem width/height = 0; imagem de LCP com fetchpriority=high = 1 | vm_paginas.py (pesquisa-na-vm) ou DevTools | doc 32 §4"
  - "SVG que entra no projeto passa no auditar_svg.py (0 bloqueios de CSP, conjunto coerente) | auditar_svg.py | 04_recursos/toolkits/sistema-de-ilustracao"
topicos: [18, 25, 36, 16]
docs: [32, 30, 29]
repos: [dotlottie-web]
vm: []
ferramentas: []
toolkits: [sistema-de-ilustracao, geracao-de-imagens, nano-banana-antigravity, pesquisa-na-vm]
starter_kit: []
links: [inspiracao-visual.md, acessibilidade.md]
mcp: []
conceitos: [identidade-e-assinatura-visual, sistema-de-design, textura-e-padrao, elementos-de-forma, animacao-e-transicao, velocidade-de-carga, primeira-dobra-e-heroi]
tensoes: []
---

# 48 — Imagem, ilustração e iconografia

## Em uma frase
Foto, ilustração e ícone só entram quando **informam** (mostram o produto real, a pessoa real, o lugar do número, a
ação) e entram **como conjunto** — mesmo traço, mesma grade, mesma cor de assinatura —, servidos leves, com tamanho
declarado e texto alternativo de função.

## Quando importa e quando não usar
- Importa no herói, na página de produto, em estados vazios, erros e onboarding, em menus e barras de ferramentas com
  ícones, e ao gerar imagem com IA.
- Sinais: foto de banco "pessoas sorrindo"; ícone sem rótulo que ninguém clica; ícones de bibliotecas misturadas
  (traço × preenchido); texto importante dentro da imagem; imagens sem `width`/`height`; nome de ligadura vazando
  ("busca_outline").
- **Não use** imagem para enfeitar: a NN/g mede que imagem decorativa é ignorada e o GOV.UK manda evitá-la. Se o
  texto já diz tudo, a imagem sai.
- Tamanho, formato e prioridade de carga do herói são da família qualidade (velocidade de carga, conceito 34, frente B)
  e de [08](08-enfase-e-ponto-focal.md); aqui é **o quê** mostrar e **como manter o conjunto**.

## O que a evidência diz
- [LIDO 2026-10-28: NN/g, Nielsen 2010, revisado 2026-08-13] No rastreamento ocular, foto **decorativa** (banco de
  imagens) é ignorada; foto que **informa** (produto, pessoa real) é estudada: na equipe da FreshBooks, os retratos
  levaram 10% mais tempo que as biografias, que ocupavam 316% mais espaço. Imagem ampliada deve ter **≥ 2×** o tamanho
  da anterior (não +20%).
- [LIDO 2026-10-28: NN/g, Harley 2014] Poucos ícones são universais (casa, imprimir, lupa); um ícone fora do padrão (um
  relógio para histórico) não teve **nenhum** clique no teste. **Rótulo visível sempre**, não só no hover; regra dos
  **5 segundos**: se não se pensa num ícone em 5 s, ele não comunica; testar reconhecimento e memória (repetir com as
  mesmas pessoas semanas depois).
- [LIDO 2026-10-28: IBM Carbon, Icons — Usage] Tamanhos **16 px** (padrão), 20, 24 e 32 px, constantes no produto;
  16/20 px combinam com texto de 14/16 px. Ícone de controle com alvo **≥ 44 px** (ex.: ícone de 22 px num alvo de
  48 px). Ícone monocromático com contraste **4,5:1**, na cor do texto ao lado; centralizado, não na linha de base.
- [LIDO 2026-10-28: Atlassian, Iconography] Ícones de sistema numa caixa de **16 × 16 px**, traço de **1,5 px**, cantos
  externos arredondados e internos retos; 12 px só em casos listados (setas, status de campo, selos). Ícone ao lado de
  texto sempre que der; cor por token de ícone ou de texto; metáforas conhecidas, sem símbolos de uma cultura só.
- [LIDO 2026-10-28: Atlassian, Illustrations] Três tipos: **spot** (um conceito: vazio, erro, conquista), **UI de baixa
  fidelidade** (cinzas, formas básicas, para onboarding; nunca captura real, que vira "tela dentro da tela") e **padrão
  ambiente** (fundo). Primeiro decidir se precisa; ilustração apoia o texto, não o substitui; colagem só em marketing.
- [LIDO 2026-10-28: GOV.UK, Images] Evite imagem decorativa; o texto tem toda a informação. Foto para o que é real
  (prévia de documento enviado), ilustração chapada para o que é complexo (onde fica o número de referência). Ícone só
  com rótulo e um significado por ícone. Sem texto na imagem (WCAG 1.4.5). Todo `img` com `alt`, vazio se decorativo;
  `alt` com **≤ 2 frases**, sem "Imagem de".
- [MEDIDO 2026-10-24: doc 32 §4] Em 10 sites de consumo: `width`/`height` faltando em mais de um terço das imagens de
  **7 de 10**; AVIF de verdade em **2 de 10**; ícone por sprite SVG (`<use>`) em 5 de 10, por fonte em 1 (Itaú) — e é a
  fonte que vaza texto ("busca_outline"); `fetchpriority="high"` usado 7× (Mailchimp) quando deveria ser 1.
- [LIDO 2026-10-24: doc 32 §1.10] Padrões de SVG acessível testados em leitores de tela: `<svg role="img">` com
  `<title>` (e `aria-labelledby`); decorativo com `aria-hidden="true"`.
- [OBSERVADO 2026-10-24: doc 30 §1.9, M04 19:30–23:30 e 29:01–33:01, quadros lidos por modelo de visão; texto de slide]
  Receita de foto de marca com IA, nesta ordem: sujeito (tipo de foto, idade, origem, gênero, descritor) → cenário
  (ação, lugar, roupa) → estilo → luz → efeitos → filme. [LIDO 2026-10-24: doc 30 M04, legenda] O modelo puxa para um
  padrão (jovem, magro, olho claro): representar o público real exige pedir.

## Regras de decisão
- **Imagem só se informa**: produto, pessoa real, lugar real, passo físico; foto de banco decorativa = 0 [LIDO
  2026-10-28: NN/g, Nielsen; GOV.UK Images].
- **Ícone com rótulo visível** em 100% dos casos, exceto lupa, casa e imprimir; ícone que você não acha em 5 s → use
  texto [LIDO 2026-10-28: NN/g, Harley].
- **Grade de ícones**: 16 px padrão (20/24/32 para contextos maiores), uma espessura de traço no conjunto (Atlassian:
  1,5 px), cor do texto ao lado, contraste ≥ 4,5:1 (Carbon) e, quando é controle, alvo ≥ 44 px [LIDO 2026-10-28: IBM
  Carbon; Atlassian].
- **Um conjunto de ícones só** (não misture traço e preenchido, nem bibliotecas); o `auditar_svg.py --icone` barra
  "estilos misturados" (`04_recursos/toolkits/sistema-de-ilustracao`, doc 32 §6).
- **Ícone por SVG (sprite ou inline), não por fonte**; se usar fonte, `aria-hidden="true"` no glifo e nome no botão
  [MEDIDO 2026-10-24: doc 32 §4 — a fonte vazou texto no Itaú e no AI Studio].
- **Ilustração**: spot para vazio/erro/sucesso, UI de baixa fidelidade para explicar fluxo, padrão ambiente para fundo
  — e só depois de perguntar se precisa (Atlassian); ilustração que informa leva `alt` com a mensagem, a que decora
  `alt=""` [LIDO 2026-10-28: Atlassian Illustrations; GOV.UK Images].
- **Série de ilustrações (5–20 peças)**: folha de estilo e invariante enumerado antes da 1ª peça; a cor de assinatura
  em toda peça, sempre no mesmo papel ([44](44-identidade-e-assinatura-visual.md); `04_recursos/toolkits/sistema-de-ilustracao`).
- **Texto que importa nunca dentro da imagem** (WCAG 1.4.5; GOV.UK); `alt` ≤ 2 frases.
- **Raster na web**: AVIF/WebP em `<picture>`, `width`/`height` sempre (0 faltando), `loading="lazy"` fora da dobra e
  `fetchpriority="high"` em 1 imagem só, a do LCP [MEDIDO 2026-10-24: doc 32 §4].
- **Ampliação de produto** ≥ 2× o tamanho anterior [LIDO 2026-10-28: NN/g, Nielsen].
- **Foto gerada por IA**: receita sujeito → cenário → estilo → luz → efeitos → filme (doc 30 §1.9, M04), público real
  pedido explicitamente, nunca pessoa real nem depoimento, nunca estilo de marca de terceiro como referência; curadoria
  humana sempre.

## Como vira interface
- Foto: `<picture>` com `source type="image/avif"` e `webp`, `img` com `width`, `height`, `alt` de função; recortes
  diferentes por `media` quando a direção de arte muda (doc 32 §1.2: Monzo).
- Ícone: sprite `<svg><use href="#i-busca"/></svg>` com `aria-hidden="true"` dentro de um botão com texto ou
  `aria-label`; `width`/`height` em token (`--icon-16`).
- Ilustração: SVG inline limpo (sem `style=`, sem `<script>`), `fill="currentColor"` onde a cor é do tema.
- Animação vetorial (Lottie, Rive) só com imagem estática equivalente e `prefers-reduced-motion` respeitado
  ([18](18-animacao-e-transicao.md)); dotLottie: [dotlottie-web](https://github.com/LottieFiles/dotlottie-web) (no
  `05_terceiros/repos_ref/MANIFESTO.md`; não clonado nesta máquina).

## Tokens e componentes
- Tokens: tamanhos de ícone (16/20/24/32), espessura de traço, raio de imagem, proporções de recorte (16:9, 4:5, 1:1),
  cor de assinatura das ilustrações. Componentes: `Icone` (sempre `aria-hidden`), `BotaoIcone` (exige rótulo), `Figura`
  (`picture` + legenda), `Ilustracao` (tipo spot/ui/ambiente; exige `alt` ou `decorativa`).
- Peças do repositório e para quê:
  - conjunto consistente (mascote, série de spots, família de ícones SVG, objeto 3D) e conferência do SVG:
    `04_recursos/toolkits/sistema-de-ilustracao` (`auditar_svg.py`, `prompts/*`);
  - gerar, vetorizar e exportar para a web (AVIF/WebP): `04_recursos/toolkits/geracao-de-imagens` (`vetorizar.py`,
    `imagem_para_web.sh`, `recortar_fundo.sh`); prompts por tipo de peça: `04_recursos/toolkits/nano-banana-antigravity`;
  - medir imagem, vetor, sprite e fonte de ícone em sites de referência: `04_recursos/toolkits/pesquisa-na-vm` (`vm_paginas.py`);
  - imagens e CLS: [tópico 18](../../topicos/18-imagens-fontes-cls.md); diagramas SVG e maquetes:
    [tópico 25](../../topicos/25-diagramas-svg-e-mockups.md); acessibilidade de base: [tópico 16](../../topicos/16-acessibilidade-base.md);
    padrões das marcas de consumo: [tópico 36](../../topicos/36-padroes-de-grandes-marcas.md) passo 18;
  - fontes de ícones, ilustrações e geradores (Iconify, Material Symbols, unDraw, Haikei): doc 32 §1 e
    `04_recursos/links/inspiracao-visual.md`.

## Piso técnico
- `alt` em todo `img` (vazio se decorativo); SVG informativo com `role="img"` + `<title>`; decorativo `aria-hidden`.
- Ícone de controle: alvo ≥ 24×24 px (WCAG 2.5.8), 44 px no padrão Carbon; contraste do ícone ≥ 3:1 (WCAG 1.4.11),
  4,5:1 no Carbon.
- Sem texto essencial em imagem (WCAG 1.4.5); sem `style=` e `<script>` em SVG (CSP estrita).
- Peso: AVIF/WebP, `width`/`height`, lazy fora da dobra, nada de PNG cru de gerador (Midjourney: 8 PNG ≈ 13,4 MB na
  home; doc 32 §3).
- Funciona sem JS: imagem e ícone em HTML; galeria com `scroll-snap`.

## Evidência de mercado
- [LIDO 2026-10-28: IBM Carbon, Icons — Usage] Grade de 16/20/24/32 px, alvo ≥ 44 px, contraste 4,5:1.
- [LIDO 2026-10-28: Atlassian, Iconography e Illustrations] Caixa de 16 px, traço de 1,5 px; três tipos de ilustração
  com uso definido.
- [LIDO 2026-10-28: GOV.UK, Images] Imagem só com necessidade real; `alt` ≤ 2 frases; ícone sempre com rótulo.
- [MEDIDO 2026-10-24: doc 32 §2] Duolingo: 150 `<use>` (sprite) e todas as 20 imagens em SVG; Monzo: 51 AVIF e herói com
  arquivo próprio por largura; Wise: 48 de 58 SVG `aria-hidden`; LEGO: 166 `alt=""` em decorativas; Itaú: fonte de
  ícone vazando o nome da ligadura.
- [MEDIDO 2026-10-28: medir-assinatura-de-marca.py] Logo em SVG inline em Airbnb, GOV.UK, Nubank, Spotify e Stripe; em
  `<img>` em Duolingo, Mailchimp e Shopify.

## Como medir
1. **Ícones:** inventário de botões só com ícone (DevTools ou script); limiar: 0 sem rótulo visível fora de
   lupa/casa/imprimir; tamanhos ∈ {16, 20, 24, 32}; alvo ≥ 44 px (ou ≥ 24 px, WCAG 2.5.8).
2. **Conjunto:** `python -I 04_recursos/toolkits/sistema-de-ilustracao/auditar_svg.py <pasta> --icone` → 0 bloqueios.
3. **Imagens:** `04_recursos/toolkits/pesquisa-na-vm/vm.sh paginas` (ou DevTools) → `sem_width_height` = 0, `fetchpriority_high` = 1,
   formatos AVIF/WebP.
4. **Reconhecimento de ícone:** 5 pessoas dizem o que cada ícone faz sem rótulo; acerto baixo → rótulo ou troca
   ([63](63-pesquisa-e-teste-com-usuarios.md)).

## Treino
1. Audite a barra de ferramentas de um app conhecido: liste os ícones sem rótulo, aplique a regra dos 5 s e proponha
   rótulo ou troca.
2. Escreva a folha de estilo de uma série de 5 spots (paleta, traço, forma, "nunca", cor de assinatura) e gere a 1ª
   peça no Antigravity; rode o `auditar_svg.py` no resultado vetorizado.
3. Troque 3 fotos de banco de uma página por imagens que informam (produto, equipe real, lugar) e justifique cada uma.

## Tensões e erros comuns
- **Expressão × peso:** ilustração 3D ou vídeo de marca no herói pesa e atrasa o LCP; a versão estática equivalente
  vem primeiro.
- **Ícone limpo × rótulo:** o visual "minimalista" sem texto custa a tarefa (NN/g: zero cliques no relógio).
- Ícones de bibliotecas misturadas; fonte de ícone vazando nome; `fetchpriority` em várias imagens; texto na imagem;
  imagem gerada com público padrão do modelo.

## Onde aplicar
- **Landing:** uma imagem que mostra o produto ou o resultado real; sem foto de banco.
- **Loja:** fotos de produto que diferenciam itens parecidos; zoom ≥ 2×; selos com ícone e texto.
- **SaaS/painel:** ícones de 16 px com rótulo; spots só em vazio, erro e conquista.
- **App:** ícones do sistema da plataforma quando existem; ilustração de onboarding em baixa fidelidade.

<!-- ligacoes:inicio (gerado por 04_recursos/ferramentas/gerar-mapa-de-design.mjs; não editar à mão) -->
## Ligações (gerado)

- **Tópicos:** [18](../../topicos/18-imagens-fontes-cls.md) · [25](../../topicos/25-diagramas-svg-e-mockups.md) · [36](../../topicos/36-padroes-de-grandes-marcas.md) · [16](../../topicos/16-acessibilidade-base.md)
- **Docs:** [32](../../../02_estudos/07_rodadas-5-a-8/32_rodada8_links_sites_apps.md) · [30](../../../02_estudos/05_videos-ux/30_rodada7_videos.md) · [29](../../../02_estudos/07_rodadas-5-a-8/29_rodada7_repos_links_sites_apps.md)
- **Clones (`05_terceiros/repos_ref/`, fora do Git):** [dotlottie-web](https://github.com/LottieFiles/dotlottie-web)
- **Toolkits:** [sistema-de-ilustracao](../../../04_recursos/toolkits/sistema-de-ilustracao) · [geracao-de-imagens](../../../04_recursos/toolkits/geracao-de-imagens) · [nano-banana-antigravity](../../../04_recursos/toolkits/nano-banana-antigravity) · [pesquisa-na-vm](../../../04_recursos/toolkits/pesquisa-na-vm)
- **Links:** [inspiracao-visual.md](../../../04_recursos/links/inspiracao-visual.md) · [acessibilidade.md](../../../04_recursos/links/acessibilidade.md)
- **Vizinhos:** [Identidade e assinatura visual](44-identidade-e-assinatura-visual.md) · [Sistema de design: do brandbook aos tokens](46-sistema-de-design.md) · [Textura e padrão](04-textura-e-padrao.md) · [Elementos de forma: ponto, linha, plano](01-elementos-de-forma.md) · [Animação e transição](18-animacao-e-transicao.md) · [Velocidade de carga e orçamento de peso](34-velocidade-de-carga.md) · [Primeira dobra e herói](19-primeira-dobra-e-heroi.md)
- **Quem aponta para cá:** [Elementos de forma: ponto, linha, plano](01-elementos-de-forma.md) · [Textura e padrão](04-textura-e-padrao.md) · [Animação e transição](18-animacao-e-transicao.md) · [Primeira dobra e herói](19-primeira-dobra-e-heroi.md) · [Velocidade de carga e orçamento de peso](34-velocidade-de-carga.md) · [Identidade e assinatura visual](44-identidade-e-assinatura-visual.md) · [Sistema de design: do brandbook aos tokens](46-sistema-de-design.md)
<!-- ligacoes:fim -->
