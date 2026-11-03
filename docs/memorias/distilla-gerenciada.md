# Distilla gerenciada (03/11/2026) — memória do agente

- **Agente:** claude-code (sessão "Distilla gerenciada", iniciada pelo Controle Principal) · **Ordem do Gabriel (03/11):** recriar a Distilla como agente gerenciado "nos mesmos moldes exatos de nuances" do VEGA e do Edwin, nesta mesma conta de API, "PRECISA ESTAR TUDO CONECTADO SE NÃO, NÃO ADIANTA". Detalhe, testes e custos: `agentes/camadas-piloto/README.md` § Distilla gerenciada.

## Estado em uma tela
- **Agente** `agent_01V89zGggBXEEjXyki2dmMTb` v1 (conta do Fernando): Claude Sonnet 5.5 esforço alto; terminal e arquivos da sessão; web desligada; MCP `atlas`; skills `indice-da-distilla`, `distilla-front`, `metodo-dos-workers`, `metodo-do-gabriel`, `contrato-camada-1`; memória `distilla-memoria-fixa` só leitura. Criar/atualizar: `node setup-distilla.mjs [--atualizar]` em `~/camada2-piloto` na VPS (o `estado.json` de lá é o mesmo do repositório; levar à main depois).
- **Repositório:** `gabrielsilva-sintetica/sintetica` montado na sessão em `/workspace/sintetica` (`github_repository`, ramo main). Token `DISTILLA_GITHUB_TOKEN` (o do `gh auth token` da conta gabrielsilva-sintetica, escopo repo) em `~/.sintetica/painel-prod.env` da VPS e no cofre `painel.acessos` rótulo `distilla-github`. O push vai pelo proxy de git da plataforma; funcionou com rede limitada, sem liberar `github.com`.
- **Ambiente** `camadas-front` (`ambiente_front`): MCP e pacotes liberados. A Distilla e o VEGA (quando ela está no time, `vega_com_distilla`) usam este ambiente; o Edwin e o Spider sozinhos seguem no `ambiente_mcp`.
- **Build, testes, publicação e conferência na VPS** (`scripts/distilla/`, sem IA, pela fila: agente atlas, tipo comando). `conferir-e-publicar.sh distilla/<nome> --publicar` (cópia `~/build/distilla-gerenciada`, ~45 s com testes do painel) e `conferir-tela.mjs <rota> --texto "…"` (375/768/1440 no ar, ~70 s com a espera da Vercel).
- **VEGA v7** (Edwin v2 + Spider v2 + Distilla v1) foi a versão em que a Distilla entrou no time; na **v8** (sessão do Spider, ordem do Gabriel: o Spider roda sozinho) o time ficou Edwin v2 + Distilla v1. O `setup-distilla.mjs` soma ao roster que existe na plataforma e não traz o Spider de volta.
- **Atlas** aceita `origem: "distilla"` (Fly publicado da main `5f53ed24` pelo flyctl local da conta Sintetica, build remoto; o `FLY_API_TOKEN` da VPS é só do `sintetica-painel` e dá 401 no Atlas).
- **Painel:** seletor "Distilla gerenciada"; frota `distilla-gerenciada` (diretor, pai vega-gerenciado; o Edwin gerenciado ganhou o `external_ref`); `llm_usage` com `distilla-gerenciada`, `:tempo`.

## Decisões e o porquê
- Repositório montado na própria sessão (e não pelo Atlas ou pelo Cursor): a Distilla lê e edita direto, e o push é autenticado pela plataforma. Testado: leitura, push e apagar ramo.
- Build e testes na VPS, nunca na sessão: regra do Gabriel (compilar fora do PC, na VPS) e a VPS já tem tudo; a sessão só edita e empurra.
- Publicação = push do resultado testado na main (a Vercel publica): o mesmo método de todos os chats.

## O que aprendi
- **O fio de um agente do time não manda `span.model_request_end` ao fluxo principal.** Sem conserto, o custo da Distilla dentro do VEGA caía todo em `vega-gerenciado:ajuste`. Agora o turno lê `sessions.threads.list` no fim e grava a linha do agente do time com o modelo dele (Distilla, Spider, Edwin).
- No time, os agentes dividem o contêiner: o repositório e as memórias do time têm de estar na sessão do VEGA.
- Deploy da Vercel só com mudança em `services/` é cancelado pelo passo de ignorar (esperado).

## Como continuar
- Mochi 1, HunyuanVideo 1.5 e LTX 2.5 entraram em 03/11 na §4 da skill `metodo-dos-workers` (mais `VIDEOS_ABERTOS.md` na skill e no `skills-manifesto.json`). As skills dos agentes estão em `latest`: o `--atualizar` só criou versão nova das skills, e a Distilla ficou na v1 e o VEGA na v8 (o update do agente sem mudança de configuração não gera versão). Teste R (5 centavos) confirmou a leitura da §4 nova. Depois a §4 ganhou a direção do Gabriel (Wan massa rápida, LTX fotográfico comum, Hunyuan casar com a referência, Mochi auxiliar), o custo em CU pelo tempo (o Mochi não economiza), a lição "texto não reproduz ativo" e perdeu as licenças (ordem dele: modelos abertos, não precisa); teste S (5 centavos) certo nas quatro perguntas.
- Não testado: pedido de peça a Worker pela Distilla, `--build`, modos plano e polimento, os "alvos pequenos" medidos no `/guia`.
- O chat mostra "Vega" como autor da resposta de qualquer gerenciado (`ChatMessageItem.tsx`, autor fixo).
