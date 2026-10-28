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
| INFRA-A2-001 | 2026-10-28 | A2 (Claude Code) | Migrations do painel no repositório: `20261028040500_painel_schema` (contrato 01), `20261028040600_painel_funcoes_ingestao` (contrato 01b) e `20261028040700_painel_endurecimento_permissoes` (revoga tudo de `service_role` nas tabelas e sequências). Testadas em Postgres 16 local; **ainda não aplicadas em banco remoto** | `supabase/migrations/` | ver `git log -- supabase/migrations` | apagar os arquivos antes de aplicar; depois de aplicadas, só por migration nova |
