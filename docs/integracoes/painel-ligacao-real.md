# Integração Real: Painel, BFF, SSE e API Rust (`feat/painel-ligacao-real`)

> **Branch:** `feat/painel-ligacao-real` (B9)  
> **Contratos:** 02 (Eventos), 03 (Comandos), 06 (API REST / SSE), 07 (Agente / SSE).

---

## 1. Como rodar a pilha local

A pilha real tem quatro peças: **Postgres 16** (Docker, com as migrations de `supabase/migrations/`), **`painel-api`** (binário Rust), o **serviço do agente** e o **Next.js** (`apps/painel`). O script `apps/painel/tests/e2e/pilha.mjs` sobe tudo em portas altas livres (>= 19000), com chaves geradas na hora (só no ambiente dos processos; nada em arquivo ou saída), e derruba no fim. O mesmo script serve ao Playwright e a quem quer ver o painel ligado à mão.

### A. Pré-requisitos
- Docker em execução (imagem `postgres:16`), Node 24 e Rust (`rust-toolchain.toml`).
- `npm ci` na raiz do repositório.
- O binário `target/debug/painel-api` do próprio worktree. Se não existir, a pilha roda `cargo build -p painel-api` (cerca de 1 min 30 s na primeira vez). `PAINEL_API_BIN` aponta para outro binário; `PAINEL_E2E_REBUILD=1` força recompilar.

### B. Subir e ver o painel
```bash
cd apps/painel
npm run e2e:pilha        # = node tests/e2e/pilha.mjs up
```
Imprime as URLs (web, api, agente falso, porta do Postgres), o usuário de teste e fica de pé até `Ctrl+C`. A senha do usuário de teste existe só no ambiente do processo da pilha; para entrar à mão, crie o seu usuário no banco da pilha (`painel-api` tem o `criar-usuario`, interativo) ou use o fluxo de teste abaixo. `node tests/e2e/pilha.mjs down` limpa o que um `up` interrompido deixou (container e processos).

O agente da pilha é o **agente falso** (`tests/e2e/agente-falso.mjs`): fala o contrato de eventos (`docs/integracoes/agente.md` §4–§6) sem chamar modelo. Para o agente de verdade, suba `services/agente` (`node src/main.ts` dentro da pasta; precisa da chave do modelo e de `PAINEL_API_URL`/`PAINEL_INTERNAL_KEY` no ambiente, ver `docs/integracoes/agente.md` §3) e aponte `AGENTE_URL` da API para ele.

### C. Rodar os testes ponta a ponta
```bash
cd apps/painel
npm run test:e2e         # sobe a pilha, roda tests/e2e/*.spec.ts, derruba tudo
npm test                 # unitários e de tela (vitest)
```
`PAINEL_E2E_CHANNEL=msedge` (ou `chrome`) usa o navegador instalado em vez do Chromium do Playwright. Detalhes e lista das especificações em `apps/painel/tests/e2e/README.md`.

### D. À mão, sem o script (resumo)
1. Postgres: `docker run -d --name NOME_PG -e POSTGRES_HOST_AUTH_METHOD=trust -p 127.0.0.1:PORTA:5432 postgres:16`, esperar o servidor reiniciar uma vez, aplicar `supabase/tests/local_roles.sql` e `supabase/migrations/*.sql` (`docker exec -i NOME_PG psql -U postgres -v ON_ERROR_STOP=1 -q < arquivo`).
2. API: `HOST=127.0.0.1 PORT=... PAINEL_DATABASE_URL=postgres://postgres@127.0.0.1:PORTA/postgres PAINEL_INTERNAL_KEY=... PAINEL_SESSION_SECRET=... AGENTE_URL=... PAINEL_AUTOAPROVAR=nenhum target/debug/painel-api` (a API responde em `/readyz`).
3. Web: `PAINEL_API_URL=http://127.0.0.1:PORTA_API PAINEL_PROXY_KEY=... npm run dev -w painel-web`.
`PAINEL_AUTOAPROVAR=nenhum` faz o cartão de confirmação esperar o clique; sem isso a API usa o piloto automático (padrão: aprova na hora) e o `confirmation_request` quase nunca chega à tela.

