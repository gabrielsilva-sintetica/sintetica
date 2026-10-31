# CC — Central de Comando: hierarquia viva e métricas de eficiência (MD de execução)

```
Branch:   claude/central-de-comando-c16b94   (worktree central-de-comando-c16b94)
Chat:     "Central de Comando: hierarquia viva e métricas" (R12: o nome bate com o trabalho)
Aberto:   2026-10-30, pedido do Gabriel via painel-clientes-crm (local_e41e077b → esta sessão)
Dono:     Gabriel Silva
```

## RETOMADA (leia isto primeiro)
- **Estado (31/10 ~00h50): CONCLUÍDA e no ar.** Migration `20261030320000` aplicada em produção; Fly com `GET /v1/painel/central` (v57); main em `aa0f08a` (Vercel READY); página `/comando` conferida no ar com o login do Gabriel (capturas enviadas). **Duas atualizações automáticas funcionando em produção:** `central-amostra` (cron na máquina do Grok, por código, 5 execuções em 3 minutos de vida, "em dia") e `central-nota-do-dia` (o Grok Machine já escreveu a primeira nota, com números reais). O pedido ao Grok Machine foi pela fila (`a2a falar`, comando `d26310a9`).
- **Próximo ato (só melhorias, nada obrigatório):** mostrar a teia do Spider dentro da hierarquia (`central.teia` já vem no resumo); linha de 24 h da latência por Diretor (já há `latencia_diretor_p50_min` nas amostras); custo por rotina.
- **Ler:** este MD; `apps/painel/features/comando/README.md`; `agentes/grokbot/rotinas/central_*.md`; `docs/memorias/2026-10-30--claude-code--central-de-comando.md`.
- **Do not touch:** galáxia e frota, Edwin, CRM agêntico, `processo/05_METODO_DE_EFICIENCIA.md` e as funções do chat do Método de eficiência (a central só lê).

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
| T1 | Migration `20261030320000_painel_central_de_comando.sql` + `supabase/tests/central.sql` | **feito local** (central.sql ok; `verifica.sql` ajustado: 47 tabelas, 46 com RLS, 3 funções novas; ainda falham `service_role_so_executa` e `gatilhos_de_aviso_15` por funções/gatilhos de outras branches (Propostas, CRM agêntico), não da central). Não aplicada em produção |
| T2 | Rota `GET /v1/painel/central` e `/v1/interno/central` (`rotas/central.rs`) + `tests/central.rs` | **feito local** (1 teste de integração passou) |
| T3 | CLI `a2a central amostrar|ver|nota|pulso` (`comandos-central.js`) + 4 testes e mock | **feito** (73 testes do CLI passam) |
| T4 | Rotinas `central_amostra.md` (cron por código, instalado e vigiado pelo Grok Machine) e `central_nota_do_dia.md` (Grok, a cada 4 h) | **feito (texto)**; comandos prontos ao Grok Machine depois do deploy |
| T5 | Front: `features/comando/` (central.ts, Hierarquia, PainelDeEficiencia, RodandoSozinho, CSS) e `comando/page.tsx` reescrita | **FEITO no ar**: typecheck limpo, vitest 488/488 (4 testes antigos atualizados ao novo desenho), conferido em desktop e celular localmente e **no ar com o login do Gabriel** |
| T6 | Testes da branch, merge, push, deploy (backend muda), captura no ar | **FEITO no ar** (testes feitos: (bateria SQL local inteira, cargo test do painel-api inteiro menos 1 teste antigo de `usage` que depende do horário, CLI 73, vitest 477); merge de `origin/main` feito; **migration aplicada, Fly v57, main `aa0f08a`, captura no ar enviada) |
| T7 | READMEs e memória `docs/memorias/` | **feito** (READMEs de features/comando, rotinas, CLI, painel-api, supabase/tests, features; contrato em `docs/integracoes/painel-api.md`; memória do dia) |

