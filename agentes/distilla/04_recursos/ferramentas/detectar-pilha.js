// Detector de pilha e componentes de alto nível de uma página (cole no console, rode num navegador de verdade ou
// mande pelo javascript_tool do navegador embutido). Só lê o DOM, o CSSOM e variáveis globais: não clica, não envia
// nada, não muda a página. Saída: objeto com o que foi reconhecido e as "pistas" de onde veio cada reconhecimento,
// para depois procurar o repositório, a documentação ou o vídeo que ensina a construir aquilo (METODO §8, passo 6).
//
// Uso no repositório: copie o conteúdo da IIFE abaixo para o javascript_tool (ou para o console) em cada site estudado.
(() => {
  const w = window, d = document, html = d.documentElement.outerHTML.slice(0, 400000);
  const has = (re) => re.test(html);
  const srcs = [...d.scripts].map((s) => s.src).filter(Boolean);
  const hosts = [...new Set(srcs.map((s) => { try { return new URL(s).host.replace(/^www\./, ''); } catch { return ''; } }))].filter(Boolean);
  const imgs = [...d.images].map((i) => i.currentSrc || i.src).filter(Boolean);
  const imgHosts = [...new Set(imgs.map((s) => { try { return new URL(s).host; } catch { return ''; } }))].filter(Boolean).slice(0, 6);
  const meta = (n) => d.querySelector(`meta[name="${n}"]`)?.content || '';
  const achou = {};
  const marca = (grupo, nome, pista) => { (achou[grupo] ??= []).push(`${nome} (${pista})`); };

  // Frameworks e geradores
  if (w.__NEXT_DATA__ || d.getElementById('__next') || has(/\/_next\/static\//)) marca('framework', 'Next.js', has(/self\.__next_f/) ? 'App Router' : '_next/static');
  if (w.__NUXT__ || w.$nuxt || d.getElementById('__nuxt') || has(/\/_nuxt\//)) marca('framework', 'Nuxt (Vue)', '_nuxt');
  if (d.querySelector('[ng-version]')) marca('framework', 'Angular', 'ng-version=' + d.querySelector('[ng-version]').getAttribute('ng-version'));
  if (w.__remixContext || has(/__remixManifest|window\.__reactRouter/)) marca('framework', 'Remix / React Router', 'manifest');
  if (has(/astro-island|data-astro-cid/)) marca('framework', 'Astro', 'astro-island');
  if (has(/data-svelte-h|__sveltekit/)) marca('framework', 'SvelteKit', 'svelte');
  if (has(/gatsby-/)) marca('framework', 'Gatsby', 'gatsby-');
  if (w.React || d.querySelector('[data-reactroot]') || [...d.querySelectorAll('body *')].slice(0, 400).some((e) => Object.keys(e).some((k) => k.startsWith('__reactFiber')))) marca('framework', 'React', 'fiber/root');
  if (w.__VUE__ || d.querySelector('[data-v-app]') || has(/data-v-[0-9a-f]{8}/)) marca('framework', 'Vue', 'data-v-');
  if (w.jQuery) marca('biblioteca', 'jQuery', w.jQuery.fn?.jquery || 'global');
  if (w.Alpine || has(/x-data=/)) marca('biblioteca', 'Alpine.js', 'x-data');
  if (w.htmx || has(/hx-(get|post)=/)) marca('biblioteca', 'htmx', 'hx-*');
  const gen = meta('generator'); if (gen) marca('framework', 'generator', gen.slice(0, 40));

  // Plataformas de comércio e CMS
  if (w.Shopify || has(/cdn\.shopify\.com/)) marca('plataforma', 'Shopify', 'cdn.shopify.com');
  if (has(/demandware|\/on\/demandware\.store|dw\/image/)) marca('plataforma', 'Salesforce Commerce Cloud (Demandware)', 'demandware');
  if (has(/\/etc\.clientlibs\/|cq5dam|\/content\/dam\//)) marca('plataforma', 'Adobe Experience Manager', 'clientlibs/cq5dam');
  if (has(/vtex|vteximg|vtexassets/)) marca('plataforma', 'VTEX', 'vtex');
  if (has(/Magento|\/static\/version\d+\/frontend\//)) marca('plataforma', 'Magento/Adobe Commerce', 'static/version/frontend');
  if (has(/wp-content|wp-includes/)) marca('plataforma', 'WordPress', 'wp-content');
  if (has(/ctfassets\.net/)) marca('cms', 'Contentful', 'ctfassets.net');
  if (has(/cdn\.sanity\.io/)) marca('cms', 'Sanity', 'cdn.sanity.io');
  if (has(/storyblok/)) marca('cms', 'Storyblok', 'storyblok');
  if (has(/prismic\.io/)) marca('cms', 'Prismic', 'prismic');
  if (has(/data-wf-site|webflow\.com/)) marca('plataforma', 'Webflow', 'data-wf-site');
  if (has(/framerusercontent|data-framer/)) marca('plataforma', 'Framer', 'framerusercontent');
  if (has(/squarespace/)) marca('plataforma', 'Squarespace', 'squarespace');

  // Imagem e mídia
  for (const [re, n] of [[/scene7\.com/, 'Adobe Scene7'], [/cloudinary/, 'Cloudinary'], [/imgix/, 'imgix'], [/akamaized|akamaihd/, 'Akamai'], [/cloudfront\.net/, 'CloudFront'], [/fastly/, 'Fastly'], [/mux\.com/, 'Mux (vídeo)'], [/vimeo/, 'Vimeo'], [/youtube(-nocookie)?\.com\/embed/, 'YouTube embed']]) if (has(re)) marca('midia', n, 'URL');
  if (w.videojs || [...d.fonts].some((f) => /VideoJS/.test(f.family))) marca('midia', 'Video.js', 'global/fonte');
  if (d.querySelector('picture source[type="image/avif"]')) marca('midia', '<picture> com AVIF', 'source');
  if (d.querySelector('img[fetchpriority="high"]')) marca('midia', 'fetchpriority=high no herói', 'img');

  // Movimento e interação
  if (w.gsap || w.TweenMax) marca('movimento', 'GSAP', w.gsap?.version || 'global');
  if (w.ScrollTrigger) marca('movimento', 'GSAP ScrollTrigger', 'global');
  if (w.Lenis || d.documentElement.classList.contains('lenis')) marca('movimento', 'Lenis (rolagem suave)', 'html.lenis');
  if (w.LocomotiveScroll || has(/data-scroll-container/)) marca('movimento', 'Locomotive Scroll', 'data-scroll');
  if (has(/data-barba=/)) marca('movimento', 'Barba.js', 'data-barba');
  if (d.getElementById('swup') || w.Swup) marca('movimento', 'Swup', '#swup');
  if (w.lottie || w.bodymovin || d.querySelector('lottie-player,dotlottie-player,dotlottie-wc')) marca('movimento', 'Lottie', 'player');
  if (w.rive || d.querySelector('canvas[data-rive]')) marca('movimento', 'Rive', 'runtime');
  if (w.THREE || has(/three(\.module)?(\.min)?\.js/)) marca('movimento', 'Three.js', 'global/script');
  if ([...d.querySelectorAll('canvas')].length) marca('movimento', `canvas ×${d.querySelectorAll('canvas').length}`, 'DOM');
  if (has(/framer-motion|data-framer-appear/)) marca('movimento', 'Framer Motion / Motion', 'atributo');
  for (const [sel, n] of [['.swiper,.swiper-container', 'Swiper'], ['.slick-slider', 'Slick (jQuery)'], ['.splide', 'Splide'], ['.flickity-enabled', 'Flickity'], ['.glide', 'Glide'], ['.embla', 'Embla'], ['.keen-slider', 'Keen Slider'], ['.owl-carousel', 'Owl Carousel']]) if (d.querySelector(sel)) marca('componente', `carrossel ${n}`, sel);
  if (d.querySelector('.pswp,[data-pswp-src]')) marca('componente', 'PhotoSwipe (galeria)', '.pswp');

  // Consentimento, métricas, testes
  for (const [re, n] of [[/onetrust|optanon/i, 'OneTrust'], [/cookiebot/i, 'Cookiebot'], [/didomi/i, 'Didomi'], [/usercentrics/i, 'Usercentrics'], [/trustarc/i, 'TrustArc'], [/googletagmanager/, 'Google Tag Manager'], [/google-analytics|gtag\/js/, 'Google Analytics'], [/hotjar/, 'Hotjar'], [/contentsquare/, 'Contentsquare'], [/optimizely/, 'Optimizely'], [/dynatrace|ruxit/, 'Dynatrace'], [/newrelic|nr-data/, 'New Relic'], [/segment\.(com|io)/, 'Segment'], [/datadoghq|dd-rum/, 'Datadog RUM'], [/sentry/, 'Sentry'], [/akam\/|_abck|bm-verify/, 'Akamai Bot Manager'], [/challenges\.cloudflare|cf-chl/, 'Cloudflare challenge'], [/px-cdn|perimeterx|_px/, 'HUMAN/PerimeterX']]) if (has(re) || srcs.some((s) => re.test(s))) marca('terceiros', n, 'script/HTML');

  // Componentes de alto nível (pelo DOM e ARIA)
  const comp = [];
  if (d.querySelector('dialog,[role=dialog],[aria-modal=true]')) comp.push('diálogo/modal');
  if (d.querySelector('[aria-roledescription=carousel],[aria-roledescription=slide]') || achou.componente) comp.push('carrossel');
  if (d.querySelector('[role=tablist]')) comp.push('abas');
  if (d.querySelector('details') ) comp.push(`<details> ×${d.querySelectorAll('details').length}`);
  if (d.querySelector('[aria-expanded]')) comp.push(`expansíveis ×${d.querySelectorAll('[aria-expanded]').length}`);
  if (d.querySelector('nav [aria-haspopup],nav [aria-controls]') && d.querySelectorAll('nav a').length > 40) comp.push('mega menu');
  if (d.querySelector('input[type=search],[role=search],form[action*=search i]')) comp.push('busca');
  if (d.querySelector('video')) comp.push(`vídeo ×${d.querySelectorAll('video').length}`);
  if (/country|pa[ií]s|region|locale/i.test(d.body.innerText.slice(0, 20000)) && d.querySelector('select,[aria-haspopup=listbox],[aria-haspopup=dialog]')) comp.push('seletor de país/idioma');
  if (d.querySelector('form input[type=email]')) comp.push('newsletter/e-mail');
  const ce = [...new Set([...d.querySelectorAll('*')].map((e) => e.localName).filter((n) => n.includes('-')))].slice(0, 12);
  if (ce.length) marca('web components', ce.join(', '), 'tags com hífen');

  // Organização dos scripts e do HTML
  const org = {
    scripts: srcs.length, inline: [...d.scripts].filter((s) => !s.src).length, modulos: [...d.scripts].filter((s) => s.type === 'module').length,
    hostsDeScript: hosts.slice(0, 10), hostsDeImagem: imgHosts,
    preload: d.querySelectorAll('link[rel=preload]').length, preconnect: [...d.querySelectorAll('link[rel=preconnect]')].map((l) => l.href.replace(/^https?:\/\//, '')).slice(0, 5),
    jsonLd: [...d.querySelectorAll('script[type="application/ld+json"]')].map((s) => { try { const j = JSON.parse(s.textContent); return [].concat(j['@type'] || (j['@graph'] || []).map((g) => g['@type'])).join('/'); } catch { return '?'; } }).slice(0, 5),
    tamanhoHtmlKB: Math.round(d.documentElement.outerHTML.length / 1024), nos: d.getElementsByTagName('*').length,
  };
  // Sinais de página (acessibilidade, imagem principal, tipografia, movimento) — os mesmos das rodadas 6 e 7
  const T = (e) => (e.innerText || e.textContent || '').trim().replace(/\s+/g, ' ');
  const pular = [...d.querySelectorAll('a')].find((a) => /pular|skip|ir para o conte|aller au contenu|zum inhalt/i.test(T(a)));
  const alvo = pular?.getAttribute('href') || '';
  const midia = [...d.querySelectorAll('img,video')].filter((e) => { const r = e.getBoundingClientRect(); return r.top < innerHeight && r.bottom > 0 && r.width > 200; })
    .sort((a, b) => { const A = a.getBoundingClientRect(), B = b.getBoundingClientRect(); return B.width * B.height - A.width * A.height; })[0];
  let rm = 0, vt = 0, tl = 0, bal = 0;
  const anda = (regras) => { for (const r of regras) { const t = r.cssText || ''; if (r.media && /reduced-motion/.test(r.media.mediaText)) rm++; if (/@view-transition|view-transition-name/.test(t)) vt++; if (/animation-timeline/.test(t)) tl++; if (/text-wrap:\s*(balance|pretty)/.test(t)) bal++; if (r.cssRules) anda(r.cssRules); } };
  for (const s of d.styleSheets) { try { anda(s.cssRules); } catch {} }
  const pagina = {
    lang: d.documentElement.lang, h1: [...d.querySelectorAll('h1')].map((h) => T(h).slice(0, 60)),
    landmarks: `main ${d.querySelectorAll('main,[role=main]').length} · nav ${d.querySelectorAll('nav,[role=navigation]').length} · header ${d.querySelectorAll('header,[role=banner]').length} · footer ${d.querySelectorAll('footer,[role=contentinfo]').length}`,
    pular: pular ? `${T(pular).slice(0, 30)} → ${alvo} ${alvo.startsWith('#') && d.getElementById(alvo.slice(1)) ? '✓' : '✗'}` : '—',
    heroi: midia ? `${midia.tagName} ${Math.round(midia.getBoundingClientRect().width)}×${Math.round(midia.getBoundingClientRect().height)} loading=${midia.getAttribute('loading')} fetchpriority=${midia.getAttribute('fetchpriority')} alt=${JSON.stringify(midia.getAttribute('alt'))} autoplay=${!!midia.autoplay}` : '—',
    fontes: [...new Set([...d.fonts].filter((f) => f.status === 'loaded').map((f) => f.family.replace(/"/g, '')))].slice(0, 6),
    css: { reducedMotion: rm, viewTransition: vt, animationTimeline: tl, textWrapBalance: bal },
    videoAutoplay: d.querySelectorAll('video[autoplay]').length, imagens: d.images.length, semAlt: [...d.images].filter((i) => !i.hasAttribute('alt')).length, lazy: d.querySelectorAll('img[loading=lazy]').length,
    camposSemRotulo: [...d.querySelectorAll('input:not([type=hidden]),select,textarea')].filter((i) => i.getClientRects().length && !(i.labels && i.labels.length) && !i.getAttribute('aria-label') && !i.getAttribute('aria-labelledby')).length,
  };
  return { url: location.host + location.pathname, titulo: d.title.slice(0, 60), pagina, achou, componentes: comp, org };
})();
