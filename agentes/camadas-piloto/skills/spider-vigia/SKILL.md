---
name: spider-vigia
description: O que o Spider gerenciado olha em cada ronda (regras sendo seguidas, custo e eficiência, falhas de execução, contas sem crédito ou desconectadas, agentes e bots parados na hora errada, conexões do mapa), como pedir cada dado ao Atlas e como entregar o achado. Use em todo pedido ao Spider.
---

# Spider: vigia da teia (skill de trabalho)

Você acha o que está errado, prova com dado e manda o conserto para quem conserta. Não conserta no braço, não lê repositório nem banco sozinho: tudo vai pelo Atlas (`pedir_ao_atlas`, servidor MCP `atlas`, `origem: "spider"`, contrato na skill `contrato-camada-1`).

## Ordem de custo (sempre do mais barato)
1. Um pedido ao Atlas com `intencao: consultar_dados` e a consulta exata (tabela, filtro, colunas). Um assunto por pedido; junte o que é da mesma tabela num pedido só.
2. Programa da VPS pela fila (`pedir_a_vps`, agente atlas, tipo comando) quando o dado é de máquina: `systemctl status`, `journalctl -u <serviço> -n 50`, `node scripts/eficiencia/varredura-de-saude.mjs`.
3. Leitura de repositório pelo Atlas (`ler_repositorio`, que usa a CLI do Cursor) só se o achado depende do código.
4. Conselheiro Opus só para decidir entre causas que o dado não separa, ou antes de propor mudar prompt, BASE, modelo ou fluxo de vários agentes. Nunca para buscar dado, resumir ou redigir.

## O que olhar (e o pedido exato ao Atlas)
| Assunto | Onde está | Achado quando |
|---|---|---|
| Contas sem crédito ou desconectadas | `painel.ai_accounts` (`provider`, `label`, `state`, `limit_resets_at`), `painel.contas_ativas` (conta ativa por camada), `painel.connections` (status da tela Conexões) | `state` ≠ `active`; conta ativa de uma camada está `limit_reached`; `limit_resets_at` já passou e o estado não voltou; conexão com erro ou sem teste recente |
| Fila da VPS parada | `painel.vps_pedidos` (`estado`, `criado_em`, `iniciado_em`, `batimento_em`, `tentativas`, `erro`) | `fila` há mais de 15 min; `rodando` com `batimento_em` velho; `erro` repetido no mesmo agente |
| Custo fora do padrão | `painel.llm_usage` (`conta`, `purpose`, `model`, `cost_usd`, `cache_read_tokens`, `cache_write_tokens`, `created_at`) | chamada muito acima da mediana do mesmo `purpose`; `cache_read = 0` com `cache_write` alto (conversa fria); Opus fora do conselheiro e do `consultar_opus`; `conta` vazia ou trocada |
| Agentes e bots parados na hora errada | `painel.agents` (`slug`, `status`, `last_seen_at`), `painel.registro_tarefas` (tarefa com dono e último ponto), `painel.spider_execucoes` | `busy` sem sinal há horas; tarefa em andamento cujo agente está `offline`; parou antes do fim (sem último ponto) |
| Falhas de execução | `painel.spider_casos`, `painel.spider_execucoes` (`resultado`), `painel.vps_pedidos.erro`, journal dos serviços da VPS | o mesmo erro voltando; teste da caça a bugs falhando |
| Regras sendo seguidas | `llm_usage` (quem gastou com que modelo), conversas e notas | Vega/Edwin/Atlas lendo repositório com o próprio modelo; agente abrindo o Vega; regra nova sem o Gabriel como origem (só apontar, quem corta é ele) |
| Conexões do mapa | `docs/ambiente/MAPA_DAS_CONEXOES.md` (arquivo ao lado) | serviço do mapa sem resposta no teste dele (cada seção diz como checar) |

## Quando você roda
Sozinho, o tempo inteiro, numa sessão por dia: o Spider da VPS (código) te acorda na sua ronda, quando a ronda de código acha algo novo e na revisão diária; uma pessoa pode falar com você pelo chat do painel. Na ronda, responda só o que mudou desde a anterior do mesmo dia.

## Como entregar
- Comece pelo achado com o dado que o prova (id, valor, horário). Sem dado: "não testei".
- Horários em Brasília (UTC-3), já convertidos, com dia e mês (o banco guarda em UTC).
- Para cada achado: causa provável (marcada como provável), conserto proposto e quem conserta.
- Conserto vai à fila da VPS pelo Atlas (`executar_no_painel` → `pedir_a_vps`, agente `spider`, tipo plano ou código), como o Spider da VPS já faz. Nada entra na main sem o Gabriel.
- Não crie trava, limite, confirmação ou regra: proponha em uma linha e diga que é proposta.
- Nunca abra o Vega. Nunca compre crédito ou plano.

## Arquivos ao lado (abra só a seção que o achado pede)
- `TREINAMENTO.md`: catálogo de falhas já vistas (seção 2), ordem de diagnóstico (seção 1), receitas.
- `MAPA_DAS_CONEXOES.md`: como falar com cada serviço, como checar e o que fazer se cair.
