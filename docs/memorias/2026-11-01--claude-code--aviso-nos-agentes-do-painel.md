# Aviso do método do leitor nos agentes do painel (01/11/2026)
**Feito (só dados, sem migration):** `node scripts/avisos/aplicar-aviso-nos-agentes.mjs --aplicar` (idempotente, rodado duas vezes sem duplicar).
- `painel.agents`: 26 de 26 ativos com `metadata.metodo_do_leitor` (não há coluna de prompt; o texto é canônico + uma linha do papel: Vega, Diretor, Gerente, Especialista, Indústria/VM, Worker).
- `painel.manual_de_bordo`: 34 de 34 fichas com o bloco `[[METODO-DO-LEITOR]]` na narrativa (o pedido dizia 33; há 34).
- `painel.memoria`: 32 entradas fixas (`fonte=metodo`, chave `metodo-do-gabriel:<projeto>:<vega|distilla>`), 16 projetos × 2, sem embedding (busca por palavras; a indexação noturna não as apaga).
- `agentes/painel/agentes.json` (cópia versionada) e `docs/integracoes/manual-de-bordo.md` §8.
**Prova (Vega, Haiku 5.5, US$ 0,01 a 0,07 por turno, na VPS):** com a memória liberada, "qual o método do leitor?" e "o que o leitor entrega / o que o agente repassa?" responderam certo e citaram o aviso (ferramenta `lembrar`). Em tarefa de leitura pesada o Vega mandou o repositório ao Cloud Cursor, o banco ao agente da VPS e repassou aos Diretores só o necessário.
**Não resolvido aqui:** sem dica de memória, a 1ª resposta do Vega confundiu "leitor" com leitor×estrategista×redator e ainda cita modelos antigos; isso é a BASE/cache do Vega (outra sessão). Testes do agente na VPS: 188 de 190; as 2 falhas são de `mapa-das-conexoes.test.ts` (lê só arquivos/migrations; migration do Cursor), alheias a esta mudança. Cópias de JSON na pasta 05 do Drive: não feitas.
