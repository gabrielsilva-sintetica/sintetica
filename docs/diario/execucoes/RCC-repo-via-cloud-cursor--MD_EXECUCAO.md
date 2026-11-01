# Repositório via Cloud Cursor e Origin — MD de execução

```
Criado em:  2026-10-31, pelo chat "Repositório via Cloud Cursor e Origin" (worktree repo-via-cloud-cursor-385880,
            branch claude/repo-via-cloud-cursor-385880), sessão filha do chat de controle do painel
Pedido:     regra nova do Gabriel (31/10): toda operação de repositório (busca, leitura, reorganização, merge, commit,
            push, leitura de contexto do Distilla, do Edwin, do Vega, de Diretores e Gerentes) vai pelo Cloud Cursor
            (CLI/API, o ideal para os agentes do painel) ou pelo Origin (fluxo de navegador), sempre que possível.
Contas:     cursor-2 (Grok da Sintetica Solutions, 4x, PRIORITÁRIA) e cursor-1 (SuperGrok do Gabriel, reserva).
```

## RETOMADA
- Estado: feito, menos a chave da cursor-2 (depende do Gabriel). Próximo ato: no fim deste MD.
- Ler: este MD; `docs/integracoes/cursor.md` §1b, §1c e §7 (nova); `services/agente/src/tools/cursor.ts`.
- Touch: `processo/05`, `06`, `07`; `agentes/grokbot/frota/*`; `docs/integracoes/{cursor,manual-de-bordo,edwin}.md`;
  `services/agente/{src/tools,src/distilla,src/papeis.ts,instrucoes,base,test}`; `services/spider/checagens`;
  `supabase/migrations/2026103123*`; `agentes/distilla`.
- Do not touch: contas `grok-2`/`cursor-2` no cofre (só completar, nunca apagar).

## 1. Palavras do Gabriel (31/10/2026), sem edição
"TODAS as buscas de repositório, leituras, reorganizações, merge, commits, pushes.... tudo que envolve repositório
(inclusive a própria leitura que o Distilla tem que fazer sempre do Repo de frontend, que o Edwin precisa fazer de vários
para absorver contexto, que o VEGA faz constatemente de dados gigantescos de repositórios, que todos os gerentes e diretores
precisam muitas vezes fazer para se contextualizar..). TUDO isso daqui pra frente será através do Cloud Cursor e do Origin,
SEMPRE que possível ... Cloud Cursor quando quiser por CLI (que é o mais ideal acima de tudo para os agentes do painel),
Origin quando estiver num fluxo natural de navegador. ... Isso é REGRA! Vai baratear muito todos os custos e vai deixar
tudo mais rápido."

