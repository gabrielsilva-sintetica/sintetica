# src/

| Arquivo | O que faz |
|---|---|
| `index.ts` | ponto de entrada do pacote: validadores, tipos (com nomes claros) e `EventType`/`CommandKind` |
| `validators.ts` | monta o Ajv 2020 + formats com os 4 schemas; exporta `validateEvent`, `validateCommand`, `validateCommandAck`, `validatePacket`, `validateContinuity` e `createValidators()` |
| `generated/` | tipos gerados dos schemas (não editar; ver `generated/README.md`) |

Lê `../schemas/*.json`. Quem consome o pacote importa só de `@painel/contracts` (nunca de `src/generated` direto).
