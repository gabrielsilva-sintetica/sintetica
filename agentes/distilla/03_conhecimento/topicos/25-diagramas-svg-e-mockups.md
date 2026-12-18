# Diagramas SVG, mockups em CSS e imagens de cases

**Resumo em 3 linhas**
- SVG inline com `viewBox` escala sozinho, mas o texto dentro escala junto: planeje o tamanho de fonte para a largura MOBILE (o diagrama do site estudado B chega a ~7 px em 340 px de largura, doc 09) ou troque o layout em telas pequenas.
- Acessibilidade: SVG informativo = `role="img"` + `<title>`/`<desc>` (ou `aria-labelledby`); nós interativos fora do `role="img"` ou o diagrama vira lista/links reais; decorativo = `aria-hidden`.
- Mockups de celular/navegador viram UM componente CSS parametrizado (não 3 cópias); imagens de cases com `aspect-ratio`, `width/height`, `srcset/sizes` e dimensão proporcional ao uso.

## Quando usar / quando NÃO usar
- SVG inline: diagramas de fluxo, ilustrações vetoriais pequenas, logos, ícones, anéis/traços animados. NÃO para fotos nem para mapas com milhares de nós (use canvas/imagem).
- Animação de traço (`stroke-dashoffset`): títulos/wordmarks e linhas curtas. NÃO em dezenas de paths grandes simultâneos em mobile.
- Mockups CSS: quando o screenshot do cliente precisa de moldura. NÃO se a moldura é só enfeite que pesa (use imagem já com moldura, otimizada).
- Diagrama complexo e denso: considere versão em lista/tabela para mobile.

## Como funciona (princípio)
1. `viewBox="0 0 W H"` define o sistema de coordenadas; `width:100%; height:auto` (ou `aspect-ratio`) escala o desenho todo. Texto em unidades do viewBox encolhe junto.
2. Texto legível: tamanho renderizado = `font-size(viewBox) x (larguraRenderizada / W)`. Para >= 12 px em 320 px de tela com W=590, o texto precisa de >= ~22 unidades. Alternativa: dois SVGs (`<picture>`-like via CSS `display`) ou legendas em HTML sobre o SVG.
3. Semântica: o SVG é uma imagem para a árvore de acessibilidade; filhos de `role="img"` são "apresentacionais" para muitos leitores, então elementos focáveis dentro dele não funcionam bem.
4. Traço animado: `pathLength="1"` + `stroke-dasharray:1; stroke-dashoffset:1` -> `0` por `@keyframes` (site estudado A, doc 07 §2.2).

## Receita genérica
```html
<!-- SVG informativo, responsivo, com nome e descrição -->
<figure class="diagram">
  <svg viewBox="0 0 590 720" role="img" aria-labelledby="d-title d-desc" preserveAspectRatio="xMidYMid meet">
    <title id="d-title">Fluxo de atendimento automatizado</title>
    <desc id="d-desc">Cliente envia mensagem; o agente classifica; o sistema registra o pedido; a equipe confirma.</desc>
    <g class="node" transform="translate(40 40)"><rect width="220" height="72" rx="14"/><text x="110" y="42" text-anchor="middle">Mensagem</text></g>
    <!-- ... demais nós/arestas ... -->
  </svg>
  <figcaption class="sr-only">Descrição completa do fluxo em lista: 1. ... 2. ...</figcaption>
</figure>
```
```css
.diagram svg { inline-size: 100%; block-size: auto; max-inline-size: 36rem; margin-inline: auto; }
.diagram text { font: 600 22px/1 system-ui, sans-serif; fill: var(--text); }   /* 22 unidades de viewBox */
.node rect { fill: var(--surface); stroke: var(--brand); stroke-width: 2; vector-effect: non-scaling-stroke; }
/* hover/foco sem mexer no layout; cor via variável (não rgba hardcoded) */
.node { transition: transform .25s var(--ease-out), filter .25s; transform-box: fill-box; transform-origin: center; }
@media (hover:hover) { .node:hover { transform: scale(1.04); } }
@media (prefers-reduced-motion: reduce) { .node { transition: none; } .node:hover { transform: none; } }
/* mobile: aumentar fonte e/ou trocar por versão vertical */
@media (max-width: 480px) { .diagram text { font-size: 28px; } }
```
**Nós interativos corretamente**: não ponha `tabindex` em `<g>` dentro de `role="img"` (erro do site estudado B, doc 09). Opções: (a) SVG decorativo (`aria-hidden="true"`) + lista HTML de links ao lado/abaixo; (b) SVG sem `role="img"` e cada nó `<a href>` (`<g><a>` com `focusable`, `:focus-visible{outline}`) com `aria-label`; (c) botões HTML posicionados em `%` sobre o SVG (padrão dos `.hero-node` do site estudado A: `position:absolute; translate:-50% -50%; left/top em %`, doc 07 §2.2).

