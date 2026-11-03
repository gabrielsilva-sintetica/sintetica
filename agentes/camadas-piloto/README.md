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
- **Atlas virou servidor MCP** (`atlas-mcp/`, Fly `sintetica-atlas`, `https://sintetica-atlas.fly.dev/mcp`), com bearer no cofre de credenciais da plataforma (`static_bearer`) e no cofre `painel.acessos` (rótulo `atlas-mcp`). Ferramentas MCP: `pedir_ao_atlas` (o contrato da camada 1) e `ver_pedido_na_vps` (só código, sem modelo).
- **Execuções reais**: o Atlas agora grava pelo painel (tarefas, CRM, fila da VPS, frota, blocos do Edwin), pela porta interna da painel-api da VPS. Detalhe das portas em `atlas-mcp/README.md`.
- **VEGA versão 4**: a ferramenta customizada `pedir_a_camada_1` saiu; entrou o servidor MCP `atlas` (`mcp_toolset`, sempre permitido) e o **Edwin no time do VEGA** (`multiagent_20261001`: roster só com o Edwin, agentes inline e workflows desligados, conselheiro Opus 5.5 mantido). Skill `contrato-camada-1` em versão nova (MCP).
- **Edwin gerenciado** (`agent_019L6wSkvfvH79dvtJ2psdHL`, versão 1): Claude Haiku 5.5 esforço médio (processo/09 §D); skills `edwin-gravador` (regras e fluxo, com `docs/integracoes/edwin.md`), `metodo-do-gabriel` e `contrato-camada-1`; memória fixa `edwin-memoria-fixa` montada só leitura; sem repositório montado, só lê skills e memória; toda execução e leitura pelo Atlas (MCP); decisão e conversa com pessoa pelo VEGA (no time do VEGA devolve a ele; sozinho, grava os blocos para a pessoa escolher em `/edwin`).
- **Ambiente `camadas-mcp`**: nuvem, rede limitada, só os servidores MCP declarados (`allow_mcp_servers`), sem pacotes.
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

### Não testado ou não feito
- `pedir_a_frota` (Task Giver, Vega Retro, Grok Machine): construído, **não testado** (criaria um bot de tarefa de verdade).
- `edwin_etapa`: construído, não testado. Execução dos blocos do Edwin pelo botão da página `/edwin`: não mexida (é da tela).
- O VEGA de produção não foi trocado; ligar ao painel fica com o chat vega-edwin-producao.
- O `list_cost` vem arredondado em centavos; o custo fino é o dos tokens e o do Atlas.
- Observado: a CLI do Cursor, no modo pergunta, não roda o `git fetch` que o prompt pede (diz que não rodou); leu o arquivo da cópia da VPS. O `repo_pelo_cursor` de produção usa o mesmo texto.

## Treino v3 (02/11/2026, à noite)
- Esforço do VEGA gerenciado passou de baixo para **médio**, como o `processo/09` §D define para o Vega (agente na versão 3).
- A skill `metodo-do-gabriel` ganhou nova versão com `processo/08` (método do leitor) e `processo/10` (hierarquia e terceirização), além de 06, 07 e 09 (`treino-v2.mjs`).
- Teste E (pedido de proposta comercial longa): respondeu que vai à frota pela camada 1, sem redigir ele mesmo; leu o resumo da skill, não abriu o texto integral do 10. Custo abaixo de US$0,005.
- O conselheiro do agente gerenciado só aceita o modelo (Opus 5.5), sem campo de esforço; o "Opus baixo" do 09 não é configurável ali.
