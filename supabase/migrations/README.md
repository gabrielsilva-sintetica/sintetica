# `supabase/migrations/` — migrations do painel

| Arquivo | Origem | O que faz |
|---|---|---|
| `20261028040500_painel_schema.sql` | `painel/contratos/01_schema_supabase_v1.sql` (cópia literal) | schema `painel`, 20 tabelas, índices, gatilhos `updated_at`, RLS ligada sem policy, revoga `anon`/`authenticated` |
| `20261028040600_painel_funcoes_ingestao.sql` | `painel/contratos/01b_funcoes_ingestao_v1.sql` (cópia literal) | gatilhos de aviso (`painel_changes`), 12 funções de ingestão (RPC) e permissões: `service_role` só com `EXECUTE` |
| `20261028040700_painel_endurecimento_permissoes.sql` | **aditiva** (não vem dos contratos) | revoga tudo de `service_role` (e de `public`, `anon`, `authenticated`) nas tabelas e sequências existentes. Garante o invariante "a chave do Grok não tem permissão nas tabelas" mesmo que a plataforma conceda privilégios padrão ao dono do schema. Sugestão: incorporar ao contrato 01 numa revisão futura |

Ordem importa: cada uma depende da anterior. Aplicar com `supabase db push` (ver `docs/integracoes/supabase.md`).
Depois de aplicada no remoto, a migration não se edita mais: mudança vira migration nova.
