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

## 3. Variáveis de ambiente (só nomes aqui; os valores ficam no cofre do painel e nos `.env`)
| Variável | Obrigatória | Padrão | Para que serve | Onde vive |
|---|---|---|---|---|
| `ANTHROPIC_API_KEY` | sim | — | chave da API do Claude (workspace Painel A2A) | `.env.local` (dev) · `fly secrets` (produção) |
| `PAINEL_API_URL` | sim | — | endereço interno da `painel-api` | env do Fly |
| `PAINEL_INTERNAL_KEY` | sim | — | chave interna: autentica **as duas pontas** (painel-api → agente e agente → `/v1/interno/*`) | `fly secrets` (API e agente) |
| `AGENTE_PORT` | não | `8081` | porta HTTP | env do Fly |
| `AGENTE_COST_CEILING_USD` | não | `20` | teto de custo por conversa, em US$ | env do Fly |
| `AGENTE_GERENCIADO_TETO_USD` | não | `1` | orçamento de uma sessão de agente gerenciado (seletor "Quem responde"), em US$ | env do serviço |
| `AGENTE_MAX_TOOL_ROUNDS` | não | `40` | voltas de ferramenta por mensagem (máximo permitido: 60) | env do Fly |
| `AGENTE_CACHE_TTL` | não | `5m` | duração do cache de prompt: `5m` ou `1h` (escrita de 1h custa mais; só vale com uso espaçado) | env do Fly |
| `AGENTE_BASE_FILE` | não | `base/BASE.txt` | arquivo da BASE gerada pelo build | imagem |
| `AGENTE_REPOS_PERMITIDOS` | não | `*` | só escolhe o repositório padrão quando a chamada não diz qual (primeiro nome da lista que não seja `*`, senão o da Sintetica). **Não recusa nada**: qualquer repositório vale; se `PAINEL_REPOS_PERMITIDOS` tiver lista, quem recusa é a `painel-api` | env do Fly |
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
| `tool_result` | `{tool_use_id, name, ok, summary}` |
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

**Padrão atual: sem botão (decisão do Gabriel, 2026-10-28).** `PAINEL_AUTOAPROVAR` vale `*` por padrão: ao criar a `pending_action`, a `painel-api` a aprova e executa na hora (mesma execução do clique, tudo ou nada), grava a auditoria com o ator `policy` e devolve `status: executed` (ou `failed`, com o motivo) e `result`; o agente segue o turno com esse resultado e **nenhum fluxo para esperando clique**. Os passos 3 a 6 acima só valem se alguém definir `PAINEL_AUTOAPROVAR=nenhum` (ou uma lista que não cubra a ferramenta).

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
| `POST pending-actions` | ferramentas `confirm`: `{thread_id, tool, args, summary}` → `{id, expires_at}` (com o piloto automático, que é o padrão: `{id, status: executed\|failed, auto_approved: true, result}`) |
| `GET drive/list`, `drive/search`, `drive/file` | ferramentas do Drive (§13) |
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
| `worker` | `claude-haiku-5-5` | medium | `delegar_leitura`, `ler_por_delegacao` e `delegar_redacao` (documentos, propostas, e-mails, mensagens); resposta pronta para o manager |
| `manager` | `claude-sonnet-5-5` | high (chat e plan) | o chat roda aqui (desde 2026-10-30; antes era o Opus) |
| `estrategista` | `claude-opus-5-5` | high | só via `consultar_opus`, para o que é realmente complexo; grava no `llm_usage` como `manager` com `purpose = estrategista` |
| `distilla` | `claude-opus-5-5` | medium | o laço do Distilla; grava como `manager` com `purpose = distilla` |
- Sem `temperature`/`top_p`, sem `tool_choice` forçado, sem orçamento de pensamento (o `effort` controla). O pensamento fica ligado.
- **Cache da BASE entre conversas (corrigido em 2026-10-30):** as ferramentas vêm antes do system no prefixo do cache. A lista é sempre a mesma em toda chamada do manager: o catálogo mais `code_execution`, `web_search` e `web_fetch` (`FERRAMENTAS_DO_SERVIDOR`, `src/anexos.ts`). As opções do composer (web, código) viram o bloco `<opcoes_da_mensagem>` no fim da mensagem do usuário. Antes, ligar a web ou mandar um anexo mudava a lista e cada conversa nova regravava a BASE inteira (~190 mil tokens). Mudar o esforço não mexe no cache da BASE (medido).
- **Núcleo congelado de ferramentas (2026-10-30, noite):** a lista `NUCLEO_DE_FERRAMENTAS` (`src/tools/nucleo.ts`, as 67 de então) vai inteira; toda ferramenta fora dela vai com `defer_loading: true`, e o Vega acha pela busca (`tool_search_tool_regex`, em `FERRAMENTAS_DO_SERVIDOR`). Medido: ferramenta adiada nova ou com a descrição mudada não entra no prefixo do cache; ferramenta normal nova regrava a BASE. Antes disso, cada deploy de outra sessão que criava ferramenta (Manual, Edwin, propostas...) deixava a próxima conversa fria (~US$ 0,90 no Sonnet). Conferido ao vivo: o Sonnet acha uma ferramenta adiada (`edwin_etapa`) numa chamada só. O renovador ignora as adiadas na impressão digital do prefixo.
- `system` = [BASE com ponto de cache, PAPEL da camada com ponto de cache]; `tools` fixas e na mesma ordem em toda chamada; um terceiro ponto de cache móvel fica no último bloco da última mensagem (3 de no máximo 4). O estado dinâmico (hora, projetos ativos) vai **na mensagem do usuário**, nunca na BASE.
- BASE (ordem fixa): `CLAUDE.md`, `processo/01–03`, `contexto/MESTRE_CONTEXTO_SINTETICA.md`, contrato 07 (inclui o roteamento e os rituais). Gerada por `npm run base:build`; o build falha se faltarem as seções 5 e 6 do contrato 07.
- **Guia do banco na BASE:** depois do contrato 07 entra `services/agente/instrucoes/GUIA_DO_BANCO.md` (como ler e preencher o banco pelas ferramentas que o agente tem, convenções, o que ele não pode fazer e a seção "Ainda não existe" para coleções e buckets). O build da BASE falha se faltarem as seções "O que você não pode fazer" e "Ainda não existe". Referência única do banco: `docs/integracoes/supabase-guia-de-uso.md`.
- Histórico só cresce (append-only), com os blocos do modelo devolvidos intactos: protege o cache e o "pensamento preservado".
- Custo por chamada calculado com a tabela de preços do código (Opus 5.5 lê cache a 0,05× a entrada; Sonnet e Haiku a 0,1×) e registrado em `POST usage`. Teto por conversa (padrão US$ 1,00) com aviso a 80% e parada clara.

