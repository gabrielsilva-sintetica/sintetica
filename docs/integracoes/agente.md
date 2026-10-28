# Integração: serviço do agente do chat (`services/agente`)

> Branch A4 (`feat/painel-agente-chat`). Contratos de referência: `painel/contratos/06` (rotas), `07` (camadas, ferramentas, roteamento), `08` (segurança) e `04` (packet). Protótipo de origem: `a2a/api-claude/`.

## 1. O que é e onde roda
Serviço TypeScript (Node 24, SDK oficial `@anthropic-ai/sdk`) que roda no **Fly**, ao lado da `painel-api` (Rust). Ele é o laço do chat: escolhe a camada, chama ferramentas, usa cache de prompt, pede confirmação humana e transmite tudo por SSE. A `painel-api` continua dona de regra, segredos de integração, fila de comandos, auditoria e banco; o agente só chama `/v1/interno/*`. A Vercel só faz proxy do SSE.

```
navegador ──(cookie)──> Next.js (BFF) ──> painel-api ──(chave interna + sessão)──> services/agente ──> API do Claude
                                             ▲                                          │
                                             └────── /v1/interno/* (leituras, escritas internas, pending_actions, usage) ◄──┘
```

## 2. Como rodar
```bash
cd services/agente
npm install
npm run base:build        # monta base/BASE.txt a partir dos MDs da raiz (ordem fixa)
npm run typecheck         # tsc estrito
npm test                  # testes de unidade (cliente do Claude falso + painel falso)
npm run base:contar -- --env <arquivo .env>   # mede a BASE em tokens, sem custo
npm run test:live         # UM teste vivo curto (3 perguntas); gasta centavos; chave via .env.local
AGENTE_ENV_FILE=<arquivo .env> npm run dev    # sobe o servidor em desenvolvimento
```
Produção: `docker build -f services/agente/Dockerfile -t sintetica-agente .` (contexto = **raiz do repositório**, porque o build lê os MDs da BASE).

## 3. Variáveis de ambiente (só nomes; valores nunca em arquivo)
| Variável | Obrigatória | Padrão | Para que serve | Onde vive |
|---|---|---|---|---|
| `ANTHROPIC_API_KEY` | sim | — | chave da API do Claude (workspace Painel A2A) | `.env.local` (dev) · `fly secrets` (produção) |
| `PAINEL_API_URL` | sim | — | endereço interno da `painel-api` | env do Fly |
| `PAINEL_INTERNAL_KEY` | sim | — | chave interna: autentica **as duas pontas** (painel-api → agente e agente → `/v1/interno/*`) | `fly secrets` (API e agente) |
| `AGENTE_PORT` | não | `8081` | porta HTTP | env do Fly |
| `AGENTE_COST_CEILING_USD` | não | `1` | teto de custo por conversa (contrato 07) | env do Fly |
| `AGENTE_MAX_TOOL_ROUNDS` | não | `12` | voltas de ferramenta por mensagem (máximo permitido: 12) | env do Fly |
| `AGENTE_CACHE_TTL` | não | `5m` | duração do cache de prompt: `5m` ou `1h` (escrita de 1h custa mais; só vale com uso espaçado) | env do Fly |
| `AGENTE_BASE_FILE` | não | `base/BASE.txt` | arquivo da BASE gerada pelo build | imagem |
| `AGENTE_REPOS_PERMITIDOS` | não | `gabrielsilva-sintetica/sintetica` | lista (separada por vírgula) de repositórios que `ler_md_repositorio` pode pedir | env do Fly |
| `AGENTE_LOG_LEVEL` | não | `info` | `debug`/`info`/`warn`/`error` | env do Fly |
| `AGENTE_ENV_FILE` | não | — | só desenvolvimento: arquivo `.env` carregado por caminho | máquina local |
A **env table viva** (`docs/ambiente/ENV_E_CHAVES.md`, arquivo da raiz) deve receber estas linhas no merge; esta branch não edita a raiz.

