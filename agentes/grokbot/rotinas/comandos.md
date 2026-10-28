# Rotina: Escuta e Execução de Comandos

> **Periodicidade:** Long polling a cada 10 segundos (com loop de reserva de 60 segundos).
> **Objetivo:** Puxar comandos pendentes do painel destinados ao Grok Bot ou a ferramentas sob sua tutela, despachar para a ferramenta alvo e confirmar a entrega (`ack`).

---

## 1. Entrada
- Chave de serviço configurada em `~/.a2a/env` ou nas variáveis de ambiente.
- Slug do agente (ex.: `grok-bot-1`).
- Cursor `after_seq` persistido em `~/.a2a/state.json`.

---

## 2. Passo a Passo

### Passo 1 — Puxar Comandos (`pull_commands`)
Executar o CLI para buscar novos comandos:
```bash
a2a comandos --agent "grok-bot-1"
```
Ou manter o processo contínuo em background:
```bash
a2a comandos --agent "grok-bot-1" --esperar
```

### Passo 2 — Processamento por Tipo de Comando (`kind`)
Para cada comando recebido no lote:
1. **`start_task`:**
   - Extrair `payload.packet_code`.
   - Baixar o Task Packet completo via `a2a packet ver <packet_code>`.
   - Reivindicar o packet: `a2a packet reivindicar <packet_code> --agente "grok-bot-1"`.
   - Iniciar o terminal na worktree indicada no packet.
   - Responder ack inicial:
     ```bash
     a2a ack "<COMMAND_ID>" --status "acked"
     ```

2. **`send_message`:**
   - Injetar o texto de `payload.text` no terminal da execução alvo (`target.run_id`).
   - Confirmar conclusão:
     ```bash
     a2a ack "<COMMAND_ID>" --status "done" --result '{"sent": true}'
     ```

3. **`switch_account`:**
   - Disparar a rotina `rodizio_contas.md` para a conta especificada em `payload.to_account`.
   - Confirmar:
     ```bash
     a2a ack "<COMMAND_ID>" --status "done"
     ```

4. **`run_colab_job`:**
   - Chamar o Colab CLI no terminal Linux/WSL:
     ```bash
     colab run --gpu T4 "<payload.script>"
     ```
   - Gravar log do job no caminho `payload.log_path`.
   - Responder:
     ```bash
     a2a ack "<COMMAND_ID>" --status "done" --result '{"log_path": "..."}'
     ```

5. **`delegate_cursor`:**
   - Disparar o Cloud Agent do Cursor no repositório e branch base indicados.
   - Confirmar ack.

6. **`save_continuity`:**
   - Executar a rotina `continuidade.md`.
   - Confirmar ack.

### Passo 3 — Envio do Ack Final
Sempre registrar o resultado do comando via `a2a ack`:
- Em caso de sucesso: `--status done --result '<json>'`
- Em caso de falha: `--status failed --error "<motivo>"`

---

## 3. Critérios de Saída
- Cada comando recebido recebe pelo menos um `ack` em menos de 60 segundos (para não expirar no painel).
- O cursor `after_seq` em `~/.a2a/state.json` é atualizado para o maior `seq` processado.
- Novos comandos ficam aguardando a próxima iteração do polling.

---

## 4. Tratamento de Exceções ("E se...")
- **E se o comando falhar ao executar no terminal?**
  Enviar `a2a ack <id> --status failed --error "Descrição da falha"`. Nunca deixar o comando em estado pendente sem resposta.
- **E se o painel estiver temporariamente inacessível?**
  Aguardar recuo exponencial (10s, 20s, 30s) e retentar. O painel mantém o comando em `pending` até o tempo de expiração (`expires_at`).
