# SPIDER-AUDITOR — Spider como auditor constante que audita e conserta (MD de Execução)

> **Branch:** `claude/spider-auditor-vps-9b9845` · **Responsável:** Claude Code · **Data:** 2026-10-30
> **Pedido do Gabriel (palavras dele, via chat principal):** "o Spider deve funcionar constantemente na auditoria, consertando todos os processos, os prompts, melhorando tudo e corrigindo bugs." Custo medido: trabalho que lê repositório roda como Claude Code na VPS (assinatura), não por API.

## RETOMADA (leia isto primeiro)
- **Feito e no ar (31/10, VPS):** auditor 30 min, modo conserto, caça a bugs 04:30, 6 checagens por arquivo, registro com fila local. 41 testes do Spider passam; bateria SQL local passou; testes (166) e tsc do agente passam na VPS.
- **Falta (decisão do Gabriel):** (1) aplicar a migration `20261030365000` em produção; (2) decidir a branch `spider/prompt-numeracao-41ade94c`; (3) mesclar esta branch na main.
- Estado: ver tópicos abaixo. Aplicação: `services/spider/` (Node sem dependências, `spider.service` na VPS 187.41.108.43).
- Não mesclar na main sem OK do Gabriel. Consertos do Spider ficam em branches `spider/<achado>` (commit + nota no painel); quem decide é ele.
- Do not touch: `services/executor-vps/`, tabela de pedidos da fila, `services/painel-api/src/spider.rs`.

## Ler / Touch / Do not touch
- **Ler:** `docs/integracoes/spider.md`, `services/spider/`, `agentes/spider/TREINAMENTO.md`, `docs/integracoes/custo-da-api-e-vps.md`, `docs/ambiente/VPS.md` (feat/vps-central).
- **Touch:** `services/spider/` (src, checagens, prompts, deploy, test, README), `agentes/spider/`, `docs/integracoes/spider.md`, uma migration nova (`spider_execucoes`), `docs/memorias/`.

## Desenho
| Peça | O quê | Custo |
|---|---|---|
| Auditor de logs e custo | lê `spider_logs`, `eficiencia_relatorio` (llm_usage) e a máquina; cada achado sai com causa provável e correção proposta | código |
| Auditoria de prompts | lê `papeis.ts` (Vega, Worker, Scout, Estrategista), Distilla, Edwin, prompts do Spider e confere contra o método (numeração, conteúdo variável no system, tamanho, placeholders, BASE congelada em dia) | código |
| Checagens por arquivo | cada incidente resolvido vira um `.mjs` em `checagens/` | código |
| Caça a bugs | testes e linters da frota na VPS em horário fixo; falha vira achado | código |
| Modo conserto | achado de prompt, ficha, regra, script ou código da frota → `claude -p` na VPS (assinatura), worktree + branch `spider/<achado>`, teste da área, commit, push da branch, nota no painel | assinatura |
| Registro | `painel.spider_execucoes` (+ linha em `llm_usage` com custo 0 e o equivalente em API na própria tabela) | — |

## Tópicos
- [x] T1 Config, util (`rodar`), checagens determinísticas novas
- [x] T2 Auditoria de prompts
- [x] T3 Auditoria de custo e enriquecimento dos achados (causa provável, correção)
- [x] T4 Modo conserto (`claude -p`)
- [x] T5 Caça a bugs (testes e linters em horário fixo)
- [x] T6 Registro das execuções (migration + RPC + fila local); **migration NÃO aplicada em produção** (negada pelo modo automático, R7): comando na memória e no relatório
- [x] T7 Daemon, CLI, testes, README
- [x] T8 Instalado na VPS (`SPIDER_USER=sintetica bash deploy/instalar-vps.sh`, código da branch) e conferido: achado real (prompt do Vega com dois itens 14) e conserto real proposto (`spider/prompt-numeracao-41ade94c`, f8f72f5, 41 s)
- [x] T9 Memória (`docs/memorias/`), commit e push

## Log
- 2026-10-30: leitura feita; main já em dia. Achado de partida visto na leitura: `services/agente/src/papeis.ts` tem dois itens "14." no prompt do Vega (numeração duplicada).
- 2026-10-30/31: tudo escrito e testado. Instalado na VPS (Spider passou a rodar como `sintetica`). A caça rodou na partida (4 comandos, 0 falhas); o auditor achou o item "14." duplicado no prompt do Vega e abriu o conserto: `claude -p` corrigiu, renumerou 14→19 e atualizou a referência "item 17"→18, teste do agente passou, commit f8f72f5 na branch `spider/prompt-numeracao-41ade94c` empurrada. Bug achado no caminho e corrigido: `String.replace` com `$&` no JSON inflava o pedido da revisão diária (>20.000). `supabase db push` negado pelo modo automático (R7).
