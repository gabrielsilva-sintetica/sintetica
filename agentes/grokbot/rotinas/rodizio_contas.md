# Rotina: Rodízio de Contas de IA

> **Gatilho:** Detecção de mensagem de limite atingido em qualquer terminal/ferramenta (Claude Code, Cursor, Colab, GPT).
> **Objetivo:** Registrar o esgotamento da cota atual, persistir o ponto exato de parada, selecionar a próxima conta ativa segundo a ordem de contingência (`failover_order`), alternar a sessão e retomar a execução sem perda de contexto nem retrabalho.

> **Só no limite.** Uma conta aceita muitas sessões e chats em paralelo (Claude Max, Antigravity, GPT, Cursor e todos os Workers). Conta "em uso" ou com outro chat aberto nunca dispara esta rotina: o agente novo abre outro chat ou sessão na mesma conta. O gatilho é só a mensagem de limite de uso.

---

## 1. Entrada
- Identificação da ferramenta e do rótulo da conta em uso (`account`, ex.: `claude-max-1`).
- Mensagem ou código de erro capturado no terminal (ex.: *"You've reached your limit until 3:00 PM"*, HTTP 429, *"Zero compute units"*).
- MD de execução ativo da tarefa (`docs/diario/execucoes/<ID>-<SLUG>--MD_EXECUCAO.md`).

---

## 2. Passo a Passo

### Passo 1 — Identificação dos Sinais de Limite por Ferramenta
Reconhecer o padrão de bloqueio no terminal:
- **Claude Code:** Mensagens com *"You've reached your current usage limit"*, *"Limit will reset at HH:MM"*, ou retorno 429 da API Anthropic.
- **Cursor:** *"Fast requests exhausted"*, *"Upgrade or wait for monthly reset"*, ou bloqueio de agente.
- **Google Colab:** *"Cannot assign a GPU"*, *"Your compute units have run out"*, ou saída de erro de saldo em `colab usage`.
- **OpenAI / GPT:** Retorno de *"Rate limit reached"* ou *"Quota exceeded"*.

### Passo 2 — Salvamento Imediato de Continuidade
Antes de qualquer alteração de sessão ou janela:
1. Ler o estado do terminal e garantir que o arquivo `MD_EXECUCAO.md` registre o ponto exato onde a tarefa pausou:
   - Registrar no bloco `## RETOMADA`:
     ```markdown
     ## RETOMADA
     - **Estado atual:** Pausado para rodízio de conta (limite atingido em claude-max-1).
     - **Próximo ato:** Retomar a execução do Tópico Tn a partir da linha X.
     ```
2. Executar a rotina `continuidade.md` para garantir que o snapshot esteja no Git e no Supabase:
   ```bash
   a2a continuidade enviar docs/diario/execucoes/<ID>-<SLUG>--MD_EXECUCAO.md \
     --projeto "painel-a2a" \
     --salvo-por "grok-bot-1"
   ```

### Passo 3 — Notificação de Limite no Supabase
1. Emitir o evento oficial de limite atingido:
   ```bash
   a2a evento --type account_limit_reached \
     --summary "Limite de uso atingido na conta claude-max-1" \
     --severity warning \
     --data '{
       "tool": "claude_code",
       "account": "claude-max-1",
       "resets_at": "2026-10-28T09:00:00Z"
     }'
   ```
2. Atualizar o estado da conta na tabela `painel.ai_accounts`:
   ```bash
   a2a conta estado "claude-max-1" "limit_reached" --resets-at "2026-10-28T09:00:00Z"
   ```

### Passo 4 — Consulta e Seleção da Próxima Conta
1. Consultar a lista de contas cadastradas:
   ```bash
   a2a contas
   ```
2. Filtrar as contas pelo mesmo provedor (`provider: "anthropic"`, `"cursor"`, etc.):
   - Identificar contas com `state: "active"`, ordenadas por `failover_order` crescente.
   - Ou contas com `state: "limit_reached"` cujo `limit_resets_at` seja anterior ao horário atual (`now()`).
