---
name: grok-bots-grupo-secundario
description: 03/11/2026 - frente 3 da troca de contas Grok: bots -b na conta secundária, o que ficou pronto e os bloqueios
---
# Grok Bots do grupo secundário (03/11/2026)

- Observado: o navegador embutido está logado em gabrielsilva@sinteticasolutions.com.br (conta criada 31/10/2026), que o cofre registra como `grok-2` ("4x de uso"). Essa conta não tinha nenhum bot; os bots originais (29/10) são anteriores a ela, então o grupo principal deve estar em `grok-1`. Isto é inferência pela data; o cofre diz que "Grok Bot: mesma conta" que `grok-2` e isso conflita: CONFIRMADO pelo Gabriel (03/11): a conta sem créditos é a grok-1 (renova 05/11); grok-2 é a secundária.
- Feito: `a2a bot registrar --grupo`, `a2a aviso creditos --conta X --renova ISO` (usa `set_account_state`), prompts `frota/secundaria/*-b.md` (gerados), rotina `frota/07` e pasta `continuidade/grok/`. Criado no Grok um bot em branco, nomeado "Grok Machine B" (sem prompt colado).
- Bloqueios: (1) o índice único `agents_papel_central_uidx` impede dois bots com o mesmo papel central (testado: 23505); pedido de migration enviado à sessão Supabase. (2) os bots precisam do `.env` (Supabase, GitHub) e o agente não digita chaves em campos; o Gabriel anexa o arquivo em cada bot.
- Ouvinte e rotinas "Ciclo A2A" do grupo -b: dependem dos bots terem o `.env`; o `a2a ouvinte` roda na VM do bot, não aqui.

- Atualização: a migration do índice entrou. `ai_accounts.grok-1` = limit_reached, renova 2026-11-05. Registrados em `painel.agents` os 5 `-b` (account_label grok-2, grupo secundaria) e os 5 principais marcados grok-1/principal. Efeito colateral: `register_grok_bot` põe status online e last_seen_at=agora, então o painel mostra os 10 como online sem estarem; só o bot real mantém o ponto.
- 03/11 (tarde): os 5 bots existem no Grok da grok-2, com prompt `frota/secundaria/<slug>.md` colado (links em `painel.agents.external_ref`): Grok Machine B /bot/731305eb…, Task Giver B /bot/14c29832…, VEGA Chat B /bot/8fc09b1c…, VEGA Retro B /bot/611c8159…, A2A Cobaia (grok-bot-1-b) /bot/5c255dbe…. Grok Machine B, A2A Cobaia e Task Giver B responderam ao aviso do método e pediram o .env (campo protegido do Grok); o Gabriel anexa. Dica: `a2a bot registrar` sem `--papel` não atualiza nome/ref; passe sempre `--papel`.
