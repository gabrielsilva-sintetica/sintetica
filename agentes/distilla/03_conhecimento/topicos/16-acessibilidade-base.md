# Acessibilidade base para landing pages

**Resumo em 3 linhas**
- Base que cabe em qualquer site: skip-link, foco visível, landmarks sem `role` redundante, headings em ordem, nome acessível igual ao texto visível, zoom nunca travado, alvos ≥44 px, contraste, decoração `aria-hidden`, formulários rotulados.
- A maioria é HTML semântico + 30 linhas de CSS; quase 0 KB de JS.
- Cada animação/efeito visual precisa de equivalente textual e de saída para reduced-motion (ver 15).

**Quando usar / quando NÃO usar**
- Sempre. Atenção: ARIA só quando o HTML nativo não resolve ("primeira regra do ARIA"); `role` redundante piora.

## Como funciona (princípio)
Tecnologias assistivas leem a árvore de acessibilidade (DOM semântico + nome/role/estado). Elementos nativos (`button`, `a`, `nav`, `main`, `label`) já trazem role, foco e teclado. Decoração é removida da árvore com `aria-hidden="true"`; informação gráfica ganha `role="img"` + `aria-label`.

## Receita genérica
```html
<html lang="pt-BR">
<head>
  <!-- NUNCA user-scalable=no / maximum-scale=1 -->
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
</head>
<body>
  <a class="skip-link" href="#main">Pular para o conteúdo</a>
  <header>
    <nav aria-label="Principal">                       <!-- <nav> já é landmark: sem role="navigation" -->
      <ul><li><a href="/" aria-current="page">Início</a></li><li><a href="/servicos">Serviços</a></li></ul>
      <button class="menu-toggle" aria-expanded="false" aria-controls="menu-mobile">Menu</button>
    </nav>
  </header>
  <main id="main" tabindex="-1">                        <!-- <main> já é landmark; tabindex=-1 recebe foco do skip-link -->
    <section aria-labelledby="hero-title"><h1 id="hero-title">Título único da página</h1></section>
    <section aria-labelledby="serv-title"><h2 id="serv-title">Serviços</h2><h3>Item</h3></section>
  </main>
  <footer>…</footer>
</body>
```
```css
/* skip-link: invisível até receber foco */
.skip-link { position:fixed; top:-100%; left:50%; transform:translateX(-50%); z-index:99999;
  padding:.75rem 1.5rem; background:var(--brand); color:#000; border-radius:0 0 .5rem .5rem; transition:top .2s ease; }
.skip-link:focus { top:0; outline:2px solid currentColor; outline-offset:2px; }

/* foco visível em tudo que é interativo (não remova outline sem substituir) */
:focus-visible { outline:2px solid var(--brand); outline-offset:3px; }

/* alvos de toque >= 44px (site estudado A usa 2.75rem = 44px) */
.btn, .menu-toggle, nav a { min-height:2.75rem; min-width:2.75rem; display:inline-flex; align-items:center; }

/* inputs 16px no mobile: evita zoom automático do iOS SEM travar o zoom do usuário */
@media (max-width:767px){ input, textarea, select { font-size:16px; } }
.sr-only { position:absolute; width:1px; height:1px; overflow:hidden; clip:rect(0 0 0 0); white-space:nowrap; }
```
```html
<!-- decoração fora da árvore; imagem informativa com nome; ícone-botão com label -->
<div class="hero-glow" aria-hidden="true"></div>
<img src="/logo.svg" alt="Marca X" width="160" height="48">
<img src="/textura.jpg" alt="" width="800" height="512">          <!-- decorativa: alt vazio -->
<button aria-label="Fechar menu"><svg aria-hidden="true">…</svg></button>

<!-- diagrama SVG acessível -->
<svg viewBox="0 0 590 720" role="img" aria-labelledby="d-t d-d">
  <title id="d-t">Fluxo de atendimento</title>
  <desc id="d-d">Cliente envia mensagem; agente classifica; humano assume casos complexos; resposta volta ao cliente.</desc>
  <!-- nós interativos NÃO dentro de role=img: ou o SVG é só imagem, ou use <a>/<button> fora dele -->
</svg>

<!-- formulário -->
<form novalidate>
  <label for="email">E-mail</label>
  <input id="email" name="email" type="email" autocomplete="email" required aria-describedby="email-err" aria-invalid="false">
  <p id="email-err" role="alert" hidden>Informe um e-mail válido.</p>
  <button type="submit">Enviar</button>
</form>
```
```js
// menu: aria-expanded + Esc + foco
btn.addEventListener('click', () => { const o = btn.getAttribute('aria-expanded') === 'true'; btn.setAttribute('aria-expanded', String(!o)); menu.hidden = o; });
addEventListener('keydown', e => { if (e.key === 'Escape' && btn.getAttribute('aria-expanded') === 'true') { btn.click(); btn.focus(); } });
// (vale para DISCLOSURE/dropdown. Modal precisa de mais: <dialog>.showModal() ou inert no resto + aria-modal; alertdialog NÃO fecha com Esc; ver 06 e 13 §1.)
```
Corrigido em 2026-10-01: o handler de Esc acima é correto só para disclosure; para modal faltavam `inert`/`aria-modal`/`<dialog>.showModal()` e o caso `alertdialog` sem Esc (doc 13 §1; 06).
React/Next: `<a href="#main" className="skip-link">`; `<main id="main" tabIndex={-1}>`; `lang` no `<html>`; `metadata`/`viewport` do Next **sem** `maximumScale`/`userScalable:false`: `export const viewport = { width:'device-width', initialScale:1, viewportFit:'cover' }`. Acordeão FAQ: `<h3><button id aria-expanded aria-controls>` + `<div role="region" aria-labelledby>`.