## 2. Tópicos
| # | Tópico | Estado | Onde |
|---|---|---|---|
| 1 | Leitura dos MDs de processo, frota, Cursor, BASE | feito | — |
| 2 | Chaves: cursor-1 responde em `/v1/me`; cursor-2 sem chave própria (nome reservado no cofre: `CURSOR_API_KEY_SINTETICA`) | feito (conferido) | cofre `cursor-1`, `cursor-2` |
| 3 | Teste real cursor-1: Cloud Agent de leitura `bc-76a5d7ab…` "Leitura: pastas de services (teste cursor-1)" `FINISHED` em 16,5 s, resposta com as pastas de `services/`, sem PR | feito | API v1 |
| 4 | Ferramentas `repo_pelo_cursor` (ler/alterar, cursor-2 → cursor-1 com troca automática em 400/401/402/403/429/5xx) e `ver_agente_cursor`, no núcleo; Distilla com as duas emprestadas; papéis do Vega (itens 11, 15, 17) e papel do Distilla | feito; 170 testes e typecheck ok | `services/agente/src/tools/cursor.ts`, `nucleo.ts`, `catalog.ts`, `papeis.ts`, `distilla/laco.ts`, `test/cursor.test.ts` |
| 5 | Regra gravada: `processo/05` (L8 e registro), `06` (texto dele), `07` (gerado do banco), método da frota §7, prompts 01–05, Manual de Bordo §2, `cursor.md` §7, `DISTILLA.md` §8, `edwin.md`, instruções do Vega, `ENV_E_CHAVES.md` | feito | — |
| 6 | Spider: migration `20261031230000_painel_repo_pelo_cursor.sql` (aplicada por `pg` em transação e registrada em `schema_migrations`; commit e push imediatos), checagem `repo-pelo-cursor.mjs` com teste (51/51), linha no TREINAMENTO | feito | `services/spider/checagens` |
| 7 | Supabase: orientação `repositorio-pelo-cloud-cursor` com detectores; fichas `cursor-cloud` e `origin` do Manual; eventos do agente `claude-code-repo-via-cloud-cursor` | feito | `painel.orientacoes`, `painel.manual_de_bordo`, `painel.events` |
| 8 | Merge da origin/main, `cache:atualizar` (BASE 419.911 caracteres; Distilla 236.741) e `memoria:indexar` (233 novos, só palavras) com commit | feito | `services/agente/base` |
| 9 | `infra/deploy.sh` leva `CURSOR_API_KEY_SINTETICA` ao Fly; main por fast-forward (`3423265c`) e deploy no Fly | feito: dois deploys no Fly; `repo_pelo_cursor` rodado dentro da máquina do Fly: cursor-1 `FINISHED` em 22 s lendo a main atual | Fly `sintetica-painel` |
| 10 | Chave da cursor-2: criada pelo navegador do app a pedido do Gabriel e salva em todos os lugares (env do PC e da VPS, Fly, cofre, `.env` da frota). Teste real: HTTP 400 `usage_limit_exceeded` (saldo pré-pago US$ 0) e nenhum repositório (GitHub sem conexão nessa conta); a ferramenta cai para a cursor-1 | feito; Cloud Agent na cursor-2 **não roda** até haver saldo e GitHub | cofre `cursor-2`, Fly |
| 9b | Armadilha achada no teste do Fly: a VM do Cloud Agent nasce do snapshot do ambiente e leu a main antiga. Corrigido: todo pedido começa com `git fetch origin <ref> && git checkout --detach FETCH_HEAD` (ler) ou `reset --hard FETCH_HEAD` (alterar) | feito e conferido | `cursor.ts`, `cursor.md` §7, método da frota §7, TREINAMENTO |

Próximo ato: o Gabriel cria a chave de API da conta cursor-2 (Cursor) e confere o Privacy Mode dela; o agente grava `CURSOR_API_KEY_SINTETICA` no `painel-prod.env`, no Fly e no cofre, e testa um Cloud Agent de leitura nessa conta.

Próximo ato (atualizado): Gabriel decide o saldo da cursor-2 (nenhuma compra pelo agente) e termina a conexão do GitHub nela; então testar `repo_pelo_cursor` com a cursor-2.

## 3. Rodada 2 (31/10, noite): pelo pedido do Gabriel, Cloud Agent na VPS e teste de todos os caminhos
| # | Tópico | Estado |
|---|---|---|
| 11 | GitHub conectado na cursor-2 (Gabriel); "Enable my machines" ligado; CLI do Cursor instalada e logada na VPS (cursor-2) | feito |
| 12 | Workers `vps-sintetica` e `vps-frontend` como serviço do usuário na VPS (`cursor-worker-*.service`, Restart=always) | feito, ativos |
| 13 | Comparativo (cursor.md §7b): worker+follow-up 7,8–32 s pelo plano; CLI `-p` 13 s; navegador 15 s; `&` não vai à nuvem; API cria = saldo | feito |
| 14 | `repo_pelo_cursor` usa primeiro agente livre da VPS; testado daqui: sintetica 26 s e front-end 15 s em paralelo, cursor-2, sem saldo | feito |
| 15 | Publicado no Fly; teste dentro do Fly: VPS (vps-sintetica), cursor-2, `FINISHED` em 21 s lendo a main `a66706a` | feito |

## 4. Testes pelo chat do Vega: PARADOS (31/10, ~18h40)
- Rodei 6 turnos de teste falando com o Vega pela rota interna (`/v1/chat/turn` dentro do Fly): W, A1, A2, B1, B2, B3, ~US$ 1,64 na API (o W foi o cache frio, US$ 0,95).
- **Isso fere duas orientações do Gabriel já gravadas:** `gerente-nao-chama-o-vega` («Não faz sentido um Gerente Claude gerar requisição no VEGA, isso vira referência cíclica infinita...») e `nenhum-agente-usa-o-vega` («NUNCA JAMAIS, algum modelo vai abrir o VEGA...»). A sessão "Retomada Sintetica conta anterior" pediu a parada; a segunda bateria (W2, B1b, B2b, C1, C2) não foi rodada e o script foi apagado.
- Daqui em diante, medição de antes e depois do Cloud Cursor só por: `painel.leitura_repo_comparativo` e `painel.repo_pelo_cursor_uso` (conversas reais do Gabriel), `painel.cursor_execucoes_resumo` (tempo de cada execução), testes diretos no Cloud Cursor e no índice (sem modelo do painel) e pela fila da VPS.
- As conversas de teste "Teste RCC ..." ficam no painel como registro; nenhuma nova será aberta.

