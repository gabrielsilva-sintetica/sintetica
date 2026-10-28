# `apps/painel/scripts/`

- `vercel-ignorar.sh` — "Ignored Build Step" da Vercel, chamado por `../vercel.json` (`ignoreCommand`): pula o deploy do push só se nada de `apps/`, `packages/` e `package*.json` mudou desde o último deploy bem-sucedido; na dúvida, constrói. Devolve sempre 0 (pula) ou 1 (constrói).
