# Design tokens: cor, espaço, raio, sombra, easing, duração

**Resumo em 3 linhas**
1. Tokens são custom properties em `:root` (ou `@theme` no Tailwind v4) que concentram toda decisão visual; o resto do CSS só consome.
2. Para cores, prefira canais (`H S% L%`) para compor alfa (`hsl(var(--brand) / .16)`) ou `color-mix()`; para escala, passos fixos e nomes semânticos.
3. Movimento também é token: 1 easing de assinatura + 3–4 durações cobrem quase todo o site.

## Quando usar / quando NÃO usar
- Use em qualquer site com mais de ~10 cores/medidas repetidas, tema claro/escuro, ou mais de uma página.
- Não importe pacotes inteiros de tokens (Open Props completo ≈ 47 KB raw / 10 KB gz) para usar 5 valores: copie só o que usa (10 §1).
- Não crie token para valor usado uma vez só (vira ruído).

## Como funciona (princípio)
- Custom properties cascateiam e podem ser redefinidas por escopo (`.light`, `[data-theme]`, seção): trocar tema = trocar variáveis.
- Camadas semânticas: primitivo (`--blue-500`) → semântico (`--brand`, `--surface`, `--text-muted`) → componente. Componentes só usam semântico.
- Canais HSL sem `hsl()` permitem alfa dinâmico; hex não permite (precisaria de `color-mix`/8 dígitos fixos).
- `@layer tokens` (ou `:where(:root)`) deixa tokens com baixa especificidade: o CSS do componente sempre vence sem `!important` (10 §1, §5).

## Receita genérica
```css
@layer reset, tokens, layout, components;
@layer tokens {
  :root {
    color-scheme: dark light;
    /* ---- cor: canais HSL (sem hsl()) ---- */
    --bg: 0 0% 0%;            --fg: 0 0% 100%;
    --surface: 0 0% 4%;       --muted: 0 0% 70%;
    --border: 0 0% 15%;       --brand: 220 90% 56%;   /* valor neutro de exemplo: troque pela marca do projeto */
    --ring: var(--brand);
    /* uso:  background: hsl(var(--bg));  box-shadow: 0 0 40px hsl(var(--brand) / .16); */

    /* ---- alternativa sem canais: derivar de 1 cor com color-mix ---- */
    --brand-hex: #f97015;
    --brand-lit:  color-mix(in oklab, var(--brand-hex), white 14%);
    --brand-deep: color-mix(in oklab, var(--brand-hex), black 24%);
    --brand-a16:  color-mix(in srgb,  var(--brand-hex) 16%, transparent);

    /* ---- espaço (escala fixa; use a fluida do tópico de tipografia p/ seções) ---- */
    --s-1: .5rem; --s-2: .75rem; --s-3: 1rem; --s-4: 1.5rem;
    --s-5: 2rem;  --s-6: 3rem;   --s-7: 4rem; --s-8: 6rem;

    /* ---- raio ---- */
    --radius: .5rem; --radius-lg: 1rem; --radius-pill: 999px;

    /* ---- sombra em camadas controlada por 2 variáveis (Open Props) ---- */
    --shadow-color: 220 3% 15%; --shadow-strength: 1%;
    --shadow-2: 0 3px 5px -2px hsl(var(--shadow-color) / calc(var(--shadow-strength) * 4)),
                0 7px 14px -5px hsl(var(--shadow-color) / calc(var(--shadow-strength) * 4));

    /* ---- movimento ---- */
    --ease-fluid:  cubic-bezier(.16, 1, .3, 1);   /* assinatura: entradas */
    --ease-std:    cubic-bezier(.4, 0, .2, 1);    /* hover/cor */
    --ease-reveal: cubic-bezier(.22, 1, .36, 1);
    --dur-fast: .2s; --dur-base: .32s; --dur-slow: .9s; --dur-enter: 1.15s;
  }
  .light { --bg: 0 0% 98%; --fg: 0 0% 7%; --surface: 0 0% 95%; --border: 0 0% 85%; /* --brand igual */ }
}
body { background: hsl(var(--bg)); color: hsl(var(--fg)); }
```
### Tailwind v4 (CSS-first)
```css
@import "tailwindcss";
@theme { --color-brand: oklch(0.7 0.19 45); --breakpoint-3xl: 120rem; --ease-fluid: cubic-bezier(.16,1,.3,1); }
```
Cada `--color-*` gera `bg-brand`, `text-brand`…; só as variáveis usadas saem no CSS final (10 §5). `@theme` só funciona dentro do pipeline Tailwind.
### Open Props (opcional)
`npm i open-props` e `@import "open-props/easings";` / `open-props/sizes`. Escolha UM espaço de cor (hsl OU oklch). `@custom-media` exige PostCSS (10 §1).
### Tema sem flash
Script inline antes da pintura aplica a classe no `<html>` lendo `localStorage` (04 §7). Next: `suppressHydrationWarning` no `<html>`.

## Parâmetros recomendados
- Easings reais observados: `.16,1,.3,1` (14x no site estudado A; o mesmo do site estudado B), `.4,0,.2,1` (19x), `.22,1,.36,1`, `.25,.1,.25,1` (02 §2). Open Props: `--ease-out-3: cubic-bezier(0,0,.3,1)`.
- Durações: hover cor/borda `.2–.26 s`; botões `.32–.34 s`; reveal `.9–1.1 s`; entradas de hero `1.15 s`; assentar órbitas `2 s` (07 §2.2).
- Espaço: site estudado B usa Fibonacci `8·13·21·34·55·89·144` px (01); escala fluida Utopia `3xs…3xl` no tópico 03-tipografia-fluida (fonte: 10 §12).
- Raio: `.5rem` base (site estudado A `--radius`); botões pílula `999px`. Bordas finas translúcidas `rgba(255,255,255,.08)` ou `hsl(var(--fg)/.1)`.
- Alfa típico: glow `.16`, borda `.1`, texto secundário `.56` (site estudado A nav), ponto de canvas `.22`.

