---
name: edwin-cancelar-pedido
description: Edwin ganhou cancelar pedido (estado cancelado, edwin_cancel, rota /cancelar, Descartar na captura); 02/11/2026
metadata:
  type: project
---

Gabriel pediu (02/11) poder cancelar execuções do Edwin; uma gravação de teste do Doiz ficou pausada e guardada. Feito: migration 20261102010000, `POST /v1/painel/edwin/{id}/cancelar` (limpa banco e Storage), botões na tela. Detalhes em docs/memorias/edwin-cancelar-pedido.md.

**Why:** gravação pausada sem saída acumulava lixo.
**How to apply:** pedido novo de cancelar/limpar no Edwin já existe; não recriar. Teste de API com Storage usa servidor falso (tests/edwin.rs).
