# 06 - webstar.studio medido em navegador real

Medido em 2026-10-01 no navegador embutido do Claude Desktop (Chromium), com `read_network_requests`, `javascript_tool` e screenshots. Só está aqui o que foi medido. O que não deu para medir está marcado como **[NÃO MEDIDO]**.

## 0. Ressalvas de método
- O painel do navegador fica parcialmente oculto. Por isso `performance.getEntriesByType('paint')` e `'largest-contentful-paint'` vieram **vazios** em todas as tentativas. **FCP e LCP: [NÃO MEDIDO]**. CLS lido via PerformanceObserver (buffered) = **0** (valor tem a mesma ressalva).
- Os tempos de rede abaixo são do ambiente do navegador embutido, não de um teste Lighthouse. Servem para ordem de grandeza e sequência.
- `/pt` resolve para `https://webstar.studio/` sem redirect HTTP (`redirectCount = 0`): o idioma é decidido no cliente (componente `LocaleRedirect`). A URL final é sempre `/`. O idioma fica em `localStorage.locale` (`pt`/`en`), o tema em `localStorage['wss-theme']`. Não existe `/en` como caminho.
- Screenshots às vezes mostram o estado anterior ao scroll (atraso de captura). Confirmei posições por JS.

## 1. Sequência de carregamento (home, desktop 1440)

Documento: TTFB ~1,2 s, DCL ~2,4 s, load ~2,4 s, HTML com 20,8 KB transferidos.

**Total medido por `performance.getEntriesByType('resource')` depois de ~12 s: 50 recursos, ~1,03 MB transferidos (~2,6 MB decodificados).** Mobile (375) aos 5 s: 55 recursos, 251 KB (ainda carregando, não é total final).

| Tipo | Qtde | Transferido | Decodificado |
|---|---|---|---|
| JS | 36 | ~597 KB | ~1,87 MB |
| CSS | 3 | ~53 KB | ~318 KB |
| PNG | 2 | ~113 KB | ~113 KB |
| JPG (insights) | 5 | ~251 KB | ~250 KB |
| WebP | 1 | ~12 KB | ~12 KB |
| Google Fonts CSS | 1 | ~1,1 KB | 17 KB |

### Fase A: bloqueante/inicial (tempo ~1,25 s)
- `index-*.js` (**175 KB gz / 577 KB decodificado**, é o bundle da app incluindo Lenis, 31 menções a "lenis", 17 `requestAnimationFrame`), `vendor-react` (47 KB), `vendor-query` (12 KB), `vendor-router` (9 KB), `vendor-ui` (13 KB), `vendor-motion` (83 KB gz, framer-motion), `vendor-runtime`.
- `index-*.css` (36 KB gz / 221 KB decodificado) é o CSS global (Tailwind + CSS do hero).
- Google Fonts: **só Inter** (pesos 300-900, `display=swap`). A fonte mono do nav é a pilha do sistema (`ui-monospace…`), sem arquivo.
- `~flock.js` (8 KB, script de plataforma) e `plannifier.png` (103 KB; logo de cliente que aparece no marquee, carregado cedo).

### Fase B: code-splitting por idle/montagem (~2,9 s a ~3,6 s)
- `LocaleRedirect`, `ChatWidget` + ícones (message-circle, user, send, phone, mail), `orla-avatar`, **`vendor-markdown` (196 KB gz, 650 KB decodificado)**, `CookieConsent`, `shield`, `/~api/analytics` (POST 202).
- Seções abaixo da dobra importadas como chunks separados: `VennDiagramSection`, `JourneyGlobeSection` + **`cobe-globe`** (lib do globo) + CSS próprio, `landing-page-*.css` (16 KB gz), `DeferredBrickSystems`, `PortfolioSection`, `useProjects`, `platform-features`, `ServicesSection`, `DiagnosticoCta`, `InsightsSection`, `FaqSection`, `faqs`.
- Observação: esses chunks de seção são baixados **sem o usuário rolar** (vêm em ~3 a 3,6 s, logo após a hidratação). Ou seja, é code-splitting/lazy de componente, não carga por scroll.
- O HTML tem `content-visibility: auto` nas seções (classe `cv-auto`, caixas "placeholder" de 600 px), o que muda a altura do documento ao longo do tempo (medi `scrollHeight` 3470 -> 11337 -> 16832 -> 16323 px na mesma sessão, desktop). **Isso é altura instável durante o carregamento**, embora o CLS lido tenha sido 0.

