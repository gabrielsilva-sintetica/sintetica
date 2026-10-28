# test/

Testes do pacote, em TypeScript, com o executor nativo do Node (`node --test`; roda com `npm -w packages/contracts test`).

| Arquivo | O que prova |
|---|---|
| `schemas-iguais.test.ts` | `schemas/` é idêntico, byte a byte, a `painel/contratos/*.schema.json` |
| `fixtures.test.ts` | há fixture válida para os 17 tipos de evento, os 10 `kind` de comando, ack, packet e continuidade; as válidas passam; as inválidas falham pelo motivo registrado |
| `tipos-gerados.test.ts` | `src/generated/` está em dia com os schemas |
