# Anti-padrões de UX: preloader fixo, cursor custom, zoom travado, tela preta sem JS, hijack de scroll, autoplay

**Resumo em 3 linhas**
- Seis padrões "de efeito" que parecem premium e prejudicam LCP, acessibilidade ou conversão: preloader de tempo fixo, cursor custom mal feito, zoom travado, conteúdo invisível sem JS, scroll sequestrado e autoplay sem pausa.
- Cada um tem uma alternativa barata e melhor (abaixo); o código do cursor correto usa `transform` + `rAF` + `ref`, só com `hover:hover`.
- Os exemplos reais (site estudado B) vêm do relatório do doc 09 (não reverificado linha a linha); o contraste (site estudado A) foi medido/lido nos docs 02, 06, 07.

## Quando usar / quando NÃO usar
- Este guia é uma lista de "não faça". Use a seção de alternativas sempre que um briefing pedir "animação de entrada", "cursor diferente" ou "scroll suave".
- Cursor custom: só em site de portfólio/marca com público desktop; NUNCA em formulário, e-commerce, painel. Preloader: só se existir carregamento real (ex.: WebGL pesado) e com saída por evento, não por tempo.

## Como funciona (princípio)
Efeito decorativo não pode (a) atrasar o conteúdo, (b) remover controle do usuário, (c) depender de JS para o conteúdo existir, (d) ignorar preferências do sistema. Teste: se desligar o efeito, o site continua 100% usável e legível? Se não, é anti-padrão.

## Receita genérica (alternativas)
**1. Preloader de tempo fixo -> nenhum, ou saída por evento**
Site estudado B: overlay `#studio-preloader` com barra de 2 s + 0,8 s em TODA rota, visível por padrão (sem JS fica preso), `role=progressbar` sem `aria-valuenow` (doc 09). Efeito esperado [INFERÊNCIA]: o conteúdo só aparece após ~2,8 s, atrasando o LCP. Site estudado A: sem preloader; fade de página de 0,6 s (doc 03).
```css
/* alternativa: conteúdo já visível; só um fade curto do corpo, e só se JS rodou */
.js body { animation: page-in .4s cubic-bezier(.16,1,.3,1) both; }
@keyframes page-in { from { opacity: 0; } to { opacity: 1; } }
@media (prefers-reduced-motion: reduce) { .js body { animation: none; } }
```
Se realmente precisar de loader (ex.: canvas pesado): esconda por `window.load`/evento "pronto", com teto de 1 s e `aria-hidden`; nunca por `setTimeout` fixo; nunca em rota que não precisa.

**2. Cursor custom -> `transform` + rAF + ref, só com ponteiro fino**
Erro do site estudado B (doc 09): `setState` a cada `mousemove` (re-render por evento), posiciona por `left/top` (layout) e não esconde o cursor nativo (aparecem dois). Receita:
```html
<div class="cursor" aria-hidden="true"></div>
```
```css
.cursor { position: fixed; top: 0; left: 0; width: 14px; height: 14px; margin: -7px 0 0 -7px; border-radius: 50%;
          background: var(--brand); pointer-events: none; z-index: 9999; opacity: 0;
          transition: opacity .2s, width .2s, height .2s, margin .2s; will-change: transform; }
.cursor.is-on { opacity: 1; }
.cursor.is-link { width: 36px; height: 36px; margin: -18px 0 0 -18px; }
/* só em dispositivos com hover real e sem pedido de redução: aí (e só aí) esconde o nativo */
@media (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference) {
  html.has-cursor, html.has-cursor a, html.has-cursor button { cursor: none; }   /* nunca em input/textarea */
}
@media not all and (hover: hover) and (pointer: fine), (prefers-reduced-motion: reduce) { .cursor { display: none; } }
```
```js
// cursor.js — ~0,5 KB. Sem framework, sem setState, sem layout.
const mq = matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
if (mq.matches) {
  const el = document.querySelector('.cursor'); let x = 0, y = 0, tx = 0, ty = 0, raf = 0, on = false;
  const loop = () => { x += (tx - x) * 0.2; y += (ty - y) * 0.2;
    el.style.transform = `translate3d(${x}px,${y}px,0)`;
    raf = (Math.abs(tx - x) + Math.abs(ty - y) > 0.1) ? requestAnimationFrame(loop) : 0; };   // para quando assenta
  addEventListener('pointermove', e => { tx = e.clientX; ty = e.clientY;
    if (!on) { on = true; x = tx; y = ty; el.classList.add('is-on'); document.documentElement.classList.add('has-cursor'); }
    if (!raf) raf = requestAnimationFrame(loop); }, { passive: true });
  document.addEventListener('pointerover', e => el.classList.toggle('is-link', !!e.target.closest('a,button,[role=button]')));
  document.addEventListener('pointerleave', () => el.classList.remove('is-on'));
}
```
React/Next: componente client com `useRef` + `useEffect` (mesmo código, `cancelAnimationFrame` e `removeEventListener` no cleanup); nunca `useState` para posição.

