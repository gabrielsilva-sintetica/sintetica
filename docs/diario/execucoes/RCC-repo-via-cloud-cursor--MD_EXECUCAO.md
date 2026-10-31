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
