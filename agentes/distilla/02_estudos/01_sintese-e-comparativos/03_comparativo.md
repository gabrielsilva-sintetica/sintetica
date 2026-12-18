# 03 — Comparativo: Sintetica x Web Star (versão aprofundada)

Fontes: 01 e 09 (Sintetica), 02, 06 e 07 (Web Star), 08 (repositórios lidos). Onde algo foi **medido em
navegador** (06) está marcado como (medido); onde veio só do código, (código).

## Correções ao que eu disse na primeira versão (02/03)
| Antes | Agora (evidência) |
|---|---|
| "Seção sticky 250vh com progresso de scroll controla círculos" | A seção `250vh` + filho `sticky` **só fixa a cena (~1350 px)**; em 5 posições de scroll os círculos SVG não mudaram (medido, 06 §3). O `useScroll` que li no código é do **parallax do hero** (`translateY 0 → -60`), não da cena Venn. |
| "Lenis desligado se reduced-motion" | Confirmado **no código** (o provider retorna cedo se `matchMedia('(prefers-reduced-motion: reduce)')`); não foi testado com a preferência ativa no navegador. |
| "~1,1 MB de JS" | Medido: **36 JS = ~597 KB gzip / 1,87 MB decodificado**, 50 requests e ~1,03 MB transferidos na home (06 §1). Bundle principal 175 KB gz; `vendor-motion` 83 KB gz; `vendor-markdown` 196 KB gz baixado na home por causa do ChatWidget. |
| "Seções abaixo da dobra só carregam ao rolar" | Os chunks das seções **baixam sozinhos ~3 s após o load**, sem esperar scroll (medido). É lazy de componente, não por scroll. |
| "`content-visibility` é só ganho" | Com placeholders de altura errada, o `scrollHeight` variou de ~3,5k a ~16,8k px durante a carga (CLS lido = 0, mas a barra de rolagem "pula"). Pareie com `contain-intrinsic-size` realista. |
| "Lenis só desktop" | Lenis ativo também no mobile, com `syncTouch:false` (toque usa scroll nativo) e `touchMultiplier:2` (medido). |
| "Transição de página com Framer" | Existem variants `enter/exit` (blur 8px, y 20, 0,6 s/0,4 s) no código; o agente de medição **não identificou** componente dedicado em tempo de execução. Em Next App Router o `exit` não funciona bem; usar View Transitions (08 §5). |

