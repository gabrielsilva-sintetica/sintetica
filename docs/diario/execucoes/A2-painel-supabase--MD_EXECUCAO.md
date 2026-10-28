# A2 — feat/painel-supabase — MD de execução

## RETOMADA
- **Estado (2026-10-28):** T1 e T2 **feitos** (teste local 83/83; o pior caso foi 78/78 antes do delta do contrato). T4 e T5 **escritos, com lacunas que dependem do projeto remoto**. T3 **BLOQUEADO**: o Claude Code negou a criação do projeto `sintetica-painel` (permissão de "modificar recurso compartilhado"); nada foi criado no Supabase. T6: push parcial feito como ponto de segurança (commit `a015ee1` em `origin/feat/painel-supabase`, depois o commit do `.gitattributes`; ver `git log`). Falta o push final com o remoto aplicado.
- **Próximo ato:** o Gabriel libera a criação do projeto (permissão no Claude Code, ou roda o comando da seção "Bloqueio"). Depois: gerar `.env.local`, `projects create`, `link`, `db push`, `db query -f verifica.sql`, teste REST (A2-2, A2-3, A2-6), Vault (T4), fechar `supabase.md` e a env table, commit e push.
- **Worktree:** `C:\dev\Sintetica-wt\painel-supabase` · **Branch:** `feat/painel-supabase` (base `origin/main` a105a12)
- **Natureza:** infra viva. Migration e env table sobem com commit e push na branch da tarefa.

## Bloqueio (T3)
Comando negado: `supabase projects create sintetica-painel --org-id <org Sintetica> --region sa-east-1 --db-password <gerada> `. Motivo informado pelo classificador: "Modify Shared Resources". A organização e o nome já estavam autorizados pelo Gabriel no prompt da branch; mesmo assim a permissão de execução não passou. Nada foi criado. A senha do banco **não** foi gerada (o comando inteiro foi barrado antes).
Situação do plano: a organização Sintetica tem `k2con` (ativo) e `Veluna` (pausado). Com 1 projeto ativo, o limite grátis (2 ativos) deve deixar criar o `sintetica-painel`. Se o limite acusar, o plano Pro resolve; o Gabriel decide.

## Aceite
| id | verificação | estado |
|---|---|---|
| A2-1 | Remoto: `select count(*) from pg_tables where schemaname='painel' and rowsecurity` = 20 | pendente (local: 20, ver T2) |
| A2-2 | `anon` não lê o `painel`; chave de serviço: `select` em `painel.panel_users` negado, `rpc/list_accounts` 200 | pendente no remoto (local por SQL: negado para os 3 papéis) |
| A2-3 | 2 eventos com a mesma `idempotency_key` pela função: o segundo volta `duplicated`; 1 linha no banco | pendente no remoto (local: passou) |
| A2-4 | `verifica.sql` passa local e remoto | local **passou**; remoto pendente |
| A2-5 | `git status` limpo, branch no GitHub (hash) e grep de segredos sem achados | pendente |
| A2-6 | Ciclo por RPC no remoto: `register_agent` → `ingest_events` → `events`/`runs` → comando por SQL → `pull_commands` → `ack_command` `done` | pendente no remoto (local por SQL: passou) |

## Ler / Touch / Do not touch
- **Ler:** contratos `01`, `01b`, `02`, `03` (só o `send_message`), `06` (agentes externos), `08`; `a2a/02_referencia_stack_k2con_para_o_painel.md` (Supabase); somente leitura: `C:\dev\K2CON\supabase\README.md` e `C:\dev\K2CON\docs\ambiente\INFRAESTRUTURA.md`. Observação: o `config.toml` da K2CON **não existe** (a pasta tem só README e migrations vazias); a `config.toml` desta branch nasceu de `supabase init` e foi enxugada.
- **Touch:** `supabase/**`, `docs/integracoes/supabase.md`, `docs/ambiente/ENV_E_CHAVES.md`, `docs/ambiente/MUDANCAS_INFRA.md`, este MD.
- **Do not touch:** o resto; projeto Supabase da K2CON e bancos de cliente. (Nenhuma leitura de dados de projeto de terceiros; a listagem de projetos da CLI foi só metadados.)

## Tópicos
| id | tópico | estado |
|---|---|---|
| T1 | `config.toml`, 3 migrations, `seed.sql` | **feito** |
| T2 | Teste local em Postgres 16 + `verifica.sql` | **feito** (83/83 após o delta de `llm_usage`; antes do delta: 78/78 normal e pior caso) |
| T3 | Criar projeto, link, migrations no remoto, `verifica.sql`, teste REST | **BLOQUEADO** (criação do projeto negada) |
| T4 | Vault | a fazer (depende do remoto) |
| T5 | `supabase.md`, env table, `MUDANCAS_INFRA.md` | escrito; lacunas `[PENDENTE]` dependem do remoto |
| T6 | Commit e push; pedir ao Gabriel `A2A_SUPABASE_URL` e `A2A_SUPABASE_KEY` no Grok | push parcial feito (ver Sessões); pedido ao Gabriel depende do remoto |

