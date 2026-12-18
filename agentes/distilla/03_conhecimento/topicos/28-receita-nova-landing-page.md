# Receita ponta a ponta: criar uma landing page de alto nível do zero

**Resumo em 3 linhas**
- Ordem de decisão: briefing -> estrutura de seções -> stack -> tokens -> base.css -> hero -> demais seções -> animações COM orçamento -> a11y -> SEO -> performance -> deploy -> medição. Cada passo aponta o guia detalhado (`NN-nome.md` nesta pasta).
- O visual de alto nível vem de poucas camadas bem feitas (tipografia fluida, ritmo de espaço, 1 cor de marca, 1 easing, um hero em camadas), não de muitas libs.
- Se estourar o orçamento, corte na ordem da seção "O que cortar" (de baixo custo de perda para alto): decoração primeiro, conteúdo e a11y nunca.

## Quando usar / quando NÃO usar
- Use ao iniciar qualquer landing/site de marketing (HTML puro, Next, Vite, Astro). NÃO use para app/dashboard (orçamento e padrões diferem: guia 26 linha "Site/app").
- Se o projeto já existe, use os passos como auditoria (cada passo tem checklist).

## Como funciona (princípio)
Decida de fora para dentro: o que a página precisa provar e converter (conteúdo) -> o esqueleto que o navegador renderiza sem JS (HTML/CSS) -> as melhorias progressivas (animação, interação) -> medição que fecha o ciclo. Efeito sempre opcional: com JS desligado, reduced-motion e rede lenta, a página continua legível e conversível (guias 15, 16, 24).

## Receita genérica (passo a passo)
**Passo 0 - Briefing (30 min).** Responda por escrito: objetivo único de conversão (CTA primário), público e dispositivo dominante (mobile?), 3 provas (cases, números, depoimentos), idiomas, integrações (formulário, WhatsApp, CRM), restrições de marca/legais (LGPD), orçamento de performance (escolha a linha do guia 26). Saída: `brief.md` com CTA, seções e metas LCP/INP/CLS.

**Passo 1 - Estrutura de seções (ritmo).** Esqueleto típico de alta conversão (doc 07 §1.2 mostra o do site estudado A): nav fixa -> hero (promessa + CTA primário + CTA secundário) -> prova rápida (logos/números) -> problema/solução -> como funciona/serviços -> cases -> sobre -> FAQ (respostas no DOM) -> CTA final + formulário -> rodapé. Alterne fundo escuro/claro/cor de marca para ritmo (site estudado A alterna escuro/laranja/escuro, doc 02 §7). Um `h1` único no hero; `h2` por seção; `<main id="main-content">`.

**Passo 2 - Stack e renderização** (guia `01-stack-e-renderizacao.md`). Regra rápida: 1 página, pouco JS -> HTML puro ou Astro; várias páginas com componentes -> Astro/Next SSG; app com estado -> Next/Vite. Garanta HTML pronto no servidor (prerender/SSG), nunca SPA vazia (SEO e LCP, doc 02 §1).

**Passo 3 - Tokens** (`02-design-tokens.md`, `03-tipografia-fluida.md`). `:root` com `--brand`, `--bg/--text/--muted`, `--surface`, `--border`, `--radius`, `--ease-out: cubic-bezier(.16,1,.3,1)`, `--dur`, escala fluida de texto e espaço (fórmula Utopia, doc 10 §2). Uma cor de marca + neutros; cinza para texto secundário; bordas translúcidas finas (doc 03 "O que é igual").

**Passo 4 - base.css** (`04-layout-container-grid-espacamento.md`, `22-organizacao-css.md`). Copie o CSS base do doc 10 §12 (reset + tokens fluidos + `.container` + `.grid-auto` + `.stack` + `.switcher` + container query + snap + reduced-motion; 4,6 KB raw / ~2 KB gz; testado só em Chromium) e declare `@layer reset, tokens, layout, components, utilities;`. Troque cores pelas da marca; escolha 1 convenção de nomes.

