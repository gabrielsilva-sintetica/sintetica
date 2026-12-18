---
id: encontrabilidade
titulo: "Encontrabilidade: SEO técnico e superfície para agentes"
familia: qualidade
grupo: superficie
pergunta: "um buscador, um leitor de tela e um agente de IA conseguem ler, entender e citar esta página sem rodar JS?"
estado: pronto
revisado: 2026-10-28
fontes:
  - "Google Search Central, JavaScript SEO basics (atualizado 2026-03-04), developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics — 2026-10-28"
  - "Google Search Central, Influencing your title links (atualizado 2025-12-10), developers.google.com/search/docs/appearance/title-link — 2026-10-28"
  - "llmstxt.org, The /llms.txt file (J. Howard, 2024-09-03; v2 2026-08-10) — 2026-10-28"
  - "tópico 20 (metadata, JSON-LD, sitemap, robots, hreflang) — 2026-10-01"
  - "doc 14 §4 (SEO técnico em Next sem dependência; schema-dts) — 2026-10-01"
  - "doc 31 R10 (acessibilidade não é fator direto de ranking, mas torna o site rastreável por buscadores e IA) — 2026-10-24"
  - "tópico 36 passo 10 (llms.txt e versão Markdown: Vercel Shop, Baymard, Growth.Design) — 2026-10-23"
  - "medição própria: medir-qualidade-layout.py na VM do Colab, h1 no HTML entregue e texto sem JS em 14 páginas — 2026-10-28"
medidas:
  - "título e h1 no HTML entregue; 1 <title> único por URL | curl, medir-qualidade-layout.py | Google JS SEO basics"
  - "100% da navegação em <a href> com URL real (sem #/rota) | grep, Lighthouse SEO | Google JS SEO basics"
  - "páginas privadas com noindex ou fora do sitemap: 100% | curl -I, robots.txt | tópico 20"
  - "/llms.txt presente e válido (H1 + resumo + seções de links) em site com documentação ou catálogo público | curl | llmstxt.org"
topicos: [20, 01, 16]
docs: [14, 31, 25]
repos: [next-sitemap, schema-dts, pagefind, astro-paper]
vm: []
ferramentas: [medir-qualidade-layout.py, conferir-links.mjs]
toolkits: [pesquisa-na-vm]
starter_kit: [nextjs]
links: [agentes-mcp-e-ferramentas.md]
mcp: [chrome-devtools-mcp]
conceitos: [fronteira-cliente-servidor, melhoria-progressiva, semantica-e-nomes, hierarquia]
tensoes: []
---

# 43 — Encontrabilidade: SEO técnico e superfície para agentes

## Em uma frase
A página se explica no próprio HTML — título único, um `h1`, links reais, dados estruturados verdadeiros, status HTTP
certo — e, quando há muito conteúdo público, oferece também um mapa em texto (`/llms.txt`, versões `.md`) para agentes.

## Quando importa e quando não usar
- Importa em toda página pública: landing, loja, artigo, documentação, perfil, preço.
- Sinais: HTML entregue vazio; rotas com `#/`; título igual em todas as páginas; `og:image` com domínio fixo no código;
  `/admin` indexado; idioma só em `localStorage`.
- Painel atrás de login não precisa de SEO: precisa de `noindex` e de não vazar no sitemap.

## O que a evidência diz
- [LIDO 2026-10-28: Google, JavaScript SEO basics] O Googlebot rastreia, põe toda página 200 na fila de renderização
  (Chromium sem interface) e indexa o HTML renderizado; só descobre links `<a href>`; rotas por fragmento (`#/produto`)
  não resolvem; recomenda renderizar no servidor ou pré-renderizar porque "nem todo robô roda JS"; canonical de
  preferência no HTML; `noindex` pode fazer o Google pular a renderização.
- [LIDO 2026-10-28: Google, Title links] Um `<title>` por página, descritivo e conciso, único, sem repetir palavra-chave;
  o Google não fixa limite de caracteres — o título é cortado conforme a largura do aparelho.
- [LIDO 2026-10-28: llmstxt.org] `/llms.txt` em Markdown: H1 obrigatório, resumo em citação, seções H2 com listas de links;
  seção "Optional" para o que pode ser pulado; versão `.md` de cada página útil; descoberta por
  `rel="alternate" type="text/markdown"`.
