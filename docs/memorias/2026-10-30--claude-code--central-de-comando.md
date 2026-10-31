# Central de Comando — memória do agente

- **Data:** 2026-10-30 · **Agente:** claude-code (chat "Central de Comando: hierarquia viva e métricas", aberto pelo chat do Método de eficiência a pedido do Gabriel) · **Projeto/branch:** painel-a2a / `claude/central-de-comando-c16b94`

## 1. Estado em uma tela
- A página `/comando` agora é a **Central de Comando**: herói com placar, **hierarquia** (Sol → Diretores → Gerentes, Indústrias, Workers; Especialistas à parte, ligados ao Sol), **eficiência** (custo e cache do Vega com chamadas frias, latência por Diretor, velocidade de entrega, fila de comandos, rotinas do Vega, cotas das contas, sinais de atenção), **rodando sozinho** (tarefas recorrentes + nota do dia do Grok Machine), execuções e fluxo ao vivo. A galáxia continua sendo `/`.
- Backend: migration `20261030320000_painel_central_de_comando.sql` (`central_pulsos`, `central_amostras`, `central_amostrar`, `central_pulso`, `central_resumo`), rota `GET /v1/painel/central` (`rotas/central.rs`), CLI `a2a central`.
- Terceirização: `central-amostra` (a cada 5 min, **código**: cron na máquina do Grok, instalado e vigiado pelo Grok Machine) e `central-nota-do-dia` (a cada 4 h, Grok Machine, cota do Grok). Nada disso usa IA do Vega.
- **No ar e conferido em 31/10 (main `aa0f08a`, Fly v57, migration `20261030320000` aplicada).** `central-amostra` (cron na máquina do Grok) e `central-nota-do-dia` (Grok Machine) já rodando: a primeira nota e as primeiras amostras apareceram em minutos.

- **31/10:** a constelação do Vega no herói saiu (o Gabriel disse que não fazia sentido). Entrou o **Mapa da operação** (`features/comando/mapa.ts`, `MapaDaOperacao.tsx`): o caminho de um pedido pela estrutura real (Painel → Vega → fila → Diretores na máquina do Grok → Gerentes, Indústrias, Workers; Especialistas ligados direto ao Sol), com a arte da galáxia, partículas de contagens reais, ficha de quem está no ponto e pílulas de infraestrutura viva.

## 2. Decisões e o porquê
- **A central lê uma função só (`central_resumo`)**, igual `metricas_de_velocidade`: o cálculo mora no banco, a rota só repassa, o Grok e o Vega leem o mesmo número.
- **Série no tempo própria (`central_amostras`)**: não havia histórico de nada (só o agora). Guarda 14 dias, uma amostra a cada 5 min.
- **Não recria o que é do chat "Método de eficiência"**: `saude_varredura()` e `spider_teia(24)` são embutidas só se existirem (`to_regprocedure`); com a varredura, ela é a fonte dos sinais de atenção, sem ela a tela lê dos próprios dados.
- **Amostra por cron, nota por Grok**: o que é medir é código (grátis e determinístico); só redigir a nota gasta IA, e na cota do Grok. (Decisão minha, no espírito do pedido "o código e os Grok Bots fazem, o Vega só decide".)
- **Sem regra nova** (R13): nenhum teto, trava ou confirmação foi criado; "atrasada" na tela é só leitura (rodou há mais de 2× o intervalo).

## 3. O que aprendi (armadilhas, comandos, caminhos)
- `supabase/tests/run_local.sh` usa nome de contêiner e porta fixos: duas sessões rodando juntas se derrubam (exit 137). Agora aceita `NAME=... PORT=... bash supabase/tests/run_local.sh`.
- `painel.notify_change()` exige coluna `id` na tabela; tabela com `slug` como chave primária não pode usar o gatilho de aviso.
- Mock do CLI (`test/mock-supabase.js`) já desembrulha `{"p": ...}`: o handler lê `body.campo`, não `body.p.campo`.
- Sem `node_modules` na worktree: `npm install` na raiz (≈ 3 min). Preview local: API `target/debug/painel-api.exe` com `PAINEL_ROTINAS=off` + Next com `PAINEL_API_URL`; sessão = cookie `sintetica_session` (JSON em base64url).
- `verifica.sql` conta tabelas e funções do `service_role`: cada migration nova que cria tabela ou função soma ali (49 tabelas, 48 com RLS depois da central).
- Contas e variáveis usadas (só nomes): `PAINEL_DATABASE_URL` (migration), `FLY_API_TOKEN` (deploy), `A2A_SUPABASE_URL` e `A2A_SUPABASE_KEY` (CLI).

## 4. Como continuar (próximos passos exatos)
1. (feito) O Grok Machine instalou o cron e a rotina por pedido da fila. Se parar, `/comando` → "Rodando sozinho" mostra "atrasada" e a rotina `central_amostra.md` diz como religar.
2. Ideias de melhoria (sem regra nova): mostrar a teia do Spider (`central.teia`, hoje só embutida no resumo) dentro da hierarquia; custo por rotina no painel de rotinas; histórico de latência por Diretor (já há `latencia_diretor_p50_min` nas amostras) como linha de 24 h.

## 5. Pendências e riscos
- Vários chats fazem deploy do Fly: o último vence. Antes de deployar, `git fetch origin && git merge origin/main`; se a rota `/central` der 404 no painel, alguém deployou sem ela.
- O service worker do PWA pode segurar a página antiga depois de um deploy: recarregar duas vezes (ou desregistrar o SW).
- Migration: o número da versão precisa ser único em produção (a `310000` já era de outro chat; a minha ficou `320000`).
- `tool_names` do `llm_usage` só passa a encher quando o agente novo (chat do Método de eficiência) for publicado.

## 6. Ligações
`[[metodo-eficiencia-e-spider]]`, `[[galaxia-pagina-inicial]]`, `[[frota-do-grok]]`; MD de execução `docs/diario/execucoes/CC-central-de-comando--MD_EXECUCAO.md`; `processo/05_METODO_DE_EFICIENCIA.md`; `docs/integracoes/manual-de-bordo.md`; rotinas `agentes/grokbot/rotinas/central_*.md`.
