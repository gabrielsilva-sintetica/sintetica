**Estado do Git (fechamento):** branch `main`, em sincronia com `origin/main` depois do push, árvore limpa. Ordem na história: `2913a7c` (merge da onda A; preserva os 4 commits da A2) → `08a0e4d` (correções pequenas) → merge de `feat/supabase-uso-rapido` → merge de `fix/painel-api-porta-interna` → commit final (Dockerfile do agente, docs e este relatório). A ponta exata está em `git log -1` e na resposta de fechamento (um commit não cita o próprio hash).

# Merge da onda A — relatório

Agente de merge: Claude Code (Sonnet 5.5), 2026-10-28. Única sessão que editou a `main`. Base: `4fbc79a` (= `origin/main`). Ordem de entrada: A6 → A1 → A2 (merge, com histórico) → A3 → A4 → A5 → A7. `feat/colab-runner` (B4) **não** entrou: é da onda B.

## 1. O que entrou
| Frente | Pasta(s) na main | Como entrou |
|---|---|---|
| A6 ativos | `apps/painel/public/painel/` (66 arquivos), `assets-src/painel/` | cópia dos arquivos novos |
| A1 fundação | `package.json`, `Cargo.toml`, `rust-toolchain.toml`, `.gitignore`, `.gitattributes`, `.editorconfig`, `README.md`, `packages/contracts/`, `docs/ambiente/`, `docs/arquitetura/` | cópia; `.gitignore` somado ao da main |
| A2 banco | `supabase/` (3 migrations, seed, testes), `docs/integracoes/supabase.md` | **merge** de `feat/painel-supabase` (4 commits preservados) |
| A3 API | `crates/a2a-core/`, `services/painel-api/`, `Cargo.lock` (único, da raiz) | cópia; `Cargo.toml` da A3 era idêntico ao da A1 |
| A4 agente | `services/agente/` | cópia (sem o `package-lock.json` aninhado: o lock é o da raiz) |
| A5 interface | `packages/ui/`, `apps/painel/` | cópia (sem os `package-lock.json` aninhados nem `tsbuildinfo`) |
| A7 Grok | `agentes/grokbot/` (CLI `a2a`, rotinas, exemplos, simulador) | cópia (o CLI mantém o próprio lock: não é workspace) |
| Docs somados | `docs/README.md`, `docs/diario/README.md`, `docs/integracoes/README.md`, `docs/diario/execucoes/README.md` | base da A1; READMEs de A5/A6/A7 (só índices) viraram linhas nos índices da A1 |
| Ambiente | `docs/ambiente/ENV_E_CHAVES.md`, `MUDANCAS_INFRA.md` | base da A1 + todas as variáveis e linhas das branches (só nomes); variáveis lidas por código passaram a `ativa` |
| Logs | `docs/diario/execucoes/A1…A7--MD_EXECUCAO.md` | copiados com nota de cabeçalho e caminhos corrigidos |

Quebra de linha: `.gitattributes` (LF) valeu; `git add --renormalize` não deixou diff espúrio em `painel/contratos/`. Duas cópias de schema do pacote (`04`, `05`) estavam em CRLF no disco e foram convertidas antes do teste de igualdade.
Higiene do pacote: nenhum `target/`, `node_modules`, `.env`, `tsbuildinfo` ou binário fora do `MANIFEST.md` da A6 (além de 7 capturas PNG da A5, evidência do aceite A5-4, em `docs/diario/execucoes/capturas/`). Maior arquivo: `login-lattice-loop.mp4`, 3,49 MB (nada acima de 5 MB). Todos os 66 ativos constam no `MANIFEST.md`.

