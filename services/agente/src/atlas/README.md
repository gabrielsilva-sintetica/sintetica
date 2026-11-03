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
| `banco.ts` | porta do Atlas para o Supabase (`painel`, chave de serviço): RPC, ler, inserir, atualizar |
| `registro-de-tarefas.ts` | `painel.registro_tarefas` (contrato 03/11): criar, atualizar, parar com último ponto, finalizar, links de Workers, ligar a run/máquina/Colab; cada gravação vai a `atlas_auditoria` |
| `troca-de-contas.ts` | conta ativa indisponível → confere o Colab, `painel.trocar_conta`, lê `continuidade/grok/<slug>.md`, `talk_to_agent` aos bots do outro grupo (`-b`), religa os registros, audita; Gerentes pela VPS só com `gerentesPor: "vps"`; idempotente |
| `rotinas.ts` | temporizador (5 min: contas; a partir das 23h de São Paulo: `atlas_limpar_finalizadas` e confere a auditoria) e `/rotinas/estado` (GET), `/rotinas/verificar` e `/rotinas/limpeza?forcar=1` (POST), bearer `ATLAS_MCP_TOKEN` |
| `retorno-do-grupo.ts` | conta de Grok que estava sem créditos e passou de `limit_resets_at` (a grok-1, em 05/11): E1 atualização com o programa e o fluxo novos a cada bot do grupo antigo (CLI `a2a`, MDs e prompt dele), E2 pedido de webhooks ao Grok Machine "se necessário" (só `acesso_rotulos`, nunca o valor), fim reativa a conta e fecha o registro; passo manual vira notificação URGENTE em `painel.notificacoes` e se resolve sozinha. Estado em `atlas_auditoria` (`retorno_grupo_*`). `POST /rotinas/retorno?seco=1&forcar=1&conta=grok-1` ensaia sem enviar nada |

| `retorno-do-grupo.ts` | conta de Grok que estava sem créditos e passou de `limit_resets_at` (a grok-1, em 05/11): E1 atualização com o programa e o fluxo novos a cada bot do grupo antigo (CLI `a2a`, MDs e prompt dele), E2 pedido de webhooks ao Grok Machine "se necessário" (só `acesso_rotulos`, nunca o valor), fim reativa a conta e fecha o registro; passo manual vira notificação URGENTE em `painel.notificacoes` e se resolve sozinha. Estado em `atlas_auditoria` (`retorno_grupo_*`). `POST /rotinas/retorno?seco=1&forcar=1&conta=grok-1` ensaia sem enviar nada |

Teste sem modelo das rotinas: `test/atlas-rotinas.test.ts` e `test/atlas-retorno-do-grupo.test.ts` e `test/atlas-retorno-do-grupo.test.ts` (banco em memória em `test/support/banco-falso.ts`).

## Conexões e variáveis (nomes; valores no cofre `painel.acessos` e nos segredos do Fly)
`ATLAS_MCP_TOKEN`, `ANTHROPIC_API_KEY_VEGA`, `ANTHROPIC_API_KEY` (Distilla), `PAINEL_API_URL` (painel-api da VPS), `PAINEL_INTERNAL_KEY`, `PAINEL_DATABASE_URL` (o `terminal` lê o banco com `psql`, como o Vega da VPS), `A2A_SUPABASE_URL`, `A2A_SUPABASE_KEY`, `GEMINI_API_KEY`, `CURSOR_API_KEY_SINTETICA`, `CURSOR_API_KEY`, `GITHUB_READ_TOKEN`. Mapa: `docs/ambiente/MAPA_DAS_CONEXOES.md` § `atlas-mcp`. Imagem e Fly: `infra/atlas/`. Contrato, ids e testes reais: `agentes/camadas-piloto/README.md`. Teste sem modelo: `test/atlas.test.ts`.
