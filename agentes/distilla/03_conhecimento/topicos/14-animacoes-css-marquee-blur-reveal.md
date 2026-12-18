# Animações CSS úteis: marquee, blur-reveal, fade-in-up, draw de traço, skeleton

**Resumo em 3 linhas**
- Cinco `@keyframes` cobrem a maior parte dos efeitos de uma landing: marquee, blur-reveal, fade-in-up, draw de traço (`stroke-dashoffset`) e pulse de skeleton.
- Regra de ouro: animar só `transform` e `opacity` (compositor); `filter`/`stroke-dashoffset` com parcimônia e em elementos pequenos.
- Pausar em hover/foco e desligar em reduced-motion; `will-change` só durante a animação.

**Quando usar / quando NÃO usar**
- Usar: reveal de seções, faixa de logos/clientes, loading de cards, desenho de logotipo SVG.
- NÃO usar: marquee com conteúdo essencial (não dá para ler/clicar com calma), blur em blocos grandes (custo de raster), animações infinitas em muitos elementos ao mesmo tempo.

## Como funciona (princípio)
- **Marquee sem salto:** a lista é **duplicada** em dois grupos iguais e a trilha anima `translateX(0 → -50%)`; ao fim do ciclo a 2ª cópia está exatamente onde a 1ª começou, logo o loop é invisível (07 §1.2-F). **Cada grupo precisa ser >= à tela** (`min-inline-size:100vw`), senão o `-50%` deixa um buraco à direita.
- **Blur-reveal / fade-in-up:** `animation` com `both` (aplica estado inicial antes de rodar e mantém o final).
- **Draw de traço:** `pathLength="1"` normaliza o comprimento; `stroke-dasharray:1; stroke-dashoffset:1 → 0`.
- **Skeleton:** `opacity` alternando 1 ↔ .5 em 2 s.

