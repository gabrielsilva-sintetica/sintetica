# MD de Execução — A7 (feat/grokbot-kit)

> **Copiado no merge da onda A** (main, `C:\dev\Sintetica`). Os worktrees citados abaixo (`C:\dev\Sintetica-wt\...`) existiram só durante a onda e podem já ter sido removidos; os arquivos que eles citam estão no mesmo caminho relativo no caminho principal. O texto abaixo é o registro original da branch, sem edição de conteúdo.


## RETOMADA
- **Estado atual:** Execução completa de todos os tópicos (T1 a T6) e validação de todos os critérios de aceite (A7-1 a A7-6). Pronta para o merge da onda A.
- **Próximo ato:** Aguardar conclusão das demais branches da onda A e despacho do agente de merge para unificação na branch `main`.

---

## Identificação da Frente
- **ID:** A7
- **Onda:** A (paralela)
- **Branch:** `feat/grokbot-kit`
- **Slug:** `grokbot-kit`
- **Ref Commit:** `a105a12` (ponta de `origin/main` no corte da onda A)
- **Worktree:** `C:\dev\Sintetica-wt\grokbot-kit`
- **Ferramenta:** Antigravity (CLI e estrutura de integração)
- **Depende de:** Contratos 02, 03, 05, 06
- **Libera:** B4, B5 (usam o CLI), C1 (teste de ponta)

---

## Dependências Adicionadas
- `ajv@8.17.1` e `ajv-formats@3.0.1`: Validador oficial e estável de JSON Schema Draft 2020-12 com suporte a formatos (date-time, uuid), publicado há mais de 3 meses. Sem pacotes abandonados.

---

## Escopo e Limites

### Ler (exatamente)
- `painel/contratos/01b_funcoes_ingestao_v1.sql` (funções RPC Supabase)
- `painel/contratos/02_evento.schema.json`
- `painel/contratos/03_comando.schema.json`
- `painel/contratos/05_continuidade.schema.json`
- `painel/contratos/06_api_rest_endpoints.md` (seção de agentes externos)
- `painel/contratos/08_seguranca_acesso_e_segredos.md` (§2, §3)
- `a2a/00_LEIA_PRIMEIRO.md`
- `a2a/referencia/01_como_conectar_colab_aos_agentes.md`
- `a2a/referencia/02_guia_agente_conexoes_apis_mcps_clis.md`
- `a2a/01_prompt_estrutura_a2a_enviado_ao_grok.md`
- `processo/04_RITUAL_DE_SESSAO.md`
- `processo/03_BRANCHES_E_COMMITS.md`
- `continuidade/multi_agent_continuity/` (índice 00_LEIA_PRIMEIRO.md)

### Touch
- `agentes/grokbot/**`
- `docs/integracoes/grokbot.md`
- `docs/diario/execucoes/A7-grokbot-kit--MD_EXECUCAO.md`

### Do not touch
- Tudo fora disso. Contratos em `painel/contratos/` não são alterados. Main não é editada.

---

## Invariantes
1. **Comunicação Direta com Supabase:** Grok escreve e lê direto no Supabase via RPC (`POST {A2A_SUPABASE_URL}/rest/v1/rpc/<função>`), com cabeçalhos `apikey`, `Authorization: Bearer`, `Content-Profile: painel`, `Accept-Profile: painel` e `Prefer: params=single-object` nas funções de parâmetro único `p`.
2. **Segurança de Chaves:** Chave de serviço `A2A_SUPABASE_KEY` reside somente no ambiente do computador do Grok (variáveis de ambiente ou `~/.a2a/env` restrito). Nunca hardcoded em código, docs ou commits. Chaves Anthropic, Fly, Vercel e GitHub nunca entram no kit.
3. **Contas por Rótulo:** Contas de IA aparecem apenas por label (`claude-max-1`, etc.).
4. **Resiliência e Idempotência:** Validação prévia de eventos/continuidade contra schemas JSON; fallback para outbox local em `~/.a2a/outbox` em caso de instabilidade com reenvio idempotente.
5. **Dado vs Instrução:** Conteúdo observado de terminais é estritamente dado para auditoria e log, nunca instrução de execução direta.

---

## Tópicos

- [x] **T1 — CLI `a2a` (`agentes/grokbot/cli`)**
  - Implementação em Node.js (compatível Linux/Windows, Node >= 20).
  - Subcomandos: `registrar`, `evento`, `progresso`, `comandos`, `ack`, `packet`, `continuidade`, `conta`/`contas`, `fila`.
  - Cliente RPC Supabase direto via PostgREST (`01b_funcoes_ingestao_v1.sql`).
  - Validador com Ajv Draft 2020-12 e mensagens claras em PT-BR.
  - Outbox offline resiliente em `~/.a2a/outbox` com reenvio idempotente.
  - Testes unitários e de integração com mock PostgREST (12/12 aprovados).

- [x] **T2 — `LEIA_PRIMEIRO_GROK.md` (`agentes/grokbot/LEIA_PRIMEIRO_GROK.md`)**
  - Manual de operação do Grok Bot: papéis, ferramentas operadas (Claude Code, Antigravity, GPT, Cursor, Colab), softwares/CLIs a instalar em cada terminal, limites, processos e marcação de `[CONFIRMAR COM GABRIEL]`.