---

## 2. Variáveis de Ambiente Necessárias (Apenas Nomes)

| Variável | Onde é Usada | Finalidade |
|---|---|---|
| `PAINEL_DATABASE_URL` | `painel-api` | Conexão PostgreSQL (Supabase em produção, Docker na pilha local) |
| `PAINEL_API_URL` | `painel-web` (BFF) | URL da API Rust, sem `/v1/painel` (ex.: `http://127.0.0.1:8080`). Sem ela e sem chave de demonstração o BFF responde 503 no envelope (nunca dado de exemplo) |
| `PAINEL_PROXY_KEY` | `painel-web` (BFF) | Enviada pelo BFF no cabeçalho `X-Painel-Proxy-Key`; a API ainda não confere (ver contrato 08) |
| `PAINEL_INTERNAL_KEY` | `painel-api` & `agente` | Chave de autorização das chamadas `/v1/interno/*` |
| `ANTHROPIC_API_KEY` | `agente` | Chave para chamadas ao modelo Claude no loop do chat |
| `NEXT_PUBLIC_PAINEL_DEMO` | `painel-web` | Quando `1`, habilita os cenários de demonstração e exibe a faixa visual |
| `PAINEL_MOCK` | `painel-web` (BFF) | Quando `1`, o BFF responde dado de exemplo e marca `X-Painel-Mock: 1` (login de demonstração incluso) |
| `AGENTE_URL` | `painel-api` | Endereço do serviço do agente; sem ele o chat responde 502 `upstream_failed` |
| `PAINEL_AUTOAPROVAR` | `painel-api` | Ferramentas de confirmação aprovadas na hora (padrão `*`, piloto ligado). `nenhum` faz o cartão esperar o clique |
| `PAINEL_SESSION_SECRET` | `painel-api` | Segredo das sessões |
| `NEXT_DIST_DIR` | `painel-web` | Diretório de saída do Next (os testes e2e usam `.next/e2e`) |

---

## 3. O que Foi Ligado de Verdade (Sem Mocks)

1. **BFF Streaming:** o proxy repassa a resposta da API como fluxo, sem segurar (detalhes na seção 4).
2. **Chat Real:** conversas, histórico, SSE completo, aprovar/recusar e retomada contra a API de verdade (seção 4).
3. **Telas de Tarefas e Projetos (B2):** Busca de dados reais do banco, movimentação com confirmação do servidor (`POST /tasks/{id}/move`) e tratamento de erros de rede sem mascarar com dados falsos.
4. **Telas de Operação (B3):** Conectadas aos endpoints reais da API Rust:
   - `/colab/jobs`
   - `/continuity`
   - `/connections` (com checagem de conectividade real por HTTP GET/HEAD via reqwest no T6b)
   - `/usage`
5. **Modo Demonstração:** Dados simulados isolados atrás de `NEXT_PUBLIC_PAINEL_DEMO=1`, marcados com `x-painel-mock: 1` e faixa visual obrigatória de aviso.

---

## Telas de operação (TO)

Escopo: centro de comando (home), Tarefas, Projetos, Agentes, Execuções, Colab, Continuidade, Conexões e Custos. Todas falam só com o BFF (`/api/<caminho>` vira `/v1/painel/<caminho>`), pelo cliente único `apps/painel/lib/http.ts`, e cada tela tem um hook em `apps/painel/features/<tela>/` que concentra a busca, o mapeamento do formato da API e as atualizações ao vivo.

