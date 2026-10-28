# Modelo do log de execução (gerado pelo runner; este arquivo documenta o formato)

O runner grava em `logs/colab/<nome>/` do ramo `logs/colab` do repositório, e empurra a cada checkpoint e no fim:

| Arquivo | Conteúdo |
|---|---|
| `log.md` | cabeçalho (projeto, estado, fase, run_id, duração, batimentos, repositório e ref, itens retomados), último passo e percentual informados pelo script, código de saída e motivo, lista de artefatos (nome, tamanho, sha256), últimas 60 linhas da saída |
| `log.json` | o mesmo, estruturado (`a2a.colab-log.v1`): `name, project, run_id, state, phase, exit_code, reason, duration_seconds, heartbeats, resumed_items, items_done, artifacts[], updated_at, log_pushed` |
| `eventos.jsonl` | um evento por linha, no formato do contrato 02 (`run_started`, `colab_job`, `progress` a cada batimento, `run_ended`, `error`) |
| `checkpoint.json` | `{"done": [...], "meta": {...}}` — o que já foi concluído; é o que permite retomar |
| `stdout.log` | saída do script (até 3.000 linhas, 400 caracteres cada) |

Nada pesado vai aqui: mídia, datasets e modelos ficam no Drive ou em `trazer --saida`. Nenhum segredo entra nestes arquivos.
