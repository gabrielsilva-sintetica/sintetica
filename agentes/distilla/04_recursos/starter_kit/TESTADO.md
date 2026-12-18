# TESTADO.md — Starter Kit Vanilla

Ambiente: painel de navegador do Claude Desktop (Chromium 152, Windows, DPR 1, barra de rolagem clássica de 15 px), servidor Node estático local com gzip (porta 5179, parado ao final). Página testada: `04_recursos/starter_kit/vanilla/index.html`.

Nota sobre `scrollWidth`: com barra de rolagem vertical de 15 px, `innerWidth` (ex. 1440) difere de `clientWidth` (1425). O critério correto de "sem overflow horizontal" é `documentElement.scrollWidth == documentElement.clientWidth`.

## Resultados

| Item | Resultado medido/observado | Viewport | Observação |
|---|---|---|---|
| Overflow horizontal | `scrollWidth == clientWidth` (320=320, 375=375, 753=753 [768 c/ barra], 1009=1009 [1024], 1425=1425 [1440]); 0 elementos além da borda (exceto marquee/anéis, recortados) | 320/375/768/1024/1440 | Medido antes e depois de rolar a página inteira; repetido a 320 após corrigir o marquee |
| Console | Sem erros em carga limpa (12 requests, todos 200). Únicos erros vistos foram provocados de propósito (reveal.js bloqueado; Lenis com URL inexistente) | 320 e 1440 | Primeira versão pedia `/favicon.ico` (404): corrigido com `<link rel="icon" href="data:,">` |
| Menu mobile, teclado | Tab chega ao botão "Menu"; Enter abre (`aria-expanded=true`, foco no 1º link, `main`/`footer` `inert`, `html.nav-open`); Esc fecha, foco volta ao botão, `inert` removido; Tab circula (último -> logo) | 320 | Também testado clique do mouse. Alvo: botão 44 px, links 52 px |
| Menu em 768 / >= 900 | 768: hambúrguer visível e lista oculta; 1024: lista visível e hambúrguer oculto | 768, 1024 | Breakpoint 900 px |
| Reveal funciona | Após rolar a página, `.reveal:not(.is-visible)` = 0 (de 13) | 320, 375, 768, 1024 | Elementos que ficaram ACIMA da tela (salto de scroll) são revelados sem animar (ramo `above`) |
| JS desligado (simulado) | Removendo `class="js"`: 0 de 13 elementos com opacidade != 1; lista de navegação visível (`display:flex`), botão hambúrguer oculto, canvas oculto | 320 | Simulação por remoção da classe, não JS realmente desabilitado |
| Failsafe de reveal | Com `js/reveal.js` bloqueado (404): `html.js.no-reveal` após 4 s e conteúdo visível (opacidade 1 após um frame) | 320 | Sem failsafe a página ficaria em branco: o padrão "classe js + opacity:0" tem esse risco |
| Canvas pausa fora da tela | Contando chamadas rAF do `frame`: visível com movimento = 119 (3 s); parado 6 s depois de cessar o movimento = 0 (para sozinho); hero fora da tela + movimento = 0; `visibilitychange` com `document.hidden=true` (simulado) = 0; volta ao visível = 24 | 1440 | `hidden` simulado via `defineProperty`, aba realmente oculta não testada |
| DPR/bitmap do canvas | `canvas.width == round(clientWidth * min(DPR,2))` (1425x900, DPR 1) | 1440 | DPR 2 real não testado |
| Tema | Alternar grava `localStorage.theme`; recarregar mantém `data-theme=dark`; `aria-pressed`/`aria-label`/`theme-color` atualizam; dotfield recolore | 1440 | Ausência de flash na 1ª pintura NÃO medida (só garantido pela ordem do script inline no `<head>`) |
| Cena sticky nativa, timeline NOMEADA no pai | FUNCIONA. Com `view-timeline-inset:0` e `contain 10%..50%`: dashoffset 1,00 (k=.1), 0,50 (k=.3), 0,00 (k=.5); rótulo 0 / 0 / 0,80; nota 0 / 0 / 0 (valores idênticos à fórmula do fallback). Filho preso com `getBoundingClientRect().top = 0` durante o pin e -135 após sair | 1440 (pista 1350 px) | Sem `view-timeline-inset:0` a faixa termina `--header-h` (80 px) antes: `scroll-padding-top` do `html` entra no cálculo da timeline (`endOffset` 4263,66 em vez de 4343,66) |
| `animation-timeline: view()` num filho sticky | CONTRARIA a suspeita dos guias: PROGRIDE durante o pin (opacidade 0,199 / 0,442 / 0,684 em k=.1/.5/.9 com o filho parado em `top=591`). O Chromium usa a posição de layout (sem o deslocamento do sticky) | 1440 | Mas a faixa acompanha o percurso do filho por toda a pista, não só o trecho preso: difícil alinhar a coreografia. Recomendação: timeline nomeada no pai (`contain`) |
| Fallback JS da cena (`?scene=js`) | `--p` = 0,3003 / 0,5003 / 0,1003 / 0,9003 para k=.3/.5/.1/.9; rótulo 0,80 em k=.5 (igual ao nativo); traço desenhado parcialmente em k=.2 (`stroke-dashoffset` computa `calc(0.74925px)`) | 1440 | Escrito via scroll passivo + rAF + IO; só ativo perto da cena |
| Cena em celular | Pista 1750 px (250vh de 700), filho preso, círculos/rótulo/nota renderizados | 320 | |
| Marquee | Bug achado: a 1440 cada grupo tinha 721 px (< tela) e o `translateX(-50%)` deixaria buraco à direita. Corrigido (`min-inline-size:100vw`): grupos de 1440 px; no frame a 95% do ciclo não há buraco. Botão pausar/retomar alterna `animation-play-state` e `aria-pressed` | 1440, 320 (grupos 561 px) | |
| Aria-current (scrollspy) | "Como funciona" marcado ao entrar na cena (visto no screenshot) | 1440 | |
| Lenis opcional | Sem `data-lenis-src`: 0 requests. URL inexistente: `console.warn` e página segue (sem quebrar). CDN `jsdelivr lenis@1.3.23/dist/lenis.mjs`: carrega, `html.lenis`, `limit=5054` (= scrollHeight - 900) | 1440 | Âncoras via Lenis, `nav:toggle` -> `stop()/start()` e Lenis + cena sticky NÃO testados |
| Reduced-motion (ramos JS, simulado) | Com `matchMedia` falsificado para `reduce`: reveal torna 13/13 visíveis na hora; dotfield desenha 1 frame e 0 chamadas rAF mesmo com pointermove | 1440 | Simulação; o bloco CSS `@media (prefers-reduced-motion)` NÃO foi exercitado |
| Peso e requests (carga limpa) | 12 requests (HTML + 3 CSS + 8 JS), 52.414 B brutos, ~21.000 B gzip (soma de `transferSize` ≈ 21 KB). HTML 10,3 KB, CSS 24,1 KB, JS 17,4 KB brutos | 1440 | Servidor local com gzip nível padrão; `DOMContentLoaded`/`load` ~49 ms em localhost (não representa rede real). Dentro do orçamento do guia 26 (<= 600 KB) |
| Screenshots (scale .5) | Capturados em 320, 375, 768, 1024, 1440 (tema claro; 1440 também escuro; cena a 320 escuro) | todos | Não gravados em arquivo (ficam no resultado das ferramentas) |

