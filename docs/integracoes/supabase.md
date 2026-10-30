# Integração: Supabase (banco do painel A2A)

> Este arquivo guarda **configuração e nomes de chaves**. **Nenhum valor de segredo** (regra R5): o repositório vai para o GitHub.
> Os valores moram em `.env.local` (ignorado pelo Git) e no painel do Supabase. Ver "Onde estão os valores hoje".

## Projeto (criado em 2026-10-28)
| Item | Valor |
|---|---|
| Organização | Sintetica (`eypidyykcqwlaujsdhpy`) |
| Projeto | `sintetica-painel` |
| Identificador (`SUPABASE_PROJECT_REF`) | `kjybgnhplzzqtutsbcdw` (não é segredo) |
| URL da API (`A2A_SUPABASE_URL`) | `https://kjybgnhplzzqtutsbcdw.supabase.co` (não é segredo) |
| Painel do Supabase | `https://supabase.com/dashboard/project/kjybgnhplzzqtutsbcdw` |
| Região | São Paulo (`sa-east-1`) |
| Postgres | 17.11 |
| Schema do painel | `painel` (20 tabelas, RLS ligada nas 20, nenhuma policy). A migration `painel_uso_rapido` (**aplicada no remoto em 2026-10-28**) leva a 22 tabelas, também com RLS e sem policy |
| Pasta no repositório | `supabase/` (config, migrations, seed, testes) |

## Configuração do projeto (estado real do remoto em 2026-10-28)
| Área | Estado |
|---|---|
| API (PostgREST) | schemas expostos: `public`, `graphql_public`, `painel`. `max_rows` 1000. Declarado em `supabase/config.toml` e aplicado com `supabase config push`. **`vault` nunca entra nessa lista** |
| Extensões instaladas | `plpgsql`, `pgcrypto`, `uuid-ossp`, `pg_stat_statements`, `supabase_vault` (0.3.1) |
| Buckets de Storage | **nenhum hoje**. O Grok cria bucket **privado** sob demanda com `a2a bucket criar <nome>` (só para artefato de agente: log, evidência, relatório; mídia pesada continua no Drive). Cada bucket criado ganha uma linha nesta tabela. `storage.vector` desligado |
| Vault | extensão já vem habilitada; **0 segredos guardados**. Fluxo na seção "Vault" |
| Auth do Supabase | **não usado** (o painel tem login próprio em `painel.panel_users`). Está no padrão da plataforma: `site_url` `http://localhost:3000`, confirmação de e-mail ligada, MFA TOTP ligado. Nada alterado. Opcional: desligar "Allow new users to sign up" no painel do Supabase (reduz superfície; `anon` já não tem acesso ao schema `painel`) |
| Realtime | não usado. O fluxo ao vivo vem de `LISTEN/NOTIFY` no canal `painel_changes`, escutado pela `painel-api` |
| Pooler | modo sessão: `aws-1-sa-east-1.pooler.supabase.com:5432`, usuário `postgres.kjybgnhplzzqtutsbcdw`. Pool padrão 15, máx. 200 clientes |
| Conexão direta | `db.kjybgnhplzzqtutsbcdw.supabase.co:5432` (só IPv6) |
| Migrations aplicadas | `20261028040500_painel_schema`, `20261028040600_painel_funcoes_ingestao`, `20261028040700_painel_endurecimento_permissoes` |
| Seed aplicado | 4 projetos, 8 agentes, 8 contas de IA (rótulos `[CONFIRMAR]`), idempotente |
| Plano | se a organização estiver no plano gratuito: o projeto **pausa após cerca de 7 dias sem atividade** e não há backup diário. O painel em uso não pausa, mas confirme o plano antes de depender dele |

## Garantias de acesso
- `anon` e `authenticated`: nenhum privilégio no schema `painel`. Pela API respondem **401**.
- `service_role` (a chave do Grok Bot): `USAGE` no schema e `EXECUTE` só nas 12 funções do contrato `01b` (e, depois da migration `painel_uso_rapido`, nas 11 de uso rápido). **Sem permissão em nenhuma tabela ou sequência.** Select direto em `painel.panel_users` ou `painel.events` responde **403** (`42501`). O que a chave consegue é o que as funções permitem: ingerir eventos e continuidade, puxar os próprios comandos, confirmá-los, reivindicar e fechar packets, ler e marcar contas de IA. Não lê hash de senha, sessões nem tokens.
- O schema `painel` está exposto na API só para que as funções possam ser chamadas por RPC.
- A `painel-api` lê e escreve as tabelas pela conexão direta ao Postgres, com o papel dono (`postgres`), que ignora RLS.
- **Atenção (plataforma):** `service_role` vem, por padrão do Supabase, com `SELECT` em `vault.secrets` e `vault.decrypted_secrets` e `EXECUTE` nas funções do Vault. Pela API não chega lá, porque `vault` não está nos schemas expostos. Regra: **nunca expor `vault` na API**. Se um dia a chave de serviço for usada fora do Grok, revisar. Revogar isso é decisão do Gabriel (altera padrão da plataforma).

