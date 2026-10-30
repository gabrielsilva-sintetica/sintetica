# Testes da frota: Cursor, Origin, VMs e nomes — memória do agente

- **Data:** 2026-10-30 · **Agente:** claude-code · **Projeto/branch:** painel-a2a, `claude/testes-frota-cursor-vms-509970`

## 1. Estado em uma tela
- **Os 4 centrais escutam de verdade.** Cada um tem a rotina do Grok "Ciclo A2A <slug>" a cada 5 min (Automações). Antes, nenhum tinha, e o comando ficava `pending` para sempre: Task Giver e VEGA Chat tinham perguntado "quer a rotina?" e ficaram esperando.
- **Fluxo provado de ponta a ponta:**
  - pedido na conversa do Vega → `pedir_ao_bot_central` → comandos para VEGA Chat, Grok Machine e Task Giver;
  - o Task Giver criou o bot de tarefa "Testes da frota" (`painel-a2a-testes-frota`), ligado à conversa;
  - o bot registrou os agentes que abriu e respondeu na conversa.
- **Cursor:** conta em "Privacy Mode (no training)".
  - API e navegador criam o agente, mas os Cloud Agents estão em incidente ("Cloud Agent Degradation", `status.x.ai`): `ERROR` em ~15 s.
  - **A CLI local `agent` funcionou** (branch `cursor/teste-frota-cli`).
  - Origin ativado (codebase `sintetica`, espelho), e vira a frente de navegador para tarefas pontuais de repositório (limpeza, pesquisa, reorganização, merge), pela barra "Ask Cursor" da página do repositório (conclusão revista com o Gabriel). O clone pelo Origin foi mais lento (16,1 s contra 7,8 s), e o GitHub segue fonte.
- **Máquina:** uma só para a frota toda, `grok-bot-vm-418548245` (contêiner Debian 13, 8 vCPU, 15 GiB, persistente). Todos os bots dividem disco e `~/.a2a`; cada um tem só o próprio desktop e navegador.
- **Cobaia:** `grok-bot-1` agora se chama Cobaia, o bot de testes e failsafe (slug e papel iguais). Os 6 agentes antigos passaram ao Task Giver.
  - A rotina de limites das contas é do Grok Machine; a do A2A Tester ficou suspensa.
- **Nomes:** hífen dentro do nome não corta mais ("grok-bot-vm-…" fica igual); nome sem prefixo fica exatamente como veio.

- **Métricas, VMs e Workers (branch `claude/metricas-velocidade`):**
  - `GET metrics/speed` e `GET compute` no ar, alimentados pelo Grok (`a2a tempo`, `a2a worker`, `--metadados`);
  - o Vega lê as duas pelas ferramentas novas;
  - contrato para o front em `docs/integracoes/painel-vms-e-workers.md`.

- **Worker testado de ponta a ponta:** chat do Grok na web aberto pelo bot, registrado com `a2a worker`, mensagem focada pelo painel com ida, resposta e volta.

- **Rádio da galáxia v2 no ar:** o VEGA Chat escreve, a cada ciclo, diálogos curtos em pt-BR e inglês em `painel.radio_falas`. O painel lê `radio/{slug}` e `radio/rota/{projeto}`. A voz em pt-BR sai do Gemini TTS gratuito, uma vez por diálogo.
- **GPT de desktop homologado:** Codex CLI 0.166 na máquina do Grok, logado com a conta pessoal do ChatGPT do Gabriel (`gpt-pessoal`), modelo `gpt-6.1-sol`. Converteu PNG em WebP em 13 s pela cota do plano. O comando certo é `codex exec --sandbox workspace-write --approve-for-me -C <pasta>`; o `--full-auto` não existe mais. Logins sempre na janela normal, nunca anônima (regra do Gabriel, na main em 390a6cf).
- **Peças da constelação:** passaram a ser trabalho do VEGA Retro; o Vega abre a tarefa a cada projeto novo.

- **DeepSeek nos Workers:** tipo `deepseek_web` e conta `deepseek-1` no banco; o Vega e os bots o usam primeiro para texto, por ser gratuito e sem limite; a identidade no front já está na main. O login do Grok Machine espera o Gabriel, porque o DeepSeek pediu verificação de idade na conta da Sintetica.

