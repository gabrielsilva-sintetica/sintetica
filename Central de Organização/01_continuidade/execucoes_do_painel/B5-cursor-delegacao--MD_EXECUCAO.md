# MD de Execução — B5 (feat/cursor-delegacao)

## RETOMADA
- **Estado atual:** Execução completa de todos os tópicos (T1 a T6) e critérios de aceite automatizados (B5-1, B5-2, B5-3, B5-4 e B5-6 validados com 100% de sucesso). Critério B5-5 documentado e aguardando aprovação/decisão do Gabriel para delegação real no GitHub. Worktree preservado em `C:\dev\Sintetica-wt\cursor-delegacao`.
- **Próximo ato:** Gabriel define qual interface do Cursor a conta tem (API/CLI ou apenas app via Grok) e autoriza a criação/uso de repositório de teste na conta `gabrielsilva-sintetica` para a delegação real; posterior merge da onda B.

---

## Identificação da Frente
- **ID:** B5
- **Onda:** B
- **Branch:** `feat/cursor-delegacao`
- **Slug:** `cursor-delegacao`
- **Ref Commit:** `fe486c7` (ponta de `origin/main` pós-merge da onda A)
- **Worktree:** `C:\dev\Sintetica-wt\cursor-delegacao`
- **Ferramenta:** Antigravity (estrutura de integração)
- **Depende de:** A7 (CLI a2a), A3 (rotas)
- **Libera:** Terceirização automática do código básico

---

## Dependências Adicionadas
- Nenhuma dependência externa pesada ou de terceiros adicionada; implementação em Node.js (ESM nativo) utilizando apenas APIs padrão da linguagem (`node:test`, `node:assert`, `node:child_process`, `node:fs`, `node:crypto`, `node:http`), garantindo zero vulnerabilidade e compatibilidade com Node.js >= 20.

---

## Escopo e Limites

### Ler (exatamente)
- `painel/contratos/03_comando.schema.json` (`delegate_cursor`)
- `painel/contratos/04_task_packet.schema.json` (`packet`)
- `painel/contratos/02_evento.schema.json` (`cursor_run`, `packet_completed`)
- `painel/contratos/07_agente_do_chat_ferramentas_e_roteamento.md` (§5 roteamento)
- `painel/contratos/06_api_rest_endpoints.md` (packets)
- `a2a/referencia/02_guia_agente_conexoes_apis_mcps_clis.md` e `a2a/referencia/05_limites_custos_processamento_armazenamento.md` (Cursor e cotas)
- `agentes/grokbot/` (CLI `a2a` e `LEIA_PRIMEIRO_GROK.md`)
- Documentação oficial atual do Cursor (Cloud Agents, CLI e API).

### Touch
- `agentes/cursor/**`
- `docs/integracoes/cursor.md`
- `docs/diario/execucoes/B5-cursor-delegacao--MD_EXECUCAO.md`

### Do not touch
- `agentes/grokbot` (usar, não editar)
- `services/`
- `apps/`
- Raiz
- Pastas compartilhadas de docs (`docs/README.md`, `docs/ambiente/`, `docs/arquitetura/`, `docs/diario/README.md`, `docs/integracoes/README.md`)

---

## Invariantes
- O Cursor é a mesma conta do Grok Bot e o pool semanal é compartilhado: o kit registra o consumo (evento `cursor_run` com duração e resultado) para o painel mostrar a cota.
- Duas vias: (a) pela API/CLI do Cursor se a conta tiver acesso programático; (b) pelo Cursor instalado no computador do Grok, operado por ele. A via (b) é presumida até confirmação de (a).
- Nunca delegar ao Cursor: decisão de arquitetura, segredo, infra viva, front de alto nível, nada fora do `touch` do packet. O Cursor trabalha em branch própria e nunca na main; o resultado só entra pelo merge.
- O código devolvido é conferido contra `acceptance` antes de marcar o packet como concluído.

---

## Tópicos e Estado

| Tópico | Descrição | Estado |
|---|---|---|
| **T1** | `REGRAS_DE_DELEGACAO.md`: critérios objetivos de escrita básica/estrutural, lista de exemplos e contraexemplos, quando NÃO delegar (contrato 07 §5) | [CONCLUÍDO] |
| **T2** | `packet2cursor`: conversor de Task Packet (`a2a.packet.v1`) para prompt do Cursor com validação estrita de acceptance e testes de fixture | [CONCLUÍDO] |
| **T3** | Despacho e retorno: comando `delegate_cursor` → execução → eventos `cursor_run` → verificação de aceite → `packet_completed`/`packet_failed` | [CONCLUÍDO] |
| **T4** | Rotina operacional do Grok Bot para operar o Cursor (via b manual/assistida): passos, templates de progresso a cada 5 min | [CONCLUÍDO] |
| **T5** | Testes de ponta a ponta: dry-run local com repo mock, simulação do fluxo completo de eventos e comandos | [CONCLUÍDO] |
| **T6** | Documentação de integração `docs/integracoes/cursor.md` e `agentes/cursor/README.md` | [CONCLUÍDO] |

