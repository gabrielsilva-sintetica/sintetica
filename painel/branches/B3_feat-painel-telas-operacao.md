# B3 — feat/painel-telas-operacao

```
ID: B3            Onda: B            Ferramenta: **Antigravity**
Branch: feat/painel-telas-operacao    Slug: painel-telas-operacao    ref_commit: ponta de `origin/main` depois do merge da onda A
Depende de: A5, A3      Libera: visão de Colab, continuidade, conexões e custos
```
Leia primeiro `C:\dev\Sintetica\painel\branches\_REGRAS_COMUNS.md`.

## Objetivo
As quatro telas de operação: **Colab**, **Continuidade**, **Conexões** e **Custos**.

## Ler (exatamente)
- `painel/contratos/09_...` (§4 itens 7 a 10), `06_...` (rotas de colab, continuidade, conexões, usage), `05_continuidade.schema.json`, `01_schema_supabase_v1.sql` (`colab_jobs`, `continuity_docs`, `connections`, `llm_usage`)
- `docs/integracoes/painel-web.md`, `packages/ui`, `apps/painel/lib/`
- `C:\dev\aprendizado_frontend\topicos\` 35 e `dataviz` (skill, se disponível) para gráficos acessíveis (somente leitura)

## Touch
`apps/painel/app/(painel)/{colab,continuidade,conexoes,custos}/**` · `apps/painel/features/{colab,continuidade,conexoes,custos}/**` · `docs/integracoes/painel-operacao.md`.
## Do not touch
`packages/ui`, `app/layout`, `lib/nav.ts`, `app/api/**`, as demais telas.

## Invariantes
- **Nunca mostrar valor de segredo**: Conexões exibe só o nome do segredo e "existe no cofre: sim/não".
- Conteúdo de MD/log exibido como texto seguro (markdown sem HTML bruto). Gráficos legíveis em dark, acessíveis (rótulos, contraste, alternativa em tabela).
- Sem dados de cliente em fixtures.

## Tópicos
- **T1** Colab: jobs (estado, sessão, runtime, CU usados, duração), detalhe com link do log em MD e artefatos (links do Drive).
- **T2** Continuidade: lista por projeto com busca, visão estruturada (feito / em andamento / não feito / próximo ato / riscos), diff entre versões, botão **"retomar com outro agente"** que cria o rascunho de packet no chat.
- **T3** Conexões: APIs, MCPs, CLIs e webhooks; saúde, link para o MD da conexão, botão "verificar agora" (com confirmação), histórico.
- **T4** Custos: por camada, modelo e dia; % de cache lido; teto de conversa; gasto do mês contra o limite do workspace.
- **T5** Fixtures e testes Playwright.

## Aceite
| id | verificação |
|---|---|
| B3-1 | `next build` passa; cada rota ≤ 170 KB gz de JS de primeira carga (saída) |
| B3-2 | Em nenhuma tela ou resposta de teste aparece valor de segredo (teste que procura padrões) |
| B3-3 | "Retomar com outro agente" cria rascunho de packet válido contra o schema (teste) |
| B3-4 | Gráficos têm alternativa em tabela e passam no axe (relatório) |
| B3-5 | Capturas 375/768/1440 no MD e `grep` de segredos sem achados |
