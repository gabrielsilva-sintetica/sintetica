# 05 — Repositórios e artigos de referência

Encontrados por busca na web (resultados de busca; não clonei nem auditei o código dos repositórios).

| Técnica | Referência |
|---|---|
| Scroll suave (Lenis) | https://github.com/darkroomengineering/lenis — README em https://cdn.jsdelivr.net/gh/darkroomengineering/lenis@1.3.26/README.md. Mantém `position: sticky`, âncoras e acessibilidade (roda sobre scroll nativo). |
| Animações por scroll (Motion/Framer Motion) | https://github.com/motiondivision/motion — guia: https://www.mintlify.com/motiondivision/motion/guides/scroll-animations (`useScroll`, `useTransform`). |
| Globo WebGL leve (cobe) | https://github.com/shuding/cobe (~5 kB, ~3,5k estrelas). Exemplos React: https://21st.dev/@shuding/components/cobe-globe-interactive.md |
| Biblioteca de componentes animados (fundos, textos, grids de pontos) | https://github.com/DavidHDev/react-bits (130+ componentes, ~38k estrelas) — documentação em reactbits.dev. |
| Dot grid reativo ao mouse | https://ui.aceternity.com/blocks/backgrounds/background-grid-with-dots-and-animations e https://21st.dev/@deleted_reactbits/components/interactive-grid |
| `content-visibility` | https://web.dev/articles/content-visibility (sempre com `contain-intrinsic-size`); status Baseline: https://web.dev/blog/css-content-visibility-baseline |
| Lenis + Framer Motion + sticky (exemplos) | https://freefrontend.com/code/lenis-smooth-scroll-cinematic-experience-2026-03-17/ |
| Componentes de hero | https://21st.dev/@uniquesonu/components/modern-hero |

## Para estudar a fundo (próximos passos sugeridos)
1. Clonar `darkroomengineering/lenis` e ler `packages/core/src/lenis.ts` (o bundle do Web Star é a mesma lib).
2. Clonar `DavidHDev/react-bits` e comparar o componente de pontos/grade com a implementação do Web Star.
3. Ler a especificação CSS Scroll-driven Animations (MDN: `animation-timeline`) para o caminho "zero libs".
4. Abrir o Web Star num navegador com DevTools > Performance para medir FPS do canvas e custo do Lenis.

<!-- indice:inicio (gerado por 04_recursos/ferramentas/gerar-mapa-de-design.mjs; não editar à mão) -->
## Conceitos do índice

O que este doc realiza ou estuda, em conceitos do índice ([03_conhecimento/design/](../../03_conhecimento/design/README.md)):

- [Animação e transição](../../03_conhecimento/design/conceitos/18-animacao-e-transicao.md) — Design gráfico
<!-- indice:fim -->