**Passo 5 - Esqueleto HTML sem efeitos.** Todas as seções com conteúdo real, imagens com `width/height`, links reais, formulário nativo (guia 23). Veja a página sem JS e sem animação: precisa estar boa. Só depois acrescente classes de efeito.
```html
<!doctype html><html lang="pt-BR"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<script>document.documentElement.classList.add('js')</script>            <!-- guias 21/24: flag + tema anti-flash aqui -->
<title>Promessa clara | Marca</title><meta name="description" content="...">
<link rel="stylesheet" href="/css/main.css">
</head><body>
<a class="skip" href="#main-content">Pular para o conteúdo</a>
<header>...nav (guia 06)...</header>
<main id="main-content">...seções...</main><footer>...</footer>
</body></html>
```

**Passo 6 - Nav/header** (`06-nav-header-menu-mobile.md`): fixa, fundo vidro só após `scrollY>50`, menu mobile real (botão `aria-expanded`, Esc fecha, alvo >= 44 px), âncoras com `scroll-margin-top`, `aria-current`.

**Passo 7 - Hero** (`11-hero-aneis-orbitas-coreografia.md`, `12-globo-webgl.md`). Camadas, do barato ao caro: (1) tipografia grande `clamp()` + 2 CTAs; (2) glow `radial-gradient` + máscara; (3) anéis/linhas SVG com entrada escalonada por CSS (`transition-delay` .14/.23/.32 s); (4) wordmark com traço; (5) canvas de pontos reativo (só `hover:hover`, pausa fora da vista); (6) órbitas/nós só >= 1200 px. Entre em (4)-(6) apenas com orçamento sobrando. LCP do hero deve ser texto ou imagem sem `lazy`, nunca esperar JS (doc 07 §1.4: o `opacity:0` no wrapper do site estudado A é o contraexemplo).

**Passo 8 - Demais seções.** Reveal por 1 IntersectionObserver + `.reveal` (`07-scroll-reveal.md`); marquee/blur-reveal em CSS (`14-animacoes-css-marquee-blur-reveal.md`); diagramas/mockups/cases (`25-diagramas-svg-e-mockups.md`); seção sticky/scroll-linked só se houver narrativa (`27-libs-vs-css-puro.md` para a escolha CSS vs lib); abaixo da dobra use `.cv-auto` com `contain-intrinsic-size` realista (doc 03); componentes pesados lazy por viewport.

**Passo 9 - Animações com orçamento.** Some o que cada efeito custa (tabela do guia 27) e compare com a linha escolhida no guia 26 (ex.: landing com animação: JS <= 90 KB, animação <= 30 KB lazy). Regras: só `transform/opacity`; um easing; durações 0,3-1,2 s; reduced-motion em camadas (`15-reduced-motion.md`); pausar canvas/rAF fora do viewport e aba oculta; sem preloader (guia 24); transição de página só se valer (`13-transicoes-de-pagina.md`).

**Passo 10 - Acessibilidade** (`16-acessibilidade-base.md`): landmarks, skip-link no idioma da página, foco visível, contraste AA nos dois temas (guia 21), alvos >= 44 px, formulário completo (guia 23), carrossel/marquee com pausa, zoom livre.

**Passo 11 - SEO** (`20-seo-metadata-jsonld-sitemap.md`): `title`/description únicos, canonical, OG/Twitter, JSON-LD (`Organization`/`WebSite`), sitemap + robots, `hreflang` e idioma na URL se multi-idioma (guia 21), FAQ em HTML real, headings coerentes.

**Passo 12 - Performance** (`17-performance-carga-codesplitting.md`, `18-imagens-fontes-cls.md`, `19-terceiros-consent-analytics.md`): hero AVIF/WebP com `fetchpriority="high"`; fontes self-hosted woff2 subset latin (<= 2 famílias; ou pilha do sistema como o site estudado B) com fallback ajustado; CSS <= 25 KB gz; terceiros só após consentimento/idle; sem `@import` encadeado.