## O que NÃO foi testado
- Safari e Firefox (inclusive o fallback real da cena em navegador sem `animation-timeline`: só foi forçado com `?scene=js` no Chromium; `color-mix()`, `:has()`, `inert`, `overflow: clip` e `content-visibility` não verificados fora do Chromium).
- `prefers-reduced-motion: reduce` real (o emulador do painel não expõe); só os ramos JS foram simulados. O CSS reduzido (pista `auto`, marquee parado, estados finais) ficou sem teste visual.
- JavaScript realmente desabilitado (só simulado removendo a classe `js`).
- FCP, LCP, CLS, INP e Lighthouse (sem medição de campo/laboratório). O número de 49 ms é de localhost.
- Leitor de tela (NVDA/VoiceOver), contraste medido por ferramenta, foco visível em todos os controles, zoom 200%.
- DPR 2/3 real, touch real, pointer coarse; `hover:hover` ficou verdadeiro no painel, então o ramo "sem mouse" do dotfield não rodou.
- Aba realmente em segundo plano (`visibilitychange` foi simulado).
- Envio real do formulário (o `form.js` só simula).
- Lenis com âncoras, menu aberto e cena sticky ao mesmo tempo.

## Limitações do ambiente de teste (importam para quem repetir)
- O painel estava "oculto": `requestAnimationFrame` roda a ~1 Hz e IntersectionObserver/animações só entregam após um frame renderizado (um `screenshot` força). Rolagem por script sem screenshot parece "quebrar" o reveal; não é bug do kit.
- O navegador do painel é compartilhado: outra aba/sessão pode assumir a aba ativa; use sempre `tabId`.
