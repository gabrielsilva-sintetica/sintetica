# Exemplos de Chamadas cURL — Supabase RPC & API A2A

> As chamadas diretas ao Supabase utilizam o PostgREST via RPC (`POST /rest/v1/rpc/<função>`), conforme especificado no **Contrato 01b** (`01b_funcoes_ingestao_v1.sql`).
> A autenticação é feita com a chave de serviço (`A2A_SUPABASE_KEY`), que possui permissão de execução nas funções do schema `painel`.
>
> **Formato do corpo (provado contra o PostgREST real).** As funções de um único parâmetro `jsonb` chamado `p` (`register_agent`, `ingest_event`, `ingest_events`, `ingest_continuity` e todas as de uso rápido: `upsert_*`, `list_*`, `put_records`, `query_records`, `delete_record`) recebem o JSON embrulhado em `{"p": ...}` (objeto, ou **array** no `ingest_events`). **Sem** o cabeçalho `Prefer: params=single-object`: ele falha (`PGRST202`, 404). As funções com parâmetros nomeados (`pull_commands`, `ack_command`, `get_packet`, `claim_packet`, `complete_packet`, `fail_packet`, `list_accounts`, `set_account_state`) recebem os parâmetros soltos no corpo.

---

> **Windows:** o `curl.exe` converte acento de argumento (`-d '...'`) para a página de código do sistema e o JSON chega inválido (`PGRST102`). Com texto sem acento funciona; com acento, grave o corpo num arquivo UTF-8 e use `--data-binary @corpo.json`, ou use o CLI `a2a` (que não tem esse problema).

## Variáveis de Ambiente
```bash
export A2A_SUPABASE_URL="https://seu-projeto.supabase.co"
export A2A_SUPABASE_KEY="chave-de-servico-aqui"
```

---

## 1. Registrar Agente (`register_agent`)
```bash
curl -X POST "${A2A_SUPABASE_URL}/rest/v1/rpc/register_agent" \
  -H "apikey: ${A2A_SUPABASE_KEY}" \
  -H "Authorization: Bearer ${A2A_SUPABASE_KEY}" \
  -H "Content-Profile: painel" \
  -H "Accept-Profile: painel" \
  -H "Content-Type: application/json" \
  -d '{"p": {
    "slug": "grok-bot-1",
    "kind": "grok_bot",
    "display_name": "Grok Bot Primário",
    "host": "vm-grok-01",
    "capabilities": { "terminal": true, "browser": true }
  }}'
```

---

## 2. Ingerir Evento Único (`ingest_event`)
```bash
{ printf '{"p": '; cat eventos/progress.json; printf '}'; } > corpo.json   # o corpo vai num arquivo (ver a nota do Windows no topo)
curl -X POST "${A2A_SUPABASE_URL}/rest/v1/rpc/ingest_event" \
  -H "apikey: ${A2A_SUPABASE_KEY}" \
  -H "Authorization: Bearer ${A2A_SUPABASE_KEY}" \
  -H "Content-Profile: painel" \
  -H "Accept-Profile: painel" \
  -H "Content-Type: application/json" \
  --data-binary @corpo.json
```

---

## 3. Ingerir Lote de Eventos (`ingest_events`)
```bash
curl -X POST "${A2A_SUPABASE_URL}/rest/v1/rpc/ingest_events" \
  -H "apikey: ${A2A_SUPABASE_KEY}" \
  -H "Authorization: Bearer ${A2A_SUPABASE_KEY}" \
  -H "Content-Profile: painel" \
  -H "Accept-Profile: painel" \
  -H "Content-Type: application/json" \
  -d '{"p": [
    '"$(cat eventos/run_started.json)"',
    '"$(cat eventos/progress.json)"'
  ]}'
```

---

