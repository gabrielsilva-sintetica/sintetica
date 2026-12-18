# Escolher stack e modo de renderização (HTML estático, SSG/prerender, SSR/RSC, SPA, ilhas)

**Resumo em 3 linhas**
1. O modo de renderização decide o que o usuário (e o Google) enxerga ANTES de qualquer JS rodar: isso governa LCP, SEO e TBT/INP.
2. Para landing/site de marca, o padrão ganhador é "HTML pronto + o mínimo de JS": estático/SSG/RSC, com interatividade em ilhas.
3. O custo dominante não é a lib "leve vs. mais leve", e sim o framework (React ≈ 69 KB gz) + hidratação + terceiros (ver 11 §0).

## Quando usar / quando NÃO usar
| Modo | Use quando | Evite quando |
|---|---|---|
| **HTML/CSS/JS puro** | Landing de 1 página, poucas microinterações | Muitas rotas com estado compartilhado/CMS |
| **SSG / prerender** (Astro, Next `generateStaticParams`, Vite + prerender) | Conteúdo que muda pouco; SEO importa | Conteúdo por usuário em tempo real |
| **SSR / RSC** (Next App Router) | Dados por requisição, mas ainda quer HTML pronto | Hospedagem estática sem runtime Node |
| **SPA pura** (Vite + react-router sem prerender) | App atrás de login (painel) | Landing/SEO: HTML inicial vazio |
| **Ilhas** (Astro, ou IO + `import()`) | Página estática com 1–3 widgets interativos | App onde quase tudo é interativo |

## Como funciona (princípio)
- HTML já preenchido = o navegador pinta texto/imagem sem esperar bundle (LCP) e o crawler lê o conteúdo.
- Hidratação = o framework refaz a árvore no cliente para anexar eventos; custa CPU em celular médio.
- Server Components (RSC) não enviam JS do componente; só o que tem `'use client'` é hidratado.
- Ilha = só o widget interativo carrega/hidrata, na hora certa (visível, idle, hover). Runtime de ilhas do Astro ≈ 1,7 KB gz + 214 B por diretiva `client:visible` (11 §4).
- Progressive enhancement: o conteúdo existe em HTML; JS é melhoria. Se JS falha, nada some.

## Receita genérica
### 1. Conteúdo sempre visível sem JS (qualquer stack)
```html
<!doctype html>
<html lang="pt-BR">
<head>
  <script>document.documentElement.classList.add('js')</script> <!-- 1ª coisa do <head> -->
  <style>
    /* só esconde SE o JS vai revelar depois */
    .js .reveal { opacity: 0; transform: translateY(24px); }
    .js .reveal.is-visible { opacity: 1; transform: none; transition: opacity .9s var(--ease-fluid), transform .9s var(--ease-fluid); }
  </style>
  <noscript><style>.reveal{opacity:1!important;transform:none!important}</style></noscript>
</head>
```
### 2. Ilha "visível" em HTML puro (~0,3 KB; equivale a `client:visible`, 11 §14)
```html
<section data-island="/js/carousel.js" style="min-height:420px"> <!-- reserva altura: sem CLS -->
<script type="module">
const io = new IntersectionObserver((es) => es.forEach(e => {
  if (!e.isIntersecting) return;
  io.unobserve(e.target);
  import(e.target.dataset.island).then(m => m.default(e.target));
}), { rootMargin: '200px' });
document.querySelectorAll('[data-island]').forEach(el => io.observe(el));
</script>
```
Variantes: idle `requestIdleCallback(() => import('/js/x.js'), {timeout: 3000})`; 1ª interação `['pointerdown','keydown','scroll'].forEach(t => addEventListener(t, load, {once:true, passive:true}))`.
### 3. Astro
`<Carousel client:visible={{rootMargin:'200px'}} />` (React/Preact/Solid como ilha). Páginas sem ilha = 0 KB de JS.
### 4. Next.js (App Router)
- `layout.tsx` e seções = Server Components. `'use client'` só em: menu, observer de reveal, Lenis, canvas, Motion.
- Pesado abaixo da dobra: `next/dynamic(() => import('./Globe'), { ssr:false })` dentro de um Client Component, acionado por IO.
- `<html suppressHydrationWarning>` se aplicar tema por script inline antes da pintura (04 §7).
### 5. Vite + React
Use prerender por rota (HTML com `data-ssr-route`), `React.lazy` por seção abaixo da dobra e `modulepreload` dos vendors. Sem prerender o HTML inicial é vazio (ruim para SEO/LCP).

## Parâmetros recomendados
- Orçamento transferido, 1ª carga mobile (11 §C): landing estática JS ≤ 30 KB (ideal 0–15), CSS ≤ 15 KB, total ≤ 600 KB; landing com animação JS ≤ 90 KB (animação ≤ 30 KB, lazy pós-idle), total ≤ 1,0 MB; app Next/React JS ≤ 170 KB.
- Metas de campo p75 (landing estática): LCP ≤ 2,0 s, INP ≤ 150 ms, CLS ≤ 0,05, TBT ≤ 100 ms.
- `rootMargin` de ilha: 200 px (Astro) até 2200 px para canvas pesado (12 §3).
- Pesos medidos gz: preact 4,6 KB · solid 4,3 KB · react+react-dom 68,9 KB · alpine 19,9 KB · htmx 16,8 KB (11 §0).

