# Registro de mudanças de infraestrutura — seção do banco (branch A2)

```
Regra:  toda mudança que afeta a próxima execução (servidor, banco/migration, variável de ambiente, deploy, DNS, registro) entra aqui,
        no mesmo commit do arquivo afetado, com commit e push na hora. Sem valor de segredo.
Linha:  ID · data · quem · o que mudou · onde · commit · como desfazer
Nota de merge: esta versão nasceu na branch A2 só com a seção "Banco (A2)". A branch A1 cria o arquivo completo, com uma seção por
        frente: no merge, mantenha o da A1 e cole as linhas desta seção na "Banco (A2)".
```

## Banco (A2)
| ID | Data | Quem | O que mudou | Onde | Commit | Como desfazer |
|---|---|---|---|---|---|---|
| INFRA-A2-001 | 2026-10-28 | A2 (Claude Code) | Migrations do painel no repositório: `20261028040500_painel_schema` (contrato 01), `20261028040600_painel_funcoes_ingestao` (contrato 01b) e `20261028040700_painel_endurecimento_permissoes` (revoga tudo de `service_role` nas tabelas e sequências). Testadas em Postgres 16 local | `supabase/migrations/` | ver `git log -- supabase/migrations` | depois de aplicadas (INFRA-A2-003), só por migration nova |
| INFRA-A2-002 | 2026-10-28 | A2 (Claude Code), autorizado pelo Gabriel | Projeto Supabase `sintetica-painel` criado na organização Sintetica, região São Paulo (`sa-east-1`), Postgres 17. Variáveis novas: `SUPABASE_PROJECT_REF`, `SUPABASE_DB_PASSWORD`, `A2A_SUPABASE_URL`, `A2A_SUPABASE_KEY`, `SUPABASE_ANON_KEY` (só nomes; valores em `.env.local`, fora do Git) | Supabase (conta do Gabriel); `docs/ambiente/ENV_E_CHAVES.md` | ver `git log -- docs/ambiente/MUDANCAS_INFRA.md` | pausar ou apagar o projeto no painel do Supabase (apaga os dados) |
| INFRA-A2-003 | 2026-10-28 | A2 (Claude Code) | Aplicadas no remoto as 3 migrations (`supabase db push`) e o `seed.sql` (4 projetos, 8 agentes, 8 contas); schema `painel` exposto na API (`supabase config push`, só a propriedade `api.schemas`). `verifica.sql` 83/83 e `rest_remoto.sh` 18/18 no remoto | projeto `sintetica-painel`; `supabase/` | ver `git log -- supabase/` | migration nova de reversão; para desexpor o schema, tirar `painel` de `[api] schemas` e rodar `config push` |
