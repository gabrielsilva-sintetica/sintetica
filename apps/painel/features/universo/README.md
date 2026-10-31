# `features/universo/` — a página `/universo`

Todos os ambientes criativos num só mundo: a galáxia da frota e o mapa do Spider, ligados por portais reais. Contrato: `docs/integracoes/universo.md`; motor: `lib/universo/`.

| Arquivo | O que faz |
|---|---|
| `UniversoPagina.tsx` | a rota: junta os dados (frota, teia, logs, casos, tarefas, carteira), lê `?ambiente=` e `?foco=` |
| `Universo.tsx` | o palco: hospeda uma camada por ambiente, lê a câmera de quem está na tela a cada quadro, decide e roda a travessia (entrar, sair, saltar), menu retrátil, cartão de foco do portal, eventos para quem anima |
| `ambientes.tsx` | o único arquivo que importa a galáxia |
| `universo.module.css` | palco, camadas, brilho, anel do portal, véu da passagem, menu e foco |

Peças: `public/painel/universo/` (`portal-anel.webp`, `nebulosa-passagem.webp`, alfa de verdade, `scripts/pecas/universo.py`).
Conexões: `app/(painel)/universo/page.tsx`; `lib/viagem` (`definirEstado`, ambientes, sons); `features/spider/mapa/MapaDoSpider.tsx` (handle, `embutida`, `aoViajarPara`); `features/agentes/frota/GalaxiaDaFrota.tsx` (handle).
