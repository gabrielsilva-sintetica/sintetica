---
name: app-windows-desktop
description: "Programa de Windows do painel (Electron, apps/desktop), instalador por GitHub Releases, build pela VPS via Spider; MD de retomada e pendências"
metadata:
  node_type: memory
  type: project
  originSessionId: 60f5efd2-5f60-4539-93c8-0d28e177abcd
  modified: 2026-10-31T04:28:30.057Z
---

Programa de Windows do Painel A2A: Electron em `apps/desktop/`, carrega o painel de produção, atualização automática por releases do repositório público `gabrielsilva-sintetica/painel-a2a-desktop`. Botão "Baixar para Windows" no cartão do PWA. Publicado na main em 31/10/2026; versão publicada 0.1.5 (31/10, ~02:00). Contrato comum com o Android fechado em `docs/integracoes/app-desktop-e-mobile.md` (deep links, `__SINTETICA_APP__`, aviso "Nova versão do Painel A2A", `/app-config.json` com os dois).

**Why:** pedido do Gabriel ("isso vai virar um programa de windows instalável"); e depois: a VPS gasta o processamento para gerar apps e executáveis, nunca a máquina local, e o Spider vigia a carga e delega (VPS ou VM do Colab).

**How to apply:** para nova versão, subir `version` e rodar `spider construir-app` na VPS (`sintetica@187.41.108.43`, `~/build/sintetica`); o `GH_TOKEN` só fica lá durante o build e tem de ser `gh auth token --user gabrielsilva-sintetica` (a conta ativa do `gh` local é a da Áurea). Retomar por `docs/memorias/2026-10-31--claude-code--app-windows.md` (seções 3, 4 e 6; pendências restantes: rótulo da toast, log ausente quando aberto pelo instalador). Ver também [[remodelagem-painel-em-andamento]] e [[spider-na-vps]].