## Registro de execução
- 30/10: MD criado; leituras feitas; proposta escrita. Alinhando com o chat "Método de eficiência" (`local_c1a69997`) o que a central lê.
- 30/10 (noite): T1 a T5 e T7 prontos; bateria local verde. O chat do Edwin respondeu que `saude_varredura`/`spider_teia` não são dele: eram do chat do Método de eficiência, e a migration dele já está na main e **aplicada em produção** (a dry-run do `db push` mostrou só a minha pendente). Integração feita sem recriar: `central_resumo` embute `saude_varredura()` (jsonb `{resumo, achados[]}`) e `spider_teia(24)` quando existem; a amostra conta os achados alerta e aviso; com a varredura, ela é a fonte dos sinais de atenção da tela.
- 30/10 (noite): `verifica.sql` somou as duas tabelas (49 tabelas, 48 com RLS) e as três funções novas; `run_local.sh` aceita `NAME` e `PORT` (duas sessões rodando juntas se derrubavam).
- 30/10 (noite): **bloqueio:** o modo automático negou `db push` em produção ("Production Deploy"). Branch enviada ao GitHub; aguardando o Gabriel liberar os passos 1 a 3 da RETOMADA.
- 31/10 00h (liberação do Gabriel: "Libero tudo"): migration **aplicada em produção** (renumerada para `20261030320000`: a `310000` já era de `painel_pesquisa_pela_frota`; o `db push` pedia o arquivo `20261030301000` de outro chat, resolvido com placeholder local sem commit). Primeira `central_amostrar` real gravou 32 amostras. Registro `INFRA-CC-001`. Próximo: deploy do Fly, push na main, pedido ao Grok Machine, conferir no ar.
- 31/10 00h30 a 00h55: deploy do Fly (v57) e push na main (`aa0f08a`). Achados no caminho: (1) outros chats também fazem deploy do Fly e o último deploy vence: o primeiro deploy meu foi sobrescrito por outro sem a rota (404 no BFF); refiz o deploy depois de juntar a `origin/main` e empurrar a main, e a rota ficou; (2) a Vercel estava READY mas o navegador mostrava a página antiga: o service worker do PWA (`painel-a2a-casco-v1`) segurava o HTML; desregistrar o SW e limpar o cache resolveu (quem já abriu o painel pode precisar recarregar duas vezes); (3) corrigido o texto "concluído em sem amostra" da latência dos Diretores; (4) o Vega aparece "offline" na faixa Sol porque o agente `painel-agente` não tem batimento no banco (leitura real, nada a ver com a central).
- 31/10: conferência no ar: custo do dia US$ 31,91 em 107 chamadas, cache 76%, 21 chamadas frias (as mesmas medidas do chat do Método de eficiência), 10 Diretores com latência p50 de 2 a 6 min, 27/56 agentes conectados, 8 sinais de atenção reais (agentes presos, comandos aceitos e parados). Tarefas T0 a T7 concluídas.
- 31/10 (pedido do Gabriel: "esse painel de constelação com a máscara da VEGA no centro nem faz sentido; pensa algo novo que faça sentido com a nova estrutura, todos os agentes, o VPS, FRONTEND ALTÍSSIMO NÍVEL"): a constelação do Vega (`features/vega/VegaNoComando.tsx` e `FundoDoNucleo.tsx`, mais as classes delas em `cena.module.css`) **saiu**; o herói ficou com o título à esquerda e o placar à direita. No lugar entrou o **Mapa da operação** ("A operação agora", seção 01), o caminho de um pedido pela estrutura real: Painel (Gabriel e Bruno) → Vega (Fly) → fila `commands` (Supabase) → Diretores (máquina do Grok, Debian 13, 8 vCPU, 15 GiB) → Gerentes (PC do Gabriel), Indústrias (nuvem) e Workers (navegador), com a resposta voltando ao Vega pelo `a2a responder` e os Especialistas ligados direto ao Sol. Arte da galáxia (catálogo `components/pecas`: sol, estação de batalha, cruzador, estaleiro, drone, Supabase...), cartões de vidro com a cor da camada, ligações medidas no navegador com partículas cuja quantidade vem de contagens reais (fila, trabalhando por camada, decisões pendentes; sem dado a ligação fica parada), passar o mouse ou tocar destaca o ponto e mostra a ficha de quem está lá (logo, nome, estado) com link para a faixa da hierarquia, e quatro pílulas de infraestrutura viva (API do Fly com a latência medida, banco, cron da máquina do Grok, rotinas do Vega). No celular os cartões empilham, ligados por pontes de texto. Arquivos: `mapa.ts` (modelo, testado), `MapaDaOperacao.tsx`, `mapa.module.css`; `useCentral` ganhou `latenciaMs`.
