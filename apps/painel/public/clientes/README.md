# public/clientes — peças visuais diretas da seção Clientes

Ativos estáticos servidos em `/clientes/*`.

## Pastas
- `acoes/` — 10 ícones-ilustração (WebP 512×512 RGBA com alfa tratado) das seis ações do Vega na gaveta do negócio (`NegocioSheet.tsx`) e das quatro faixas do Radar do CRM (`RadarDoCrm.tsx`), aplicados por `features/clientes/pecas/Icones.tsx`.

## Conexões
- Componentes: `apps/painel/features/clientes/pecas/Icones.tsx`, `NegocioSheet.tsx`, `RadarDoCrm.tsx`.
- Descritor: `assets-src/clientes/acoes-vega-e-radar.json`.
- Testes: `apps/painel/tests/unit/clientes-pecas.test.tsx`.