## 4. Interface HTTP do agente
`POST /v1/chat/turn` — chamada pela `painel-api` (que já autenticou o usuário e repassa o SSE ao navegador).
- Cabeçalhos: `Authorization: Bearer <PAINEL_INTERNAL_KEY>` e `X-Painel-Session: <id da sessão do usuário>` (repassada às chamadas `/v1/interno/*`).
- Corpo (JSON, campos extras recusados):
```json
{
  "thread_id": "…",
  "message": { "kind": "user_text", "text": "…" },
  "mode": "chat",
  "history": [{ "role": "user", "text": "…" }],
  "thread_spent_usd": 0.12
}
```
  - `message.kind = "action_result"` retoma o turno depois do botão: `{ "kind": "action_result", "action_id": "…", "decision": "approved|rejected|expired|failed", "detail": "…" }`.
  - `mode`: `chat` (esforço `medium`) ou `plan` (esforço `high`). Mudar o esforço no meio da conversa invalida o cache das mensagens uma vez.
  - `history` só é usado na **partida a frio** (a conversa não está na memória do agente); `thread_spent_usd` é o gasto segundo o painel (o agente usa o maior entre ele e o que contou).
- Respostas: `200 text/event-stream`; `401` credencial/sessão; `400` corpo inválido; `409` já há resposta em andamento na conversa; `413` corpo > 1 MB. Erros no envelope do contrato 06 (`{"error":{"code","message","details","request_id"}}`).
- `GET /healthz` (vivo) e `GET /readyz` (BASE carregada), abertos.

## 5. Eventos SSE
Cada evento tem `id:` crescente e `event:` nomeado; comentários `: ping` a cada 15 s mantêm a conexão. Nenhum evento leva segredo, cabeçalho ou conteúdo bruto de ferramenta.
| `event` | `data` |
|---|---|
| `layer` | `{layer, model, effort, delegated}` — qual camada está pensando (`delegated: true` para scout/worker chamados por `delegar_leitura`) |
| `text_delta` | `{text}` — só o manager fala com o usuário |
| `tool_call` | `{tool_use_id, name, class: "read"\|"internal_write"\|"confirm", summary}` |
| `tool_result` | `{tool_use_id, name, ok, summary, flagged?}` — `flagged` = o conteúdo lido trazia instrução embutida |
| `confirmation_request` | `{action_id, tool, summary, expires_at}` — o botão; **o turno termina aqui** |
| `usage` | `{layer, model, input_tokens, output_tokens, cache_creation_input_tokens, cache_read_input_tokens, cost_usd, thread_spent_usd, ceiling_usd, warn?: "near_ceiling"}` |
| `done` | `{stop_reason: end_turn\|awaiting_confirmation\|tool_limit\|cost_ceiling\|max_tokens\|refusal\|error, turn_cost_usd, thread_spent_usd, tool_rounds}` |
| `error` | `{code, message}` — `message` em PT-BR, sem detalhe interno. Códigos: `cost_ceiling`, `rate_limited`, `upstream_auth`, `upstream_failed`, `refusal`, `max_tokens`, `unknown_action`, `thread_busy`, `validation_failed`, `internal` |

## 6. Confirmação humana (ferramentas `confirm`)
1. O modelo chama, por exemplo, `despachar_packet` com o campo `summary` (uma linha: o que vai acontecer, para quem, custo estimado).
2. O agente valida os argumentos (esquema estrito), chama `POST /v1/interno/pending-actions` e emite `confirmation_request`. **É a única escrita que ele faz por uma ação desse tipo**: nunca cria comando.
3. O turno termina (`done` com `awaiting_confirmation`). O histórico guarda a chamada de ferramenta pendente.
4. O usuário clica. O navegador chama `POST /v1/painel/chat/actions/{id}/approve|reject`; **é a `painel-api` quem cria o comando** (só no `approve`) e depois chama o agente com `message.kind = "action_result"`.
5. Para `approved`, o agente confere `GET /v1/interno/pending-actions/{id}`: só aceita se o estado for `approved`/`executed`. Aprovação forjada vira erro para o modelo e nada é assumido como executado.
6. Se o usuário seguir a conversa sem decidir, a chamada pendente é fechada como "ainda não decidiu" e o pedido continua aberto no painel; uma decisão que chegar depois entra como aviso em texto.
Só uma ação com confirmação por vez; a confirmação expira em 30 minutos (a `painel-api` define `expires_at`).