## 4. Ingerir Continuidade Estruturada (`ingest_continuity`)
```bash
curl -X POST "${A2A_SUPABASE_URL}/rest/v1/rpc/ingest_continuity" \
  -H "apikey: ${A2A_SUPABASE_KEY}" \
  -H "Authorization: Bearer ${A2A_SUPABASE_KEY}" \
  -H "Content-Profile: painel" \
  -H "Accept-Profile: painel" \
  -H "Content-Type: application/json" \
  -d '{"p": {
    "schema": "a2a.continuity.v1",
    "project": "painel-a2a",
    "repo": "gabrielsilva-sintetica/sintetica",
    "path": "docs/diario/execucoes/A7-grokbot-kit--MD_EXECUCAO.md",
    "kind": "execution_md",
    "commit_sha": "a105a12",
    "content_hash": "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
    "saved_by": "grok-bot-1",
    "content_md": "# MD de Execucao...",
    "structured": {
      "summary": "Execução da branch A7",
      "done": ["T1", "T2"],
      "in_progress": ["T3"],
      "not_done": ["T4", "T5", "T6"],
      "next_act": "Concluir T3"
    }
  }}'
```

---

## 5. Puxar Comandos Pendentes (`pull_commands`)
```bash
curl -X POST "${A2A_SUPABASE_URL}/rest/v1/rpc/pull_commands" \
  -H "apikey: ${A2A_SUPABASE_KEY}" \
  -H "Authorization: Bearer ${A2A_SUPABASE_KEY}" \
  -H "Content-Profile: painel" \
  -H "Accept-Profile: painel" \
  -H "Content-Type: application/json" \
  -d '{
    "p_agent": "grok-bot-1",
    "p_after_seq": 100,
    "p_limit": 20
  }'
```

---

## 6. Confirmar Comando (`ack_command`)
```bash
curl -X POST "${A2A_SUPABASE_URL}/rest/v1/rpc/ack_command" \
  -H "apikey: ${A2A_SUPABASE_KEY}" \
  -H "Authorization: Bearer ${A2A_SUPABASE_KEY}" \
  -H "Content-Profile: painel" \
  -H "Accept-Profile: painel" \
  -H "Content-Type: application/json" \
  -d '{
    "p_id": "11111111-1111-1111-1111-111111111111",
    "p_status": "done",
    "p_result": { "dispatched": true }
  }'
```

---

## 7. Buscar Task Packet (`get_packet`)
```bash
curl -X POST "${A2A_SUPABASE_URL}/rest/v1/rpc/get_packet" \
  -H "apikey: ${A2A_SUPABASE_KEY}" \
  -H "Authorization: Bearer ${A2A_SUPABASE_KEY}" \
  -H "Content-Profile: painel" \
  -H "Accept-Profile: painel" \
  -H "Content-Type: application/json" \
  -d '{
    "p_code": "A7"
  }'
```

---

## 8. Reivindicar Task Packet (`claim_packet`)
```bash
curl -X POST "${A2A_SUPABASE_URL}/rest/v1/rpc/claim_packet" \
  -H "apikey: ${A2A_SUPABASE_KEY}" \
  -H "Authorization: Bearer ${A2A_SUPABASE_KEY}" \
  -H "Content-Profile: painel" \
  -H "Accept-Profile: painel" \
  -H "Content-Type: application/json" \
  -d '{
    "p_code": "A7",
    "p_agent": "grok-bot-1"
  }'
```

---

## 9. Concluir Task Packet (`complete_packet`)
```bash
curl -X POST "${A2A_SUPABASE_URL}/rest/v1/rpc/complete_packet" \
  -H "apikey: ${A2A_SUPABASE_KEY}" \
  -H "Authorization: Bearer ${A2A_SUPABASE_KEY}" \
  -H "Content-Profile: painel" \
  -H "Accept-Profile: painel" \
  -H "Content-Type: application/json" \
  -d '{
    "p_code": "A7",
    "p_agent": "grok-bot-1",
    "p_evidence": {
      "cli_tests": "12/12 passed",
      "offline_outbox": "verified",
      "simulation": "completed"
    }
  }'
```

---

## 10. Listar Contas de IA (`list_accounts`)
```bash
curl -X POST "${A2A_SUPABASE_URL}/rest/v1/rpc/list_accounts" \
  -H "apikey: ${A2A_SUPABASE_KEY}" \
  -H "Authorization: Bearer ${A2A_SUPABASE_KEY}" \
  -H "Content-Profile: painel" \
  -H "Accept-Profile: painel" \
  -H "Content-Type: application/json" \
  -d '{}'
```

---