## Parâmetros recomendados
- Alvo de toque **≥44×44 px** (2.75rem); botões CTA `min-height:2.85rem`.
- Contraste mínimo WCAG AA: texto **4,5:1** (3:1 para texto ≥24 px/19 px negrito e elementos de UI). Texto muted `#8E8E93` sobre `#000` passa; sobre cinzas médios verifique.
- Outline **2 px**, offset **3–4 px**. Fonte mínima ~16 px no corpo.
- `text-wrap:balance` em títulos curtos (efeito visual, sem custo a11y).

## Acessibilidade e reduced-motion
Ver 15. Pausar carrossel/marquee (WCAG 2.2.2); carrossel com `role="region" aria-roledescription="carousel" aria-label`, botões prev/next reais e dots com `aria-current` (site estudado A, 07 §1.2-G); clones marcados `aria-hidden`.

## Performance
0 KB. Semântica correta ainda ajuda SEO (20) e leitores. `aria-hidden` em decoração reduz ruído na árvore.

## Armadilhas
- **Travar zoom** (`user-scalable=no`, `maximum-scale=1`, script que bloqueia pinch/Ctrl+roda): viola WCAG 1.4.4/1.4.10 (09: dívida alta do site estudado B).
- `role="listitem"` num `<a>`, `role="navigation"` num `<nav>`, `role="main"` em `<main>`: redundante/sobrescreve semântica (09).
- `aria-label` diferente do texto visível (WCAG 2.5.3 Label in Name): o rótulo acessível deve **conter** o texto visível.
- Pular níveis de heading (`h4` sem `h3`); mais de um `h1`.
- Quebrar palavra com espaço para efeito visual ("AUTOM AÇÃO") faz leitor soletrar: use `aria-label` no pai ou CSS.
- `tabIndex=0` em `<g>` dentro de `role=img`; texto de SVG que encolhe para ~7 px.
- Textos acessíveis em outro idioma (skip-link e redes sociais em inglês na página PT no site estudado A, 07 §5).
- `aria-hidden` em elemento focável.
- `role="progressbar"` sem `aria-valuenow` (Preloader do site estudado B).