- [LIDO 2026-10-01: tópico 20] Base: `title`/`description` únicos, `canonical`, Open Graph com URL absoluta de uma variável,
  `hreflang` recíproco, JSON-LD `@graph` coerente com o que está na página, sitemap e robots coerentes, `noindex` no
  privado. O "≤ 60 caracteres" do tópico 20 é prática, não regra do Google (errata no merge).
- [LIDO 2026-10-24: doc 31 R10, legenda] Acessibilidade não é fator direto de ranking (Mueller, 2022), mas HTML
  semântico, `alt`, link que diz o destino e cabeçalhos tornam o site mais fácil de rastrear — por buscadores e por IA.

## Regras de decisão
- **Conteúdo principal, `<title>` e `h1` no HTML entregue** (servidor ou pré-render), não só depois do JS (Google, JS SEO
  basics; tópico 01).
- **100% da navegação em `<a href>` com URL real**; 0 rotas por `#/` (Google, JS SEO basics).
- **1 `<title>` único por URL**, com a marca curta no início ou no fim; sem limite fixo, mas a informação que decide
  vem nas primeiras palavras (Google, title links).
- **Status HTTP verdadeiro**: 404 para o que não existe, 401 atrás de login, 301 para o que mudou (Google, JS SEO basics).
- **Privado com `noindex` e fora do sitemap: 100%** (tópico 20).
- **JSON-LD só com o que aparece na página** (tópico 20).
- **Site com ≥ 20 páginas públicas de referência (docs, catálogo, artigos) → `/llms.txt` + `.md`** [INFERÊNCIA 2026-10-28:
  o limiar de 20 é desta frente; o formato é do llmstxt.org], só com conteúdo público (tópico 36 passo 10).

## Como vira interface
```html
<title>Planos e preços — Marca</title>
<meta name="description" content="…">
<link rel="canonical" href="https://exemplo.com/precos">
<link rel="alternate" type="text/markdown" href="/precos.md">
<script type="application/ld+json" nonce="…">{"@context":"https://schema.org","@graph":[…]}</script>
```
- Next: `generateMetadata`, `app/sitemap.ts`, `app/robots.ts`, `metadataBase` de variável de ambiente (doc 14 §4).

## Tokens e componentes
- Configuração única do site (`site.url`, nome, idiomas) alimenta metadata, OG, sitemap e `llms.txt` — nunca domínio
  repetido em arquivos.