## Acessibilidade e reduced-motion
- Conteúdo em HTML antes da hidratação serve leitores de tela e SEO; controles devem degradar (link real, `<details>`, form nativo).
- Fallback estático acessível para versão rica (site estudado A: `<ol>` crawlável substituída por canvas, 12 §3).
- Ilhas de movimento (canvas, globo) não devem montar em `prefers-reduced-motion` ou devem desenhar 1 frame estático (08 resumo).

## Performance
- JS custa 3–10x mais que imagem por KB na main thread (11 §C). Meça `unused-javascript` no Lighthouse.
- Nunca `loading="lazy"` na imagem do LCP; reserve altura (`aspect-ratio`, `min-height`) para ilhas e fallbacks.
- Terceiros (GTM, pixel, chat) após consentimento/idle; lazy real do que só o chat usa (06: `vendor-markdown` 196 KB gz carregado na home só por causa do ChatWidget).

## Armadilhas
- `opacity:0` no SSR sem classe `js`: se o JS falhar/demorar, a página fica em branco e o LCP depende de JS (site estudado B 01; site estudado A wrapper `opacity:0`, 07 §1.4).
- "Lazy de componente" ≠ "lazy por scroll": chunks de seção podem baixar ~3 s após o load sem rolar (06 §1 Fase B).
- `client:visible` em elemento acima da dobra hidrata na hora (11 §4).
- Placeholder de altura errada + `content-visibility` faz `scrollHeight` oscilar (06; ver tópico de performance).
- Estado compartilhado entre ilhas exige store externo; props de ilha precisam ser serializáveis.

## Como validar/medir
- Desligue JS no DevTools: o conteúdo principal precisa aparecer e ser legível.
- `curl -s URL | head` (ou "view-source"): o texto do h1/seções está no HTML?
- Lighthouse 3–5x (mediana), `--budget-path`; RUM com `web-vitals` (3,1 KB gz) e `sendBeacon` (11 §1, §11).
- Network: some KB de JS transferido e compare com o orçamento; `size-limit` no CI (11 §12).

## Checklist
- [ ] h1 e texto principal presentes no HTML inicial (sem depender de JS).
- [ ] Classe `js` no `<html>` antes de qualquer regra que esconda conteúdo; `<noscript>` com fallback.
- [ ] Só os componentes com efeito/observer são Client Component / ilha.
- [ ] Widgets abaixo da dobra carregam por IO/idle com altura reservada.
- [ ] Terceiros só após consentimento ou idle.
- [ ] JS total dentro do orçamento da categoria da página.
- [ ] Imagem do LCP sem lazy, com `width/height` e `fetchpriority="high"`.
- [ ] Teste com JS desligado e com CPU 4x mais lenta.

## Estudos de caso
- **Sintetica**: Next 15 App Router, Server Components por padrão, `'use client'` só em 5 componentes de UI; First Load ~103–112 kB; sem libs de UI/animação (01). Fraqueza: `.reveal`/preloader escondem conteúdo até o JS (09, dívida alta nº 3); sugestão de classe `js` (03).
- **Web Star**: Vite + React SPA com prerender por rota (`data-ssr-route`, `hydrateRoot` só se a rota bater), 111 chunks lazy, vendors separados + `modulepreload` (07 §3.1, §5). Medido: 50 requests, ~1,03 MB, JS ~597 KB gz (06 §1). Boa prática: lista `<ol>` estática substituída por canvas ao chegar a 2200 px (12 §3). Fraqueza: HTML sai com `opacity:0` no wrapper de página (07 §1.4).

## Fontes
Docs locais: 01, 03, 06 §1, 07 §1.4/§3.1/§5, 08 (resumo Next 15), 09, 11 §0/§4/§14/§C, 12 §3. Repos: `05_terceiros/repos_ref/astro` (client/visible.ts, astro-island.ts), `05_terceiros/repos_ref/preact`, `05_terceiros/repos_ref/solid`, `05_terceiros/repos_ref/qwik`.

<!-- indice:inicio (gerado por 04_recursos/ferramentas/gerar-mapa-de-design.mjs; não editar à mão) -->
## Conceitos do índice

O que este tópico realiza ou estuda, em conceitos do índice ([03_conhecimento/design/](../design/README.md)):

- [Fronteira cliente/servidor e modo de renderização](../design/conceitos/37-fronteira-cliente-servidor.md) — Qualidade e performance de front-end
- [Melhoria progressiva (sem JS obrigatório)](../design/conceitos/38-melhoria-progressiva.md) — Qualidade e performance de front-end
- [Encontrabilidade: SEO técnico e superfície para agentes](../design/conceitos/43-encontrabilidade.md) — Qualidade e performance de front-end
<!-- indice:fim -->
