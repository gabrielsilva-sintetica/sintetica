# A2 — feat/painel-supabase

```
ID: A2            Onda: A (paralela)            Ferramenta: Claude Code (worker/Sonnet)
Branch: feat/painel-supabase    Slug: painel-supabase    ref_commit: ponta de `origin/main` no corte (onda A)
Depende de: nada      Libera: banco real para A3, A7, C1
Natureza: INFRA VIVA — migration e variável de ambiente sobem com commit e push na hora (na branch da tarefa).
```
Leia primeiro `C:\dev\Sintetica\painel\branches\_REGRAS_COMUNS.md`.

## Objetivo
Criar o banco do painel no Supabase da Sintetica com o schema do contrato 01 **e** as funções de ingestão do contrato 01b (é por elas que o Grok Bot escreve e lê direto no banco), dados iniciais, Vault pronto e testes que provam as garantias (idempotência, permissões, restrições).

## Autorizado pelo Gabriel em 2026-10-28 (não precisa perguntar de novo)
- Organização **Sintetica** do Supabase; projeto **`sintetica-painel`**; região **São Paulo**.
- Custo pode existir; no momento nem precisa de plano pago (ele provavelmente assinará o Pro mais simples). Se o plano grátis impedir algo (limite de projetos, pausa por inatividade), **avise na hora** e diga o que o Pro resolveria.
- Continue perguntando antes de: apagar/alterar qualquer outro projeto, mexer na K2CON, ou qualquer cobrança nova além do plano do projeto.
- A senha do banco e as chaves do projeto são geradas/obtidas por você e guardadas **só** em `.env.local` do worktree (ignorado pelo Git) ou no cofre; **nunca** no chat, em MD, log ou commit.

## Ler (exatamente)
- `painel/contratos/01_schema_supabase_v1.sql`, `01b_funcoes_ingestao_v1.sql`, `06_api_rest_endpoints.md` (seção de agentes externos), `08_seguranca_acesso_e_segredos.md`
- `a2a/02_referencia_stack_k2con_para_o_painel.md` (seção Supabase)
- Somente leitura: `C:\dev\K2CON\supabase\` (listar; abrir o README e o `config.toml`) e `C:\dev\K2CON\docs\ambiente\INFRAESTRUTURA.md` (como a CLI foi usada, inclusive o truque de consulta remota por causa de IPv6)

## Touch
`supabase/**` · `docs/integracoes/supabase.md` · acrescentar linhas (só nomes) em `docs/ambiente/ENV_E_CHAVES.md` e `MUDANCAS_INFRA.md`.
## Do not touch
Qualquer coisa fora disso; o projeto Supabase da K2CON e qualquer banco de cliente (nem leitura de dados).

## Invariantes
- `0001` é o contrato 01 **literal** e `0002` é o contrato 01b (se precisar ajustar o **corpo** de uma função ao testar, pode; nomes, parâmetros e formato de retorno não mudam; qualquer outra divergência: pare e avise).
- O schema `painel` **precisa ser exposto** à API do Supabase (é por ele que as funções são chamadas por RPC), mas `anon` e `authenticated` continuam sem nenhum privilégio, e `service_role` só tem `EXECUTE` nas funções do 01b: **sem permissão nas tabelas**.
- Nenhum valor de segredo em arquivo. Valores de segredos de integração vão para o Vault.
- Seed só com projetos **da Sintetica** (`painel-a2a`, `veluna`, `aprendizado-frontend`, `sintetica-site`), agentes e rótulos de conta marcados `[CONFIRMAR]`. Nada de cliente.

## Tópicos
- **T1** `supabase/config.toml` (inclui `painel` nos esquemas expostos da API), `migrations/<timestamp>_painel_schema.sql` (contrato 01), `migrations/<timestamp>_painel_funcoes_ingestao.sql` (contrato 01b), `seed.sql` idempotente (`on conflict do nothing`): agentes (`grok-bot-1`, `claude-code-a`, `claude-code-b`, `antigravity-1`, `gpt-1`, `cursor-cloud`, `colab-vm`, `painel-agente`) e contas (`claude-max-1`, `claude-max-2`, `antigravity-1`, `antigravity-2`, `gpt-plus-1`, `cursor-1`, `grok-1`, `colab-1` — só rótulo e estado).
- **T2** Teste local primeiro, em Postgres 16 no Docker (**o Docker Desktop precisa estar ligado; se estiver parado, avise o Gabriel na hora**): aplicar as duas migrations, reaplicar o seed, rodar `supabase/tests/verifica.sql`: idempotência de `events.idempotency_key`; restrições de status; RLS ligada nas 20 tabelas; papéis `anon`/`authenticated`/`service_role` sem acesso a tabelas; funções do 01b com os eventos de exemplo válidos de `painel/contratos` (um por tipo), lote duplicado, comando criado → `pull_commands` → `ack_command`, packet `dispatched` → `claim` → `complete` com evidência, `list_accounts`, gatilho de aviso emitindo no canal `painel_changes`.
- **T3** Criar o projeto e vincular (`supabase link`), aplicar as migrations no remoto, rodar `verifica.sql` no remoto. Teste por REST com a chave de serviço (lida do ambiente, **nunca impressa**): `rpc/register_agent`, `rpc/ingest_events` (cabeçalhos do contrato 01b), `rpc/pull_commands`; e `select` direto numa tabela com a mesma chave deve ser **negado**.
- **T4** Vault: habilitar, documentar o fluxo de criar/ler segredo por SQL **sem valores nos arquivos**.
- **T5** `docs/integracoes/supabase.md` (projeto, região, como aplicar migration, como rodar o teste, como o `painel-api` se conecta: **conexão direta ou pooler em modo sessão**, por causa do `LISTEN`; como o Grok chama as funções), env table (`SUPABASE_PROJECT_REF`, `PAINEL_DATABASE_URL`, `SUPABASE_ACCESS_TOKEN`, `A2A_SUPABASE_URL`, `A2A_SUPABASE_KEY` — só nomes) e `MUDANCAS_INFRA.md`.
- **T6** Commit e **push** da branch (migration e env table são infra viva); informe o hash. Peça ao Gabriel que coloque `A2A_SUPABASE_URL` e `A2A_SUPABASE_KEY` no computador do Grok (você fornece a URL; a chave ele copia do painel do Supabase).

## Aceite
| id | verificação |
|---|---|
| A2-1 | No remoto: `select count(*) from pg_tables where schemaname='painel' and rowsecurity` = 20 (resultado colado) |
| A2-2 | Requisição REST com a chave `anon` ao `painel` não retorna dados (401/403/vazio); com a chave de serviço, `select` direto em `painel.panel_users` é negado e `rpc/list_accounts` responde 200 (resultados colados, sem a chave) |
| A2-3 | Inserir 2 eventos com a mesma `idempotency_key` pela função: o segundo volta `duplicated` e o banco tem 1 linha (resultado colado) |
| A2-4 | `verifica.sql` passa local e remoto (saída colada) |
| A2-5 | `git status` limpo, branch enviada ao GitHub (hash informado) e `grep` de segredos sem achados |
| A2-6 | Ciclo completo por RPC no remoto: `register_agent` → `ingest_events` (progress) → aparece em `painel.events`/`runs` → comando criado por SQL → `pull_commands` → `ack_command` `done` (saída colada) |

## Orçamento
Camada worker. Push: usar `GH_TOKEN` da conta `gabrielsilva-sintetica` por comando, sem trocar a conta ativa do `gh`.