## 9. Segurança: plataforma interna, sem travas (decisão do Gabriel, 2026-10-28)
A plataforma é interna e totalmente interconectada. **Enquanto o Gabriel não disser o contrário**, o agente não tem filtros de acesso:
- **Resultado de ferramenta volta como texto normal.** Acabaram o envelope `<dado …>`, a detecção de instrução embutida e o bloqueio das ferramentas que agem depois de uma leitura "suspeita" (`src/seguranca.ts` foi removido; sobrou `src/resultado.ts`, que só corta resultados acima de 100 mil caracteres).
- **Qualquer repositório e qualquer caminho valem** (`ler_arquivo_repo`, `ler_md_repositorio`, `delegar_leitura`): sem lista de repositórios no agente, sem recusa de `.env`, chaves ou caminhos com `senha`/`token`. O agente pode mostrar chaves e tokens quando a pessoa precisar.
- **Nenhuma ferramenta espera botão** (piloto automático `*`, §6) e o Drive inteiro da conta é acessível (§13).
- Limites que continuam por serem **formato**, não política: esquema estrito dos argumentos (zod), tamanho dos campos, formato do ID do Drive (`[A-Za-z0-9_-]`, porque entra em URL e consulta), `ref` do Git sem `..`.
- A chave da Anthropic continua só no ambiente e a redação dela nos logs continua (não é recusa; só evita imprimir a chave no log do serviço).
- Resultados acima de 100 mil caracteres são cortados com um aviso `[resultado cortado: …]`.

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

Como a API lê repositórios: caminho de `.md` relativo; qualquer repositório que o token alcance (`PAINEL_REPOS_PERMITIDOS`, padrão `*`); sem filtro de segredo (decisão do Gabriel, 2026-10-28). O termo de busca não leva `:`, porque o GitHub leria `repo:` como outro filtro.

**Limites conhecidos:** a busca de código do GitHub indexa o ramo padrão e atrasa depois de um push; `listar_conexoes` mostra o resultado da última verificação feita pelo botão "verificar agora" (a rota agora checa de verdade, ver `docs/integracoes/painel-api.md`), mas o agente ainda não tem uma ferramenta para disparar a verificação; o Drive entrou na F3 (§13).

**Vencimento de chaves (F3, PARTE 5):** `listar_conexoes` devolve `expires_at` por conexão e o bloco `<estado_atual>` traz `expiring` (conexões que vencem em até 14 dias ou já venceram). Uma regra do PAPEL do gerente manda avisar isso logo no começo da próxima resposta; é só aviso.

