# 04_recursos/starter_kit/vanilla/js — comportamento opcional do kit sem framework

> Sobe para: [kit vanilla](../README.md). Tudo aqui é melhoria: a página funciona sem JS.

| Item | O que é | Quando ler ou usar |
|---|---|---|
| [nav.js](nav.js) | header com fundo ao rolar, menu mobile acessível, `aria-current` por seção | navegação |
| [form.js](form.js) | validação nativa + mensagem acessível (`role="status"`); troque o "envio" por `fetch()` ao seu servidor | formulário |
| [theme.js](theme.js) | alternador claro/escuro (o tema inicial vem do snippet inline do `<head>`) | tema |
| [reveal.js](reveal.js) | um `IntersectionObserver` para todos os `.reveal` | fallback do revelar |
| [sticky-scene.js](sticky-scene.js) | fallback JS da cena presa | navegadores sem scroll-driven |
| [marquee.js](marquee.js) | botão "pausar" do marquee (WCAG 2.2.2) | quando houver marquee |
| [smooth-scroll.js](smooth-scroll.js) | Lenis opcional, só se a URL for apontada e sem movimento reduzido | só com motivo |
| [dotfield.js](dotfield.js) | campo de pontos decorativo (`aria-hidden`) | fundo de herói |

**Conexões:** par de `../css/motion.css`. Conceito: [18 — Animação e transição](../../../../03_conhecimento/design/conceitos/18-animacao-e-transicao.md);
guias 06, 07, 08, 09, 10, 21, 23 em `03_conhecimento/topicos/`.
