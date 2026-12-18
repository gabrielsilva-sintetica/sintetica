---
name: feedback-publicar-pelo-push
description: Interface do painel publica sozinha com push na main (Vercel ligada ao GitHub); não rodar deploy-web.sh nem deixar deploy em segundo plano
metadata:
  type: feedback
---

Para publicar a interface do painel, basta push na `main`: a Vercel (projeto `sintetica-painel`) constrói pelo GitHub. Não usar `infra/deploy-web.sh` nem tarefa em segundo plano para isso. O Gabriel reclamou de processamento à toa (2026-10-28).

**Why:** a CLI duplicava o deploy do push e gastava processamento. Os pushes estavam sendo cancelados pelo "Ignored Build Step" antigo (só olhava o último commit), o que dava a impressão de que a CLI era necessária. Isso foi corrigido em `apps/painel/scripts/vercel-ignorar.sh` (`INFRA-C2-005`).
**How to apply:** depois do push, conferir uma vez em `vercel ls` se o deploy de Production ficou Ready; se cancelar ou der erro, ler o log e corrigir a causa. O backend (Fly) continua por `bash infra/deploy.sh`. Ver [[painel-clientes-crm-c2]].