## Receita genérica
```css
:root { --ease-fluid: cubic-bezier(.16,1,.3,1); }

/* 1) MARQUEE — HTML: <div class="marquee" id="m"><div class="marquee__track"><ul class="marquee__group">…itens…</ul><ul class="marquee__group" aria-hidden="true">…MESMOS itens…</ul></div></div>
      + <button type="button" data-marquee-toggle aria-controls="m" aria-pressed="false">Pausar animação</button>  (WCAG 2.2.2) */
.marquee { overflow:hidden;
  mask-image:linear-gradient(90deg,transparent,#000 8%,#000 92%,transparent); }  /* fade nas bordas */
.marquee__track { display:flex; width:max-content;
  animation:marquee var(--marquee-dur,35s) linear infinite; }
/* min-inline-size:100vw: grupo menor que a tela deixa BURACO no -50% (bug medido a 1440 px com grupo de 721 px) */
.marquee__group { display:flex; flex-shrink:0; justify-content:space-around; gap:3rem; padding-inline-end:3rem; min-inline-size:100vw; }
.marquee:hover .marquee__track, .marquee:focus-within .marquee__track,
.marquee[data-paused="true"] .marquee__track { animation-play-state:paused; }   /* data-paused alternado pelo botão
@keyframes marquee { from{transform:translateX(0)} to{transform:translateX(-50%)} }
/* velocidade por largura de tela: mobile mais rápido porque o trilho é menor (exemplo: 10 s <640px, 35 s >=640px) */
@media (max-width:639px){ .marquee{--marquee-dur:12s} }

/* 2) FADE-IN-UP */
@keyframes fade-in-up { from{opacity:0;transform:translateY(40px)} to{opacity:1;transform:none} }
.fade-in-up { animation:fade-in-up .8s ease-out both; }

/* 3) BLUR-REVEAL (use em títulos/blocos pequenos) */
@keyframes blur-reveal { from{opacity:0;filter:blur(20px);transform:translateY(20px)} to{opacity:1;filter:blur(0);transform:none} }
.blur-reveal { animation:blur-reveal 1s var(--ease-fluid) both; }
.blur-reveal-subtle { animation:blur-reveal-subtle .8s ease-out both; }
@keyframes blur-reveal-subtle { from{opacity:0;filter:blur(10px)} to{opacity:1;filter:blur(0)} }

/* 4) DRAW de traço (SVG com pathLength="1" em cada <path>) */
.draw { fill:none; stroke:currentColor; stroke-dasharray:1; stroke-dashoffset:1;
  animation:draw .76s cubic-bezier(.62,.02,.3,1) forwards; animation-delay:var(--d,0s); }
@keyframes draw { to{stroke-dashoffset:0} }

/* 5) SKELETON */
.skeleton { background:hsl(0 0% 50%/.15); border-radius:.5rem; animation:pulse 2s cubic-bezier(.4,0,.6,1) infinite; }
@keyframes pulse { 50%{opacity:.5} }

/* escalonar: <li style="--i:0">, --i:1 … */
.stagger > * { animation:fade-in-up .8s var(--ease-fluid) both; animation-delay:calc(var(--i,0) * 90ms + 140ms); }

/* reduced-motion: ver 15 */
@media (prefers-reduced-motion:reduce){
  .marquee__track{animation:none; transform:none}
  .fade-in-up,.blur-reveal,.blur-reveal-subtle,.stagger>*{animation:none; opacity:1; filter:none; transform:none}
  .draw{animation:none; stroke-dashoffset:0}
  .skeleton{animation:none}
}
```
Disparar quando entra na tela (JS de ~10 linhas, sem lib; vale p/ qualquer stack):
```js
// botão de pausa (hidden por padrão; JS o revela). Hover/foco já pausam via CSS, mas o botão é o controle WCAG 2.2.2 para toque/teclado.
document.querySelectorAll('[data-marquee-toggle]').forEach(btn => {
  const m = document.getElementById(btn.getAttribute('aria-controls')); btn.hidden = false;
  btn.addEventListener('click', () => { const p = m.dataset.paused !== 'true'; m.dataset.paused = String(p);
    btn.setAttribute('aria-pressed', String(p)); btn.textContent = p ? 'Retomar animação' : 'Pausar animação'; });
});
const io = new IntersectionObserver((es) => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } }),
  { rootMargin: '0px 0px -10% 0px', threshold: 0.1 });
document.querySelectorAll('.reveal').forEach(el => io.observe(el));
```
```css
.js .reveal { opacity:0; transform:translateY(24px); transition:opacity .9s var(--ease-fluid), transform .9s var(--ease-fluid); }
.js .reveal.is-in { opacity:1; transform:none; }   /* classe "js" no <html> evita conteúdo invisível sem JS */
.no-reveal .reveal { opacity:1 !important; transform:none !important; }   /* failsafe: o <head> põe .no-reveal após 4 s se o script do reveal não rodou (ver 07) */
```
Variante React: `useInView({once:true})` (Motion) ou o mesmo IO num hook; em Next, o `.js` vem de um script inline no `<head>` (`document.documentElement.classList.add('js')`). Duplicar a lista do marquee em JSX com `[...items, ...items]` e marcar a 2ª metade `aria-hidden`.
Limpeza pós-animação (blur): ao `animationend`, `el.style.filter='none'; el.style.willChange='auto'` (07 §3.5).

## Parâmetros recomendados (do CSS real do site estudado A, 07 §2.1/§1.2-F)
- Marquee: `10/12 s` (<640px) e `35–40 s` (≥640px), `linear infinite`, translate `-50%`, máscara lateral `w-24` (96 px).
- fade-in-up `.8s ease-out`, `translateY(40px)`; blur-reveal `1.2 s cubic-bezier(.25,.1,.25,1)`, `blur 20px → 0`, `y 20px`; blur-subtle `.8s`, `blur 10px`.
- Reveal por scroll: `1.1 s`, ease `[.22,1,.36,1]`, `blur 4px`, `y 40`, margem `-60px` (Motion `useInView`).
- Skeleton `pulse 2s cubic-bezier(.4,0,.6,1)`; wordmark draw `.76s` com delays 0→1.44 s.
- Stagger típico: `i * 90 ms + 140 ms` (04 §4).

## Acessibilidade e reduced-motion
- Marquee: texto duplicado com `aria-hidden="true"` na cópia (um site estudado não fez e o leitor lê 2×; 07 §1.2-F). Pausa no hover/foco **e um botão de pausa** (WCAG 2.2.2: movimento >5 s precisa de pausar; hover/foco não ajudam no toque).
- Reduced: `animation:none` no marquee (mostre a lista estática/wrap ou scroll horizontal), reveals com estado final visível. Regra global de 15 como rede de segurança.
- Nunca deixe o conteúdo `opacity:0` sem JS (classe `.js`).

