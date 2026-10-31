# CC — Central de Comando: hierarquia viva e métricas de eficiência (MD de execução)

```
Branch:   claude/central-de-comando-c16b94   (worktree central-de-comando-c16b94)
Chat:     "Central de Comando: hierarquia viva e métricas" (R12: o nome bate com o trabalho)
Aberto:   2026-10-30, pedido do Gabriel via painel-clientes-crm (local_e41e077b → esta sessão)
Dono:     Gabriel Silva
```

## RETOMADA (leia isto primeiro)
- **Estado:** ato 1. MD criado, leitura de processo/, Manual de Bordo, `/comando` atual, API e CLI feita. Proposta de organização abaixo.
- **Próximo ato:** T1 migration `central` (tabelas + `central_resumo` + `central_amostrar`) → T2 rota `GET /central` na painel-api → T3 CLI `a2a central` → T4 rotinas dos Grok Machines → T5 front → T6 testes, merge, push, deploy, captura → T7 READMEs e memória.
- **Ler:** `processo/00_INDICE.md`, `04_RITUAL_DE_SESSAO.md`, `docs/integracoes/manual-de-bordo.md`, `apps/painel/features/comando/`, `apps/painel/app/(painel)/comando/page.tsx`, `services/painel-api/src/rotas/metricas.rs` (molde), `agentes/grokbot/rotinas/`.
- **Touch:** `apps/painel/features/comando/**`, `apps/painel/app/(painel)/comando/page.tsx` e CSS próprio da central, `supabase/migrations/2026103xx_painel_central.sql` (nova, aditiva), `services/painel-api/src/rotas/central.rs` (novo) e uma linha em `rotas/mod.rs`, `agentes/grokbot/cli/src/comandos-central.js` (novo) e registro no `bin/a2a.js`, `agentes/grokbot/rotinas/central_*.md` (novos), READMEs das pastas tocadas, `docs/memorias/`.
- **Do not touch:** galáxia e frota (`features/agentes/frota`, `features/inicio`), Edwin, CRM agêntico, `processo/05_METODO_DE_EFICIENCIA.md` e as funções `eficiencia_relatorio`, `saude_*`, `spider_teia`, `drive_arquivos` (são do chat "Método de eficiência"; a central só **lê** delas, se existirem).
- **Regras do pedido:** R10 e R13 (nenhuma trava, regra ou confirmação nova), sem subagentes, nenhuma compra, só dizer pronto o que estiver no ar e conferido com captura, componente nunca órfão, sem select nativo (Seletor do `packages/ui`).

## Pedido (resumo fiel)
1. Reorganizar `/comando` de forma lógica e viva: agentes pela hierarquia (Sol, Diretores, Gerentes, Indústrias, Workers, Especialistas), métricas de eficiência e velocidade (custo e cache do Vega, latência por Diretor e ferramenta, saúde, rotinas, fila de comandos, cotas), aproveitando todas as conexões que já existem.
2. Deixá-la viva por terceirização: tarefas recorrentes entregues aos Grok Machines (pelo `a2a` e pela fila `commands`) que atualizam a central e outras partes do painel sem gastar IA do Vega. O código e os Grok Bots fazem; o Vega só decide.
3. Feito quando: central nova no ar, conferida, com métricas reais e ao menos duas atualizações automáticas feitas por Grok Machine/código funcionando.

## Diagnóstico da página atual (`/comando`, features/comando)
- Lista **plana** de todos os agentes (sem camada), execuções ativas, fila de decisão, custo do dia e feed ao vivo. Não mostra camada, latência, cache, rotinas, cotas, saúde, nem de onde vêm as atualizações.
- Os dados da frota por camada já existem (`GET fleet` → `AgenteDaFrota.camada`, `execucao`, `ultimaMensagem`), a velocidade já existe (`GET metrics/speed`), custo por dia já existe (`GET usage?group=day`), rotinas (`GET routines`), contas (`GET accounts`), comandos (`GET commands`). Falta **a latência por Diretor**, **o cache e as chamadas frias por dia e por modelo**, **a fila por estado e idade**, **a série no tempo** (não há histórico de nada: só o agora) e **o registro do que roda sozinho**.

