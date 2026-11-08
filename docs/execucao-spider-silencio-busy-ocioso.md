# Execução: Spider `silencio` trata busy ocioso como ocioso

- Mudança: `services/spider/src/analise.mjs` (`silencio`): agente `busy` sem run (execucoes.total = 0 na janela), sem comando em andamento e fila vazia (abertos=0, aceitos=0) não gera `log_ausente`. Com fila aberta/aceita ou run sem log, o aviso continua.
- Limite: o dossiê `painel.spider_logs` não separa run "ativo"; usa-se `execucoes.total` da janela.
- Testes: `services/spider/test/spider.test.mjs` (3 novos + 1 ajustado: `worker-x` busy sem fila/run agora é ocioso). `npm test`: 73 passaram, 0 falharam.
- Efeito real (leitura de `painel.spider_logs`, nada gravado): ver retorno do pedido 1fa7773e.