## 2. Costuras (uma a uma)
| # | Costura | Resultado | Como foi testado |
|---|---|---|---|
| 1 | Workspaces da raiz × pastas | **passou** | `npm install` (67 pacotes; versões idênticas às do lock da A5) e `cargo metadata --locked` (membros `a2a-core` e `painel-api`) sem erro; `typecheck` dos 4 workspaces limpo |
| 2 | Schemas canônicos × pacote × API × CLI | **passou, com 2 acertos** | `packages/contracts`: 109/109 (cópia byte a byte igual aos 4 schemas). `a2a-core` lê os canônicos por `include_str!`. Migration 0001 = contrato 01 e 0002 = contrato 01b, sem diferença. **Acerto:** a cópia do schema de comando dentro do CLI estava com a `description` antiga (só texto); sincronizei com o canônico. **Pendência:** o CLI guarda cópias dos schemas sem teste de igualdade com a fonte |
| 3 | `painel-api` × banco | **passou** | Postgres 16 no Docker com as **3 migrations reais da A2** (não o Supabase remoto): `cargo test -p a2a-core` 8/8 e `cargo test -p painel-api` 8/8 (idempotência, escopos, long polling, claim 409, confirmação, SSE com `Last-Event-ID`, rate limit, nenhuma rota devolve segredo) |
| 4 | Agente × `/v1/interno/*` | **falhou no commit da onda; corrigida depois e passou** | No commit da onda: 404 em todas as rotas (a A3 foi cortada antes de o contrato 06 fixar a porta interna). Correção na branch `fix/painel-api-porta-interna` (integrada): rotas do contrato, mapeamento ferramenta → comando, repasse do chat. Reverificado na `main`: `cargo test --workspace` com as 4 migrations (a2a-core 8, chat 6, integração 8, porta interna 19) e **costura com o `PainelClient` real do agente contra a API real: `COSTURA OK`** (27 chamadas: state, leituras, organize, packets, pending-actions POST/GET, approve, usage) |
| 5 | BFF × `painel-api` | **login e SSE passaram; segurança com lacunas (aceitas)** | API real + `next start` locais: login 200 pela BFF, senha errada 401, `/api/projects` devolve dados, evento inserido por `painel.ingest_event` chegou ao cliente pelo SSE da BFF. Lacunas na seção 4 |
| 6 | CLI `a2a` × funções do banco (RPC) | **falhou no commit da onda (erro de contrato); corrigida depois e passou** | Contrato 01b mandava `Prefer: params=single-object` (PGRST202/404 no PostgREST real); o formato certo é `{"p": …}`. Texto do contrato 01b (e da migration 0002) e do prompt da A7 corrigidos; CLI corrigido na branch `feat/supabase-uso-rapido` (integrada). Reverificado na `main` por mim: `simular-sessao.mjs --real` contra PostgREST v16.2 + Postgres 16 com as **4 migrations**: 9 de 9 passos, packet `completed`, conta rodiziada. Comandos novos de dados (`projeto upsert`, `colecao criar`, `registro gravar/consultar`) funcionam no mesmo PostgREST |
| 6b | CLI `a2a` modo API × `/v1/ingest`, `/v1/agent` | **não testado** | Os caminhos do CLI coincidem com as rotas da A3 (conferido por leitura); a API tem testes próprios (A3-2 a A3-5). Falta teste do CLI contra a API real |
| 7 | Ativos `public/painel/` × telas | **passou só no manifesto** | 66 arquivos no git, 0 fora do `MANIFEST.md`, 0 acima de 5 MB. A tela de login e o centro de comando da A5 **ainda não usam nenhum ativo da A6** (nenhuma referência no código); o uso real é trabalho da onda B |
| 8 | Rotas de Drive (crate × API) | **não se aplica** | O crate do Drive é da B6 (onda B) |

## 3. Testes globais (uma rodada)
| Teste | Resultado |
|---|---|
| `npm run contracts:test` | 109/109 |
| `npm test -w @sintetica/agente` | 87/87 |
| CLI `a2a`: `npm test` | 12/12 (contra servidor falso; ver costura 6) |
| `cargo test -p a2a-core` / `-p painel-api` | 8/8 e 8/8 (Postgres do Docker com as migrations da A2) |
| `typecheck` (4 workspaces) e `next build` | limpos |
| Orçamento de bundle (contrato 09 §2) | **centro de comando passa** (≈109 KB gz, orçamento 170). **Login não passa**: ≈105–108 KB gz contra 90. O relatório da A5 dizia ~38 KB gz; o `First Load JS` do Next já é gzip e o piso do framework (103 KB compartilhados) sozinho passa de 90. O orçamento do login precisa ser reavaliado (decisão do Gabriel/contrato 09) |
| `/_kit` | **404**: pasta com `_` é privada no Next e não vira rota; o aceite A5-5 não vale como escrito |
| Playwright / axe | **não rodado por mim**: o `qa_test.cjs` da A5 não está na branch (só `qa-report.json` e as capturas). O fluxo login → dados → SSE foi conferido por requisições reais |
| Docker Compose completo (Postgres + API + agente + app) | **não montado**: rodei os mesmos serviços como processos locais; imagens da A3 e da A4 já existiam no Docker |
| `grep` de segredos (padrão do contrato 08 §4) em todos os arquivos que entram | **0 achados reais**. 3 acertos benignos: o próprio padrão citado em `auditar.md` e duas asserções de teste (`!contains("ghp_")`) |
| Dependências | `npm audit`: 2 alertas (PostCSS dentro do Next 15.5.28; correção exige Next 16). Só afeta CSS controlado por atacante em build; registrado |

