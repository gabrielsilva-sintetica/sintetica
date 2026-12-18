---
name: drive-pastas-com-copias-locais
description: "Pasta de empresa no Drive leva atalhos E cópias dos arquivos locais úteis (JSON de agentes, MDs de execução) para o Vega saber o estado"
metadata:
  node_type: memory
  type: feedback
  originSessionId: 4fd35c61-cb23-4650-ac55-35c65f4f3cd9
  modified: 2026-10-28T22:37:24.187Z
---

Ao organizar a pasta de uma empresa no Drive (`SINTETICA SOLUTIONS › Clientes|CRM › <EMPRESA>`), além dos atalhos para o que já está no Drive, subir **cópias dos arquivos locais úteis**: export JSON do agente conversacional (última versão do Sim Studio, em `Downloads` ou no repositório), MDs de execução/retomada, prompts, schemas, README/CLAUDE.md do repositório do cliente. Vão na subpasta `05 Agentes e execução (cópias locais)` e entram no "01 Índice de arquivos" com o caminho local de origem.

**Why:** o Gabriel (28/10/2026) quer que nenhum contexto se perca e que o agente do painel (Vega) saiba em que ponto um agente em produção parou e o que falta, cruzando com as tarefas do painel; o Vega então recomenda a ação, o repositório e o prompt para o Grok Bot (Claude Code / Antigravity) executar.

**How to apply:** sempre que criar ou atualizar pasta de empresa, procurar exports e MDs locais (`C:\Users\Gabriel\Downloads\*.json`, `C:\dev\VELUNA*\agents\zombee\...`, repositórios em `C:\dev`), marcar no nome "[contém chave de API]" quando houver token, e registrar no Doc de contexto qual é a última versão. Ver [[painel-clientes-crm-c2]] e a memória do repo `docs/memorias/2026-10-28--claude-code--drive-clientes.md`.
