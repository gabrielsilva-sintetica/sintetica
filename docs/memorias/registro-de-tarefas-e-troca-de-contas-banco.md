# Banco do registro de tarefas e da troca de contas (03/11/2026)

Frente 1 do contrato `docs/integracoes/registro-de-tarefas-e-troca-de-contas.md`. Migration `20261103000000_painel_registro_tarefas_e_troca_de_contas.sql` aplicada no remoto e na main (0c84b940). Referência de uso: `docs/integracoes/supabase-guia-de-uso.md` (última seção). Teste: `supabase/tests/registro_tarefas.sql`.

- **Desvios do contrato (com motivo):** `registro_tarefas.id` é `text` (id estável escolhido por quem registra; padrão uuid em texto), para o Atlas/CLI usarem ids próprios sem converter. `registro_tarefa_worker_link` aceita `agente_slug` e grava também `agents.external_ref` (contrato 2.6). Sem `check` de `camada`/`provider` em `contas_ativas`, para não travar camadas novas. A limpeza guarda no máximo 200 ids resumidos em `detalhes.removidas` (campo `truncado`).
- **Seed do Grok resolvido (Gabriel, 03/11: "A conta que acabou créditos é a Grok 1"):** migration `20261103000100_painel_grok_grupos_e_conta_sem_credito.sql`: `grok-1` = `limit_reached`, retorno 05/11 00:00 -03 (aproximação do "renova dia 5"); `diretor/grok` = `grok-2`, grupo `secundaria`. O índice único dos bots centrais agora é por (papel, grupo) e `_central_bot(role)` segue o grupo ativo de `contas_ativas`.
- **Timer:** `atlas-limpeza-diaria.timer` (usuário `sintetica` na VPS, 23:50 America/Sao_Paulo, `Persistent=true`), modelo em `services/executor-vps/deploy/`, instalado também por `instalar-vps.sh`.
- Se uma migration futura redefinir uma função daqui, não há embrulho de aviso (diferente das de `_base`).
