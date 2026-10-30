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

## 4. Como continuar (estado em 30/10, noite)
- Cursor Cloud e Origin funcionam desde a rodada 8. Na rodada 9, as cinco camadas rodaram em paralelo em 1 min 50 s. O PR de teste foi fechado e as branches de teste apagadas.
- Cofre de acessos (`painel.acessos` + Vault; `a2a acesso`): no ar. O Grok Machine migrou 17 rótulos. As senhas que estão só no vault do próprio Grok não saem de lá (o vault só faz preenchimento seguro). Ordem do Gabriel: o Machine grava o que tiver, sem pedir confirmação.
- `a2a manual gravar` (CLI 1.9.0, `painel.manual_gravar`): o bot homologa e completa a ficha do Manual de Bordo sozinho.
- Regra das sessões em paralelo (ordem do Gabriel): toda conta de IA aceita muitos chats e sessões ao mesmo tempo (Claude Max, Antigravity, GPT, Cursor e todos os Workers). Agente novo = chat novo na mesma conta. Conta "em uso" nunca bloqueia, e só se troca de conta no limite de uso. Está no método 7e, no FROTA_DO_GROK 7e, no manual §3, no contrato 07, no rodízio, no Task Giver, no modelo do bot de tarefa, nas fichas do manual e no pré-prompt de todo comando (migration `20261030254000`).
- Workers gratuitos extras (Kimi, Qwen, GLM, Doubao, Lightning, Modal) são candidatos. Viram homologados quando o Grok Machine cria a conta pelo Google da Sintetica e o teste passa.

- Nomes das camadas: Indústrias = as VMs (slug `fabrica`); Especialistas (slug `agente`) ficam fora da hierarquia, cada um em estação própria ligada direto ao Vega (`list_manual_de_bordo` traz `fora_da_hierarquia` e `ligado_a`).

- Sempre o máximo de segmentação (método 7f, manual §3, processo/03): todo envio do Vega ao Diretor ensina a regra pelo pré-prompt, e `list_manual_de_bordo` traz `principios`.

- Teste do Vega com o Manual de Bordo (conversas `8087fd32-…` e `0ac1be80-…`): planeja certo (frentes, camadas, contas em paralelo, só homologados). Correções feitas: upscaling no Gemini Pro (contrato 11), sem portões de OK do Gabriel (R10 item 7) e métricas sem retratos (`runs.snapshots`). Para testar de novo: login em `POST /v1/painel/auth/login` (PAINEL_LOGIN_USER/SENHA), `POST /v1/painel/chat/threads` e `POST .../threads/<id>/messages` com `{"mode":"chat","text":...}`, dizendo que é teste e sem tarefa.

- **R13, a regra mais importante (palavras do Gabriel, 30/10): NUNCA CRIE REGRAS QUE ELE NÃO FALOU PARA CRIAR.** Só entra regra, proibição ou trava que ele falou ou combinou; achado técnico vira fato; pense no sentido (regra que atrapalha o trabalho é defeito). Está no `CLAUDE.md`, em `processo/01` e no pré-prompt de todo comando. A limpeza está nas Frentes 8 e 9 do T1.

## 5. Riscos
- O vault do Grok Bot não exporta senha. O que só existe lá precisa ser digitado de novo pelo Gabriel, uma vez, e vai para o cofre.
- Limite mensal de uso adicional do Cursor continua "Not set".

## 6. Ligações
`docs/diario/execucoes/T1-testes-frota-cursor-vms--MD_EXECUCAO.md`, `docs/integracoes/cursor.md` (1b, 1c), `agentes/grokbot/frota/`, `[[2026-10-29--claude-code--frota-do-grok]]`, INFRA-T1-001/002.