## Tabela comparativa
| Tema | Sintetica (Next.js) | Web Star (Vite SPA) | Leitura |
|---|---|---|---|
| Framework | Next 15 App Router, RSC | Vite + React + react-router + TanStack Query, **prerender** por rota | Ambos entregam HTML pronto; o Sintetica ainda esconde `.reveal` até o JS rodar. |
| Estilo | CSS global autoral + CSS por rota | Tailwind + tokens shadcn (HSL) + CSS autoral p/ hero/nav; 3 CSS (53 KB gz) | Web Star mistura utilitários com CSS "de efeito". |
| Tokens | Hex, espaçamento Fibonacci, 1 easing | Canais HSL (`hsl(var(--x)/.16)`), semânticos (success/warning), `--radius` | HSL com alfa é melhor para glows/bordas translúcidas. |
| Fonte | Pilha do sistema | Inter (Google Fonts, `display=swap`, não bloqueante) + mono do sistema | Sintetica ganha em rede; Web Star em identidade. |
| Tipografia | `clamp()` em títulos | `clamp()` + regra `≤700px` própria; h1: 37,44 px @1440, 24 px @768 (piso), 22,5 px @375 (medido) | Mesma ideia; Web Star ajusta por faixa. |
| Scroll | Nativo + âncora manual com offset | Lenis (lerp .1, dur 1.2, expo-out), reduced-motion respeitado | Lenis mantém sticky/âncoras. |
| Reveal | 1 IntersectionObserver global + classes | Framer `whileInView`, `useInViewOnce`, `blur-reveal` | Mesmo conceito; Web Star mais variado. |
| Fundo do hero | Marquee/cursor custom | Canvas de pontos reativo + glow + 3 anéis + órbitas de ícones | Maior diferencial visual. |
| Scroll-driven | Nenhum | Parallax do hero (`useScroll`) + pin 250vh | Pin é só fixação (medido). |
| Globo | — | cobe (4,9 KB gz), lazy, `cursor:grab`, `touch-action:pan-y` | Barato e de alto impacto. |
| Menu mobile | **Não existe** (`nav-links` some ≤768px) | Botão "MENU/FECHAR" com ícone de 2 barras, painel numerado 00–05, social, alvo 2.75rem | Maior lacuna funcional do Sintetica. |
| Zoom | Travado (`userScalable:false` + `PreventZoom`) | Livre; inputs 16px no mobile | Sintetica viola WCAG 1.4.4/1.4.10. |
| Reduced motion | `.reveal`, cursor, preloader; ticker/diagrama/landing **não** | 14 blocos CSS + regra global `.01ms !important` + Lenis off | Web Star mais completo. |
| Preloader | Fixo 2 s + 0,8 s em toda rota | Nenhum; fade de página 0,6 s | Preloader fixo prejudica LCP. |
| Performance | Pouco JS (~103–112 kB First Load) | Split de vendors, lazy, `cv-auto`, consent antes de GTM; mas 597 KB gz de JS na home | Estratégias opostas. |
| SEO | `metadata` do Next; sem JSON-LD/sitemap/canonical | JSON-LD `@graph`, hreflang, canonical, sitemap 114 KB, robots | Sintetica tem lacunas claras. |
| Idioma/tema | pt-BR, só escuro | PT/EN por `localStorage` (URL sempre `/`), claro/escuro por classe | URL única por idioma é ruim p/ SEO. |
| Dados | Estático | Supabase (portfólio: `rpc/portfolio_public_snapshot`) | — |
| Formulários | `/seu-site-novo` com upload; falhas de validação/segurança (09) | `/contact` com form real e `lead-submit-flow` lazy | — |

## O que é igual
1. Preto + 1 cor de marca (roxo x laranja), texto muted em cinza, bordas finas translúcidas.
2. Mesmo easing de assinatura `cubic-bezier(.16,1,.3,1)`.
3. Tipografia fluida com `clamp()`; mono em rótulos/eyebrows.
4. Skip-link, foco visível, `prefers-reduced-motion`.
5. Reveal ao entrar na viewport; marquee em CSS.
6. Decoração some/simplifica no mobile.

## O que é diferente (e explica a sensação)
- **Camadas de movimento**: Web Star combina canvas reativo, SVG animado, anéis/órbitas escalonados, scroll
  com inércia, globo; Sintetica tem reveal + marquee.
- **Coreografia**: delays escalonados (.14/.23/.32 s anéis; órbitas 2 s com delay 1,3 s) vs reveals independentes.
- **Custo**: Web Star paga com JS maior e mitiga com split/lazy; Sintetica evita JS mas perde recursos.
- **Robustez**: Web Star entrega conteúdo visível sem JS (prerender); Sintetica não.

## O que vale adotar no Sintetica (priorizado)
**Alta:** menu mobile; liberar zoom; classe `js` no `<html>` (conteúdo visível sem JS); remover/encurtar
Preloader; sitemap + JSON-LD + canonical; reduced-motion completo (ticker, diagrama, landing).
**Média:** Lenis (~3–4 KB gz) com reduced-motion; campo de pontos em canvas (~1–2 KB próprio) com pausa;
`content-visibility:auto` + `contain-intrinsic-size` realista; View Transitions para navegação; `100svh`;
consolidar CSS duplicado (hifenização, mockups); `?text=` nos links wa.me.
**Baixa:** globo cobe se houver narrativa global; AVIF/WebP menores; eslint/testes.

<!-- indice:inicio (gerado por 04_recursos/ferramentas/gerar-mapa-de-design.mjs; não editar à mão) -->
## Conceitos do índice

O que este doc realiza ou estuda, em conceitos do índice ([03_conhecimento/design/](../../03_conhecimento/design/README.md)):

- [Benchmarking e repertório](../../03_conhecimento/design/conceitos/62-benchmarking-e-repertorio.md) — Processo (transversal)
<!-- indice:fim -->
