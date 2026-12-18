---
name: frota-do-grok
description: "Frota do Grok no painel (D1, 2026-10-29): 4 bots centrais, bots de tarefa, agentes hospedados, conversa focada, VEGA Retro; o que está no ar e o que falta"
metadata:
  node_type: memory
  type: project
  originSessionId: 0665d357-766f-43b5-9786-e927d41855cf
  modified: 2026-10-29T22:33:29.232Z
---

**Frota do Grok, no ar desde 2026-10-29** (`main` `46d8345`):
- Na seção "Painel de Controle VEGA" do Grok ficam 4 bots centrais, cada um com slug próprio:
  - `grok-machine`: máquina, logins e chaves;
  - `grok-task-giver`: cria um bot por tarefa;
  - `grok-vega-chat`: olhos do Vega na máquina;
  - `grok-vega-retro`: muda o Vega e o painel e avisa antes e depois do deploy.
- O `grok-bot-1` virou `legacy` e faz o papel de quem ainda não se registrou.
- Tudo o que um bot opera (chat do Claude, Cursor Cloud, VM, Gemini/ChatGPT/Grok no navegador) é linha em `painel.agents`, com `parent_agent_id`.
- Clicar num agente na tela Agentes abre o Vega focado nele. O comando vai ao bot pai com pré-prompt, e a resposta volta por `a2a responder` em `agent_messages`, ao vivo.
- Ida e volta conferida com o `grok-bot-1` (CLI 1.3.0).

**Onde está:**
- MD de retomada: `docs/diario/execucoes/D1-frota-grok--MD_EXECUCAO.md`.
- Memória do projeto: `docs/memorias/2026-10-29--claude-code--frota-do-grok.md`.
- Prompts dos bots: `agentes/grokbot/frota/01..06`.
- Um `.env.<slug>` por bot central em `C:\dev\Sintetica\agentes\grokbot\` e `~/.sintetica/grok-bots/` (fora do Git).
- Branch do Antigravity para componentes de alto nível: `feat/frota-front-antigravity` (roteiro D1b).

**Desde 2026-10-29 à noite (D1c):**
- A tela Agentes tem a **Galáxia** no lugar da constelação: sol = Vega, estações de batalha = bots centrais, estações do Vega com naves, planetas = projetos, estações e luas = bots e agentes.
- As peças vieram do GPT ([[imagens-do-gpt-sem-download]]).
- Nomes concisos garantidos no banco (gatilho) e na tela.
- Voz no Vega pela sessão D2.
- Roteiro do Antigravity para vídeos e zoom: branch `feat/frota-front-antigravity`.

**Pendente:**
- O Gabriel criar os 4 bots e trocar o Cursor de "Privacy Mode (Legacy)" para "Privacy Mode" (os Cloud Agents falham com 400 até lá).
- T11 feito: `docs/ambiente/CHAVES_DE_API_POR_SERVICO.md`, na BASE do Vega. A Gemini gratuita está configurada; a chave da OpenAI está gravada em todo lugar (sem crédito; só modelos listam). Nada foi comprado ([[feedback-nenhuma-compra-de-api]]).

**Why:** o Gabriel quer o Grok como controle central de máquinas virtuais, com dado separado por bot, e não pedir mais prompts à mão: tudo passa pelos 4 centrais.

**How to apply:**
- Pedido novo ao Grok vai pelo Vega (`pedir_ao_bot_central` / `falar_com_agente`) ou pela CLI `a2a falar`.
- Chave ou login novo vai ao Grok Machine.
- Mudança no próprio painel ou no Vega vai ao VEGA Retro.
- Ligações: [[chaves-de-api-pelo-navegador]], [[nomes-de-agentes-com-logo]], [[painel-usuarios-e-auditoria]].

**Ouvinte da fila e webhook (30/10/2026):**
- O `a2a ouvinte` (CLI 1.10.0) roda sempre ligado na máquina do Grok e espia a fila a cada 3 s pela função `peek_commands`.
- Para acordar o bot na hora, chama o webhook da rotina "Ciclo A2A <slug>", guardado no cofre com o rótulo `webhook-ciclo-<slug>`.
- O Gabriel autorizou ("Pode ligar"). Cada bot propõe o gatilho na própria rotina, o Gabriel aceita no app e a URL e a chave vão ao cofre.
- Sem webhook, o bot espera a rotina de 5 min (mediana medida: 97 s).

**Padrão homologado do despertar (Gabriel, 30/10/2026):**
- Webhook próprio só nos 4 diretores e no Cobaia (cofre: `webhook-ciclo-<slug>`).
- Todo o resto usa o ouvinte da fila (CLI 1.11.0): ele acorda o diretor com `repassar_para`, e o diretor avisa o bot na conversa dele.
- Bot novo nasce coberto: o Task Giver avisa na criação.
- A URL e a chave do webhook aparecem no próprio app Grok Bot, na tela da rotina (cursor.com/automations NÃO mostra; foi indicação errada). Não há API pública para criá-las, e o Gabriel não quer copiar chave bot a bot.
- Não refazer esse desenho: é processo padrão.