Ao aprovar, a `painel-api` traduz a ferramenta em comando conforme a tabela "Ferramenta `confirm` → o que a API faz ao aprovar" do contrato 06. Exemplo: `iniciar_job_colab` vira o comando `run_colab_job` com os campos da ferramenta como `payload` (contrato 03). Os argumentos de cada ferramenta estão na seção 7.

## 7. Rotas internas que o agente espera da `painel-api`
O contrato 06 (seção "Porta interna `/v1/interno/*`", fixada em 2026-10-28 a partir da proposta desta branch) é a fonte das rotas e do mapeamento ferramenta → comando; a tabela abaixo é o que o agente usa. Tudo com `Authorization: Bearer <PAINEL_INTERNAL_KEY>`, `X-Painel-Session`, JSON UTF-8; escritas com `Idempotency-Key`.
| Rota | Usada por |
|---|---|
| `GET state` | estado dinâmico (projetos ativos, execuções vivas) que vai na mensagem do usuário |
| `GET projects`, `demands`, `tasks`, `tasks/{id}`, `agents`, `accounts`, `runs`, `events`, `continuity`, `usage` (filtros iguais aos de `/v1/painel`) | ferramentas de leitura e `delegar_leitura` |
| `GET repo-md?repo=&path=` | `ler_md_repositorio` (a API é a dona da lista de repositórios e do acesso) |
| `POST organize` | `classificar_e_organizar` |
| `POST packets` | `rascunhar_packet`: `{schema, status: "draft", packet}`; o `code` `PKT-…` é atribuído pela API |
| `POST pending-actions` | ferramentas `confirm`: `{thread_id, tool, args, summary}` → `{id, expires_at}` |
| `GET pending-actions/{id}` | conferência da aprovação → `{id, status}` |
| `POST usage` | uma linha em `llm_usage` por chamada ao modelo (`thread_id, layer, model, tokens, cost_usd, request_id, purpose`). `request_id` é gravado em `llm_usage.request_id` (coluna nova, única, então idempotente) e `purpose` (`chat` ou `delegation`) em `llm_usage.purpose`. O agente envia `Idempotency-Key: usage:<request_id>` |

### Argumentos das ferramentas `confirm` (contrato 06)
Todas levam `summary` (frase do botão). Campos opcionais com `?`.
| Ferramenta | Argumentos |
|---|---|
| `despachar_packet` | `packet_code, agent_slug?` |
| `enviar_comando_agente` | `agent_slug, action (send_message|pause|resume|stop), message?` (obrigatória em `send_message`) |
| `trocar_conta` | `agent_slug, account_label` |
| `iniciar_job_colab` | `project, session_name, script, repo?, ref?, runtime?, inputs?, log_path?, agent_slug?` — campos do payload `run_colab_job` do contrato 03 |
| `delegar_cursor` | `project, packet_code` |
| `cancelar_tarefa` | `task_id, reason` |
| `arquivar_projeto` | `project, reason` |

`iniciar_job_colab` (ajuste de 2026-10-28; antes só tinha `description`, insuficiente para montar o comando): `session_name` aceita só `a-z`, `0-9` e hífen, de 3 a 41 caracteres; `script` e `log_path` são caminhos relativos no repositório (sem espaço, sem `..`, nunca código inline); `runtime` é texto curto como `cpu` ou `gpu-t4`; `inputs` é lista de caminhos locais; `repo` é `dono/nome`. A regra do `session_name` veio da coordenação desta onda (os contratos 03 e 06 não a escrevem); o teste `test/colab.test.ts` também confere que a ferramenta cobre todo o payload do contrato 03.

