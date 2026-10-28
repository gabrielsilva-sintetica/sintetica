# packages/

Pacotes TypeScript compartilhados do monorepo (npm workspace `packages/*`).

| Pasta | O que é | Branch |
|---|---|---|
| `contracts/` | schemas, tipos gerados, validadores e fixtures dos contratos (`@painel/contracts`) | A1 |
| `ui/` | sistema de design da Sintetica | A5 (criada por ela) |

Cada pacote tem o próprio `README.md`. Quem consome um pacote importa pelo nome (`@painel/contracts`), nunca por caminho relativo.