## Desenho da nova página (proposta, implementada em T5)
Ordem de cima para baixo, uma pergunta por seção (cada uma com rótulo `[NN · Nome]` do padrão da casa):
0. **Faixa de estado** (herói enxuto): título, chip do fluxo ao vivo, chip de saúde ("sem achados" ou "N achados"), "atualizado há X" e o placar de 5 números: custo do dia, cache, agentes online/total, fila de comandos, decisões pendentes.
1. **[01 · Decisões]** só aparece com pendência (o aval vem primeiro). Sem pendência, vira uma linha no placar.
2. **[02 · Hierarquia]** "A cadeia de comando": uma faixa por camada, na ordem Sol → Diretores → Gerentes → Indústrias → Workers, e os Especialistas ao lado (fora da hierarquia). Cada faixa: nome da camada (do Manual de Bordo, com a narrativa), contagem online/trabalhando/offline, **latência mediana** (Diretores: do pedido ao concluído; as outras: tempo desde o último sinal) e os cartões dos agentes (ícone, nome, estado, o que executa agora, "visto há X"). Clique no agente abre a conversa/ficha da galáxia (`/agentes`).
3. **[03 · Eficiência]** grade de painéis: custo e cache do Vega (7 dias, chamadas frias, modelos), latência por Diretor e por ferramenta (p50 e p90), velocidade de entrega (lead time, ritmo por dia), fila de comandos (por estado, mais antigo parado), rotinas do Vega (próxima, última, status), cotas das contas (ativa/limite/volta quando).
4. **[04 · Rodando sozinho]** as tarefas recorrentes terceirizadas: nome, quem executa (Grok Machine ou código), de quanto em quanto tempo, última vez (há X, com sucesso ou erro), próxima, e o resumo do último resultado. Mais a **nota do dia** escrita pelo Grok Machine.
5. **[05 · Execuções e ao vivo]** execuções ativas e o feed de eventos (o que já existia, mantido).
Celular: as faixas empilham, os painéis viram coluna única.

## Terceirização (desenho)
- **Tabelas novas** (aditivas): `painel.central_pulsos` (uma linha por tarefa recorrente: slug, título, descrição, executor, intervalo, última e próxima execução, estado, resumo, dados) e `painel.central_amostras` (série no tempo: instante, métrica, chave, valor).
- **Função SQL `painel.central_amostrar()`**: SQL puro, sem IA. Mede o agora (fila por estado, idade do comando mais antigo parado, agentes por camada e estado, latência p50 por Diretor em 24 h, custo e cache do dia no `llm_usage`, rotinas atrasadas) e grava as amostras e o pulso. **`central_resumo(dias)`** devolve tudo à tela de uma vez (o que é do agora calcula na hora; o histórico vem das amostras).
- **CLI `a2a central`** (`amostrar`, `ver`, `nota`): chama as funções por RPC, como o resto do CLI. Quem agenda é o **Grok Machine** (rotina `central_*.md`, comando pronto pela fila). O Grok Machine só gasta IA na **nota do dia** (a cota dele, não a do Vega); a amostra é código.
- O Vega ganha só a leitura (a ferramenta `ver_frota` e afins continuam; a central lê as mesmas tabelas).
- **Integração com o chat "Método de eficiência"** (sem duplicar): `central_resumo` chama `saude_varredura()` e `spider_teia()` **se existirem** (`to_regprocedure`) e só embute o resultado; nada é recriado aqui.

## Tópicos (marcar a cada conclusão)
| # | Tópico | Estado |
|---|---|---|
| T0 | Ato 1: MD, leitura, proposta | **feito** |
| T1 | Migration `20261030310000_painel_central_de_comando.sql` + `supabase/tests/central.sql` | **feito local** (central.sql ok; `verifica.sql` ajustado: 47 tabelas, 46 com RLS, 3 funções novas; ainda falham `service_role_so_executa` e `gatilhos_de_aviso_15` por funções/gatilhos de outras branches (Propostas, CRM agêntico), não da central). Não aplicada em produção |
| T2 | Rota `GET /v1/painel/central` e `/v1/interno/central` (`rotas/central.rs`) + `tests/central.rs` | **feito local** (1 teste de integração passou) |
| T3 | CLI `a2a central amostrar|ver|nota|pulso` (`comandos-central.js`) + 4 testes e mock | **feito** (73 testes do CLI passam) |
| T4 | Rotinas `central_amostra.md` (cron por código, instalado e vigiado pelo Grok Machine) e `central_nota_do_dia.md` (Grok, a cada 4 h) | **feito (texto)**; comandos prontos ao Grok Machine depois do deploy |
| T5 | Front: `features/comando/` (central.ts, Hierarquia, PainelDeEficiencia, RodandoSozinho, CSS) e `comando/page.tsx` reescrita | **escrito**; falta typecheck, teste de unidade e conferir no ar |
| T6 | Testes da branch, merge, push, deploy (backend muda), captura no ar | pendente |
| T7 | READMEs e memória `docs/memorias/` | pendente |

## Registro de execução
- 30/10: MD criado; leituras feitas; proposta escrita. Alinhando com o chat "Método de eficiência" (`local_c1a69997`) o que a central lê.
