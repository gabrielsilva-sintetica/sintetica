**Estado do Git (fechamento do commit da onda A):** branch `main`, merge único de `feat/painel-supabase` (histórico da A2 preservado) com as demais frentes; árvore limpa depois do commit; a ponta exata e o `ahead/behind` estão na resposta de fechamento e em `git log -1` (um commit não cita o próprio hash). Correções pós-merge: seção 7.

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
| 4 | Agente × `/v1/interno/*` | **FALHOU** | O agente (87/87 com servidor falso) usa as rotas do contrato 06 (`state`, `projects`, `tasks`, `usage`, `organize`, `packets`, `repo-md`, `pending-actions/{id}`); contra a API real todas dão **404**. A3 foi cortada de `96e761c`, antes de o contrato 06 fixar a porta interna (`b535e1f`), e implementou rotas com nomes diferentes (`/projetos`, `/tarefas`, `/classificar-e-organizar`, `/rascunhar-packet`, `/llm-usage`). Faltam também o `GET pending-actions/{id}`, o `GET state`, o `repo-md` e o mapeamento ferramenta → comando do contrato 06 |
| 5 | BFF × `painel-api` | **login e SSE passaram; segurança com lacunas (aceitas)** | API real + `next start` locais: login 200 pela BFF, senha errada 401, `/api/projects` devolve dados, evento inserido por `painel.ingest_event` chegou ao cliente pelo SSE da BFF. Lacunas na seção 4 |
| 6 | CLI `a2a` × funções do banco (RPC) | **FALHOU — erro de contrato** | `simular-sessao.mjs --real` contra PostgREST real: `PGRST202` (404). O contrato 01b manda `Prefer: params=single-object`, que **não funciona** com função de parâmetro nomeado `p`; o formato certo é `{"p": <json>}` (provado: `register_agent` 200, `ingest_events` 200). A A7 seguiu o contrato e só testou com servidor falso. A A2 já tinha avisado. Não mudei contrato nem CLI no commit; correção na seção 7 |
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

## 7. Correções pós-merge (autorizadas pelo Gabriel durante o merge; ver atualização no fim deste arquivo)
Sairão em branches de correção a partir do commit da onda A:
- **API:** porta interna conforme o contrato 06 (nomes de rota, `state`, `repo-md`, `pending-actions/{id}`, mapeamento ferramenta → comando); depois o repasse do chat para o agente.
- **Supabase para os agentes (uso rápido):** chamada RPC `{"p": …}` no CLI e no texto do contrato 01b; subcomandos do CLI para criar e preencher projetos, demandas, tarefas, coleções (tabelas/linhas flexíveis) e *buckets*; guias em MD para os agentes do Grok e para o agente do chat.
- **Interface:** `/_kit` roteável; versões fixas no `package.json` da A5.

## 8. Higiene (nada foi apagado; aguarda o OK do Gabriel)
Removíveis depois do OK, **depois** do passo 1 da seção 6: worktrees `painel-identidade-4k`, `painel-fundacao`, `painel-supabase`, `painel-api-rust`, `painel-agente-chat`, `painel-ui-base`, `grokbot-kit`; branches locais `assets/painel-identidade-4k`, `feat/painel-fundacao`, `feat/painel-supabase` (e a remota `origin/feat/painel-supabase`), `feat/painel-api-rust`, `feat/painel-agente-chat`, `feat/painel-ui-base`, `feat/grokbot-kit`. **Ficam:** `main`, `feat/colab-runner` e seu worktree `colab-runner` (B4), e `C:\dev\_painel_assets_originais\` (originais 4K da A6, fora do Git). Sobras do Docker local que podem ser removidas: container `painel-api-postgres-test`, imagens `painel-api:test` e `sintetica-agente:a4-teste`.

## 9. Próximo ato
Onda B (B1–B3, B5, B6; B4 já pronta) sai da `main` na ponta indicada na resposta de fechamento, **depois** das correções da seção 7 que mexem em `services/painel-api` e na porta interna (B1 depende do chat). Atualização final do hash neste arquivo ao fechar as correções.
