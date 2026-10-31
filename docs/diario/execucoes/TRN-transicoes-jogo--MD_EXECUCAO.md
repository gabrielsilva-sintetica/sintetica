# TRN — Transições de software e videogame (MD de execução)

Pedido do Gabriel (31/10/2026): painel com cara de software/videogame, transições entre páginas e ambientes, som e HUD; "usa os workers, gera todo elemento, upscaling máximo, funcionalidades reais e transições limpas". Visão: `UNI-universo-visao-e-chats.md`.

## Feito
1. **Páginas:** `components/viagem/ViagemDoShell.tsx` intercepta links internos, usa View Transition (barra lateral, topo e barra do celular ficam parados; o conteúdo dobra; o rótulo do menu viaja até o título), prefetch ao pairar, barra de carga em segmentos. Sem a API: entrada com esmaecer e blur; com movimento reduzido: só esmaecer.
2. **Viagem entre ambientes:** `lib/viagem/` com `viajar({de, para, foco})`, ouvintes e a dobra em canvas (60 fps: menos estrelas e dpr limitado no celular). A viagem Spider → galáxia do mapa usa `viajar`.
3. **Sons (lib/sons.ts):** `viagemParte`, `viagemCruza`, `viagemChega`, `ambienteGalaxia/Spider/Universo` (um toque na chegada, sem loop), `hudAbre/hudFecha`. Respeitam chave e volume. `SonsDaPlataforma` não toca o salto de rota durante uma viagem.
4. **HUD:** bússola retrátil de ambientes, sem texto fixo; Alt+1…3 e Alt+H.
5. **Arte (Gemini Pro, 2048 px, alfa de verdade por `scripts/pecas/viagem.py`):** `public/painel/viagem/tunel.webp` e `moldura.webp`; originais em `C:\dev\_painel_assets_originais\viagem\`.

## Contrato com os outros chats
Universo: `AMBIENTES` em `lib/viagem/ambientes.ts` (`universo.pronto` vira true com a rota) e `viajar` para cruzar portais. Galáxia: `viajar({de:'galaxia', para:'spider', foco})`.

## Estado
Ver o final deste arquivo para a conferência no ar.
