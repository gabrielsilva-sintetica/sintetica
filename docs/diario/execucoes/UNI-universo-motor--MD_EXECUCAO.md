# UNI — Universo: motor compartilhado e a rota `/universo`

Branch `claude/universo-motor-2e8d36` (worktree `universo-motor-2e8d36`). Pedido do Gabriel (31/10/2026): uma página só com todos os ambientes criativos num mundo contínuo, viagem por zoom, arrasto e clique, conexões 100% lógicas e verdadeiras. Visão e mapa dos chats: `UNI-universo-visao-e-chats.md`. Contrato: `docs/integracoes/universo.md`.

## Decisões (e por quê)
| Tema | Decisão |
|---|---|
| Como é o "mundo contínuo" | Cada ambiente continua com a própria câmera e o próprio desenho (a galáxia é SVG, o mapa é canvas); o Universo hospeda um por camada e **lê a câmera de quem está na tela**. Quando um portal enche a tela, a câmera atravessa: o destino já nasce enquadrado no mesmo dado e a cena (escala e opacidade em volta do portal, mais um véu de nebulosa) é contínua. Não reescrevi nenhum ambiente |
| Portais | Só onde o dado existe nos dois lados (`montarPortais`): projeto (planeta/estação ↔ cluster) e agente (`agente:spider` ↔ estação do Spider no fim da teia). Fora (a) e dentro (b): zoom para dentro entra, zoom para fora do quadro de tudo volta |
| Histerese | entra com o raio a 36% do menor lado, chega com 40%, sai abaixo de 0,8 × o quadro de tudo, volta com 25%: nunca atravessa duas vezes seguidas; pausa de 0,9 s |
| Galáxia | patch aditivo de ~60 linhas em `GalaxiaDaFrota.tsx` (handle por `forwardRef`), avisado ao chat GAL; os links `/spider?foco=` dela são interceptados por fora |
| Transições | o Universo chama `definirEstado` de `lib/viagem` (HUD, sons e `sintetica:viagem` acompanham) e dispara `universo:viajar` e `universo:aproximando`; `data-viagem`, `--aproximacao` e `--viagem` no palco |
| Peças | `portal-anel` e `nebulosa-passagem`, geradas aqui no Gemini Pro (prompts no método PromptLens), alfa por `scripts/pecas/universo.py` |

## Tópicos
- [x] 1. Ler MDs, mapa do Spider e galáxia; combinar contrato com o chat da galáxia.
- [x] 2. Motor: `lib/universo/` (câmera movida com re-export, Retratil, tipos, portais, viagem), testes.
- [x] 3. Mapa do Spider como ambiente (handle, `embutida`, `aoViajarPara`, estação do Spider = `agente:spider`).
- [x] 4. Galáxia como ambiente (handle).
- [x] 5. Rota `/universo`, item no menu, menu retrátil, foco por `?foco=` e `?ambiente=`.
- [x] 6. Peças de arte (anel do portal, nebulosa de passagem).
- [x] 7. Contrato `docs/integracoes/universo.md`.
- [ ] 8. Publicar e conferir no ar em 1440 e 375 (ver "Estado").
- [ ] 9. Memória em `docs/memorias/`.

## Estado
(atualizado ao fim)

## Para quem continuar
- Ambiente novo: `docs/integracoes/universo.md` §8.
- Testes: `apps/painel/tests/unit/universo.test.ts`.
- Pré-existentes no typecheck (não são do Universo): `ditado`, `layout.tsx` (VegaMarca), `vega-pagina`, `SubagenteCard`, `CinturaoDeAsteroides` (`loading`).