## 11. Atualizar Estado de Conta (`set_account_state`)
```bash
curl -X POST "${A2A_SUPABASE_URL}/rest/v1/rpc/set_account_state" \
  -H "apikey: ${A2A_SUPABASE_KEY}" \
  -H "Authorization: Bearer ${A2A_SUPABASE_KEY}" \
  -H "Content-Profile: painel" \
  -H "Accept-Profile: painel" \
  -H "Content-Type: application/json" \
  -d '{
    "p_label": "claude-max-1",
    "p_state": "limit_reached",
    "p_resets_at": "2026-10-28T09:00:00Z"
  }'
```

---

## Uso rápido: organização e dados (migration `painel_uso_rapido`)
Todas recebem `{"p": ...}` (sem `Prefer`). O CLI equivalente de cada uma está em `agentes/grokbot/GUIA_BANCO_DE_DADOS.md`. Defina uma função de apoio uma vez:
```bash
rpc() {  # uso: rpc <função> '<json de p>'
  curl -sS -X POST "${A2A_SUPABASE_URL}/rest/v1/rpc/$1" \
    -H "apikey: ${A2A_SUPABASE_KEY}" -H "Authorization: Bearer ${A2A_SUPABASE_KEY}" \
    -H "Content-Profile: painel" -H "Accept-Profile: painel" -H "Content-Type: application/json" \
    -d "{\"p\": $2}"
}
```

### 12. Projeto, demanda e tarefa (`upsert_project`, `upsert_demand`, `upsert_task`)
```bash
rpc upsert_project '{"slug":"pesquisa-de-mercado","name":"Pesquisa de mercado","metadata":{"source_url":"https://exemplo.com"}}'
rpc upsert_demand  '{"project":"pesquisa-de-mercado","title":"Levantar concorrentes","priority":2}'
rpc upsert_task    '{"project":"pesquisa-de-mercado","title":"Listar 10 concorrentes","demand":"levantar-concorrentes","tags":["pesquisa"],"status":"ready"}'
rpc upsert_task    '{"project":"pesquisa-de-mercado","slug":"listar-10-concorrentes","status":"running","progress":40}'
```
Resposta: `{"id": "...", "slug": "...", "action": "created" | "updated"}`.

### 13. Listar (`list_projects`, `list_demands`, `list_tasks`)
```bash
rpc list_projects '{"status":"active","limit":50}'
rpc list_tasks    '{"project":"pesquisa-de-mercado","status":["ready","running"],"tag":"pesquisa"}'
rpc list_tasks    '{"project":"pesquisa-de-mercado","cursor":"<next_cursor da página anterior>"}'
```
Resposta: `{"items": [...], "next_cursor": "..." | null}`.

### 14. Coleção e registros (`upsert_collection`, `put_records`, `query_records`, `delete_record`)
```bash
rpc upsert_collection '{"slug":"fontes-de-pesquisa","title":"Fontes de pesquisa","json_schema":{"type":"object","required":["url"]}}'
rpc put_records '{"collection":"fontes-de-pesquisa","records":[{"key":"site-a","data":{"url":"https://a.com"},"tags":["web"]}]}'
rpc query_records '{"collection":"fontes-de-pesquisa","tags":["web"],"order":"desc","limit":20}'
rpc delete_record '{"collection":"fontes-de-pesquisa","key":"site-a"}'
```
`put_records` devolve `{"accepted": n, "created": n, "updated": n, "rejected": [{"index", "key", "reason"}], "items": [...]}`: olhe sempre `rejected`.

### 15. Bucket (Storage REST, mesma chave de serviço)
```bash
curl -sS -X POST "${A2A_SUPABASE_URL}/storage/v1/bucket" -H "apikey: ${A2A_SUPABASE_KEY}" -H "Authorization: Bearer ${A2A_SUPABASE_KEY}" \
  -H "Content-Type: application/json" -d '{"id":"evidencias-agentes","name":"evidencias-agentes","public":false,"file_size_limit":52428800}'
curl -sS -X POST "${A2A_SUPABASE_URL}/storage/v1/object/evidencias-agentes/a2a/teste.log" -H "apikey: ${A2A_SUPABASE_KEY}" -H "Authorization: Bearer ${A2A_SUPABASE_KEY}" \
  -H "Content-Type: text/plain" --data-binary @teste.log
curl -sS "${A2A_SUPABASE_URL}/storage/v1/object/authenticated/evidencias-agentes/a2a/teste.log" -H "apikey: ${A2A_SUPABASE_KEY}" -H "Authorization: Bearer ${A2A_SUPABASE_KEY}" -o teste-baixado.log
```
