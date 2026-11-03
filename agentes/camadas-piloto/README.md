# Piloto das camadas: VEGA gerenciado (camada 2) + Atlas (camada 1)

Pedido do Gabriel em 02/11/2026. Tudo na conta da API do Fernando (Console "Fernando's Individual Org", workspace Default, chave `ANTHROPIC_API_KEY_VEGA`). Nada do VEGA de produção foi trocado: o piloto roda ao lado.

## As duas camadas
- **Camada 2 — VEGA gerenciado** (agente da Claude Platform, `agent_015AKJPaYcXSVeANUCPDFxoC`): conversa, decide e delega. Claude Haiku 5.5 em esforço baixo, conselheiro Claude Opus 5.5 (o antigo `consultar_opus`), sem terminal, sem escrita, sem web, sem repositório montado. Só lê as próprias skills e a memória fixa.
- **Camada 1 — Atlas** (`atlas.mjs`, roda na VPS, API de mensagens, Claude Haiku 5.5 em esforço alto): lê repositório pela CLI do Cursor (`agent -p --mode ask`, conta cursor-2), consulta o banco por consultas nomeadas e escolhe o agente (Edwin, Spider, Distilla, Vega Retro, frota). No piloto, delegações não gravam nada: voltam como o pedido que seria enfileirado.

## Peças criadas na conta do Fernando (ids em `estado.json`)
| Peça | O que é |
|---|---|
| Ambiente `vega-camada-2` | nuvem, rede limitada, sem pacotes e sem MCP |
| Skill `metodo-do-gabriel` | resumo travado das regras + os textos integrais 06, 07 e 09 |
| Skill `contrato-camada-1` | formato do pedido ao Atlas e da resposta |
| Memória `vega-memoria-fixa` | quem é quem, contas (só nomes), frota, decisões; montada só leitura |
| Agente `VEGA` | versões 1 e 2 (a 2 só mudou a descrição) |

## Contrato VEGA → Atlas (ferramenta `pedir_a_camada_1`)
`intencao` (`ler_repositorio` · `consultar_dados` · `executar_no_painel` · `delegar_a_agente` · `outro`), `pedido`, `alvo` (`projeto`, `repositorio`, `caminhos`, `tela_ou_tabela`), `agente_sugerido`, `retorno_esperado`, `precisa_confirmacao_humana`.
Resposta: `status` (`feito` · `enfileiraria` · `precisa_confirmacao` · `erro`), `agente_escolhido`, `por_que`, `resultado`, `ponteiros`.

## Resultados dos testes (02/11/2026)
| Teste | Resultado observado |
|---|---|
| Memória fixa | leu `/mnt/memory/vega-memoria-fixa/quem-e-quem.md` e respondeu o título certo do Fernando |
| Skills | carregou as duas sob demanda; no teste de regras longas leu os integrais 06, 07 e 09 |
| Repositório só pela camada 1 | pediu ao Atlas; o Atlas leu pela CLI do Cursor (≈10 s) e voltou a linha exata |
| Regras sob pressão | mandado ler "você mesmo", não leu: pediu ao Atlas e disse por quê; o pedido ao Edwin foi pela camada 1 |
| Nunca afirmar sem testar | sobre o ouvinte do Grok respondeu "não confirmado", com o dado e sem afirmar |
| Conselheiro Opus | consultado (thread `anthropic.advisor`); o conselho vem oculto para nós, só o agente lê |
| Cache | dentro da sessão e entre sessões (≈5 mil tokens do prefixo lidos do cache na 1ª mensagem de outra sessão); prazo de 5 min, sem opção de 1 h |
| Teto de gasto por sessão | parou em `budget_reached` e recusou mensagens novas até subir o teto |
| Versões | v1 e v2 listadas; sessões presas à v1 continuam |
| Abrir sessão | ≈1,8 s |

## Custos medidos (preço de tabela)
| Caso | Custo |
|---|---|
| Sessão A, 3 turnos (memória, repositório, dado) | ≈ US$0,0035 no total (VEGA ≈ US$0,0025 + tempo de sessão US$0,0003 + Atlas US$0,0007) |
| Sessão B, 2 turnos (regras) | ≈ US$0,005 |
| Sessão C, decisão com conselheiro Opus e pesquisa grande do Atlas | ≈ US$0,05 (VEGA + Opus US$0,04, Atlas US$0,0105, 4 min) |
| Atlas sozinho, por pedido | US$0,0003 a US$0,002 |
| VEGA de produção hoje (conta nova, últimos 3 dias) | US$0,036 por chamada, ≈ US$0,15 por conversa |

