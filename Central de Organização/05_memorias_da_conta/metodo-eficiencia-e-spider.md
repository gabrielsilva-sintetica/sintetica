---
name: metodo-eficiencia-e-spider
description: "Método de eficiência (código antes de IA), MD fundacional processo/05, pré-checagem de rotinas, varredura de saúde e o Spider (candidato a Especialista); o que falta aplicar em produção"
metadata:
  node_type: memory
  type: project
  originSessionId: 2cee800e-5c17-40d6-add0-b5c2307b29f2
  modified: 2026-10-30T21:57:15.141Z
---

Feito em 30/10 na branch `claude/metodo-eficiencia-spider-363e29` (MD de execução `MET-metodo-eficiencia--MD_EXECUCAO.md`, memória no repo `docs/memorias/2026-10-30--claude-code--metodo-de-eficiencia-e-spider.md`).

- Fundacional: `processo/05_METODO_DE_EFICIENCIA.md` (escada de decisão consulta→script→Worker→Haiku→Sonnet→Opus→Diretor; cresce a cada rodada) + guia curto na BASE do Vega.
- Código: migrations `300000` e `300500` (drive_arquivos, rotina_precheck, eficiencia_relatorio, saude_varredura/registrar/consertar, spider_teia), sensor do Drive em `painel-api/src/sensor.rs`, `scripts/eficiencia/`.
- Spider: Especialista (recomendação), código + Vega vestido (persona na mensagem, não no system); identidade prata-aço `#aeb9ca`; protótipo em `agentes/spider/identidade/`; nenhuma tela publicada.
- Medido: US$ 46 em 3 dias, 66% em chamadas frias, Opus 89%; `tool_names` vazio até o deploy novo.

**Why:** Gabriel quer menos uso desnecessário de IA e mais código de verdade, com o método registrado de forma fundacional.
**Estado (31/10 01h UTC):** migrations 300000, 300500 e 330000 aplicadas, Fly v60 no ar (INFRA-MET-001 e 002); Spider roda sozinho na painel-api (ciclo de 15 min, conversa de IA para caso que repete), rituais por worktree, Despachante com multiplicidade; regras do Gabriel na íntegra em `processo/06_REGRAS_DO_GABRIEL_NA_INTEGRA.md`. Chats filhos: `central-de-comando` (no ar) e `spider-arte` (identidade e teia na galáxia).
**How to apply:** migration antes do deploy do Fly; fetch+merge da origin/main e `git log HEAD..origin/main` imediatamente antes do deploy; procurar rota duplicada em `rotas/*.rs` (o v59 caiu por `/spider/teia` repetida). Nunca inventar regra: só as dele. Ver [[cache-e-memoria-dos-agentes]] e [[vega-modelos-e-cache]].

**Orientações do Gabriel (31/10):** `painel.orientacoes` só grava com a frase dele e a origem; 4 ativas; lembrete em todo comando (trigger); `painel.orientacoes_ciclo` roda no agendador do Spider da painel-api (a cada 15 min; `PAINEL_SPIDER` foi removido a pedido dele em 31/10 04:14 UTC); doc vivo `processo/07_ORIENTACOES_DO_GABRIEL.md` (`a2a orientacao md`). Migrations 350000, 360000 (fila da VPS) e 370000 aplicadas com `db push --include-all` (OK dele). Primeiro ciclo: 4 perguntas ao Grok Machine e 3 suspeitas de `entregar-ou-avisar` (provavelmente avisos legítimos: a regex pega 'pendente' em resultados concluídos; refinar).
