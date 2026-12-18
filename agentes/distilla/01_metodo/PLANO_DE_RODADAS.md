# Plano de rodadas de pesquisa

> Programação das próximas rodadas, no padrão do [METODO_DE_PESQUISA.md](METODO_DE_PESQUISA.md). Pedido do humano em
> 2026-10-23: *"programe mais 3 rodadas de pesquisas (mesmo padrão, 10 repositórios, 10 links, 20 vídeos sobre design e
> UX e layouts e copywriting e usabilidade e formulários e conversão e landing page) e some também na busca de cada rodada
> 20 sites de grandes marcas de e-commerce, tecnologia, moda ou arte, assim como 20 apps/programas/plataformas dos mesmos
> setores de grande magnitude (para absorver layout, qualidade de uso, etc)"*.
>
> As listas abaixo são **candidatos**: troque o que já estiver na base ou estiver fora do ar, mantendo as cotas e sem
> repetir entre rodadas. Marque cada item como feito no doc da rodada, não aqui.

> **Objetivo das rodadas:** [MANIFESTO.md](../MANIFESTO.md). Antes de abrir a rodada 9, cumpra a tarefa nº 1 do manifesto
> (revisar o índice de conceitos e criar as famílias de UX, performance, branding, copywriting e conversão); cada rodada
> nova escolhe o tema pela família do índice que estiver mais fraca em `03_conhecimento/design/mapa.md`.

## Rodadas já feitas
| Rodada | Docs | Data |
|---|---|---|
| 1 | 16 (shadcn/ui, React Bits, GetLayers) | 2026-10-23 |
| 1ª expansão | 17 (10 sites + 10 repos) · 18 (30 vídeos) · 19 (MCPs/CLIs/skills) | 2026-10-23 |
| 2ª expansão | 20 (10 repos + 10 sites de back-office) · 21 (20 vídeos 2025–2026) | 2026-10-23 |
| 3ª expansão | 22 (10 repos + 10 links; 4 MCPs) | 2026-10-23 |
| 4ª expansão | 23 (`23_mais_repos_e_links_estudados_r4.md`: 10 repos + 10 links; 3 MCPs; `csp_evaluator` na CSP real de um produto) · 24 (`24_mais_videos_ux_estudados_r3.md`: 21 vídeos; 4 transcrições oficiais) | 2026-10-23 |
| 5 | 25 (`25_rodada5_repos_links_sites_apps.md`: 10 repos, 10 links, 20 sites, 20 apps; 2 MCPs; 38 capturas) · 26 (`26_rodada5_videos.md`: 20 vídeos) — guia novo: tópico 36 | 2026-10-23 |
| 6 | 27 (`27_rodada6_repos_links_sites_apps.md`: 10 repos, 10 links, 20 sites, 20 apps; Supabase MCP; 40 capturas) · 28 (`28_rodada6_videos.md`: 20 vídeos) — tópico 36 ampliado | 2026-10-24 |
| 7 | 29 (`29_rodada7_repos_links_sites_apps.md`: 10 repos, 10 links, 20 sites **com pilha detectada**, 20 apps coletados na VM; 26 capturas) · 30 (`30_rodada7_videos.md`: **30** vídeos, a pedido do humano) — tópico 36 ampliado | 2026-10-24 |
| 8 (parcial, fora do plano) | 31 (`31_rodada8_videos.md`: 30 vídeos de escrita, pesquisa com IA, acessibilidade, CSS de interação, DS e IA que gera UI) · 32 (`32_rodada8_links_sites_apps.md`: imagem, ícone e vetor — 10 links, 10 sites, 10 geradores) — pedidos diretos do humano às sessões 5B e 5A | 2026-10-24 |
| extra | 33 (10 bibliotecas com CLI/MCP como shadcn/React Bits) · 34 (2 apostilas de design gráfico → malha [03_conhecimento/design/](../03_conhecimento/design/README.md)) | 2026-10-24 |

