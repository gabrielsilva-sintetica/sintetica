# Aranhas só com log e conexão reais, e o reorganizado nas visualizações (03/11/2026)

Ordem do Gabriel: "na visualização das Spiders, tanto na página dela quanto no Universo, garanta que toda aranha que aparece de fato tem log, conexão, etc; e garanta a conexão de tudo que reorganizamos com as visualizações criativas de cada página".

## O que ficou no ar (main)
- `painel-api`: `GET /v1/painel/spider/execucoes` (log do Spider) e `GET /v1/painel/spider/reorganizado` (contas_ativas, registro_tarefas abertas, custo por conta de 7 dias). Compiladas e reiniciadas na VPS; testadas por HTTP real.
- `apps/painel/features/spider/aranhas/`: `ligacoes.ts` (log + conexão de cada aranha; sem os dois, não existe), `reorganizado.ts` (selo vivo: gerenciado dormindo/trabalhando/degradado, Atlas pela conexão `atlas`, contas do Grok com "sem créditos até <data>"), `useBaseDasLigacoes.ts`. Mapa, `/universo` e galáxia usam o mesmo módulo.
- Inspetor do mapa e cartões da galáxia mostram: o que é e por quê, último log (hora e texto reais), conexão com link (`/agentes?agente=<slug>`, `/conexoes?busca=<slug>`) e próximo passo. O Spider gerenciado e o Atlas viraram aranhas de agente reais (log = `spider_execucoes` tipo `gerenciado`, conexão `claude-platform`/`atlas`).
- Galáxia: agentes do painel (gerenciados, Atlas, agente do Vega) passam a existir como luas (sede; especialistas Spider e Distilla para as versões gerenciadas); cartão do Vega junta Claude Platform, Atlas, contas, custo e registro de tarefas; `/comando` (Hierarquia) e `/agentes` (cartão) com o selo vivo.
- Trava: `tests/unit/spider-ligacoes.test.ts` (dado real em `tests/fixtures/spider-producao-2026-11-03.json`) e `scripts/spider/aranhas-ao-vivo.sh` (instantâneo vivo, na VPS).

## Números da auditoria (produção, 03/11/2026)
Antes: 31 casos abertos viravam 31 aranhas, mas **30 de 31 paravam no corpo do Vega por omissão** (o alvo do caso era `llm_usage`, `<uuid>` de comando, `papeis.ts#MANAGER`...), só 1 tinha o agente certo; 11 aranhas de agente (nenhuma do Spider gerenciado nem do Atlas); 3 programas em casa, 1 deles (capacidade) sem nenhum registro; nada checava log ou conexão.
Depois: 31 de 31 casos com aranha ligada a log e conexão reais (17 no Vega pela conexão `anthropic-vega`/`grok-bot`, 10 em agentes, 3 na sede, 1 em serviço), 13 de agente (inclui Spider gerenciado e Atlas), 3 programas em casa com log, Spider mestre = 48; 1 sem aranha (programa `capacidade`: não há entrada real no banco).

## O que não está feito / não foi testado
- `/vms` e `/workers`: as sessões catalogo-workers-vms e secao-contas-atlas estão mexendo nessas telas; não toquei. A galáxia não tem arte para Atlas e Claude Platform como estações de serviço (o catálogo de peças não tem): eles entram como luas e no cartão do Vega.
- Registro de tarefas: a tabela está vazia hoje; o código mostra "nenhuma aberta agora" e passa a mostrar sozinho quando houver linhas.
- Galáxia e Universo: testados por testes de unidade e pelo mapa embutido; a galáxia com a frota real não foi vista na tela (precisa de login).