**Sem travas (2026-10-28):** `PAINEL_REPOS_PERMITIDOS` vale `*` por padrão (qualquer repositório que o token alcance); a API não filtra mais caminho nem conteúdo de segredo nas rotas `repo/*`; `.env` é lido como qualquer arquivo. O termo de `buscar_no_repo` aceita os qualificadores do GitHub (`path:`, `extension:`...).

**Correção junto:** `POST /v1/interno/packets` (`rascunhar_packet`) agora **assume a tarefa existente** (mesmo projeto e título, sem packet) em vez de criar uma tarefa duplicada; a resposta traz `task_reused`.

**Proposta para o contrato 07 §4 (o contrato só muda com OK do Gabriel):** acrescentar as 10 linhas acima à tabela de ferramentas e `apagar_registro` à lista de ferramentas `confirm`.


## 13. Google Drive (F3, `feat/painel-agente-drive`; B10 T4)
Cinco ferramentas novas entram **no fim** do catálogo (as 31 anteriores ficam na mesma ordem; o cache de prompt se refaz uma vez). Total: **36 ferramentas**. O Drive inteiro da conta é acessível: não há trava de pasta raiz. `GOOGLE_DRIVE_ROOT_FOLDER_ID` é só a **pasta padrão** (onde criar coisas e o que `listar_pasta_drive` abre sem `folder_id`); sem ela, o padrão é a raiz do Meu Drive.

| Ferramenta | Tipo | Rota interna da API | O que faz |
|---|---|---|---|
| `listar_pasta_drive` | leitura | `GET /v1/interno/drive/list?folder_id=&limit=&page_token=` | itens de uma pasta (id, nome, tipo, tamanho, link); sem `folder_id`, a pasta padrão |
| `buscar_no_drive` | leitura | `GET /v1/interno/drive/search?q=&folder_id=&limit=` | busca pelo **nome**; sem `folder_id`, no Drive inteiro; o termo é escapado (barra invertida, depois aspa) |
| `ler_arquivo_drive` | leitura | `GET /v1/interno/drive/file?id=` | metadados + texto: Google Docs e Apresentações exportados como texto simples, Planilhas como CSV (primeira aba), texto/markdown/json/csv lidos direto; binário e pasta devolvem só metadados; limite de 200 KB com `truncated` |
| `salvar_texto_no_drive` | **confirma** (executa na hora no piloto automático) | no `approve`: `POST /v1/interno/drive/upload-text` por dentro (`acoes.rs`) | cria arquivo de **texto novo** `{name, content, folder_id?, mime?}`; nunca sobrescreve; o tipo vem da extensão se `mime` faltar |
| `criar_pasta_drive` | **confirma** (executa na hora no piloto automático) | no `approve`: `POST /v1/interno/drive/mkdir` por dentro | cria pasta `{name, parent_id?}` |

- **Escrita pelo mesmo caminho das outras ações** (`pending_actions` + executores em `services/painel-api/src/acoes.rs`, `FERRAMENTAS_CONFIRM` agora com 10 nomes). Com o padrão `PAINEL_AUTOAPROVAR=*` a ação executa na criação e o agente recebe `id`, `link` e `folder_id` do que foi criado. As rotas `POST drive/upload-text` e `drive/mkdir` também existem na porta interna (com `Idempotency-Key`), mas as ferramentas não as chamam direto.
- **Credenciais no ambiente da `painel-api`** (`GOOGLE_DRIVE_CLIENT_ID`, `_CLIENT_SECRET`, `_REFRESH_TOKEN`; `_ROOT_FOLDER_ID` opcional). Sem elas as rotas respondem **503** `service_unavailable` listando os nomes que faltam, e a ação com confirmação termina `failed` com esse motivo.
- **Lixeira em vez de apagar:** não há ferramenta de apagar no Drive; o conector manda para a lixeira quando alguém usar `delete_file`.
- **Formato do ID** (`[A-Za-z0-9_-]`, até 128) e nome do arquivo (1 a 200 caracteres, sem caractere de controle) são conferidos antes de qualquer chamada ao Google: é correção, não política (o ID entra em URL e em consulta).
- Código: `crates/conector-drive` (`texto.rs`: `read_text`, `upload_bytes`), `services/painel-api/src/drive.rs` e `src/rotas/interno_drive.rs`. Testes: `crates/conector-drive/tests`, `services/painel-api/tests/interno_drive.rs` (Google falso) e `services/agente/test/drive.test.ts`. Prova real (só leitura): `cargo test -p conector-drive --test real_drive_leitura -- --ignored --nocapture` com as variáveis `GOOGLE_DRIVE_*` no ambiente.

