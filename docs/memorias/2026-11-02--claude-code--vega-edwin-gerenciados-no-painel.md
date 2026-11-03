# VEGA e Edwin gerenciados no painel de produção — memória do agente

- **Data:** 2026-11-02 · **Agente:** claude-code (sessão "vega-edwin-gerenciados-painel", iniciada pelo chat de controle) · **Ordem do Gabriel:** "colocando os agentes VEGA e Edwin como os agentes em produção no painel, para testar em execuções MUITO simples e baratas, mas reais".

## Estado em uma tela
- Chat principal e Vega flutuante têm o seletor **Quem responde** (Seletor do `packages/ui`): **Vega** (padrão, o de sempre) ou **VEGA gerenciado**. Lembrado no navegador junto de Web/Código/esforço (`sintetica:vega:opcoes`, campo `agente`). Vai em `options.agente`; a painel-api repassa sem mudança.
- `services/agente/src/gerenciado/`: uma sessão da Claude Platform por conversa (`~/.sintetica/estado/sessoes-gerenciadas.json` na VPS), orçamento da sessão = menor entre `AGENTE_GERENCIADO_TETO_USD` (padrão US$ 1) e o que resta do teto da conversa (US$ 20). Eventos da sessão viram os SSE de sempre (`text_delta` com prévia ao vivo, `tool_call`/`tool_result`, `usage`, `done`).
- `pedir_a_camada_1` (ferramenta customizada do VEGA v3) é atendida pelo Atlas portado (`gerenciado/atlas.ts`): Haiku 5.5 alto, CLI do Cursor da VPS para o repositório, psql para as consultas nomeadas.
- `painel.llm_usage`, conta `vega`: `vega-gerenciado` (cada chamada, preço de tabela do Haiku), `atlas` (layer worker), `vega-gerenciado:tempo` (segundos ativos × US$ 0,08/h), `vega-gerenciado:ajuste` (diferença para o custo de tabela da sessão acima de 1 centavo; é onde aparece o conselheiro Opus).
- Frota: `vega-gerenciado` (camada sol, `external_ref` = agent id) e `edwin-gerenciado` (camada diretor, pai vega-gerenciado, sem id ainda). Migration `20261102200000_painel_agentes_gerenciados.sql`, aplicada pela VPS (psql + linha em `schema_migrations`). A camada vai em `metadata.camada`: o gatilho `trg_agents_camada` põe `sol` em todo `panel_agent` sem ela.
- Chip de custo do chat mostra 4 casas abaixo de um centavo.

## Testes reais (tela publicada, 02/11, 22:03–22:06)
| Teste | Observado | Custo |
|---|---|---|
| Chat principal, desktop: "quem é você e em qual camada" | "Sou o VEGA… estou na camada 2", sessão criada em ~1 s | US$ 0,00023 |
| Mesma conversa: "quantos usuários? peça à camada 1" | "3 usuários: gabriel, Bruno Sabino e Fernando", 2 passos (Atlas: consultar_painel) | US$ 0,00115 |
| Flutuante, 375: "o que a tela de Tarefas mostra" | resposta pelo Atlas (CLI do Cursor), disse que a leitura foi parcial; 31 s | US$ 0,00204 |
| Prova na VPS antes do deploy (mesmo código) | "primeira linha do CLAUDE.md" certa pelo Atlas, 15 s | US$ 0,0013 |
Seletor conferido em 375, 768 e desktop. Suítes: agente 197/197, painel 775/775, `next build` verde, Vercel READY.

## Achados e consertos
- **A painel-api da VPS estava num binário de 01/11 15:42**, anterior à coluna `conta` (e aos avisos do método e ao cancelar do Edwin de 02/11). Ela descartava `conta` de qualquer chamada. Recompilada da main na VPS (`cargo build --release -p painel-api`) e reiniciada às 22:05; as 8 linhas anteriores do gerenciado foram corrigidas para `conta = vega`.
- `infra/deploy.sh` não roda na VPS: sem o env, o flyctl usa o login da IOCUS; com o env, o token do app não lista apps. O deploy do Fly foi feito com `flyctl deploy` direto, com o env carregado (sem `apps list`).
- O `budget` da sessão é em **centavos** (`"100"` = US$ 1); decimal dá 400.
- O chat do Atlas criou uma versão nova do VEGA com o MCP do Atlas (`sintetica-atlas.fly.dev`): sessão sem versão fixa dá 400 (host bloqueado pelo ambiente). A produção fixa a `versao` do `estado.json` (3), então segue; avisado ao chat atlas-mcp-edwin para liberar o host antes de subir a versão.

## O que falta (não testado)
- **Edwin gerenciado:** sem agente ainda. Entra sozinho quando `agentes/camadas-piloto/estado.json` tiver `edwin_agente` (opcionais `edwin_versao`, `edwin_ambiente`, `edwin_memoria`) e o agente reiniciar; aí falta pôr a opção no seletor (`OPCOES_DE_AGENTE` em `ChatComposer.tsx`) e ligar o caminho de execução do Edwin (hoje a fila da VPS) ao agente gerenciado.
- O teto por usuário continua só na painel-api antes de cada mensagem (soma as linhas acima); a sessão não sabe o que resta do teto do usuário.
- Conversa longa e confirmação humana: o gerenciado não usa os cartões de confirmação do painel.