## 4. Lacunas de segurança conhecidas (risco aceito pelo Gabriel em 2026-10-28: painel só interno)
Decisão do Gabriel durante o merge: "não precisa preocupar demais com a segurança, é só interno". Registrado, sem bloquear:
- `/v1/painel/*` da API responde **sem credencial**, inclusive escrita (só `/v1/interno/*`, `/v1/ingest/*` e `/v1/agent/*` exigem chave/token). A chave `PAINEL_PROXY_KEY` é lida e nunca conferida.
- A BFF cria um cookie próprio **sem assinatura** (base64 de JSON); com um cookie forjado entram as páginas e os dados. O cookie HttpOnly da API não é repassado.
- Sem CSP com *nonce* (contrato 08 §4.6); os outros cabeçalhos existem.
- A API usa valores padrão fracos quando faltam `PAINEL_SESSION_SECRET`, `PAINEL_INTERNAL_KEY` e `PAINEL_DATABASE_URL` (o agente, ao contrário, recusa subir).
- Lembrete único: o painel vai para uma URL pública no Fly/Vercel (C1). Ligar a conferência da `PAINEL_PROXY_KEY` na API custa poucas linhas; fica à escolha do Gabriel.

## 5. O que ficou de fora e por quê
- `feat/colab-runner` (B4): onda B.
- Nada de A1 a A7 ficou de fora do commit; as costuras 4 e 6 estão quebradas e as correções saem em branches pós-merge (seção 7).
- A6: ativos **procedurais**, não gerados com Nano Banana/Antigravity. Pendência: "passada de geração real depois".
- A4: fallback para recusa do provedor **desligado** (decisão aberta; mantido desligado).
- Subpastas de código sem MD próprio (29, em `apps/painel/app/**`, `packages/ui/src/**`, `services/painel-api/src/**`, `crates/a2a-core/src`, `agentes/grokbot/cli/**` e `exemplos/**`): cobertas pelo README da pasta-mãe. Regra de MD por pasta (R3) só cumprida no nível de cima; completar depois.

## 6. Pendências do Gabriel
1. Guardar no gerenciador de senhas a senha do banco e a chave de serviço do Supabase (estão só no `.env.local` do worktree da A2, que some na limpeza).
2. Colocar `A2A_SUPABASE_URL` e `A2A_SUPABASE_KEY` no computador do Grok (só depois da correção do CLI, seção 7).
3. Trocar a chave `painel-dev` da Anthropic até 2026-11-20.
4. Decidir: orçamento do login (≥ 105 KB gz); roxo oficial (`#a855f7` ou `#B1AAE4`); revogar ou não o `SELECT` do `service_role` no Vault (aviso da A2); fallback de recusa do agente.
5. OK para a higiene (seção 8).

## 7. Correções pós-merge (autorizadas pelo Gabriel durante o merge; subagentes, cada um em branch própria; integradas por merge na `main`)
Commits na `main` depois da onda: `08a0e4d` (correções pequenas feitas por mim: texto do contrato 01b e da migration 0002 com o formato `{"p": …}`; prompt da A7; `/_kit` roteável só em desenvolvimento (a pasta `%5Fkit` gera a URL `/_kit`); versões fixas em `apps/painel` e `packages/ui`; `lucide-react` 1.57.0 e `@axe-core/playwright` 4.13.0, as mais novas com 14+ dias, porque as resolvidas estavam publicadas há horas), mais os dois merges abaixo e o conserto do Dockerfile do agente.

**Branch `feat/supabase-uso-rapido` (uso rápido e simples do Supabase pelos agentes):**
- CLI `a2a` 1.1.0: corpo `{"p": …}`, servidor falso que recusa o formato antigo, subcomandos `projeto`, `demanda`, `tarefa`, `colecao`, `registro`, `bucket` e `schema nova-migration`; fila local também para as escritas novas; 38 testes (eram 12).
- Migration aditiva `20261028141500_painel_uso_rapido.sql`: `metadata` em projetos, demandas e tarefas; tabelas `collections` e `records` (tabelas e linhas flexíveis, com `json_schema` leve opcional); 11 funções RPC (`upsert_project`, `upsert_demand`, `upsert_task`, `list_projects`, `list_demands`, `list_tasks`, `upsert_collection`, `list_collections`, `put_records`, `query_records`, `delete_record`). Mesmo padrão de segurança das 20 tabelas anteriores. `bash supabase/tests/run_local.sh` (198 verificações, normal e pior caso): "tudo passou" — reexecutado por mim na `main`.
- `supabase/scripts/nova-migration.mjs`: gera a migration com timestamp e esqueleto; `--aplicar` roda `supabase db push` (DDL de verdade, o caminho "grande"). 7 testes.
- Guias em MD: `docs/integracoes/supabase-guia-de-uso.md` (referência única e árvore de decisão: campo novo → `metadata`/tags; tabela de dados nova → coleção; coluna ou tabela real → migration; arquivo de agente → bucket; mídia pesada → Drive), `agentes/grokbot/GUIA_BANCO_DE_DADOS.md` (Grok) e `services/agente/instrucoes/GUIA_DO_BANCO.md` (agente do chat, já dentro da BASE dele; 90 testes do agente passam).
- Decisões do subagente: `demands` e `tasks` ganharam `slug` (o contrato 01 não tinha chave natural, então o upsert não seria idempotente); erros novos usam `PT404`/`22023` porque o `P0002` do 01b o PostgREST devolve como HTTP 500; o CLI só trata 408/429/502/503/504 e falha de rede como "fora do ar".

