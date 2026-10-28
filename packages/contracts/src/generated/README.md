# src/generated/

`event.ts`, `command.ts`, `packet.ts` e `continuity.ts`: tipos TypeScript gerados por `scripts/gen-types.mjs` a partir de `schemas/`. **Não edite à mão.** O teste `test/tipos-gerados.test.ts` regenera em memória e compara com estes arquivos.

Limite do gerador: o `if/then` que amarra `data` (evento) e `payload` (comando) ao `type`/`kind` não vira tipo. Os formatos de cada `data`/`payload` saem como tipos próprios (`Progress`, `CommitMade`, `StartTask`...), reexportados por `src/index.ts` com sufixo `Data`/`Payload`; quem valida de verdade é o Ajv.
