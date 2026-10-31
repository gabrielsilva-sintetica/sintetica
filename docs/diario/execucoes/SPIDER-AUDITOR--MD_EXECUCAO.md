# SPIDER-AUDITOR — Spider como auditor constante que audita e conserta (MD de Execução)

> **Branch:** `claude/spider-auditor-vps-9b9845` · **Responsável:** Claude Code · **Data:** 2026-10-30
> **Pedido do Gabriel (palavras dele, via chat principal):** "o Spider deve funcionar constantemente na auditoria, consertando todos os processos, os prompts, melhorando tudo e corrigindo bugs." Custo medido: trabalho que lê repositório roda como Claude Code na VPS (assinatura), não por API.

## RETOMADA (leia isto primeiro)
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
- [ ] T1 Config, util (`rodar`), checagens determinísticas novas
- [ ] T2 Auditoria de prompts
- [ ] T3 Auditoria de custo e enriquecimento dos achados (causa provável, correção)
- [ ] T4 Modo conserto (`claude -p`)
- [ ] T5 Caça a bugs (testes e linters em horário fixo)
- [ ] T6 Registro das execuções (migration + RPC + fila local)
- [ ] T7 Daemon, CLI, testes, README
- [ ] T8 Instalar na VPS e conferir (achado real + conserto real proposto)
- [ ] T9 Memória (`docs/memorias/`), commit e push

## Log
- 2026-10-30: leitura feita; main já em dia. Achado de partida visto na leitura: `services/agente/src/papeis.ts` tem dois itens "14." no prompt do Vega (numeração duplicada).
