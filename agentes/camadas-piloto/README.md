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

## Spider gerenciado (03/11/2026) — ordem do Gabriel
"recriar o Spider como agente gerenciado nos mesmos moldes do VEGA e do Edwin, nesta mesma conta de API, tudo conectado (SE NÃO, NÃO ADIANTA), com todas as regras atualizadas e um treinamento bem suscinto e específico de otimização e garantia das regras, eficiência, debugging, busca de contas desconectadas, erros de execução, agentes parando no momento errado; com todas as conexões necessárias e uso do Opus APENAS onde for necessário, foco no uso do Sonnet 5.5 no baixo".

### O que foi criado (ids em `estado.json`, script `setup-spider.mjs`)
| Peça | O que é |
|---|---|
| Agente `Spider` (`agent_01LtDMmvSrJtzmg1h8JRvCmQ`) | Claude Sonnet 5.5 esforço baixo, conselheiro Opus 5.5; versão 3 (03/11): roda sozinho, o tempo inteiro, e não é subagente de ninguém (as versões 1 e 2 foram do primeiro desenho, com uma versão no time do VEGA) |
| Skill `spider-vigia` | curta: ordem de custo, o que olhar (contas, fila, custo, agentes parados, falhas, regras, conexões) com a tabela exata de cada um, como entregar; ao lado, `TREINAMENTO.md` do Spider e `MAPA_DAS_CONEXOES.md` para ler só a seção do achado |
| Skills reaproveitadas | `metodo-do-gabriel` e `contrato-camada-1` |
| Memória `spider-memoria-fixa` (só leitura) | quem é quem, onde roda cada peça, contas (só rótulos), modelos e custo, decisões |
| VEGA versão 8 | time só com Edwin e Distilla; o Spider saiu do time (ordem do Gabriel: o Spider roda sozinho). A linha do system manda pedir ao Atlas os casos e as execuções do Spider |
| Atlas | `origem` do `pedir_ao_atlas` aceita `spider` (publicado no Fly em 03/11; a conversa sai "Pedido da camada 2 (Spider gerenciado)") |
| Painel | seletor "Quem responde" com o Spider gerenciado (`spider-gerenciado`), custo em `llm_usage` (conta `vega`, purpose `spider-gerenciado`, preço do Sonnet); `painel.agents` slug `spider-gerenciado`, camada `diretor`, pai `vega-gerenciado` (migration `20261103010000`, aplicada e conferida) |

Fato da plataforma (03/11): agente com conselheiro conta como "tem os próprios subagentes" e não entra no time de outro (400 "maximum depth is 1"). Isso deixou de importar: o Spider não é de time nenhum.

### Testes reais (03/11/2026, `testar-spider.mjs`, conta do Fernando)
| Teste | Resultado observado | Plataforma (`list_cost`) | Atlas (`llm_usage`) |
|---|---|---|---|
| S1 conta sem crédito | grok-1 `limit_reached` desde 03/11 02:21 UTC, volta 05/11 03:00 UTC (disse que não testou se volta); diretor/grok = grok-2 (secundária). 1 pedido ao Atlas, 25 s | 4 centavos (1º uso: grava o cache, 11,7 mil tokens) | US$0,0039 |
| S2 fila parada | nenhum pedido em `fila` ou `rodando`; 628 feitos, 163 com erro (último em 01/11). 1 pedido, 23 s | 2 centavos | US$0,0042 |
| S3 custo fora do padrão | `llm_usage` `70411bad…`, purpose `atlas`, US$0,126 com tokens zerados (≈198x a mediana); causa marcada como provável (registro sem token) e conserto proposto pela fila. 1 pedido, 29 s | 3 centavos | US$0,0051 |
| S4 VEGA chama o Spider (time) | o VEGA mandou ao Spider (`send_to_agent`), o Spider pediu ao Atlas e devolveu grok-1 sem crédito e o Colab degradado; o VEGA repassou. 43 s | 5 centavos (VEGA + Spider) | US$0,0052 |
| C chat publicado (seletor "Spider gerenciado") | "qual conexão da tela Conexões não está ok agora?": sessão aberta em 1,5 s, 1 pedido ao Atlas, Colab degradado e conserto só proposto (nada enviado à fila), 21 s | US$0,0279 em `llm_usage` (3 linhas `spider-gerenciado` Sonnet + `:tempo`, conta `vega`) | US$0,0034 |
Em todos: leu só a skill, o contrato e a memória; um pedido ao Atlas por assunto; conselheiro Opus não chamado (não era preciso); nada gravado. Visto no S4: o VEGA errou a conversão de hora ("meia-noite do dia 5 para o dia 4"); o dado do Spider estava certo.

