---
name: feedback-nenhum-agente-abre-o-vega
description: "CRÍTICO — nenhum agente, rotina, Spider, Edwin ou bot abre conversa do Vega (API paga); só pessoa na tela; melhorias o próprio agente faz"
metadata:
  node_type: memory
  type: feedback
  originSessionId: a7313128-fb6c-4720-8c85-b6511f8df27a
  modified: 2026-10-31T20:57:01.584Z
---

Gabriel (31/10/2026, ~18h): "NUNCA JAMAIS, algum modelo vai abrir o VEGA... Nenhum agente usa o agente de novo, isso é referência circular e num caso sério, pode matar todos os créditos de API de uma vez". E antes: "FAZ AS MELHORIAS VOCÊ MESMO, não pede a porra do VEGA".

**Why:** o Spider abria uma conversa do Vega por caso (≈US$5,70 em 20 h, 75 chamadas de Sonnet); rotinas e blocos do Edwin também. Cada agente já tem caminho próprio (Claude Code, Antigravity, Cursor Cloud, VMs, fila da VPS, Workers).

**How to apply:** nunca rotear trabalho de agente para o chat do Vega. Na API (main 0b395ea): `rotinas::disparar_conversa*` vai para a fila da VPS (agente spider, tipo plano); `/v1/interno/spider/conversa` só enfileira; `rotinas::abrir_conversa_pela_tela` exige usuário da sessão (403 sem ele). Orientação gravada no painel: slug `nenhum-agente-usa-o-vega`. Melhorias, testes e dados o próprio controle faz (SSH, SQL, Git). Ver [[feedback-terceirizar-com-a-frota]], [[feedback-compilar-fora-do-pc]].