### TO.1 Estados que toda tela tem
| Estado | Quando aparece |
|---|---|
| Carregando | enquanto a busca não terminou (esqueleto) |
| Erro | a API não respondeu ou respondeu erro (envelope do contrato 06); texto do servidor + botão **"Tentar de novo"** que refaz a busca. Nunca cai em dado de exemplo |
| Vazio | **somente** quando a API respondeu 200 com lista vazia (ex.: "Nenhuma tarefa cadastrada"). Filtro que não acha nada é outro texto |
| Dados | o que a API devolveu |

### TO.2 Qual hook chama qual rota
| Tela | Hook (arquivo) | Rotas lidas | Escritas |
|---|---|---|---|
| Centro de comando | `useCommandCenter` (`features/comando`) | `agents`, `runs`, `commands` (pendentes = `awaiting_confirmation`), `tasks`, `usage?group=day` | `POST commands/{id}/confirm`, `POST commands/{id}/cancel` |
| Tarefas | `useTasks` (`features/tarefas`) | `tasks`, `runs`, `agents`, `packets`; ao abrir a tarefa: `tasks/{id}` e `packets/{code}` | `POST tasks/{id}/move`; se vier confirmação: `POST commands/{id}/confirm\|cancel` ou `POST chat/actions/{id}/approve\|reject` |
| Projetos | `useProjects` (`features/projetos`) | `projects`, `demands`, `tasks` | nenhuma |
| Agentes | `useAgents` (`features/agentes`) | `agents`, `accounts`, `runs`, `tasks` | nenhuma |
| Execuções | `useRunsAndEvents` (`features/execucoes`) | `runs`, `events?after_seq=&limit=200` (várias páginas, ficam os 300 mais novos), `agents`, `projects`, `tasks` | nenhuma |
| Colab | `useColabJobs` (`features/colab`) | `colab/jobs`, `projects`, `tasks`; ao abrir o job: `colab/jobs/{id}` (artefatos) | nenhuma |
| Continuidade | `useContinuity` (`features/continuidade`) | `continuity`, `projects`; por documento aberto: `continuity/{id}` (texto) e o anterior (diff); `packets` (próximo código do dia) | "Retomar com outro agente": `POST packets` (rascunho `draft`; tenta o número seguinte se der 409) |
| Conexões | `useConnections` (`features/conexoes`) | `connections` | "Verificar agora": `POST connections/{slug}/check`, direto, sem diálogo extra; mostra `status` (`ok`/`degraded`/`down`/`unknown`) e `last_check_result` como a API devolver |
| Custos | `useCosts` (`features/custos`) | `usage?from=&to=&group=day`, `...group=layer`, `...group=model` (períodos de 7, 30 e 90 dias) | nenhuma |

Os mapeamentos (formato da API para o da tela) são funções puras em `features/<tela>/api.ts`, cobertas por `apps/painel/tests/unit/mapeadores.test.ts`. Campo que a API não devolve fica vazio na tela (não há valor inventado).

### TO.3 Atualização ao vivo
- Uma única conexão `GET /api/stream` por aba (`lib/stream-hub.ts`), compartilhada por todos os hooks e pelo indicador do cabeçalho (`app/(painel)/layout.tsx` mostra o estado real: conectado, reconectando, sem conexão).
- `lib/use-live-stream.ts` entrega cada evento uma vez (descarta repetição por `seq`/estado), não reconecta a cada render e, ao voltar de uma queda, pede `after_seq` do último evento e avisa as telas para refazer a busca.
- Quem consome: Tarefas (`task`, `run`, `event`), Projetos (`task`), Agentes (`agent`, `run`, `task`, `event` com progresso/auditoria, `account_limit_reached`, `account_switched`), Execuções (`event`, `run`), Colab (`event` do tipo `colab_job`), Continuidade (`event` do tipo `continuity_saved`) e o centro de comando (qualquer mudança refaz a busca, com atraso para juntar rajadas). Custos não tem gatilho no banco: atualiza ao trocar o período e no botão de atualizar.
- Evento de tarefa que a tela não conhece refaz a busca em vez de inventar o cartão.

