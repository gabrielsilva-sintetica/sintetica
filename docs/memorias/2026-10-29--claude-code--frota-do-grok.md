# Frota do Grok — memória do agente

- **Data:** 2026-10-29 · **Agente:** claude-code · **Projeto/branch:** painel-a2a. Branches `feat/frota-grok-banco` → `-vega` → `-kit` → `feat/cursor-cloud` → `feat/frota-grok-front` → `feat/frota-grok-polimento`, que chegou à `main` por fast-forward (`f8013e9`).

## 1. Estado em uma tela
- **Banco (no ar):** migration `20261029230000_painel_frota_grok`.
  - Grok Bots por papel (`agents.role`): machine, task_giver, vega_chat, vega_retro, task_bot, legacy.
  - Agentes hospedados (`parent_agent_id`, `surface`, `provider`, `project_id`, `external_ref`, `account_label`).
  - Tabelas `agent_messages` (ida e volta do painel com cada agente) e `system_notices` (avisos do VEGA Retro).
  - Foco na conversa (`chat_threads.focus_agent_id`) e no comando (`commands.focus_agent_id`, `reply_thread_id`).
  - Os 4 centrais já estão cadastrados (`grok-machine`, `grok-task-giver`, `grok-vega-chat`, `grok-vega-retro`), mas ainda **não se registraram** (`last_seen_at` nulo). O `grok-bot-1` é `legacy` e faz o papel de quem falta.
- **API:**
  - Rotas `/fleet`, `/agent-messages`, `/agents/{slug}/messages`, `/agents/{slug}/talk`, `/chat-threads/{id}/focus`, `/notices` (tela) e `/interno/fleet|agent-messages|agents/talk|notices` (Vega).
  - Eventos ao vivo `agent_message` e `notice`.
  - Comandos sem destino vão ao Task Giver (ou ao `grok-bot-1`); comandos para um agente vão ao bot que o hospeda.
  - A conexão `cursor` é checada com `GET /v1/me`.
- **Vega:**
  - Método `services/agente/instrucoes/FROTA_DO_GROK.md` na BASE: ordem do fluxo, modelos do que mandar a cada bot, nomes, protocolo do VEGA Retro e Cursor.
  - Ferramentas `ver_frota`, `ver_conversa_com_agente`, `falar_com_agente`, `pedir_ao_bot_central`, `avisar_painel`.
- **Grok:**
  - `agentes/grokbot/frota/`: método denso, prompts dos 4 centrais, modelo do bot de tarefa, lista de logins.
  - CLI 1.3.0 (`a2a bot`, `frota`, `responder`, `conversa`, `falar`, `aviso`, `avisos`).
  - Um `.env.<slug>` por central, fora do Git.
- **Interface:**
  - Tela Agentes com "Por projeto" (padrão), "Constelação" e "Cartões". O clique em qualquer agente abre o Vega flutuante numa conversa focada nele, e as respostas do agente entram ao vivo.
  - Faixa do VEGA Retro em todas as telas: em andamento, publicada (recarrega em 10 s), falhou.
- **Cursor Cloud:**
  - Chave `CURSOR_API_KEY` criada (tipo Cursor, sem expiração), no env privado, no Fly e nos `.env` da frota.
  - A API v1 responde: 47 modelos e 10 repositórios pela integração do GitHub.
  - **Disparar agente ainda falha:** a conta está em "Privacy Mode (Legacy)".

## 2. Decisões e o porquê
- **Um bot = uma linha em `agents` com slug próprio**: separa os dados por bot sem tabela nova; `pull_commands` já filtrava por slug.
- **O que o bot opera também é `agents`**, com o bot como pai: a mesma tela, a mesma API e o mesmo foco servem para qualquer agente (Claude, Cursor, VM, navegador).
- **Conversa com o agente em `agent_messages`, fora de `chat_messages`**: não quebra o histórico no formato da API do Claude.
- **Comando continua `send_message`** (contrato 03 v1 com campos opcionais `intent`, `focus`, `reply_to`, `context`): o Grok antigo continua entendendo.
- **Pré-prompt montado no banco (`painel._pre_prompt`)**, com o id real do comando: o Vega escreve só o pedido e o bot sabe a quem levar e como responder.
- **Mudança no próprio Vega e no painel vai pelo VEGA Retro** (pedido do Gabriel): o deploy troca a máquina do Vega.
- Teto mensal do Vega do Bruno = US$ 20 (pedido do Gabriel, 2026-10-29).

## 3. O que aprendi (armadilhas, comandos, caminhos)
- **Heredoc com Python no Git Bash desta máquina converte `\\n` em quebra de linha:** escrever o script com a ferramenta de arquivo e rodar `python <arquivo>`.
- **Vários arquivos em lote no supabase CLI pelo `npx.cmd` no Windows cortam argumento com quebra de linha:** mandar o valor em base64 e decodificar no SQL (`convert_from(decode(…,'base64'),'utf8')`). Foi assim que os códigos de recuperação do GitHub entraram no Vault.
- **`npx prettier` sem configuração troca aspas simples por duplas:** não rodar no `apps/painel`.
- O painel do Cursor agora é `grok.com/dashboard` (Cursor dentro da conta xAI).
  - A chave do tipo **Cursor** começa com `grok_`.
  - A API v0 recusa essa chave, e `/v1/secrets` também.
  - A tela de Settings fica em branco para contas em modo Legacy.
  - A privacidade está em menu da conta → Settings → Privacy.
- Pane do navegador em segundo plano: a captura de tela não mostra diálogo, mas `javascript_tool` lê a posição dos elementos. O Seletor do Cursor responde a teclado (End, Enter).
- Testes: `painel-api-postgres-test` (porta 5432, `painel_test`).
  - Aplicar a migration local: `docker exec -i painel-api-postgres-test psql -U postgres -d painel_test < arquivo.sql`.
  - O `docker cp` falha nesta máquina.
- Variáveis (só nomes): `CURSOR_API_KEY`, `CURSOR_API_URL`, `A2A_AGENT_SLUG` (por bot).

## 4. Como continuar (próximos passos exatos)
1. Gabriel: trocar o Cursor para "Privacy Mode" e criar os 4 bots na seção "Painel de Controle VEGA". Cada bot recebe o prompt de `agentes/grokbot/frota/0X_*.md` e o arquivo `agentes/grokbot/.env.<slug>`.
2. Conferir que cada central se registrou: `a2a frota` (ou tela Agentes) com `last_seen_at`.
3. Testar o fluxo: no Chat, pedir ao Vega uma tarefa nova. Ele vai ao Task Giver, o bot nasce e a conversa passa a falar com ele.
4. T11: estudo das chaves de API de cada serviço (Claude, Cursor/xAI, GPT, Gemini), com documento para o Gabriel e seção na BASE do Vega.

## 5. Pendências e riscos
- Cloud Agents do Cursor só depois da troca do Privacy Mode (Gabriel).
- Sem limite mensal de uso adicional no Cursor: Cloud Agents em volume podem cobrar além do plano.
- O `grok-bot-1` recebeu o aviso de atualização e precisa da CLI 1.3.0 para `a2a responder`.

## 6. Ligações
`docs/diario/execucoes/D1-frota-grok--MD_EXECUCAO.md`, `agentes/grokbot/frota/README.md`, `services/agente/instrucoes/FROTA_DO_GROK.md`, `docs/integracoes/cursor.md` (1b), INFRA-D1-001/002.
