# `apps/painel/components/pecas/` — peças visuais geradas por IA, prontas para qualquer tela

| Arquivo | Para quê |
|---|---|
| `catalogo.ts` | catálogo único (`PECAS`, `peca(id)`, tipo `PecaVisual`): imagem parada, loop, quem gerou cada uma, marcas do Vega embutidas. **Peça nova entra só aqui** e a tela passa a usar sem mexer em componente |
| `PecaVisual.tsx` | `PecaNoSvg` (a peça dentro de um SVG: loop WebM com alfa quando existe e o movimento é permitido, imagem parada no resto, `parada` força a imagem) e `useMovimentoReduzidoDoNavegador`; cada vídeo se pausa sozinho fora da tela |

Produção das peças (GPT → Grok / Antigravity → scripts → catálogo): `docs/integracoes/pecas-visuais.md`.

## Conexões
Usado por `features/agentes/frota/GalaxiaDaFrota.tsx`. Arquivos em `public/painel/galaxia/`; descritores em `assets-src/galaxia/`; teste em `tests/unit/pecas-visuais.test.tsx`.
