# scripts/camadas — manutenção dos agentes gerenciados (Claude Platform, conta do Fernando)

| Arquivo | O que faz |
|---|---|
| `atualizar-skills.mjs` | Reenvia como **versão nova** as skills da plataforma que carregam cópias de MDs do repositório (lista em `agentes/camadas-piloto/skills-manifesto.json`; ids em `agentes/camadas-piloto/estado.json`). Idempotente por hash (sha256 dos arquivos de cada skill); sem mudança não chama a API. Os agentes gerenciados apontam para a versão `latest` das skills (conferido em 03/11/2026 pela API e pela conexão `claude-platform`), então a versão nova vale na próxima sessão deles. Uso: `node scripts/camadas/atualizar-skills.mjs [--seco] [--forcar] [--so <skill>] [--json]`. |

## Conexões
- API da Claude Platform (`POST /v1/skills/<id>/versions`, multipart `files[]`) com `ANTHROPIC_API_KEY_VEGA` (`~/.sintetica/painel-prod.env`, conta do Fernando). Sem SDK (usa `fetch`).
- Hashes de quem já foi enviado: `~/.sintetica/estado/skills-camadas.json` (fora do Git de propósito: o checkout da VPS é atualizado pelo `atualizar-repos`).
- Timer na VPS: `skills-das-camadas.timer` (a cada 10 min, minutos 4, 14, 24...; units em `services/executor-vps/deploy/`, instalados por `instalar-vps.sh`); entra na frota do painel como `vps-timer-skills-das-camadas`.
- Skill nova: criar com os `setup*.mjs` de `agentes/camadas-piloto/` e listar no manifesto.
