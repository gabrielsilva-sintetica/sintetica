---
name: atlas-troca-de-contas-e-registro
description: Atlas troca contas e mantém registro_tarefas em código (rotinas.ts); o que foi testado e o que falta
metadata:
  type: project
---

03/11/2026: frente 2 do contrato `docs/integracoes/registro-de-tarefas-e-troca-de-contas.md`. Código em `services/agente/src/atlas/` (`banco.ts`, `registro-de-tarefas.ts`, `troca-de-contas.ts`, `rotinas.ts`), ligado em `main.ts` (3 trechos). Sem modelo e sem ferramenta nova no catálogo (o núcleo fica intacto); o estado sai por `GET /rotinas/estado` no Fly do Atlas.

**Why:** a conta principal do Grok acabou os créditos (renova dia 5) e o Gabriel quer o Atlas gatilhando a troca sozinho, sem perder tarefas.
**How to apply:** a troca usa `painel.trocar_conta`, `talk_to_agent` (agent = slug do bot `-b`), `atlas_limpar_finalizadas` e as tabelas da migration da sessão Supabase; sem a migration aplicada no banco o código não roda contra o real. Só RPCs (as tabelas não dão select ao service_role). Testado: tipos e 212 testes na VPS; simulação viva `test/live/simular-troca-de-contas.ts` (camada `teste`, 3 rodadas, talk_to_agent interceptado). Não testado: deploy no Fly (a primeira rodada real trocaria a camada diretor/grok se grok-1 ainda estiver sem crédito), mensagens reais aos bots, aviso de créditos dos Grok Bots (hoje a detecção lê só `ai_accounts.state`), Gerentes pela VPS contra a fila real. Falta uma RPC de leitura da auditoria (o "já limpou hoje" fica na memória do processo).
