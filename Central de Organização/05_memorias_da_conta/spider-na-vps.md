---
name: spider-na-vps
description: "Spider no ar na VPS (/opt/spider, versão única auditor + capacidade, 31/10); ciclo de 15 min na painel-api da VPS, o do Fly desligado (PAINEL_SPIDER=off)"
metadata:
  node_type: memory
  type: project
  originSessionId: abd61918-c1f7-4ea3-8d75-f0f4dedba749
  modified: 2026-10-31T04:52:12.892Z
---

Gabriel (30/10/2026) homologou o Spider e pediu que ele rode **o tempo inteiro** na VPS da Hostinger (logs dos Diretores, eficiência, fluxo, R13, debugging), e em 31/10 que delegue o pesado (build de app, testes longos, mídia) para onde há folga: VPS ou VM do Colab, nunca o computador dele.

**Estado em 31/10/2026 (~04:50 UTC):**
- `/opt/spider` (serviço `spider`, usuário `sintetica`) roda a versão da main `ade9399`: auditor, conserto, caça, execuções **e** `capacidade.mjs`. Reinstalar: na VPS, `cd ~/build/sintetica && git pull && cd services/spider && sudo SPIDER_USER=sintetica bash deploy/instalar-vps.sh` (sudo sem senha funciona).
- `spider construir-app`: VPS com folga constrói; sem folga e com VM do Colab livre manda `talk_to_agent` (`machine_job`, foco na VM) ao Grok que opera o Colab; sem nada, adia.
- Ciclo de 15 min (`spider_ciclo`) roda na `painel-api` da VPS; no Fly está desligado por `PAINEL_SPIDER=off` (release v71). Também gravam varredura: daemon `spider-vps` (5 min) e timer `varredura-saude` (15 min).
- SSH: `ssh -i ~/.ssh/sintetica_vps sintetica@187.41.108.43`; banco por `psql` na VPS com `~/.sintetica/vps-db-direta.env`.

- Receitas das frentes (ordem do Gabriel, 31/10 1h45): o que funciona vai para `agentes/spider/TREINAMENTO.md` §7 ou `agentes/distilla/`, citando o nome da memória; a checagem `receitas-das-frentes` aponta a cada ronda as memórias recentes sem receita.

**How to apply:** o modo automático desta conta nega `supabase db push` em produção: pedir ao Gabriel com o comando pronto, nunca contornar. Ligação: [[metodo-eficiencia-e-spider]], [[central-de-comando]], [[spider-mapa-ao-vivo]].
