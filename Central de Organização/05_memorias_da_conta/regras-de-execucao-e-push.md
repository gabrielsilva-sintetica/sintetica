---
name: regras-de-execucao-e-push
description: "Regras de execução do Gabriel - subpastas, MD por pasta, env table viva, DNS intocável, push obrigatório de migration/env"
metadata:
  node_type: memory
  type: feedback
  originSessionId: 87b70075-95d1-4160-a5dd-9c8567ae2594
  modified: 2026-10-28T00:46:01.324Z
---

Regras ditadas em 2026-10-27 (texto completo em `C:\dev\Sintetica\processo\01_REGRAS_DE_EXECUCAO.md`, IDs R1–R9): repositório em subpastas; MD em toda pasta (arquivos + conexões); conexões de API documentadas; env table viva (nomes; valores no cofre do painel); registrar chaves/DNS e nunca editar DNS sem necessidade absoluta; se não consigo executar, avisar na hora com código, onde rodar e para quê.

**Push:** migration, env, banco, servidor e registros **sempre** vão para o push, salvo ordem explícita contrária. Se ele pediu push, não recuso por falta de teste no servidor/Docker/Fly: faço e informo o que não foi testado.

**Why:** push esquecido de algo crítico derruba sites e plataformas; o método já testa tudo localmente pós-merge.

**How to apply:** os valores de segredo ficam no cofre do painel e nos `.env`; o push leva os nomes ([[cofre-de-acessos]]). Escopo (2026-10-27): escrita e push só no repositório da arquitetura A2A (`gabrielsilva-sintetica/sintetica`); repositórios de cliente e de terceiros não são tocados agora. As regras de processo valem em todo lugar. Pendente: push direto na main ou na branch da tarefa. Ver [[efficiency-e-branches]], [[sintetica-contexto-mapa]].