**Passo 13 - Deploy.** Brotli/gzip, HTTP/2+, cache imutável com hash (`max-age=31536000, immutable`) nos assets, HTML com revalidação, CDN, `Cache-Control: private` em uploads (guia 23), cabeçalhos de segurança (`nosniff`, HSTS, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`, COOP: presentes e medidos no kit Next; **CSP** fica de fora do kit porque exige nonce por requisição e o nonce força renderização dinâmica, ver doc 14; rode `npm audit`: no kit Next 15.5.x o aviso é o `postcss` embutido no Next, cuja correção é Next 16 = quebra de versão, reavalie ao atualizar), redirecionamentos canônicos (www/sem www, https), 404 customizado com `metadata`, `robots`/`sitemap` publicados.

**Passo 14 - Medição** (`26-medicao-lighthouse-webvitals-orcamento.md`): Lighthouse mobile x5 (mediana), `size-limit`/`--budget-path` no CI, web-vitals em campo; então percorra `29-checklist-qa-final.md` e registre limitações.

**Ordem de decisão (resumo)**: conteúdo > semântica/a11y > SEO > LCP/CLS > tipografia/espaço > hero > reveals > interação > efeitos de luxo. Se um passo posterior ameaçar o anterior, o posterior perde.

## Parâmetros recomendados
- Estrutura: 7-10 seções; 1 `h1`; 1 CTA primário repetido 3x (hero, meio, final).
- Orçamento (guia 26): landing estática <= 600 KB total, LCP <= 2,0 s; com animação <= 1,0 MB, LCP <= 2,5 s, INP <= 200 ms, CLS <= 0,1.
- Breakpoints mínimos (doc 07 §2.4 e doc 01): 1024 (grids 2->1), 900/768 (nav hambúrguer), 480 (CTAs em coluna); preferir `clamp()`/`auto-fit`/container queries a mais breakpoints (guia 05).
- Reveal: 0,8-1,1 s, `translateY` 24-40 px, easing `cubic-bezier(.16,1,.3,1)`, `rootMargin -60px` a `-10%`, `once` (docs 07 §3.14, 01).

## Acessibilidade e reduced-motion
Teste cada passo com JS off, reduced-motion e só teclado antes de avançar. Reduced-motion: Lenis (se houver) desligado, hero com estado final (`is-static`), marquee/carrossel parados, traços já desenhados, transição de página desligada (docs 07 §2.5, §3.4).

## Performance
Custo típico da receita enxuta: HTML <= 30 KB, CSS ~10-20 KB gz, JS 0-15 KB (reveal + menu + formulário) + animações lazy <= 30 KB, hero <= 100-150 KB. Referência de contraste: site estudado B First Load ~103-112 kB (doc 01); site estudado A ~1,03 MB e 597 KB gz de JS (doc 06).

## O que cortar se estourar o orçamento (nesta ordem)
1. Overlay de ruído/grão, blur pesado (`backdrop-filter`/`filter:blur`) e sombras grandes.
2. Órbitas/nós do hero e wordmark animado.
3. Canvas reativo -> `radial-gradient` estático.
4. Globo/WebGL -> imagem/SVG estático.
5. Smooth scroll (Lenis) e scroll-linked via lib -> CSS ou nada.
6. Libs de animação -> IntersectionObserver + CSS (guia 27).
7. Fonte web -> pilha do sistema.
8. Terceiros (chat, pixels) -> idle/interação ou remover.
9. Imagens: reduzir dimensões/qualidade, AVIF.
Nunca cortar: conteúdo, contraste, foco, labels, reduced-motion, SEO básico.

## Armadilhas
- Começar pelos efeitos e deixar conteúdo/SEO para o fim. Copiar código de terceiros literalmente (a pasta de código bruto estudado é só estudo, ver README da raiz).
- Esconder conteúdo atrás de JS (preloader, `opacity:0` inicial) (guia 24).
- Muitos breakpoints por dispositivo; `100vh` em vez de `dvh/svh`; `overflow-x:hidden` de tapa-buraco (guia 04).
- Chunks "lazy" que baixam sozinhos 3 s após o load (doc 06) sem ganho: lazy de verdade é por viewport/interação.
- `content-visibility` com placeholder de altura errada (scrollHeight instável).
- Não registrar a medição base e depois não saber se piorou.

## Como validar/medir
Sequência: `view-source` (conteúdo no HTML?), JS off, reduced-motion, 320/375/768/1024/1440/1920, teclado, Lighthouse mobile, web-vitals; tudo detalhado em `29-checklist-qa-final.md`.

## Checklist
- [ ] Briefing com CTA único e orçamento de performance escolhidos.
- [ ] Seções e headings definidos; HTML completo funciona sem CSS/JS de efeito.
- [ ] Tokens + base.css aplicados; 1 convenção de nomes; `@layer`.
- [ ] Nav com menu mobile acessível; skip-link; zoom livre.
- [ ] Hero com LCP sem dependência de JS; efeitos em camadas opcionais.
- [ ] Reveals por 1 observer; reduced-motion em camadas.
- [ ] Formulário completo (guia 23); terceiros com consentimento (guia 19).
- [ ] SEO técnico completo; idioma por URL se multi-idioma.
- [ ] Orçamento medido e travado no CI; checklist final (guia 29) percorrido.

## Estudos de caso
- **Web Star** (docs 02, 06, 07): ordem real da home: hero -> sticky 250vh -> globo -> "seis atos" -> portfólio laranja -> marquee -> sobre -> serviços -> CTA diagnóstico -> insights -> FAQ -> footer; efeito alto (canvas, anéis, globo, Lenis) pago com ~1 MB/597 KB gz de JS e mitigado por split/lazy; pré-render para SEO.
- **Sintetica** (docs 01, 09): 7 seções (Hero, Purpose, Solutions, Systems, Agent, Media, Contact), CSS autoral e pouco JS; lacunas: menu mobile, zoom, conteúdo sem JS, preloader, SEO (lista priorizada em doc 03 "O que vale adotar").

## Fontes
Docs: 01, 02, 03, 06, 07 §1/§2/§3, 09, 10 §2/§12, 11 §B/§C. Guias: 01-27 desta pasta (nomes citados acima), 29 e 30.

Corrigido em 2026-10-01: o passo 13 dizia "[NÃO CONFIRMADO] CSP"; agora distingue cabeçalhos medidos no kit Next (sem CSP) de CSP completa (exige nonce => renderização dinâmica, doc 14) e cita o aviso de `npm audit` (postcss do Next 15.5.x, correção = Next 16).

<!-- indice:inicio (gerado por 04_recursos/ferramentas/gerar-mapa-de-design.mjs; não editar à mão) -->
## Conceitos do índice

O que este tópico realiza ou estuda, em conceitos do índice ([03_conhecimento/design/](../design/README.md)):

- [Espaço negativo e figura/fundo](../design/conceitos/03-espaco-negativo.md) — Design gráfico
- [Ênfase e ponto focal](../design/conceitos/08-enfase-e-ponto-focal.md) — Design gráfico
- [Movimento (direção do olhar)](../design/conceitos/09-movimento.md) — Design gráfico
- [Ritmo e repetição](../design/conceitos/12-ritmo-e-repeticao.md) — Design gráfico
- [Equilíbrio, simetria e assimetria](../design/conceitos/13-equilibrio.md) — Design gráfico
- [Hierarquia](../design/conceitos/14-hierarquia.md) — Design gráfico
- [Processo de design e brief](../design/conceitos/16-processo-e-brief.md) — Processo (transversal)
- [Primeira dobra e herói](../design/conceitos/19-primeira-dobra-e-heroi.md) — Layout e composição de página
- [Estrutura e sequência de seções](../design/conceitos/20-estrutura-e-sequencia-de-secoes.md) — Layout e composição de página
- [Velocidade de carga e orçamento de peso (LCP)](../design/conceitos/34-velocidade-de-carga.md) — Qualidade e performance de front-end
- [Voz e tom](../design/conceitos/45-voz-e-tom.md) — Branding
- [Título que diz o trabalho](../design/conceitos/49-titulo-que-diz-o-trabalho.md) — Copywriting aplicado
- [Especificidade: número, data, custo](../design/conceitos/50-especificidade.md) — Copywriting aplicado
- [Objeção e resposta](../design/conceitos/53-objecao-e-resposta.md) — Copywriting aplicado
- [Texto escaneável e legível](../design/conceitos/54-texto-escaneavel.md) — Copywriting aplicado
- [Ordem do argumento](../design/conceitos/55-ordem-do-argumento.md) — Conversão e posicionamento
- [Chamada para ação](../design/conceitos/56-chamada-para-acao.md) — Conversão e posicionamento
- [Prova e confiança](../design/conceitos/57-prova-e-confianca.md) — Conversão e posicionamento
- [Preço e ancoragem](../design/conceitos/58-preco-e-ancoragem.md) — Conversão e posicionamento
- [Coerência de destino (anúncio → página)](../design/conceitos/60-coerencia-de-destino.md) — Conversão e posicionamento
- [Pesquisa e teste com usuários](../design/conceitos/63-pesquisa-e-teste-com-usuarios.md) — Processo (transversal)
<!-- indice:fim -->
