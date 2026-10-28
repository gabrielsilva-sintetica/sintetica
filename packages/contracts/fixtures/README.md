# fixtures/

Exemplos para provar os contratos. Servem ao teste do pacote e a quem implementa o mesmo formato em outra linguagem (a API em Rust e o CLI `a2a` podem ler estes arquivos nos próprios testes).

| Pasta/arquivo | O que tem |
|---|---|
| `valid/` | uma fixture válida por tipo de evento (17), por `kind` de comando (10), mais ack, packet (incluindo `packet.sem_acceptance_vazio.json`, `packet.sem_listas.json` e `packet.acceptance_livre.json`: acceptance, read, touch e do_not_touch são opcionais) e continuidade |
| `invalid/` | fixtures inválidas, cada uma quebrando uma regra só |
| `erros_esperados.json` | para cada arquivo de `invalid/`: o schema, a palavra-chave do Ajv, o caminho e o detalhe do erro esperado |

Nomes: `event.<tipo>.json`, `command.<kind>.json`, `command_ack.json`, `packet.json`, `continuity.json`. O teste deriva a lista de tipos e `kind` do schema canônico: se o contrato ganhar um tipo novo, o teste falha até existir a fixture. Só dados da Sintetica; nenhum segredo.
