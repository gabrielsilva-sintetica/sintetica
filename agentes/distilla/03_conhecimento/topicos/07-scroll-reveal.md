# Scroll reveal: IntersectionObserver único, stagger, linha/palavra e animation-timeline

**Resumo em 3 linhas**
1. Um único `IntersectionObserver` global marca elementos `.reveal` com `.is-visible`; o CSS faz a transição só com `opacity`/`transform`.
2. Progressive enhancement: o conteúdo só fica oculto se o JS rodou (classe `js` no `<html>`), com `<noscript>` e reduced-motion mostrando tudo.
3. Stagger por variável `--i`; títulos por linha/palavra via máscara; `animation-timeline: view()` é alternativa 0 JS, mas ainda "limited".

## Quando usar / quando NÃO usar
- Use para entradas de seções, cards, listas, títulos. Seção nova só ganha classe, sem JS novo.
- Não use no conteúdo do LCP (h1/hero acima da dobra): anime-o por CSS no load ou não anime; reveal atrasa o LCP.
- Não use para animação dirigida pelo progresso do scroll (scrub): ver tópico de sticky/scroll-driven.

## Como funciona (princípio)
- IO observa elementos; ao cruzar o limiar chama callback; `unobserve` após revelar ("once") economiza trabalho.
- `rootMargin` negativo no fundo (`-10%`) revela só quando o elemento já entrou um pouco, evitando animar fora de vista.
- Estado oculto vem de CSS, estado visível de uma classe; a transição é do compositor (opacity/transform), sem layout.
- Motion `useInView`/`whileInView` é o mesmo mecanismo sobre IO (08 §3); site estudado A usa `once:true, margin:"-60px"`.

## Receita genérica
```html
<head>
  <!-- script INLINE (não mova para arquivo externo): põe 'js' e arma o failsafe de 4 s -->
  <script>
    (function(){var h=document.documentElement;h.classList.add('js');
    setTimeout(function(){if(!window.__revealReady)h.classList.add('no-reveal')},4000);})();
  </script>
  <noscript><style>.reveal,.line-wrapper .reveal-line{opacity:1!important;transform:none!important}</style></noscript>
</head>
<section>
  <h2 class="reveal">Título</h2>
  <ul class="stagger"><li class="reveal">A</li><li class="reveal">B</li><li class="reveal">C</li></ul>
</section>
```
```css
.js .reveal { opacity: 0; transform: translateY(24px);
  transition: opacity .9s var(--ease-reveal, cubic-bezier(.22,1,.36,1)), transform 1.15s var(--ease-fluid, cubic-bezier(.16,1,.3,1));
  transition-delay: calc(var(--i, 0) * 90ms); }                 /* stagger */
.js .reveal.is-visible { opacity: 1; transform: none; }
/* máscara de linha: o texto sobe de dentro de uma caixa com overflow */
.line-wrapper { display: block; overflow: hidden; padding-bottom: .1em; margin-bottom: -.1em; }
.js .line-wrapper > .reveal-line { display: block; transform: translateY(120%) rotate(2deg); transition: transform 1.1s var(--ease-reveal); transition-delay: calc(var(--i,0) * 90ms); }
.js .line-wrapper.is-visible > .reveal-line { transform: none; }
/* palavra por palavra */
.w { display: inline-block; overflow: hidden; vertical-align: top; padding-bottom: .1em; margin-bottom: -.1em; }
.js .w > span { display: inline-block; transform: translateY(120%) rotate(2deg); transition: transform 1.1s var(--ease-reveal) calc(var(--i,0) * 60ms); }
.js .is-visible .w > span { transform: none; }
.js .reveal.is-done { transition-delay: 0s; }                    /* após revelar: hover/foco sem o atraso do stagger */
/* failsafe: se reveal.js falhou (bundle 404/erro), o <head> põe .no-reveal após 4 s e tudo aparece */
.no-reveal .reveal, .no-reveal .line-wrapper > .reveal-line, .no-reveal .w > span { opacity: 1 !important; transform: none !important; }
@media (prefers-reduced-motion: reduce) {
  .js .reveal, .js .line-wrapper > .reveal-line, .js .w > span { opacity: 1; transform: none; transition: none; }
}
```
```js
// reveal.js — 1 observer global (vanilla/Astro/Vite). Chame após o DOM existir.
export function initReveal(root = document) {
  window.__revealReady = true;                                                    // avisa o failsafe do <head>
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const sel = '.reveal, .line-wrapper';
  // stagger automático: filhos diretos de .stagger ganham --i
  root.querySelectorAll('.stagger').forEach(p => [...p.children].forEach((c, i) => c.style.setProperty('--i', i)));
  const els = [...root.querySelectorAll(sel)].filter(e => !e.dataset.revealBound);
  const show = e => { e.classList.add('is-visible'); e.addEventListener('transitionend', () => e.classList.add('is-done'), { once: true }); };
  if (reduce || !('IntersectionObserver' in window)) return els.forEach(e => e.classList.add('is-visible', 'is-done'));   // fallback: tudo visível
  const io = new IntersectionObserver((entries, obs) => entries.forEach(en => {
    const above = en.boundingClientRect.top < 0;                                 // ficou ACIMA da tela (reload no meio, âncora, salto de scroll)
    if (!en.isIntersecting && !above) return;
    if (above && !en.isIntersecting) en.target.classList.add('is-visible', 'is-done');   // revela sem animar: já passou
    else show(en.target);
    obs.unobserve(en.target);                                                    // once
  }), { rootMargin: '0px 0px -10% 0px', threshold: 0.1 });                        // valores de referência
  els.forEach(e => { e.dataset.revealBound = '1'; io.observe(e); });
  return io;
}
// por palavra, sem quebrar leitor de tela: texto real no aria-label, spans aria-hidden
export function splitWords(el) {
  const text = el.textContent.trim(); el.setAttribute('aria-label', text); el.textContent = '';
  text.split(/\s+/).forEach((word, i) => {
    const w = document.createElement('span'); w.className = 'w'; w.setAttribute('aria-hidden', 'true'); w.style.setProperty('--i', i);
    const s = document.createElement('span'); s.textContent = word; w.append(s); el.append(w, ' ');
  });
}
initReveal();
```
### Next.js (App Router) — seções continuam Server Components
```tsx
// components/ui/RevealInit.tsx
'use client';
import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { initReveal } from '@/lib/reveal';
export function RevealInit() {
  const path = usePathname();
  useEffect(() => { const io = initReveal(); return () => io && io.disconnect(); }, [path]);  // reobserva a cada rota
  return null;
}
```
Coloque `<RevealInit/>` no layout (ou na página) e a classe `js` via script inline no `<head>` do `layout.tsx`. O `useEffect` roda após hidratação: conteúdo já veio do servidor.
### Alternativa CSS pura (progressive enhancement; "limited" em 2026-10-01)
```css
@supports (animation-timeline: view()) {
  .reveal-css { animation: reveal-in linear both; animation-timeline: view(); animation-range: entry 0% cover 40%; }
  @keyframes reveal-in { from { opacity: 0; transform: translateY(40px); } to { opacity: 1; transform: none; } }
}
@media (prefers-reduced-motion: reduce) { .reveal-css { animation: none; } }
```
Fora do `@supports` o elemento fica visível por padrão (não use `.js .reveal` junto). Firefox estável não suporta `animation-timeline` em 2026-10-01 (flag): trate como enhancement.

