---
id: animacao-e-transicao
titulo: "Animação e transição"
familia: grafico
grupo: tempo
pergunta: "o que se mexe na tela, para quê, e funciona parado?"
estado: pronto
revisado: 2026-10-27
fontes:
  - "bc: 3.3 Movement (base do conceito 09, de onde este saiu em 2026-10-27) — 2026-10-24"
  - "doc 33 (SmoothUI, Kokonut, Eldora: reduced motion medido na VM; brief do SmoothUI) — 2026-10-24"
  - "doc 17 (Motion Primitives: 0 de 33 componentes com reduced motion) — 2026-10-23"
  - "doc 29 (animation-timeline, View Transitions e reduced motion medidos em 20 sites) — 2026-10-24"
  - "web.dev, Web Vitals (publicado 2020-05-04, atualizado 2024-10-31), web.dev/articles/vitals — 2026-10-27"
medidas:
  - "com reduzir movimento ligado, nada gira, desliza ou rola sozinho | configuração do sistema + navegação manual | tópico 15"
  - "animações só em transform e opacity; sem layout shift em loop | DevTools Performance | seção Como medir"
  - "cada animação classificada num dos 4 usos (orientar, retorno, estrutura, demonstrar) | inventário na página | seção Regras de decisão"
topicos: [07, 08, 09, 13, 14, 15, 24, 12, 27]
docs: [15, 16, 17, 29, 33, 30, 2, 4, 5, 8]
repos: [motion, gsap, lenis, swup, barba, theatre, view-transitions-demos, scroll-timeline, io23-scroll-driven-animations-codelab, react-bits, motion-primitives, animate-ui, magicui, rive-wasm, dotlottie-web, photoswipe, embla-carousel, dom-examples, next-view-transitions, splitting, auto-animate]
vm: [educlopez/smoothui, kokonut-labs/kokonutui, karthikmudunuri/eldoraui]
ferramentas: [detectar-pilha.js, medir-repo.py]
toolkits: []
starter_kit: [nextjs, vanilla]
conceitos: [movimento, enfase-e-ponto-focal, ritmo-e-repeticao, sistema-de-design, estados-e-retorno, imagem-ilustracao-e-iconografia, preferencias-do-usuario, resposta-a-interacao]
tensoes: [enfase-e-ponto-focal]
---

# 18 — Animação e transição

## Em uma frase
Na tela, movimento também é animação: transição de estado, entrada de elemento, troca de página, rolagem. Ela só se
justifica quando orienta, dá retorno, revela estrutura ou demonstra — e tudo precisa funcionar parado.

## Quando importa e quando não usar
- Importa ao escolher biblioteca de animação, ao revelar conteúdo na rolagem, em transição entre páginas, em
  carrossel e em qualquer efeito de vitrine (React Bits, Magic UI).
- Não use para decorar, para "dar vida" sem propósito, nem para sequestrar a rolagem (tópico 24).
- A direção do olhar sem nada se mexer é o conceito [09](09-movimento.md), de onde este saiu em 2026-10-27 (frente A).

## O que a evidência diz
- [LIDO 2026-10-24: doc 33] Os quatro usos defensáveis: **orientar** (de onde veio, para onde vai: View Transitions), **dar
  retorno** (estado de botão, carregamento), **revelar estrutura** (escalonar a entrada de uma lista) e **demonstrar**
  (o componente se mostra funcionando — princípio 4 do brief do SmoothUI: o movimento prova, nunca decora).
- [LIDO 2026-10-24: `.ui-craft/tokens.md`, doc 33] O SmoothUI achou a lacuna: componentes com durações e curvas soltas no código.
- [MEDIDO 2026-10-24: medir-repo.py, docs 17 e 33] Tratamento de movimento reduzido nas bibliotecas:

| Biblioteca | arquivos com reduced motion | leitura |
|---|---|---|
| SmoothUI | 307 (de 979) | trata em quase todo componente |
| Kokonut UI | 102 (de 250) | trata na maioria |
| Eldora UI | **0** (de 312) | não trata — copiar exige acrescentar |
| Motion Primitives | 0 de 33 componentes (doc 17) | idem |

- [MEDIDO 2026-10-24: webstatus.dev, doc 29] `animation-timeline: view()/scroll()` (scroll-driven) e `@view-transition`
  (navegação entre documentos) estão em Baseline "limited".

## Regras de decisão
- Toda animação cabe num dos 4 usos (orientar, retorno, estrutura, demonstrar — brief do SmoothUI, doc 33); a que não cabe sai.
- CSS antes de JS: transição CSS → `@keyframes` → `animation-timeline` → biblioteca JS só quando o CSS não alcança
  (tópico 27).
- Movimento reduzido é obrigatório nas 3 camadas: `@media (prefers-reduced-motion: reduce)`, `useReducedMotion`,
  `motion-safe:`/`motion-reduce:` ([tópico 15](../../topicos/15-reduced-motion.md)).