## Cotas por rodada (5ª em diante)
| Tipo | Quantidade | Doc |
|---|---|---|
| Repositórios | 10 | `NN_rodada<R>_repos_links_sites_apps.md` |
| Links de referência | 10 | idem |
| Sites de grandes marcas | 20 | idem |
| Apps / programas / plataformas | 20 | idem |
| Vídeos (design, UX, layout, copywriting, usabilidade, formulários, conversão, landing page) | 20 | `NN+1_rodada<R>_videos.md` |

Numeração reservada: **rodada 5 → docs 25 e 26 · rodada 6 → 27 e 28 · rodada 7 → 29 e 30** (na rodada 8 a ordem
inverteu: 31 = vídeos, 32 = 04_recursos/links/sites/apps; próximos docs livres: **36 em diante** (35 = lições medidas de aplicação num produto real)) (o número menor é o de
repositórios/links/sites/apps; o maior, o de vídeos). MDs de execução: `docs/diario/execucoes/<NN>-rodada<R>-<tipo>--MD_EXECUCAO.md`.

Cada rodada termina com as três listas de aplicação — **(a) MCPs/CLIs, (b) componentes/pacotes, (c) regras** — e o
orquestrador integra no índice e faz commit + push.

---

## Rodada 5 — Conversão, e-commerce e landing pages
Foco: página de produto, carrinho e checkout, landing page, prova social, copywriting de conversão, formulários curtos.

> Feita em 2026-10-23 (docs 25 e 26). Trocas: `vercel/commerce` arquivado → `vercel/shop`; storefront do Medusa arquivado → `dtc-starter`; Cal.com → `cal.diy`; Magalu (site) bloqueada → Americanas.

**Repositórios (candidatos):** Next.js Commerce (`vercel/commerce`), Medusa (`medusajs/medusa` — storefront), Saleor
Storefront, Shopify Hydrogen, Payload CMS, Formbricks (pesquisas no produto), Cal.com (agendamento), GrowthBook (testes A/B),
PostHog (analytics de produto, com privacidade), Swiper/Embla-alternativas só se não estiverem em `05_terceiros/repos_ref/`.

**Links (candidatos):** GoodUI.org (padrões testados em A/B), Baymard (artigos de checkout e PDP), CXL (blog de
conversão), Growth.Design (estudos de caso em quadrinhos), Copyhackers (copy de conversão), Really Good Emails,
Landingfolio, Lapa Ninja, Unbounce (benchmark de conversão), NN/g (relatórios de e-commerce, artigos abertos).

**Sites de grandes marcas (20):** Amazon, Apple Store (apple.com/store), Nike, Zara, Mercado Livre, Magazine Luiza,
Natura, Farfetch, ASOS, IKEA, Sephora, Allbirds, Glossier, Uniqlo, H&M, Netshoes, Renner, Patagonia, Boticário, Shopify
(página de vendas).

**Apps / plataformas (20):** Amazon Shopping, Mercado Livre, Shopee, iFood, Rappi, Airbnb, Booking.com, Uber, Nubank,
Banco Inter, PicPay, Nike, Zara, Magalu, Shopify Admin (web), Stripe Checkout (página hospedada), Mercado Pago, Hotmart,
Kiwify, Gumroad.

**Vídeos (temas):** checkout sem atrito, PDP, landing page que converte, copywriting de CTA e de erro, prova social,
formulário curto × longo, preço e planos, testes A/B na prática, mobile commerce, confiança e segurança percebida.

---

## Rodada 6 — Tecnologia e SaaS: onboarding, painéis e produtividade
Foco: primeiro uso, painéis, tabelas e filtros densos, atalhos e paleta de comandos, notificações, formulários complexos.

> Feita em 2026-10-23/24 (docs 27 e 28). Trocas: Linear, Stripe e Vercel (sites já no doc 20) → Datadog, Netlify, RD Station; Salesforce Lightning (só JS) → Cloudscape; Liveblocks lido pela API (não clona no Windows); Shepherd.js descartado por ser AGPL (ficou Driver.js).