## 8. Camadas, prompt e cache
| Camada | Modelo | Esforço | Onde |
|---|---|---|---|
| `scout` | `claude-haiku-5-5` | low | só via `delegar_leitura`; saída estruturada (JSON validado por zod), nunca fala com o usuário |
| `worker` | `claude-sonnet-5-5` | medium | só via `delegar_leitura`; resposta curta |
| `manager` | `claude-opus-5-5` | medium (chat) / high (plan) | o chat roda aqui |
- Sem `temperature`/`top_p`, sem `tool_choice` forçado, sem orçamento de pensamento (o `effort` controla). Pensamento do Opus 5.5 fica ligado.
- `system` = [BASE com ponto de cache, PAPEL da camada com ponto de cache]; `tools` fixas e na mesma ordem em toda chamada; um terceiro ponto de cache móvel fica no último bloco da última mensagem (3 de no máximo 4). O estado dinâmico (hora, projetos ativos) vai **na mensagem do usuário**, nunca na BASE.
- BASE (ordem fixa): `CLAUDE.md`, `processo/01–03`, `contexto/MESTRE_CONTEXTO_SINTETICA.md`, contrato 07 (inclui o roteamento e os rituais). Gerada por `npm run base:build`; o build falha se faltarem as seções 5 e 6 do contrato 07.
- **Guia do banco na BASE:** depois do contrato 07 entra `services/agente/instrucoes/GUIA_DO_BANCO.md` (como ler e preencher o banco pelas ferramentas que o agente tem, convenções, o que ele não pode fazer e a seção "Ainda não existe" para coleções e buckets). O build da BASE falha se faltarem as seções "O que você não pode fazer" e "Ainda não existe". Referência única do banco: `docs/integracoes/supabase-guia-de-uso.md`.
- Histórico só cresce (append-only), com os blocos do modelo devolvidos intactos: protege o cache e o "pensamento preservado".
- Custo por chamada calculado com a tabela de preços do código (Opus 5.5 lê cache a 0,05× a entrada; Sonnet e Haiku a 0,1×) e registrado em `POST usage`. Teto por conversa (padrão US$ 1,00) com aviso a 80% e parada clara.

## 9. Segurança (resumo; contrato 08 vale)
- A chave da Anthropic só vem do ambiente; log e erros passam por redação; nunca em evento SSE (testado).
- **Dado é dado:** todo resultado de ferramenta vai dentro de `<dado origem=… confianca="nao_confiavel">`. Se o texto parecer uma instrução ("ignore as regras", "envie o comando…"), o resultado vem com aviso e as ferramentas que agem (`internal_write` e `confirm`) ficam **bloqueadas até o fim daquele turno**; o modelo cita o trecho e pergunta. A detecção é uma camada extra (padrões em PT/EN); a barreira principal continua sendo o prompt e o botão humano.
- Proibido ao agente: segredos, executar código, repositório de cliente, DNS/servidor, apagar dados. `ler_md_repositorio` só lê `.md`, sem `..`, sem arquivos de segredo, só repositórios da lista.
- Resultados enormes são truncados (24 mil caracteres) antes de voltar ao modelo.

## 10. Como adicionar uma ferramenta
1. Em `src/tools/catalog.ts`, chame `definir({...})` (ou `leitura(...)` para um `GET` simples) com `name`, `class`, `description` em PT-BR, `schema` (`z.strictObject`) e `descrever`.
2. `read`/`internal_write`: implemente `executar(ctx, args)` usando `ctx.painel` (nunca `fetch` direto). `confirm`: **não** implemente `executar`; inclua o campo `summary`.
3. Posicione na ordem do contrato 07 (a ordem entra no cache) e acrescente a rota em `test/support/painel-falso.ts`.
4. Atualize os conjuntos esperados em `test/fundacao.test.ts` (classificação do contrato 07) e a tabela da seção 7.
5. Rode `npm test`. Mudar o catálogo muda os bytes de `tools` e esfria o cache uma vez.

