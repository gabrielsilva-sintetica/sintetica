# Integração: Supabase (banco do painel A2A)

> Só nomes de variáveis e comandos. Nenhum valor de segredo neste arquivo.

## Projeto
| Item | Valor |
|---|---|
| Organização | Sintetica |
| Projeto | `sintetica-painel` |
| Região | São Paulo (`sa-east-1`) |
| Identificador (`SUPABASE_PROJECT_REF`) | **[PENDENTE: projeto ainda não criado]** |
| URL da API (`A2A_SUPABASE_URL`) | **[PENDENTE]** `https://<ref>.supabase.co` |
| Schema do painel | `painel` (20 tabelas, RLS ligada, sem policy) |
| Pasta no repositório | `supabase/` (migrations, seed, testes) |

## Garantias de acesso
- `anon` e `authenticated`: nenhum privilégio no schema `painel`.
- `service_role` (a chave do Grok Bot): `USAGE` no schema e `EXECUTE` só nas 12 funções do contrato `01b`. **Sem permissão em nenhuma tabela ou sequência.** O que a chave consegue fazer é o que as funções permitem: ingerir eventos e continuidade, puxar os próprios comandos, confirmá-los, reivindicar e fechar packets, ler e marcar contas de IA. Não lê hash de senha, sessões nem tokens.
- O schema `painel` está exposto na API (`supabase/config.toml`, `[api] schemas`) só para que as funções possam ser chamadas por RPC.
- A `painel-api` lê e escreve as tabelas pela conexão direta ao Postgres, com o papel dono (`postgres`), que ignora RLS.

## Como aplicar uma migration
```bash
# a partir da raiz do worktree; .env.local tem SUPABASE_PROJECT_REF e SUPABASE_DB_PASSWORD (nunca no Git)
set -a; . ./.env.local; set +a
npx supabase@2.121.0 link --project-ref "$SUPABASE_PROJECT_REF"
npx supabase@2.121.0 db push
```
Migration aplicada no remoto sobe com commit e push na hora e **não se edita depois**: mudança vira migration nova. As duas primeiras são cópia literal dos contratos `01` e `01b`; a terceira (`endurecimento_permissoes`) é aditiva.

## Como rodar o teste
```bash
bash supabase/tests/run_local.sh                       # local: Postgres 16 no Docker (Docker Desktop ligado)
PIOR_CASO=1 bash supabase/tests/run_local.sh           # local, simulando privilégios padrão generosos
npx supabase@2.121.0 db query --linked -f supabase/tests/verifica.sql    # remoto (usa a Management API; não precisa de IPv6)
```
O `verifica.sql` não deixa dado de teste (rollback) e termina com erro se algum item falhar.

## Como a `painel-api` se conecta
`PAINEL_DATABASE_URL` (segredo do Fly) deve apontar para **conexão direta** (`db.<ref>.supabase.co:5432`, só IPv6) ou para o **pooler em modo sessão** (porta 5432 do host `*.pooler.supabase.com`, usuário `postgres.<ref>`, que tem IPv4). **Nunca** o pooler em modo transação (porta 6543): ele não mantém `LISTEN`, e a API escuta o canal `painel_changes` para alimentar o fluxo ao vivo (SSE). Se a máquina do Fly não alcançar IPv6, usar o pooler em modo sessão.

## Como o Grok Bot chama as funções (RPC)
`POST {A2A_SUPABASE_URL}/rest/v1/rpc/<função>` com os cabeçalhos `apikey` e `Authorization: Bearer` (os dois com `A2A_SUPABASE_KEY`), `Content-Profile: painel`, `Accept-Profile: painel`, `Content-Type: application/json`. As quatro funções de um único parâmetro `jsonb` chamado `p` (`register_agent`, `ingest_event`, `ingest_events`, `ingest_continuity`) também levam `Prefer: params=single-object`, e o corpo é o próprio JSON (um objeto, ou um array no `ingest_events`). As demais recebem os parâmetros nomeados no corpo (ex.: `{"p_agent":"claude-code-a","p_after_seq":0}`).
```bash
# exemplo (as variáveis vêm do ambiente; a chave nunca é impressa)
curl -sS -X POST "$A2A_SUPABASE_URL/rest/v1/rpc/list_accounts" \
  -H "apikey: $A2A_SUPABASE_KEY" -H "Authorization: Bearer $A2A_SUPABASE_KEY" \
  -H "Content-Profile: painel" -H "Accept-Profile: painel" -H "Content-Type: application/json" -d '{}'
```
Funções: `register_agent`, `ingest_event`, `ingest_events` (lote de até 50, idempotente por `idempotency_key`), `ingest_continuity`, `pull_commands` (`p_agent`, `p_after_seq`, `p_limit`), `ack_command` (`p_id`, `p_status`, `p_result`, `p_error`), `get_packet`, `claim_packet`, `complete_packet`, `fail_packet`, `list_accounts`, `set_account_state`. A validação completa do JSON (schemas `02` a `05`) é feita pelo CLI `a2a` antes de enviar.

**O que o Gabriel faz no computador do Grok:** definir `A2A_SUPABASE_URL` (a URL do projeto, acima) e `A2A_SUPABASE_KEY` (a chave de serviço, copiada em Supabase → Project Settings → API Keys). Só em variável de ambiente ou em `~/.a2a/env` com permissão restrita; nunca em MD, log, kit ou chat.

## Vault (segredos de integração)
**[PENDENTE: verificar no remoto se a extensão já vem habilitada e documentar o fluxo]**

## Variáveis (só nomes)
`SUPABASE_PROJECT_REF`, `SUPABASE_DB_PASSWORD`, `SUPABASE_ACCESS_TOKEN`, `PAINEL_DATABASE_URL`, `A2A_SUPABASE_URL`, `A2A_SUPABASE_KEY`. Tabela viva: `docs/ambiente/ENV_E_CHAVES.md`.

## Trocas e emergências
- Chave de serviço comprometida: gerar nova no painel do Supabase, atualizar `A2A_SUPABASE_KEY` no computador do Grok e registrar em `a2a/api-claude/REGISTRO_DE_CHAVES.md` e em `MUDANCAS_INFRA.md`.
- Senha do banco: Supabase → Database → Reset password; atualizar `.env.local` e o segredo `PAINEL_DATABASE_URL` no Fly juntos.