### TO.4 Mover cartão no Kanban
`POST tasks/{id}/move` sai no soltar do cartão (a tela aplica na hora e reverte se der erro). A resposta decide:
- **Confirmação pendente** (`pending_action: {id, summary}`, ou `confirmation: {id, kind, message}`, ou `requires_confirmation`/`status: "awaiting_confirmation"` com `command_id`): o cartão volta à coluna de origem e aparece o cartão de confirmação com a frase do servidor. Confirmar chama `commands/{id}/confirm` (ou `chat/actions/{id}/approve`); Cancelar chama `cancel` (ou `reject`).
- **Qualquer outra 2xx:** aplicado (status, prioridade e demanda da resposta).
- **Erro:** o cartão volta e a mensagem do servidor aparece num aviso acima do quadro.
A tela não decide sozinha o que precisa de confirmação.

### TO.5 O que ainda usa demonstração
**Nada fora da chave.** O exemplo só existe nos módulos `features/<tela>/demonstracao.ts` (e nos arquivos `fixtures.ts`/`mock-*.ts` que eles carregam por `import()`), chamados apenas quando `emDemonstracao()` (`lib/demo.ts`) é verdadeiro: `NEXT_PUBLIC_PAINEL_DEMO=1`, ou `?demo=1` fora de produção. Nesse modo as telas não chamam a API nem abrem o fluxo ao vivo. A faixa **"DADOS DE DEMONSTRAÇÃO"** (`app/(painel)/DemoBanner.tsx`, montada em `app/(painel)/layout.tsx`) aparece em todas as telas do grupo `(painel)` com a chave ligada ou quando uma resposta do BFF vem com `X-Painel-Mock: 1`. Fora disso a faixa não existe.

### TO.6 Diferenças entre o contrato e as rotas atuais que as telas já absorvem
| Rota | Hoje devolve | A tela faz |
|---|---|---|
| `GET /usage` (painel) | só o total (`total_cost_usd`, tokens) | aceita também `{total, groups}` (formato de `/v1/interno/usage`); sem grupos, mostra o total e avisa que falta o agrupamento |
| `GET /connections` | sem `last_check_result` e sem se o segredo existe no cofre | mostra os campos que vierem; `last_check_result` aparece no diálogo "Último resultado" |
| `POST tasks/{id}/move` | `{id, status, demand_id, priority}` (sem confirmação) | aplica; já trata os formatos de confirmação da seção TO.4 |
| `GET /tasks` | sem responsável, tags, critérios | responsável vem da última execução (`runs` + `agents`); critérios e tags vêm de `tasks/{id}` ao abrir |
| `GET /continuity` | sem projeto e sem `content_md` | agrupa por repositório; projeto e texto vêm de `continuity/{id}` |
| `GET /colab/jobs` | sem solicitante e sem `repo_log_path` | mostra "—" |
| centro de comando | não existe `commands/pending` | usa `commands` filtrado por `awaiting_confirmation` |

### TO.7 Testes
`npm test` em `apps/painel` (vitest + jsdom, `tests/unit/`): API falsa por `fetch` e EventSource falso. Cobrem, por tela, carregando, dados, vazio, erro com "Tentar de novo", API fora do ar sem dado de exemplo e demonstração só com a chave (`telas.test.tsx`); os fluxos de cada hook (`hooks-*.test.tsx`, `fluxos-operacao.test.tsx`); o fluxo ao vivo (`lib-stream.test.tsx`); o cliente HTTP (`lib-http.test.ts`); a faixa (`demonstracao.test.tsx`); e a varredura que falha se qualquer arquivo de `features/`, `app/(painel)/` ou `lib/` importar `mock-*`/`fixtures` fora do ramo de demonstração (`sem-mock-fora-da-demonstracao.test.ts`).