**Animação de traço (wordmark/linha)**
```css
.draw path { stroke-dasharray: 1; stroke-dashoffset: 1; animation: draw .76s cubic-bezier(.62,.02,.3,1) forwards;
             animation-delay: calc(var(--i) * 72ms); }     /* cascata; site estudado A: 20 paths, 0 a 1,44 s */
@keyframes draw { to { stroke-dashoffset: 0; } }
@media (prefers-reduced-motion: reduce) { .draw path { animation: none; stroke-dashoffset: 0; } }
```
Exige `pathLength="1"` em cada `<path>`. Quando o `.js` estiver ausente, o traço deve já estar desenhado (aplicar o estado inicial só sob `.js`, ver guia 24).

**Mockup de celular/navegador reutilizável**
```html
<div class="device device--phone"><img src="/cases/app-1.webp" alt="Tela inicial do app com..." width="540" height="1140" loading="lazy" decoding="async"></div>
<div class="device device--browser"><span class="device__bar" aria-hidden="true"><i></i><i></i><i></i></span>
  <img src="/cases/site-1.webp" alt="Página inicial do site..." width="1280" height="800" loading="lazy" decoding="async"></div>
```
```css
.device { --frame: var(--device-frame, #111); border: 8px solid var(--frame); background: var(--frame); overflow: hidden; box-shadow: 0 1.5rem 3rem rgb(0 0 0 / .35); }
.device img { inline-size: 100%; block-size: 100%; object-fit: cover; object-position: top; }
.device--phone   { inline-size: min(var(--w, 260px), 100%); aspect-ratio: 9 / 19; border-radius: 2.2rem; }
.device--browser { inline-size: 100%; aspect-ratio: 16 / 10; border-radius: .9rem; display: grid; grid-template-rows: 1.6rem 1fr; }
.device__bar { display: flex; gap: .35rem; align-items: center; padding-inline: .6rem; }
.device__bar i { inline-size: .5rem; block-size: .5rem; border-radius: 50%; background: #888; }
```
**Imagens de cases**
```html
<img src="/cases/x-800.avif" srcset="/cases/x-480.avif 480w, /cases/x-800.avif 800w, /cases/x-1280.avif 1280w"
     sizes="(min-width:1024px) 33vw, (min-width:640px) 50vw, 100vw" width="1280" height="800" alt="Descrição" loading="lazy" decoding="async">
```
Hero/LCP: sem `loading="lazy"`, com `fetchpriority="high"` (doc 11 §B). Next: `next/image` com `sizes` e `fill` dentro de um contêiner com `aspect-ratio`. Astro: `<Image>`/`<Picture>` de `astro:assets`. Reserve espaço com `aspect-ratio` (o site estudado A usa `aspect-[4/5]` em skeletons e `aspect-[4/3]` no carrossel, doc 07 §5).

## Parâmetros recomendados
- Fonte renderizada em diagramas: >= 12 px em 320-375 px de tela (>= 14 px preferível).
- Traço: 0,6-0,8 s por path, delay 40-80 ms entre paths (site estudado A: .76 s, até 1,44 s de delay, doc 07 §2.2).
- Imagem por card: tamanho de exibição x DPR 2 (ex.: card de 160 px -> 320 px de largura), nunca > 150 KB acima da dobra (doc 11 §C). Site estudado B serve WebP de 60-100 KB para cards de 110-160 px (pesado, doc 09).
- Formatos: AVIF/WebP, ~50% menor que JPEG (doc 11 §13). `sizes` verdadeiro, senão o navegador baixa a maior.
- Mockup: raio de moldura 2-2,5rem (celular), borda 6-10 px, `aspect-ratio` fixo.

## Acessibilidade e reduced-motion
- `role="img"` + `<title>`/`<desc>` (ou `aria-label` completo; o diagrama do site estudado B tem `aria-label` mas não `<title>/<desc>`, doc 09). Descrição longa em texto visível ou `sr-only`.
- Decorativos (anéis, glow, grade): `aria-hidden="true"` (site estudado A: 97 ocorrências, doc 07 §1.5).
- Nós clicáveis são 04_recursos/links/botões reais com nome acessível e `:focus-visible` (site estudado A: `.hero-node:focus-visible` com outline 2px, doc 07 §5).
- Reduced-motion: estado final do traço, sem `scale` em hover, sem rotação de órbitas (`is-static`, doc 07 §3.4).
- `alt` descritivo nas imagens de cases; `alt=""` só em decoração. Contraste do texto do SVG nos dois temas.

## Performance
- SVG inline: bytes no HTML (sem request) e DOM maior; otimize com svgo, evite milhares de nós. Wordmark de 20 paths animados é barato (CSS puro, sem JS).
- `filter: drop-shadow` e `blur()` em SVG grande são caros; prefira `box-shadow` em wrappers HTML ou desligue no mobile.
- Animações de `stroke-dashoffset` rodam na main thread (não compositor): poucos paths, curta duração.
- Imagens são o maior peso em bytes: AVIF/WebP + `srcset` (doc 11 §B.1). No site estudado A, 5 JPGs de 30-105 KB do fim da página foram baixados cedo [NÃO MEDIDO se tinham `loading=lazy`], e a imagem 103 KB do logo de cliente carregou na fase crítica (doc 06 §1).