| Custo por pergunta simples | |
|---|---|
| Spider sozinho | ≈ US$0,02 a 0,04 na plataforma + US$0,004 a 0,005 do Atlas |
| pelo VEGA (time) | ≈ US$0,05 + US$0,005 do Atlas |
Para comparar: a revisão diária do Spider da VPS custa ≈ US$0,05 a 0,15 por conversa.

No teste C a conversa aberta na tela era a do Atlas do S4 (a última da lista), então as linhas do Spider ficaram nessa conversa; o custo e a conta estão certos. No mapa do Spider: `painel.spider_teia` devolve `spider-gerenciado` (conferido no dado; a tela não foi olhada).

### Spider sozinho, o tempo inteiro (03/11/2026, à noite)
Ordem do Gabriel: "a ideia principal do Spider é ser um agente que roda o tempo inteiro, independente dos demais, e não subagente de algum outro; mas claro, ele conecta o tempo inteiro no Atlas".
- **Quem acorda:** o `/opt/spider` da VPS (`services/spider/src/gerenciado.mjs`), numa sessão por dia (Brasília), com a memória fixa e o cofre do Atlas: a ronda dele a cada 240 min (`SPIDER_GERENCIADO_MIN`), o achado novo da ronda de código (aviso ou alerta que ele não viu em 24 h, juntados por 15 min) e a revisão diária das 07:15, que deixou de ir à API de mensagens. Um turno por vez.
- **Atlas acordado antes:** no Fly o Atlas dorme sem uso (decisão do Gabriel); o daemon bate no `/healthz` antes de cada turno. A primeira ronda do daemon levou 502 nos dois pedidos (o Spider respondeu "não testei", como deve): a causa foram paradas manuais da máquina (`flyctl machine stop`) que a sessão troca-atlas fez entre 03:28 e 03:36 UTC para provar que o executor, a CLI e o painel-api acordam o Atlas; ela confirmou e encerrou esses testes.
- **Registro:** cada turno em `painel.spider_execucoes` (tipo `gerenciado`) e em `llm_usage` (conta `vega`, purpose `spider-gerenciado:<motivo>`; migration `20261103030000`).
- **Turno manual:** `node /opt/spider/bin/spider.mjs gerenciado [ronda|achado]`.

| Turno real (03/11) | O que ele achou | Spider | Atlas |
|---|---|---|---|
| ronda (manual) | grok-1 em limite até 05/11 00:00, conexão colab degradada, sete conversas frias depois dos deploys em rajada, fila da VPS sem pedido parado (35 feitos em 6 h); horários em Brasília | US$0,061 | US$0,026 (3 pedidos) |
| ronda (daemon, máquina do Atlas parada à mão num teste de outra sessão) | 502 nos dois pedidos; disse que não testou nada | US$0,030 | 0 |
| achado (manual, Atlas acordado antes) | 99 comandos pendentes nos bots do grupo da grok-1 (o último log deles é de 01/11), os bots `-b` andando | US$0,070 | US$0,018 (1 pedido) |

Custo esperado: ≈ US$0,05 a 0,09 por turno; 6 rondas por dia mais os achados novos e a revisão ≈ US$0,5 a 1 por dia na conta do Fernando.

### Erros achados nesta rodada e corrigidos
- **Pedidos de log a bots parados:** o Spider de código pedia log, a cada ronda, aos bots do grupo da grok-1 (sem crédito, fora do ar desde a troca para a grok-2), e os pedidos se acumulavam na fila deles. Agora a ronda lê o grupo ativo (`painel.conta_ativa_ler`) e o achado de bot do grupo inativo vira informação, sem pedido e sem caso. Os 9 pedidos de log do Spider presos nesses bots foram marcados `failed` com o motivo.
- **Custo do Atlas contado duas vezes:** duas linhas `atlas` sem tokens (US$0,079 e US$0,126, de 01:16 e 01:23 UTC de 03/11, do painel-agente antigo) repetiam o custo já gravado nas conversas do Atlas. Ficaram com custo 0 e purpose `atlas:resumo-duplicado`; o código atual já não grava essa linha.
- **Histórico de migrations:** duas migrations com o mesmo número 20261101050000 (`llm_usage_conta` e `conta_claude_max_4`); a `llm_usage_conta` e a `conexoes_cursor` estavam aplicadas mas fora do histórico remoto, e o `db push` pedia `--include-all`. A `llm_usage_conta` virou `20261101050050` e as duas entraram no histórico; o `db push --dry-run` diz "Remote database is up to date".
- **Mapa das conexões:** o Spider é serviço do sistema; o "Se cair" dizia `systemctl --user restart spider`.

