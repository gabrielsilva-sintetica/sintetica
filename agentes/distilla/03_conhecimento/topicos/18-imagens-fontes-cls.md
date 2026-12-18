# Imagens, fontes e CLS

**Resumo em 3 linhas**
- Imagem hero = dona do LCP: AVIF/WebP, `srcset/sizes`, `width/height`, `fetchpriority="high"`, nunca `loading="lazy"`; o resto `lazy` + `decoding="async"`.
- Fontes: self-host woff2 (subset latin, variável), preload só da crítica, `font-display`, fallback com métricas ajustadas (capsize / `next/font`).
- CLS ≈ 0 reservando espaço: `width/height`/`aspect-ratio` em toda mídia, `min-height` em ilhas/embeds/skeletons.

**Quando usar / quando NÃO usar**
- Sempre. Exceções: fonte de sistema (site estudado B) dispensa quase todo o bloco de fontes; SVG pequeno inline dispensa srcset.

## Como funciona (princípio)
O navegador só reserva espaço se conhece a proporção antes de baixar a imagem (atributos `width/height` geram `aspect-ratio` implícito). Fonte web troca a fonte fallback quando chega: a diferença de métricas move o texto (CLS); `size-adjust`/overrides igualam as métricas. LCP depende de descobrir cedo (preload/`fetchpriority`) e baixar poucos bytes.

## Receita genérica
**Hero e imagens:**
```html
<picture>
  <source type="image/avif" srcset="/img/hero-480.avif 480w, /img/hero-960.avif 960w, /img/hero-1600.avif 1600w" sizes="100vw">
  <source type="image/webp" srcset="/img/hero-480.webp 480w, /img/hero-960.webp 960w, /img/hero-1600.webp 1600w" sizes="100vw">
  <img src="/img/hero-960.jpg" width="1600" height="900" alt="Descrição" fetchpriority="high" decoding="async">  <!-- SEM loading=lazy -->
</picture>
<img src="/img/card.webp" width="800" height="512" alt="" loading="lazy" decoding="async" sizes="(min-width:768px) 33vw, 100vw"
     srcset="/img/card-400.webp 400w, /img/card-800.webp 800w">
```
```css
img, video, canvas { max-width:100%; height:auto; display:block; }
.media { aspect-ratio:16/10; background:#111; }            /* placeholder com a proporção final */
.skeleton { aspect-ratio:4/5; }                            /* cards de portfólio carregando */
```
Se o LCP é `background-image` CSS, ele só é descoberto após o CSS: `<link rel="preload" as="image" href="/hero.avif" fetchpriority="high" type="image/avif">`.
**Next:** `<Image src width height priority sizes="…" />` (hero com `priority`; demais lazy por padrão); `images.formats:['image/avif','image/webp']` no `next.config`. **Astro:** `<Image>`/`<Picture>` de `astro:assets`. **HTML puro:** gerar variantes com `sharp`/Squoosh no build.
**Fontes (self-host + fallback métrico):**
```css
@font-face { font-family:"Inter"; src:url("/fonts/inter-latin-var.woff2") format("woff2"); font-weight:100 900;
  font-display:swap; unicode-range:U+0000-00FF,U+0131,U+0152-0153,U+2000-206F; }
/* fallback com métricas da fonte final (valores vêm de @capsizecss/metrics; EXEMPLO ilustrativo) */
@font-face { font-family:"Inter Fallback"; src:local("Arial"); size-adjust:107%; ascent-override:90%; descent-override:22%; line-gap-override:0%; }
:root { --font-sans: "Inter","Inter Fallback",system-ui,sans-serif; }
body { font-family:var(--font-sans); }
```
```html
<link rel="preload" href="/fonts/inter-latin-var.woff2" as="font" type="font/woff2" crossorigin>   <!-- só a fonte crítica; crossorigin obrigatório -->
```
`font-display:swap` (texto aparece já, pode haver troca) ou `optional` (sem troca, pode ficar no fallback em redes lentas). **Next:** `next/font/google` ou `next/font/local` (self-host + `size-adjust` automáticos). **Astro/Vite:** `@fontsource-variable/inter` importando só o subset `latin`. Fonte do sistema (`system-ui`) = 0 KB e 0 CLS.
**Se tiver de usar Google Fonts** (como o site estudado A): `preconnect` + CSS não bloqueante: `<link rel="stylesheet" href="…" media="print" onload="this.media='all'">` + `display=swap`.
**Vídeo/embeds:** `<video muted loop playsinline preload="none" poster="…" width height>`; iframes e players com `aspect-ratio` e facade (ver 19). Vídeo de fundo: acrescente botão de pausa (WCAG 2.2.2), `IntersectionObserver` para pausar fora da tela e respeitar `saveData`/reduced-motion; `autoplay` no HTML ignora reduce, então controle por JS (doc 13 §7A; Corrigido em 2026-10-01).