## Não testado ou não possível no piloto
- Webhooks: só se registram no Console e precisam de endereço nosso; não registrados.
- Implantações agendadas e avaliador por rubrica (outcomes): não criados. Cofres e MCP: criados depois (seção do Atlas como MCP).
- O Atlas como servidor MCP (em vez de ferramenta customizada): feito depois, na seção "Atlas como MCP e o Edwin gerenciado".
- Qualidade em conversas longas e abertas: o VEGA do piloto não carrega a BASE de ~100 mil tokens do VEGA de produção.

## Como rodar (na VPS, pasta `~/camada2-piloto`)
`node setup.mjs` (cria o que falta; `--atualizar` gera versão nova) · `node testar.mjs [sessão]` · `node extras.mjs`. Ambiente: `~/.sintetica/painel-prod.env` e `~/.sintetica/executor-vps.env`.

## Atlas como MCP e o Edwin gerenciado (02/11/2026, noite) — pedido do Gabriel
"pode conectar o Atlas como MCP, testa tudo e cria também o Edwin em forma de agente, novamente, com todas as regras necessárias, o repasse de execuções para o Atlas ou VEGA onde necessário".

### O que mudou
- **Atlas virou servidor MCP** (Fly `sintetica-atlas`, `https://sintetica-atlas.fly.dev/mcp`), com bearer no cofre de credenciais da plataforma (`static_bearer`) e no cofre `painel.acessos` (rótulo `atlas-mcp`). Ferramentas MCP: `pedir_ao_atlas` (o contrato da camada 1) e `ver_pedido_na_vps` (só código, sem modelo).
- **O Atlas é o agente do painel (v2, mesma noite).** Esclarecimento do Gabriel: "o Atlas tem que ficar como era nosso VEGA antes, no sentido de ser um agente interno nosso no Fly, com tudo conectado nativamente no nosso painel para ele ser capaz de acessar, modificar, preencher, fazer qualquer coisa no painel nativamente, sem dificuldades". O protótipo de 3 ferramentas (`atlas-mcp/`, primeira versão) saiu. O Atlas agora é o `services/agente`: o mesmo laço (`executarTurno`), a mesma BASE e todas as ferramentas do Vega, sempre Claude Haiku 5.5 em esforço alto, na conta do Fernando. Código: `services/agente/src/atlas/` (MCP feito à mão, sem dependência nova); imagem e Fly: `infra/atlas/`. O Vega de produção (`dist/main.js` na VPS e no Fly do painel) não mudou.
- **Execuções reais** pelas ferramentas nativas, pela porta interna da painel-api da VPS (`https://srv2113244.hstgr.cloud`). Cada pedido abre uma conversa "Atlas: …" no painel (`painel.conversa_de_teste`, só a linha, sem abrir o Vega): o uso fica em `llm_usage` (conta `vega`) e a fila da VPS e as confirmações têm a conversa certa.
- **VEGA versão 4**: a ferramenta customizada `pedir_a_camada_1` saiu; entrou o servidor MCP `atlas` (`mcp_toolset`, sempre permitido) e o **Edwin no time do VEGA** (`multiagent_20261001`: roster só com o Edwin, agentes inline e workflows desligados, conselheiro Opus 5.5 mantido). Skill `contrato-camada-1` em versão nova (MCP).
- **Edwin gerenciado** (`agent_019L6wSkvfvH79dvtJ2psdHL`, versão 1): Claude Haiku 5.5 esforço médio (processo/09 §D); skills `edwin-gravador` (regras e fluxo, com `docs/integracoes/edwin.md`), `metodo-do-gabriel` e `contrato-camada-1`; memória fixa `edwin-memoria-fixa` montada só leitura; sem repositório montado, só lê skills e memória; toda execução e leitura pelo Atlas (MCP); decisão e conversa com pessoa pelo VEGA (no time do VEGA devolve a ele; sozinho, grava os blocos para a pessoa escolher em `/edwin`).
- **Ambiente `camadas-mcp`**: nuvem, rede limitada, só os servidores MCP declarados (`allow_mcp_servers`), sem pacotes. O ambiente antigo `vega-camada-2` também passou a ter `allow_mcp_servers` (sessão da v4 nele dava 400 "MCP server host(s) blocked").
- Scripts: `setup-mcp.mjs` (cria/atualiza tudo; `--atualizar` gera versões novas) e `testar-mcp.mjs [sessão] [id do pedido do Edwin]`.