### Não testado
- Conserto de verdade pela fila (agente spider, tipo plano ou código).
- Conselheiro Opus do Spider: não foi chamado em nenhum turno (nenhum pediu).
- A revisão diária pelo Spider gerenciado: o código e o teste sem rede estão prontos; a primeira de verdade é a das 07:15 de 03/11.

## Distilla gerenciada (03/11/2026) — ordem do Gabriel
"recriar a Distilla como agente gerenciado nos mesmos moldes exatos de nuances" do VEGA e do Edwin, nesta conta, "PRECISA ESTAR TUDO CONECTADO SE NÃO, NÃO ADIANTA". A Distilla de sempre (`invocar_distilla` do Vega, fila da VPS) continua funcionando.

### O que foi criado (ids em `estado.json`, script `setup-distilla.mjs`)
| Peça | O que é |
|---|---|
| Agente `Distilla` (`agent_01V89zGggBXEEjXyki2dmMTb`, v1) | Claude Sonnet 5.5 esforço alto; terminal e arquivos da sessão (`agent_toolset`, sempre permitido), web desligada; servidor MCP `atlas`; sem conselheiro (a plataforma não aceita subagente com conselheiro) |
| Ambiente `camadas-front` (`ambiente_front`) | nuvem, rede limitada, MCP e gerenciadores de pacote liberados; o push vai pelo proxy de git da plataforma (funcionou sem liberar `github.com`) |
| Repositório montado | `gabrielsilva-sintetica/sintetica` em `/workspace/sintetica` (`resources` `github_repository`, ramo main), token `DISTILLA_GITHUB_TOKEN` (cofre `distilla-github`); o token nunca entra no contêiner |
| Skill `distilla-front` | o método (modos, regras de front, nada de controle nativo, `packages/ui`, 375/768/1440, o caminho editar → ramo → conferir e publicar → conferir a tela) + integrais `DISTILLA.md`, `CARTILHA.md`, `frontend.md`, `painel-visual.md` |
| Skill `metodo-dos-workers` | três faixas (Oficina GPT na VPS, Antigravity, Grok), PromptLens, upscaling no Gemini, vídeo grátis (Wan 2.2 no Colab, Omni, Grok), onde roda cada coisa + integrais (`oficina-gpt`, `geracao-de-midia`, `pecas-visuais`, `metodos-pecas-e-visualizacoes`, `videos-gratis-e-wan`, `WAN.md`, `MODELOS_DE_PROMPT.md`, `colab.md`). Mochi 1, HunyuanVideo 1.5 e LTX 2.5 marcados como **em teste** (sessão videos-abertos-colab) |
| Skill `indice-da-distilla` + `metodo-do-gabriel` + `contrato-camada-1` | o que abrir em cada ação; as regras do Gabriel; o contrato com o Atlas |
| Memória `distilla-memoria-fixa` (só leitura) | `quem-e-quem.md`, `repositorio-e-telas.md`, `publicar.md`, `decisoes.md` |
| VEGA v7 | roster Edwin v2 + Spider v2 + Distilla v1 (somado ao da sessão do Spider, sem apagar), linha "Front-end … mande à Distilla" no texto; workflows e agentes inline desligados, conselheiro Opus mantido |
| Atlas | aceita `origem: "distilla"` (publicado no Fly da main `5f53ed24`, conferido no `tools/list`) |
| `scripts/distilla/` (VPS, sem IA) | `conferir-e-publicar.sh distilla/<nome> [--build] [--publicar]` (cópia `~/build/distilla-gerenciada`, ramo + main, `npm ci` só se o lock muda, typecheck e testes do painel, push na main) e `conferir-tela.mjs <rota> --texto` (375/768/1440 no ar, estouro, alvos < 24 px, capturas) |
| Painel | seletor "Distilla gerenciada"; sessões da Distilla e do VEGA (com ela no time) no `ambiente_front` com o repositório e a memória dela; frota `painel.agents` slug `distilla-gerenciada` (diretor, pai `vega-gerenciado`; migration `20261103020000`, aplicada e conferida); uso em `llm_usage` |