## Chaves e segredos (inventário: só nomes)
| Nome | É segredo? | Para que serve | Onde está hoje | Onde obter ou trocar | Quem usa |
|---|---|---|---|---|---|
| `SUPABASE_PROJECT_REF` | não | identifica o projeto | `.env.local` | painel do Supabase → Project Settings → General | Supabase CLI |
| `A2A_SUPABASE_URL` | não | endereço da API | `.env.local` (e vai para o computador do Grok) | igual ao `https://<ref>.supabase.co` | CLI `a2a` |
| `SUPABASE_DB_PASSWORD` | **sim** | senha do banco (papel `postgres`) | `C:UsersGabriel.sinteticapainel-supabase-a2.env.local` | Database → Settings → Reset database password | Supabase CLI (`link`, `db push`); base do `PAINEL_DATABASE_URL` |
| `PAINEL_DATABASE_URL` | **sim** | conexão da `painel-api` ao Postgres (pooler em modo sessão ou direta) | **ainda não criada** (a branch da `painel-api` define como `fly secrets`) | montar com usuário `postgres.<ref>`, host do pooler (acima), porta 5432 e a senha do banco | `painel-api` |
| `A2A_SUPABASE_KEY` | **sim** | chave `service_role` (legada, em JWT) que o Grok usa para chamar as 12 funções | `C:UsersGabriel.sinteticapainel-supabase-a2.env.local`. **Falta o Gabriel colocá-la no computador do Grok** | painel do Supabase → Project Settings → API Keys → aba "Legacy anon, service_role API keys" → `service_role` | CLI `a2a` |
| `SUPABASE_ANON_KEY` | não (pública por desenho) | só o teste REST usa, para provar que `anon` não lê nada | `.env.local` | mesma tela, chave `anon` | `supabase/tests/rest_remoto.sh` |
| `SUPABASE_ACCESS_TOKEN` | **sim** | token pessoal da conta Supabase do Gabriel (Management API) | **não definido no ambiente**; a CLI usa o login salvo no cofre do Windows | Account → Access Tokens | Supabase CLI |

O projeto tem também o par novo de chaves (`publishable` e `secret`, aba "Publishable and secret API keys"). Foram criadas junto com o projeto e **não estão em uso**. O teste foi feito com a `service_role` legada.
Tabela viva (estado, quem lê, troca): `docs/ambiente/ENV_E_CHAVES.md`.

## Onde estão os valores hoje
- Arquivo `.env.local` na raiz do worktree da A2 (`C:\dev\Sintetica-wt\painel-supabase\.env.local`). Ignorado pelo Git. Tem cinco linhas: `SUPABASE_DB_PASSWORD`, `SUPABASE_PROJECT_REF`, `A2A_SUPABASE_URL`, `A2A_SUPABASE_KEY`, `SUPABASE_ANON_KEY`.
- **O worktree some quando a onda for mesclada e limpa.** Antes disso, o Gabriel guarda a senha do banco e a chave de serviço no gerenciador de senhas dele. Se perder: a senha se redefine e as chaves se copiam de novo no painel do Supabase (ver tabela acima). Nada se perde de forma irreversível.
- O valor também fica no cofre do painel (`a2a acesso`); no Git, só o nome (R5).

