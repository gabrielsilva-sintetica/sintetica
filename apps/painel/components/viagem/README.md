# `components/viagem/` — transição do shell, dobra e HUD

| Arquivo | Para quê |
|---|---|
| `ViagemDoShell.tsx` | montado em `app/(painel)/layout.tsx`: intercepta links internos (View Transition entre páginas, prefetch ao pairar, barra de carga), registra `viajar` e encena a dobra no canvas por cima da tela |
| `HudDeAmbientes.tsx` | bússola de ambientes no meio da borda esquerda, retrátil (guardada no aparelho), sem texto fixo (nome só ao pairar), ponto pulsante quando há `?foco=`; atalhos Alt+1…3 (viaja) e Alt+H (recolhe) |
| `viagem.css` | animações da View Transition (barra lateral e topo ficam parados), barra de carga, véu da dobra, HUD e versão de movimento reduzido |

Sons: `viagemParte`, `viagemCruza`, `viagemChega`, `ambienteGalaxia|Spider|Universo`, `hudAbre|hudFecha` em `lib/sons.ts`. Contrato: `lib/viagem/README.md`. Peças: `scripts/pecas/viagem.py`.