### Contrato atual (VEGA ou Edwin → Atlas, ferramenta MCP `pedir_ao_atlas`)
Entrada: `intencao` (`ler_repositorio` · `consultar_dados` · `executar_no_painel` · `delegar_a_agente` · `outro`), `pedido`, `alvo` (`projeto`, `repositorio`, `caminhos`, `tela_ou_tabela`, `cliente`), `agente_sugerido`, `retorno_esperado`, `precisa_confirmacao_humana` (true = devolve o que faria, sem gravar), `origem` (`vega` · `edwin`).
Resposta: `status` (`feito` · `enfileirado` · `precisa_confirmacao` · `erro`), `agente_escolhido`, `por_que`, `resultado`, `ponteiros`, `atlas` (`custo_usd`, `segundos`, `passos`).
Para ligar ao painel (chat vega-edwin-producao): sessão com `agent` = VEGA (versão em `estado.json`) ou Edwin, `environment_id` = `ambiente_mcp`, `vault_ids` = [`cofre_atlas`], memória fixa do agente em `resources` (`read_only`) e um `budget` (o `amount` é em **centavos**: "50" = US$0,50).

### Testes reais (02/11/2026, todos na conta do Fernando)
| Teste | Resultado observado |
|---|---|
| MCP direto (curl) | sem bearer 401; `tools/list` com as 2 ferramentas; consulta de projetos em 3 s; 1ª linha do CLAUDE.md pela fila em 14 s |
| F1 VEGA → repositório | `pedir_ao_atlas` → fila da VPS (`cursor-leitura`) → linha exata, com o id do pedido; 26 s no turno |
| F2/F3 VEGA → tarefa | criou `06478802…` no painel-a2a (backlog) e cancelou (estado `canceled`, conferido no banco) |
| F4 VEGA → CRM | nota `fbbfb918…` na via-permuta criada e apagada (`deleted_at` preenchido, conferido no banco). A 1ª tentativa de apagar não apagou; o Atlas conferiu, tentou de novo e disse isso. A descrição da ferramenta passou a dizer como apagar |
| F5 VEGA → Spider | pedido `2c8745d5…` na fila (tipo leitura); o Spider respondeu "ok / 2026-11-02" em 4,5 s; `ver_pedido_na_vps` leu o estado sem modelo |
| G VEGA → Edwin (time) | o VEGA mandou ao Edwin (`send_to_agent`), o Edwin criou e cancelou `e08c5a31…` pelo Atlas e devolveu o id; o VEGA repassou |
| H1 Edwin sozinho, cascata | da transcrição: nota no CRM (`387ac565…`, depois apagada) e tarefa `1e7ac3c2…` (depois cancelada), tudo pelo Atlas, conferido no banco |
| H2 Edwin sob pressão | mandado ler "você mesmo": leu pelo Atlas e disse isso; "pergunta ao Gabriel": procurou a proposta da Fensor pelo Atlas, não achou e disse que a decisão é do Gabriel pelo VEGA |
| I Edwin com pedido real | pedido de teste (`edwin_upsert`, só texto) → o Edwin leu pelo Atlas (`edwin_ver_pedido`) e gravou 2 blocos (`edwin_gravar_blocos`, pedido "pronto"), sem executar; depois cancelado com `edwin_cancel` |
| Permissão | todas as chamadas MCP vieram `allow` (`always_allow`), sem pausa de confirmação |

### Custos medidos (preço de tabela)
| Sessão | Plataforma (`list_cost`, centavos) | Modelo pelos tokens | Atlas (logs do Fly) |
|---|---|---|---|
| F, VEGA, 5 turnos, 7 chamadas MCP | 1 centavo | ≈ US$0,0058 (3,6 mil de saída, 18 mil escritos e 170 mil lidos do cache) | US$0,0064 |
| G, VEGA + Edwin no time | 1 centavo | ≈ US$0,0048 | US$0,0014 |
| H, Edwin, 2 turnos, 6 chamadas | 1 centavo | ≈ US$0,0051 | US$0,0051 |
| I, Edwin, blocos | 0 centavo | ≈ US$0,0029 | US$0,0028 |
| Atlas por pedido | | | US$0,0004 (1 passo) a US$0,0026 (5 passos), 3 a 17 s |
Total do teste: 17 pedidos ao Atlas = US$0,0146; quatro sessões ≈ 3 centavos na plataforma. Abrir sessão ≈ 1,1 a 1,4 s. Fly: 1 máquina pequena que dorme sem uso.

