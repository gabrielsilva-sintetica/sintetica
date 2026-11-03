---
name: grok-bots-grupo-secundario
description: 03/11/2026 - frente 3 da troca de contas Grok: bots -b na conta secundária, o que ficou pronto e os bloqueios
---
# Grok Bots do grupo secundário (03/11/2026)

- Observado: o navegador embutido está logado em gabrielsilva@sinteticasolutions.com.br (conta criada 31/10/2026), que o cofre registra como `grok-2` ("4x de uso"). Essa conta não tinha nenhum bot; os bots originais (29/10) são anteriores a ela, então o grupo principal deve estar em `grok-1`. Isto é inferência pela data; o cofre diz que "Grok Bot: mesma conta" que `grok-2` e isso conflita: o Gabriel confirma.
- Feito: `a2a bot registrar --grupo`, `a2a aviso creditos --conta X --renova ISO` (usa `set_account_state`), prompts `frota/secundaria/*-b.md` (gerados), rotina `frota/07` e pasta `continuidade/grok/`. Criado no Grok um bot em branco, nomeado "Grok Machine B" (sem prompt colado).
- Bloqueios: (1) o índice único `agents_papel_central_uidx` impede dois bots com o mesmo papel central (testado: 23505); pedido de migration enviado à sessão Supabase. (2) os bots precisam do `.env` (Supabase, GitHub) e o agente não digita chaves em campos; o Gabriel anexa o arquivo em cada bot.
- Ouvinte e rotinas "Ciclo A2A" do grupo -b: dependem dos bots terem o `.env`; o `a2a ouvinte` roda na VM do bot, não aqui.
