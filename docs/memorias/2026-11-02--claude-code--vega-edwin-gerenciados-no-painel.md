# VEGA e Edwin gerenciados no painel de produção — memória do agente

- **Data:** 2026-11-02 · **Agente:** claude-code (sessão "vega-edwin-gerenciados-painel", iniciada pelo chat de controle) · **Ordem do Gabriel:** "colocando os agentes VEGA e Edwin como os agentes em produção no painel, para testar em execuções MUITO simples e baratas, mas reais".

## Estado em uma tela
- Chat principal e Vega flutuante têm o seletor **Quem responde** (Seletor do `packages/ui`): **Vega** (padrão, o de sempre), **VEGA gerenciado** ou **Edwin gerenciado**. Lembrado no navegador junto de Web/Código/esforço (`sintetica:vega:opcoes`, campo `agente`). Vai em `options.agente`; a painel-api repassa sem mudança.
- `services/agente/src/gerenciado/`: uma sessão da Claude Platform por conversa (`~/.sintetica/estado/sessoes-gerenciadas.json` na VPS), orçamento da sessão = menor entre `AGENTE_GERENCIADO_TETO_USD` (padrão US$ 1) e o que resta do teto da conversa (US$ 20). Eventos da sessão viram os SSE de sempre (`text_delta` com prévia ao vivo, `tool_call`/`tool_result`, `usage`, `done`).
- Ids, versões, ambiente e cofre vêm de `agentes/camadas-piloto/estado.json` (lido no boot do agente). Com `ambiente_mcp` + `cofre_atlas` (VEGA v4 e Edwin v1, do chat atlas-mcp-edwin), a sessão nasce no ambiente do MCP com `vault_ids` e o Atlas responde como MCP (`pedir_ao_atlas` no Fly `sintetica-atlas`); o custo que o Atlas MCP devolve (`atlas.custo_usd`) vira linha `atlas`. Sem o arquivo (Fly), valem os mesmos ids como padrão. Pedido do Controle (02/11, palavras do Gabriel): o Atlas é o agente interno servido por MCP aos gerenciados, sem laço de ferramenta customizada no painel. O porte do Atlas (`gerenciado/atlas.ts`) e o atendimento de `pedir_a_camada_1` foram retirados; ferramenta customizada recebe erro para a sessão não ficar presa. Os primeiros testes da tabela (até a prova "primeira linha do CLAUDE.md") ainda foram pela v3 com o Atlas portado.
- Agentes do time (o Edwin dentro do VEGA) e o conselheiro Opus aparecem como passos na linha do tempo; o turno só fecha quando os fios filhos terminam.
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
| Prova na VPS com o estado novo: VEGA v4 + Atlas MCP | "3" (usuários), `pedir_ao_atlas` → consultar_painel, 18 s | US$ 0,0031 |
| Prova na VPS: Edwin gerenciado v1 | "Sou o Edwin, o gravador de bordo…", 5 s | US$ 0,00095 |
| Tela publicada, desktop: Edwin gerenciado "quantos pedidos de gravação abertos? peça ao Atlas" | "2 pedidos abertos" (ea61d063, d8b04fc2; conferido em `painel.edwin_requests`), 4 passos, 39 s | US$ 0,082 (Atlas MCP sozinho US$ 0,079; Edwin ~US$ 0,003) |
Seletor conferido em 375, 768 e desktop. Suítes: agente 197/197, painel 775/775, `next build` verde, Vercel READY.

## Achados e consertos
- **A painel-api da VPS estava num binário de 01/11 15:42**, anterior à coluna `conta` (e aos avisos do método e ao cancelar do Edwin de 02/11). Ela descartava `conta` de qualquer chamada. Recompilada da main na VPS (`cargo build --release -p painel-api`) e reiniciada às 22:05; as 8 linhas anteriores do gerenciado foram corrigidas para `conta = vega`.
- `infra/deploy.sh` não roda na VPS: sem o env, o flyctl usa o login da IOCUS; com o env, o token do app não lista apps. O deploy do Fly foi feito com `flyctl deploy` direto, com o env carregado (sem `apps list`).
- O `budget` da sessão é em **centavos** (`"100"` = US$ 1); decimal dá 400.
- O chat do Atlas criou uma versão nova do VEGA com o MCP do Atlas (`sintetica-atlas.fly.dev`): sessão sem versão fixa dá 400 (host bloqueado pelo ambiente). A produção fixa a `versao` do `estado.json` (3), então segue; avisado ao chat atlas-mcp-edwin para liberar o host antes de subir a versão.

- Um pedido de consulta ao Atlas MCP custou US$ 0,079 (o laço dele no Fly), avisado ao chat atlas-mcp-edwin.
- Depois de tirar o laço customizado (22:20, tela publicada, VEGA v4): "quantos usuários? peça ao Atlas" ficou 3 min esperando o MCP; o Atlas deu 502 e, na segunda tentativa, bloqueio de leitura (service_role negado, rota de admin pede sessão de admin). O VEGA disse que não conseguiu, sem inventar número. Custo: Atlas US$ 0,126 sozinho, VEGA ~US$ 0,006. Lado do Atlas (em troca para o services/agente, pedido do Controle); avisado ao chat atlas-mcp-edwin. O painel fez a parte dele: sessão, eventos, uso e teto.
- **Atlas nativo** (22:33, tela publicada, VEGA v4): o Atlas agora é o `services/agente` atrás do MCP (`services/agente/src/atlas`, chat atlas-mcp-edwin) e grava o próprio uso em `llm_usage` (conta vega) na conversa "Atlas: …" que cada pedido abre. O painel deixou de gravar `atlas.custo_usd` (contaria duas vezes) e só mostra no resumo do passo. "Quantos usuários? peça ao Atlas" → "3", ~10 s; VEGA US$ 0,0023 + Atlas US$ 0,018. Conferido no banco: sem linha dupla.
- **Teto por usuário com o Atlas** (22:37): o turno gerenciado manda `POST /v1/interno/threads/{atlas.conversa}/dono` com `como_a_conversa` = a conversa da pessoa; a conversa "Atlas: …" ganha o mesmo dono. Como o Atlas não grava mensagens na conversa dele, `usuarios::gasto_do_vega` passou a somar, na conversa sem mensagem da pessoa, pelo dono da conversa (`coalesce(quem.user_id, th.user_id)`). Teste pela tela: "quantas tarefas abertas do painel-a2a? peça ao Atlas" → "6" (certo: backlog 1, ready 2, review 1, running 2); VEGA US$ 0,0012 + Atlas US$ 0,0219; `/api/me` do gabriel foi de 0,2213 para 0,2433 no dia (a diferença é a conversa do Atlas). O orçamento da sessão na Platform continua sem ver o custo do Atlas (fica fora dela).

## O que falta (não testado)
- **Caminho automático do Edwin** (planejamento e blocos aprovados em `/edwin`) continua na fila da VPS, como manda "nenhum agente abre o Vega" (só pessoa na tela abre agente pago). O Edwin gerenciado está no painel pela escolha da pessoa no seletor; levar o automático a ele é decisão do Gabriel.
- O teto por usuário continua só na painel-api antes de cada mensagem (soma as linhas acima); a sessão não sabe o que resta do teto do usuário.
- Conversa longa e confirmação humana: o gerenciado não usa os cartões de confirmação do painel.
