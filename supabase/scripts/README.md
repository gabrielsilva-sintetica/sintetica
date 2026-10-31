# `supabase/scripts/` — ferramentas de migration

| Arquivo | Para que serve |
|---|---|
| `clientes_crm_dados.py` | gera o SQL da carga da seção Clientes (C2, T5): 5 clientes da Carteira com projeto, contexto, escopo e tarefas, e 7 prospects com pesquisa com fonte, negócio e tarefas comerciais. Só chama funções `upsert_*`; idempotente. `python supabase/scripts/clientes_crm_dados.py > dados.sql` e `psql "$PAINEL_DATABASE_URL" -v ON_ERROR_STOP=1 -f dados.sql`. Modo `pesquisa` (C2g): `python supabase/scripts/clientes_crm_dados.py pesquisa > pesquisa.sql`, só acrescenta a pesquisa das 12 empresas sem mexer em etapa, temperatura nem tarefas antigas. Modo `campos` (C2h): `python supabase/scripts/clientes_crm_dados.py campos > campos.sql`, grava o cadastro das 12 (razão social, CNPJ, cidade, porte com fonte, concorrentes, ferramentas, fontes, `researched_at`), o ticket de referência e quem decide, e põe em `next_step_at` o prazo da primeira tarefa comercial aberta (só onde está vazio) |
| `nova-migration.mjs` | cria `supabase/migrations/<timestamp>_<nome>.sql` com esqueleto seguro (RLS ligada sem policy, `revoke` dos papéis, `grant execute` só para `service_role`). Com `--aplicar`, roda `supabase link` e `supabase db push` (a CLI lista o que vai subir e pergunta antes). `--simular` mostra o que faria sem criar nem executar nada. Sem dependências: só Node |

## Como usar
```bash
node supabase/scripts/nova-migration.mjs "tabela de relatorios"             # só cria o arquivo
node supabase/scripts/nova-migration.mjs "tabela de relatorios" --aplicar   # cria e aplica no remoto
node supabase/scripts/nova-migration.mjs --aplicar                          # só aplica o que estiver pendente
node supabase/scripts/nova-migration.mjs "x" --aplicar --simular            # mostra os comandos e os NOMES das variáveis
a2a schema nova-migration "tabela de relatorios"                            # o mesmo, pelo CLI do Grok
```
- O timestamp é UTC e **sempre maior** que o da última migration da pasta.
- `--aplicar` lê `SUPABASE_PROJECT_REF` e `SUPABASE_DB_PASSWORD` de `.env.local` na raiz do repositório (ignorado pelo Git) ou do ambiente. Os valores **nunca** são impressos nem passados em argumento (a senha vai só no ambiente do processo da CLI do Supabase).
- Quem não tem a senha do banco (o Grok) só **cria** o arquivo; aplicar fica com quem tem `.env.local` (Claude Code) ou com o Gabriel.
- Migration aplicada é infra viva: commit e push na hora, linha em `docs/ambiente/MUDANCAS_INFRA.md`. Nunca se edita migration já aplicada.
- Quando usar migration em vez de `metadata` ou coleção: árvore de decisão em `docs/integracoes/supabase-guia-de-uso.md`.

## Conexões
Escreve em `supabase/migrations/`. Testado por `supabase/tests/nova-migration.test.mjs`. Chamado pelo CLI `a2a` (`agentes/grokbot/cli/src/comandos-dados.js`, subcomando `schema`).
