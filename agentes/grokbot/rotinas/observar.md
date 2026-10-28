# Rotina: Observar Execução

> **Periodicidade:** A cada 5 minutos por execução ativa observada.
> **Objetivo:** Capturar o batimento cardíaco da execução, estimar o progresso percentual, identificar arquivos tocados, testes rodados e bloqueios, e emitir o evento `progress` ao Supabase.

---

## 1. Entrada
- Identificador da execução (`run_id` gerado no início da sessão).
- Janela/aba ou terminal ativo onde a ferramenta (`claude_code`, `antigravity`, etc.) está operando.
- Task Packet associado ou MD de execução em andamento (`<ID>-<SLUG>--MD_EXECUCAO.md`).

---

## 2. Passo a Passo

### Passo 1 — Leitura do Terminal e do MD de Execução
1. Ler as últimas 50–100 linhas da saída do terminal.
2. Ler a seção `## RETOMADA` e a lista de tópicos no arquivo `docs/diario/execucoes/<ID>-<SLUG>--MD_EXECUCAO.md`.
3. Extrair os seguintes dados:
   - **Estado da ferramenta (`state`):** `working` (executando comando ou raciocinando), `waiting` (esperando entrada humana), `blocked` (bloqueado por erro ou falta de recurso), `limit_reached` (aviso de cota ou janela esgotada), `idle` (tarefa concluída), ou `error` (falha fatal).
   - **Etapa atual (`current_step`):** Descrição curta de até 400 caracteres da ação que está ocorrendo no momento.
   - **Percentual estimado (`percent`):** Baseado na proporção de tópicos concluídos no MD de execução (0 a 100).
   - **Itens feitos (`done`):** Tópicos marcados como concluídos recentemente.
   - **Próximos itens (`next`):** Próximas etapas da fila.
   - **Arquivos tocados (`files_touched`):** Arquivos criados ou editados desde a última leitura (via `git status -s` na pasta da worktree).
   - **Bloqueios (`blockers`):** Lista de impedimentos se o estado for `blocked` ou `error`.

### Passo 2 — Execução da Auditoria Concomitante
1. Executar as verificações rápidas da rotina `auditar.md`.
2. Definir o veredito:
   - `ok`: respeitando as regras.
   - `attention`: desvio leve (ex.: MD de execução desatualizado há 2 batimentos).
   - `fail`: violação de regra (ex.: arquivo fora de `touch` editado, segredo no código, commit precoce).

### Passo 3 — Disparo do Evento via CLI
Montar e disparar o evento de progresso via CLI `a2a`:
```bash
a2a progresso \
  --run-id "<UUID_DA_RUN>" \
  --agent "<SLUG_DO_AGENTE_OBSERVADO>" \
  --tool "claude_code" \
  --state "working" \
  --current-step "Implementando testes de integração da rota RPC" \
  --percent 60 \
  --done "Criação do cliente RPC,Validação de schemas" \
  --next "Testes de ponta a ponta,Documentação" \
  --files "agentes/grokbot/cli/src/client.js,agentes/grokbot/cli/test/client-rpc.test.mjs" \
  --verdict "ok" \
  --account "claude-max-1" \
  --branch "feat/grokbot-kit"
```

---

## 3. Critérios de Saída
- Evento de progresso validado pelo schema `a2a.event.v1`.
- Resposta de sucesso (`status: "accepted"` ou idempotente `status: "duplicated"`) retornada pelo Supabase.
- Se o Supabase estiver indisponível, o evento deve ser armazenado na pasta local `~/.a2a/outbox` com status `queued`.
- Próximo batimento agendado para 5 minutos depois.

---

## 4. Tratamento de Exceções ("E se...")
- **E se o terminal parou de responder há mais de 10 minutos sem emitir saída?**
  Marcar `state: "blocked"`, adicionar blocker `"Terminal sem saída há mais de 10 min"` e emitir severidade `warning`.
- **E se o agente observou mensagem de limite atingido?**
  Parar a rotina de observação normal e acionar imediatamente a rotina `rodizio_contas.md`.