- Componente copiado de biblioteca sem reduced motion (Eldora, Motion Primitives) → acrescentar antes de usar.
- Durações e curvas vêm de tokens (`--duration-*`, `--ease-*`), nunca soltas.
- Rolagem suave por JS e seções presas (tópicos 08 e 09) → avaliar caso a caso; nunca sequestrar a rolagem nativa.
- A resposta visual a uma interação não espera a animação: INP ≤ 200 ms no p75 (web.dev, Web Vitals).
- Animação que move layout não pode somar salto: CLS ≤ 0,1 no p75 (web.dev, Web Vitals).

## Como vira interface
- Transições de estado em CSS (`transition` em `transform` e `opacity`).
- Revelar ao rolar: `animation-timeline: view()` com fallback estático ([tópico 07](../../topicos/07-scroll-reveal.md),
  [tópico 09](../../topicos/09-secoes-sticky-pinned-scroll-driven.md)).
- Troca de página: `@view-transition` como melhoria progressiva ([tópico 13](../../topicos/13-transicoes-de-pagina.md)).
- Efeitos CSS (marquee, blur, reveal): [tópico 14](../../topicos/14-animacoes-css-marquee-blur-reveal.md).

## Tokens e componentes
- Tokens de duração e curva (`--duration-fast: .15s` etc.); ver a camada de movimento da espinha de tokens em
  `04_recursos/toolkits/direcao-de-design` e o [sistema de design](46-sistema-de-design.md).
- Peças do repositório e para quê:
  - rolagem suave: [tópico 08](../../topicos/08-scroll-suave-lenis.md) (`05_terceiros/repos_ref/lenis`);
  - scroll-driven: `05_terceiros/repos_ref/scroll-timeline`, `05_terceiros/repos_ref/io23-scroll-driven-animations-codelab`;
  - transição de página: `05_terceiros/repos_ref/view-transitions-demos`, `05_terceiros/repos_ref/swup`, `05_terceiros/repos_ref/barba`;
  - bibliotecas: `05_terceiros/repos_ref/motion`, `05_terceiros/repos_ref/gsap`, `05_terceiros/repos_ref/theatre` (linha do tempo), `05_terceiros/repos_ref/rive-wasm`,
    `05_terceiros/repos_ref/dotlottie-web`; galeria com gesto: `05_terceiros/repos_ref/photoswipe`; carrossel: `05_terceiros/repos_ref/embla-carousel`;
  - vitrines de efeito (estudar, não copiar sem tratar): `05_terceiros/repos_ref/react-bits`, `05_terceiros/repos_ref/magicui`,
    `05_terceiros/repos_ref/animate-ui`, `05_terceiros/repos_ref/motion-primitives`;
  - kits de partida com revelar, rolagem suave e cena presa já com reduced motion: `04_recursos/starter_kit/vanilla`
    (`css/motion.css`, `js/reveal.js`) e `04_recursos/starter_kit/nextjs` (`components/ui/Reveal.tsx`, `StickyScene.tsx`);
  - medir reduced motion numa biblioteca: `04_recursos/ferramentas/medir-repo.py`.

## Piso técnico
- `prefers-reduced-motion` em CSS e JS; com ele ligado, nada se move sozinho (WCAG 2.3.3, 2.2.2).
- Só `transform` e `opacity` (sem layout em loop); nada piscando mais de 3 vezes por segundo (WCAG 2.3.1).
- Sem JS obrigatório: o conteúdo aparece mesmo se a animação não rodar (estado final é o padrão).
- Biblioteca JS = mais peso no caminho crítico; carregar sob demanda (tópico 17).

## Evidência de mercado
Rodada 7 [MEDIDO 2026-10-24: doc 29]:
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
  funcione parado. Os dois juntos: impacto **com** fallback [INFERÊNCIA 2026-10-24].
- Animação que chama o olho para o que não é ação compete com o [ponto focal](08-enfase-e-ponto-focal.md).
- Rolagem suave por JS muda o comportamento nativo; avaliar caso a caso (tópico 08).

## Onde aplicar
- **Painel ou área logada:** movimento só em CSS, para retorno de estado; View Transitions entre páginas quando a
  Baseline permitir, como melhoria progressiva.
- **Landing e loja:** revelar estrutura ao rolar com fallback parado; nada de preloader nem rolagem sequestrada.
- **App:** transição que orienta (de onde veio, para onde vai), curta e com movimento reduzido.

<!-- ligacoes:inicio (gerado por 04_recursos/ferramentas/gerar-mapa-de-design.mjs; não editar à mão) -->
## Ligações (gerado)

