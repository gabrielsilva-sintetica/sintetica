# 12 — Web Star: lacunas do doc 07 resolvidas (chunks lazy baixados e lidos)

Baixados em `05_terceiros/webstar_raw/assets/` (JS/CSS públicos, só leitura): `VennDiagramSection`, `JourneyGlobeSection` (+css),
`cobe-globe`, `DeferredBrickSystems`, `landing-page` (css), `InsightsSection`, `FaqSection`, `CookieConsent`, `ChatWidget`.
Tudo abaixo é [FATO] lido no código, salvo onde marcado.

## 1. Seção "pinned" Venn: o scroll **dirige** a animação (corrige o 06)
```
<section ref style="height:250vh">             // pai alto
  <motion.div class="sticky top-0 h-screen overflow-hidden" style={{opacity: fadeOut}}>
const {scrollYProgress: p} = useScroll({ target: ref, offset: ["start end","end start"] })
pathLength  = useTransform(p,[.10,.40],[0,1])        // círculos se "desenham"
circleOp    = useTransform(p,[.08,.20],[0,1])
labelOp     = useTransform(p,[.15,.30],[0,1]);  blur = useTransform(p,[.15,.30],[12,0]) -> `blur(${v}px)`
glowOp      = useTransform(p,[.30,.45],[0,1])
hintOp      = useTransform(p,[.40,.50,.65,.75],[0,1,1,0])     // "deslize" aparece e some
fadeOut     = useTransform(p,[.75,.88],[1,0])                 // sai ao fim
scale       = useTransform(p,[.10,.35],[.85,1])
```
Todos com `{clamp:true}`. O SVG tem `viewBox 0 0 900 600`, dois círculos `r=220` em `cx = 450 ± 130`.
**Por que o 06 não viu mudança:** o agente leu *atributos* dos círculos; o Motion escreve `style` (`stroke-dasharray`
via `pathLength`, `opacity`, `filter`) e sua amostragem de scroll pode ter ficado fora das faixas `.10–.88`.
Resolução: o código prova scroll-linked; o teste de runtime foi inconclusivo, não negativo.
Padrão reutilizável: **pai alto + filho sticky + `useScroll({target, offset})` + `useTransform` por faixas** →
desenhar traços (`pathLength`), revelar texto com blur, escalar, e desvanecer no fim.

## 2. Globo (cobe) — opções reais
Dados: 8 cidades (`[lat,lng]`), arcos da sede para as demais, rótulos por idioma. Config:
```
dark:1, baseColor:[.105,.09,.082], markerColor/arcColor:[.965,.47,.114], glowColor:[.16,.052,.014],
mapBrightness:5.4, markerSize:.019, markerElevation:.009, arcWidth:.26, arcHeight:.17,
speed:.00065, emptyHemisphereSpeedMultiplier:3.4, theta:.34, initialPhi:-.35, diffuse:1.42, mapSamples:12000
```
Wrapper próprio (`cobe-globe`, ~20 KB): pointer drag com inércia (phi=dx/300, theta=dy/1000, decaimento `.95^t`),
clamp de `theta ∈ [-.4,.4]` com retorno suave, **throttle de FPS (24 no mobile, 30 no desktop)**, `mapSamples`
limitado a 9000 no mobile, pausa por `visibilityState`, giro **3,4× mais rápido quando o hemisfério visível está
"vazio" (sem países)**, `devicePixelRatio` configurável, `opacity:.72`. Lição: limitar FPS e amostras no mobile.

## 3. "Seis atos" — carregamento adiado por IntersectionObserver
`DeferredBrickSystems`: renderiza primeiro uma **lista `<ol>` estática e acessível** (`disciplines-outline`, 6 itens
com título, descrição e link); só quando o sentinela chega a `rootMargin:"2200px 0px"` troca por
`React.lazy(BrickSystemsSection)` dentro de `<Suspense fallback={<lista estática>}>`. É a mesma estratégia
de *progressive enhancement*: o conteúdo existe em HTML; o canvas rico entra como melhoria. (Explica os saltos de
`scrollHeight`: o placeholder tem altura diferente do componente final.)

## 4. Cookie consent
Primeira visita: banner aparece após **2 s** (`setTimeout`); visita seguinte: lê escolha e chama
`gtag('consent','update',{analytics_storage, ad_storage, ad_user_data, ad_personalization})` sem mostrar nada.
Três categorias (essencial travada, analytics, marketing) e três ações (aceitar tudo, recusar opcionais, salvar
seleção). Respeita `env(safe-area-inset-bottom)`; some em `print` e em `/admin`. Estado exposto como atributo
`data-cookie-banner-open` no `<html>` (para outros componentes, ex.: chat, se afastarem).

## 5. Métricas com `whileInView`
Cada métrica: `initial: reduced ? false : {opacity:0,y:18}`, `whileInView`, `viewport:{once:true, amount:.6}`,
`delay: i*0.1`, ease `[.16,1,.3,1]`. Com `useReducedMotion()` → `initial:false` e `duration:0`.

## 6. Padrões extras vistos no JS da seção globo
- Marcadores com **CSS anchor positioning** para rótulos (ver 07).
- Mobile (`≤700px`): globo passa para baixo do texto (`order`), `width:min(112vw, 26rem)`.
- Desktop: `.journey-globe__visual{width:clamp(32rem,46vw,42rem)}`.

## Pendente
`landing-page-g1HDVVi7.css` (95 KB), `InsightsSection`, `FaqSection`, `ChatWidget` foram baixados mas não
destrinchados aqui; o 07 já cobre a estrutura geral. Se for necessário: `grep -o` por `disciplines-outline`,
`insights__`, `faq__` no CSS.

<!-- indice:inicio (gerado por 04_recursos/ferramentas/gerar-mapa-de-design.mjs; não editar à mão) -->
## Conceitos do índice

O que este doc realiza ou estuda, em conceitos do índice ([03_conhecimento/design/](../../03_conhecimento/design/README.md)):

- [Velocidade de carga e orçamento de peso (LCP)](../../03_conhecimento/design/conceitos/34-velocidade-de-carga.md) — Qualidade e performance de front-end
- [Fronteira cliente/servidor e modo de renderização](../../03_conhecimento/design/conceitos/37-fronteira-cliente-servidor.md) — Qualidade e performance de front-end
<!-- indice:fim -->
