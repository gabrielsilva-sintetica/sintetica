---
name: subagentes-sempre-perguntar
description: "Regra do Gabriel - nunca usar subagentes sem perguntar; sem ordem expressa, presumir que não"
metadata:
  node_type: memory
  type: feedback
  originSessionId: 87b70075-95d1-4160-a5dd-9c8567ae2594
  modified: 2026-10-28T00:40:58.328Z
---

Subagentes (ferramenta Agent) só com autorização expressa do Gabriel. Sempre perguntar antes; se ele não disser para usar, presumir que não.

**Why:** a regra da conta (multi_agent_continuity/01) proíbe subagentes por falta de controle e porque o aprendido fica preso na transcrição. Ele confirmou em 2026-10-27 que vale também no ambiente Sintetica, depois de eu ter usado subagentes só de leitura no mapeamento inicial sem perguntar.

**Exceção pontual (2026-10-27):** o Gabriel autorizou subagentes só para ler o histórico (Contexto GPT) e contextualizar site e repositórios em MDs. A autorização não se estende a outras tarefas.

**How to apply:** trabalhar sozinho e em sequência; se a tarefa for grande, propor o uso de subagentes e esperar o OK. Cloud Agents do Cursor e o Grok Bot do A2A são braços de execução separados por desenho, não subagentes do Claude. Ver [[sintetica-contexto-mapa]].
