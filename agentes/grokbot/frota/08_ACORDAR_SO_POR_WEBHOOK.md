# O Grok só acorda por webhook (ordem do Gabriel, 03/11/2026)

> **Por quê.** Em 03/11 a conta `grok-2` gastou o limite semanal em um dia. O painel mostra os bots `-b` fazendo cerca de 235 ciclos de "Observação" com a fila vazia entre 00h e 17h ("fila vazia, sem bots filhos", "sem comandos"), parando às 17:07. Gabriel: "não pode acontecer ciclos ligados em conta com fila vazia, porque vai matar os créditos". O webhook foi feito para isso. Este MD é o desenho e o passo a passo; o método geral é `00_METODO_DA_FROTA.md`.
> **Observado (não é prova de causa):** a contagem de eventos vem de `painel.events`; o gasto de créditos só aparece em grok.com.

## 1. Regra
O Grok **nunca acorda por tempo**. Toda rotina de bot no Grok tem **só o gatilho por webhook**. Ninguém acorda o Grok sem trabalho:
| Quem acorda | Como | Gasta IA? |
|---|---|---|
| **Comando novo na fila** para o bot | o `a2a ouvinte` (código, espia a fila a cada 3 s) dispara o webhook da rotina do bot (cofre `webhook-ciclo-<slug>`) | só o turno do bot, e só com trabalho |
| **Atlas** (troca de conta, retorno de grupo, criação de chats) | webhook do bot | idem |
| **Memórias diárias** | 1 rotina por bot, 1 vez por dia (já é assim) | 1 turno por dia por bot |
| Observação por tempo, "Ciclo A2A", qualquer cron de 5 min | **nada disso existe mais** | zero |

O que a "Observação" fazia por tempo (olhar execuções, soltar dados no programa local) passa a ser **código**: o `a2a ouvinte` já coleta máquina, bots vivos, commits e registro de tarefas sem modelo (`coleta.js`) e envia ao Supabase. Se for preciso o bot olhar uma execução em andamento, é o turno dele que olha, aberto por comando ou webhook.

## 2. Quem mantém o ouvinte vivo sem rotina de IA
A rotina de 5 min chamava `a2a ouvinte ligar` para garantir o programa. Sem ela, **um cron do sistema** (código, zero IA), na máquina onde o ouvinte roda:
```cron
* * * * * a2a ouvinte ligar >> ~/.a2a/ouvinte-guarda.log 2>&1
```
(`ligar` só inicia se não estiver rodando.) Conferir: `a2a ouvinte estado` e o agente "Ouvinte da fila" na frota. **Não testei** esse cron: o ouvinte roda na VM do Grok, não aqui.

## 3. Se o webhook falhar
Não há rotina de reserva. O ouvinte repete o webhook (até 3 vezes) e, se continuar falhando, o comando fica `pending` e o Atlas abre uma notificação ao Gabriel (painel `/notificacoes`). Webhook novo = URL e chave novas no cofre (`webhook-ciclo-<slug>`).

## 4. Fazer agora, por conta (o Gabriel ou o bot; **eu não entro no Grok**)
Hoje o navegador do app não está logado no Grok, e login é com o Gabriel. Duas saídas:
- **Emergência (1 minuto, manual):** em grok.com/automations, conta `grok-2`, **pausar** (chave desligada) todas as automações dos bots `-b`, menos as "Memórias diárias". Nada acorda por tempo; o webhook continua valendo quando religar só o gatilho.
- **Definitivo:** mandar a mensagem abaixo a **cada** bot (`grok-machine-b`, `grok-task-giver-b`, `grok-vega-chat-b`, `grok-vega-retro-b`, `grok-bot-1-b`) e, quando a `grok-1` voltar (05/11), aos principais (`ATUALIZACAO_QUANDO_A_GROK1_VOLTAR.md` já aponta para cá).

### Mensagem (uma por bot; trocar `<slug>`)
> Mensagem do Gabriel (03/11/2026). Ordem nova, vale sobre qualquer trecho antigo do seu prompt: o Grok nunca acorda por tempo, porque cada ciclo com a fila vazia gasta crédito (a grok-2 gastou o limite semanal em um dia). 1) Abra grok.com/automations. 2) Na sua rotina "Observação <slug>" (ou "Ciclo A2A <slug>", se ainda existir), **remova o gatilho de agenda/cron e mantenha somente o gatilho por webhook**, atualizando a MESMA rotina (não recrie: recriar invalida a URL e a chave no cofre; se for inevitável recriar, avise o Gabriel na hora). 3) Se o app não deixar salvar a rotina sem agendamento, **pause a rotina e me avise**; nunca deixe o intervalo de 5 minutos. 4) Confira a lista: deve sobrar só "Observação <slug>" (só webhook) e "Memórias diárias <slug>"; nada duplicado. 5) Teste real: peça ao Atlas ou à fila um comando de teste e confirme que você acordou pelo webhook, respondeu (`a2a responder`) e deu `a2a ack`; diga "funcionou: <o que viu>" ou "não testei". 6) Grave no cofre só o que mudar, e registre no resumo do dia o que ficou configurado. Não crie nenhuma rotina nova por tempo.

## 5. Conferir depois (sem IA)
- `painel.events` por bot e hora (consulta usada em 03/11): depois da mudança, **zero** `progress` de observação com fila vazia.
- `a2a ouvinte estado`: fila_ok, entregas e tempo mediano.
- grok.com/automations de cada conta: só webhook e memória diária.

## 6. Próximo passo de código (sugestão, não feito)
Se quiserem que a observação de uma **execução longa** continue por tempo, o `a2a ouvinte` pode disparar o webhook do bot a cada N minutos **somente enquanto houver `registro_tarefas` em andamento daquele bot**, e nunca com fila e execuções vazias. Depende da decisão do Gabriel.
