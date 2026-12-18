# Índice de `04_recursos/starter_kit/nextjs/app/`

> [Índice mestre](../../../../INDICE_MESTRE.md) · [pasta acima](../INDICE.md)
> Gerado por `04_recursos/ferramentas/gerar-indices.mjs` em 2026-12-17. Nesta pasta: 9 arquivo(s) e 1 pasta(s). Total recursivo: 12 arquivo(s).

## O que é esta pasta

Pasta `04_recursos/starter_kit/nextjs/app/`. O README desta pasta diz: 04_recursos/starter_kit/nextjs/app — rotas e layout (App Router) ([README.md](README.md)).

## Subpastas

| Pasta | Arquivos (recursivo) | Índice |
|---|---:|---|
| [api/](api/INDICE.md) | 3 | [INDICE](api/INDICE.md) |

## Arquivos desta pasta

| Arquivo | Tipo | Tamanho | O que é |
|---|---|---:|---|
| [globals.css](globals.css) | css | 6.6 KB | Estilos globais do kit Next.js: camadas, tokens fluidos, reset, layout e movimento reduzido. É o primeiro a ser importado. |
| [icon.svg](icon.svg) | vetor SVG | 193 B | gráfico vetorial |
| [layout.tsx](layout.tsx) | script JS | 2.8 KB | Metadados globais (guia 20). metadataBase vem da env: og:image, canonical e twitter:image |
| [opengraph-image.tsx](opengraph-image.tsx) | script JS | 1.2 KB | Imagem OG 1200x630 gerada no build (sem arquivo binário no repo). Troque por public/og.jpg se preferir arte pronta: |
| [page.tsx](page.tsx) | script JS | 634 B | Página estática (SSG): todo o conteúdo está no HTML. Ordem de seções: ver guia 28, passo 1. |
| [README.md](README.md) | documento | 1.5 KB | 04_recursos/starter_kit/nextjs/app — rotas e layout (App Router) |
| [robots.ts](robots.ts) | script JS | 480 B | Em produção libera tudo exceto /api/. Em preview/staging defina ALLOW_INDEXING=0 para bloquear. |
| [sitemap.ts](sitemap.ts) | script JS | 627 B | Só URLs canônicas, indexáveis e com 200 (guia 20). Rotas vêm de lib/site.ts. |
| [twitter-image.tsx](twitter-image.tsx) | script JS | 133 B | Reaproveita a imagem do Open Graph para o card do Twitter/X. |