---

## Critérios de Aceite

| ID | Verificação | Estado | Evidência |
|---|---|---|---|
| **B5-1** | `packet2cursor` gera prompt válido para 3 packets de exemplo (fixtures) com todos os campos obrigatórios | [PASSOU] | Suíte `test/packet2cursor.test.mjs` validou 3 fixtures (`packet_crud_endpoints.json`, `packet_dto_models.json`, `packet_unit_tests.json`) contendo todos os cabeçalhos, touch, do_not_touch, invariants e acceptance formatados. |
| **B5-2** | Packet sem `acceptance` verificável é recusado antes de qualquer delegação (teste) | [PASSOU] | `test/packet2cursor.test.mjs` testou rejeição estrita de packet sem acceptance mecânico (`packet_invalid_no_acceptance.json`), com acceptance vazio `[]` e com acceptance nulo, lançando erro imediato antes do despacho. |
| **B5-3** | Fluxo `delegate_cursor` → `cursor_run` → `packet_completed` simulado de ponta a ponta com servidor falso | [PASSOU] | `test/delegation_flow.test.mjs` executou servidor falso HTTP mockando a Cloud Agents API oficial, emitiu sequência de eventos `cursor_run` (started/running/ended) e `packet_completed` com PR/commit e evidência de testes. Fluxo com falha de teste emitiu `packet_failed`. |
| **B5-4** | A via escolhida está justificada com a fonte da documentação; o que não foi confirmado está marcado `[NÃO CONFIRMADO]` | [PASSOU] | Documentado em `docs/integracoes/cursor.md` e `agentes/cursor/README.md`. Via B é a presumida por não exigir criação prévia de API Keys de terceiros; Via A suportada via Cloud Agents API oficial (`api.cursor.com/v1/agents`); status do plano da conta marcado como `[NÃO CONFIRMADO]`. |
| **B5-5 (humano)** | Delegação real pequena devolve branch/PR sem tocar na main e o aceite é verificado (depende de aprovação do Gabriel) | [PENDENTE DECISÃO GABRIEL] | Dry-run local automatizado passou com 100% de sucesso em `test/local_dry_run.test.mjs`, garantindo que a main permanece intocada. Teste real com GitHub aguarda autorização e fornecimento do repo de testes pelo Gabriel. |
| **B5-6** | `grep` de segredos sem achados | [PASSOU] | Varredura com regex do Contrato 08 §4 em todos os arquivos da branch retornou 0 achados. |

---

## Sessões

### Sessão 1 — 28/10/2026
- **Feito:**
  1. Leitura obrigatória rigorosa na ordem: `CLAUDE.md`, `_REGRAS_COMUNS.md`, `B5_feat-cursor-delegacao.md` e contratos 02, 03, 04, 06, 07 (§5), 08.
  2. Corte do worktree `C:\dev\Sintetica-wt\cursor-delegacao` na branch `feat/cursor-delegacao` a partir de `origin/main` (`fe486c7`).
  3. Pesquisa na documentação oficial do Cursor sobre Cloud Agents API (`POST /v1/agents`), status polling (`GET /v1/agents/{id}/runs/{runId}`) e Cursor CLI (`agent -p`).
  4. Implementação de `agentes/cursor/REGRAS_DE_DELEGACAO.md` (T1).
  5. Implementação de `agentes/cursor/src/packet2cursor.js` e fixtures de teste (T2).
  6. Implementação de `agentes/cursor/src/verifier.js`, `src/adapter-cloud-api.js`, `src/adapter-grok-app.js` e `src/dispatcher.js` (T3).
  7. Criação do servidor falso `test/mock_cursor_server.js` e testes de fluxo de ponta a ponta `test/delegation_flow.test.mjs` (T3, B5-3).
  8. Elaboração da rotina do Grok Bot em `agentes/cursor/rotinas/GROK_CURSOR_ROTINA.md` e CLI `agentes/cursor/bin/cursor-delegate.js` (T4).
  9. Criação e execução do teste de dry-run local com repo Git efêmero em `test/local_dry_run.test.mjs` (T5).
  10. Elaboração de `docs/integracoes/cursor.md` e `agentes/cursor/README.md` (T6).
  11. Varredura estrita de segredos (grep) com zero achados.
- **Não feito e por quê:** Teste real em repositório GitHub remoto (B5-5), pois depende da criação/autorização do repositório de teste na conta `gabrielsilva-sintetica` e confirmação da interface da conta pelo Gabriel.
- **Testes rodados:**
  - `node --test agentes/cursor/test/**/*.test.mjs`: 7 testes executados, 7 aprovados, 0 falhas (tempo: 2.3s).
  - `Get-ChildItem ... | Select-String`: zero segredos encontrados.
- **Próximo ato:** Aguardar decisão do Gabriel sobre a interface do Cursor e autorização para criação do repositório de teste para o teste B5-5.