- **Tópicos:** [07](../../topicos/07-scroll-reveal.md) · [08](../../topicos/08-scroll-suave-lenis.md) · [09](../../topicos/09-secoes-sticky-pinned-scroll-driven.md) · [13](../../topicos/13-transicoes-de-pagina.md) · [14](../../topicos/14-animacoes-css-marquee-blur-reveal.md) · [15](../../topicos/15-reduced-motion.md) · [24](../../topicos/24-anti-padroes-ux-preloader-cursor-zoom.md) · [12](../../topicos/12-globo-webgl.md) · [27](../../topicos/27-libs-vs-css-puro.md)
- **Docs:** [15](../../../02_estudos/06_componentes-e-ferramentas/15_templates_landing_estudados.md) · [16](../../../02_estudos/06_componentes-e-ferramentas/16_shadcn_reactbits_layers_estudados.md) · [17](../../../02_estudos/03_sites-e-marcas/17_sites_e_repos_similares_estudados.md) · [29](../../../02_estudos/07_rodadas-5-a-8/29_rodada7_repos_links_sites_apps.md) · [33](../../../02_estudos/06_componentes-e-ferramentas/33_bibliotecas_componentes_cli_mcp.md) · [30](../../../02_estudos/05_videos-ux/30_rodada7_videos.md) · [02](../../../02_estudos/03_sites-e-marcas/02_webstar_analise.md) · [04](../../../02_estudos/02_fundamentos-e-receitas/04_receitas_e_snippets.md) · [05](../../../02_estudos/04_repositorios/05_repositorios_referencia.md) · [08](../../../02_estudos/04_repositorios/08_repositorios_estudados.md)
- **Clones (`05_terceiros/repos_ref/`, fora do Git):** [motion](https://github.com/motiondivision/motion) · [gsap](https://github.com/greensock/GSAP) · [lenis](https://github.com/darkroomengineering/lenis) · [swup](https://github.com/swup/swup) · [barba](https://github.com/barbajs/barba) · [theatre](https://github.com/theatre-js/theatre) · [view-transitions-demos](https://github.com/bramus/view-transitions-demos) · [scroll-timeline](https://github.com/flackr/scroll-timeline) · [io23-scroll-driven-animations-codelab](https://github.com/GoogleChromeLabs/io23-scroll-driven-animations-codelab) · [react-bits](https://github.com/DavidHDev/react-bits) · [motion-primitives](https://github.com/ibelick/motion-primitives) · [animate-ui](https://github.com/imskyleen/animate-ui) · [magicui](https://github.com/magicuidesign/magicui) · [rive-wasm](https://github.com/rive-app/rive-wasm) · [dotlottie-web](https://github.com/LottieFiles/dotlottie-web) · [photoswipe](https://github.com/dimsemenov/PhotoSwipe) · [embla-carousel](https://github.com/davidjerleke/embla-carousel) · [dom-examples](https://github.com/mdn/dom-examples) · [next-view-transitions](https://github.com/shuding/next-view-transitions) · [splitting](https://github.com/shshaw/Splitting) · [auto-animate](https://github.com/formkit/auto-animate)
- **Estudados na VM:** [educlopez/smoothui](https://github.com/educlopez/smoothui) · [kokonut-labs/kokonutui](https://github.com/kokonut-labs/kokonutui) · [karthikmudunuri/eldoraui](https://github.com/karthikmudunuri/eldoraui)
- **Ferramentas:** [detectar-pilha.js](../../../04_recursos/ferramentas/detectar-pilha.js) · [medir-repo.py](../../../04_recursos/ferramentas/medir-repo.py)
- **Kits de partida:** [nextjs](../../../04_recursos/starter_kit/nextjs) · [vanilla](../../../04_recursos/starter_kit/vanilla)
- **Vizinhos:** [Movimento](09-movimento.md) · [Ênfase e ponto focal](08-enfase-e-ponto-focal.md) · [Ritmo e repetição](12-ritmo-e-repeticao.md) · [Sistema de design: do brandbook aos tokens](46-sistema-de-design.md) · [Estados e retorno](29-estados-e-retorno.md) · [Imagem, ilustração e iconografia](48-imagem-ilustracao-e-iconografia.md) · [Preferências do usuário: movimento, tema, contraste, tamanho e idioma](41-preferencias-do-usuario.md) · [Resposta à interação (INP) e desempenho percebido](35-resposta-a-interacao.md)
- **Em tensão com:** [Ênfase e ponto focal](08-enfase-e-ponto-focal.md)
- **Quem aponta para cá:** [Ênfase e ponto focal](08-enfase-e-ponto-focal.md) · [Movimento](09-movimento.md) · [Ritmo e repetição](12-ritmo-e-repeticao.md) · [Estados e retorno](29-estados-e-retorno.md) · [Resposta à interação (INP) e desempenho percebido](35-resposta-a-interacao.md) · [Preferências do usuário: movimento, tema, contraste, tamanho e idioma](41-preferencias-do-usuario.md) · [Sistema de design: do brandbook aos tokens](46-sistema-de-design.md) · [Imagem, ilustração e iconografia](48-imagem-ilustracao-e-iconografia.md)
<!-- ligacoes:fim -->
