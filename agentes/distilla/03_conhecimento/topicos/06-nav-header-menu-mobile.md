# Header fixo, menu mobile acessível, âncoras com offset e aria-current

**Resumo em 3 linhas**
1. Header `position: fixed` transparente no topo, com fundo de vidro (blur) que só aparece ao rolar (`scrollY > 50`) ou com o menu aberto.
2. Menu mobile = botão real com `aria-expanded`/`aria-controls`, fecha com ESC, ao navegar e devolve o foco; alvos ≥ 44 px.
3. Âncoras precisam de offset do header (`scroll-margin-top`) e o item atual recebe `aria-current` (página ou seção).

## Quando usar / quando NÃO usar
- Use header fixo em landing longa/site com navegação frequente. Em página curta de captação, um header simples (ou só logo + CTA) basta.
- Não deixe `.nav-links{display:none}` no mobile sem substituto: o site estudado B ficou sem navegação mobile (09, dívida alta nº 2).
- Não use `role="menu"` para navegação de site; use `<nav>` + lista de links (menu ARIA é para menus de aplicativo).

## Como funciona (princípio)
- O fundo fica num pseudo-elemento `::before` com `opacity: 0 → 1` (anima só opacity: barato) e `backdrop-filter: blur(12px)`; JS só alterna a classe `is-scrolled` num listener passivo (site estudado A, 07 §2.2/§3.14).
- Botão de menu: `aria-expanded` reflete o estado; o painel recebe `id` ligado por `aria-controls`; ESC fecha e devolve foco ao botão.
- Âncora: o navegador rola até o alvo, que fica escondido sob o header fixo; `scroll-margin-top` no alvo compensa.

## Receita genérica
```html
<a class="skip-link" href="#main">Pular para o conteúdo</a>
<!-- no <head>: <link rel="icon" href="data:,"> (sem ele o navegador pede /favicon.ico e gera 404 no console; troque pelo ícone real) -->
<header class="site-header">
  <nav aria-label="Principal" class="site-nav">
    <a class="logo" href="/">Marca</a>
    <ul class="nav-links">
      <li><a href="#servicos">Serviços</a></li>
      <li><a href="#cases">Cases</a></li>
      <li><a href="#contato">Contato</a></li>
    </ul>
    <button class="nav-toggle" aria-expanded="false" aria-controls="mobile-nav"><span class="nav-toggle__label">Menu</span><b></b><b></b></button>
    <div id="mobile-nav" class="mobile-nav" hidden>
      <a href="#servicos">Serviços</a><a href="#cases">Cases</a><a href="#contato">Contato</a>
    </div>
  </nav>
</header>
<main id="main" tabindex="-1">…</main>
```
```css
[hidden] { display: none !important; }                                  /* reset: display:grid/flex do autor vence o [hidden] do UA */
:root { --header-h: 4.25rem; }
@media (min-width: 56.25em) { :root { --header-h: 5.25rem; } }          /* ~900px, como o site estudado A */
html { scroll-padding-top: var(--header-h); }                            /* âncoras nativas */
[id] { scroll-margin-top: calc(var(--header-h) + 1rem); }                /* alternativa por alvo */
.skip-link { position: fixed; top: -100%; left: 50%; translate: -50% 0; z-index: 99999; padding: .75rem 1.5rem; background: hsl(var(--brand)); transition: top .2s; }
.skip-link:focus { top: 0; outline: 2px solid hsl(var(--ring)); outline-offset: 2px; }
.site-header { position: fixed; inset: 0 0 auto; z-index: 70; min-height: var(--header-h); }
.site-header::before { content:""; position: absolute; inset: 0; z-index: -1; pointer-events: none;
  background: hsl(var(--bg) / .92); backdrop-filter: blur(12px); border-bottom: 1px solid hsl(var(--border));
  opacity: 0; transition: opacity .26s ease; }
.site-header.is-scrolled::before { opacity: 1; }
.site-nav { display: flex; align-items: center; justify-content: space-between; width: min(100% - 2rem, 82rem); margin-inline: auto; min-height: inherit; }
.nav-toggle { position: relative; min-width: 4.75rem; min-height: 2.75rem; }   /* alvo ≥ 44px */
.nav-toggle b { position:absolute; width:1rem; height:1px; background:currentColor; transition: top .22s, transform .22s; }
.nav-toggle b:nth-of-type(1){ top:.15rem } .nav-toggle b:nth-of-type(2){ top:.55rem }
.nav-toggle[aria-expanded="true"] b { top:.35rem } .nav-toggle[aria-expanded="true"] b:first-of-type{ transform: rotate(45deg) } .nav-toggle[aria-expanded="true"] b:last-of-type{ transform: rotate(-45deg) }
.mobile-nav { position:absolute; top: calc(100% - .25rem); inset-inline: 0; display:grid; border-radius:1rem; background: hsl(var(--bg) / .98); box-shadow: 0 2rem 5rem #00000080; }
.mobile-nav a { min-height: 3.55rem; display:flex; align-items:center; font-size:1.05rem; }
@media (min-width: 56.25em) { .nav-toggle, .mobile-nav { display: none; } }
@media (max-width: 56.1875em) { .nav-links { display: none; } }
@media (prefers-reduced-motion: reduce) { .site-header::before, .nav-toggle b { transition-duration: .01ms; } }
```
```js
// nav.js — vanilla (funciona em Astro/Vite/HTML; em Next, num Client Component, ver abaixo)
const header = document.querySelector('.site-header');
const btn = header.querySelector('.nav-toggle');
const panel = document.getElementById('mobile-nav');
const isOpen = () => btn.getAttribute('aria-expanded') === 'true';
const sync = () => header.classList.toggle('is-scrolled', scrollY > 50 || isOpen());
function setOpen(open) {
  btn.setAttribute('aria-expanded', String(open));
  panel.hidden = !open;
  document.documentElement.classList.toggle('nav-open', open);   // ex.: travar scroll; com Lenis: lenis.stop()/start()
  if (open) panel.querySelector('a').focus(); else btn.focus();
  sync();
}
btn.addEventListener('click', () => setOpen(!isOpen()));
panel.addEventListener('click', e => { if (e.target.closest('a')) setOpen(false); });   // navegou → fecha
// Disclosure/dropdown simples: SEM trap de foco. Esc + devolver foco + fechar quando o foco sai bastam.
addEventListener('keydown', e => { if (e.key === 'Escape' && isOpen()) setOpen(false); });
addEventListener('focusin', e => { if (isOpen() && !header.contains(e.target)) setOpen(false); });   // Tab saiu do painel -> fecha
// Se o painel cobre a tela (comportamento de modal): marque o resto como inerte em setOpen(), ex.:
//   document.querySelectorAll('main,footer').forEach(el => el.inert = open);
// ou use <dialog>.showModal() (trap, inert e Esc nativos). Trap manual só para modal, nunca para dropdown.
addEventListener('scroll', sync, { passive: true }); sync();
matchMedia('(min-width: 56.25em)').addEventListener('change', e => e.matches && isOpen() && setOpen(false));
// aria-current por seção (scrollspy)
const links = [...document.querySelectorAll('.nav-links a[href^="#"]')];
const io = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  links.forEach(a => a.hash === '#' + e.target.id ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
}), { rootMargin: '-40% 0px -55% 0px' });   // faixa fina no meio da tela = "seção atual"
links.forEach(a => { const s = document.querySelector(a.hash); s && io.observe(s); });
```
### Next.js
`Header` é Client Component (`'use client'`): `useState(open)`, `useEffect` para scroll/ESC e `usePathname()` para `aria-current={pathname === href ? 'page' : undefined}`. O site estudado B já tem Header client com scroll manual (offset 80 px + foco programático), faltando menu e `aria-current` (09).
### Âncora com Lenis
`lenis.scrollTo('#id', { offset: -80, duration: 1.2 })`; sem Lenis, `scroll-padding-top` basta. Mova o foco ao destino (`tabindex="-1"` + `.focus({preventScroll:true})`) como faz o site estudado B (09).

