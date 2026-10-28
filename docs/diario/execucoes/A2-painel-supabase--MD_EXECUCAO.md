# A2 — feat/painel-supabase — MD de execução

> **Copiado no merge da onda A** (main, `C:\dev\Sintetica`). Os worktrees citados abaixo (`C:\dev\Sintetica-wt\...`) existiram só durante a onda e podem já ter sido removidos; os arquivos que eles citam estão no mesmo caminho relativo no caminho principal. O texto abaixo é o registro original da branch, sem edição de conteúdo.


## RETOMADA
- **Estado (2026-10-28):** T1 a T5 **feitos e testados no remoto**. Projeto `sintetica-painel` criado (ref `kjybgnhplzzqtutsbcdw`, São Paulo), 3 migrations e seed aplicados, schema `painel` exposto na API, `verifica.sql` 83/83 local e remoto, REST remoto 18/18, Vault ok. A2-1 a A2-6 do aceite passam (tabela abaixo).
- **Falta (fora do alcance desta sessão):** o **Gabriel** colocar `A2A_SUPABASE_URL` e `A2A_SUPABASE_KEY` no computador do Grok (T6, passo humano) e guardar a senha do banco e a chave de serviço no gerenciador de senhas dele antes do worktree ser limpo.
- **Worktree:** `C:\dev\Sintetica-wt\painel-supabase` · **Branch:** `feat/painel-supabase` (base `origin/main` a105a12; a `main` avançou, sem rebase) · push em `origin/feat/painel-supabase` (hash no `git log`).
- **Natureza:** infra viva. Migration e env table sobem com commit e push na branch da tarefa.

## Aceite
| id | verificação | estado | evidência (2026-10-28, remoto `kjybgnhplzzqtutsbcdw`) |
|---|---|---|---|
| A2-1 | `select count(*) from pg_tables where schemaname='painel' and rowsecurity` = 20 | **passou** | `tabelas_com_rls: 20` |
| A2-2 | `anon` não lê o `painel`; chave de serviço: `select` em `painel.panel_users` negado, `rpc/list_accounts` 200 | **passou** | `anon`: GET `panel_users`, GET `events` e `rpc/list_accounts` = HTTP 401. Chave de serviço: GET `panel_users` = 403 (`42501`), GET `events` = 403, `rpc/list_accounts` = 200 com 8 contas |
| A2-3 | 2 eventos com a mesma `idempotency_key`: o segundo volta `duplicated`; 1 linha | **passou** | 1ª chamada `accepted`, 2ª `duplicated`, `count(*)` = 1; lote com chave repetida: `{"accepted":2,"duplicated":1,"rejected":[]}` |
| A2-4 | `verifica.sql` passa local e remoto | **passou** | local `passaram 83 · falharam 0`; remoto `passaram 83 · falharam 0 · total 83` |
| A2-5 | `git status` limpo, branch no GitHub (hash) e grep de segredos sem achados | **passou** (ver "Fechamento") | grep sem achados; hash no relatório final |
| A2-6 | Ciclo por RPC no remoto | **passou** | `register_agent` 200 → `ingest_events` (progress + run_ended) → 3 linhas em `events` e `runs.state = finished` → comando criado por SQL → `pull_commands` devolveu o id → `ack_command` `done` → `commands.status = done` → limpeza: banco com 8 agentes, 0 eventos, 0 runs, 0 comandos |

## Ler / Touch / Do not touch
- **Ler:** contratos `01`, `01b`, `02`, `03` (só o `send_message`), `06` (agentes externos), `08`; `a2a/02_referencia_stack_k2con_para_o_painel.md` (Supabase); somente leitura: `C:\dev\K2CON\supabase\README.md` e `C:\dev\K2CON\docs\ambiente\INFRAESTRUTURA.md`. O `config.toml` da K2CON **não existe**; o desta branch nasceu de `supabase init` e foi enxugado.
- **Touch:** `supabase/**`, `docs/integracoes/supabase.md`, `docs/ambiente/ENV_E_CHAVES.md`, `docs/ambiente/MUDANCAS_INFRA.md`, este MD.
- **Do not touch:** o resto; projeto Supabase da K2CON e bancos de cliente. Nenhum dado de terceiros foi lido; a listagem de projetos da CLI foi só metadados.

## Tópicos
| id | tópico | estado |
|---|---|---|
| T1 | `config.toml`, 3 migrations, `seed.sql` | **feito** |
| T2 | Teste local em Postgres 16 + `verifica.sql` | **feito** (83/83) |
| T3 | Criar projeto, link, migrations no remoto, `verifica.sql`, teste REST | **feito** (projeto criado após a autorização do Gabriel nesta sessão) |
| T4 | Vault | **feito**: extensão já habilitada; fluxo testado em `supabase/tests/vault.sql`; documentado |
| T5 | `supabase.md`, env table, `MUDANCAS_INFRA.md` | **feito** (inventário completo de chaves e configuração, só nomes) |
| T6 | Commit e push; pedir ao Gabriel `A2A_SUPABASE_URL` e `A2A_SUPABASE_KEY` no Grok | commit e push feitos; **pedido ao Gabriel no relatório final** |

