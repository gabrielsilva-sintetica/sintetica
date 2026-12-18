# Starter Kit Vanilla (HTML + CSS + JS puros, sem build)

> Sobe para: [04_recursos/starter_kit/](../README.md).

Kit genérico e sem marca para qualquer landing page. Testado no Chromium do painel (ver `../TESTADO.md`, que também lista o que NÃO foi testado).

## Como usar
1. Sirva a pasta com qualquer servidor estático (módulos ES não rodam em `file://`):
   `npx serve .` ou `python -m http.server` ou o servidor do seu host.
2. Abra `index.html`, apague as seções que não usar, troque os textos.
3. Rebrandeie (abaixo), troque `<title>`, `description`, favicon (`<link rel="icon">`).

## Rebrandear (3 variáveis, início de `css/base.css`)
```css
--brand: #2f5fd0;   /* cor de marca: botões, anéis, glow */
--dark:  #0b0b10;   /* fundo do tema escuro / tinta do claro */
--light: #f6f6f9;   /* fundo do tema claro / tinta do escuro */
```
Muted, bordas, superfícies e a cor de texto da marca são derivados com `color-mix()`. Confira o contraste do botão primário (`--on-brand`, branco por padrão).
Para um tema único: apague o bloco `@media (prefers-color-scheme: light)` e `[data-theme]` em `base.css`, o botão `data-theme-toggle` e `js/theme.js`.

## Estrutura
```
index.html            página demonstrativa (hero, marquee, cards, cena sticky, FAQ, formulário, footer)
css/base.css          @layer, tokens fluidos (clamp), reset, .container, .grid-auto, .switcher, utilitários
css/motion.css        reveal/stagger/blur, marquee, cena sticky (CSS nativo + fallback), reduced-motion global
css/sections.css      componentes das seções de exemplo (apague o que não usar)
js/reveal.js          1 IntersectionObserver; classe js no <html>; failsafe
js/nav.js             header com fundo ao rolar; menu mobile acessível; aria-current
js/dotfield.js        canvas de pontos reativo (decorativo)
js/theme.js           alternador de tema (o anti-flash é o snippet inline do <head>)
js/sticky-scene.js    fallback JS da cena sticky (só roda se faltar animation-timeline)
js/smooth-scroll.js   Lenis OPCIONAL (só se você apontar a URL)
js/marquee.js         botão de pausa do marquee (WCAG 2.2.2)
js/form.js            validação nativa + mensagem role="status" (troque pelo fetch real)
```
Ordem de camadas (declarada em `base.css`): `reset, tokens, layout, components, motion, utilities`.

## Contratos importantes (não quebre)
- **Estado padrão = conteúdo visível.** O CSS só esconde `.reveal` sob `.js`. O snippet inline do `<head>` põe `js` e tem um failsafe de 4 s (`no-reveal`) caso `reveal.js` não carregue. Não mova esse snippet para arquivo externo.
- **Não anime o h1/LCP com `.reveal`.** O hero usa só animação CSS de anéis; o texto existe sem JS.
- **Hover em `.reveal` sem `transform`** (conflita com a transição de entrada); use cor/sombra/borda.
- **Sticky:** nenhum ancestral de `.scene__stage` pode ter `overflow: hidden/auto`. Use `overflow-x: clip` (como no `.hero`) quando precisar cortar.
- **Marquee:** cada `.marquee__group` precisa ser >= largura da tela (o CSS já força `min-inline-size:100vw`) e os dois grupos devem ser idênticos.

## Reveal
Marque `class="reveal"` (ou `reveal reveal--blur`). Filhos diretos de `.stagger` ganham `--i` automático; fora disso use `style="--i:2"`. Teto de 8 passos (90 ms cada).

## Cena sticky
```html
<section class="scene">            <!-- pai alto: 250vh = pista de scroll -->
  <div class="scene__stage">…</div> <!-- filho sticky 100svh -->
</section>
```
- **Nativo (Chromium 115+)**: `view-timeline: --scene block; view-timeline-inset: 0` no pai e `animation-timeline: --scene; animation-range: contain A% contain B%` nos filhos. `contain 0%..100%` = exatamente o trecho em que a cena está presa. `view-timeline-inset: 0` é obrigatório: sem ele o `scroll-padding-top` do `html` (altura do header) encurta a faixa em 80 px.
- **Fallback**: `js/sticky-scene.js` escreve `--p` (0..1, mesmo mapeamento) e põe `html.scene-fallback`. Teste forçado: `?scene=js`.
- Para animar outra coisa na cena, copie o par `@keyframes` + faixa nativa e o par `--x: clamp(...)` do fallback com os mesmos números.
- Reduced-motion: pista `auto`, `position: static`, estado final.

## Dotfield (hero)
`<canvas class="dot-field" data-dotfield aria-hidden="true">` dentro de pai posicionado. Parâmetros em `initDotField(canvas, { spacing, cursorRadius, strength, dotRadius, maxDpr })`. Para menos CPU aumente `spacing` (24-28). Para desligar: remova o `<canvas>` e `js/dotfield.js`.

## Lenis (scroll suave) — opcional
Por padrão **não é carregado** (0 requests). Para ativar, coloque `data-lenis-src` no `<html>`:
- **Local (recomendado):** `npm pack lenis`, extraia e copie `package/dist/lenis.mjs` para `js/vendor/lenis.mjs` e `package/dist/lenis.css` para `css/lenis.css` (+ `<link>`). O `05_terceiros/repos_ref/lenis` do estudo é código-fonte sem `dist/` (precisa de build `tsdown`); use o pacote npm.
  `<html lang="pt-BR" data-lenis-src="js/vendor/lenis.mjs">`
- **CDN:** `data-lenis-src="https://cdn.jsdelivr.net/npm/lenis@1.3.23/dist/lenis.mjs"` (+ CSS em `.../dist/lenis.css`). Testado: carrega e `html.lenis` aparece.
Só inicia se `!prefers-reduced-motion`; reavalia ao mudar a preferência; para (`stop`) com o menu aberto; se o arquivo faltar, avisa no console e o scroll nativo continua.

## Menu mobile (checklist do que já faz)
`aria-expanded`/`aria-controls`, ESC fecha e devolve o foco, Tab circula dentro do header, `inert` em `main`/`footer` com o menu aberto, scroll do body travado, fecha ao clicar num link e ao passar de 900 px, alvos >= 44 px, `scroll-padding-top` + `scroll-margin-top` para âncoras. Sem JS a lista de links fica visível empilhada.

## Produção
Concatene/minifique se quiser menos requests (hoje 12 no total, ~52 KB brutos, ~21 KB gzip). Habilite gzip/brotli e cache imutável com hash. Troque `Marca`, textos, favicon, adicione OG/JSON-LD (guia 20).