### Fase C: tardio
- `orla-avatar.webp` (12 KB, ~8,7 s no 1º load; ~26 s no 2º) e o POST de analytics.
- 5 JPGs de `/lab/lp/insights/*.jpg` (30-105 KB cada, ~10,4 s): imagens da seção Insights carregadas cedo mesmo estando no fim da página (ou o navegador as buscou por proximidade). **[NÃO MEDIDO]** se usam `loading="lazy"`.
- Imagens dos 3 cards de portfólio vêm do Supabase Storage em `/portfolio` (chamada `rpc/portfolio_public_snapshot`); na home, o snapshot do portfólio também é chamado (`portfolio_public_snapshot` aos ~26 s).

### Só carrega com interação/navegação
- O chunk de cada rota (`Company-*`, `Solucoes-*`, `Portfolio-*`, `Contact-*`) só é baixado ao entrar na rota.
- Chunks de formulário: `lead-submit-flow-*` só em `/contact`.

## 2. Métricas de runtime (home)
- Nós DOM: **974 a 993** (desktop, página já montada; 412 logo após o 1º paint; 980 no mobile).
- Altura final do documento: ~16,3k px (desktop 1440 pós-carga), ~10,4k px (768), ~10,7k px (375).
- `<canvas>`: **3 no desktop** depois de rolar (1 do campo de pontos do hero `dot-field__canvas` 1425x900, 1 do globo 662x662, 1 de `brick-systems__canvas` 1425x900). No 768: 753x1024 e 560x560; no 375: 750x1624 e 416x416 (DPR 2, canvas do hero ocupa a viewport inteira).
- Biblioteca de animação: **Lenis**. `window.__lenis` existe e é `lenisVersion` exposto. Opções medidas: `smoothWheel: true`, `duration: 1.2`, `lerp: 0.1`, `wheelMultiplier: 1`, `touchMultiplier: 2`, `syncTouch: false`, `autoRaf: false` (o loop é chamado manualmente via rAF), `anchors: false`, `orientation: vertical`, wrapper `window`, `autoResize: true`. `html` ganha a classe `lenis`. Lenis ativo nos 3 viewports (inclusive mobile, mas `syncTouch: false` = toque usa o scroll nativo).
- Sem GSAP/ScrollTrigger/Three no bundle (busca textual: `gsap` e `WebGLRenderer` ausentes). Globo = **cobe** (WebGL). Movimento de UI = framer-motion (`vendor-motion`) + CSS.
- `limit` do Lenis é recalculado quando as seções montam (vi 8, 0, 10437 conforme o momento da carga).
- Listeners: **[NÃO MEDIDO]** (`getEventListeners` não existe no contexto do script). Por inspeção do código do bundle: 5 usos de `IntersectionObserver` em `vendor-motion` e 5 no bundle principal.
- Globo: canvas com `cursor: grab`, `touch-action: pan-y`, `opacity` com `transition 1.2s`, `border-radius: 50%`. Isto indica drag para girar (cobe), mas **não consegui provar a rotação**: o canvas WebGL não preserva o buffer e `toDataURL()` retornou o mesmo PNG vazio. Visualmente o globo tem pontos e arcos laranja entre cidades (BRASIL, PORTUGAL, ESPANHA, IRLANDA, REINO UNIDO, EUA, CANADÁ, EAU).
- Campo de pontos do hero (hover/mouse): movi o mouse sobre o hero; nas capturas não deu para distinguir mudança nos pontos. **Interação com o mouse: [NÃO MEDIDO / inconclusivo]**.

## 3. Comportamento visual

