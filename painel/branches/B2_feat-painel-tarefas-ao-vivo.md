# B2 — feat/painel-tarefas-ao-vivo

```
ID: B2            Onda: B            Ferramenta: **Antigravity**
Branch: feat/painel-tarefas-ao-vivo    Slug: painel-tarefas-ao-vivo    ref_commit: ponta de `origin/main` depois do merge da onda A
Depende de: A5, A3      Libera: marco da visão de tarefas e agentes
```
Leia primeiro `C:\dev\Sintetica\painel\branches\_REGRAS_COMUNS.md`.

## Objetivo
As telas que mostram o trabalho dos agentes ao vivo, organizadas por projeto, conceito, demanda e tarefa: projetos, demandas, tarefas (kanban, lista, linha do tempo), agentes (com rodízio de contas) e execuções/eventos.

## Ler (exatamente)
- `painel/contratos/09_...` (§4 itens 4, 5, 6), `06_...` (rotas de projetos a eventos e SSE), `02_evento.schema.json`, `01_schema_supabase_v1.sql` (tabelas `projects`, `demands`, `tasks`, `runs`, `events`, `agents`, `ai_accounts`)
- `docs/integracoes/painel-web.md`, `packages/ui` e `apps/painel/lib/` (componentes e dados disponíveis)
- `C:\dev\aprendizado_frontend\topicos\` 31, 35 e `design/README.md` (padrões de painéis e ações; somente leitura)

## Touch
`apps/painel/app/(painel)/{projetos,tarefas,agentes,execucoes}/**` · `apps/painel/features/{projetos,tarefas,agentes,execucoes}/**` · `docs/integracoes/painel-tarefas.md`.
## Do not touch
`packages/ui`, `app/layout`, `lib/nav.ts`, `app/api/**`, chat e telas de operação.

## Invariantes
- Dados 100% da API (via BFF); tempo real por `useLiveStream`; sem estado paralelo que contradiga o servidor (atualização otimista com reversão).
- Arrastar um cartão que **dispara** algo (ex.: iniciar tarefa em agente) passa pela confirmação do servidor; mover entre colunas "neutras" não.
- Tudo que o agente escreveu é texto puro. Estados vazios/erro/carregando desenhados.
- O painel é da Sintetica: nenhum dado ou nome de cliente nos exemplos e fixtures.

## Tópicos
- **T1** Projetos e demandas: lista/cartões com saúde, filtro por conceito, detalhe com demandas e progresso agregado.
- **T2** Tarefas: kanban (colunas por `status`), lista densa com filtros salvos, linha do tempo por projeto; detalhe com `acceptance`, packet, execuções ligadas e eventos.
- **T3** Agentes: cartão por agente (pulso, estado, conta ativa, último batimento, execução atual, % e veredito da auditoria), widget de **rodízio de contas** (ordem, limite atingido, quando volta), detalhe do agente.
- **T4** Execuções e eventos: fluxo ao vivo com filtros (projeto, agente, tipo, severidade), detalhe do `progress` (feito/próximo/arquivos/testes/bloqueios), achados de auditoria destacados.
- **T5** Fixtures e testes Playwright (arrastar, filtro, evento chegando ao vivo, conta em limite).

## Aceite
| id | verificação |
|---|---|
| B2-1 | `next build` passa; rotas dentro do orçamento (≤ 170 KB gz de JS de primeira carga cada) |
| B2-2 | Evento `progress` injetado no servidor falso aparece no cartão do agente e na tarefa em < 1 s (teste) |
| B2-3 | Evento `account_limit_reached` muda o widget de rodízio (teste) |
| B2-4 | Arrastar para coluna que dispara ação exige confirmação (teste) |
| B2-5 | axe sem `serious`/`critical`; teclado completo no kanban (relatório) |
| B2-6 | Capturas 375/768/1440 no MD e `grep` de segredos sem achados |