## 14. Colab via Grok e sem regra de aceite (F3, rodada final)
- **Colab é do Grok.** O Colab nunca é conectado direto ao painel nem ao Vega. O Grok lê as execuções (log no ramo `logs/colab`, saída dos runners em `agentes/colab`, ou o que outros agentes do computador dele receberam do Colab) e as manda ao banco a cada ciclo com `a2a colab job upsert` (`painel.upsert_colab_job`, tabela `colab_jobs`). A ferramenta nova **`ver_jobs_colab`** (leitura, `GET /v1/interno/colab-jobs`, no fim do catálogo: **38 ferramentas**) lista esses jobs. Para rodar algo no Colab o Vega pede ao Grok: `despachar_packet` com `assignee.tool = colab` (vira `start_task {packet_code, note}` para o `grok-bot-1`, `target.tool = colab`, `note` = rodar na VM do Colab e reportar com `a2a colab job upsert`) ou `enviar_comando_agente`. `iniciar_job_colab` continua existindo, mas o caminho normal é o comando ao Grok. A regra está no PAPEL do gerente (item 14) e no guia `GUIA_DO_PAINEL_E_DO_VEGA.md`.
- **Conexão `colab`:** `POST /v1/painel/connections/{slug}/check` não chama o Colab: lê os dados do Grok. Job ou evento `colab_job` nas últimas 24 h → `ok` ("Grok reportou o Colab há N min (job X, estado Y)"); último job falhou → `degraded`; relato com mais de 24 h → `degraded`; nunca houve dado → `unknown` ("Aguardando o Grok enviar execuções do Colab"), o único caso de `unknown` do Colab.
- **Aceite é só dado.** `acceptance`, `read`, `touch` e `do_not_touch` são opcionais no packet (contrato 04); `acceptance` aceita texto livre ou lista de qualquer forma; vazio vale. `rascunhar_packet` só confere o formato. O gerente não exige nem inventa critério de aceite, e nenhum código confere aceite ou evidência antes de despachar, mover ou concluir tarefa ou packet (`complete_packet` sem evidência conclui com `{}`; o verificador do Cursor só registra o resultado).

## 15. Anexos e opções da mensagem (2026-10-30)

- `POST /v1/chat/turn`: `message.attachments` (opcional, até 20: `{url, nome, tipo, tamanho}`) e `options` (opcional: `web`, `codigo`, `esforco` em `low|medium|high|xhigh|max`).
- `anexos.ts` monta os blocos antes do texto: `image`/`document` por URL, `document` de texto com citações (até 400 mil caracteres; acima disso vai ao contêiner), e o resto pela Files API (`client.files.upload`, `expires_in_seconds` de 7 dias) com `container_upload`. Falha ao baixar ou subir vira `<anexo_indisponivel>` e o turno segue.
- Ferramentas do servidor por turno: `web_search_20260209` + `web_fetch_20260209` com Web; `code_execution_20260521` com Código ou anexo no contêiner (e então as variantes básicas `web_search_20250305` + `web_fetch_20250910`). Se o histórico já tem bloco de servidor ou `container_upload`, a ferramenta é declarada de novo (a API exige). `pause_turn` já era tratado pelo laço.
- O esforço da opção substitui o do modo (`esforcoDoManager`); trocar o esforço no meio da conversa invalida o cache das mensagens.

## 16. Cache da BASE: congelada, renovada e retomada (2026-10-30)

Diagnóstico em `painel.llm_usage`: a conversa nova regravava a BASE inteira (~190 mil tokens, ~US$ 1,50) em vez de lê-la do cache. Foram 15 chamadas frias, US$ 16,87 dos US$ 25,96 do dia 30/10.

Causas e correções:
- **A BASE mudava a cada deploy.** O Dockerfile remontava a BASE dos MDs atuais, e foram 38 deploys em 3 dias. Agora a BASE é versionada e congelada em `services/agente/base/` (ver o README de lá) e só muda com `npm run cache:atualizar` + commit.
- **O renovador não segurava o cache.**
  - Ele perdia o estado a cada reinício. Agora guarda em `/work/cache-do-vega.json` (volume) e `retomar()` volta a renovar depois do deploy, se o prefixo é o mesmo e o cache ainda está vivo.
  - A renovação é sem saída (`max_tokens: 0`), com as ferramentas exatas da chamada real.
  - A janela de uso passou de 3 h para 6 h: cada renovação custa ~US$ 0,04.
- **Citações nos anexos.** Ligar citações invalida o cache do system. Os documentos anexados vão sem citações.
- **O esforço não entra na chave do prefixo.** Testado em 30/10 no Opus 5.5: com `medium`, `high`, `low` e sem esforço, a mesma base foi lida do cache.
