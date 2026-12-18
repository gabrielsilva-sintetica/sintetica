---
name: feedback-cursor-so-pela-cli
description: Cursor só pela CLI agent (executor-vps motor cursor); nunca criar Cloud Agent nem testar pela API
metadata:
  type: feedback
---

Gabriel (01/11, irritado): o Cloud Agent do Cursor NÃO precisa de API; é para usar a CLI `agent`. Já falou mil vezes. Nunca tentar criar agente por `POST /v1/agents`, nunca "testar a API".

**Why:** a API cobra saldo pré-pago zerado e ele já decidiu o caminho. **How to apply:** usar o motor `cursor` do executor-vps (tipos cursor-leitura/plano/codigo, queda cursor-2 → cursor-1 → Claude Code) ou follow-up em agente existente. Também não ficar repetindo "não testado": testar. Gravado em `processo/07` (orientação cursor-so-pela-cli). Ver [[cursor-cli-garantia]], [[feedback-nenhuma-compra-de-api]].
