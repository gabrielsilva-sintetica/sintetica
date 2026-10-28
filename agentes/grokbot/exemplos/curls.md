# Exemplos de Chamadas cURL — Supabase RPC & API A2A

> As chamadas diretas ao Supabase utilizam o PostgREST via RPC (`POST /rest/v1/rpc/<função>`), conforme especificado no **Contrato 01b** (`01b_funcoes_ingestao_v1.sql`).
> A autenticação é feita com a chave de serviço (`A2A_SUPABASE_KEY`), que possui permissão de execução nas funções do schema `painel`.

---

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
  -H "Prefer: params=single-object" \
  -d '{
    "slug": "grok-bot-1",
    "kind": "grok_bot",
    "display_name": "Grok Bot Primário",
    "host": "vm-grok-01",
    "capabilities": { "terminal": true, "browser": true }
  }'
```

---

## 2. Ingerir Evento Único (`ingest_event`)
```bash
curl -X POST "${A2A_SUPABASE_URL}/rest/v1/rpc/ingest_event" \
  -H "apikey: ${A2A_SUPABASE_KEY}" \
  -H "Authorization: Bearer ${A2A_SUPABASE_KEY}" \
  -H "Content-Profile: painel" \
  -H "Accept-Profile: painel" \
  -H "Content-Type: application/json" \
  -H "Prefer: params=single-object" \
  -d @eventos/progress.json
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
  -H "Prefer: params=single-object" \
  -d '[
    '"$(cat eventos/run_started.json)"',
    '"$(cat eventos/progress.json)"'
  ]'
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
  -H "Prefer: params=single-object" \
  -d '{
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
  }'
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
