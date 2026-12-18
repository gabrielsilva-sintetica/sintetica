# 04_recursos/starter_kit/nextjs/app — rotas e layout (App Router)

> Sobe para: [kit Next.js](../README.md). Este arquivo não vira rota (o App Router só lê `page`, `layout`, `route` etc.).

| Item | O que é | Quando ler ou usar |
|---|---|---|
| [layout.tsx](layout.tsx) | layout raiz: importa `globals.css`, metadados e o script inline de tema | ao mudar `<head>`, fonte ou tema inicial |
| [page.tsx](page.tsx) | página estática (SSG) com as seções na ordem do [tópico 28](../../../../03_conhecimento/topicos/28-receita-nova-landing-page.md), passo 1 | ao reordenar ou trocar seções |
| [globals.css](globals.css) | camadas (`@layer`), tokens fluidos, reset, layout e movimento reduzido | ao rebrandear (tokens) ou ajustar o piso |
| [icon.svg](icon.svg) | favicon em SVG | ao trocar a marca |
| [opengraph-image.tsx](opengraph-image.tsx) | imagem OG 1200×630 gerada no build | ao mudar o compartilhamento |
| [twitter-image.tsx](twitter-image.tsx) | reaproveita a imagem OG para o card do X | — |
| [robots.ts](robots.ts) | libera tudo menos `/api/`; `ALLOW_INDEXING=0` bloqueia em preview | antes de publicar |
| [sitemap.ts](sitemap.ts) | só URLs canônicas, indexáveis e com 200 (rotas de `lib/site.ts`) | ao criar rota |
| [api/](api/README.md) | rotas de servidor | formulário de contato |

**Conexões:** usa `../components/`, `../lib/` e `../styles/`. Conceitos: [46 — Sistema de design](../../../../03_conhecimento/design/conceitos/46-sistema-de-design.md)
(tokens em `globals.css`); guias 20 (SEO) e 21 (tema) em `03_conhecimento/topicos/`.
