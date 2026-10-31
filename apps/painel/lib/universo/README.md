# `lib/universo/` — o motor compartilhado dos ambientes criativos

Contrato completo: `docs/integracoes/universo.md`. Aqui só há conta pura e componentes sem dado de tela (nada importa `features/`).

| Arquivo | O que faz |
|---|---|
| `camera.ts` | a câmera (mundo ↔ tela, zoom sob o ponteiro, arrastar, enquadrar, voo suave `aproximar`, `rampa`); veio de `features/spider/mapa/camera.ts`, que agora só repassa |
| `Retratil.tsx` + `retratil.module.css` | grupo de controles que recolhe, estado lembrado em `localStorage` (prefixo e classes por tela); o do mapa é um invólucro com o prefixo antigo |
| `tipos.ts` | `AmbienteHandle`, `ChaveDeDado`, `Portal`, `AMBIENTES`, nomes e tipos dos eventos de viagem (`universo:viajar`, `universo:aproximando`) |
| `portais.ts` | `montarPortais`: só onde o dado existe nos dois ambientes; `portaisDoAmbiente`, `portalDoDado` |
| `viagem.ts` | os limites da travessia (36% para entrar, 14% do menor lado para sair…), `aproximacaoDoAmbiente`, `deveSair`, `cenaDaViagem` (a coreografia) |

Testes: `tests/unit/universo.test.ts`. A página que usa tudo isto: `features/universo/`.
