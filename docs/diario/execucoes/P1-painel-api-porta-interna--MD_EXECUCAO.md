# MD de Execução — P1 fix/painel-api-porta-interna

```markdown
<!-- RETOMADA -->
- Estado atual: T1 a T4 prontos e testados (commit 1 = T1–T3, commit 2 = T4). Nada pendente nesta branch.
- Próximo ato: o agente de merge integra a branch na main (sem push feito aqui). Falta, fora desta branch: testar o chat com o serviço do agente REAL (precisa de `ANTHROPIC_API_KEY`) e a interface (`apps/painel`) ainda não usa as rotas de chat.
- Bloqueios: nenhum.
<!-- /RETOMADA -->
```

## Identificação
- ID: P1
- Branch: `fix/painel-api-porta-interna` (cortada de `2913a7c`)
- Worktree: `C:\dev\Sintetica-wt\painel-api-fix`
- Origem: achado do merge da onda A. A API real tinha rotas `/v1/interno/*` com nomes diferentes dos do contrato 06; o agente do chat recebia 404 em todas.

## Ler (feito)
Receita de teste local (notas do merge), contrato 06 (porta interna e tabela "Ferramenta confirm"), contrato 07 §4, `docs/integracoes/agente.md` §6–§7, `services/agente/src/painel/client.ts`, servidor falso do agente, `interno.rs`, `rotas/mod.rs`, `docs/integracoes/painel-api.md`, MD de execução da A3. Também: contratos 03 e 04 (schemas), migrations 01 e 01b, `services/agente/src/tools/catalog.ts` e `packet.ts` (formato exato dos corpos).

## Touch
`services/painel-api/**`, `crates/a2a-core/**`, `docs/integracoes/painel-api.md`, `docs/ambiente/ENV_E_CHAVES.md` (só a seção A3), este MD.

## Do not touch
`painel/` (contratos), `supabase/` (migrations), `services/agente`, `apps`, `packages`, raiz.

## Tópicos
- [x] **T1** Porta interna conforme o contrato 06 (`src/rotas/interno.rs`): `GET state | projects | demands | tasks | tasks/{id} | agents | accounts | runs | events | continuity | usage | repo-md | pending-actions/{id}` e `POST organize | packets | pending-actions | usage`. `Authorization: Bearer` (comparação em tempo constante) + `X-Painel-Session` + `Idempotency-Key` (a resposta fica no `audit_log`; o lock de aviso evita corrida). Rotas em português removidas (sem apelidos: os POST tinham corpo diferente).
- [x] **T2** Mapeamento ferramenta → comando (`src/acoes.rs`): as 7 ferramentas; destinatário padrão `grok-bot-1`; execução ativa resolvida por `agent_slug`; comando validado em `a2a-core::validar_json_comando` (schema do contrato 03) antes de gravar; `approve` em uma transação (falhou = nada fica, ação `failed`); `reject`; expiração em 30 min. `POST /v1/painel/packets/{code}/dispatch` passou a usar o mesmo caminho (antes gravava o corpo inteiro do packet no payload, o que o schema 03 recusa).
- [x] **T3** Testes (`tests/porta_interna.rs`, 19 testes) e costura (`tests/costura/`). Os 8 testes da A3 seguem verdes (o A3-6 foi atualizado para a rota nova).
- [x] **T4** Repasse do chat (`src/rotas/chat.rs`, `tests/chat.rs`): `POST/GET /v1/painel/chat/threads`, `GET .../threads/{id}`, `POST .../threads/{id}/messages` (SSE do agente repassado evento a evento; a conversa é gravada em `chat_messages`), e `approve`/`reject` que executam e chamam o agente com `action_result` (em SSE com `Accept: text/event-stream`, ou em segundo plano). Variável nova `AGENTE_URL` (só o nome) na seção A3 da tabela de ambiente. `reqwest` passou de dependência de teste para dependência normal (mesma versão já travada no `Cargo.lock`, sem versão nova).

## Decisões tomadas (ver também o relatório)
- `executed` é o estado final de uma ação aprovada com sucesso (o agente aceita `approved` ou `executed`).
- Comando nascido do clique: `created_by = panel_agent`, `requires_confirmation = true`, `confirmed_at = now()`. Pela interface (`dispatch`): `created_by = human`, `requires_confirmation = false`.
- `GET repo-md` lê do espelho `continuity_docs` (não há acesso ao GitHub na API). Lista de repositórios: `PAINEL_REPOS_PERMITIDOS` (nome novo na tabela de ambiente, seção A3).
- `organize.update_task` recusa `status = canceled` (cancelar exige confirmação, ferramenta `cancelar_tarefa`).
- `delegar_cursor` também despacha o rascunho (o Grok só reivindica packet `dispatched`); `cancelar_tarefa` cancela os packets `draft`/`dispatched` da tarefa.
- `state` é compacto de propósito: o agente corta o texto em 1500 caracteres e o jsonb ordena as chaves por tamanho.