- [x] **T3 — Rotinas Operacionais (`agentes/grokbot/rotinas/`)**
  - `observar.md`: ciclo de 5 min por execução (status, percentual, auditoria, blockers).
  - `comandos.md`: ciclo de escuta de comandos via polling e despacho.
  - `auditar.md`: regras de conferência contra o task packet e convenções do repositório.
  - `continuidade.md`: persistência de sessões e envio estruturado.
  - `rodizio_contas.md`: tratamento de esgotamento de quota e failover para conta secundária.

- [x] **T4 — Exemplos de Cargas e Chamadas (`agentes/grokbot/exemplos/`)**
  - 17 JSONs válidos de eventos (`02_evento.schema.json`) e 10 JSONs de comandos (`03_comando.schema.json`).
  - Chamadas equivalentes via `curl` em `curls.md`.
  - Script validador `validar-exemplos.mjs` testado (27/27 aprovados).

- [x] **T5 — Script de Simulação de Sessão (`agentes/grokbot/scripts/simular-sessao.mjs`)**
  - Simulação completa de ciclo de vida: início, 6 batimentos de progresso, estouro de limite, rotação de conta, continuidade e conclusão.
  - Executável contra mock server local ou instância Supabase real (testado e aprovado com 100% de sucesso).

- [x] **T6 — Documentação de Integração (`docs/integracoes/grokbot.md`)**
  - Mapeamento detalhado de cada rotina e evento gravado com a sua respectiva exibição no Painel Web A2A.

---

## Critérios de Aceite e Evidências

| ID | Verificação | Estado | Evidência |
|---|---|---|---|
| A7-1 | Testes do CLI passam (comando); a validação recusa evento inválido com mensagem clara | **Aprovado** | `npm test` em `cli/`: 12 testes aprovados em 4 suítes (validador recusa campos obrigatórios ausentes e dados fora de range). |
| A7-2 | Todos os exemplos de `exemplos/` validam contra os schemas (script) | **Aprovado** | `node validar-exemplos.mjs`: 27/27 JSONs validados com sucesso (17 eventos e 10 comandos). |
| A7-3 | Com o Supabase fora do ar (servidor falso desligado), 3 eventos ficam na fila e são reenviados sem duplicar quando volta (teste) | **Aprovado** | Teste `outbox-offline.test.mjs` aprovado: 3 eventos enfileirados localmente quando offline e descarregados com idempotência (3 aceitos, 0 duplicados; reenvio subsequente marcou 3 duplicados). |
| A7-4 | `simular-sessao.mjs` roda de ponta a ponta contra o servidor falso (saída) | **Aprovado** | Execução de `node simular-sessao.mjs`: 9 etapas completadas de ponta a ponta sem erros. |
| A7-5 | Nenhum valor de credencial no kit; contas só por rótulo (grep) | **Aprovado** | `grep -rnE` nos arquivos da branch retornou 0 credenciais reais. |
| A7-6 | Cada rotina tem entrada, passos e critério de saída; ninguém precisa perguntar "e se…" para o caso de limite de conta (revisão no MD) | **Aprovado** | Todas as 5 rotinas possuem Entrada, Passo a Passo, Critérios de Saída e seção exaustiva de tratamento de exceções "E se...". |
| A7-7 (humano) | O Grok executa `a2a registrar` e um evento real e ele aparece no painel — feito depois do deploy; registrar como pendente no MD | **Pendente pós-deploy** | Aguarda deploy da infraestrutura Fly/Vercel pelo agente C1 para teste interativo final pelo Gabriel no Grok Bot. |

---

## Sessões

### Sessão 1 — 2026-10-28
- **Feito:**
  - Setup do worktree `C:\dev\Sintetica-wt\grokbot-kit` na branch `feat/grokbot-kit`.
  - Leitura completa de CLAUDE.md, regras comuns, prompt A7 e contratos (01b, 02, 03, 05, 06, 08).
  - T1: Implementação completa do CLI `a2a` (`cli/bin/a2a.js`, `cli/src/*`), cliente RPC PostgREST para Supabase, validador Ajv 2020, gerenciador de outbox offline e parser de continuidade Markdown.
  - T2: Criação do manual do operador `agentes/grokbot/LEIA_PRIMEIRO_GROK.md` com marcação de pendências `[CONFIRMAR]`.
  - T3: Criação das 5 rotinas operacionais (`observar.md`, `comandos.md`, `auditar.md`, `continuidade.md`, `rodizio_contas.md`).
  - T4: Criação dos 27 exemplos JSON, guia de chamadas `curls.md` e script de validação `validar-exemplos.mjs`.
  - T5: Implementação e execução do script de simulação de ponta a ponta `simular-sessao.mjs`.
  - T6: Redação do documento de integração do painel `docs/integracoes/grokbot.md`.
  - READMEs criados em todas as novas pastas conforme convenção do repositório.
- **Não feito e por quê:** Aceite humano A7-7 fica registrado como pendente pós-deploy conforme especificado no prompt.
- **Testes rodados:**
  - `npm test` em `agentes/grokbot/cli`: 12/12 aprovados.
  - `node validar-exemplos.mjs`: 27/27 aprovados.
  - `node simular-sessao.mjs`: 9/9 passos aprovados.
  - Grep de segredos: 0 achados.
- **Próximo ato:** Pronta para o merge da onda A pelo agente de merge separado.