### Hero (todos os viewports)
Tela cheia (`min-h-screen`). Fundo preto com campo de pontos em canvas + brilho laranja radial + anéis concêntricos (`hero-ring`). Kicker laranja "CONSULTORIA • DESENVOLVIMENTO • IMPLEMENTAÇÃO", wordmark "WEBSTAR" em SVG de traço fino (`hero-wordmark__stroke`, animação de stroke), h1 "Software, IA e Automação.", parágrafo, 2 CTAs (primário laranja "Falar Com Especialista", secundário contorno "Ver Cases e Projetos"), "DESLIZE PARA BAIXO".
- **1440**: 4 "nós" orbitando em volta do wordmark (pílulas com rótulo: APPS MOBILE, IA & AUTOMAÇÃO, CUSTOM SOFTWARE, WEB DESIGN & UI/UX, cada uma com ícone laranja). Nav horizontal em fonte mono: início, quem somos, serviços, portfólio, orçamento, blog + PT/EN + ícone de tema + botão CONTATO.
- **768**: os 4 nós **não aparecem** no screenshot; nav colapsa em "MENU ☰" + botão CONTATO. Wordmark centralizado.
- **375**: sem nós visíveis no screenshot (o computed `display` dos `.hero-node` é `block`, portanto o ocultamento é por outra regra: não identifiquei qual). Wordmark a 78vw, texto menor, CTAs empilhados, cookie banner sobe sobre o hero.
- Menu aberto (768 e 375): painel suspenso sob a barra com 6 itens numerados `00 Início … 05 Blog`, linha divisória entre eles, rodapé do painel com PT/EN, ícone de tema e 7 ícones sociais (Instagram, LinkedIn, X, Facebook, YouTube, Reddit, Google). O botão vira "FECHAR ✕" (`aria-expanded=true`). Nav é `position: fixed`.
- Banner de cookies: card flutuante no canto inferior esquerdo (desktop) / largo na base (mobile) com "Recusar opcionais" e "Aceitar todos". Avatar do chat "Orla" fixo no canto inferior direito.

### Ordem das seções da home (altura de 1440, medidas)
1. Hero (900 px).
2. **Sticky 250vh** (Venn): pai `relative bg-background` com `height: 250vh` (= 2250 px a 900 de altura; 2560 no 768x1024; 2030 no 375x812), filho `sticky top-0 h-screen overflow-hidden`. Conteúdo: dois círculos SVG sobrepostos (cx 320 e 580, r 220) com rótulos AUTOMAÇÃO / **Design** / INTELIGÊNCIA e "DESLIZE PARA BAIXO". **Medi em 5 posições de scroll (progresso 0 a 1): os atributos dos círculos, opacidades e transforms não mudaram.** Ou seja, nesta versão o "progresso ao rolar" só **fixa** a cena por 1350 px; não vi animação dirigida por progresso. (Pode haver efeito disparado por IntersectionObserver na entrada: **[NÃO MEDIDO]**.) Tema claro: círculos continuam com contorno laranja.
3. Globo "Inovação Sem Fronteiras." (`journey--globe`, ~837 px): título à esquerda, texto, botão "Conheça nossa trajetória", estatísticas (100s projetos, 8 países, 04 disciplinas), globo à direita. No 375 o globo vai abaixo do texto.
4. `#sistemas` (`DeferredBrickSystems`, **~6678 px**): "Inteligência aplicada ao fluxo." com ilustração de blocos tipo Lego em contorno (canvas `brick-systems__canvas`) e grade de pontos laranja; longa seção de rolagem guiada. Antes de montar ela é um placeholder (`brick-systems-deferred` 3353 px, depois `disciplines-outline` 1692 px): **a altura do placeholder não bate com a final** (causa dos saltos de scrollHeight).
5. `#work` "Expandindo os limites da possibilidade." (`section-light`, **fundo laranja** inclusive no tema escuro): 3 cards de projeto lado a lado (desktop/768) ou empilhados (375), botão "Explorar Portfolio".
6. Marquee de clientes (nomes em texto: ART.PE, PORTUAL ARQUITETOS, ATIVA GESTÃO CONTÁBIL, CPB ADVOGADOS, PLANNIFIER, etc.), faixa com fade nas bordas.
7. `#about` "Arquitetos de Ecossistemas Digitais.": texto longo. **O corpo do texto só é revelado ao rolar** (screenshot no scroll inicial da seção mostrou só o kicker "SOBRE A WEB STAR STUDIO", o texto foi aparecendo depois): reveal por scroll/in-view.
8. `#expertise` (fundo `--section-dark`), `#insights` (5 posts com imagens), `#faq` (acordeão com botões +/−, no 375 os títulos grandes em 3 linhas), footer (3018 px a 1440? medido a 892 px na altura final; contém um CTA com os h2 "Sistemas que pensam. Design que comunica. Resultados que persistem." e links).

