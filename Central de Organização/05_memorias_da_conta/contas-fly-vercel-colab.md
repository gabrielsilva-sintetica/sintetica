---
name: contas-fly-vercel-colab
description: "Quais logins locais (Fly, Vercel, Colab) pertencem à Sintetica e quais são de outra empresa, conferidos em 2026-10-28"
metadata:
  node_type: memory
  type: reference
  originSessionId: 87b70075-95d1-4160-a5dd-9c8567ae2594
  modified: 2026-11-01T15:51:28.060Z
---

Estado dos logins neste computador em 2026-10-28 (conferido por mim, só leitura):
- **Fly:** `flyctl` logado como `gabrielsilva@sinteticasolutions.com.br`, única organização `personal`. Tem um app de cliente (`k2con-parceiros-api`, suspenso) na mesma organização: não misturar com o painel; perguntar se cria organização própria da Sintetica antes do C1.
- **Vercel:** a CLI (usuário `gabrielsilva-2607`) e o conector MCP estão só no time **Áurea Custodia** (projeto `aurea-custodia-mvp`). **Não há login da Sintetica.** Nunca usar essa conta para o painel; o C1 pede login Sintetica (a CLI aceita `--global-config <pasta>` para um perfil separado, sem deslogar a Áurea).
- **Colab (WSL):** CLI `colab` 0.7.4 já autenticada; job real de teste rodou e a sessão foi desligada.
- **GitHub:** conta ativa do `gh` NÃO é a da Sintetica; usar `GH_TOKEN="$(gh auth token -u gabrielsilva-sintetica)"` por comando.

**Atualização 01/11/2026:** o navegador do app (`mcp__Claude_Browser__*`) está logado no time **Sintetica Solutions** (`vercel.com/sintetica-solutions`, plano Pro) e o painel dele abre direto; o MCP da Vercel e a CLI continuam só no time Áurea Custodia. Detalhes de uso e custo em [[vercel-custo-de-builds]].

**Why:** o Gabriel mandou conferir que Vercel e Fly sejam da Sintetica; a Vercel não é.
**How to apply:** antes de qualquer deploy (C1), reconfirmar `flyctl auth whoami`, `vercel whoami` e o time; relacionado a [[painel-plano-de-construcao]] e [[nao-misturar-clientes-no-painel]].
