# `public/painel/som/pilula/` — peça da pílula da trilha (`ControleDaTrilha`)

Peça gerada na faixa Antigravity / Gemini (prompt em linha única nos 8 blocos do PromptLens, passada por upscaling e refinamento de microdetalhe HUD no Gemini antes de entrar na tela) e tratada por `scripts/pecas/pilula_trilha.py`. Aplicada em `apps/painel/components/sons/trilha.module.css` (`ControleDaTrilha` em `apps/painel/components/sons/Trilha.tsx`).

| Arquivo | Dimensão | O que é |
|---|---|---|
| `pilula.webp` | `512×128` | Cápsula de vidro fumê de painel de nave com equalizador interno em 5 barras, fundo transparente e alfa real (`RGBA`) |
| `pilula.png` | `512×128` | Versão PNG `RGBA` com alfa real na resolução-alvo `512×128` |
| `pilula-2x.webp` | `1024×256` | Versão `@2x` retina extraída do upscale Gemini |
| `pilula-luz.webp` | `512×128` | Máscara aditiva da borda especular HUD, circuitos internos e 5 barras para tingimento por área via `--cor-da-area` |

Descritor com os prompts literais: `assets-src/som/pilula.json`.
