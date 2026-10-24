---
id: movimento
titulo: "Movimento"
familia: composicao
fontes:
  - "bc: 3.3 Movement (blur, diagonals, overlapping planes, typographic layering)"
topicos: [07, 08, 09, 13, 14, 15, 24, 12, 27]
docs: [15, 16, 17, 29, 33, 30]
repos: [motion, gsap, lenis, swup, barba, theatre, view-transitions-demos, scroll-timeline, io23-scroll-driven-animations-codelab, react-bits, motion-primitives, animate-ui, magicui, rive-wasm, dotlottie-web, photoswipe, embla-carousel]
vm: [educlopez/smoothui, kokonut-labs/kokonutui, karthikmudunuri/eldoraui]
ferramentas: [detectar-pilha.js]
toolkits: []
conceitos: [enfase-e-ponto-focal, ritmo-e-repeticao, gestalt, elementos-de-forma]
---

# 09 — Movimento

## Em uma frase
No papel, movimento é o caminho que o olho percorre; na tela, é também animação. Os dois servem para **levar a
atenção** a algum lugar — movimento que não leva a nada é ruído e custo.

## O que a apostila diz (palavras próprias) [LIDO: BCcampus §3.3]
- Movimento nasce de instabilidade visual: borrão, diagonais (subir à direita = avançar; descer à esquerda = voltar),
  planos sobrepostos que diminuem e clareiam (profundidade) e texto em camadas (que ganha energia e perde leitura).

## Como vira web
- **Movimento de composição** (sem animar nada): diagonais, sobreposição, direção do olhar na foto, sequência de
  cartões. É o mais barato e o que funciona com movimento reduzido.
- **Movimento animado com propósito** — os quatro usos defensáveis: orientar (de onde veio, para onde vai: View
  Transitions), dar retorno (estado de botão, carregamento), revelar estrutura (escalonar a entrada de uma lista) e
  demonstrar (o componente se mostra funcionando — princípio 4 do brief do SmoothUI: "o movimento prova, nunca
  decora") [LIDO: doc 33].
- **Movimento reduzido** é obrigatório: `@media (prefers-reduced-motion: reduce)`, `useReducedMotion`,
  `motion-safe:`/`motion-reduce:` [tópico 15](../../topicos/15-reduced-motion.md).
- CSS antes de JS: `animation-timeline: view()/scroll()` (scroll-driven, Baseline "limited"), `@view-transition`
  (navegação entre documentos, "limited"), transições CSS [MEDIDO: webstatus.dev, doc 29].

## Tokens e componentes
- Tokens de duração e curva (`--duration-fast: .15s` etc.) — o SmoothUI achou a lacuna: componentes com durações e
  curvas soltas no código [LIDO: `.ui-craft/tokens.md`].
- Tratamento de movimento reduzido nas bibliotecas [MEDIDO: medir-repo.py, docs 17 e 33]:

| Biblioteca | arquivos com reduced motion | leitura |
|---|---|---|
| SmoothUI | 307 (de 979) | trata em quase todo componente |
| Kokonut UI | 102 (de 250) | trata na maioria |
| Eldora UI | **0** (de 312) | não trata — copiar exige acrescentar |
| Motion Primitives | 0 de 33 componentes (doc 17) | idem |

## No repositório
- Revelar ao rolar: [tópico 07](../../topicos/07-scroll-reveal.md); rolagem suave: [tópico 08](../../topicos/08-scroll-suave-lenis.md)
  (`repos_ref/lenis`); seções fixas e scroll-driven: [tópico 09](../../topicos/09-secoes-sticky-pinned-scroll-driven.md)
  (`repos_ref/scroll-timeline`, `repos_ref/io23-scroll-driven-animations-codelab`); transição de página:
  [tópico 13](../../topicos/13-transicoes-de-pagina.md) (`repos_ref/view-transitions-demos`, `repos_ref/swup`,
  `repos_ref/barba`); animações CSS: [tópico 14](../../topicos/14-animacoes-css-marquee-blur-reveal.md);
  anti-padrões (sequestrar rolagem, preloader): [tópico 24](../../topicos/24-anti-padroes-ux-preloader-cursor-zoom.md).
- Bibliotecas: `repos_ref/motion`, `repos_ref/gsap`, `repos_ref/theatre` (linha do tempo), `repos_ref/rive-wasm`,
  `repos_ref/dotlottie-web`; galeria com gesto: `repos_ref/photoswipe`; carrossel: `repos_ref/embla-carousel`.

## Observado em sites (rodada 7) [MEDIDO: doc 29]
- **Louis Vuitton**: 8 regras `animation-timeline` e **0** de movimento reduzido.
- **Rijksmuseum**: 42 regras de movimento reduzido — o cuidado mais alto da rodada.
- **Pentagram**: GSAP 3.12.7 + Flickity; **Prada**: 3 regras de View Transition e 3 scroll-driven.

## Como medir
- `detectar-pilha.js` → `css.reducedMotion`, `css.viewTransition`, `css.animationTimeline`, bibliotecas em `achou.movimento`.
- Ligue "reduzir movimento" no sistema e navegue: algo ainda gira, desliza ou rola sozinho?
- Desempenho: animações só em `transform` e `opacity`; DevTools → Performance → sem "layout shift" em loop.

## Treino
1. Pegue um componente da Eldora UI (0 tratamentos) e acrescente o movimento reduzido nas três camadas do tópico 15.
2. Troque uma animação JS de entrada por `animation-timeline: view()` com fallback estático.
3. Classifique cada animação de uma landing nos quatro usos (orientar, retorno, estrutura, demonstrar). Corte o resto.

## Tensões e erros comuns
- A skill `frontend-design` incentiva "momentos de alto impacto" com entrada escalonada; o tópico 15 exige que tudo
  funcione parado. Os dois juntos: impacto **com** fallback [INFERÊNCIA].
- Rolagem suave por JS muda o comportamento nativo; avaliar caso a caso (tópico 08).

## Onde aplicar (exemplo genérico: vitrine pública e área logada)
Área logada sem JS obrigatório: movimento só em CSS, com `prefers-reduced-motion`; View Transitions entre páginas do
painel quando a Baseline permitir, como melhoria progressiva.
