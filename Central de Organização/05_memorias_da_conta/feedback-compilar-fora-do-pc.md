---
name: feedback-compilar-fora-do-pc
description: "Build, compilação e trabalho pesado vão para a VPS e as VMs de GPU do Colab, nunca para o computador do Gabriel"
metadata:
  node_type: memory
  type: feedback
  originSessionId: a7313128-fb6c-4720-8c85-b6511f8df27a
  modified: 2026-10-31T04:33:20.779Z
---

Ordem do Gabriel (31/10/2026): "tudo que puder não usar meu computador pra compilar" — usar as VMs do Colab (GPU), a VPS e a eficiência ao máximo.

**Why:** a máquina dele é o posto de trabalho; build local (cargo, next build, Gradle, Electron, geração de mídia) pesa, enche disco (já foram 27 GB de `target`/`.next`) e trava os chats em paralelo.

**How to apply:** em todo chat e brief, compilação e teste pesado rodam na VPS (`ssh -i ~/.ssh/sintetica_vps sintetica@<IP da VPS>`, clone `~/build/sintetica`, `spider construir-app`, fila `painel.vps_pedidos`) ou no Colab (`agentes/colab/a2a-colab.sh`, CPU primeiro, GPU quando o script usa GPU, `parar` ao terminar). O Spider escolhe VPS ou Colab pela folga (`services/spider/src/capacidade.mjs`). Publicação da web continua por push na main (a Vercel compila). Local só para editar, ler, Git e conferir tela. Ver [[app-windows-desktop]], [[spider-na-vps]], [[feedback-sessoes-em-paralelo]].
