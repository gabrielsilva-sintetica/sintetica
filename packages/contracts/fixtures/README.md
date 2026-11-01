# fixtures/

<!-- aviso-do-metodo -->
> MÉTODO DO GABRIEL (leia sempre; fonte: [processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md](../../../processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md); regras na íntegra: processo/06 e 07)
> 1. Leitura pesada (repositório, banco, Spider, índices, arquivos) NÃO fica na conversa do Vega: vai para o leitor (CLI do Cursor, workers de IA gratuitos pelo navegador como DeepSeek/GPT/Grok, API do Gemini para busca por sentido).
> 2. O leitor não resume: entrega o EXATO: arquivo, link e caminho exatos, o índice do que mais ler, quais toolkits, scripts, máquinas, VMs e workers usar e quais regras seguir.
> 3. O agente repassa aos Diretores e Gerentes só o que cada um precisa, com esse mapa; eles fazem o processamento pesado.
> 6a. NUNCA, NUNCA, JAMAIS, diga que algo funciona ou não funciona sem testar de fato (palavras do Gabriel, 01/11: "Para de pressupor"). Rode o teste real, cite o que observou; sem teste, diga "não testei".
> 7. Método completo (tudo que o Gabriel definiu e está montado): [processo/09_METODO_COMPLETO_DE_EFICIENCIA.md](../../../processo/09_METODO_COMPLETO_DE_EFICIENCIA.md)
<!-- /aviso-do-metodo -->

Exemplos para provar os contratos. Servem ao teste do pacote e a quem implementa o mesmo formato em outra linguagem (a API em Rust e o CLI `a2a` podem ler estes arquivos nos próprios testes).

| Pasta/arquivo | O que tem |
|---|---|
| `valid/` | uma fixture válida por tipo de evento (17), por `kind` de comando (10), mais ack, packet (incluindo `packet.sem_acceptance_vazio.json`, `packet.sem_listas.json` e `packet.acceptance_livre.json`: acceptance, read, touch e do_not_touch são opcionais) e continuidade |
| `invalid/` | fixtures inválidas, cada uma quebrando uma regra só |
| `erros_esperados.json` | para cada arquivo de `invalid/`: o schema, a palavra-chave do Ajv, o caminho e o detalhe do erro esperado |

Nomes: `event.<tipo>.json`, `command.<kind>.json`, `command_ack.json`, `packet.json`, `continuity.json`. O teste deriva a lista de tipos e `kind` do schema canônico: se o contrato ganhar um tipo novo, o teste falha até existir a fixture. Só dados da Sintetica; nenhum segredo.
