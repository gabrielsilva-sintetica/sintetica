# `supabase/migrations/` — migrations do painel

| Arquivo | Origem | O que faz |
|---|---|---|
| `20261028040500_painel_schema.sql` | `painel/contratos/01_schema_supabase_v1.sql` (cópia literal) | schema `painel`, 20 tabelas, índices, gatilhos `updated_at`, RLS ligada sem policy, revoga `anon`/`authenticated` |
| `20261028040600_painel_funcoes_ingestao.sql` | `painel/contratos/01b_funcoes_ingestao_v1.sql` (cópia literal) | gatilhos de aviso (`painel_changes`), 12 funções de ingestão (RPC) e permissões: `service_role` só com `EXECUTE` |
| `20261028040700_painel_endurecimento_permissoes.sql` | **aditiva** (não vem dos contratos) | revoga tudo de `service_role` (e de `public`, `anon`, `authenticated`) nas tabelas e sequências existentes. Garante o invariante "a chave do Grok não tem permissão nas tabelas" mesmo que a plataforma conceda privilégios padrão ao dono do schema. Sugestão: incorporar ao contrato 01 numa revisão futura |
| `20261028141500_painel_uso_rapido.sql` | **aditiva** (não vem dos contratos) | `metadata jsonb` em `projects`, `demands` e `tasks`; coluna `slug` (única por projeto) em `demands` e `tasks`; tabelas `collections` e `records` (RLS ligada, sem policy, sem privilégio de papel); 11 funções RPC de parâmetro `p jsonb` (`upsert_project`, `list_projects`, `upsert_demand`, `list_demands`, `upsert_task`, `list_tasks`, `upsert_collection`, `list_collections`, `put_records`, `query_records`, `delete_record`), `SECURITY DEFINER`, `EXECUTE` só para `service_role`; auxiliares `_*` sem permissão para ninguém. **Testada só no local; ainda não aplicada no remoto** |

| `20261028200000_painel_conexoes_expiracao.sql` | **aditiva** (F3, alerta de expiração de chaves) | `painel.connections.expires_at timestamptz` (quando a credencial vence; null = sem expiração; só aviso) e a data real do token do GitHub na conexão `github` (`update … where slug = 'github' and expires_at is null`). Idempotente (`add column if not exists`). **Ainda não aplicada no remoto** |

| `20261028220000_painel_colab_via_grok.sql` | **aditiva** (F3, Colab via Grok) | `colab_jobs.metadata` e `updated_at` (+ gatilho `updated_at`); funções `painel.upsert_colab_job(p jsonb)` e `painel.list_colab_jobs(p jsonb)` (SECURITY DEFINER, EXECUTE só para service_role, mesmo padrão das de uso rápido) para o Grok reportar as execuções do Colab; auxiliar `_ts_opt`. **Ainda não aplicada no remoto** |
| `20261028230000_painel_sem_regra_de_aceite.sql` | **aditiva** (F3, sem regra de aceite) | `upsert_task` deixa de exigir `acceptance` em lista (texto livre vale) e `complete_packet` deixa de exigir evidência (`evidencia_obrigatoria`); `create or replace` mantém as permissões. **Ainda não aplicada no remoto** |

Ordem importa: cada uma depende da anterior. Aplicar com `supabase db push` (ver `docs/integracoes/supabase.md`).
Depois de aplicada no remoto, a migration não se edita mais: mudança vira migration nova.