## Parâmetros recomendados
- Altura do header: 5.25rem (desktop) / 4.25rem (≤900 px) (site estudado A). Breakpoint do hambúrguer: 900 px.
- Gatilho do fundo: `scrollY > 50`; transição de opacity `.26 s`; blur 12 px; fundo `hsl(bg / .92)`.
- Painel: entrada `opacity 0→1, y -10→0, scale .98→1` em `.22 s` com ease `[.16,1,.3,1]`; itens `min-height 3.55rem`, fonte `1.05rem`.
- Alvos de toque `min-height: 2.75rem`; mobile ≤380 px: padding lateral `.72rem`.
- Offset de âncora = altura do header + ~16 px (site estudado A usa `-80`).

## Acessibilidade e reduced-motion
- `<nav aria-label>` único e descritivo; skip-link como 1º elemento focável; `:focus-visible` com outline 2–3 px.
- `aria-expanded` no botão; `aria-controls` ao painel; ESC fecha; fechar ao mudar de rota; devolver foco ao botão.
- Dropdown/disclosure simples: Esc fecha + foco volta ao botão + fecha quando o foco sai do painel; **não** precisa de trap. Trap (e `aria-modal`) só em modal: use `<dialog>.showModal()` primeiro (trap, Esc e inert nativos; confirmado nos repos `a11y-dialog`/`focus-trap`, 13 §1) e `inert` no resto da página. Em Safari `document.activeElement` vira `body` ao clicar em botão: não confie nele para detectar "foco dentro".
- **Ordem do DOM = ordem visual**: o painel/menu deve vir no DOM na mesma ordem em que aparece (não reordene com `order`/`flex-direction`/`position`), senão o Tab anda em ordem diferente da vista (WCAG 2.4.3).
- `aria-current="page"` (rota) ou `"true"`/`"location"` (seção). Rótulos acessíveis no idioma da página (site estudado A deixa "Skip to content" e aria-labels sociais em inglês em página PT, 07 §1.2).
- Reduced-motion: transições a `.01ms`; sem animação do painel.

