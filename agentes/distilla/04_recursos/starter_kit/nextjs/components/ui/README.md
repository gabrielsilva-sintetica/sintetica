# 04_recursos/starter_kit/nextjs/components/ui — peças de interface

> Sobe para: [components/](../README.md).

| Item | O que é | Guia | Quando ler ou usar |
|---|---|---|---|
| [Header.tsx](Header.tsx) | header fixo com menu mobile acessível | tópico 06 | navegação |
| [ContactForm.tsx](ContactForm.tsx) | formulário de contato acessível; validação compartilhada com o servidor | tópico 23 | contato, cadastro curto |
| [ThemeToggle.tsx](ThemeToggle.tsx) | alternância claro/escuro (tema inicial aplicado pelo script do layout) | tópico 21 | tema |
| [Reveal.tsx](Reveal.tsx) | entrada suave ao rolar, com movimento reduzido | tópico 07 | revelar seções |
| [SmoothScroll.tsx](SmoothScroll.tsx) | rolagem suave com Lenis; **desativado por padrão** | tópico 08 | só com motivo |
| [StickyScene.tsx](StickyScene.tsx) | cena presa: pai alto + filho sticky | tópico 09 | narrativa por rolagem |
| [DotField.tsx](DotField.tsx) | campo de pontos reativo em `<canvas>` decorativo (`aria-hidden`), carregado sob demanda | tópico 10 | fundo de herói |

**Conexões:** lógica sem React em `../../lib/` (`dotField.ts`, `useReveal.ts`, `contact.ts`); estilos em
`../../styles/components.css`. Conceitos: [18 — Animação e transição](../../../../../03_conhecimento/design/conceitos/18-animacao-e-transicao.md),
[01 — Elementos de forma](../../../../../03_conhecimento/design/conceitos/01-elementos-de-forma.md) (campo de pontos).