**Branch `fix/painel-api-porta-interna` (porta interna + chat):**
- Rotas `/v1/interno/*` do contrato 06; nomes antigos em português removidos. `approve` executa a ação numa transação e valida cada comando no schema 03.
- Rotas de conversa do chat (`/v1/painel/chat/threads...`) com repasse do SSE do agente e retorno da ação aprovada ou recusada. Variáveis novas (só nomes): `AGENTE_URL` e `PAINEL_REPOS_PERMITIDOS`. Testado só com agente falso; **não testado com o agente real** (precisa de `ANTHROPIC_API_KEY`).
- **Decisões do Gabriel pedidas pelo subagente:** (1) `repo-md` serve só o espelho em `continuity_docs` (não lê do GitHub; ler do GitHub exige credencial e decisão); (2) `POST /v1/painel/packets/{code}/dispatch` agora gera `start_task {packet_code}` e dá 404 se `grok-bot-1` não estiver registrado (antes gravava o corpo do packet no payload, que o schema 03 recusa); (3) escolhas ajustáveis: ação aprovada com sucesso fica `executed`; `organize.update_task` recusa `canceled`; `delegar_cursor` também despacha o rascunho; `cancelar_tarefa` cancela packets `draft`/`dispatched` da tarefa. Armadilha: `main.rs` grava `openapi.json` no diretório atual ao subir; um `cargo run` dentro de `services/painel-api` sobrescreve o arquivo.

**Dockerfile do agente (regressão minha do merge):** copiava o `package-lock.json` aninhado que eu removi (o lock é o da raiz). Refeito para o monorepo (`npm ci --workspace=services/agente` com o lock e os `package.json` dos workspaces) — **`docker build` passou e a imagem sobe, com a BASE já contendo o guia do banco e `/healthz` respondendo 200** (imagem de teste removida).

**Ainda aberto:** `/v1/painel/*` sem autenticação e cookie sem assinatura (risco aceito, seção 4); orçamento do login; fallback de recusa do agente; MD por subpasta de código; ferramentas de coleção/bucket no agente do chat (precisam de rotas `/v1/interno/collections` e `records` na API sobre as funções novas do banco: **próxima branch de melhoria**, hoje o guia do agente diz "ainda não existe"); `rest_remoto.sh` sem os casos de uso rápido (só dá para provar depois de aplicar a migration).

## 8. Aguardando o fim da onda B (decisão do Gabriel em 2026-10-28)
- **Aplicar no Supabase remoto** a migration `20261028141500_painel_uso_rapido.sql` (`npx supabase@2.121.0 db push`, com as variáveis do `.env.local` da A2, que está no worktree `painel-supabase`): o Gabriel autorizou, **depois dos testes e depois de as rodadas B acabarem**. Ao aplicar: linha em `docs/ambiente/MUDANCAS_INFRA.md`, commit e push na hora, rodar `verifica.sql` (198) e acrescentar os casos de uso rápido ao `rest_remoto.sh`. **Ainda não aplicada.**
- **Higiene** (abaixo): o Gabriel autorizou, também **só no fim, depois da onda B**.

## 8b. Higiene (nada foi apagado; autorizada pelo Gabriel para depois da onda B)
Removíveis depois do OK, **depois** do passo 1 da seção 6: worktrees `painel-identidade-4k`, `painel-fundacao`, `painel-supabase`, `painel-api-rust`, `painel-agente-chat`, `painel-ui-base`, `grokbot-kit`; branches locais `assets/painel-identidade-4k`, `feat/painel-fundacao`, `feat/painel-supabase` (e a remota `origin/feat/painel-supabase`), `feat/painel-api-rust`, `feat/painel-agente-chat`, `feat/painel-ui-base`, `feat/grokbot-kit`. **Ficam:** `main`, `feat/colab-runner` e seu worktree `colab-runner` (B4), e `C:\dev\_painel_assets_originais\` (originais 4K da A6, fora do Git). Sobras do Docker local que podem ser removidas: container `painel-api-postgres-test`, imagens `painel-api:test` e `sintetica-agente:a4-teste`.

## 9. Próximo ato
Onda B (B1–B3, B5, B6; B4 já pronta) sai da `main` na ponta indicada na resposta de fechamento, **depois** das correções da seção 7 que mexem em `services/painel-api` e na porta interna (B1 depende do chat). Atualização final do hash neste arquivo ao fechar as correções.