## Parâmetros recomendados
- Site estudado B: `rootMargin -10%`, `threshold .1`, uma vez (`useScrollAnimation`, 09).
- Site estudado A `Ze`: `useInView({once:true, margin:"-60px"})` (Sobre: `-100px`); `opacity 0→1`, `y|x ±40`, `blur 4px→0`, `1.1 s`, ease `[.22,1,.36,1]`, `delay` por instância (07 §3.14).
- Métricas: `y:18`, `amount:.6`, `delay: i*0.1`, ease `[.16,1,.3,1]` (12 §5). Stagger de CSS do doc 04: `calc(var(--i)*90ms + 140ms)`.
- Máscara de linha: estado inicial `translateY(120%) rotate(2deg)` em caixa `overflow:hidden` (site estudado A, 07 §1.4).
- Deslocamentos 16–40 px; durações 0,8–1,2 s com easing expo-out. Linhas que se desenham: `scaleX(0)` com `origin-left`.
- `animation-range: entry 0% cover 40%` para a versão CSS (04 §5, 08 §6).

## Acessibilidade e reduced-motion
- Reduced-motion: mostrar estado final sem transição (CSS acima + JS faz `show` direto). Site estudado A usa `initial:false`/`duration:0` com `useReducedMotion()` (12 §5) e regra global `animation-duration:.01ms !important` (07 §2.5).
- Split por palavra/letra lê mal em leitor de tela: coloque o texto completo em `aria-label` do pai (React Bits tem esse problema, 08 §4; corrigido em 2026-10-23: hoje 31 de 33 animações de texto do React Bits tratam aria, faltam FallingText e o SplitText depende do GSAP SplitText, doc 16 §2.3). Evite separar palavras com espaços falsos (09).
- Não esconda conteúdo crítico para sempre: sem JS/sem IO deve aparecer (classe `js`, `<noscript>`).

## Performance
- ~0,5 KB de JS próprio; 1 observer para N elementos. Motion `whileInView` custa 5–35 KB (08 §3); só vale se Motion já está no bundle.
- Anime só `opacity`/`transform`. `filter: blur()` em muitos elementos é caro: se usar, limpe `filter`/`will-change` ao terminar (site estudado A limpa na transição de página, 07 §3.5).
- Evite `will-change` permanente em dezenas de nós.

