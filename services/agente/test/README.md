# test — testes do serviço do agente

| Arquivo | O que prova |
|---|---|
| `fundacao.test.ts` | camadas e custo, BASE determinística, configuração, redação de segredos, detecção de instrução embutida, catálogo, contrato do packet (sem divergir do `04`) |
| `loop.test.ts` | laço: eventos, ferramentas, **confirmação humana (só o `approve` gera comando)**, **texto com cara de instrução volta como texto normal e não bloqueia ação**, **teto de custo**, limite de voltas (configurável), falha de ferramenta, delegação, estabilidade do prompt (cache), erros do provedor |
| `server.test.ts` | HTTP/SSE: autenticação, validação, formato dos eventos, 409, fluxo de confirmação, chave ausente da saída |
| `support/` | cliente falso do Claude, painel falso (HTTP real) e montagem de cenário |
| `live/` | UM teste vivo curto com a API real (fora de `npm test`) |

`npm test` roda `*.test.ts` com o executor nativo do Node 24 (sem rede e sem custo).
