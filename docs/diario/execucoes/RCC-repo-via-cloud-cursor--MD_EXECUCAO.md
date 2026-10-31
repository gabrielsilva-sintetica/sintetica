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
- Estado: em andamento (ver §2). Próximo ato: o primeiro item "não feito" da tabela §2.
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
