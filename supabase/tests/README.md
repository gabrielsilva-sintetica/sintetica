# `supabase/tests/` — testes do banco do painel

| Arquivo | Para que serve |
|---|---|
| `verifica.sql` | prova as garantias do banco: RLS nas 22 tabelas, papéis sem acesso a tabelas, `service_role` só com `EXECUTE` nas 12 funções do 01b e nas 11 de uso rápido (auxiliares `_*` sem permissão), as funções de uso rápido (criar, atualizar, idempotência, filtros, cursor, limites, `json_schema`, apagado lógico, erros em PT-BR), restrições de status, idempotência, um evento de exemplo por tipo (17), lote duplicado, comando → `pull_commands` → `ack_command`, packet `dispatched` → `claim` → `complete` com evidência, contas. Roda no local e no remoto; **não deixa dado** (rollback); termina com erro se algo falhar |
| `edwin.sql` | Edwin: pedido com contexto, partes do áudio sem repetir, envio, etapa, entrega da transcrição, blocos (troca dos propostos) |
| `eficiencia.sql` | método de eficiência: índice do Drive, pré-checagem das rotinas, relatório de custo, varredura de saúde, consertos, teia do Spider, rituais por worktree, ciclo do Spider (casos e repetição) e Despachante (ranking, multiplicidade, frentes) |
| `central.sql` | Central de Comando: tarefas recorrentes semeadas, amostrar (fila, agentes por camada, latência p50 por Diretor, custo e cache do dia), resumo completo (camadas, Diretores, fila, Vega, pulsos, saúde e teia embutidas quando existem), nota do dia por `central_pulso`, permissões só do `service_role` |
| `run_local.sh` | teste local completo em Postgres 16 no Docker: sobe o contêiner, aplica as migrations, reaplica o seed, roda `verifica.sql` e confere o aviso `NOTIFY` no canal `painel_changes` com duas conexões. Imagem `pgvector/pgvector:pg16` (a memória vetorial precisa da extensão `vector`; troque com `IMAGE=`); `local_roles.sql` cria o schema `extensions` que o Supabase já traz |
| `local_roles.sql` | cria `anon`, `authenticated` e `service_role` no Postgres puro (o Supabase já os traz). **Só local** |
| `rest_remoto.sh` | teste **pela API REST do projeto remoto** (18 verificações): `anon` negado (401), chave de serviço sem acesso às tabelas (403) e com `rpc/list_accounts` 200, idempotência (`accepted` → `duplicated`, 1 linha), ciclo `register_agent` → `ingest_events` → `events`/`runs` → comando criado por SQL → `pull_commands` → `ack_command` `done`. Lê as chaves do `.env.local` sem imprimi-las, cria o agente `a2-teste` e **apaga tudo** no fim. Só remoto |
| `nova-migration.test.mjs` | teste do gerador `supabase/scripts/nova-migration.mjs` (nome, timestamp crescente, esqueleto seguro, `--simular`, nenhum valor de segredo). Não chama o Supabase. Rodar: `node --test supabase/tests/nova-migration.test.mjs` |
| `registro_tarefas.sql` | registro permanente de tarefas, conta ativa e auditoria do Atlas: RLS e permissões, upsert por id estável (preserva campos, mescla metadata), worker links, listas e abertas por projeto, limpeza (só `finalizada`, audita quando/quantidade/projetos), troca de conta (marca a antiga, audita, erros). Transação com rollback, não deixa dado; roda local e remoto |
| `registro_tarefas_rest_remoto.mjs` | o mesmo registro **na produção pelo REST** (as RPCs que o Atlas e a a2a usam), com os agentes `atlas`, `vega-gerenciado` e `edwin-gerenciado`: 4 registros com todos os campos, VM do Colab ligada, worker links, abertas por projeto, limpeza com auditoria, troca de conta numa camada de teste. Roda **na VPS** (`set -a; . ~/.sintetica/painel-prod.env; set +a; node registro_tarefas_rest_remoto.mjs`), grava de verdade e imprime o que apagar (apagado na rodada de 03/11 por psql) |
| `vault.sql` | teste do Vault no remoto: cria um segredo com valor gerado no banco (nunca impresso), lê decifrado, confere que está cifrado na tabela, atualiza, apaga; `anon` e `authenticated` sem acesso ao schema `vault`. Só remoto |

## Como rodar
```bash
# local (precisa do Docker Desktop ligado), a partir da raiz do worktree
bash supabase/tests/run_local.sh
PIOR_CASO=1 bash supabase/tests/run_local.sh   # simula privilégios padrão generosos para os três papéis

# remoto (projeto vinculado com `supabase link`; .env.local com as variáveis)
npx supabase@2.121.0 db query --linked -f supabase/tests/verifica.sql
bash supabase/tests/rest_remoto.sh
npx supabase@2.121.0 db query --linked -f supabase/tests/vault.sql
```
No Windows, `db query "<sql>"` corta o argumento na 1ª quebra de linha: SQL de várias linhas vai com `-f arquivo.sql`.

## Conexões
Lê `supabase/migrations/` e `supabase/seed.sql`. Não escreve em nenhum banco além do contêiner local descartável. Sem segredo.