**3. Zoom travado -> viewport livre**
Site estudado B: `maximumScale:1, userScalable:false` + componente `PreventZoom` (bloqueia pinch, double-tap, Ctrl+roda, Ctrl +/-/0) e `touch-action: pan-y` global (doc 01, 09). Viola WCAG 1.4.4/1.4.10. Correto: `<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">` (como o site estudado A, doc 02 §5) e `font-size:16px` nos inputs <= 767px para evitar o zoom automático do iOS.

**4. Tela preta/invisível sem JS -> progressive enhancement**
Problema: `.reveal{opacity:0}` e Preloader dependem de JS (doc 01, 09); o site estudado A também saiu com `opacity:0` no wrapper de página (doc 07 §1.4). Receita: esconda só se JS marcou o `<html>`.
```html
<script>document.documentElement.classList.add('js')</script>  <!-- 1ª linha do <head> -->
```
```css
.js .reveal { opacity: 0; transform: translateY(24px); transition: opacity .8s var(--ease-out), transform .8s var(--ease-out); }
.js .reveal.is-in { opacity: 1; transform: none; }
@media (prefers-reduced-motion: reduce) { .js .reveal { opacity: 1; transform: none; transition: none; } }
```
Mais robusto ainda: `<noscript><style>.reveal{opacity:1!important;transform:none!important}</style></noscript>` e um `setTimeout` de segurança (3 s) que adiciona `.is-in` a tudo caso o observer falhe.

**5. Scroll hijack -> scroll nativo + melhoria opcional**
Não troque a roda do mouse por `transform` do conteúdo nem force `scroll-snap-type: y mandatory` em página de conteúdo (smolcss avisa; doc 10 §8). Se quiser suavidade: Lenis roda sobre scroll nativo (mantém sticky, âncoras, busca; core ~3-4 KB gz, doc 08 §1) com `syncTouch:false`, desligado em reduced-motion, `data-lenis-prevent` em modais; ou nada. Âncoras: `scroll-margin-top` + `scroll-behavior:smooth` só dentro de `prefers-reduced-motion: no-preference`.

**6. Autoplay sem pausa -> controle ou sem autoplay**
Carrossel do site estudado A avança a cada 3000 ms, pausa só em `mouseenter`, sem checar reduced-motion nem foco (doc 07 §3.14 [INFERÊNCIA]). WCAG 2.2.2 exige pausar/parar/ocultar o que se move > 5 s. Receita: botão "pausar", pausa em `focusin`/hover, sem autoplay se `prefers-reduced-motion`; ou scroll-snap CSS sem autoplay (doc 11 §6). Vídeo de fundo: `muted playsinline`, `poster`, botão pausa, não carregar no mobile. Marquee infinito: pausar em `:hover`/`:focus-within`, e cópias duplicadas com `aria-hidden` (doc 07 §1.2-F).

## Parâmetros recomendados
- Fade de página: 0,3-0,6 s (site estudado A 0,6 s enter/0,4 s exit, doc 07 §3.5), nunca bloquear leitura.
- Cursor: lerp 0,15-0,2; ponto 12-16 px; hover em link 32-40 px; desligado em `pointer: coarse` e reduced-motion.
- Autoplay: intervalo >= 5 s, pausa por hover+foco+botão.
- Âncora: offset = altura do header (site estudado B usa 80 px com foco programático, doc 09).

## Acessibilidade e reduced-motion
- Cada padrão acima viola algo concreto: preloader (tempo/leitura), cursor (esconder o cursor nativo atrapalha baixa visão), zoom (1.4.4, 1.4.10), sem JS (conteúdo inacessível), scroll hijack (teclado/leitor), autoplay (2.2.2).
- Reduced-motion: preloader ausente; cursor desligado; reveals sem movimento; scroll suave desligado; autoplay parado. O site estudado B tratou só `.reveal`, cursor e preloader (doc 03); ticker e landing ficaram de fora.
- Nunca depender do cursor para revelar informação (hover-only).