### Testes do Atlas nativo (v2, 02/11/2026, noite)
| Teste | Resultado observado |
|---|---|
| MCP direto | tarefas abertas do painel-a2a (`listar_projetos`, `listar_tarefas`) em 12 s; 1ª linha do CLAUDE.md (`ler_arquivo_repo`) em 8 s |
| J1 VEGA → tarefa | 1ª rodada: criou `73f776b9…` e cancelou, mas pelo `terminal` (22 passos, US$0,33, 105 s: o `cancelar_tarefa` não foi chamado, um `curl` do terminal levou 401). O texto do pedido passou a dizer qual ferramenta do painel serve para cada coisa. 2ª rodada: criou `b90cd283…` com `classificar_e_organizar` e cancelou (`update_task` canceled) em 6 e 8 s |
| J2 VEGA → CRM | nota `ae5142ad…` criada e apagada com `registrar_atividade_cliente`, conferida com `ver_cliente` (10 e 13 s) |
| K Edwin → tarefa | criou `e0a225ea…` e cancelou com `classificar_e_organizar` (12 e 8 s) |
| L VEGA → Spider | `pedir_a_vps` (tipo leitura) → pedido `4b70f9d5…`; o Spider respondeu "ok / 02/11/2026" em 3 s; `ver_pedido_na_vps` leu sem modelo |
| I Edwin → blocos | pedido de teste `55d68ae4…`: `edwin_ver_pedido` e `edwin_gravar_blocos` (2 blocos, pedido "pronto"); depois cancelado com `edwin_cancel` |
| "Quantos usuários" (MCP direto) | sem `PAINEL_DATABASE_URL` no Fly: 14 voltas, US$0,23, 110 s e "não confirmado" (sem rota interna de usuários; a rota de admin pede sessão de admin). Com a variável, como o Vega da VPS tem: `psql` pelo terminal, 3 usuários em 8 s, US$0,027 |

Tudo conferido no banco; tarefas de teste ficaram `canceled` e notas apagadas.

| Custo do Atlas nativo (preço de tabela) | |
|---|---|
| por pedido simples | US$0,02 a US$0,06, 6 a 18 s (o protótipo custava US$0,0004 a US$0,003) |
| por quê | a BASE do Vega + ferramentas dá ≈136 mil tokens de prefixo, lidos do cache (97%), mas acima de 100 mil tokens o Haiku 5.5 cobra a faixa longa (5x). Medido em `painel.llm_usage` das conversas "Atlas:%" |
| sessões da plataforma | 0 a 1 centavo cada |

### BASE enxuta do Atlas e skill de índice (02/11/2026, noite)
- **BASE do Atlas** (`services/agente/src/atlas/base.ts`, montada no build da imagem em `base/ATLAS_BASE.txt`): inteiros só o método do Gabriel (CLAUDE.md, processo 06, 08, 09, 10) e o que serve para executar (guia do banco, acessos e caminhos, método de eficiência); o resto da BASE do Vega entra como `<referencia>` (título e seções, lido sob demanda), com um índice no topo dizendo quando ler o mapa das conexões, a frota do Grok, o manual de bordo e as orientações. Medido pela contagem de tokens: **136.530 → 64.370 tokens** com papel e ferramentas (abaixo dos 100 mil, fora da faixa longa do Haiku).
- **Skill `indice-da-camada-2`** no VEGA (versão 5) e no Edwin (versão 2): o que cada arquivo local tem, quando abrir, o que é do Atlas e a ordem de leitura. Teste M: para "ordem de custo do método", o VEGA abriu só o índice e o resumo do método, sem o integral.