### Caminho de uma mudança (provado no teste P)
Distilla edita em `/workspace/sintetica` → commit (autor `gabrielsilva-sintetica`) → `git push` do ramo `distilla/<nome>` → `pedir_ao_atlas` (`pedir_a_vps`, agente atlas, tipo comando, `bash scripts/distilla/conferir-e-publicar.sh distilla/<nome> --publicar`) → `ver_pedido_na_vps` → `PUBLICADO: main em <commit>` → Vercel → `pedir_ao_atlas` (comando `cd ~/build/distilla-gerenciada && node scripts/distilla/conferir-tela.mjs <rota> --texto "…"`) → saída com as três larguras.

### Testes reais (03/11/2026, conta do Fernando)
| Teste | Observado | Custo |
|---|---|---|
| N Distilla lê o repositório montado | 1ª linha do CLAUDE.md, último commit e ramo certos; sessão em 1,2 s, turno 9 s | 3 centavos (tokens US$0,028; 9,6 mil escritos no cache) |
| O push pelo proxy da plataforma | ramo `distilla/teste-push` com commit vazio empurrado e apagado (`git ls-remote` vazio, conferido de fora) | 2 centavos (US$0,024) |
| P ajuste real publicado | item "Gerenciada" no tópico A Distilla do `/guia` (1 linha em `plataforma-distilla-e-edwin.ts`); VPS: typecheck e 779/779 testes, push na main `49c5e8c2` (44 s); Vercel READY; conferência no ar: texto nas 3 larguras, sem estouro (scrollWidth = largura), 5/5/6 alvos pequenos (não investigados); 183 s no total | 8 centavos na plataforma (Sonnet US$0,089 pelos tokens) + Atlas US$0,012 (9 chamadas Haiku) + VPS 0 |
| Q VEGA v7 → Distilla (script) | o VEGA mandou pelo time (`send_to_agent`), a Distilla leu no contêiner da sessão e devolveu texto, arquivo e linha; 41 s | 7 centavos (VEGA US$0,003) |
| Chat de produção, Distilla gerenciada | "primeira linha do CLAUDE.md e último commit": certo (`49c5e8c`), 2 passos | US$0,023 (linhas `distilla-gerenciada` e `:tempo`) |
| Chat de produção, VEGA gerenciado → Distilla | "quantos itens tem o tópico A Distilla": 5 itens com os títulos certos | US$0,04; o fio da Distilla caiu todo em `vega-gerenciado:ajuste` (US$0,037) |
| Depois do conserto do custo por fio | "tópico depois de A Distilla": "O Edwin", certo | VEGA US$0,001 + tempo US$0,0006 + linha própria `distilla-gerenciada` US$0,030, sem ajuste |
| R skill de Workers nova (Mochi 1, HunyuanVideo 1.5, LTX 2.5), sem versão nova do agente (skills em `latest`) | pergunta de escolha de vídeo: Wan i2v para loop de peça parada (233 s), LTX 2.5 para câmera (660 a 727 s, não segura câmera travada), Mochi para atmosfera (1.310 s, 256 tokens), tirado da §4 da `metodo-dos-workers`; 20 s | 5 centavos (Sonnet US$0,049 pelos tokens) |
| S skill com a direção do Gabriel (main `cf49ad7b`) | ativo preservado → Hunyuan imagem (1,7%); foto realista comum → LTX 2.5; Mochi não economiza CU (0,55 contra 0,16 do Wan, custo segue o tempo, ~1,5 CU/h); texto não reproduz ativo, use imagem de partida; 23 s | 5 centavos (Sonnet US$0,049) |

Achado: o fio de um agente do time não manda `span.model_request_end` ao fluxo principal da sessão (o script só viu os tokens do VEGA). O painel agora lê o custo de tabela de cada fio no fim do turno (`sessions.threads.list`) e grava a linha do agente com o modelo dele (vale para Distilla, Spider e Edwin no time).

