# Tema claro/escuro e i18n (idioma por URL)

**Resumo em 3 linhas**
- Tema = variáveis CSS trocadas por classe/atributo no `<html>` + `color-scheme`; um script inline minúsculo no `<head>` aplica a escolha antes da primeira pintura (sem flash).
- i18n sem biblioteca = um dicionário por idioma + função `t(key)`; para SEO o idioma precisa estar na URL (`/pt/`, `/en/`) com `hreflang`, não só em `localStorage`.
- O site estudado A (medido) guarda tema e idioma em `localStorage`; o tema está certo, o idioma-sem-URL é o que não se deve copiar (ver "Estudos de caso").

## Quando usar / quando NÃO usar
- Tema: use se o público espera modo escuro/claro ou se a marca tem as duas versões. NÃO use se a marca só funciona em um fundo (o site estudado B é só escuro; doc 01 aponta que o toggle do design system é aspiracional). Um tema só e bem feito vence dois pela metade.
- i18n por URL: use se o site atende mais de um idioma e quer ranquear em ambos. NÃO use dicionário no cliente para conteúdo indexável se o HTML servido sai em um idioma só.
- Detectar idioma por `navigator.language` e redirecionar automaticamente: só como sugestão (banner), nunca forçado (quebra link compartilhado e crawler).

## Como funciona (princípio)
1. Tokens de cor vivem em `:root` (padrão) e são sobrescritos em `[data-theme="light"]`/`.light` (doc 07 §2.1: site estudado A usa `:root` escuro e `.light`).
2. `color-scheme: light dark` faz o navegador pintar scrollbars, inputs e fundo de canvas coerentes (Baseline widely, doc 10 §9). `light-dark(claro, escuro)` escreve os dois valores numa linha, mas é **newly** (2024-05, doc 10 §9): tenha fallback.
3. Script inline síncrono lê `localStorage`/`prefers-color-scheme` e seta o atributo antes do CSS pintar. Sem ele: flash do tema errado (FOUC).
4. O toggle persiste a escolha (`light|dark|system`) e atualiza `<meta name="theme-color">`.
5. Idioma: `<html lang>`, rotas `/pt/...` `/en/...`, `<link rel="alternate" hreflang>` recíprocos + `x-default`, canonical por idioma.

## Receita genérica
```html
<!-- <head>, ANTES do <link rel=stylesheet>. ~300 bytes, bloqueante de propósito. -->
<meta name="color-scheme" content="light dark">
<meta name="theme-color" content="#ffffff" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#0b0b0f" media="(prefers-color-scheme: dark)">
<script>
(function () {
  try {
    var saved = localStorage.getItem('theme');            // 'light' | 'dark' | 'system' | null
    var sys = matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    var theme = (saved === 'light' || saved === 'dark') ? saved : sys;
    var h = document.documentElement;
    h.setAttribute('data-theme', theme);
    h.style.colorScheme = theme;
  } catch (e) {}                                          // storage bloqueado: cai no padrão do CSS
})();
</script>
```
```css
:root { color-scheme: light dark; --bg:#fff; --text:#14141a; --brand:#4f46e5; /* troque pela cor da sua marca */ }
@media (prefers-color-scheme: dark) { :root:not([data-theme="light"]) { --bg:#0b0b0f; --text:#ececf1; } } /* sem JS */
:root[data-theme="dark"]  { --bg:#0b0b0f; --text:#ececf1; color-scheme: dark; }
:root[data-theme="light"] { --bg:#fff;    --text:#14141a; color-scheme: light; }
body { background: var(--bg); color: var(--text); }
/* transição curta só durante o clique (classe posta 450 ms, como o site estudado A) */
html.theme-transition, html.theme-transition *, html.theme-transition *::before, html.theme-transition *::after {
  transition: background-color .4s ease, color .3s ease, border-color .3s ease, fill .3s ease, stroke .3s ease !important;
}
```
```js
// toggle (JS puro). Botão: <button id="theme-toggle" aria-label="Alternar tema" aria-pressed="false">
const root = document.documentElement, btn = document.getElementById('theme-toggle');
const metas = document.querySelectorAll('meta[name="theme-color"]');
function apply(t) {
  root.setAttribute('data-theme', t); root.style.colorScheme = t;
  btn.setAttribute('aria-pressed', String(t === 'dark'));
  const color = getComputedStyle(root).getPropertyValue('--bg').trim();
  metas.forEach(m => { m.removeAttribute('media'); m.content = color; }); // theme-color segue o toggle manual
}
btn.addEventListener('click', () => {
  root.classList.add('theme-transition');
  const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
  try { localStorage.setItem('theme', next); } catch (e) {}
  apply(next); setTimeout(() => root.classList.remove('theme-transition'), 450);
});
```
**Variantes por stack**
- Next (App Router): o script acima em `<script dangerouslySetInnerHTML>` no `<head>` do `layout.tsx` + `suppressHydrationWarning` no `<html>` (doc 04 §7): **necessário**, porque o script de boot altera `data-theme`/`style` antes da hidratação e o React acusaria mismatch. Troque o ícone do tema (sol/lua) por **CSS** (`[data-theme="dark"] .icon-sun{display:none}`), não por estado React lido do `localStorage`: evita mismatch e flash (medido no kit Next: tema persiste sem flash na leitura). Alternativa pronta: `next-themes` [NÃO CONFIRMADO: peso e API não foram medidos aqui].
- Vite/React: o script vai no `index.html`; o toggle é um componente lendo `document.documentElement.dataset.theme`.
- Astro: `<script is:inline>` no layout (sem bundling, roda síncrono); toggle com `<script>` normal.
- Cores em canvas/WebGL: recolore por `MutationObserver` em `class`/`data-theme` (o DotField do site estudado A faz, doc 07 §3.3).

