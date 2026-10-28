# base — BASE cacheável gerada

`npm run base:build` grava aqui `BASE.txt` (os MDs de regras, contexto e contrato 07 em ordem fixa) e `BASE.meta.json` (hashes). Ambos são **gerados e não versionados** (ver `.gitignore`); a imagem Docker os cria no build. Conexão: `src/main.ts` lê `BASE.txt` (variável `AGENTE_BASE_FILE`).
