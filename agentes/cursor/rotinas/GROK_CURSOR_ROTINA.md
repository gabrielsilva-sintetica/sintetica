# Rotina do Grok Bot para Operação do Cursor (Via B — Assistida/Local)

> Este manual detalha a rotina operacional do **Grok Bot** para gerenciar e executar tarefas delegadas ao **Cursor** no computador cloud persistente compartilhado, conforme a invariante de conta e pool semanal da Sintetica A2A.

---

## 1. Princípio da Via B

A **Via B** é o modo padrão de operação caso a conta da Sintetica no Cursor não disponha de chaves de API para Cloud Agents ou enquanto aguarda confirmação do plano do Gabriel:
- O Cursor roda no computador cloud do Grok Bot (onde o bot tem tela/desktop ou terminal).
- O Grok Bot recebe o comando `delegate_cursor`, prepara a worktree da branch, entrega o prompt gerado pelo `packet2cursor`, monitora a cada 5 minutos e verifica o aceite antes de concluir.

---

## 2. Passo a Passo Operacional

### Passo 1: Recebimento do Comando e Preparação da Branch
1. O Grok Bot recebe o comando `delegate_cursor` pelo canal de polling do Supabase (`painel.pull_commands`).
2. O Grok Bot carrega o packet correspondente e executa a geração do prompt:
   ```bash
   node agentes/cursor/bin/cursor-delegate.js preparar PKT-XXXXXXXX-XXX
   ```
   Isso valida o packet (só recusa se o formato estiver quebrado; aceite, `read`, `touch` e `do_not_touch` são opcionais) e salva o prompt em `agentes/cursor/tmp/PKT-XXXXXXXX-XXX-cursor-prompt.md`.
3. Garanta que o worktree da branch do packet está isolado (ex: `C:\dev\Sintetica-wt\<slug>`). **NUNCA abra a main (`C:\dev\Sintetica`) no Cursor**.

### Passo 2: Despacho para o Cursor
- **Se o Cursor CLI (`agent`) estiver disponível:**
  ```bash
  agent -p "$(cat agentes/cursor/tmp/PKT-XXXXXXXX-XXX-cursor-prompt.md)"
  ```
- **Se for pela interface gráfica (Cursor App):**
  1. Abra a pasta do worktree no Cursor (`cursor C:\dev\Sintetica-wt\<slug>`).
  2. Abra o Composer / Agent (Ctrl+I ou atalho configurado).
  3. Cole integralmente o conteúdo do prompt gerado.
  4. Clique em enviar / iniciar.

### Passo 3: Monitoramento a Cada 5 Minutos (Ritual de Observação)
A cada 5 minutos durante a execução do Cursor, o Grok Bot deve registrar um evento `cursor_run` (ou `progress` associado) no Supabase via CLI `a2a`:

```bash
a2a evento \
  --type cursor_run \
  --summary "Cursor trabalhando no packet PKT-XXXXXXXX-XXX: gerando modelos e rotas" \
  --severity info \
  --data '{"phase":"running","elapsed_minutes":5,"files_touched":["..."],"status":"working"}'
```

**O que o Grok Bot deve checar visualmente:**
- O Cursor está editando apenas os arquivos permitidos em `touch`? (Se tocar fora, emita `audit_finding` com veredito `fail`).
- O Cursor tentou commitar na main? (Se tentar, aborte imediatamente).
- A cota semanal ou limite de requisições foi atingido? (Se sim, emita `account_limit_reached`).

### Passo 4: Coleta de Resultado e Verificação Mecânica do Aceite
1. Quando o Cursor finalizar a escrita:
   - Verifique o git status no worktree: `git -C C:\dev\Sintetica-wt\<slug> status -sb`.
   - Verifique os commits realizados na branch da tarefa.
2. Execute a verificação de aceite:
   ```bash
   node agentes/cursor/bin/cursor-delegate.js verificar PKT-XXXXXXXX-XXX
   ```
3. Se todos os critérios de `acceptance` passarem:
   - Emita o evento de conclusão:
     ```bash
     a2a evento \
       --type packet_completed \
       --summary "Task Packet PKT-XXXXXXXX-XXX concluído e aprovado nos testes pelo Cursor" \
       --severity info \
       --data '{"packet_code":"PKT-XXXXXXXX-XXX","branch":"feat/...","acceptance_passed":true}'
     ```
   - Marque o comando como concluído: `a2a ack <COMMAND_ID> --status done`.
4. Se algum teste falhar:
   - Emita o evento de falha com o log do erro:
     ```bash
     a2a evento \
       --type packet_failed \
       --summary "Task Packet PKT-XXXXXXXX-XXX reprovado no teste de aceite" \
       --severity error \
       --data '{"packet_code":"PKT-XXXXXXXX-XXX","error":"cargo test falhou..."}'
     ```
   - Marque o comando como falho: `a2a ack <COMMAND_ID> --status failed`.