**Repositórios (candidatos):** Refine (framework de admin), React Admin, cmdk (paleta de comandos), Driver.js ou
Shepherd.js (tour guiado), Novu (central de notificações), Plate ou Novel (editor), Liveblocks (colaboração, só leitura do
padrão), Docusaurus ou Nextra (docs de produto), Grafana (painéis — só padrões), Supabase Studio (UI de admin aberta).

**Links (candidatos):** UserOnboard (Samuel Hulick), Intercom on Product (artigos), Linear Method, PatternFly (Red Hat),
Salesforce Lightning Design System, Microsoft Fluent 2, IBM Carbon — padrões de painel (se não repetir o doc 20), SaaS
Pages, Appcues (biblioteca de onboarding), Pendo (relatórios de adoção, artigos abertos).

**Sites de grandes marcas (20):** Apple, Google Pixel, Microsoft, Samsung, Stripe, Vercel, Linear, Notion, Figma, Framer,
Webflow, GitHub, Atlassian, Slack, Dropbox, Airtable, Superhuman, Raycast, Anthropic, Cloudflare.

**Apps / plataformas (20):** Notion, Figma, Linear, Slack, Discord, Zoom, Google Docs, Gmail, Microsoft Teams, Trello,
Asana, Miro, Canva, VS Code, Raycast, 1Password, Todoist, Calendly, Jira, HubSpot.

**Vídeos (temas):** onboarding e primeiro uso, estados vazios, painéis e KPIs, densidade × respiro, paleta de comandos,
tabelas complexas, permissões e convites, notificações, UX de IA dentro de produto SaaS, microcopy de produto.

---

## Rodada 7 — Moda, arte e cultura: layout editorial, imagem e movimento
> **Feita em 2026-10-24** (docs 29 e 30). Trocas: Bottega Veneta e Centre Pompidou não entraram; Aesop e SSENSE pararam
> no desafio da Cloudflare; Vogue foi recusado pelo navegador embutido → entraram Farm Rio, Osklen, MASP e It's Nice That.
> Apps: Canva já estava na rodada 6 → Unsplash (sem app oficial no Android).

Foco: grade editorial, tipografia de display, imagem em tela cheia, galerias, movimento com reduced motion, transições
entre páginas, landing page de marca.

**Repositórios (candidatos, conferir `05_terceiros/repos_ref/` — GSAP, Lenis, Embla e Motion já existem):** Swup (transições entre
páginas em MPA), Barba.js, Theatre.js, Rive (runtime web), Lottie (lottie-web/dotLottie), PhotoSwipe, Splitting.js,
Masonry ou um layout de grade nativo moderno, Three.js (exemplos de cena leve), View Transitions (exemplos oficiais).

**Links (candidatos):** Awwwards (só referências; anotar o que é acessível), Siteinspire, Godly, Typewolf, Fonts In Use,
Codrops (tutoriais), Minimal Gallery, One Page Love, Brutalist Websites, The Type Directors Club / ATypI (tipografia).

**Sites de grandes marcas (20):** Gucci, Louis Vuitton, Prada, Hermès, Chanel, Balenciaga, Bottega Veneta, Aesop, COS,
Acne Studios, MoMA, Tate, Rijksmuseum, The Met, Louvre, Centre Pompidou, Vogue, Pentagram, A24, Serpentine Galleries.

**Apps / plataformas (20):** Instagram, Pinterest, Behance, Dribbble, VSCO, Adobe Lightroom, Procreate, Spotify, Apple
Music, SoundCloud, Letterboxd, Are.na, Tumblr, TikTok, Artsy, Google Arts & Culture, Vogue Runway, Canva, Adobe Express,
Cosmos.

**Vídeos (temas):** layout editorial na web, tipografia de display, direção de arte em sites, imagem e desempenho (LCP),
movimento com propósito e reduced motion, transições entre páginas, landing page de marca de luxo, acessibilidade em sites
visuais, copywriting de marca, grades modernas (subgrid, container queries).
