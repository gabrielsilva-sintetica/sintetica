# 04_recursos/starter_kit/vanilla/css — estilos do kit sem framework

> Sobe para: [kit vanilla](../README.md).

| Item | O que é | Quando ler ou usar |
|---|---|---|
| [base.css](base.css) | reset, tokens fluidos, container, grade `auto-fit`, utilitários; rebrand por 3 variáveis (bloco "REBRAND") | primeiro arquivo a trocar |
| [motion.css](motion.css) | revelar, escalonar (`--i`), blur, marquee, cena presa (scroll-driven com fallback JS) e movimento reduzido global | ao mexer em animação |
| [sections.css](sections.css) | header, herói, cartões, FAQ, formulário, rodapé; apague o que não usar | ao mudar seções |

**Conexões:** carregados por `../index.html`; fallback em `../js/`. Conceitos:
[46 — Sistema de design](../../../../03_conhecimento/design/conceitos/46-sistema-de-design.md) (tokens),
[18 — Animação e transição](../../../../03_conhecimento/design/conceitos/18-animacao-e-transicao.md) (movimento).
