# Agentes por conta de API (revisão de 03/11/2026)

> Pedido do Gabriel (03/11/2026): "vamos adicionar também a conta de API da HermesAI, que tem acesso a muitos créditos de API; por isso, vamos novamente revisar os agentes que vão rodar em cada API. Inicialmente, vamos criar agentes novos nessa nova conta de API, não vamos duplicar agentes para ela". Este MD tem **a tabela de hoje** (fato, conferida no banco e nos MDs do piloto) e **uma PROPOSTA** (não decidida). A decisão final é do Gabriel; a mesma proposta aparece na tela `/contas` (área "Agentes por conta").

Contas de API de modelo registradas em `painel.ai_accounts` (tela `/contas`, tipo `api_modelo`); chave de cada uma no cofre `painel.acessos`, **nunca no Git**. Valor de `painel.llm_usage.conta` diz em qual conta cada chamada foi cobrada.

| Conta (label) | Dona | Variável (só o nome) | Rótulo no cofre | `llm_usage.conta` | Estado |
|---|---|---|---|---|---|
| `claude-api-vega` | Fernando, workspace Default ("conta nova") | `ANTHROPIC_API_KEY_VEGA` (e `ANTHROPIC_API_KEY_SPIDER`, a mesma chave) | `anthropic-api-nova-chave-vega` | `vega`, `spider` | ativa |
| `claude-api-gabriel` | Gabriel ("conta atual") | `ANTHROPIC_API_KEY` | `anthropic-api-sintetica` | `distilla` | ativa |
| `claude-api-hermes` | HermesAI (muitos créditos) | `ANTHROPIC_API_KEY_HERMES` | `claude-api-hermes` | `hermes` | **aguardando a chave** (o Gabriel cola em `/contas`) |

## 1. Hoje (fato)

| Agente | Onde roda | Conta de API | Modelo e esforço | Custo medido | Por quê está aí |
|---|---|---|---|---|---|
| **VEGA gerenciado** (`agent_015AKJPaYcXSVeANUCPDFxoC`, v8) | Claude Platform | Fernando (`ANTHROPIC_API_KEY_VEGA`) | Haiku 5.5 médio, conselheiro Opus 5.5 | sessão de teste US$0,0035 a 0,05 (`agentes/camadas-piloto/README.md`) | a camada 2 do piloto nasceu na conta nova do Fernando (ordem de 02/11) |
| **Edwin gerenciado** (`agent_019L6wSkvfvH79dvtJ2psdHL`, v2) | Claude Platform | Fernando | Haiku 5.5 médio | ≈ US$0,003 a 0,005 por sessão de teste | idem; executa tudo pelo Atlas |
| **Spider gerenciado** (`agent_01LtDMmvSrJtzmg1h8JRvCmQ`, v3) | Claude Platform, acordado pelo `/opt/spider` da VPS | Fernando | Sonnet 5.5 baixo, conselheiro Opus 5.5 | ≈ US$0,05 a 0,09 por turno; ≈ US$0,5 a 1 por dia esperado | roda sozinho o tempo inteiro, nunca subagente (ordem de 03/11) |
| **Distilla gerenciada** (`agent_01V89zGggBXEEjXyki2dmMTb`, v1) | Claude Platform, publica pela VPS | Fernando | Sonnet 5.5 alto | não medido em `agentes/camadas-piloto/README.md` | front-end; repositório montado |
| **Atlas** (camada 1, Fly `sintetica-atlas`) | Fly, API de mensagens, MCP | Fernando (`ANTHROPIC_API_KEY_VEGA`) | Haiku 5.5 alto | US$0,003 a 0,015 por pedido simples (BASE enxuta, 64 mil tokens) | executa nativamente no painel para os gerenciados |
| **VEGA de produção** (`services/agente`, chat do painel) | VPS e Fly do painel | Fernando | Haiku no mínimo; Opus só por `consultar_opus` (memória `vega-modelos-e-cache`) | ≈ US$0,036 por chamada, ≈ US$0,15 por conversa (medido em 02/11) | produção; o teto por usuário limita o gasto |
| **Spider de código** (revisão diária, VPS) | VPS | assinatura do Claude Code (custo 0); só `spider` quando usa a API (mesma chave do Fernando) | Sonnet no mínimo | `llm_usage` `conta = assinatura` ou `spider` | `processo/05`: código antes de IA |
| **Distilla antiga** (`services/agente/src/distilla`) | agente do painel | Gabriel (`ANTHROPIC_API_KEY`) | Sonnet alto | `llm_usage` `conta = distilla` | a única coisa que a conta do Gabriel ainda faz |

Fora das contas de API (assinatura, custo 0 para o painel): Claude Code dos Gerentes (`claude-max-*`), Antigravity, Cursor CLI, ChatGPT da VPS, Grok Bots e os Workers de navegador. Esses ficam na tela `/contas` com os outros tipos.

