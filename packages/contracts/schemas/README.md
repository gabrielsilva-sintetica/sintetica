# schemas/

Cópia dos schemas canônicos de `painel/contratos/` (`02_evento`, `03_comando`, `04_task_packet`, `05_continuidade`). **Nunca edite aqui**: mude a fonte e rode `npm run sync-schemas -w packages/contracts`. O teste `test/schemas-iguais.test.ts` compara byte a byte.

Conecta com: `scripts/sync-schemas.mjs` (grava), `src/validators.ts` (lê), `scripts/gen-types.mjs` (lê).
