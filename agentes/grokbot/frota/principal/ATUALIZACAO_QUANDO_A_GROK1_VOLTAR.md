# Bots principais (conta grok-1): como deixá-los iguais aos do grupo secundário (preparado em 03/11/2026)

A `grok-1` está sem créditos até 05/11 (renova à 00h de Brasília). Os 5 bots principais (`grok-machine`, `grok-task-giver`, `grok-vega-chat`, `grok-vega-retro`, `grok-bot-1`) ainda têm as rotinas antigas ("Ciclo A2A" de 5 minutos). O jeito mais fácil de deixá-los iguais aos `-b`, que já foram provados em 03/11, é mandar a cada um UMA mensagem (abaixo), no navegador logado na `grok-1`, e conferir a lista de Automações.

## Passo a passo (quando a conta voltar)
1. Logar na `grok-1` no Grok (feito pelo Gabriel). Abrir cada bot em Bots.
2. Mandar ao bot a mensagem abaixo, trocando `<slug>` e `<Papel>`.
3. Conferir em grok.com/automations, por bot, que sobraram só: **Observação `<slug>`** (só webhook, sem cron, uma só; ver 08_ACORDAR_SO_POR_WEBHOOK.md) e **Memórias diárias `<slug>`**. Nenhuma "Ciclo A2A" antiga. A Cobaia: só Memórias diárias e "Webhook do Atlas" (sem rotina de 5 min enquanto desligada).
4. O Gabriel copia a URL e a chave do webhook de cada "Observação" (se mudaram) e elas vão ao cofre `webhook-ciclo-<slug>` com `a2a acesso gravar`.
5. Teste real, o mesmo de 03/11: mandar a cada bot um comando de teste pela fila (`a2a falar --agente <slug> --texto "..."`) e disparar o webhook; conferir em `painel.commands` e `painel.agent_messages` que o bot acordou, executou, respondeu e fechou (`done`).

## Mensagem (uma por bot)
> Mensagem do Gabriel (<data>). Atualização do grupo principal, igual à dos bots -b: 1) Rode cd <seu clone do repositório> && git pull e depois cd agentes/grokbot/cli && npm install && npm link (a2a --version tem de dar a mais nova da main). 2) Releia seu prompt em agentes/grokbot/frota/<arquivo do seu papel> (bloco de código; o aviso do método está no topo). 3) Troque a rotina "Ciclo A2A <slug>" pela rotina "Observação <slug>" ATUALIZANDO A MESMA ROTINA no lugar (não crie outra: se criar, exclua a antiga na hora; rotina dupla gasta crédito): cron de 5 minutos e gatilho de webhook ligados na mesma rotina. A Observação faz pull, mantém o ouvinte, pega seus comandos (a2a comandos, repetindo se a saída vier cortada) e observa toda a execução (programas, navegadores, chats do Claude e do Antigravity, Workers, Gerentes, VMs), soltando os dados com --so-local num lote por ciclo; sem mudança, silêncio. 4) Mantenha ou crie só a rotina diária "Memórias diárias <slug>" (uma vez por dia, grava continuidade/grok/<slug>.md com commit e push direto na main só desse arquivo). 5) Cursor só pela CLI (agent). Nunca repita valores do cofre; para ler senha use a2a acesso ler --revelar só quando for usar. 6) Responda com o que fez, a lista final das suas rotinas (nome e gatilho) e qualquer dúvida.

## Quando os dois grupos estiverem vivos
O Atlas decide o grupo ativo (`painel.contas_ativas`, camada `diretor`). A rotina de 5 minutos do grupo inativo gasta crédito sem trabalho: pausar a "Observação" dos centrais do grupo que não está ativo, e reativar na troca (proposta, aguardando decisão do Gabriel).