## Parâmetros recomendados
- Hero: ≤ **100 KB** (landing estática) / ≤ **150 KB** (com animação); nenhuma imagem > 150 KB acima da dobra no mobile; total imagens ≤ 400–700 KB (11 §C). Largura = tamanho exibido × DPR 2.
- AVIF ≈ 50 % menor que JPEG (11 §13). Cards de 110–160 px não devem usar WebP de 60–100 KB (09).
- Fontes: ≤ **2 famílias / ≤ 3 arquivos**, ≤ 60–80 KB total; subset `latin`; variável; preload de 1 arquivo.
- CLS alvo < **0,1** (ideal < 0,05); LCP ≤ 2,5 s.
- `loading="eager"` só no hero/1ª imagem de carrossel (site estudado A, 07 §1.2-G).

## Acessibilidade e reduced-motion
`alt` descritivo em imagem informativa e `alt=""` em decorativa (previews de insights com `alt=""` + `aria-hidden` no site estudado A); `font-size ≥16px`; evitar texto em imagem; `poster` e sem autoplay em reduce (15).

## Performance
Imagens são o maior peso em bytes e o LCP; fontes bloqueiam texto (FOIT/FOUT). Custo de CPU: decodificar AVIF grande é caro em celular fraco: dimensione. 0 KB de JS.

## Armadilhas
- `loading="lazy"` na imagem LCP; esquecer `fetchpriority`; preload de imagem que não é LCP.
- `<img>` sem `width/height` (CLS) ou só `width` em CSS.
- Preload de fonte sem `crossorigin` (baixa 2×); preload de muitos pesos.
- Importar todos os pesos/subsets do Google Fonts (Inter 300–900 no site estudado A, 06 §1).
- Imagens de fim de página baixando cedo (5 JPGs de insights vistos em ~10 s, 06 §1): verifique `loading="lazy"` e `content-visibility`.
- Skeleton com altura diferente do conteúdo real → salto.
- Banner de cookie/anúncio injetado acima do conteúdo: use `position:fixed`.

## Como validar/medir
- Lighthouse: insights `lcp-discovery-insight`, `image-delivery-insight`, `font-display-insight`, `cls-culprits-insight`, `unsized-images`.
- DevTools Performance > Layout Shifts e Rendering > Layout Shift Regions; Network filtrado por Img/Font.
- RUM: `web-vitals/attribution` indica o elemento LCP e a fonte do CLS (11 §1).
- Testar sem cache e com throttling; comparar com `font-display` trocado.

## Checklist
- [ ] Hero: AVIF/WebP, `srcset/sizes`, `width/height`, `fetchpriority="high"`, sem lazy.
- [ ] Demais imagens `loading="lazy" decoding="async"` com dimensões.
- [ ] Sem GIF animado (use `<video>` ou WebM/MP4).
- [ ] Fontes self-host woff2 subset latin; 1 preload com `crossorigin`.
- [ ] `font-display` definido + fallback com `size-adjust`/overrides (ou fonte de sistema).
- [ ] `aspect-ratio`/`min-height` em skeletons, ilhas, embeds.
- [ ] CLS e LCP medidos em lab e campo.

## Estudos de caso
- **Web Star** (06 §1, 07 §1.1, §5): Inter 300–900 via Google Fonts não bloqueante (`media=print onload`), `preconnect`, `display=swap`, 0 `@font-face` locais; `<img width/height loading="lazy" decoding="async">` (insights 800×512, logo 267×80); hero do carrossel `loading="eager"`; reserva de espaço com `aspect-ratio:900/600`, `aspect-[4/5]`, `min-h-[200px]`; CLS lido = 0 (com ressalva de método). 5 JPGs 30–105 KB carregados cedo.
- **Sintetica** (01, 09): sem webfont (pilha do sistema, bom para rede); `next/image fill` + `sizes` + `alt`; sem `images.formats` (AVIF); WebP 60–100 KB em cards de 110–160 px; landing `/seu-site-novo` usa Inter via `next/font`.

## Fontes
01; 02 §2; 06 §1; 07 §1.1, §1.2, §5; 09; 11 §0, §13, A–C; `05_terceiros/repos_ref/capsize/packages/core`.

<!-- indice:inicio (gerado por 04_recursos/ferramentas/gerar-mapa-de-design.mjs; não editar à mão) -->
## Conceitos do índice

O que este tópico realiza ou estuda, em conceitos do índice ([03_conhecimento/design/](../design/README.md)):

- [Textura e padrão](../design/conceitos/04-textura-e-padrao.md) — Design gráfico
- [Tipografia](../design/conceitos/05-tipografia.md) — Design gráfico
- [Ênfase e ponto focal](../design/conceitos/08-enfase-e-ponto-focal.md) — Design gráfico
- [Escala e proporção](../design/conceitos/10-escala-e-proporcao.md) — Design gráfico
- [Velocidade de carga e orçamento de peso (LCP)](../design/conceitos/34-velocidade-de-carga.md) — Qualidade e performance de front-end
- [Estabilidade visual (CLS)](../design/conceitos/36-estabilidade-visual.md) — Qualidade e performance de front-end
- [Identidade e assinatura visual](../design/conceitos/44-identidade-e-assinatura-visual.md) — Branding
- [Imagem, ilustração e iconografia](../design/conceitos/48-imagem-ilustracao-e-iconografia.md) — Branding
<!-- indice:fim -->