- **Cursor e Origin funcionam (rodada 8, 30/10 à tarde):**
  - A API (41 s) e o navegador (58 s) entregaram as branches conferidas; o navegador abre PR sozinho (PR #2).
  - O Origin funcionou pelo "New Chat" da lateral (35 s); o botão "Ask Cursor" saiu da página.
  - A API volta a ser o padrão.

## 2. Decisões e o porquê
- Todo bot cria a própria rotina de 5 min na primeira sessão, sem perguntar. O Grok Bot não escuta entre conversas, e 5 min é o menor intervalo.
- Cursor de comandos por bot (`~/.a2a/state.<slug>.json`, CLI 1.3.1): os bots dividem o mesmo `~/.a2a`, e com um cursor só um bot pulava os comandos dos outros.
- Cobaia fora do fluxo principal (Gabriel, 2026-10-30): "pode continuar sendo failsafe e cobaia de testes, mas não deve mais ser o principal".
- Privacy Mode trocado com OK do Gabriel no chat (INFRA-T1-002).
- Caminhos do Cursor:
  - API como padrão;
  - navegador como reserva (o Gabriel deu o login do Cursor ao Grok);
  - CLI local `agent` quando os Cloud Agents estiverem fora.

  O trabalho sempre volta pelo GitHub, numa branch `cursor/…` lida com `git fetch` e worktree.

## 3. O que aprendi (armadilhas, comandos, caminhos)
- Página de um bot no Grok: `grok.com/bot/<id>`; o id está no `external_ref` (`grokbot://app/v1/agent?id=…`). Rotinas: `grok.com/automations`, menu "Mais ações de automação" → Editar, Suspender ou excluir.
- O editor do chat do bot é um tiptap: focar `.tiptap.ProseMirror` por JS e digitar.
- `status.x.ai` mostra o estado do Cursor (Cloud Agents, CLI, Origin).
- `GET /v1/environments` do Cursor continua dizendo "Legacy" mesmo depois da troca: é defeito do endpoint, não da conta.
- Para aplicar migration sem a senha do Supabase: `npx supabase@2.121.0 db push --db-url "$PAINEL_DATABASE_URL" --yes` (o valor vem de `~/.sintetica/painel-prod.env`).
- Postgres de teste: `painel-api-postgres-test` usa usuário e senha das variáveis do contêiner (`docker inspect`), banco `painel_test`.
- O auto mode do Claude Code bloqueia mexer em rotinas e conta sem pedido expresso, até leitura logo depois de uma suspensão: confirme com o Gabriel antes.

- Métrica de entrega não conta tarefa importada já pronta (sem início e com menos de 1 min entre criação e conclusão), e "ativa" é o que teve sinal nas últimas 12 h. Assim o placar mostra trabalho de verdade.
- Para trocar uma regra de função longa já aplicada, uma migration nova usa `pg_get_functiondef` + `replace` + `execute`, com checagem de que o texto esperado existia (`20261030080000`, `090000`, `100000`).

- Texto do rádio pelo próprio Grok, não pela API: custo zero, sai no tom que o Gabriel pediu, e o painel só lê do banco. O `gemini-2.5-flash` não está disponível para conta nova; o `3.5-flash-lite` responde em 1 s.
- O Codex logado com o ChatGPT usa a cota do plano. Rode sempre com `env -u OPENAI_API_KEY`, porque essa chave está sem crédito.

## 4. Como continuar (próximos passos exatos)
1. Amanhã (pedido do Gabriel): quando `status.x.ai` não mostrar mais "Cloud Agent Degradation", repetir os caminhos A, B e Origin com o bot "Testes da frota". A CLI local (C) já funciona.
1. Quando o incidente do Cursor fechar em `status.x.ai`, pedir de novo ao bot "Testes da frota" (conversa `2e9fae59-…`) a rodada dos caminhos A e B. A rotina dele já existe.
2. Juntar a branch na `main` (sem conflito com o front em `7fb5d42`). Depois do merge, os bots já pegam a CLI 1.3.1 pelo `git pull` (o Grok Machine já instalou da branch).
3. A instrução da rotina "Ciclo A2A grok-bot-1" ainda diz que `delegate_cursor` falha por falta de chave: pedir ao A2A Tester que a atualize para o papel de Cobaia.

## 5. Pendências e riscos
- Seções "Painel A2A" e "Outros" não existem no Grok: o Task Giver criou o bot sem seção (o Gabriel cria).
- Senhas foram coladas nos chats do Grok Machine e do bot de tarefa (os bots avisaram para trocar).
- Limite mensal de uso adicional do Cursor continua "Not set".

## 6. Ligações
`docs/diario/execucoes/T1-testes-frota-cursor-vms--MD_EXECUCAO.md`, `docs/integracoes/cursor.md` (1b, 1c), `agentes/grokbot/frota/`, `[[2026-10-29--claude-code--frota-do-grok]]`, INFRA-T1-001/002.