## Acessibilidade e reduced-motion
- Tokens de duração permitem zerar tudo num ponto: `@media (prefers-reduced-motion: reduce){ :root{ --dur-fast:.01ms; --dur-base:.01ms; --dur-slow:.01ms; --dur-enter:.01ms } }` (combine com a regra global `animation-duration:.01ms!important`, 07 §2.5).
- Contraste: confira `--muted` sobre `--bg` (≥ 4,5:1 texto normal). O DS do site estudado B é parcialmente aspiracional: a verdade é o CSS (01).
- `color-scheme` correto melhora scrollbars/inputs nativos (widely, 10 §9).

## Performance
- Custom properties custam ~0; troca de tema recalcula estilo da página (mantenha a transição curta e só na troca: classe `theme-transition` por 450 ms, 07 §3.13).
- Importar Open Props por arquivo: easing 1,6 KB gz, sombras 0,6 KB, sizes 0,5 KB (10 §1).
- Tailwind v4 faz tree-shake de tokens não usados; `theme.css` completo tem 4,9 KB gz mas só o usado sai.

## Armadilhas
- Misturar hex e canais HSL no mesmo token impede alfa: decida o formato por token.
- `hsl(var(--x) / .5)` quebra se `--x` tiver vírgulas ou `hsl()` dentro.
- `light-dark()` e `text-wrap: balance` são "newly" desde 2024-05-13 (Safari 17.5; Firefox 120/121): fallback só para público anterior a 2024 (10 §12). `text-wrap: pretty` não foi consultado. `interpolate-size` e anchor positioning ainda são "limited" (Firefox/Safari conflitantes): só melhoria progressiva (13 §4).
- Corrigido em 2026-10-01: a nota acima passou a citar a data/versões confirmadas no doc 13 em vez do genérico "newly".
- Duas escalas paralelas de tokens (site estudado B tem prefixo próprio `--xx-*` + globais, 09) geram dívida e inconsistência.
- `--size-fluid-*` do Open Props usa só `vw` e não respeita bem zoom (10 §1).

## Como validar/medir
- DevTools > Computed: confira a variável resolvida em `:root` e em `.light`.
- Busque no CSS por hex/px "soltos": `rg "#[0-9a-fA-F]{3,8}" src` deve cair só no arquivo de tokens.
- Alterne tema e `prefers-reduced-motion` (Rendering > Emulate) e veja se nada ficou fora do sistema.

## Checklist
- [ ] Tokens em `:root` dentro de `@layer tokens` (ou `@theme`).
- [ ] Cores semânticas (bg, fg, surface, muted, border, brand), não nomes de cor nos componentes.
- [ ] Formato com alfa (canais HSL ou `color-mix`) para glow/bordas translúcidas.
- [ ] Escala de espaço, raio e sombra definida e usada.
- [ ] 1 easing de assinatura + durações em tokens.
- [ ] Tema claro/escuro redefine só variáveis; anti-flash no `<head>`.
- [ ] Sem hex/px soltos nos componentes.
- [ ] Reduced-motion zera as durações.

## Estudos de caso
- **Sintetica**: tokens em hex (`--bg-main #000`, `--accent-glow #A855F7`, `--border-color rgba(255,255,255,.08)`), espaçamento Fibonacci, 1 easing `--easing-fluid` (`globals.css:7-30`, 01). Só tema escuro. Valor hardcoded `rgba(168,85,247,.5)` no diagrama em vez de variável (09).
- **Web Star**: formato shadcn, canais HSL sem `hsl()` (`--primary:24 95% 53%`, `--radius:.5rem`, `--section-light-bg`), tema por classe `dark/light`, `--node-lit/mid/deep` com `color-mix(in oklab, …)` (02 §2, 07 §2.1-2.2). Glow `hsl(var(--primary)/.16)`. Comparativo: HSL com alfa é melhor para glows (03).

## Fontes
Docs: 01, 02 §2, 03, 04 §7, 07 §2.1/§2.2/§3.13, 09, 10 §1/§5/§9/§12. Repos: `05_terceiros/repos_ref/open-props`, `05_terceiros/repos_ref/tailwindcss` (`theme.css`, `index.css`).

<!-- indice:inicio (gerado por 04_recursos/ferramentas/gerar-mapa-de-design.mjs; não editar à mão) -->
## Conceitos do índice

O que este tópico realiza ou estuda, em conceitos do índice ([03_conhecimento/design/](../design/README.md)):

- [Cor](../design/conceitos/02-cor.md) — Design gráfico
- [Espaço negativo e figura/fundo](../design/conceitos/03-espaco-negativo.md) — Design gráfico
- [Contraste](../design/conceitos/07-contraste.md) — Design gráfico
- [Identidade e assinatura visual](../design/conceitos/44-identidade-e-assinatura-visual.md) — Branding
- [Sistema de design: do brandbook aos tokens](../design/conceitos/46-sistema-de-design.md) — Branding
- [Consistência e arquitetura de marca](../design/conceitos/47-consistencia-e-arquitetura-de-marca.md) — Branding
<!-- indice:fim -->