## Performance
- Preloader fixo adia o conteúdo em ~2,8 s por rota (doc 09/03; efeito no LCP é [INFERÊNCIA], não medido). Cursor com `setState` por `mousemove` = um render de React por evento; com rAF+transform = trabalho só de compositor.
- Overlay de ruído (site estudado A: `body:after` fixo, `contain:strict`, opacity .03) custa composição constante; só use se testar em celular fraco (doc 07 §2.1).
- Custo do cursor correto: ~0,5 KB JS, 0 KB de lib.

## Armadilhas
- `cursor:none` global sem `@media (hover:hover)` deixa usuário de teclado/toque sem ponteiro.
- `will-change: transform` permanente em muitos elementos consome memória.
- Esconder conteúdo com `visibility:hidden` até JS (invisível também para SEO em alguns renderers).
- `overflow:hidden` no body para "travar" scroll durante o preloader e esquecer de remover.
- Pinch-zoom bloqueado também por `touch-action: pan-y` em html/body (doc 09).
- Botão de pular intro que não é o primeiro foco.

Corrigido em 2026-10-01: `hover:hover and pointer:fine` descreve só o dispositivo **primário**; em híbridos (notebook com tela) use também `any-hover`/`any-pointer` e reavalie com listener `change` (13 §6). Para o cursor custom: não esconda função só por `pointer:coarse`.

## Como validar/medir
- Desligue JS no DevTools (Command menu > Disable JavaScript): conteúdo precisa estar legível.
- Emule `prefers-reduced-motion: reduce` e `pointer: coarse`: nada se move; sem cursor custom.
- Lighthouse: LCP antes/depois de remover o preloader; DevTools Performance: eventos `pointermove` não devem disparar Recalculate Style/Layout.
- Teste de zoom: `Ctrl +` até 400% e pinch no celular; viewport sem `user-scalable=no`.
- Navegação só por teclado; checar WCAG 2.2.2 no carrossel.

## Checklist
- [ ] Nenhum preloader por tempo fixo; se houver, por evento e <= 1 s.
- [ ] Cursor custom (se existir) via `transform`+rAF, `hover:hover`, nunca em formulários, nativo preservado.
- [ ] Viewport sem `maximum-scale`/`user-scalable=no`; nenhum script bloqueia pinch/Ctrl+roda.
- [ ] `.js` no `<html>` antes de esconder qualquer coisa; `<noscript>` e timeout de segurança.
- [ ] Scroll nativo preservado; `scroll-snap` mandatory só em carrossel horizontal.
- [ ] Qualquer movimento > 5 s com botão de pausa e respeito a reduced-motion.
- [ ] Contraste do cursor e do foco (cursor não substitui `:focus-visible`).

## Estudos de caso
- **Sintetica** (doc 09; números de linha são pistas, não verificadas): Preloader 2 s + 0,8 s em toda rota; `CustomCursor` com `setState`/`left,top` e dois cursores; `PreventZoom`; `.reveal`/Preloader invisíveis sem JS; ticker de 15 s sem pausa em reduced-motion; landing com `snGradientShift` infinita.
- **Web Star** (docs 02, 06, 07): sem preloader; viewport livre; pausa do canvas por IntersectionObserver/visibilitychange; Lenis desligado em reduced-motion; porém wrapper de página nasce com `opacity:0` (depende de JS) e carrossel sem pausa por foco.

## Fontes
Docs: 01, 02 §5, 03, 06 §3, 07 §1.4/§2.1/§3.2/§3.5/§3.14, 08 §1, 09 (UI, dívidas), 10 §8, 11 §6.
Repos: `05_terceiros/repos_ref/lenis`, `05_terceiros/repos_ref/smolcss` (aviso de scroll hijack), `05_terceiros/repos_ref/embla-carousel`.

<!-- indice:inicio (gerado por 04_recursos/ferramentas/gerar-mapa-de-design.mjs; não editar à mão) -->
## Conceitos do índice

O que este tópico realiza ou estuda, em conceitos do índice ([03_conhecimento/design/](../design/README.md)):

- [Animação e transição](../design/conceitos/18-animacao-e-transicao.md) — Design gráfico
- [Estados e retorno (vazio, carregando, sucesso, parcial)](../design/conceitos/29-estados-e-retorno.md) — UX design
- [Toque e modos de entrada (dedo, mouse, teclado, voz)](../design/conceitos/33-toque-e-modos-de-entrada.md) — UX design
<!-- indice:fim -->