### Não testado
- Pedido de peça a um Worker pela Distilla (Oficina GPT, Antigravity, Grok, Colab): o caminho está na skill, não foi pedido nos testes (geraria peça de verdade).
- `--build` (next build) no `conferir-e-publicar.sh`: não rodado (a mudança do teste era só texto).
- Modos `plano` e `polimento` (5 rodadas) e conversa longa: não testados; só `ajuste` e leitura.
- Os 5–6 "alvos pequenos" da conferência do `/guia`: medidos, não olhados.
- Mochi 1, HunyuanVideo 1.5 e LTX 2.5 entraram na §4 da skill `metodo-dos-workers` com a direção do Gabriel, o custo em CU e a lição de prompt, e os arquivos `VIDEOS_ABERTOS.md` e `videos-abertos-conclusoes-para-prompt-lens.md` dela (03/11, testes R e S). Não testado: um pedido de vídeo a esses modelos pela Distilla (roda no Colab, fila de uma T4).
- O cabeçalho da resposta no chat continua "VEGA · MANAGER" também quando quem responde é a Distilla gerenciada (o seletor mostra o nome certo).

## Skills sempre em dia (03/11/2026)
As skills guardam CÓPIAS de MDs do repositório (processo/06, 07, 09, TREINAMENTO do Spider, MAPA_DAS_CONEXOES, integracoes/*). Quando o MD muda, `scripts/camadas/atualizar-skills.mjs` reenvia a skill como versão nova (idempotente por hash; lista de arquivos em `skills-manifesto.json`; timer `skills-das-camadas.timer` na VPS, 10 min). Os quatro agentes (VEGA, Edwin, Spider, Distilla) apontam para a versão `latest` de cada skill (conferido pela API em 03/11/2026 e a cada checagem da conexão `claude-platform`), então a versão nova vale na próxima sessão, sem recriar agente. As conexões `atlas` e `claude-platform` da tela Conexões checam o Atlas (healthz e tools/list) e esta plataforma (agentes, versões do `estado.json`, skills em latest, credencial do Atlas no cofre).


## Auditoria de ponta a ponta (03/11/2026, pedido do Gabriel) — `auditoria.mjs`
Execuções reais, só leitura (exceto a V6), na conta do Fernando, cada uma em sessão própria com teto de US$1. Rodar na VPS: `node auditoria.mjs [caso]`.

| Caso | Observado |
|---|---|
| Atlas direto (MCP) | `tools/list` devolve `pedir_ao_atlas` e `ver_pedido_na_vps`; sem bearer = 401; origem inválida = erro de validação claro; uma consulta (3 usuários) em 10 s por US$0,0047 |
| V1 VEGA → Atlas (dados) | 22 pendentes do grok-machine, mais antigo 01/11 16:12 UTC; notou que o ouvinte divergia do banco |
| V2 VEGA lê MD | respondeu pela cópia dentro da skill (não pelo Atlas): a cópia precisa estar em dia |
| V3 VEGA → Edwin (time) | fio do Edwin criado; ele respondeu as etapas e o VEGA repassou |
| V4 VEGA → Distilla (time) | fio da Distilla criado; devolveu `packages/ui/src/components/primitives/Seletor.tsx` |
| V5 pedido de escrita num projeto que não existe (Doiz) | o Atlas recusou sem gravar nada (validação transacional) e o VEGA perguntou o que fazer |
| V6 escrita real | tarefa criada pelo Atlas, conferida no banco; o VEGA avisou que o projeto estava arquivado |
| E1 Edwin → Atlas | 52 tarefas abertas |
| S1 Spider → Atlas (2 pedidos) | fila sem pedido parado (795 no total: 632 feitos, 163 com erro) e grok-machine líder com 22 de 90 pendentes |
| D1 Distilla lê o repositório montado | mesmo caminho do Seletor, 262 linhas |

Custo: o Atlas custou US$0,0047 a US$0,0768 por pedido (quente x frio: o primeiro pedido depois de um tempo regrava o cache da base, cerca de US$0,03); a soma do Atlas (US$0,1252, 26 chamadas, conta `vega`, purpose `atlas:chat`) bate com o que ele mesmo reportou. A plataforma cobrou cerca de US$0,14 nas 9 sessões (arredondado ao centavo). Sessões abertas fora do painel não entram em `llm_usage`.
Lacunas achadas e entregues ao chat `conexoes-atlas-plataforma`: Atlas e Claude Platform fora da tela /conexoes; checagem do grok-bot dá ok com os bots sem confirmar; skills da plataforma com cópia velha dos MDs; caso antigo aberto na tela /spider. Tarefa de teste `11a6bfbc-4e88-41ff-8b35-1316bb27627b` no projeto teste-maquina-viva (pode apagar).