## Performance
- 0 KB de JS (o IO é opcional, <1 KB). `transform`/`opacity` rodam no compositor; `filter:blur(20px)` em blocos grandes causa raster por frame: use em títulos curtos.
- `will-change` só se medir ganho, e remova ao fim (o site estudado A mantém `will-change:filter,opacity,transform` em `.animate-blur-reveal`, 07 §2.1: evite camada permanente).
- Animações infinitas: poucas por tela; pausar fora da viewport quando custosas.

## Armadilhas
- Marquee com `translate(-50%)` só é sem salto se as duas metades têm **largura idêntica** (mesmo `gap`, `padding-inline-end` igual ao gap) **e cada uma >= à tela** (`min-inline-size:100vw`); caso contrário aparece um buraco à direita.
- Padrão "classe `js` + `opacity:0`" precisa de failsafe de 4 s (classe `no-reveal`) caso o script falhe (07).
- `animation-fill-mode: both` + `filter:blur(0)` final mantém camada; troque por `none` ao terminar.
- `stroke-dashoffset` precisa de `pathLength` consistente; sem ele, o comprimento muda por path.
- `animation-duration:.01ms !important` global (reduced) não pausa `infinite` sem `animation-iteration-count:1`.
- Reveal por `animation-timeline: view()` é CSS puro mas **limited** no Baseline (10 §9): usar dentro de `@supports`; Firefox estável não suporta (2026-10-01, só flag) e Safari 26+ suporta (13 §4).

Corrigido em 2026-10-01: marquee com `translateX(-50%)` deixava buraco quando cada grupo era menor que a tela (medido a 1440 px: grupos de 721 px) -> `min-inline-size:100vw` em cada grupo; faltava botão de pausa (WCAG 2.2.2); reveal por classe `js` ganhou failsafe `no-reveal`. Fonte: 04_recursos/starter_kit/TESTADO.md (marquee, failsafe) e doc 13 (errata "07, 14").

## Como validar/medir
- DevTools > Rendering > Frame rendering stats e Paint flashing; Performance: ausência de long tasks. Lighthouse `non-composited-animations` lista animações que não rodam no compositor.
- Emular reduced-motion; conferir que o loop do marquee não "pisca" no ponto de emenda; testar com texto zoom 200 %.

## Checklist
- [ ] Marquee duplicado com cópia `aria-hidden`, `-50%`, grupos >= 100vw, pausa em hover/foco e botão de pausar.
- [ ] Só transform/opacity nos efeitos contínuos.
- [ ] `blur` apenas em elementos pequenos; limpar `filter`/`will-change` ao fim.
- [ ] Estado inicial dos reveals sob classe `.js`.
- [ ] Reduced-motion cobre todas as classes.
- [ ] Draw de traço com `pathLength="1"`.
- [ ] Skeleton com dimensões reais (sem CLS).

## Estudos de caso
- **Web Star** (07 §2.1, §2.3): 14 `@keyframes`; usados na home: `hero-wordmark-draw`, `marquee` (3 faixas, 9+10+9 nomes duplicados, R2 em `reverse`), `pulse` (3 skeletons `aspect-[4/5]`). `fade-in-up`/`blur-reveal*` existem no CSS mas com 0 uso na home estática (restos ou usados em chunks lazy, inferência). Reveals reais são do Motion (`Ze`: blur 4px, y 40, 1.1 s) (07 §3.14).
- **Sintetica** (01, 09): marquee/ticker em CSS (15 s, só 2 itens, `aria-hidden`) que **não pausa em reduced-motion**; `.reveal` com um único IntersectionObserver global (`rootMargin -10%`, `threshold .1`).

## Fontes
02 §3; 04 §3–§4; 07 §1.2-F, §2.1, §2.3, §3.14; 08 §3, §6; 09; 10 §9.

<!-- indice:inicio (gerado por 04_recursos/ferramentas/gerar-mapa-de-design.mjs; não editar à mão) -->
## Conceitos do índice

O que este tópico realiza ou estuda, em conceitos do índice ([03_conhecimento/design/](../design/README.md)):

- [Elementos de forma: ponto, linha, plano](../design/conceitos/01-elementos-de-forma.md) — Design gráfico
- [Textura e padrão](../design/conceitos/04-textura-e-padrao.md) — Design gráfico
- [Animação e transição](../design/conceitos/18-animacao-e-transicao.md) — Design gráfico
<!-- indice:fim -->