**i18n sem lib + URL por idioma**
```js
// i18n/dict.js — chaves planas; fallback: idioma pedido -> pt -> a própria chave (igual ao site estudado A, doc 07 §3.12)
export const dict = { pt: { 'hero.title': 'Software, IA e Automação.' }, en: { 'hero.title': 'Software, AI and Automation.' } };
export const t = (lang, key) => dict[lang]?.[key] ?? dict.pt[key] ?? key;
```
```html
<!-- /pt/index.html (o /en/ repete as 3 linhas alternate, com canonical próprio) -->
<html lang="pt-BR"><head>
<link rel="canonical" href="https://exemplo.com/pt/">
<link rel="alternate" hreflang="pt-BR" href="https://exemplo.com/pt/">
<link rel="alternate" hreflang="en"    href="https://exemplo.com/en/">
<link rel="alternate" hreflang="x-default" href="https://exemplo.com/">
</head><body>
<nav><a href="/pt/" hreflang="pt-BR" lang="pt-BR" aria-current="true">PT</a> <a href="/en/" hreflang="en" lang="en">EN</a></nav>
```
Next: `app/[lang]/layout.tsx` + `generateStaticParams` (`pt`,`en`) e `alternates: { languages: {...} }` no `metadata`. Astro: bloco `i18n` no `astro.config`. Vite SPA: prerender por rota idiomática (senão o idioma só existe após o JS).

## Parâmetros recomendados
- Transição de tema: 300-400 ms, classe temporária de 450 ms (doc 07 §3.13).
- Contraste: texto >= 4,5:1 em AMBOS os temas (o site estudado A usa fundo `0 0% 98%` e texto `0 0% 7%` no claro, doc 06 §3).
- `theme-color`: um por scheme via `media`; o doc 07 §3.13 observa que o do site estudado A **não** acompanha o toggle manual [INFERÊNCIA] (a receita acima corrige).
- Dicionário: o site estudado A pagou ~100 KB sem gzip no bundle principal por 2x700 chaves (doc 07 §3.12): carregue só o idioma ativo ou dicionários por rota.

## Acessibilidade e reduced-motion
- Botão com `aria-label` descritivo (traduzido) e `aria-pressed`; ícone sol/lua `aria-hidden`.
- `prefers-reduced-motion: reduce`: remover a transição de tema (a regra global `.01ms !important` já cobre, doc 07 §2.5).
- `lang` correto no `<html>` e `lang="en"` em trechos em outro idioma; links do seletor com `hreflang`/`lang`. Evite rótulos acessíveis em inglês numa página PT (falha observada no site estudado A, doc 07 §5).
- Nunca só cor para indicar estado; considere `prefers-contrast`/forced-colors.

## Performance
- Script anti-flash: ~0,3 KB inline, CPU desprezível; é o único JS que deve bloquear.
- `color-scheme`/variáveis: 0 KB. Trocar tema repinta a página (evite `transition` em `*` fora da janela de 450 ms).
- Dicionários: ver acima; `hreflang` custa só bytes de HTML.