## Performance
- 1 listener `scroll` passivo + 1 IntersectionObserver ≈ <1 KB; anime só `opacity`/`transform` (o blur fica estático no `::before`).
- `backdrop-filter` é caro em GPUs fracas: site estudado A remove o blur do botão secundário ≤700 px (07 §2.2).
- Evite `position:fixed` com `transform` em ancestrais (cria containing block).

## Armadilhas
- Ancestral com `transform/filter` quebra `fixed`/`sticky`: o site estudado A limpa `transform/filter` ao fim da transição de página (07 §3.5).
- `100vh` no painel mobile; use `100dvh`/conteúdo.
- Menu aberto com scroll do body rolando por baixo: trave (`overflow:hidden`/`lenis.stop()`).
- Hash na URL ao clicar: `scroll-padding-top` não ajuda se há `scroll-behavior: smooth` + Lenis simultâneos (um só motor de scroll).
- Link ativo por `pathname` com barra final: normalize (site estudado A remove a barra, 07 §3.14).
- `aria-hidden` no painel fechado com `display:none` é redundante; use `hidden`.

Corrigido em 2026-10-01: o trap de Tab manual (circular + `preventDefault` sempre) foi removido do dropdown: circulava mesmo com o foco fora do painel e tirava o controle do usuário; no kit vanilla/Next medido, Esc + devolver foco + fechar ao sair o foco bastam (trap só em modal, via `<dialog>.showModal()`/`inert`; 13 §1, 04_recursos/starter_kit/TESTADO.md). Também: `[hidden]` precisa de `!important`, ordem do DOM do menu não pode divergir da visual, e favicon `data:,` evita 404.

## Como validar/medir
- Só teclado: Tab chega ao skip-link, ao botão, ESC fecha e o foco volta; Tab para fora do painel aberto o fecha (dropdown) ou fica preso nele (modal).
- Leitor de tela (NVDA/VoiceOver): "Menu, botão, recolhido/expandido".
- Axe/Lighthouse a11y; DevTools > Rendering > Emulate focus; teste 320/375/768.
- Clique em cada âncora e confira que o título não fica sob o header.
- Teste em painel de navegador embutido/oculto: `IntersectionObserver` e `requestAnimationFrame` só avançam após um screenshot (isso afeta o teste, não a produção); force um frame antes de ler o `aria-current`.

## Checklist
- [ ] Skip-link + `<main id>`.
- [ ] Header com fundo que aparece no scroll (opacity), listener passivo.
- [ ] Botão de menu com `aria-expanded`/`aria-controls`, alvo ≥ 44 px.
- [ ] ESC, clique em link e resize para desktop fecham o painel.
- [ ] Foco entra no painel e retorna ao botão; fecha ao sair o foco (dropdown) ou `<dialog>`/`inert` (modal); ordem do DOM = ordem visual.
- [ ] `[hidden]{display:none!important}` no reset e `<link rel="icon" href="data:,">` (ou ícone real) para não gerar 404 de favicon.
- [ ] `scroll-padding-top`/`scroll-margin-top` iguais à altura do header.
- [ ] `aria-current` por página ou seção.
- [ ] Reduced-motion zera transições do painel.

## Estudos de caso
- **Web Star**: `.site-nav` fixa (`z-index:70`, `min-height:5.25rem`), `:before` com `blur(12px)` e `opacity` via `.is-scrolled` (`scrollY>50` ou menu aberto); hambúrguer ≤900 px com ícone de 2 barras e painel numerado 00–05 + PT/EN + tema + 7 sociais; fecha com ESC e ao trocar de rota; link ativo por `pathname`; botão "Deslize" usa `__lenis.scrollTo("#journey",{duration:1.2,offset:-80})` (07 §2.2, §3.2, §3.14; 06 §3).
- **Sintetica**: Header client com scroll manual offset 80 px e foco programático (bom), mas sem menu mobile, sem `aria-current`, some em `/seu-site-novo` (09, 03).

## Fontes
Docs: 03, 04 §8, 06 §3, 07 §1.2/§2.2/§3.2/§3.5/§3.14, 09. Padrão de skip-link: 07 §2.1.

<!-- indice:inicio (gerado por 04_recursos/ferramentas/gerar-mapa-de-design.mjs; não editar à mão) -->
## Conceitos do índice

O que este tópico realiza ou estuda, em conceitos do índice ([03_conhecimento/design/](../design/README.md)):

- [Gestalt (proximidade, similaridade, região comum, continuidade, fechamento, figura/fundo, simetria)](../design/conceitos/11-gestalt.md) — Design gráfico
- [Arquitetura de informação e navegação](../design/conceitos/25-arquitetura-de-informacao-e-navegacao.md) — UX design
- [Toque e modos de entrada (dedo, mouse, teclado, voz)](../design/conceitos/33-toque-e-modos-de-entrada.md) — UX design
- [Acessibilidade: teclado e foco](../design/conceitos/40-teclado-e-foco.md) — Qualidade e performance de front-end
<!-- indice:fim -->
