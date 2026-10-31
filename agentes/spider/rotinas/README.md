# Rotinas do Spider (o que roda sozinho, sem IA)

| Rotina | Intervalo | Comando | Onde |
|---|---|---|---|
| Varredura de saúde, com consertos por código e histórico | 15 min | `node scripts/eficiencia/varredura-de-saude.mjs --consertar --gravar --quieto` | cron na máquina do Grok (ou Agendador de Tarefas no Windows) |
| Relatório de custo e cache | diário, 07:00 de Brasília | `node scripts/eficiencia/relatorio-de-custo.mjs --dias 7 --saida ~/.a2a/custo-ultimos-7-dias.md` | idem |
| Índice da memória vetorial | diário | `npm run memoria:indexar -w @sintetica/agente` | idem (Gemini grátis, cota de 900 por dia) |
| Índice do Drive dos clientes | a cada execução de `clientes-diario` | (sensor dentro da painel-api, `services/painel-api/src/sensor.rs`) | Fly |

Linhas de cron prontas e o passo a passo para o Windows: `scripts/eficiencia/README.md`. A varredura sai com código 0 (limpo), 1 (aviso) ou 2 (alerta); quando não for 0, quem trata o que o código não conserta é o Spider (conversa de IA, fase 2) ou o Grok Machine.

## Conexões
`docs/integracoes/spider.md` (especificação), `agentes/grokbot/rotinas/` (as rotinas em MD dos Grok Bots, que são instruções para IA: estas aqui são programas).


## Aplicação na VPS (desde 30/10/2026)
O que antes era `cron` na máquina do Grok passa a ser a aplicação `services/spider/`, em serviço do systemd na VPS (sondas a cada 60 s, ronda de logs a cada 5 min, revisão diária às 07:15 de Brasília). O ciclo de saúde (conserto por código, casos, conversa de IA quando repete) continua na painel-api, a cada 15 min (`PAINEL_SPIDER=off` desliga). Instalação e comandos: `services/spider/README.md`.