### Tema claro e EN
- Alternar tema (botão "Ativar tema claro") só muda a classe do `<html>` de `lenis dark` para `lenis light` e grava `wss-theme=light`. Há um atraso de 1 s até as cores computadas assentarem (transição).
- Valores medidos: dark: body `rgb(0,0,0)` fundo, texto `rgb(255,255,255)`. Light: body `rgb(250,250,250)`, texto `rgb(18,18,18)`, `#faq` fundo `rgb(241,240,236)`. Variáveis HSL em `:root`: `--background: 0 0% 98%`, `--foreground: 0 0% 7%`, `--primary: 24 95% 53%` (laranja), `--section-dark: 0 0% 95%` no claro. O laranja de `#work` é igual nos dois temas.
- EN: botão EN no nav grava `locale=en`, muda `<html lang>` de `pt-BR` para `en`, `<title>` vira "Web Star Studio | Software, Web Design & AI", h1 "Software, AI and Automation.", nav "Home / About Us / Services / Portfolio / Get a Quote / Blog / CONTACT". **A URL permanece a mesma.** Um dado vindo do backend ficou sem tradução: categoria do card "Transformação Digital" dentro da seção em inglês.
- Restaurei `locale=pt` e `wss-theme=dark` no localStorage ao final.

## 4. Estilos computados e clamp do h1
Fonte: **Inter** (`Inter, system-ui, -apple-system, sans-serif`) em body e h1; peso 400; `letter-spacing -0.045em`; `line-height 1.08`. Cor h1 dark `rgb(255,255,255)`. Nav em `ui-monospace`.

Regra CSS lida (`.hero-lab__title`): `font-size: clamp(1.5rem, 2.6vw, 2.35rem)` e, em `@media (max-width: 700px)`, `font-size: clamp(1.28rem, 6vw, 1.55rem)`.

| Viewport | h1 medido | Cálculo |
|---|---|---|
| 1440 | **37,44 px** | 2,6vw = 37,44 (dentro de 24..37,6) |
| 768 | **24 px** | 2,6vw = 19,97, trava no mínimo 1,5rem = 24 |
| 375 | **22,5 px** | regra ≤700: 6vw = 22,5 (dentro de 20,48..24,8) |

Os valores batem exatamente com o clamp (prova). Observação: no 1440 o clamp ainda não chegou ao teto de 37,6 px (2,35rem); o teto só vale a partir de ~1446 px.

Outros h1: `/company` 26 px, `/solucoes` 40 px, `/portfolio` 36 px, `/orcamento` 36 px, `/contact` 30 px (a 1440 do pane atual; não verifiquei a regra de cada um).

### prefers-reduced-motion
`resize_window` não emula; **não testei o navegador com a preferência ativa**. Li o CSS: há **14 blocos `@media (prefers-reduced-motion: reduce)`** nas folhas carregadas, com cobertura específica para: `.hero-backdrop__dots/__glow`, `.hero-ring`, `.hero-orbit`, `.hero-node__*` (transições para 1 ms), `.hero-wordmark__stroke` (sem animação, `stroke-dashoffset: 0`), `.paper-parallax__*`, `.lab-lp *` (`scroll-behavior: auto`, animações 0,01 ms), `.gear-systems__focus-beats {display:none}`, `.why-webstar__*`, `.case-compare__*`, `.insights__*`, `.faq__*`, sonner e um bloco global `*, ::before, ::after { animation-duration: .01ms !important … }`. No JS: `prefers-reduced-motion` aparece 3x no bundle principal e 2x em `vendor-motion`. **Se o Lenis é desligado com a preferência: [NÃO MEDIDO]** (não li o código-fonte minificado do trecho).