## Decisões e divergências (para o Gabriel / o merge)
1. **Migration 0003 aditiva** (`..._painel_endurecimento_permissoes.sql`). Os contratos 01 e 01b ficam **literais** (conferido com `cmp`). Motivo: o contrato 01 só revoga `anon` e `authenticated`; em teste de pior caso (privilégios padrão para os três papéis) `service_role` ficou com acesso às tabelas e às sequências, o que viola o invariante. A 0003 revoga isso. Sugestão: incorporar ao contrato 01 numa revisão futura.
2. **`ENV_E_CHAVES.md` e `MUDANCAS_INFRA.md`** não existiam na `main`; a A1 os cria na branch dela. Criei versões mínimas só com as linhas do Supabase. **No merge:** manter a versão da A1 e acrescentar estas linhas (conflito add/add esperado e trivial).
3. Variável nova: `SUPABASE_DB_PASSWORD` (a CLI lê este nome), além das cinco do prompt.
4. Dependências: Supabase CLI fixada em `supabase@2.121.0` via `npx` (publicada em 2026-10-14, 14 dias; a mais nova, 2.122.0, saiu em 23/10 e ficou fora pela regra das duas semanas; a 2.121.0 tem `db query`). Imagem de teste: `postgres:16` (oficial). Nenhum pacote npm entra no repositório.
5. **Delta do contrato 01 (2026-10-28, a pedido da auditoria):** a `main` (`b535e1f`) acrescentou `request_id text unique` e `purpose text` em `painel.llm_usage`. A migration `0001` foi regerada **literal** a partir do contrato da `main` (0001 e 0002 conferidas por hash do blob no Git) antes de qualquer aplicação no remoto, então não houve migration nova. O `verifica.sql` ganhou 5 itens (colunas presentes, 1ª inserção, `request_id` repetido nega com `23505`, `request_id` nulo pode repetir, 1 linha por `request_id`). Teste local refeito uma vez: **83 de 83**, seed 4/8/8 nas duas vezes, avisos NOTIFY em `agents`, `runs` e `events`.

## Sessões
### Sessão 1 — 2026-10-28
- **Feito:** worktree criado; T1 completo; T2 completo (evidência abaixo); docs T5 escritos; push parcial.
- **Não feito e por quê:** T3 (criação do projeto negada pelo sistema de permissões); T4 (precisa do remoto); fechamento do `supabase.md` e da env table (precisam de ref/URL).
- **Teste rodado:** `bash supabase/tests/run_local.sh` e `PIOR_CASO=1 bash supabase/tests/run_local.sh` (Postgres 16.15 no Docker, com as 3 migrations): `passaram 78 · falharam 0 · total 78` nos dois; seed 1ª e 2ª vez = 4 projetos / 8 agentes / 8 contas; avisos NOTIFY recebidos para `agents`, `runs` e `events`.
- **Atualização (mesma sessão):** a auditoria pediu o delta do contrato 01 (decisão 5), feito e retestado (83/83). T3 segue **aguardando a autorização do próprio Gabriel nesta sessão** para criar o projeto; nenhuma tentativa alternativa foi feita.
- **Próximo ato:** ver RETOMADA.

## Evidência do teste local (T2)
Itens do `verifica.sql` (todos OK, 83 de 83): RLS ligada nas 20 tabelas e 0 policies; `anon`/`authenticated`/`service_role` sem privilégio em tabelas e sequências; `anon`/`authenticated` sem `USAGE` no schema e sem `EXECUTE` em função; `service_role` com `EXECUTE` só nas 12 funções do 01b; `select` direto em `painel.panel_users` negado aos três papéis (`42501`); restrições de status/valores (`23514`) e chave estrangeira (`23503`); `events.idempotency_key` única (`23505`); 17 eventos de exemplo (um por tipo) aceitos em lote, reenvio do lote = 17 `duplicated`, nenhuma linha nova; itens inválidos rejeitados com índice e motivo; lote > 50 e não-array rejeitados; A2-3: `1a chamada: accepted · 2a chamada: duplicated · linhas no banco: 1`; comando criado → `pull_commands` (entrega, expira vencido, reentrega após 5 min, cursor) → `ack_command` (`acked`, `done` com resultado, `failed` com erro); packet `dispatched` → `claim_packet` → `complete_packet` com evidência (tarefa em `review`/100%) e `fail_packet`; `list_accounts` (8 contas, só rótulo/estado) e `set_account_state`.
Nota: o `verifica.sql` do remoto ainda não foi rodado.
