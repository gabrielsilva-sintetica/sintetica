---
name: distilla-gerenciada
description: "Distilla gerenciada (Claude Platform, Sonnet 5.5 alto) no ar desde 03/11 com repositório montado na sessão, publicação pela fila da VPS e no time do VEGA v8"
metadata:
  node_type: memory
  type: project
  originSessionId: f0091919-bd90-492b-bef8-f6a9289db3a0
  modified: 2026-11-03T03:11:18.056Z
---

Desde 03/11/2026 existe a Distilla gerenciada (`agent_01V89zGggBXEEjXyki2dmMTb`, conta do Fernando), ao lado da Distilla de sempre. O repositório `gabrielsilva-sintetica/sintetica` é montado na sessão (`/workspace/sintetica`) com `DISTILLA_GITHUB_TOKEN` (cofre `distilla-github`). O push vai pelo proxy da plataforma. Build, testes e publicação rodam na VPS com `scripts/distilla/conferir-e-publicar.sh` e `conferir-tela.mjs`, pela fila (Atlas, tipo comando). O VEGA v8 tem Edwin e Distilla no time (o Spider saiu do time na v8 e roda sozinho, ordem do Gabriel). O seletor do chat tem "Distilla gerenciada". Desde 03/11 a skill `metodo-dos-workers` traz Mochi 1, HunyuanVideo 1.5 e LTX 2.5 (§4 e `VIDEOS_ABERTOS.md`). As skills ficam em `latest`, então a versão nova vale sem versão nova do agente. Memória completa: `docs/memorias/distilla-gerenciada.md`; testes no `agentes/camadas-piloto/README.md`.

**Why:** ordem do Gabriel de recriar a Distilla "nos mesmos moldes" do VEGA e do Edwin, com "TUDO CONECTADO".

**How to apply:** para criar uma versão nova, rodar `node setup-distilla.mjs --atualizar` em `~/camada2-piloto` na VPS. O script soma ao roster do VEGA sem apagar outros agentes. Depois, levar o `estado.json` à main, dar pull na VPS e reiniciar `painel-agente`. O Atlas no Fly publica pelo flyctl local da conta Sintetica, porque o token da VPS dá 401. Os fios do time não mandam spans ao fluxo principal: o custo de cada fio sai de `sessions.threads.list`. Ver [[vega-edwin-gerenciados-no-painel]], [[camadas-vega-atlas-piloto]], [[distilla-subagente-frontend]].