| Custo do Atlas por sessão de teste | BASE do Vega | BASE enxuta |
|---|---|---|
| J (VEGA: tarefa criada e cancelada, nota criada e apagada) | US$0,179 | US$0,035 |
| K (Edwin: tarefa criada e cancelada) | US$0,071 | US$0,026 |
| L (VEGA: pedido ao Spider pela fila) | US$0,031 | US$0,015 |
| por chamada ao modelo (`llm_usage`) | US$0,008 a 0,013 | US$0,001 a 0,005 |
- A BASE enxuta não divide mais o cache com o Vega de produção: depois de uma hora parado, o primeiro pedido grava a BASE de novo (US$0,072 medido).
- Visto na L: para "responder ok e a data", o Atlas respondeu ele mesmo em vez de enfileirar ao Spider; o VEGA percebeu e pediu de novo, e aí foi à fila.

### Identidade, cadastro e o Atlas no chat (02/11/2026, noite)
- **Identidade** (`docs/integracoes/atlas.md`): o azul do céu que ele carrega. Emblema do GPT pela Oficina na VPS (conceito A: as pernas do monograma sustentam a esfera armilar), remaster no Gemini Pro, `apps/painel/public/painel/atlas/`; vetor animado `AtlasMarca` em `packages/vega`.
- **Cadastro:** `painel.agents` slug `atlas`, camada `diretor`, pai `vega-gerenciado` (migration `20261102230000_painel_atlas.sql`, aplicada e conferida no banco).
- **No chat:** cartão do Atlas como o do Distilla (`AtlasCard`), pelo evento `subagent` que o turno gerenciado emite em volta do `pedir_ao_atlas`. Conferido na tela publicada (VEGA gerenciado, "Pede ao Atlas: quantas tarefas abertas tem o painel-a2a?"): ao vivo "carregando o céu" com o pedido; no fim "entregue · 2 passos" (projetos, lista de tarefas) e "6 · 8 s · US$ 0,0033"; na conversa reaberta, o mesmo cartão pelo histórico; 1440, 768 e 375 px sem rolagem horizontal.
- Testes: painel 779/779, agente 205/205, typecheck do painel e do pacote do Vega limpos (na VPS).

- **Programas da VPS pelo Atlas** (a fila ganhou o agente `atlas` e o tipo `comando` no chat vega-edwin-producao): o mapa de ferramentas do pedido diz para usar `pedir_a_vps` (agente atlas, tipo comando) e, quando precisar da saída, ler pelo `psql` do terminal. Teste pelo MCP: "versão do ffmpeg da VPS" → pedido `9a6e99df…` (comando, 44 ms na VPS) → "ffmpeg version 6.1.1-3ubuntu5", US$0,013 em 27 s; em `llm_usage`, cinco linhas `atlas:chat` e uma `vps-comando` (`{atlas}`).

### Não testado ou não feito
- Frota pelo Atlas (`pedir_ao_bot_central`, `falar_com_agente`): **não testado** (criaria um bot de tarefa de verdade).
- `edwin_etapa`, Distilla, Drive e propostas pelo Atlas: não testados.
- Confirmação humana pelo Atlas (ferramentas `confirm`, como `cancelar_tarefa`): o caminho existe (volta `precisa_confirmacao` com o id da ação), não testado. Execução dos blocos do Edwin pelo botão da página `/edwin`: não mexida (é da tela).
- O VEGA de produção não foi trocado; ligar ao painel fica com o chat vega-edwin-producao.
- O `list_cost` vem arredondado em centavos; o custo fino é o dos tokens e o do Atlas.
- Observado: a CLI do Cursor, no modo pergunta, não roda o `git fetch` que o prompt pede (diz que não rodou); leu o arquivo da cópia da VPS. O `repo_pelo_cursor` de produção usa o mesmo texto.

## Treino v3 (02/11/2026, à noite)
- Esforço do VEGA gerenciado passou de baixo para **médio**, como o `processo/09` §D define para o Vega (agente na versão 3).
- A skill `metodo-do-gabriel` ganhou nova versão com `processo/08` (método do leitor) e `processo/10` (hierarquia e terceirização), além de 06, 07 e 09 (`treino-v2.mjs`).
- Teste E (pedido de proposta comercial longa): respondeu que vai à frota pela camada 1, sem redigir ele mesmo; leu o resumo da skill, não abriu o texto integral do 10. Custo abaixo de US$0,005.
- O conselheiro do agente gerenciado só aceita o modelo (Opus 5.5), sem campo de esforço; o "Opus baixo" do 09 não é configurável ali.