- Peças: [tópico 20](../../topicos/20-seo-metadata-jsonld-sitemap.md), [tópico 01](../../topicos/01-stack-e-renderizacao.md);
  `04_recursos/ferramentas/conferir-links.mjs` (links e `llms.txt`), `04_recursos/ferramentas/medir-qualidade-layout.py` (`h1` no HTML cru, texto
  sem JS); `04_recursos/toolkits/pesquisa-na-vm` (`links`: status, `llms.txt`, robôs de IA); `04_recursos/starter_kit/nextjs` (metadata e OG
  testados); referências **não clonadas nesta máquina**: [next-sitemap](https://github.com/iamvishnusankar/next-sitemap),
  [schema-dts](https://github.com/google/schema-dts) (JSON-LD tipado), [pagefind](https://github.com/Pagefind/pagefind)
  (busca estática que também é superfície de texto).

## Piso técnico
- Mesmo HTML para pessoa e robô; nada de conteúdo só para robô.
- `lang` certo; `hreflang` recíproco; URL por idioma.
- JSON-LD inline com nonce ou hash na CSP ([42](42-seguranca-e-terceiros.md)).

## Evidência de mercado
- [MEDIDO 2026-10-28: medir-qualidade-layout.py na VM] `h1` presente no HTML entregue (antes de JS) em 12 das 13
  marcas com página comparável; a BBC não tem `h1` na página inicial (manchetes em `h2`/`h3`). Texto visível sem JS: de 10.407 caracteres (Stripe) a 284 (IBM, cujo HTML traz o `h1` e quase nada além) e
  33 (Airbnb na variante servida à VM).
- [LIDO 2026-10-28: Google Search Central] O próprio Google recomenda servidor ou pré-render e links `<a href>`.
- [LIDO 2026-10-28: Next.js docs] A documentação da Vercel/Next publica `/docs/llms.txt` e versões `.md` (o índice
  aparece no fim de cada página lida em 2026-10-28).
- [OBSERVADO 2026-10-23: tópico 36 passo 10; doc 25 §5.11] Vercel Shop, Baymard, Growth.Design e Really Good Emails com
  `llms.txt` ou Markdown.

## Como medir
1. `curl -s <url> | grep -E "<title>|<h1|canonical|ld\+json"`: tudo no HTML cru.
2. Lighthouse SEO; Rich Results Test; Search Console (cobertura).
3. `curl -I` em sitemap, robots e uma rota privada (deve ter `noindex` ou 401).
4. `curl -s <url>/llms.txt` e validar o formato (H1, citação, H2 com links).

## Treino
1. Audite 5 URLs de um site: título, `h1`, canonical, status, JSON-LD; entregue a tabela e as correções.
2. Escreva o `/llms.txt` de uma documentação pública com 3 seções e "Optional".
3. Converta uma navegação SPA com `#/` para rotas reais e mostre os links no HTML cru.

## Tensões e erros comuns
- Título bonito × título que diz o trabalho (ver conceito de título na família copy, a ligar no merge).
- JSON-LD com avaliação que não está na página; `og:image` ilegível; domínio fixo em 4 arquivos (tópico 20).
- `noindex` removido por JS (não funciona como esperado).

## Onde aplicar
- **Landing:** HTML estático com título, `h1`, OG e JSON-LD `Organization`/`Product`.
- **Loja:** `Product` com preço e disponibilidade verdadeiros; filtros com URL canônica.
- **SaaS/painel:** área logada com `noindex`; site público e docs com `llms.txt`.
- **App web:** rotas reais, status corretos, versão `.md` das páginas de ajuda.

<!-- ligacoes:inicio (gerado por 04_recursos/ferramentas/gerar-mapa-de-design.mjs; não editar à mão) -->
## Ligações (gerado)

- **Tópicos:** [20](../../topicos/20-seo-metadata-jsonld-sitemap.md) · [01](../../topicos/01-stack-e-renderizacao.md) · [16](../../topicos/16-acessibilidade-base.md)
- **Docs:** [14](../../../02_estudos/04_repositorios/14_lacunas_repos_seguranca_seo_tooling.md) · [31](../../../02_estudos/05_videos-ux/31_rodada8_videos.md) · [25](../../../02_estudos/07_rodadas-5-a-8/25_rodada5_repos_links_sites_apps.md)
- **Clones (`05_terceiros/repos_ref/`, fora do Git):** [next-sitemap](https://github.com/iamvishnusankar/next-sitemap) · [schema-dts](https://github.com/google/schema-dts) · [pagefind](https://github.com/Pagefind/pagefind) · [astro-paper](https://github.com/satnaing/astro-paper)
- **Ferramentas:** [medir-qualidade-layout.py](../../../04_recursos/ferramentas/medir-qualidade-layout.py) · [conferir-links.mjs](../../../04_recursos/ferramentas/conferir-links.mjs)
- **Toolkits:** [pesquisa-na-vm](../../../04_recursos/toolkits/pesquisa-na-vm)
- **Kits de partida:** [nextjs](../../../04_recursos/starter_kit/nextjs)
- **Links:** [agentes-mcp-e-ferramentas.md](../../../04_recursos/links/agentes-mcp-e-ferramentas.md)
- **MCPs:** [chrome-devtools-mcp](../../../04_recursos/mcp/catalogo.md)
- **Vizinhos:** [Fronteira cliente/servidor e modo de renderização](37-fronteira-cliente-servidor.md) · [Melhoria progressiva](38-melhoria-progressiva.md) · [Acessibilidade: semântica, estrutura e nomes](39-semantica-e-nomes.md) · [Hierarquia](14-hierarquia.md)
- **Quem aponta para cá:** [Hierarquia](14-hierarquia.md) · [Fronteira cliente/servidor e modo de renderização](37-fronteira-cliente-servidor.md) · [Melhoria progressiva](38-melhoria-progressiva.md) · [Acessibilidade: semântica, estrutura e nomes](39-semantica-e-nomes.md)
<!-- ligacoes:fim -->
