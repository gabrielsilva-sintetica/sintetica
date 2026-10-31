# Spider auditor constante (VPS) — memória do agente

- **Data:** 2026-10-31 · **Agente:** claude-code (chat "Spider auditor na VPS") · **Projeto/branch:** `claude/spider-auditor-vps-9b9845`

## 1. Estado em uma tela
- No ar na VPS (187.41.108.43) como `spider.service`, agora rodando como o usuário `sintetica` (dono do repositório e do Claude Code logado). Relógios: sondas 60 s, ronda 5 min, **auditor 30 min**, **caça a bugs 04:30**, revisão diária 07:15.
- **Auditor** (`services/spider/src/auditor.mjs`): prompts (`auditoria-prompts.mjs`), BASE congelada, custo e cache (`auditoria-custo.mjs`, lê `eficiencia_relatorio`), última caça; cada achado com causa provável e correção proposta.
- **Modo conserto** (`conserto.mjs`, `prompts/conserto.md`): `claude -p` na VPS (assinatura), worktree em `/srv/sintetica/spider-consertos/`, branch `spider/<achado>`, confere (achado sumiu, teste da área), commit, push da branch, nota no painel. **Nunca mescla.** Primeiro conserto real: item "14." duplicado no prompt do Vega → branch `spider/prompt-numeracao-41ade94c` (commit f8f72f5, 41 s, a referência "item 17" virou 18).
- **Caça a bugs** (`caca.mjs`): testes do Spider, de scripts/eficiencia, do agente (166 passam) e `tsc` do agente; rodou na VPS: 4 comandos, 0 falhas.
- **Checagens por arquivo** (6): serviços da VPS, repositório atualizado, Claude logado, FLY_API_TOKEN, migrations com versão repetida, worktrees de conserto paradas.
- **Registro:** migration `20261030365000_painel_spider_execucoes.sql` (tabela `spider_execucoes`, RPCs `spider_execucao_registrar` e `spider_execucoes_resumo`, e o ciclo da painel-api deixa de abrir conversa de API para `conserto = 'spider-vps'`). Testada na bateria local (`supabase/tests/run_local.sh`, tudo passou). **Aplicação em produção negada pelo modo automático (R7); depende do Gabriel/chat principal**: `set -a; . <(grep '^PAINEL_DATABASE_URL=' ~/.sintetica/painel-prod.env); set +a; supabase db push --db-url "$PAINEL_DATABASE_URL" --include-all` a partir da worktree. Até lá as execuções esperam em `/var/lib/spider/execucoes-pendentes.jsonl` e são reenviadas sozinhas.

## 2. Decisões e o porquê
- Spider roda como `sintetica` (não `spider`): o `claude -p` precisa do login da conta e do repositório com chave de deploy. `deploy/instalar-vps.sh` aceita `SPIDER_USER`.
- Achado que o Spider conserta usa `conserto = 'spider-vps'` para o ciclo da painel-api não abrir conversa de API em paralelo (um só caminho; custo).
- Execução do conserto grava `llm_usage` com custo 0 (assinatura) e o equivalente em API só em `spider_execucoes`.
- Nenhuma trava criada (R10, R13): os números (6/dia, 2 tentativas, 25 min) são ritmo em variável.

## 3. O que aprendi
- `node --test test/` quebra no Node 24 (pasta vira módulo): usar `node --test` sem argumento.
- `String.replace(x, texto)` interpreta `$&` e `$'`: foi a causa provável da revisão diária recusada (`message.text Too big`); corrigido com função na troca e teto de 19.900.
- Heredoc grande no Bash falha com aspas; arquivo novo pelo Write. Script Node com `$'` no texto de substituição corrompe o arquivo: usar Edit.
- `claude -p --output-format json` devolve `total_cost_usd`, `usage`, `modelUsage`, `session_id`; `claude auth status` devolve `loggedIn` sem gastar.
- `ANTHROPIC_API_KEY` é zerada no ambiente do `claude -p` do Spider para garantir a assinatura.

## 4. Como continuar
1. Aplicar a migration 365000 em produção; depois conferir `select painel.spider_execucoes_resumo()` e o reenvio da fila local.
2. Decidir a branch `spider/prompt-numeracao-41ade94c` (`git diff main...spider/prompt-numeracao-41ade94c`); mudar o prompt do Vega esfria o cache uma vez (juntar com outras mudanças de prompt).
3. Mesclar `claude/spider-auditor-vps-9b9845` na main (só com OK do Gabriel); depois disso a VPS passa a atualizar o código do Spider pelo `atualizar-repos` e o `instalar-vps.sh` roda de `/srv/sintetica/sintetica/services/spider`. Hoje o código instalado em `/opt/spider` veio da branch.
4. Quando o executor da fila (`services/executor-vps`) existir, o conserto pode usá-lo; hoje roda direto.

## 5. Pendências e riscos
- Migration em produção (acima). Tela do painel para as propostas e execuções não foi feita (o dado está nos casos e em `spider_execucoes`).
- Caça a bugs não roda `cargo test` (pesado e disputa o `target` com o build da API); dá para ligar acrescentando o comando em `src/caca.mjs`.

## 6. Ligações
`[[2026-10-30--claude-code--spider-vps]]`, `docs/diario/execucoes/SPIDER-AUDITOR--MD_EXECUCAO.md`, `docs/integracoes/spider.md` (seção 12), `services/spider/README.md`, `agentes/spider/TREINAMENTO.md`, `docs/integracoes/custo-da-api-e-vps.md`.
