# src/atlas — o Atlas (camada 1) servido por MCP

Ordem do Gabriel (02/11/2026): "o Atlas tem que ficar como era nosso VEGA antes, no sentido de ser um agente interno nosso no Fly, com tudo conectado nativamente no nosso painel para ele ser capaz de acessar, modificar, preencher, fazer qualquer coisa no painel nativamente, sem dificuldades".

O Atlas é o agente do painel de sempre: o mesmo laço (`../loop.ts`, `executarTurno`), a mesma BASE e todas as ferramentas do Vega. Ele atende agentes gerenciados da Claude Platform (VEGA e Edwin, camada 2) em vez de uma pessoa na tela. Roda sempre em Claude Haiku 5.5 com esforço alto (`options.esforco = "high"`), na conta do Vega (`ANTHROPIC_API_KEY_VEGA`, do Fernando). O Vega de produção (`../main.ts`) não muda.

| Arquivo | Para quê |
|---|---|
| `main.ts` | ponto de entrada no Fly `sintetica-atlas` (`node dist/atlas/main.js`): monta as dependências do laço e o servidor HTTP (`/healthz`, `/mcp`) |
| `mcp.ts` | MCP Streamable HTTP sem estado, feito à mão (`initialize`, `ping`, `tools/list`, `tools/call`; notificação = 202), bearer `ATLAS_MCP_TOKEN`; ferramentas `pedir_ao_atlas` e `ver_pedido_na_vps` (só código) |
| `pedido.ts` | o contrato: esquema do pedido, o texto fixo que entra no laço (inclui qual ferramenta do painel serve para cada coisa) e a leitura do bloco `json` final |
| `base.ts` | a BASE do Atlas: o método do Gabriel e o que serve para executar inteiros, o resto da BASE do Vega como referência sob demanda, com índice no topo (~64 mil tokens com papel e ferramentas); `scripts/montar-base-atlas.ts` grava `base/ATLAS_BASE.txt` no build da imagem |
| `rodar.ts` | um pedido = um turno: abre a conversa "Atlas: …" no painel (`painel.conversa_de_teste` pelo Supabase), roda o laço e junta passos, custo e confirmações |

## Conexões e variáveis (nomes; valores no cofre `painel.acessos` e nos segredos do Fly)
`ATLAS_MCP_TOKEN`, `ANTHROPIC_API_KEY_VEGA`, `ANTHROPIC_API_KEY` (Distilla), `PAINEL_API_URL` (painel-api da VPS), `PAINEL_INTERNAL_KEY`, `PAINEL_DATABASE_URL` (o `terminal` lê o banco com `psql`, como o Vega da VPS), `A2A_SUPABASE_URL`, `A2A_SUPABASE_KEY`, `GEMINI_API_KEY`, `CURSOR_API_KEY_SINTETICA`, `CURSOR_API_KEY`, `GITHUB_READ_TOKEN`. Mapa: `docs/ambiente/MAPA_DAS_CONEXOES.md` § `atlas-mcp`. Imagem e Fly: `infra/atlas/`. Contrato, ids e testes reais: `agentes/camadas-piloto/README.md`. Teste sem modelo: `test/atlas.test.ts`.
