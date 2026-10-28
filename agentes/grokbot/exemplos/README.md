# Exemplos de Eventos, Comandos e Chamadas cURL

Conjunto de exemplos reais e validados de payloads JSON para todos os tipos de eventos e comandos do sistema A2A.

## Estrutura de Arquivos

- `eventos/`: Um arquivo `.json` válido para cada um dos 17 tipos suportados pelo contrato `02_evento.schema.json` (`run_started`, `progress`, `run_ended`, `error`, `blocked`, `account_limit_reached`, `account_switched`, `commit_made`, `continuity_saved`, `audit_finding`, `packet_claimed`, `packet_completed`, `packet_failed`, `cursor_run`, `colab_job`, `command_ack`, `note`).
- `comandos/`: Um arquivo `.json` válido para cada um dos 10 tipos suportados pelo contrato `03_comando.schema.json` (`start_task`, `send_message`, `pause`, `resume`, `stop`, `switch_account`, `run_colab_job`, `delegate_cursor`, `sync_repo`, `save_continuity`).
- `curls.md`: Guia de referência rápida contendo comandos `curl` equivalentes para cada função RPC PostgREST no Supabase, com o corpo no formato `{"p": ...}` e sem `Prefer` (`register_agent`, `ingest_event`, `ingest_events`, `ingest_continuity`, `pull_commands`, `ack_command`, `get_packet`, `claim_packet`, `complete_packet`, `list_accounts`, `set_account_state`).
- `validar-exemplos.mjs`: Script executável de validação automática que testa todos os 27 arquivos JSON contra os schemas oficiais.

## Como Executar a Validação

```bash
node validar-exemplos.mjs
```
