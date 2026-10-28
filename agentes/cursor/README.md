# Módulo de Delegação para o Cursor — Sintetica A2A

> Módulo responsável pela terceirização e delegação automatizada de código básico e estrutural para o **Cursor** (Cloud Agents ou Cursor App via Grok Bot), conforme as especificações da branch **B5 (`feat/cursor-delegacao`)**.

---

## 1. Estrutura de Arquivos e Conexões

- `REGRAS_DE_DELEGACAO.md`: Critérios operacionais objetivos para classificar o que é código básico/estrutural, lista de exemplos/contraexemplos e proibições de delegação (Contrato 07 §5).
- `package.json`: Configuração do módulo Node.js (ESM nativo, zero dependências externas pesadas).
- `bin/cursor-delegate.js`: CLI operacional para preparar prompts, inspecionar payloads, rodar verificações de aceite e despachar delegações.
- `src/packet2cursor.js`: Conversor de Task Packets (`a2a.packet.v1`) para prompt padronizado em Markdown e payload oficial para a Cloud Agents API. Só recusa packet com formato quebrado (campo obrigatório ausente); aceite não verificável, branch `main` e `touch` amplo viram **aviso** no log (evento `note` com severidade `warning`) e a delegação segue.
- `src/verifier.js`: Executa os critérios de aceite (`acceptance`, quando houver: comandos de teste, existência de arquivo, grep) e **só registra** o resultado; nunca reprova nem recusa.
- `src/adapter-cloud-api.js`: Cliente para a API de Cloud Agents do Cursor (`https://api.cursor.com/v1/agents`), com criação de agentes, acompanhamento de execução e polling.
- `src/adapter-grok-app.js`: Adaptador para a Via B (operação pelo Grok Bot no Cursor Desktop ou via Cursor CLI `agent -p`).
- `src/dispatcher.js`: Orquestrador do fluxo completo de despacho de comando (`delegate_cursor`), emissão de eventos ao vivo (`cursor_run`), verificação e encerramento (`packet_completed` / `packet_failed`).
- `rotinas/GROK_CURSOR_ROTINA.md`: Guia passo a passo do Grok Bot para operar o Cursor no computador cloud persistente, com ritual de observação a cada 5 minutos.
- `test/`:
  - `fixtures/`: 3 Task Packets válidos de exemplo (CRUD, DTO/modelos, testes unitários) e 1 só com critério manual (aceite é opcional e nunca trava).
  - `packet2cursor.test.mjs`: Testes automatizados de validação de schema, geração de prompt e rejeição de aceite inválido (B5-1, B5-2).
  - `mock_cursor_server.js`: Servidor HTTP falso emulando a API oficial do Cursor.
  - `delegation_flow.test.mjs`: Teste de fluxo completo simulado com emissão de eventos e servidor falso (B5-3).
  - `local_dry_run.test.mjs`: Teste de repositório Git local efêmero com isolamento estrito de branch e preservação da branch main (T5).

---

## 2. Como Rodar os Testes

```bash
# Na pasta da branch/worktree:
node --test agentes/cursor/test/**/*.test.mjs
```

---

## 3. Uso do CLI

```bash
# Validar e visualizar o prompt gerado para um packet:
node agentes/cursor/bin/cursor-delegate.js prompt agentes/cursor/test/fixtures/packet_crud_endpoints.json

# Gerar o payload JSON para a Cloud Agents API:
node agentes/cursor/bin/cursor-delegate.js payload agentes/cursor/test/fixtures/packet_crud_endpoints.json

# Registrar o resultado dos critérios de aceite localmente (só registra, sai com 0):
node agentes/cursor/bin/cursor-delegate.js verificar agentes/cursor/test/fixtures/packet_crud_endpoints.json
```
