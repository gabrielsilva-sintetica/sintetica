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
- Implantações agendadas, avaliador por rubrica (outcomes), cofres e MCP: não criados.
- O Atlas como servidor MCP (em vez de ferramenta customizada): não construído.
- Qualidade em conversas longas e abertas: o VEGA do piloto não carrega a BASE de ~100 mil tokens do VEGA de produção.

## Como rodar (na VPS, pasta `~/camada2-piloto`)
`node setup.mjs` (cria o que falta; `--atualizar` gera versão nova) · `node testar.mjs [sessão]` · `node extras.mjs`. Ambiente: `~/.sintetica/painel-prod.env` e `~/.sintetica/executor-vps.env`.

## Treino v3 (02/11/2026, à noite)
- Esforço do VEGA gerenciado passou de baixo para **médio**, como o `processo/09` §D define para o Vega (agente na versão 3).
- A skill `metodo-do-gabriel` ganhou nova versão com `processo/08` (método do leitor) e `processo/10` (hierarquia e terceirização), além de 06, 07 e 09 (`treino-v2.mjs`).
- Teste E (pedido de proposta comercial longa): respondeu que vai à frota pela camada 1, sem redigir ele mesmo; leu o resumo da skill, não abriu o texto integral do 10. Custo abaixo de US$0,005.
- O conselheiro do agente gerenciado só aceita o modelo (Opus 5.5), sem campo de esforço; o "Opus baixo" do 09 não é configurável ali.