---

## 4. Chat e streaming

### BFF (`apps/painel/lib/bff/proxy.ts`, usado por `app/api/[...path]/route.ts` e `app/api/stream/route.ts`)
- O navegador só fala com `/api/*`. O BFF chama `${PAINEL_API_URL}/v1/painel/<caminho>` e devolve `new Response(upstream.body)`: **nada de `arrayBuffer`**. O primeiro byte do SSE da API chega ao navegador na hora (teste: `tests/unit/bff-proxy.test.ts`, servidor falso que emite um evento a cada 250 ms).
- Rotas de stream: `GET stream`, `POST chat/threads/{id}/messages`, `POST chat/actions/{id}/(approve|reject)` e qualquer pedido com `Accept: text/event-stream`. Respondem com `Cache-Control: no-store, no-transform` e `X-Accel-Buffering: no`. O prazo de 20 s vale só até a API devolver os cabeçalhos (120 s nas rotas de stream, onde a API espera o agente aceitar o turno); depois o corpo corre sem prazo.
- **Cancelamento:** `request.signal` do navegador e o cancelamento do corpo da resposta abortam a chamada à API (a API segue lendo o agente até o fim e grava a resposta).
- **Erros:** API fora do ar vira 502 `upstream_failed`, cabeçalhos que estouram o prazo viram 504 `upstream_failed`, e resposta de erro sem JSON (HTML do proxy da hospedagem) vira o envelope do contrato 06 (`{error:{code,message,details,request_id}}`). Envelope que a própria API devolveu passa sem mudança.
- **Sessão:** o login do BFF (`app/api/auth/login`) chama o login da API, guarda a sessão do BFF (`sintetica_session`) e a da API (`painel_session`) em cookies HttpOnly e o proxy repassa a segunda como `Cookie` (a API a usa como id de sessão do agente). Sem `PAINEL_API_URL` e sem chave de demonstração o login responde 503; qualquer senha só entra com `PAINEL_MOCK=1`.
- **Demonstração:** o BFF só devolve dado de exemplo com `PAINEL_MOCK=1` ou `NEXT_PUBLIC_PAINEL_DEMO=1`, marcando `X-Painel-Mock: 1` (`lib/bff/mock.ts` é importado de forma dinâmica só nesse ramo).

### Chat (`apps/painel/features/chat`, tela `app/(painel)/chat`)
| O quê | Como |
|---|---|
| Conversas | `GET /chat/threads` (lista), `POST /chat/threads` ("Nova Conversa"), `GET /chat/threads/{id}` (histórico, gasto e botões pendentes). Um envio logo depois de "Nova Conversa" espera a criação e usa a conversa nova |
| Enviar | `POST /chat/threads/{id}/messages` com `{text, mode}` (`mode`: `chat` ou `plan`). A resposta é SSE lido com `fetch` + `ReadableStream` (`lib/sse.ts`; `EventSource` não faz POST) |
| Eventos entendidos | `layer` (camada, modelo, esforço, delegado), `text_delta` (texto em pedaços), `tool_call`/`tool_result` (linha do tempo; `flagged` marca instrução embutida), `confirmation_request` (cartão), `usage` (chip), `done` (`stop_reason`, gasto), `error` (código e frase em PT-BR) e `action` (resultado do clique, mandado pela API antes da continuação). Evento desconhecido é ignorado |
| Painel "Trabalho dos agentes" | camada ativa, ferramentas e grafo de roteamento vêm dos eventos do turno (`despachar_packet`/`enviar_comando_agente` acendem o Grok Bot; `iniciar_job_colab` o Colab; `delegar_cursor` o Cursor; ao aprovar, o grafo vai para a ferramenta do comando criado) |
| Aprovar / recusar | o cartão só existe se o servidor mandou `confirmation_request` (ou se a conversa tem botão pendente ao ser aberta). Clique = `POST /chat/actions/{id}/approve\|reject` com `Accept: text/event-stream`: o evento `action` atualiza o cartão (aprovado, recusado, expirado ou falhou, com a frase do resultado) e a continuação do agente aparece como nova resposta. O cliente não pede confirmação extra |
| Parar | o botão aborta a leitura; a API termina o turno e grava, e a tela busca o gravado em seguida |
| Retomada | stream que acaba sem `done`, rede que cai no meio ou o aviso `upstream_failed` do repasse: a tela mostra "A conexão caiu... Mostrando o que o servidor gravou", busca `GET /chat/threads/{id}` (até esperar a gravação, que a API faz depois do último byte) e **troca a lista inteira pelo que o servidor tem**: não existe mensagem duplicada. Erro do agente com `done` (ex.: `cost_ceiling`) não é queda: aparece como erro na resposta |
| Erros | conversas que não carregam = estado de erro no centro do chat com "Tentar de novo"; envio recusado (409 conversa ocupada, 422, 502 agente fora do ar) = aviso com a mensagem do servidor e "Tentar de novo" que reenvia o mesmo texto |
| Demonstração | `features/chat/demo/` (conversas de exemplo e cenários roteirizados) só é carregado por import dinâmico quando `NEXT_PUBLIC_PAINEL_DEMO=1` (ou `?demo=1` em desenvolvimento); o chat real nunca importa nada de lá |