## Como validar/medir
- Teclado: Tab percorre tudo em ordem lógica, skip-link aparece, foco sempre visível, Esc fecha menu.
- Zoom 200 %/400 % sem perda nem scroll horizontal; viewport meta sem travas.
- Lighthouse Accessibility, axe DevTools; leitor de tela (NVDA/VoiceOver) numa passada; ferramenta de contraste.
- `grep -nE 'user-scalable|maximum-scale|role="(navigation|main|listitem)"'` no código.

## Checklist
- [ ] `lang` correto; viewport sem trava de zoom.
- [ ] Skip-link + `<main id>` alvo.
- [ ] `:focus-visible` em todo interativo.
- [ ] Landmarks nativos sem `role` redundante; 1 `h1`, sem saltos.
- [ ] Alvos ≥44 px; inputs 16 px no mobile.
- [ ] Decoração `aria-hidden`; imagens com `alt` (ou `alt=""`).
- [ ] Inputs com `<label>`, `aria-invalid`/`aria-describedby`.
- [ ] Contraste AA; SVG informativo com `<title>/<desc>`.

## Estudos de caso
- **Web Star** (07 §5, 02 §6): skip-link `top:-100%→0` com outline 2px; `nav[aria-label]`; `section[aria-labelledby]`; menu com `aria-expanded`/`aria-controls`, Esc, alvo 2.75rem; FAQ com `h3>button`+`role=region`; 97× `aria-hidden`; viewport sem travar zoom; inputs 16px ≤767px. Fraquezas: labels em EN na página PT, marquee duplicado sem `aria-hidden`, carrossel sem pausa por foco.
- **Sintetica** (01, 09): skip-link, `lang`, `aria-labelledby`, `focus-visible` (bons); zoom travado (`PreventZoom`, `userScalable:false`), sem menu mobile, `role`s redundantes, headings pulados, SVG sem `<title>`/`<desc>`, formulário sem `aria-invalid`/`aria-describedby`.

## Fontes
01; 02 §5–§6; 03; 07 §1.2, §2.2, §5; 09.

<!-- indice:inicio (gerado por 04_recursos/ferramentas/gerar-mapa-de-design.mjs; não editar à mão) -->
## Conceitos do índice

O que este tópico realiza ou estuda, em conceitos do índice ([03_conhecimento/design/](../design/README.md)):

- [Cor](../design/conceitos/02-cor.md) — Design gráfico
- [Tipografia](../design/conceitos/05-tipografia.md) — Design gráfico
- [Contraste](../design/conceitos/07-contraste.md) — Design gráfico
- [Hierarquia](../design/conceitos/14-hierarquia.md) — Design gráfico
- [Ações e affordance (o que é clicável, o que faz, em que ordem)](../design/conceitos/27-acoes-e-affordance.md) — UX design
- [Erro e recuperação (prevenir, mostrar, corrigir, desfazer)](../design/conceitos/30-erro-e-recuperacao.md) — UX design
- [Toque e modos de entrada (dedo, mouse, teclado, voz)](../design/conceitos/33-toque-e-modos-de-entrada.md) — UX design
- [Acessibilidade: semântica, estrutura e nomes](../design/conceitos/39-semantica-e-nomes.md) — Qualidade e performance de front-end
- [Acessibilidade: teclado e foco](../design/conceitos/40-teclado-e-foco.md) — Qualidade e performance de front-end
- [Preferências do usuário: movimento, tema, contraste, tamanho e idioma](../design/conceitos/41-preferencias-do-usuario.md) — Qualidade e performance de front-end
- [Encontrabilidade: SEO técnico e superfície para agentes](../design/conceitos/43-encontrabilidade.md) — Qualidade e performance de front-end
- [Imagem, ilustração e iconografia](../design/conceitos/48-imagem-ilustracao-e-iconografia.md) — Branding
- [Mensagens de erro e de sistema](../design/conceitos/52-mensagens-de-erro-e-sistema.md) — Copywriting aplicado
- [Texto escaneável e legível](../design/conceitos/54-texto-escaneavel.md) — Copywriting aplicado
<!-- indice:fim -->
