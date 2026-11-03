# atlas-mcp: o Atlas (camada 1) como servidor MCP

Servidor MCP (Streamable HTTP, sem estado) que os agentes gerenciados da Claude Platform (VEGA e Edwin, camada 2) chamam para tudo que é infraestrutura. Pedido do Gabriel em 02/11/2026.

## Arquivos
| Arquivo | O que faz |
|---|---|
| `servidor.mjs` | Express + `@modelcontextprotocol/sdk`: `POST /mcp` com bearer (`ATLAS_MCP_TOKEN`), `GET /healthz`. Ferramentas `pedir_ao_atlas` (contrato da camada 1) e `ver_pedido_na_vps` (só código). |
| `atlas.mjs` | O laço do Atlas: Claude Haiku 5.5, esforço alto, conta do Fernando (`ANTHROPIC_API_KEY_VEGA`), cache no sistema e nas ferramentas, até 10 voltas. Ferramentas internas abaixo. |
| `Dockerfile`, `fly.toml`, `.dockerignore` | App `sintetica-atlas` no Fly (org `personal`, `gru`, 1 máquina `shared-cpu-1x` 512 MB que dorme sem uso). |
| `package.json`, `package-lock.json` | Dependências (`@anthropic-ai/sdk`, `@modelcontextprotocol/sdk`, `express`, `pg`, `zod`). |

## Ferramentas internas do Atlas e a porta que cada uma usa
| Ferramenta | Porta do painel |
|---|---|
| `ler_repositorio` | `POST /v1/interno/vps/pedir` (agente `edwin`, `ref.tipo = cursor-leitura`, `ref.origem = atlas`) e espera em `GET vps/pedidos/{id}` até 120 s: o mesmo caminho do `repo_pelo_cursor` de produção (CLI do Cursor na VPS). |
| `consultar_painel` | SQL só leitura (`begin read only`) com consultas nomeadas: comandos pendentes por bot, agentes por camada, fila da VPS, usuários, projetos, clientes, tarefas recentes, negócios abertos do CRM, atividades do cliente, pedidos do Edwin. |
| `criar_tarefa`, `atualizar_tarefa` | `POST organize` (`create_task`, `update_task`). |
| `anotar_no_crm` | `POST clients/activities` (`upsert_client_activity`; apagar = `deleted: true`). |
| `enfileirar_na_vps`, `ver_pedido_na_vps` | `POST vps/pedir` (edwin, distilla, spider, com tipo) e `GET vps/pedidos/{id}`. |
| `pedir_a_frota` | `POST agents/talk` (task_giver, vega_retro, machine, vega_chat). |
| `edwin_ver_pedido`, `edwin_gravar_blocos`, `edwin_etapa` | `GET edwin/{id}`, `POST edwin/blocos`, `POST edwin/etapa`. |
| `escolher_agente`, `responder` | só registro e resposta final. |

Toda chamada à porta interna vai com `Authorization: Bearer PAINEL_INTERNAL_KEY`, `X-Painel-Session: atlas-mcp` e `Idempotency-Key` própria. O aviso do método que a painel-api devolve (`aviso_do_metodo`) sai do resultado e entra no começo dos prompts mandados à fila e à frota.

## Conexões e variáveis (nomes; valores no cofre `painel.acessos`, rótulo `atlas-mcp`, e nos envs)
- Fly (segredos): `ATLAS_MCP_TOKEN`, `ANTHROPIC_API_KEY_VEGA`, `PAINEL_API_URL` (`https://srv2113244.hstgr.cloud`), `PAINEL_INTERNAL_KEY`, `PAINEL_DATABASE_URL` (pooler).
- VPS: `ATLAS_MCP_URL` e `ATLAS_MCP_TOKEN` em `~/.sintetica/painel-prod.env` (usados por `../setup-mcp.mjs`).
- PC do Gabriel: `~/.sintetica/atlas-mcp.env`.
- Claude Platform (conta do Fernando): cofre `atlas-mcp` com credencial `static_bearer` para `https://sintetica-atlas.fly.dev/mcp` (ids em `../estado.json`).
- Mapa: `docs/ambiente/MAPA_DAS_CONEXOES.md` § `atlas-mcp`.

## Publicar e conferir
`flyctl deploy -a sintetica-atlas --remote-only --ha=false` nesta pasta (build no Fly, não no PC). Conferir: `curl https://sintetica-atlas.fly.dev/healthz` e `flyctl logs -a sintetica-atlas` (uma linha `pedir_ao_atlas` por pedido, com origem, status, custo e passos).