3. Selecionar a primeira conta apta da fila (ex.: `claude-max-2`; a fila do Claude Code vai de `claude-max-1` a `claude-max-4`, por `failover_order`).

### Passo 5 — Alternância da Sessão no Computador do Grok
1. **Se for Claude Code:**
   - Trocar para o perfil/sessão autenticada da conta reserva no terminal correspondente.
2. **Se for navegador:**
   - Alternar para o perfil do navegador onde a conta reserva está previamente logada.
3. **Se for Colab:**
   - Alternar para o perfil com credenciais da conta secundária.

### Passo 6 — Retomada da Tarefa e Notificação de Sucesso
1. Abrir o terminal da nova conta no mesmo worktree da tarefa.
2. Injetar o prompt de abertura padrão contendo apenas:
   - O caminho do MD de execução (`docs/diario/execucoes/<ID>-<SLUG>--MD_EXECUCAO.md`).
   - A instrução explícita: *"Leia o MD de execução, verifique a seção RETOMADA e execute imediatamente o próximo ato. Não releia o repositório todo."*
3. Emitir o evento de rotação concluída:
   ```bash
   a2a evento --type account_switched \
     --summary "Conta alternada de claude-max-1 para claude-max-2" \
     --severity info \
     --data '{
       "tool": "claude_code",
       "from_account": "claude-max-1",
       "to_account": "claude-max-2",
       "resumed_from": "docs/diario/execucoes/<ID>-<SLUG>--MD_EXECUCAO.md"
     }'
   ```
4. Atualizar o estado da nova conta para `active`:
   ```bash
   a2a conta estado "claude-max-2" "active"
   ```

---

## 3. Critérios de Saída
- Eventos `account_limit_reached` e `account_switched` devidamente registrados no Supabase.
- Estados das contas sincronizados em `painel.ai_accounts`.
- Snapshot de continuidade salvo antes da alternância.
- Nova sessão em execução ativa (`state: "working"`), sem que o agente novo reinicie a tarefa do zero.

---

## 4. Tratamento Exaustivo de Cenários ("E se...")

### E se TODAS as contas do provedor estiverem com limite atingido?
1. Identificar dentre todas as contas esgotadas qual possui o `limit_resets_at` mais próximo.
2. Emitir evento de bloqueio geral:
   ```bash
   a2a evento --type blocked \
     --summary "Todas as contas de claude_code esgotadas. Próximo reset às [HORA]." \
     --severity error \
     --data '{
       "tool": "claude_code",
       "motivo": "todas_contas_em_limite",
       "proximo_reset": "2026-10-28T09:00:00Z"
     }'
   ```
3. Pausar a execução no terminal sem fechar a sessão.
4. Programar despertar automático do monitoramento para o horário do reset.

### E se a conta reserva der erro imediato de autenticação ou login expirado?
1. Marcar a conta reserva como `disabled`:
   ```bash
   a2a conta estado "claude-max-2" "disabled"
   ```
2. Emitir alerta solicitando login manual ao Gabriel:
   ```bash
   a2a evento --type blocked \
     --summary "Conta claude-max-2 requer login manual do Gabriel" \
     --severity critical \
     --data '{ "account": "claude-max-2", "acao_necessaria": "login_manual" }'
   ```
3. Tentar a próxima conta da fila `failover_order`.

### E se o terminal não informar o horário de reset (`resets_at` ausente)?
Assumir a janela padrão de 5 horas a partir do momento do esgotamento (`now() + 5 hours`), registrar esse timestamp em `limit_resets_at` e agendar reavaliação.

### E se o Gabriel liberar uma nova conta no painel enquanto a tarefa aguarda?
Ao receber o comando `switch_account` com `payload.to_account`, o Grok Bot cancela a espera, aplica a nova conta imediatamente e retoma a execução a partir do passo 5.
