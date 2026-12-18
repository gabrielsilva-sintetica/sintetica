---
name: galaxia-polimento-nivel-spider
description: "Galáxia (/) com o nível do mapa do Spider: câmera 0,5x–400x com superfície por projeto, espaço 1,4x, nomes de tamanho fixo, céu vetorial, controles retráteis, busca, minimapa, link ao Spider, asteroides; no ar em 31/10"
metadata:
  node_type: memory
  type: project
  originSessionId: 71b21911-7ed8-40a9-a544-cd18c8d01d02
  modified: 2026-10-31T03:00:50.489Z
---

Pedido do Gabriel (30/10 noite): "esse nível de zoom e qualidade [do mapa do Spider], manda outro chat fazer para as constelações da página inicial". Feito na branch `claude/galaxia-polimento-9049e4`, empurrada na main; MD em `docs/diario/execucoes/GAL-galaxia-polimento--MD_EXECUCAO.md`, memória longa em `docs/memorias/2026-10-31--claude-code--galaxia-polimento.md`.

- Continua SVG; câmera em ref (`camera.ts` do Spider), nomes por `--inv`, céu em canvas (`ceu.ts`, `CeuVetorial.tsx`), grupos retráteis (`HudDaGalaxia.tsx`, localStorage), busca (`busca-galaxia.ts`), `ESPACO` em `galaxia.ts`, cinturão de asteroides (`CinturaoDeAsteroides.tsx`, `scripts/pecas/asteroides.py`).
- Link de saída `/spider?foco=<slug>`; a volta é do chat do Spider.

**Why:** ele quer legibilidade, espaço entre os núcleos, nada de quadrado preto e todos os botões retráteis.
**How to apply:** ajustar espaço em `ESPACO`; tamanho dos nomes em `--fs` de `galaxia.module.css`; peça nova de arte com alfa por silhueta quando a rocha for escura. Ver também [[galaxia-posicoes-com-porque]] e [[spider-mapa-ao-vivo]].

**Rodada 2 (31/10):** superfície do planeta (`SuperficieDoPlaneta.tsx`, Gemini Pro 2048 px, aparece com o planeta >380 px na tela), nomes desligados por padrão com proximidade, `?foco=`, espaço 1,6; métodos replicáveis para o Spider em `docs/integracoes/metodos-pecas-e-visualizacoes.md`; trabalho dividido com o chat `galaxia-posicoes` (docas/serviços são dele). Textura para máscara: pedir "flat top-down terrain texture, NOT a globe".

**Rodada 3 (31/10, conta nova, no ar em `9368096`):** zoom até 400x ("nível máximo de zooms"); superfícies próprias de K2CON, IOCUS, Áurea, FENSOR e Via Permuta (porquê no descritor), `hd/` 2048 px e close-up em ladrilho (`perto/`) só no planeta sob o centro. Em SVG com escala grande: nada de `<pattern>` (borra), `will-change` só durante o movimento, sem `drop-shadow` herdado nas imagens da superfície, vídeo em `foreignObject` fica por cima (trocar por imagem parada). Memória longa: `docs/memorias/2026-10-31--claude-code--galaxia-zoom-maximo.md`.
