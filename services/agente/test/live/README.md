# test/live — teste vivo curto (gasta centavos)

| Arquivo | Para quê |
|---|---|
| `rodar-teste-vivo.ts` | 3 perguntas na mesma conversa com a API real (Opus 5.5 e, por delegação, Haiku 5.5) e painel falso. Confere cache (≥ 90% na 2ª mensagem), custo total ≤ US$ 1,00 e ausência da chave nos eventos. Chave lida por caminho absoluto de `.env.local` da raiz (`AGENTE_LIVE_ENV_FILE` troca o caminho); nunca é impressa |
| `resultado-ultimo.json` | saída do último teste (tokens, cache, custo, resumo das respostas). Sem segredos |

Rodar: `npm run test:live`.