## 5. Rodadas de otimização (31/10, noite)
| Rodada | O quê | Estado |
|---|---|---|
| 1 | `repo_pelo_cursor` reaproveita agentes da VPS e da nuvem, espera um livre (30 s), resposta curta (6 mil), web e dados do painel pelo mesmo caminho; tabela `painel.cursor_execucoes` (migration 20261031233000) | no ar |
| 2 | Pool do banco: `painel.cache_leve` (migration 20261031234000), `saude_conexoes` + checagem `pool-do-banco` (20261031235000), painel-api 6 conexões | no ar; incidente de ~1 min com o modo transação, revertido |
| 3 | Índice dos repositórios (20261031235500, `scripts/eficiencia/indexar-repos.mjs`, timer `indice-dos-repos` na VPS) e `achar_no_repo` no núcleo; árvore e busca do GitHub adiadas | no ar (2.501 + 422 arquivos) |
| 4 | BASE com referência sob demanda (`SOB_DEMANDA` em `base-build.ts`): 419.911 → 281.935 caracteres | no ar (`base_sha` 1ca5986c347f) |
| — | Grok Machine: pedido de worker do Cursor na máquina dele com a cursor-1 (comando `f62003d6`) | enviado, sem resposta ainda |
Números e comparativo: `docs/integracoes/cursor.md` §7b, §7c, §7d.

## 6. Rodada 5 (31/10, noite)
| O quê | Estado |
|---|---|
| Orientação `modelos-por-tarefa` gravada (`processo/07` regenerado) | feito |
| Haiku condensa entregas longas (Cloud Cursor no Vega e no Distilla; `ler_conhecimento` com foco) | publicado |
| `painel.uso_por_modelo` (migration 20261031235800) + checagem `modelos-por-tarefa` | aplicada, testes 53/53 |
| Fallback final de `repo_pelo_cursor`: fila da VPS | publicado |
| Workers da cursor-1 na VPS (`vps1-*`) e agentes do Grok Machine (`grok-vm-*`) | no ar; cofre `cursor-1` e `cursor-2` completados |
| CLI: `a2a repo achar`, `a2a cursor ler|alterar|resumo` | testado (24 s), 82/82 testes |

## 7. Rodada 6 (01/11): modelos por tarefa, pedido do Gabriel
| O quê | Estado |
|---|---|
| Vega (manager), scout e worker no Haiku em esforço mínimo; estrategista e Distilla no Opus em esforço mínimo (`camadas.ts`, `papeis.ts`) | publicado |
| BASE 283 mil → 186 mil caracteres (19 documentos de referência sob demanda); núcleo de ferramentas 68 → 20; prompt do Vega 166 mil → 98.352 tokens | publicado |
| Executor da VPS: Edwin e plano no Haiku, leitura Haiku, Distilla Opus, Spider e código Sonnet; `--effort low` em todos | no ar na VPS (executor reiniciado, sem pedido rodando) |
| Conserto do Spider: Sonnet em esforço mínimo (antes caía no Opus) | no ar (`/opt/spider` reinstalado pelo `deploy/instalar-vps.sh`, checagens novas carregadas) |
| `painel.uso_por_modelo` com `nao_haiku_no_chat` (migration 20261101000000) + checagem `modelos-por-tarefa` | aplicada |
| Orientação `modelos-por-tarefa` atualizada com a frase de 01/11 | feito |
| Fly v87: camadas conferidas dentro da máquina (Vega, scout, worker Haiku `low`; estrategista e Distilla Opus `low`), BASE 187.689 | no ar |
| VPS: `painel-agente` estava sem `zod` e SDK nos `node_modules` (rodava com o que tinha na memória); `npm ci --workspace=services/agente` + build + reinício: ativo com a BASE nova. Nenhum outro serviço da VPS usa pacote da raiz (conferido) | no ar |
| Ajuste do Gabriel (01/11): Distilla no Sonnet em esforço alto (`camadas.ts`, executor `distilla: sonnet/high`) | publicado |
