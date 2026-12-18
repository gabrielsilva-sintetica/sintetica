# Grok só acorda por webhook (03/11/2026)

Desenho e mensagem por bot: `agentes/grokbot/frota/08_ACORDAR_SO_POR_WEBHOOK.md`. Ordem do Gabriel depois de a `grok-2` gastar o limite semanal em um dia.

- **Observado no painel** (`painel.events`, horário de Brasília): cerca de 235 eventos `progress` de "Observação" com fila vazia nos bots `-b` entre 00h e 17h de 03/11 (vega-chat-b 114, task-giver-b 73, vega-retro-b 30, machine-b ~17), parando às 17:07. O gasto em créditos não aparece no painel (só em grok.com): a ligação com o limite é coincidência de horário, não prova.
- **Mudança feita (só texto no repositório):** os prompts `01` a `04` e `secundaria/*-b.md` e o `00_METODO_DA_FROTA.md` trocam "rotina a cada 5 minutos + webhook junto do cron" por "somente webhook, sem cron"; o fallback de 5 min some (o ouvinte repete o webhook e o Atlas notifica); `ATUALIZACAO_QUANDO_A_GROK1_VOLTAR.md` aponta para o novo MD.
- **Não feito (depende do Gabriel ou dos bots):** pausar/editar as automações em grok.com/automations (o navegador do app não está logado no Grok; login é do Gabriel); instalar o cron do sistema `a2a ouvinte ligar` na VM do Grok; testar um despertar real por webhook depois da mudança. Nada disso foi testado.
- **Sugestão em aberto:** o ouvinte disparar o webhook por tempo só enquanto o bot tiver `registro_tarefas` em andamento.
