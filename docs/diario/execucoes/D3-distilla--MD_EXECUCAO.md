# D3 — Distilla, o subagente de front-end do Vega — MD de execução

- **Branch:** `feat/distilla` (worktree `C:\dev\Sintetica-wt\distilla`), aberta de `feat/frota-galaxia` em `aa849d5`.
- **Pedido do Gabriel (2026-10-29, ~23h30–23h55):** fundir o repositório de front-end (`C:\dev\aprendizado_frontend`) no painel e criar o Distilla, já, em paralelo à fila do D1 (T14 de `D1-frota-grok--MD_EXECUCAO.md`): "é uma execução à parte que você vai somar só quando terminar".
- **Decisões dele (fechadas):** pasta com o nome do agente (`agentes/distilla/`); agente próprio na mesma API do Claude do Vega, invocado pelo Vega; o Vega passa o contexto (tokens enxutos) e o Distilla busca no próprio repositório e absorve o contexto do projeto; o útil da BASE do Vega vai para a dele; `toolkits/` vira pacote; o Vega atribui o Distilla aos projetos e ele entra sozinho onde fizer sentido; **polimento 5x** ao fim de cada execução; logo no GPT dentro da identidade; chat do Vega com a **máscara do Vega nas execuções** e o **Distilla aparecendo como subagente**.
- **Regras do fluxo:** três geradores ao mesmo tempo (GPT altíssimo nível, Antigravity médio e código, Grok volume), sempre o mini prompt-lens, ordem pensada, download por link compartilhado e script, Antigravity adiantando por prompt, componente aplicado e utilizável, nenhuma trava de segurança.

## Tópicos
| # | Tópico | Estado |
|---|---|---|
| T1 | Fusão: `git subtree add --prefix=agentes/distilla` do `aprendizado_frontend` (`main` em `150579d`), com histórico | feito (`bb986be`) |
| T2 | Logo: GPT em dois chats paralelos (A funil, B gota), folha da marca em canvas, escolha da A; download pelo link compartilhado (`scripts/pecas/baixar_link_compartilhado.py`, novo); `fonte_quadrada.py --pasta distilla`; vetor `DistillaMarca` | feito |
| T3 | Memórias de aplicação: o Cobaia (`grok-bot-1`, comando `a8efcf74`) gravou 76 documentos em `memorias-distilla` (site da Sintetica e Portal de Parceiros da K2CON); destiladas em `agentes/distilla/memorias/APLICACOES.md` (rodadas, QA, medidas, erros, tempos) | feito |
| T4 | Agente Distilla em `services/agente/src/distilla/`: BASE própria (154 mil caracteres), índice BM25 (320 MDs, 3.812 pedaços), laço por rodada com `entregar_rodada`, polimento 5x, `invocar_distilla` e `atribuir_distilla` no Vega, evento SSE `subagent`, guia do Vega §10; a painel-api grava o bloco `execucoes` no histórico | feito (agente 132/132, teste Rust do acumulador) |
| T5 | `toolkits/` como pacote: `@sintetica/distilla-toolkits` (workspace), comando `npm run distilla:kit -- listar` / `<kit>/<script>` com os kits, as ferramentas de QA e os scripts de peças | feito |
| T6 | Chat do Vega: `ExecucoesDoVega` (máscara animada ao vivo, passos, recolhe no fim) e `SubagenteCard` (emblema do GPT + vetor pingando, modo, 5 rodadas com a lente, passo, texto ao vivo, entregas); conversa reaberta remonta tudo | feito (painel 391/391, build ok) |
| T7 | Antigravity em paralelo (D3b): `DistillaDestilando` animado em código | prompt pronto |
| T8 | Grok Imagine: loop do emblema (depende da fonte publicada) | pendente |
| T9 | Testes, publicação (push na `main`, Fly e Vercel) e conferência no ar | publicado (`main`, Fly e Vercel); cartão e máscara conferidos ao vivo; as 5 rodadas não terminaram porque a **API do Claude bateu o limite de uso do workspace** (volta em 2026-11-01 00:00 UTC, ou antes se o limite subir no Console) |
| T10 | Registros: MDs, memórias, `D1` (T14 feita) | pendente |
| T11 | **Cache das duas APIs (Vega e Distilla)**: histórico e contexto do Distilla em cache (de ~13 mil tokens sem cache por volta para 2–4), scout com TTL de 5 min, renovador da BASE enquanto houver uso (até 3 h), BASE do Vega em três camadas e a do Distilla em duas (deploy que mexe no volátil regrava só o fim), índices na BASE (índice gerado do conhecimento do Distilla, índice do repositório mais fundo), CARTILHA do Distilla, acessos prontos no guia do banco, `npm run cache:atualizar` e a regra "a cada versão" | feito e no ar (Distilla real: 91–100% de leitura do cache) |
| T12 | **Memória por projeto com embeddings**: `painel.memoria` (pgvector 768, busca híbrida e por nome de arquivo, INFRA-D3-001), ferramentas `lembrar`, `memorizar`, `ver_indice_da_memoria` e `ler_por_delegacao` (o Haiku lê e devolve só o necessário) nos dois agentes, memória automática de cada execução do Distilla, regra de economia nos papéis, indexador `npm run memoria:indexar` (3.779 pedaços de 16 projetos; embedding com cota diária do Gemini gratuito, o resto já buscável por palavra) | feito e no ar; embeddings completam nas próximas rodadas do indexador |
| T13 | Chat: quando o ao vivo cai (proxy da Vercel, 5 min) e o turno segue no servidor, a tela mantém o cartão do Distilla e acompanha até a resposta | feito e no ar |
| T14 | Console da Anthropic: limite do workspace Painel A2A (US$ 20/mês) removido a pedido do Gabriel; vale o da organização (US$ 500) e o saldo | feito |

## Histórico
- 2026-10-30 ~04h10: T11–T14 feitos e no ar (deploy único a pedido do Gabriel, que vai testar uma execução na Áurea). O polimento 5x do chat rodava a rodada 3 com cache de 91–100% e foi interrompido pelo deploy, como ele pediu ("nessa vez só um polimento").
- 2026-10-30 ~00h25: primeira execução real no painel publicado: atribuição ao `painel-a2a`, cartão "Polimento 5x · destilando" com a rodada 1 em andamento, buscas e leituras ao vivo, cache em 86–88%. Na rodada 1 a API respondeu 400 "workspace API usage limits" (o Vega inteiro parou junto). Corrigido o aviso: agora diz o motivo e quando volta. Gasto da conversa de teste: US$ 2,24.
- 2026-10-30 ~00h15: T3–T6 feitos; `main` juntada (sem conflito); deploy do Fly e push.
- 2026-10-29 ~23h55: T1 e T2 feitos; pedido ao Cobaia enviado; prompt D3b do Antigravity escrito.