## Uso rápido pelos agentes (projetos, demandas, tarefas, coleções, buckets)
Guia completo (referência única): `docs/integracoes/supabase-guia-de-uso.md`. Resumo:
- A migration `20261028141500_painel_uso_rapido` (**aplicada no remoto em 2026-10-28**, com `supabase db push` pelo pooler em modo sessão; o CLI `a2a` do Grok listou projetos, atualizou `painel-a2a`, criou a coleção `ambiente-do-grok` e gravou e leu um registro no remoto) acrescenta `metadata` em `projects`, `demands` e `tasks`, a coluna `slug` em `demands` e `tasks`, as tabelas `collections` e `records` (a "tabela flexível": sem DDL, `json_schema` leve opcional) e 11 funções RPC: `upsert_project`, `list_projects`, `upsert_demand`, `list_demands`, `upsert_task`, `list_tasks`, `upsert_collection`, `list_collections`, `put_records`, `query_records`, `delete_record`. Mesmo padrão de segurança das outras tabelas: `service_role` só executa as funções, nenhum privilégio nas tabelas.
- Depois de aplicar no remoto, rodar `bash supabase/tests/rest_remoto.sh` e `npx supabase@2.121.0 db query --linked -f supabase/tests/verifica.sql` (passa a ter 22 tabelas com RLS e 198 verificações).
- Erros de regra voltam como `<codigo>: <texto em PT-BR>`; "não encontrado" responde HTTP 404 (código `PT404`) e entrada inválida HTTP 400. (Nas funções do contrato 01b o "não encontrado" usa `P0002`, que o PostgREST devolve como HTTP 500.)
- Coluna ou tabela de verdade: `node supabase/scripts/nova-migration.mjs "<nome>"` (`--aplicar` roda `supabase db push`; precisa de `SUPABASE_PROJECT_REF` e `SUPABASE_DB_PASSWORD` no `.env.local`).

## Como aplicar uma migration
```bash
# a partir da raiz do worktree; .env.local tem SUPABASE_PROJECT_REF e SUPABASE_DB_PASSWORD (nunca no Git)
set -a; . ./.env.local; set +a
npx supabase@2.121.0 link --project-ref "$SUPABASE_PROJECT_REF"
npx supabase@2.121.0 db push
```
Migration aplicada no remoto sobe com commit e push na hora e **não se edita depois**: mudança vira migration nova. As duas primeiras são cópia literal dos contratos `01` e `01b`; a terceira (`endurecimento_permissoes`) é aditiva.
Mudança de schemas expostos na API: editar `[api] schemas` em `supabase/config.toml` e rodar `npx supabase@2.121.0 config push --project-ref "$SUPABASE_PROJECT_REF"` (mostra o diff e pergunta antes).

## Como rodar os testes
```bash
bash supabase/tests/run_local.sh                       # local: Postgres 16 no Docker (Docker Desktop ligado)
PIOR_CASO=1 bash supabase/tests/run_local.sh           # local, simulando privilégios padrão generosos
npx supabase@2.121.0 db query --linked -f supabase/tests/verifica.sql    # remoto: 198 verificações (exige a migration painel_uso_rapido já aplicada; antes dela eram 83; usa a Management API; sem IPv6)
bash supabase/tests/rest_remoto.sh                     # remoto, pela API REST: papéis, idempotência e ciclo completo (18 verificações)
npx supabase@2.121.0 db query --linked -f supabase/tests/vault.sql       # remoto: Vault (ida e volta, cifrado, apaga)
```
`verifica.sql`, `rest_remoto.sh` e `vault.sql` não deixam dado de teste. Nota: no Windows, `db query "<sql>"` corta o argumento na primeira quebra de linha; para SQL de várias linhas use `-f arquivo.sql`.

## Como a `painel-api` se conecta
`PAINEL_DATABASE_URL` (segredo do Fly) deve apontar para **conexão direta** (`db.<ref>.supabase.co:5432`, só IPv6) ou para o **pooler em modo sessão** (porta 5432 do host `*.pooler.supabase.com`, usuário `postgres.<ref>`, que tem IPv4). **Nunca** o pooler em modo transação (porta 6543): ele não mantém `LISTEN`, e a API escuta o canal `painel_changes` para alimentar o fluxo ao vivo (SSE). Se a máquina do Fly não alcançar IPv6, usar o pooler em modo sessão.

## Como o Grok Bot chama as funções (RPC)
`POST {A2A_SUPABASE_URL}/rest/v1/rpc/<função>` com os cabeçalhos `apikey` e `Authorization: Bearer` (os dois com `A2A_SUPABASE_KEY`), `Content-Profile: painel`, `Accept-Profile: painel`, `Content-Type: application/json`.

