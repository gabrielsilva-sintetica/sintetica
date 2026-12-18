# 04_recursos/starter_kit/ — kits de partida testados

> Sobe para: [índice geral](../../README.md). Conceitos que os kits realizam: [índice reverso](../../03_conhecimento/design/indice-reverso.md)
> (seção "Kits de partida").

Dois pontos de partida de landing page, prontos para copiar: um sem framework e um em Next.js. Os dois seguem a
receita do [tópico 28](../../03_conhecimento/topicos/28-receita-nova-landing-page.md) e o piso do repositório (acessível, sem JS
obrigatório, movimento reduzido, CSP estrita).

| Item | O que é | Quando ler ou usar |
|---|---|---|
| [vanilla/](vanilla/README.md) | HTML + CSS + JS puro, sem build | página estática, campanha, protótipo que vai para produção |
| [nextjs/](nextjs/README.md) | Next.js (App Router, SSG), componentes React | site com várias rotas, SEO, formulário com rota de servidor |
| [TESTADO.md](TESTADO.md) | registro do teste do kit vanilla (navegador, larguras, critérios) | antes de confiar no kit; para repetir o teste |

**Conexões:** realiza os conceitos [18 — Animação e transição](../../03_conhecimento/design/conceitos/18-animacao-e-transicao.md) (revelar,
rolagem suave, cena presa, com movimento reduzido) e [46 — Sistema de design](../../03_conhecimento/design/conceitos/46-sistema-de-design.md)
(tokens fluidos em `vanilla/css/base.css` e `nextjs/app/globals.css`); os comentários do código citam os guias de
`03_conhecimento/topicos/` (06, 07, 08, 09, 10, 13, 20, 21, 22, 23).

**Como acrescentar:** kit novo só testado (registro em `TESTADO.md` do kit) e com índice próprio; ligar no YAML do
conceito que ele realiza (`starter_kit: [<kit>]`).