## 5. Outras rotas (carregadas por URL direta, desktop)
Todas aceitam URL sem `/pt`. Todas compartilham: o mesmo `index-*.css` (nenhum CSS extra por rota além do da home), os mesmos chunks do `ChatWidget`, `CookieConsent` e `~flock.js`, `window.__lenis` ativo, `<nav.site-nav>` fixo e `<footer>`, o bloco final com os h2 "Sistemas que pensam. Design que comunica. Resultados que persistem." e um `FAQSection` (chunk `FAQSection-*`, dados em `faqs-*`) com título "Dúvidas sobre X". Nenhuma tem canvas nem `position: sticky`.

| Rota | Title | h1 | Nós DOM | JS próprio (chunks) | Estrutura |
|---|---|---|---|---|---|
| `/company` | Empresa: Quem Somos | "Arquitetos de Sistemas & Soluções Inteligentes" | 639 | `Company`, `useInViewOnce`, `FAQSection`, ícones file-search/zap/eye/cpu/refresh-cw | Hero `min-h-screen`; manifesto "Antes de construir, questionamos." (palavras separadas, h2 com espaços removidos = reveal por palavra); "As mentes por trás da visão" (equipe); "Onde excelência encontra propósito"; "Presença global, raízes brasileiras"; CTA "Iniciar um Projeto"; FAQ. Seção principal tem ~5780 px. docH 18330. |
| `/solucoes` | Soluções - IA, Software e Design | "Transformando caos em sistema." | 1084 | `Solucoes`, `ChaosToSystem`, `TechStackMarquee`, `WhyWebstarSection`, ícones compass/workflow/code-xml/palette/plus/minus | Hero com ilustração "caos -> sistema"; faixa de stack (marquee); seção `why-webstar` (3000 px, cards + diagrama com transições, seção com CSS `why-webstar__*`); acordeões +/-; "Um diagnóstico antes de qualquer entrega". docH 21045. |
| `/portfolio` | Portfólio: Arquiteturas de Resultado | "Projetos Selecionados" | 789 | `Portfolio`, `AnswerBlock`, `BreadcrumbJsonLd`, `useProjects`, `platform-features` | Grade de **19 cards**/links, filtros por categoria (TODOS, CONSULTORIA, CUSTOM SOFTWARE, ESPORTE, EXPERIÊNCIA DO CLIENTE, LOGÍSTICA, MARKETING, PRODUTIVIDADE, SAÚDE, SEGUROS, SOCIAL, TRANSFORMAÇÃO DIGITAL). **Dados vêm do Supabase** (`rpc/portfolio_public_snapshot` e imagens em `storage/v1/object/public/project-images`). Seção de grade ~10000 px. Bloco `section-light` (laranja) de CTA. |
| `/orcamento` | Orçamento e Expertise em IA e Software | "Como podemos ajudar?" | 469 | `BreadcrumbJsonLd`, FAQ, ícones; **sem chunk de rota separado listado** (provavelmente no bundle principal ou no chunk de nome diferente) | Hero `h-screen` com **textarea** ("Eu preciso de…") e atalhos; 4 blocos grandes de serviço: Consultoria em IA & Automação, Desenvolvimento de Software, Web Design & UI/UX, Desenvolvimento de Apps (~5467 px); CTA "Vamos conversar sobre seu projeto."; FAQ. Carrega também o woff2 da Inter direto de `fonts.gstatic.com` (`/contact` também) e um SVG `data:` (ícone/ruído). |
| `/contact` | Contato: Solicitar Diagnóstico | "Vamos construir algo extraordinário" | 433 | `Contact`, `lead-submit-flow`, `useInViewOnce`, `AnswerBlock`, ícones (circle-check-big, linkedin, instagram, copy, map-pin, clock) | **Único com `<form>` real**: nome, e-mail, telefone, empresa, `select`, textarea de descrição. Hero `min-h-[70vh]` + bloco de contato (endereço/horário/copiar) + "Encontre-nos no Brasil" (mapa/endereço) + FAQ. |