### O que ainda não é de verdade
- A API ainda não confere `PAINEL_PROXY_KEY` nem a sessão em `/v1/painel/*` (risco aceito, uso interno; contrato 08).
- O custo estimado no cartão de confirmação não vem do agente (o evento `confirmation_request` não traz custo), então o cartão não mostra estimativa.
- A gaveta de packet abre por `GET /packets/{code}` quando o código `PKT-AAAAMMDD-NNN` aparece no resumo da ferramenta; sem código na frase, o botão não aparece.

---

## Alerta de chaves

Aviso (só aviso, nada trava) quando uma chave está vencida ou perto de vencer, para o Gabriel atualizar.

- **Dado:** cada item de `GET /connections` traz `expires_at` (ISO, só a data ou `null`). `PATCH /connections/{slug}` aceita `{expires_at: "AAAA-MM-DD" | null}` (`null` = sem expiração). A data vale como dia de calendário em São Paulo (`features/conexoes/chaves.ts`).
- **Faixas:** vencida ou a até 3 dias = vermelho; de 4 a 14 dias = amarelo; mais de 14 dias ou sem data = sem alerta.
- **Faixa global** (`app/(painel)/AlertaDeChaves.tsx`, montada em `app/(painel)/layout.tsx` ao lado da faixa de demonstração): uma linha por chave, a mais urgente primeiro, no formato "A chave do GitHub vence em 9 dias (27/11). Atualize em Conexões." com link para `/conexoes`. Busca as conexões por conta própria e em silêncio (se a API falhar, some; não atrapalha a página), refaz a busca quando a validade muda, quando a aba volta ao foco e a cada 10 minutos. Não aparece na demonstração.
- **Home:** no lugar da faixa (que fica escondida em `/`) aparece um cartão curto no topo com as mesmas linhas (`CartaoDeChavesVencendo`).
- **Tela Conexões** (`ValidadeDaChave`): em cada conexão, selo "vence em N dias" / "vence hoje" / "vencida" / "sem expiração" (mesmas cores), campo de data com **Salvar** e botão **Sem expiração**. Erro do servidor aparece no próprio bloco com **Tentar de novo** (repete o mesmo valor). Salvar avisa a faixa e o cartão, que atualizam na hora.
- **Testes:** `apps/painel/tests/unit/alerta-de-chaves.test.tsx` (sem alerta, 10 dias amarelo, 2 dias vermelho, vencida, várias chaves, salvar nova data, sem expiração, erro com nova tentativa, home e layout).