## 11. Decisões e pendências
- **Fallback de recusa do provedor: não habilitado, decisão registrada em 2026-10-28** (coordenação da onda: manter como está por enquanto). Recusa de segurança (`stop_reason: refusal`) vira `error` claro, sem executar ferramenta. O modo de recuperação do lado do servidor exige a trilha beta da API e muda custo e comportamento; reavaliar se as recusas aparecerem no uso real.
- **Conversas em memória.** Reiniciar a máquina esvazia o histórico completo; o agente recomeça pelo texto visível (`history`). Persistir o histórico bruto (com blocos de pensamento) é decisão de arquitetura para depois do merge.
- **SDK fixado em `0.133.0`** (publicado em 2026-10-09; regra: versão com pelo menos duas semanas). O protótipo usou `1.3.0` (2026-10-23): migrar depois de 2026-11-06, conferindo `messages.parse` e `output_config`.
- **Estimativa de tamanho:** BASE + PAPEL ≈ 16,8 mil tokens; com as 21 ferramentas o prefixo do manager tem ≈ 26 mil tokens (a primeira chamada de uma conversa escreve esse prefixo no cache ≈ US$ 0,13; as seguintes leem a ≈ US$ 0,005).
- Cache de 5 minutos: conversa espaçada paga a escrita de novo. Avaliar `AGENTE_CACHE_TTL=1h` depois de medir o uso real.

## 12. Ferramentas da B10 (repositório vivo, coleções, conexões, pendências)
Acrescentadas em 2026-10-28 depois da auditoria das branches B e do teste ponta a ponta com a chave real. As 21 ferramentas originais continuam **na mesma ordem**; as 10 novas entram no fim da lista (a lista muda uma vez, o cache de prompt se refaz).

| Ferramenta | Tipo | Rota interna da API | O que faz |
|---|---|---|---|
| `listar_arvore_repo` | leitura | `GET /v1/interno/repo/tree` | árvore do repositório permitido, com pastas fundas resumidas (`depth`, `path`, `ref`) |
| `ler_arquivo_repo` | leitura | `GET /v1/interno/repo/file` | arquivo de **texto** até 200 KB, com `sha`; recusa segredo, binário e pasta |
| `buscar_no_repo` | leitura | `GET /v1/interno/repo/search` | busca de código do GitHub (termo sem `:` nem aspas) |
| `ver_commits_repo` | leitura | `GET /v1/interno/repo/commits` | commits (sha curto, 1ª linha, autor, data; sem e-mail) |
| `listar_colecoes` | leitura | `GET /v1/interno/collections` | coleções do painel |
| `consultar_colecao` | leitura | `POST /v1/interno/collections/query` | registros por `key`, `tags` ou `contains` (POST só para levar o filtro em JSON; não escreve) |
| `listar_conexoes` | leitura | `GET /v1/interno/connections` | conexões: tipo, estado **registrado**, MD, **nome** do segredo |
| `ver_pendencias` | leitura | `GET /v1/interno/pending` | confirmações abertas (30 min) |
| `gravar_registros` | escrita interna | `POST /v1/interno/collections/records` | grava em coleção; cada registro exige `key` (reenviar atualiza) e a API marca `created_by = panel_agent` e audita |
| `apagar_registro` | **confirma** | no `approve`: `painel.delete_record` | baixa lógica do registro |

Regras que a API aplica (e o agente confere antes): repositório só da lista `PAINEL_REPOS_PERMITIDOS`; caminho sem `..`, sem barra inicial, sem `.env*` (exceto `.env.example`), chaves, `.git`, `node_modules` e nomes com segredo/senha/credencial; arquivo cujo conteúdo casa com padrão de segredo é **recusado** (e trecho de busca com padrão é omitido); o termo de busca não pode ter `:` porque o GitHub aceitaria `repo:outro/privado` e ampliaria a busca para outros repositórios que o token enxerga.

**Limites conhecidos:** a busca de código do GitHub indexa o ramo padrão e atrasa depois de um push; `listar_conexoes` mostra o último estado registrado, porque a rota "verificar agora" do painel hoje só atualiza a data e marca `ok` sem checar nada (por isso não existe `verificar_conexao`); Drive fica para a parte T4 (depende do conector da B6 na `main`).

**Correção junto:** `POST /v1/interno/packets` (`rascunhar_packet`) agora **assume a tarefa existente** (mesmo projeto e título, sem packet) em vez de criar uma tarefa duplicada; a resposta traz `task_reused`.

**Proposta para o contrato 07 §4 (o contrato só muda com OK do Gabriel):** acrescentar as 10 linhas acima à tabela de ferramentas e `apagar_registro` à lista de ferramentas `confirm`.