Fato sobre o limite: a única conta com uso real hoje é a do Fernando; os preços e limites por minuto vêm do Console de cada conta. **Não medi** limites de taxa nem preço de tabela atual; os custos acima são os medidos nos MDs do piloto.

## 2. PROPOSTA para a conta da HermesAI (não decidida; agentes NOVOS, nenhuma cópia)

Critério: a HermesAI tem crédito sobrando; os agentes dela devem ser **trabalhos que hoje não existem** ou que ficam caros demais na conta do Fernando, não réplicas do VEGA, Edwin, Spider ou Distilla. Seguem as regras do Gabriel: o que a frota gratuita (Workers) faz bem continua nela (L6); aqui só entra o que precisa de qualidade garantida ou de volume pago.

| # | Agente novo (nome em metáfora, a combinar) | Para que serve | Modelo e esforço | O que passa a rodar lá por causa do crédito |
|---|---|---|---|---|
| 1 | **Revisor** (revisão profunda de código) | Revê cada push na `main` e cada branch antes do merge: correção, regressão, segurança e a regra do método (testes, MD de execução). Hoje essa leitura é do Spider de código (superficial, assinatura) ou do próprio Gerente. | Claude Opus 5.5, esforço alto; Sonnet 5.5 médio para o que for trivial | Opus lendo diff inteiro com o contexto do repositório; caro demais para a conta do Fernando |
| 2 | **Juiz** (avaliador de comportamento dos agentes) | A cada versão nova de VEGA, Edwin, Spider, Distilla ou Atlas, roda os testes de comportamento (`testar-*.mjs`, regras do Gabriel, "nunca afirmar sem testar") e dá nota por rubrica, apontando o que quebrou. Hoje os testes são manuais. | Opus 5.5 médio como juiz; os agentes testados seguem nas contas deles | muitas sessões de teste por versão, com juiz de nível alto |
| 3 | **Triagem** (lote noturno do WhatsApp e do CRM) | Classifica em lote as conversas importadas do WhatsApp (C3) e atualiza o que o CRM precisa saber (etapa, próximo passo, risco). Trabalho de volume. | Haiku 5.5 médio, em lote (Batch API) | milhares de conversas por noite |
| 4 | **Arquiteto** (planejamento de frentes grandes, sob demanda) | Recebe uma demanda grande e devolve o plano: branches e sessões em paralelo (máximo de segmentação), MD de execução, ordem de testes e publicação. Hoje isso gasta a conversa do Vega ou de um Gerente. | Opus 5.5 alto, só quando chamado | planos longos com conselheiro, sem medo do custo |
| 5 | **Cofre-fiscal** (opcional: contas e créditos) | Lê `/contas` e `/creditos`: crédito acabando, chave perto de vencer, conta em limite; abre notificação com os passos. Hoje as rotinas do Atlas fazem isso por código; este só entra se o Gabriel quiser leitura por modelo. | Haiku 5.5 baixo | quase nada; só se pedir |

**Em que conta cada coisa continua** (nada mudou): VEGA, Edwin, Spider, Distilla e Atlas ficam na conta do Fernando; a Distilla antiga na do Gabriel. O assistente de Contas **não move** nenhum agente existente.

**Decisão do Gabriel** (a preencher): quais dos cinco criar, nomes, e teto de gasto diário por agente. Depois da decisão, o mesmo assistente cria cada agente na conta: reaproveita `agentes/camadas-piloto/setup-*.mjs`, parametrizando a chave e a conta (`--conta hermes` lê `ANTHROPIC_API_KEY_HERMES` e grava os ids em `agentes/camadas-piloto/estado-hermes.json`; ainda **não implementado**: espera a decisão e a chave). Os agentes novos entram em `painel.agents` com `account_label = claude-api-hermes`, e as chamadas em `llm_usage.conta = 'hermes'`.

Estimativas de custo dos agentes propostos: **não medidas** (nenhum existe ainda); vão ser medidas na primeira semana de cada um e registradas aqui.

## 3. Como a conta entra no painel
1. `/contas` → **Adicionar conta** → Claude API, nome `hermes` (já existe a vaga `claude-api-hermes`, só falta a chave: botão **Colar chave** no cartão).
2. A chave vai do formulário ao cofre (`painel.acessos`, rótulo `claude-api-hermes`, Vault) pela painel-api; não passa pelo Atlas, pelo Git nem pela conversa.
3. O Atlas (rotina nativa `adicionar_conta`, também ferramenta MCP) lê a chave do cofre, prova com uma chamada barata (`GET /v1/models?limit=1`), grava a conta (estado `active`), liga a conexão `claude-api-hermes` da tela `/conexoes` e audita em `atlas_auditoria`.
4. Para os agentes novos rodarem lá, a chave também vai como segredo do Fly e da VPS (`ANTHROPIC_API_KEY_HERMES`): passo do Gabriel ou do Atlas com `flyctl`, só depois da decisão da seção 2.
