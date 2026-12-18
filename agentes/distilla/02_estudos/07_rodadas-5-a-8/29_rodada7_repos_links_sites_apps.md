# 29 — Rodada 7: Moda, arte e cultura — layout editorial, imagem e movimento (repositórios, links, sites e apps)

> Estudo de 2026-10-24, feito pelo chat orquestrador (sessões paralelas recusadas pelo ambiente neste turno; MD 36).
> Foco: **herói de imagem, tipografia editorial, movimento (View Transitions, scroll-driven, galerias e carrosséis) e a
> pilha técnica por trás** de marcas de moda, museus e editoras de arte — sempre perguntando o que serve à vitrine
> pública de um produto real **sem JS obrigatório e com CSP estrita**.
>
> **Novo nesta rodada (pedido do humano):** em cada site foi rodado o detector `04_recursos/ferramentas/detectar-pilha.js`
> (framework, plataforma, CMS, mídia, movimento, terceiros, componentes, organização de scripts) e cada ferramenta
> encontrada foi ligada ao lugar onde se aprende a construí-la (§3.1). Os apps foram coletados **na VM do Colab**
> (`google-play-scraper`, sem navegador e sem instalar nada). Os achados alimentam a malha de design (doc 34).
>
> Não repete os docs 10–28: nenhum dos 10 repositórios estava em `05_terceiros/repos_ref/`; nenhum link estava em `04_recursos/links/`
> (GSAP, Lenis, Embla, Motion, next-view-transitions e o codelab de scroll-driven já estavam na base).
>
> Marcas: **[LIDO]**; **[MEDIDO]** contado/rodado nesta data; **[OBSERVADO]** visto na interface (d = 1440 px,
> 375 = celular); **[NÃO CONFIRMADO]**; **[INFERÊNCIA]**. Origem de app: **loja** (Google Play pt-BR/BR) ou **doc**.

## 0. Resumo

### 0.1 Repositórios (10) [MEDIDO com `python -I 04_recursos/ferramentas/medir-repo.py`]
| Clone | Commit · data | Recorte | Arquivos · client · style · reduced motion · aria · role · label | Licença | Leitura |
|---|---|---|---|---|---|
| `05_terceiros/repos_ref/swup` | 774d0f9 · 2026-10-06 | `src` | 28 · 0 · 0 · 0 · 0 · 0 · 0 | MIT | transição de página em MPA; tem `AGENTS.md` e plugin de acessibilidade (anuncia a troca ao leitor de tela) |
| `05_terceiros/repos_ref/barba` | a7c99a5 · 2024-08-12 | core, css, prefetch | 80 · 0 · 0 · 0 | MIT | **parado** (último push 2024-12); contraste com swup e View Transitions |
| `05_terceiros/repos_ref/theatre` | 6ea82b9 · 2024-04-11 | core, r3f | 85 · 0 · 3 · 0 | Apache-2.0 | linha do tempo visual para animação; **parado** (2024-08) |
| `05_terceiros/repos_ref/rive-wasm` | cac4fe8 · 2026-10-23 | `js/src` | 23 · 0 · 0 · 0 · 2 · 4 · 0 | MIT | runtime do Rive (animação interativa com máquina de estados) |
| `05_terceiros/repos_ref/dotlottie-web` | d8a4e9e · 2026-10-06 | web, wc | 42 · 1 · 2 · 0 | MIT | Lottie em WASM + web component; **traz `SKILL.md` para agentes** |
| `05_terceiros/repos_ref/photoswipe` | cd41cb5 · 2025-12-04 | `src` | 35 · 0 · 0 · 1 · 2 | MIT | galeria: desliga animação com reduced motion **ou** `(update: slow)`; `aria-roledescription` carrossel/slide |
| `05_terceiros/repos_ref/splitting` | d5a8fd0 · 2024-05-31 | inteiro | 26 · 0 · 0 · 0 | MIT | quebra texto em letras/palavras via `style.setProperty(--var)` (CSSOM, compatível com CSP sem `unsafe-inline` em atributo) [INFERÊNCIA] |
| `05_terceiros/repos_ref/masonry` | 3b0883c · **2018-07-04** | inteiro | 17 · 0 | sem licença na API (README cita MIT) | alvenaria por JS; o nativo `grid-lanes` está "limited" e sem implementação estável |
| `05_terceiros/repos_ref/three-js` | e27dfa9 · 2026-10-23 | manual + exemplos | (docs) | MIT | tem `llms.txt`; manual de responsivo, limpeza de memória, OffscreenCanvas e muitos objetos |
| `05_terceiros/repos_ref/view-transitions-demos` | ece40d4 · 2026-08-17 | inteiro | 132 · 0 · 9 · **67** · 8 · 0 · 7 | Apache-2.0 | demos oficiais (Bramus, Chrome DevRel); `@view-transition { navigation: auto }` em CSS puro; avisa na tela quando reduced motion está ligado |