## Decisões e divergências (para o Gabriel / o merge)
1. **Migration 0003 aditiva** (`..._painel_endurecimento_permissoes.sql`). Os contratos 01 e 01b ficam **literais**. Motivo: o contrato 01 só revoga `anon` e `authenticated`; em teste de pior caso (privilégios padrão para os três papéis) `service_role` ficou com acesso às tabelas e sequências, o que viola o invariante. A 0003 revoga isso. Sugestão: incorporar ao contrato 01 numa revisão futura. No remoto, depois da 0003, os três papéis têm 0 grants em tabelas e sequências do `painel` (medido; não medi o remoto antes da 0003, pois as três migrations foram aplicadas juntas).
2. **`ENV_E_CHAVES.md` e `MUDANCAS_INFRA.md`** não existiam na `main`; a A1 os cria. Versões mínimas aqui, só com as linhas do Supabase. **No merge:** manter a versão da A1 e acrescentar estas linhas (conflito add/add esperado e trivial).
3. Variáveis novas: `SUPABASE_DB_PASSWORD` (a CLI lê este nome) e `SUPABASE_ANON_KEY` (só o teste REST usa), além das cinco do prompt.
4. Dependências: Supabase CLI fixada em `supabase@2.121.0` via `npx` (publicada em 2026-10-14, 14 dias; a 2.122.0 saiu em 23/10 e ficou fora pela regra das duas semanas; a 2.121.0 tem `db query`). Imagem de teste: `postgres:16` (oficial). Nenhum pacote npm entra no repositório.
5. **Delta do contrato 01** (a `main` `b535e1f` acrescentou `llm_usage.request_id text unique` e `purpose text`): a migration `0001` foi regerada literal antes de qualquer aplicação no remoto; o remoto nasceu já com as colunas. `verifica.sql` ganhou 5 itens (83 no total).
6. **Contrato `06`/`01b` — formato de chamada das funções com `p jsonb`:** `Prefer: params=single-object` **não funciona** neste PostgREST (devolve `PGRST202`, HTTP 404). O corpo certo é `{"p": <json>}` (objeto no `register_agent`/`ingest_event`/`ingest_continuity`; array no `ingest_events`). Testado no remoto com a chave de serviço. **Quem implementa o CLI `a2a` (A4) e qualquer doc que cite `params=single-object` precisa corrigir.** Não mexi nos contratos (fora do meu Touch); a correção está em `docs/integracoes/supabase.md`.
7. **`vault` e `service_role`:** por padrão da plataforma, `service_role` tem `SELECT` em `vault.secrets` e `vault.decrypted_secrets` e `EXECUTE` nas funções do Vault. Não chega pela API porque `vault` não está nos schemas expostos. Não revoguei (altera padrão da plataforma, não pedido). Regra documentada: nunca expor `vault`. Decisão do Gabriel se quer revogar.
8. **Schema `painel` exposto com `supabase config push`**: o diff era só `api.schemas`; as outras 10 propriedades remotas ficaram como a plataforma criou (inclui `site_url` do Auth em `http://localhost:3000`, que o painel não usa).
9. **Windows:** `db query "<sql>"` corta o argumento na primeira quebra de linha (`npx.cmd`); SQL de várias linhas vai com `-f`. O `rest_remoto.sh` achata o SQL.
10. **Valores de segredo não vão para MD** (R5 e o invariante da branch). O pedido do Gabriel de "um MD com todas as chaves e secrets" foi atendido como **inventário completo** (nome, para que serve, onde está, como obter e trocar) mais a configuração do projeto, em `docs/integracoes/supabase.md`. Os valores estão só em `.env.local` (ignorado pelo Git). O worktree some depois do merge: o Gabriel precisa guardar a senha do banco e a chave de serviço no gerenciador de senhas dele.

## Sessões
### Sessão 1 — 2026-10-28
- **Feito:** worktree; T1; T2 (78/78, depois 83/83 com o delta do contrato 01); push parcial; **T3 após a autorização do próprio Gabriel** (criar projeto, `link`, `db push` das 3 migrations, seed, `config push` do schema `painel`, `verifica.sql`, `rest_remoto.sh`); T4; T5.
- **Dificuldades resolvidas:** (a) criação do projeto negada pelo sistema de permissões enquanto a autorização vinha só de um briefing; liberada quando o Gabriel autorizou nesta sessão; (b) schema `painel` não exposto no remoto (`PGRST106`): `config push`; (c) `params=single-object` não funciona: `{"p": ...}`; (d) `npx.cmd` corta SQL com quebra de linha: `-f` ou achatar.
- **Teste rodado (rodada final de aceite):** A2-1 = 20; `verifica.sql` remoto 83/83; `rest_remoto.sh` 18/18; `vault.sql` ok.

## Evidência do teste local (T2)
Itens do `verifica.sql` (83 de 83): RLS ligada nas 20 tabelas e 0 policies; `anon`/`authenticated`/`service_role` sem privilégio em tabelas e sequências; `anon`/`authenticated` sem `USAGE` no schema e sem `EXECUTE` em função; `service_role` com `EXECUTE` só nas 12 funções do 01b; `select` direto em `painel.panel_users` negado aos três papéis (`42501`); restrições de status/valores (`23514`) e chave estrangeira (`23503`); `events.idempotency_key` única (`23505`); `llm_usage.request_id` único (`23505`) e repetível quando nulo; 17 eventos de exemplo (um por tipo) em lote, reenvio = 17 `duplicated`; itens inválidos rejeitados com índice e motivo; lote > 50 e não-array rejeitados; comando → `pull_commands` (entrega, expira vencido, reentrega, cursor) → `ack_command` (`acked`, `done`, `failed`); packet `dispatched` → `claim_packet` → `complete_packet` com evidência e `fail_packet`; `list_accounts` e `set_account_state`. No remoto o mesmo `verifica.sql` passou 83/83 (roda em transação e desfaz).