**Correção em relação ao contrato `06`/`01b`:** as funções de um único parâmetro `jsonb` chamado `p` (`register_agent`, `ingest_event`, `ingest_events`, `ingest_continuity` e todas as de uso rápido) **não** funcionam com `Prefer: params=single-object` neste PostgREST (devolve `PGRST202`, 404). O corpo certo embrulha o JSON em `{"p": ...}`: `{"p": {evento}}`, ou `{"p": [evento, evento]}` no `ingest_events`. Testado no remoto e, na branch de uso rápido, contra PostgREST real local (`simular-sessao.mjs --real`, 9 passos). **O CLI `a2a` já usa o formato certo** (o servidor falso do teste agora recusa o formato antigo como o PostgREST). As funções de parâmetros nomeados recebem os parâmetros soltos no corpo (ex.: `{"p_agent":"claude-code-a","p_after_seq":0}`). As funções de listagem têm `p` com padrão `{}`.
```bash
# exemplo (as variáveis vêm do ambiente; a chave nunca é impressa)
curl -sS -X POST "$A2A_SUPABASE_URL/rest/v1/rpc/list_accounts" \
  -H "apikey: $A2A_SUPABASE_KEY" -H "Authorization: Bearer $A2A_SUPABASE_KEY" \
  -H "Content-Profile: painel" -H "Accept-Profile: painel" -H "Content-Type: application/json" -d '{}'
```
Funções do contrato 01b: `register_agent`, `ingest_event`, `ingest_events` (lote de até 50, idempotente por `idempotency_key`), `ingest_continuity`, `pull_commands` (`p_agent`, `p_after_seq`, `p_limit`), `ack_command` (`p_id`, `p_status`, `p_result`, `p_error`), `get_packet`, `claim_packet`, `complete_packet`, `fail_packet`, `list_accounts`, `set_account_state`. A validação completa do JSON (schemas `02` a `05`) é feita pelo CLI `a2a` antes de enviar.

**O que o Gabriel faz no computador do Grok:** definir `A2A_SUPABASE_URL` (`https://kjybgnhplzzqtutsbcdw.supabase.co`) e `A2A_SUPABASE_KEY` (a chave `service_role` legada, copiada em Supabase → Project Settings → API Keys). Só em variável de ambiente ou em `~/.a2a/env` com permissão restrita; nunca em MD, log, kit ou chat.

## Vault (segredos de integração)
A extensão `supabase_vault` já vem habilitada. O banco guarda só o **nome** do segredo (`painel.connections.secret_name`); o valor fica cifrado no Vault. Fluxo, testado em `supabase/tests/vault.sql` (ida e volta, valor cifrado na tabela, atualização e remoção):
```sql
-- criar (o valor vem de quem tem o segredo; prefira a tela do Vault no painel do Supabase, para o valor não passar por linha de comando)
select vault.create_secret('<VALOR>', 'sim_studio_api_key', 'Sim Studio: chave da API');
-- ler decifrado (só quem tem acesso ao banco, como a painel-api com o papel postgres)
select decrypted_secret from vault.decrypted_secrets where name = 'sim_studio_api_key';
-- trocar o valor
select vault.update_secret((select id from vault.secrets where name = 'sim_studio_api_key'), '<NOVO_VALOR>');
-- apagar
delete from vault.secrets where name = 'sim_studio_api_key';
```
Hoje há **0 segredos** no Vault. `anon` e `authenticated` não enxergam o schema `vault`; `service_role` enxerga por padrão da plataforma (ver "Garantias de acesso").

## Variáveis (só nomes)
`SUPABASE_PROJECT_REF`, `SUPABASE_DB_PASSWORD`, `SUPABASE_ACCESS_TOKEN`, `PAINEL_DATABASE_URL`, `A2A_SUPABASE_URL`, `A2A_SUPABASE_KEY`, `SUPABASE_ANON_KEY`. Tabela viva: `docs/ambiente/ENV_E_CHAVES.md`.

## Trocas e emergências
- Chave de serviço comprometida: gerar nova no painel do Supabase, atualizar `A2A_SUPABASE_KEY` no computador do Grok e registrar em `a2a/api-claude/REGISTRO_DE_CHAVES.md` e em `MUDANCAS_INFRA.md`. As chaves legadas `anon` e `service_role` dependem do mesmo segredo JWT do projeto: trocá-lo invalida as duas.
- Senha do banco: Supabase → Database → Settings → Reset database password; atualizar `.env.local` e o segredo `PAINEL_DATABASE_URL` no Fly juntos.
- Projeto pausado (plano gratuito sem uso): restaurar pelo painel do Supabase; as migrations e os dados voltam como estavam.