**Baseline** [MEDIDO: api.webstatus.dev, 2026-10-24]: View Transitions no mesmo documento **newly** (2025-10-14);
entre documentos **limited** (sem Firefox); scroll-driven animations **limited** (sem Firefox); `text-wrap: balance`
newly (2024-05-13); `subgrid` **widely** (2023-09-15); `grid-lanes` (masonry) **limited**.

### 0.2 Links (10) [LIDO, 2026-10-24]
| Link | O que é | Leitura |
|---|---|---|
| [Awwwards](https://www.awwwards.com/) | premiação diária/mensal/anual de sites, coleções, Academy | inspiração de movimento; critérios de acessibilidade não aparecem na home; `llms.txt` 200 |
| [Typewolf](https://www.typewolf.com/) | site do dia com as fontes usadas, listas por classificação e alternativas gratuitas (desde 2013) | treino de reconhecimento tipográfico (conceito 05) |
| [Fonts In Use](https://fontsinuse.com/) | arquivo independente de ~34,9 mil usos de fontes, por formato (Web) e setor | idem, com contexto de marca |
| [Codrops](https://tympanus.net/codrops/) | tutoriais e estudos de caso de efeitos web desde 2009 | 403 para robôs; lido no navegador; recentes: WebGL + DOM em React, shaders |
| [Godly → recent.design](https://recent.design/) | galeria de inspiração (Godly redireciona 301) | filtros Web, Interface, Branding, Motion |
| [Siteinspire](https://www.siteinspire.com/) | vitrine por estilo, tipo, assunto e plataforma | "Typographic" 2.105 sites, "Minimal" 847; `llms.txt` 200 |
| [Minimal Gallery](https://minimal.gallery/) | sites, templates e ferramentas minimalistas desde 2013 | Framer é a plataforma mais citada |
| [One Page Love](https://onepagelove.com/) | 9.178 sites de uma página e 9.383 exemplos de seção (desde 2008) | biblioteca de **seções**; `llms.txt` 200 |
| [Brutalist Websites](https://brutalistwebsites.com/) | galeria + entrevistas sobre brutalismo web | direção estética (conceito 17); nada sobre acessibilidade |
| [TDC](https://www.tdc.org/) | Type Directors Club (One Club): competição TDC73, anual de tipografia nº 46 | referência de excelência tipográfica |

### 0.3 Sites de grandes marcas (20) — pilha e sinais [MEDIDO com `detectar-pilha.js`; d = 1440 px]
| # | Site | Pilha detectada | h1 · pular · herói | Movimento e CSS moderno | Terceiros (resumo) |
|---|---|---|---|---|---|
| 1 | Gucci | — (sem loja no Brasil: seletor de 72 países) | — | — | cookies com "Continuar sem aceitar" e "Recusar tudo" |
| 2 | Louis Vuitton | **Nuxt + AEM** + Swiper | h1 = marca · ✓ · foto 1440×810 `fetchpriority=high` | 8 animation-timeline, **0** reduced motion | AB Tasty, Dynatrace, Akamai mPulse; HTML 1,7 MB |
| 3 | Prada | **AEM (Edge Delivery)** + Vue + jQuery 3.7.1 + Swiper | **sem h1**, `lang` vazio · — · foto sem prioridade | 3 VT, 3 scroll-driven, 1 RM; 96/130 lazy | Tealium, mPulse, **Akamai Bot Manager**, SAP CDC [INFERÊNCIA] |
| 4 | Hermès | **Angular 21.2.9** + web components `h-*` + Swiper + Video.js | 2 h1 · **2 "pular"** ✓ · vídeo 1425×900 | 47/48 lazy | Didomi, New Relic, Cloudflare WA, DataDome [INFERÊNCIA] |
| 5 | Chanel | **Next.js** | **sem h1** · — | 1 VT, 1 balance, 3 RM; fallback "arial-adjusted" | Monetate, OneTrust, Dynatrace |
| 6 | Balenciaga | **SFCC** + jQuery 3.6 + Brightcove/Video.js + **Livestory** | h1 **vazio** · ✓ | 0 RM, 1 scroll-driven | AB Tasty, Inside, OneTrust, Akamai BM |
| 7 | Farm Rio | **VTEX + deco.cx** (React/Preact) | ✓ herói `fetchpriority=high`, alt = rótulo interno | 37 RM | 46 scripts + 89 inline |
| 8 | COS | **Next.js + Storyblok** | 2 h1 (metades) · alt descritivo | 1 balance | 72 scripts (Forter, Tealium, mPulse, Akamai BM, Attentive) |
| 9 | Acne Studios | **SFCC** + jQuery 3.7.1 | pular → `#header` (não leva ao conteúdo) · herói 713×1069 | 0 RM, 2 vídeos autoplay | Riskified, Bloomreach, GTM no servidor |
| 10 | Osklen | **VTEX + deco.cx** | herói 1781×1125 `fetchpriority=high` | 1 balance, 2 scroll-driven, 3 RM | Hotjar, Clarity, RTB House, `bzrcdn.openai.com` [NÃO CONFIRMADO] |
| 11 | MoMA | **Sanity** + Swiper | h1 "Welcome" · ✓ · herói **sem alt** | 0 RM | 62 scripts com pixels de anúncio |
| 12 | Tate | **Craft CMS** + jQuery + **Slick** | 2 h1 · ✓ · trilho 6480 px, alt "Artwork" | 1 VT, 1 scroll-driven, 0 RM | **Queue-it**, AB Tasty, Didomi **e** OneTrust |
| 13 | Rijksmuseum | SSR enxuto (115 KB, 626 nós) | h1 = chamada de ação · ✓ | **42 RM** | 32 scripts de terceiros |
| 14 | The Met | **Next.js (App Router) + Sanity + IIIF** (Vercel) | ✓ alt descritivo · sem pular | 2 balance, 4 RM; "Inter Fallback" | só GTM |
| 15 | Louvre | **Next.js + Drupal headless** | h1 genérico · ✓ · herói **`loading=lazy`**, alt vazio | 2 RM, 1 vídeo autoplay | GTM |
| 16 | MASP | **Webflow** + jQuery 3.5.1 + Intellimize | **6 h1** · **0 landmarks** · sem pular | 0 RM | Clarity, Meta, DoubleClick |
| 17 | Pentagram | **Craft** [INFERÊNCIA] + imgix + **GSAP 3.12.7** + **Flickity** | 2 h1 "Pentagram" · sem pular | 3 balance, 4 `:has()`, 2 RM; 186 imagens, 0 lazy | CookieYes, GTM, Clarity (só 6 scripts) |
| 18 | A24 | **Next.js (App Router) + Shopify** | 3 h1 iguais · sem pular | **8 @container, 29 :has(), 11 balance**, 1 VT, 1 scroll-driven, 3 RM | só OneTrust |
| 19 | Serpentine | **Vue** + jQuery 3.7.1 + **Algolia** | 6 h1 (um por cartão) · ✓ | 0 RM | Cookiebot, Hotjar, Clarity, Sentry |
| 20 | It's Nice That | SSR próprio | **sem h1, sem main/nav** | 0 RM | Cookiebot, OptiMonk, Elfsight, AdSense, Sentry |

**Substituições:** Aesop e SSENSE pararam no **desafio da Cloudflare** também no navegador embutido (não contornado);
Vogue foi **recusado pelo navegador embutido** ("safety restrictions"; há captura headless no Drive). Entraram
Osklen e It's Nice That.

### 0.4 Apps e plataformas (20) [MEDIDO na VM: `google-play-scraper` 1.2.7, pt-BR/BR, 2026-10-24]
| App | ID | Desenvolvedor | Instalações | Nota (avaliações) | Atualizado | Anúncio · compra |
|---|---|---|---|---|---|---|
| Instagram | com.instagram.android | Instagram | 5 bi+ | 4,49 (169,5 mi) | 2026-10-22 | sim · sim |
| Pinterest | com.pinterest | Pinterest | 1 bi+ | 4,53 (11,7 mi) | 2026-10-19 | sim · não |
| Behance | com.behance.behance | Adobe | 10 mi+ | 4,83 (203 mil) | 2026-08-13 | não · não |
| VSCO | com.vsco.cam | VSCO | 100 mi+ | 4,44 (1,3 mi) | 2026-10-23 | não · sim |
| Lightroom | com.adobe.lrmobile | Adobe | 100 mi+ | 4,67 (3,7 mi) | 2026-10-23 | não · sim |
| Spotify | com.spotify.music | Spotify AB | 1 bi+ | 4,55 (36,5 mi) | 2026-10-23 | sim · sim |
| Apple Music | com.apple.android.music | Apple | 100 mi+ | 4,17 (761 mil) | 2026-09-22 | não · sim |
| SoundCloud | com.soundcloud.android | SoundCloud | 100 mi+ | 4,79 (7,7 mi) | 2026-10-22 | sim · sim |
| Letterboxd | com.letterboxd.letterboxd | Letterboxd | 10 mi+ | 3,76 (34 mil) | 2026-10-22 | sim · sim |
| Tumblr | com.tumblr | Tumblr | 100 mi+ | 4,66 (3,7 mi) | 2026-10-22 | sim · sim |
| TikTok | com.zhiliaoapp.musically | TikTok | 1 bi+ | 4,38 (70,3 mi) | 2026-10-22 | sim · sim |
| Artsy | net.artsy.app | Art.sy | 100 mil+ | 4,80 (1,6 mil) | 2026-10-22 | não · não |
| Google Arts & Culture | com.google.android.apps.cultural | Google | 10 mi+ | 4,05 (56 mil) | 2026-10-22 | não · não |
| Adobe Express | com.adobe.spark.post | Adobe | 100 mi+ | 4,61 (870 mil) | 2026-10-15 | não · sim |
| Cosmos | so.cosmos.www | Cosmos | 1 mi+ | 4,79 (17 mil) | 2026-10-20 | não · sim |
| Are.na | na.are.sander | When It Changed | (sem ficha nesta coleta) | — | — | — |
| Dribbble | **sem app oficial** — a busca devolveu um app de terceiros com o nome ("Monte Devs", 1 mil+) | — | — | — | — | — |
| Procreate | **só iPad** — a busca devolveu cópia não oficial ("Studetra") | — | — | — | — | — |
| Vogue Runway | **não aparece na loja brasileira** — a busca devolveu Vogue India | — | — | — | — | — |
| Unsplash | **sem app oficial no Android** — a busca devolveu app de terceiros | — | — | — | — | — |

**Achado de loja:** para 4 marcas fortes de design, a busca pelo nome devolve **cópias** com o mesmo nome. A ficha
oficial não existe no Android ou não existe no Brasil — a marca perde a busca para imitações [MEDIDO].

## 1. Links — o que cada um ensina
- **Para reconhecer tipografia** (conceito [05](../../03_conhecimento/design/conceitos/05-tipografia.md)): Typewolf, Fonts In Use e TDC formam um treino:
  ver a fonte em uso, saber o nome, achar alternativa livre.
- **Para direção estética** ([17](../../03_conhecimento/design/conceitos/17-historia-e-direcao-estetica.md)): Siteinspire (por estilo), Minimal Gallery,
  Brutalist Websites e recent.design mostram linguagens inteiras, não componentes.
- **Para movimento** ([09](../../03_conhecimento/design/conceitos/09-movimento.md)): Awwwards e Codrops mostram o estado da arte — e quase
  nunca falam de movimento reduzido. Use como vitrine, nunca como especificação.
- **Para seções de landing**: One Page Love (9,4 mil exemplos de seção) é o catálogo mais útil para quem monta blocos.

## 2. Repositórios — o que levar para o código
- **Transição de página**: o caminho atual é `@view-transition { navigation: auto }` em CSS (demos do Chrome); swup
  continua útil quando se precisa de suporte amplo e anúncio acessível; barba está parado.
- **Galeria**: PhotoSwipe é o modelo de cuidado (desliga animação com reduced motion e em tela lenta, papéis ARIA de
  carrossel).
- **Animação vetorial**: dotLottie (WASM, web component, com skill para agente) e Rive (estado interativo) — ambos
  pedem `prefers-reduced-motion` tratado por quem usa.
- **Texto animado**: Splitting usa propriedades CSS por CSSOM, o que convive com CSP estrita.
- **Alvenaria**: ainda JS (Masonry, de 2018) até `grid-lanes` estabilizar.
- **3D**: o manual do three.js (com `llms.txt`) ensina limpeza de memória e OffscreenCanvas — leitura obrigatória antes
  de pôr WebGL numa vitrine.

## 3. Sites — fichas curtas
Ver §0.3 para os números. Leituras por grupo:
- **Luxo internacional** (LV, Prada, Hermès, Chanel, Balenciaga, Gucci): pilhas corporativas pesadas (AEM, SFCC,
  Angular, Nuxt), antirrobô forte (Akamai, DataDome), testes A/B (AB Tasty, Monetate) e RUM (Dynatrace, mPulse, New
  Relic). Acerto comum: **fallback de fonte com métricas ajustadas** (LV, Chanel). Erro comum: **h1 ausente ou vazio**.
- **Moda brasileira** (Farm Rio, Osklen): **VTEX + deco.cx**, prioridade de carga certa no herói, mas dezenas de
  scripts de marketing.
- **Museus** (MoMA, Tate, Rijksmuseum, Met, Louvre, MASP, Serpentine): CMS headless (Sanity, Craft, Drupal) e
  Webflow; extremos de cuidado — Rijksmuseum (42 regras de movimento reduzido) e Met (só GTM) contra MoMA (62 scripts)
  e MASP (sem landmarks).
- **Design e cultura** (Pentagram, A24, It's Nice That): A24 é o CSS mais moderno da rodada (`@container`, `:has()`,
  `text-wrap`); It's Nice That, o de estrutura mais pobre.

### 3.1 Pilha detectada → onde aprender a construir
| Ferramenta detectada | Sites | Onde aprender (no repositório primeiro) | Conceito |
|---|---|---|---|
| Next.js App Router | Met, A24, Chanel, COS, Louvre | [tópico 01](../../03_conhecimento/topicos/01-stack-e-renderizacao.md); `05_terceiros/repos_ref/next-view-transitions`, `05_terceiros/repos_ref/taxonomy`; nextjs.org/docs | — |
| Nuxt | Louis Vuitton | nuxt.com/docs; Nuxt UI e seu MCP ([doc 33](../06_componentes-e-ferramentas/33_bibliotecas_componentes_cli_mcp.md) §1.8) | [12](../../03_conhecimento/design/conceitos/12-ritmo-e-repeticao.md) |
| Angular + web components | Hermès | angular.dev (SSR e hidratação); web components: `05_terceiros/repos_ref/dotlottie-web` (exemplo de WC) | [12](../../03_conhecimento/design/conceitos/12-ritmo-e-repeticao.md) |
| AEM / Edge Delivery (`rum.hlx.page`) | Prada, LV | aem.live/docs (Edge Delivery Services, blocos em HTML sem framework) | [14](../../03_conhecimento/design/conceitos/14-hierarquia.md) |
| Salesforce Commerce Cloud | Balenciaga, Acne | developer.salesforce.com (PWA Kit / Composable Storefront) | — |
| VTEX + deco.cx | Farm Rio, Osklen | deco.cx/docs (Fresh/Preact, seções editáveis) e developers.vtex.com | [08](../../03_conhecimento/design/conceitos/08-enfase-e-ponto-focal.md) |
| Shopify (loja) | A24 | `05_terceiros/repos_ref/hydrogen`, `05_terceiros/repos_ref/dawn`, `05_terceiros/repos_ref/vercel-shop` | — |
| Sanity / Storyblok / Craft / Drupal / Webflow | MoMA, Met / COS / Tate, Pentagram / Louvre / MASP | `05_terceiros/repos_ref/payload` (CMS aberto para comparar); docs oficiais de cada um | [16](../../03_conhecimento/design/conceitos/16-processo-e-brief.md) |
| IIIF (imagens de acervo) | Met | iiif.io (Image API: recorte e tamanho por URL) + [tópico 18](../../03_conhecimento/topicos/18-imagens-fontes-cls.md) | [08](../../03_conhecimento/design/conceitos/08-enfase-e-ponto-focal.md) |
| Swiper / Slick / Flickity | LV, Prada, Hermès, MoMA / Tate / Pentagram | `05_terceiros/repos_ref/embla-carousel` (leve, acessível) e PhotoSwipe; Slick é jQuery parado; **Flickity é GPL-3 ou licença comercial** [NÃO CONFIRMADO para o uso da Pentagram] | [09](../../03_conhecimento/design/conceitos/09-movimento.md) |
| Video.js / Brightcove | Hermès, Balenciaga | `05_terceiros/repos_ref/lite-youtube-embed` (padrão leve); `<video>` nativo com pôster | [08](../../03_conhecimento/design/conceitos/08-enfase-e-ponto-focal.md) |
| GSAP | Pentagram | `05_terceiros/repos_ref/gsap`; [tópicos 07](../../03_conhecimento/topicos/07-scroll-reveal.md) e [09](../../03_conhecimento/topicos/09-secoes-sticky-pinned-scroll-driven.md) | [09](../../03_conhecimento/design/conceitos/09-movimento.md) |
| Fallback de fonte ajustado | LV, Chanel, Met | `05_terceiros/repos_ref/fontaine`, `05_terceiros/repos_ref/capsize`; [tópico 18](../../03_conhecimento/topicos/18-imagens-fontes-cls.md) | [05](../../03_conhecimento/design/conceitos/05-tipografia.md) |
| OneTrust / Didomi / Cookiebot / CookieYes | vários | [tópico 19](../../03_conhecimento/topicos/19-terceiros-consent-analytics.md) | [03](../../03_conhecimento/design/conceitos/03-espaco-negativo.md) |
| AB Tasty / Monetate (testes) | LV, Balenciaga, Tate, Chanel | `05_terceiros/repos_ref/growthbook` e `05_terceiros/repos_ref/vercel-flags` (alternativas abertas) | — |
| Dynatrace / New Relic / mPulse (RUM) | LV, Prada, Hermès, Chanel | `05_terceiros/repos_ref/web-vitals`; [tópico 26](../../03_conhecimento/topicos/26-medicao-lighthouse-webvitals-orcamento.md) | [08](../../03_conhecimento/design/conceitos/08-enfase-e-ponto-focal.md) |
| Algolia (busca) | Serpentine | `05_terceiros/repos_ref/pagefind` (busca estática, sem servidor) | [11](../../03_conhecimento/design/conceitos/11-gestalt.md) |
| Queue-it (fila virtual) | Tate | docs Queue-it; padrão de espera honesta (doc 31, desempenho percebido) | — |
| Akamai Bot Manager / DataDome / Cloudflare challenge | Prada, Balenciaga, COS, Hermès / Aesop, SSENSE | só reconhecer (explica 403 e bloqueios); **não contornar** | — |

## 4. Apps — o que absorver
- **Arte e cultura** (Artsy 4,80; Google Arts & Culture 4,05; Behance 4,83): sem anúncio, foco em imagem grande e
  leitura — a mesma escolha das vitrines de museu.
- **Criação** (Lightroom, VSCO, Adobe Express): monetização por compra dentro do app, sem anúncio; telas de edição
  densas — referência de **densidade controlada** (conceito [03](../../03_conhecimento/design/conceitos/03-espaco-negativo.md)).
- **Redes e música** (Instagram, TikTok, Pinterest, Spotify, SoundCloud, Tumblr): escala de bilhões, anúncio + compra.
- **Busca de marca na loja** (§0.4): Dribbble, Procreate, Vogue Runway e Unsplash perdem a busca para cópias — lição de
  presença: se a marca não tem app, a ficha web precisa dizer isso.

## 5. Capturas no Drive (`capturas/`, 2026-10-24)
| Site | 1440 | 375 |
|---|---|---|
| A24 | [d](https://drive.google.com/file/d/1RaRtYdDMDAF0iYBTc2CmaBMVIgzrK8da/view) | [375](https://drive.google.com/file/d/1wIOPlp9fKJ9u0HksFxvG18jS1TRlhMmW/view) |
| Acne Studios | [d](https://drive.google.com/file/d/1LQwWEihl24EhWryD3A-JcgmMNAGOJFzp/view) | [375](https://drive.google.com/file/d/1NOBsNZ0NNXLoPvNPTEtHfZJsxgd_-tIk/view) |
| Farm Rio | [d](https://drive.google.com/file/d/1X14PiFdxmEhIDIZ58J1huMVMtS0LSPdF/view) | [375](https://drive.google.com/file/d/1eMbCQDH4KVVeYceA-0BfMbAoSV2vcS_5/view) |
| Hermès | [d](https://drive.google.com/file/d/1Uuti9O_C6TJPdATFTpeqIm1xZyTCX0E2/view) | [375](https://drive.google.com/file/d/180ZraitZM-LIzMf5r8oTjDEYaneZ0V8D/view) |
| Louvre | [d](https://drive.google.com/file/d/1FDON1N4kpDRfIxHyFj-AwPqnMJu1xEj-/view) | [375](https://drive.google.com/file/d/1dMmIXU58xcRg4J_HLdXn586EnIBbIoEV/view) |
| MASP | [d](https://drive.google.com/file/d/1_uCNxhXLgIL-i8LqcOnVkP7bS14hbc96/view) | [375](https://drive.google.com/file/d/10JGbYcGBK9lm_7k2OrdLk2l4fCjUgrVh/view) |
| The Met | [d](https://drive.google.com/file/d/1pmuo7943ZcpSGIJiU8rDRXzUEnAggQMV/view) | [375](https://drive.google.com/file/d/1m-MTo0cr-ZQHMXRtF0cOyGTLcDbwhqse/view) |
| MoMA | [d](https://drive.google.com/file/d/1wzunNrJbyNvhuaFJA6i4EVXC_qO8EOxL/view) | [375](https://drive.google.com/file/d/1B3a73QrujzbTCFmLPmutEtgeEBHfJknt/view) |
| Pentagram | [d](https://drive.google.com/file/d/10owAehTe-Xr4G6XauTUMutazIO8QMkFK/view) | [375](https://drive.google.com/file/d/1Lhk7ia5C3w3Q9_Q9LiaBk37I4Xi1kTwY/view) |
| Rijksmuseum | [d](https://drive.google.com/file/d/1MrKGFumSvLyf_U6UiMWP0vX9W75EzQIi/view) | [375](https://drive.google.com/file/d/11NOkjDNtBWxCNah8rt9sbS2oT4RZR4zv/view) |
| Serpentine | [d](https://drive.google.com/file/d/1wreCicY42ZzNlBycwOC4Z4awGRuRSOaD/view) | [375](https://drive.google.com/file/d/1DHm9q8Wxd_8DC9OiYs3UM13OdxHGVxpu/view) |
| Tate | [d](https://drive.google.com/file/d/1ck61VKlnEMLi6zGevqnFLblMzf7shZSd/view) | [375](https://drive.google.com/file/d/1ihtXWl5C7MgCVTiKoeP4-4fJ0H_a1iDS/view) |
| Vogue (só captura) | [d](https://drive.google.com/file/d/1a3KbAvpTTUcCXdMQ2TOTIpkXgOH4zyQv/view) | [375](https://drive.google.com/file/d/1PmPFfjK927l2fVZQw1AmRAUQ-9EUwq1w/view) |

Gucci, Prada, LV, Chanel, Balenciaga, Aesop e COS **bloquearam a captura headless** (HTTP/2 recusado ou 403 — o
antirrobô da §3.1); foram observados só no navegador embutido.

## 6. Lições gerais para vitrines públicas e áreas logadas (reescrita de 2026-10-28)

> **Nota de edição (2026-10-28):** esta seção era a aplicação a um produto específico (vitrine pública e portal logado). O MANIFESTO §3 proíbe estudo "para um cliente"; as nove recomendações abaixo mantêm os fatos e as marcas
> citadas (Louvre, MoMA, LV, Chanel, Met, A24, Rijksmuseum) e valem para qualquer vitrine de marca com área logada.
> Antes/depois no MD de execução da frente F.

**(a) Fazer já**
1. **Herói tratado como LCP**: imagem com `fetchpriority="high"`, sem `loading="lazy"`, `width/height` e `alt` de
   função — o erro do Louvre e do MoMA não pode acontecer na vitrine (conceito 08).
2. **Um `h1` real por página e landmarks completos**; teste de fumaça com `detectar-pilha.js` no CI (conceito 14).

**(b) Ganhos rápidos**
3. **Fallback de fonte com métricas ajustadas** (como LV, Chanel e Met) para a fonte da marca (conceito 05).
4. `text-wrap: balance` nos títulos e `pretty` nos parágrafos (Baseline newly; melhoria progressiva).

**(c) Arquitetura**
5. Transição entre páginas da vitrine com `@view-transition { navigation: auto }` em CSS (MPA, sem JS), condicionada a
   `prefers-reduced-motion` — progressivo enquanto o suporte é "limited".
6. Galeria de produtos no modelo PhotoSwipe (reduced motion + `update: slow`) ou só CSS com `scroll-snap`.

**(d) Padrões de grandes marcas para vitrine e área logada (sem JS obrigatório, CSP estrita)**
7. **Orçamento de terceiros**: Met (só GTM) e A24 (só OneTrust) provam que vitrine de marca forte cabe em 1 terceiro;
   a área logada deve ter **zero** terceiro de marketing.
8. **CSS moderno no lugar de JS**: A24 resolve cartões com `@container` e `:has()`; filtros e estados de cartão de uma
   área logada podem ser feitos assim.
9. **Movimento reduzido como no Rijksmuseum** (42 regras): toda animação da vitrine com sua regra de redução.

Conceitos que generalizam estas lições: [19 — primeira dobra e herói](../../03_conhecimento/design/conceitos/19-primeira-dobra-e-heroi.md), [34 — velocidade de carga](../../03_conhecimento/design/conceitos/34-velocidade-de-carga.md), [05 — tipografia](../../03_conhecimento/design/conceitos/05-tipografia.md), [18 — animação e transição](../../03_conhecimento/design/conceitos/18-animacao-e-transicao.md), [42 — segurança e terceiros](../../03_conhecimento/design/conceitos/42-seguranca-e-terceiros.md), [41 — preferências do usuário](../../03_conhecimento/design/conceitos/41-preferencias-do-usuario.md).
## 7. Limites
- 375 px: capturas headless (Playwright + Chrome) para 13 sites; **não houve passe interativo de menu no celular**
  nesta rodada (o tempo foi para pilha e malha de design).
- Cor não foi medida nos sites (treino 4 do conceito 02).
- Apps: ficha da loja via biblioteca na VM; Are.na sem ficha completa nesta coleta.
- Detector: pistas por DOM e URL; "Craft", "SAP CDC", "DataDome" e o host da OpenAI na Osklen são inferências.

## 8. Fontes (2026-10-24)
Sites acessados no navegador embutido; repositórios no GitHub (commits na §0.1); api.webstatus.dev; Google Play via
`google-play-scraper` na VM do Colab; links da §0.2.

<!-- indice:inicio (gerado por 04_recursos/ferramentas/gerar-mapa-de-design.mjs; não editar à mão) -->
## Conceitos do índice

O que este doc realiza ou estuda, em conceitos do índice ([03_conhecimento/design/](../../03_conhecimento/design/README.md)):

- [Cor](../../03_conhecimento/design/conceitos/02-cor.md) — Design gráfico
- [Espaço negativo e figura/fundo](../../03_conhecimento/design/conceitos/03-espaco-negativo.md) — Design gráfico
- [Textura e padrão](../../03_conhecimento/design/conceitos/04-textura-e-padrao.md) — Design gráfico
- [Tipografia](../../03_conhecimento/design/conceitos/05-tipografia.md) — Design gráfico
- [Contraste](../../03_conhecimento/design/conceitos/07-contraste.md) — Design gráfico
- [Ênfase e ponto focal](../../03_conhecimento/design/conceitos/08-enfase-e-ponto-focal.md) — Design gráfico
- [Movimento (direção do olhar)](../../03_conhecimento/design/conceitos/09-movimento.md) — Design gráfico
- [Escala e proporção](../../03_conhecimento/design/conceitos/10-escala-e-proporcao.md) — Design gráfico
- [Ritmo e repetição](../../03_conhecimento/design/conceitos/12-ritmo-e-repeticao.md) — Design gráfico
- [Equilíbrio, simetria e assimetria](../../03_conhecimento/design/conceitos/13-equilibrio.md) — Design gráfico
- [Hierarquia](../../03_conhecimento/design/conceitos/14-hierarquia.md) — Design gráfico
- [Grid e sistemas de organização](../../03_conhecimento/design/conceitos/15-grid-e-sistemas.md) — Design gráfico
- [História e direção estética](../../03_conhecimento/design/conceitos/17-historia-e-direcao-estetica.md) — Design gráfico
- [Animação e transição](../../03_conhecimento/design/conceitos/18-animacao-e-transicao.md) — Design gráfico
- [Primeira dobra e herói](../../03_conhecimento/design/conceitos/19-primeira-dobra-e-heroi.md) — Layout e composição de página
- [Acessibilidade: semântica, estrutura e nomes](../../03_conhecimento/design/conceitos/39-semantica-e-nomes.md) — Qualidade e performance de front-end
- [Preferências do usuário: movimento, tema, contraste, tamanho e idioma](../../03_conhecimento/design/conceitos/41-preferencias-do-usuario.md) — Qualidade e performance de front-end
- [Identidade e assinatura visual](../../03_conhecimento/design/conceitos/44-identidade-e-assinatura-visual.md) — Branding
- [Consistência e arquitetura de marca](../../03_conhecimento/design/conceitos/47-consistencia-e-arquitetura-de-marca.md) — Branding
- [Imagem, ilustração e iconografia](../../03_conhecimento/design/conceitos/48-imagem-ilustracao-e-iconografia.md) — Branding
- [Benchmarking e repertório](../../03_conhecimento/design/conceitos/62-benchmarking-e-repertorio.md) — Processo (transversal)
<!-- indice:fim -->