Número de requests por rota (tudo contado após 5 s): company 31, solucoes 35, portfolio 34, orcamento 31, contact 37 (a home ficou em ~50).

### Navegação entre páginas
Cliques no menu fazem **navegação SPA** (teste: variável `window.__marker` sobreviveu a `/contact` -> `/portfolio`, sem recarregar o documento). Elementos com classes de transição (`[class*=transition]`) são abundantes (54 nós em `/portfolio`), mas **não identifiquei um componente de transição de página dedicado**: **[NÃO MEDIDO]**. As páginas internas não repetem o hero de pontos nem o globo.

## 6. Resumo de 15 linhas
1. Stack: React + React Router + TanStack Query + framer-motion + Lenis (próprio no bundle) + cobe (globo WebGL) + Tailwind; SPA com navegação client-side; sem GSAP/Three.
2. Home carrega ~50 requests / ~1,03 MB transferidos (JS 36 arquivos ~597 KB gz, 1,87 MB decodificado); DOM com ~980 nós; 3 canvas (pontos, globo, bricks).
3. Bundle principal 175 KB gz; `vendor-markdown` 196 KB gz é baixado na home por causa do ChatWidget (candidato a lazy real).
4. As seções abaixo da dobra são chunks separados, mas carregam sozinhas ~3 s após o load (não esperam scroll).
5. `content-visibility: auto` + placeholders de altura errada fazem `scrollHeight` variar de ~3,5k a ~16,8k px durante a carga; CLS lido deu 0.
6. FCP/LCP não medidos (painel oculto, entradas de paint vazias).
7. Lenis: `lerp 0.1`, `duration 1.2`, `smoothWheel true`, `syncTouch false`, `autoRaf false` (rAF manual), ativo também no mobile.
8. h1 do hero prova o clamp: 37,44 px (1440), 24 px (768, preso no mínimo), 22,5 px (375, regra ≤700px com 6vw).
9. Fonte Inter via Google Fonts (`display=swap`); nav em `ui-monospace` do sistema; tema por classe `light/dark` no `<html>` + variáveis HSL; idioma em localStorage, URL sempre `/`.
10. Sticky 250vh é a cena Venn (círculos SVG): a seção fixa por 1350 px, mas a cena não mudou com o progresso (5 pontos medidos).
11. Globo: canvas `cobe` com `cursor: grab`, `touch-action: pan-y`; rotação/arraste não provados; hover do campo de pontos inconclusivo.
12. Hero muda por breakpoint: 4 nós orbitando no desktop; nav vira menu "MENU/FECHAR" com painel numerado no 768 e 375.
13. `#work` é uma seção laranja (`section-light`) nos dois temas; texto de `#about` aparece só ao rolar (reveal).
14. 14 blocos `prefers-reduced-motion` no CSS (hero, anéis, stroke do wordmark, why-webstar, faq…); se o Lenis desliga com a preferência: não medido.
15. Outras rotas compartilham CSS, nav fixa, footer com CTA de 3 h2, FAQ e chat; só `/contact` tem form, só `/portfolio` usa Supabase com 19 cards filtráveis, `/solucoes` tem a seção `why-webstar` e marquee de stack, `/company` tem manifesto por palavras.

<!-- indice:inicio (gerado por 04_recursos/ferramentas/gerar-mapa-de-design.mjs; não editar à mão) -->
## Conceitos do índice

O que este doc realiza ou estuda, em conceitos do índice ([03_conhecimento/design/](../../03_conhecimento/design/README.md)):

- [Velocidade de carga e orçamento de peso (LCP)](../../03_conhecimento/design/conceitos/34-velocidade-de-carga.md) — Qualidade e performance de front-end
- [Resposta à interação (INP) e desempenho percebido](../../03_conhecimento/design/conceitos/35-resposta-a-interacao.md) — Qualidade e performance de front-end
- [Estabilidade visual (CLS)](../../03_conhecimento/design/conceitos/36-estabilidade-visual.md) — Qualidade e performance de front-end
<!-- indice:fim -->