## Armadilhas
- Script no fim do `<body>` ou `defer`: flash. Aplicar a classe só após hidratação: flash garantido.
- `localStorage` lançando exceção (modo privado/bloqueado): sempre `try/catch`.
- **Idioma só em `localStorage` e URL única (site estudado A) prejudica SEO**: o crawler vê um idioma só (o HTML servido); a versão EN nunca é uma URL própria rastreável; `hreflang` não tem URL alternativa para apontar (no sitemap do site estudado A todo `alternate` aponta para a mesma URL, doc 07 §4.1); link compartilhado não preserva o idioma; o visitante EN recebe HTML em PT e troca após hidratar (flash, doc 07 §3.12 [INFERÊNCIA]). Redirect automático por idioma/IP agrava (Googlebot rastreia sem Accept-Language específico).
- `light-dark()` sem fallback em público antigo; `meta theme-color` estático diverge do tema escolhido.
- Dados vindos de backend sem tradução (categoria do card ficou em PT na versão EN, doc 06 §3).
- Imagens/logos com fundo fixo: prever variante por tema (`<picture>` com `media` ou `filter`).

Corrigido em 2026-10-01: explicitado que `suppressHydrationWarning` no `<html>` é obrigatório por causa do script de boot e que o ícone do tema deve alternar por CSS (`[data-theme]`) para não gerar mismatch de hidratação (04_recursos/starter_kit/nextjs/TESTADO.md).

## Como validar/medir
- DevTools > Rendering > emular `prefers-color-scheme` e recarregar com cache vazio: nenhum flash (Performance > screenshots do load).
- `localStorage.clear()` + sistema escuro: deve abrir escuro. Bloqueie dados do site: a página ainda renderiza.
- `curl -s https://site/en/ | grep -i hreflang` retorna as 3 linhas; reciprocidade conferida em rastreador ou Search Console.
- Contraste: Lighthouse a11y rodado nos dois temas.

## Checklist
- [ ] Script de tema inline no `<head>`, antes do CSS, com `try/catch`.
- [ ] `color-scheme` declarado; tokens por scheme; nenhum hex solto nos componentes.
- [ ] `theme-color` por scheme e atualizado no toggle.
- [ ] Toggle com `aria-pressed`, alvo >= 44 px, transição só durante o clique.
- [ ] Contraste AA nos dois temas; imagens com variante quando necessário.
- [ ] Idioma na URL, `lang` no `<html>`, `hreflang` recíproco + `x-default`, canonical por idioma.
- [ ] Textos fixos (skip-link, aria-labels, rodapé) traduzidos junto.
- [ ] Sem redirect forçado por idioma; sugestão apenas.

## Estudos de caso
- **Web Star** (medido, doc 06 §3; código, doc 07 §3.12-3.13): classe `dark`/`light` no `<html>`, `wss-theme` em `localStorage`, script inline no início do `#root`, transição de 450 ms, claro `rgb(250,250,250)`/`rgb(18,18,18)`. Idioma: `localStorage.locale` ou `navigator.language`, `<html lang>` troca `pt-BR`/`en`, **URL permanece `/`** (doc 06 §0, doc 03 "Idioma/tema"); hreflang `en` só em 63 artigos do blog, todos com href igual (doc 07 §4.1).
- **Sintetica** (doc 01, 09): só escuro, `pt-BR`; footer mistura idiomas; sem toggle (doc 01 "Observações próprias").

## Fontes
Docs: 01, 02 §2, 03, 04 §7, 06 §0/§3, 07 §3.12-3.13/§4.1, 09 (Footer), 10 §3/§5/§6/§9/§10.1.
Repos: `05_terceiros/repos_ref/open-props/src/extra/theme.*.switch.css`, `05_terceiros/repos_ref/pico/scss/themes`, `05_terceiros/repos_ref/gui-challenges/theme-switch`; `05_terceiros/webstar_raw/index.html` (script de tema).

<!-- indice:inicio (gerado por 04_recursos/ferramentas/gerar-mapa-de-design.mjs; não editar à mão) -->
## Conceitos do índice

O que este tópico realiza ou estuda, em conceitos do índice ([03_conhecimento/design/](../design/README.md)):

- [Cor](../design/conceitos/02-cor.md) — Design gráfico
- [Contraste](../design/conceitos/07-contraste.md) — Design gráfico
- [Preferências do usuário: movimento, tema, contraste, tamanho e idioma](../design/conceitos/41-preferencias-do-usuario.md) — Qualidade e performance de front-end
- [Identidade e assinatura visual](../design/conceitos/44-identidade-e-assinatura-visual.md) — Branding
- [Consistência e arquitetura de marca](../design/conceitos/47-consistencia-e-arquitetura-de-marca.md) — Branding
<!-- indice:fim -->
