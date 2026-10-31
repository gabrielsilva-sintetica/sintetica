# 2026-10-31 — Claude Code — Spider unificado na VPS, delegação ao Colab e ruído dos rituais

Chat: "Método de eficiência: código antes de IA, e o Spider" (retomada na conta nova). Branch `claude/metodo-eficiencia-spider-363e29`, na main em `ade9399`. MD: `docs/diario/execucoes/MET-metodo-eficiencia--MD_EXECUCAO.md`.

## O que ficou no ar
- **Agendador do Spider:** o do Fly (o antigo) está desligado (`PAINEL_SPIDER=off`, release v71, 04:21 UTC). O `spider_ciclo` de 15 min roda na `painel-api` da VPS (a Vercel aponta para a VPS). Conferido no banco: depois de 04:21, só a VPS grava origem `spider`.
- **`/opt/spider` unificado:** antes rodava a branch `claude/spider-auditor-vps-9b9845` (fora da main); agora roda a main com auditor, conserto, caça, execuções e `capacidade.mjs`. A branch do auditor entrou na main por esta (com a migration `365000`, que já estava no banco). Primeira ronda 04:47 UTC, auditor rodando.
- **Delegação pela folga:** `spider capacidade` na VPS decide VPS para builds e testes e `colab:colab-vm` para mídia. `spider construir-app` com a VPS sem folga e Colab livre manda o pedido ao Grok (`talk_to_agent`, `machine_job`, foco na VM do Colab) com `construir-app.sh --colab`.
- `/healthz` 200 no Fly e na VPS; `/v1/painel/spider/teia` 200 na VPS.

## O que não foi aplicado
- Migration `20261031010000_painel_ritual_md_sem_ruido.sql` (o aviso `ritual_sem_md_de_execucao` só com commit fora da origin/main; as 6 ocorrências atuais eram branches já mescladas com arquivo solto). Testada no banco de produção em transação desfeita: 6 → 0. O `db push` foi negado pelo classificador da sessão. Para aplicar: `set -a; . ~/.sintetica/painel-prod.env; set +a; npx supabase db push --db-url "$PAINEL_DATABASE_URL"`.

## Medidas para quem continuar
- Três varreduras sobrepostas gravam em `saude_checks`: `spider` (15 min), `spider-vps` (5 min), `varredura` (timer da VPS, 15 min). A `varredura` repete o que o `spider_ciclo` já faz.
- Os testes do Spider (46) rodam com `node --test` em `services/spider`.