## Armadilhas
- `tabIndex=0` em `<g>` dentro de `role="img"` (doc 09); `scale()` em hover sem `transform-box: fill-box` desloca o nó.
- Texto do SVG <= 8 px em mobile; fonte web carregando depois muda o tamanho do texto no SVG (use fonte do sistema ou `font-display`).
- `rgba(...)` hardcoded em vez de variável: quebra o tema (doc 09).
- Esquecer `pathLength="1"`: `dasharray:1` não funciona.
- `viewBox` sem `width/height`/CSS: o SVG ocupa 100% da largura e ~150 px de altura em alguns contextos.
- `display:none` em SVG com `<defs>`/gradientes referenciados por outros SVGs (quebra referência).
- Mockups com `<img>` sem dimensões (CLS) e `object-fit` errado (screenshot cortado).
- `picture{display:contents}` tem histórico de bugs de acessibilidade [NÃO CONFIRMADO hoje] (doc 10 §7).
- 3 variantes de mockup (`.media-phone`, `.phone-mockup-a`, `.phone-mockup-b`, doc 09): mantenha uma só.

## Como validar/medir
- DevTools: redimensione para 320/375 px e meça o texto do SVG (Computed ou régua); Lighthouse `unsized-images` e `image-delivery-insight` (doc 11 §11).
- Leitor de tela (NVDA/VoiceOver): o diagrama é lido com título + descrição; Tab percorre só elementos realmente interativos.
- Emular `prefers-reduced-motion`; DevTools > Rendering > Layout Shift Regions para as imagens.
- Network: tamanho transferido de cada imagem vs. tamanho exibido (alvo: <= 2x).

## Checklist
- [ ] `viewBox` + CSS `inline-size:100%; block-size:auto`; texto >= 12 px renderizado em 320 px.
- [ ] `role="img"` + `<title>`/`<desc>` (ou `aria-labelledby`), descrição longa disponível em texto.
- [ ] Nós interativos como `<a>`/`<button>` reais, fora do `role="img"`.
- [ ] Cores por variável CSS; funciona nos dois temas.
- [ ] Animação de traço com `pathLength="1"`, estado final em reduced-motion e sem JS.
- [ ] Um único componente de mockup parametrizado.
- [ ] Imagens com `width/height`, `aspect-ratio`, `srcset/sizes`, AVIF/WebP; hero sem `lazy`.
- [ ] Peso por imagem proporcional ao tamanho exibido.

## Estudos de caso
- **Sintetica** (doc 09): `ZombeeFlowDiagram`, SVG `viewBox 0 0 590 720`, `role=img` + `aria-label`, nós com hover/foco `scale(1.08)`+drop-shadow; problemas: `tabIndex` em `<g>`, texto de 0,78rem vira ~7 px a 340 px, sem `<title>/<desc>`, transições ignoram reduced-motion, rgba hardcoded. Mockups triplicados; cards de mídia com WebP de 60-100 KB para 110-160 px.
- **Web Star** (docs 02, 07): wordmark SVG `role="img"` com 20 `path.hero-wordmark__stroke` animados por `stroke-dashoffset`; anéis SVG `viewBox 0 0 100 100` com `vector-effect: non-scaling-stroke`; nós orbitais como links posicionados em %; Venn SVG `viewBox 0 0 900 600` em caixa `aspect-ratio:900/600` (reserva espaço, evita CLS); imagens de insights `width=800 height=512 loading=lazy decoding=async`; 97 `aria-hidden` em decoração.

## Fontes
Docs: 02 §3, 06 §1, 07 §1.2/§1.4/§2.2/§5, 09 (ZombeeFlowDiagram, Media, CSS duplicado), 10 §7, 11 §B/§11/§13, 12 §1.
Repos: `05_terceiros/webstar_raw/index.html` (SVGs), `05_terceiros/repos_ref/cssremedy/css/remedy.css` (regras de mídia), `05_terceiros/repos_ref/smolcss/src/snippets/smol-aspect-ratio-gallery.njk`.

<!-- indice:inicio (gerado por 04_recursos/ferramentas/gerar-mapa-de-design.mjs; não editar à mão) -->
## Conceitos do índice

O que este tópico realiza ou estuda, em conceitos do índice ([03_conhecimento/design/](../design/README.md)):

- [Elementos de forma: ponto, linha, plano](../design/conceitos/01-elementos-de-forma.md) — Design gráfico
- [Dados densos: tabelas, gráficos e painéis](../design/conceitos/23-dados-densos.md) — Layout e composição de página
- [Imagem, ilustração e iconografia](../design/conceitos/48-imagem-ilustracao-e-iconografia.md) — Branding
<!-- indice:fim -->