## Armadilhas
- Hook com `useEffect(..., [])` não observa nós inseridos depois e rota nova (site estudado B, 09): reexecute por rota ou use `MutationObserver`.
- Elementos MUITO altos nunca atingem `threshold:.1`: use `threshold: 0` neles (09).
- `opacity:0` sem classe `js` = página em branco sem JS (dívida alta do site estudado B, 09).
- Salto de scroll/reload no meio: elementos que ficaram ACIMA da tela devem ser revelados sem animar (ramo `above` do JS).
- Padrão "classe `js` + `opacity:0`" **sem failsafe**: se o script inline roda (põe `js`) mas o bundle/`reveal.js` falha, o conteúdo fica oculto para sempre. Meça: com `reveal.js` bloqueado, a página só fica legível por causa da classe `no-reveal` após 4 s. (Medido no kit vanilla; o kit Next só foi verificado por leitura de HTML/CSS: o CSS esconde `.reveal` apenas sob `.js`.)
- `transition-delay` com `--i` também atrasa o hover se a mesma regra de transição vale depois; separe com `.reveal:not(.is-visible)` ou zere o delay após `transitionend`.
- Conteúdo revelado dentro de `content-visibility:auto` + altura errada atrasa/pula (06).
- Reveal no hero acima da dobra com IO atrasa o LCP.

Corrigido em 2026-10-01: a receita ocultava conteúdo com `.js .reveal` sem rede de segurança; adicionados failsafe de 4 s (classe `no-reveal`, `window.__revealReady`), revelação sem animar para elementos acima da tela e `.is-done` zerando o delay de stagger no hover (medido no 04_recursos/starter_kit/vanilla: 13/13 visíveis com `reveal.js` bloqueado; 13 §7 do doc 13 errata "07, 14").

## Como validar/medir
- Em painel de navegador embutido/oculto, `IntersectionObserver`/rAF só avançam após um screenshot: rolar por script sem screenshot parece "quebrar" o reveal (afeta o teste, não a produção).
- DevTools: desligue JS (conteúdo visível) e ative "Emulate prefers-reduced-motion: reduce".
- Console: `document.querySelectorAll('.reveal:not(.is-visible)').length` após rolar a página inteira deve ser 0.
- Performance panel: sem long tasks no scroll; Layers sem camadas permanentes; Lighthouse `non-composited-animations`.
- Site estudado A: texto de `#about` só aparece ao rolar (06 §3) — confirme o mesmo no seu.

## Checklist
- [ ] Classe `js` no `<head>` (inline) com failsafe `no-reveal` de 4 s e `<noscript>` de fallback.
- [ ] 1 observer global; `unobserve` após revelar.
- [ ] Só `opacity`/`transform` animados; sem blur em massa.
- [ ] `rootMargin`/`threshold` definidos; elementos altos tratados.
- [ ] Stagger por `--i` (≤ ~8 itens ou teto de delay).
- [ ] Split de texto com `aria-label` no pai.
- [ ] Reduced-motion mostra estado final.
- [ ] Rotas/nós dinâmicos reobservados.
- [ ] Hero/LCP fora do reveal por IO.

## Estudos de caso
- **Sintetica**: um `IntersectionObserver` global (`hooks/useScrollAnimation.ts`) para `.reveal` e `.line-wrapper > .reveal-line`; `ScrollAnimationInit` client; respeita reduced-motion; fraqueza: oculta até o JS rodar e roda 1x (01, 09).
- **Web Star**: reveal via Motion `Ze` (`useInView once`, blur 4 px, 1,1 s) com estados iniciais gravados no HTML (11 ocorrências de `opacity:0;filter:blur(4px);transform:translateY(40px)`); máscara de linha nos h2 do Sobre; manifesto de `/company` com palavras separadas; linhas `scaleX(0)` (07 §1.2, §1.4, §3.14; 06 §5).

## Fontes
Docs: 01, 04 §3-4, 06 §3/§5, 07 §1.4/§2.5/§3.5/§3.14, 08 §3/§4/§6, 09, 12 §5. Repos: `05_terceiros/repos_ref/motion` (use-in-view.ts, viewport), `05_terceiros/repos_ref/io23-scroll-driven-animations-codelab`, `05_terceiros/repos_ref/react-bits` (BlurText).

<!-- indice:inicio (gerado por 04_recursos/ferramentas/gerar-mapa-de-design.mjs; não editar à mão) -->
## Conceitos do índice

O que este tópico realiza ou estuda, em conceitos do índice ([03_conhecimento/design/](../design/README.md)):

- [Animação e transição](../design/conceitos/18-animacao-e-transicao.md) — Design gráfico
<!-- indice:fim -->