## Aceite
| id | verificação | estado | evidência |
|---|---|---|---|
| P1-1 | as rotas do contrato 06 respondem com o formato do servidor falso do agente | ok | costura: 27 chamadas do `PainelClient` real, todas OK (abaixo); testes `leituras_do_contrato_06`, `state_*`, `organize_*`, `rascunhar_packet_*` |
| P1-2 | `POST usage` idempotente por `request_id`, grava `purpose` | ok | `usage_idempotente_por_request_id_e_grava_purpose` (201 → 200 `duplicated`, 1 linha, `purpose` e colunas de cache) |
| P1-3 | `POST pending-actions` → `{id, expires_at}` (30 min); `GET` devolve `{id, status}` | ok | `pending_action_devolve_id_e_validade_de_30_minutos`, `pending_action_vencida_*` |
| P1-4 | cada ferramenta `confirm` gera o comando certo ao aprovar e o comando valida no schema 03 | ok | 9 testes de `approve` (um por ferramenta + colab recusado + rollback); `comando_valido()` valida cada comando no schema; `pull_commands` real validado em `despachar_packet_cria_start_task_so_no_approve` |
| P1-5 | 8 testes antigos continuam verdes | ok | `cargo test -p painel-api`: 8 passed (integracao) + 19 passed (porta_interna) |
| P1-6 | `PainelClient` real contra a API real local | ok | saída abaixo |
| P1-7 | chat: SSE repassado em fluxo, conversa gravada, `action_result` ao agente | ok | `tests/chat.rs` (6 testes, agente falso): `mensagem_repassa_o_sse_em_fluxo_e_grava_a_conversa`, `confirmacao_de_ponta_a_ponta_com_o_agente`, `expirada_ou_falha_tambem_avisam_o_agente`, `conversa_ocupada_*`, `sem_agente_configurado_*`, `conversas_criar_listar_e_ver` |

### Evidência dos testes (Postgres 16 novo `fixapi-pg2`, só com as migrations reais; antes, 2 rodadas seguidas em `fixapi-pg` já com dados)
```
cargo test -p a2a-core      -> 8 passed
cargo test -p painel-api    -> chat: 6 passed (1.78s); integracao: 8 passed (2.77s); porta_interna: 19 passed (2.39s)
costura (rodar.sh)          -> COSTURA OK (todas as linhas abaixo OK também neste banco novo)
```

### Teste de costura (`bash services/painel-api/tests/costura/rodar.sh`; chave de teste gerada na hora, não impressa)
```
OK    GET state -> {"active_projects":[{"open_tasks":0,"slug":"costura-6fb6d9bb"},...
OK    GET projects -> [{"id":"04e8d0e7-…","kind":"internal","name":"Costura 6fb6d9bb","open_tasks":0,...
OK    GET demands -> []
OK    POST organize -> {"applied":3,"results":[{"id":"8a6fd205-…","index":0,"op":"create_demand"},...
OK    POST organize (reenvio, mesma Idempotency-Key) -> {"applied":3,"results":[{"id":"8a6fd205-…",...   (mesma resposta, nada duplicado)
OK    GET tasks -> [{"assignee":null,"branch":null,...
OK    GET tasks/{id} -> {"acceptance":[],"assignee":null,...
OK    GET agents | accounts | runs | events | continuity | usage
OK    GET repo-md (404: MD ainda não salvo) -> {"status":404,"code":"not_found"}
OK    validarRascunho (zod do agente) -> "ok"
OK    POST packets -> {"code":"PKT-20261028-036","packet_id":"3a54074d-…","status":"draft","task_id":"7f6072eb-…"}
OK    POST pending-actions -> {"id":"15746b6c-…","expires_at":"2026-10-28T15:08:44.444224Z"}
OK    expires_at = agora + 30 min -> {"minutos":30}
OK    POST pending-actions (reenvio, mesma Idempotency-Key) -> mesmo id
OK    GET pending-actions/{id} (antes do clique) -> {"id":"15746b6c-…","status":"pending"}
OK    POST /v1/painel/chat/actions/{id}/approve (clique do usuário) -> {"status":200,"corpo":{...,"result":{"command_id":"…"}}}
OK    GET pending-actions/{id} (depois do clique) -> {"id":"15746b6c-…","status":"executed"}
OK    POST usage -> (sem corpo)
OK    POST usage (reenvio, mesmo request_id) -> (sem corpo)
OK    GET usage?group=layer -> {"from":null,"group":"layer","groups":[{...,"key":"manager"...
OK    POST pending-actions inválido vira PainelApiError -> {"status":422,"code":"validation_failed"}

COSTURA OK: o PainelClient do agente fala com a painel-api real.
```

## Sessões
- **Sessão 1 (2026-10-28):** leitura da lista; Postgres 16 local `fixapi-pg` (porta 55440) com as migrations reais; T1–T3 implementados e testados; costura rodando. Dois deslizes no caminho, já corrigidos: (a) um `painel-api.exe` de teste ficou vivo na porta 18080 e bloqueava o `cargo test` (o `rodar.sh` agora encerra o servidor que sobe); (b) `proximo_codigo` quebrava com códigos de packet fora do padrão `PKT-AAAAMMDD-NNN` (o teste A3-5 grava `PKT-20261028-a3f`); agora só considera códigos no padrão.
- **Sessão 1, parte 2 (T4):** chat implementado depois do commit 1. Ajustes feitos no caminho: o teste A3-5 gerava código de packet com 3 caracteres hex aleatórios, que às vezes colidiam com os códigos `PKT-AAAAMMDD-NNN` que a porta interna atribui (agora usa `PKT-TESTE-<uuid>`); `decidir` passou a devolver `expired` como decisão (com o erro dentro) para o chat avisar o agente; os helpers dos testes foram para `tests/comum/mod.rs`.
- Ambiente: o worktree não tem `node_modules`; a costura usou uma junção temporária para o `node_modules` da main (somente leitura, ignorada pelo Git, removida ao fim).
