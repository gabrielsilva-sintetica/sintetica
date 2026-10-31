# Continuidade para a próxima conta — memória do agente

- **Data:** 2026-10-31 · **Agente:** claude-code · **Projeto/branch:** `claude/continuidade-conta-0` (cortada de `origin/main`)

## 1. Estado em uma tela
- O MD mestre da retomada é `docs/diario/execucoes/CONTINUIDADE-PROXIMA-CONTA--MD_EXECUCAO.md`: tabela de todos os chats em execução, onde está o trabalho de cada um, MD de retomada e o que falta.
- Os cinco chats do Universo (Spider-arte pai, Universo, Transições, App Windows, App Android) estavam recém-abertos; os quatro filhos ainda sem MD próprio. Fila da VPS tem código pronto, falta instalar na VPS. Galáxia polimento e posições têm arquivos sem commit nos worktrees.

## 2. Decisões e o porquê
- Gabriel (31/10): salvar tudo no repositório e entregar só o prompt no chat; depois higienizar tudo (cache do Rust etc.).
- Não commitei o trabalho solto de outros chats em execução: misturaria estado no meio do trabalho deles. Registrei os arquivos no MD mestre e empurrei as branches já commitadas.

## 3. O que aprendi
- `main` local do `C:\dev\Sintetica` ficou ~420 commits atrás da `origin/main`; escrever sempre a partir de `origin/main` (worktree próprio em `C:\dev\Sintetica-wt\continuidade`).
- `list_sessions` lista só esta conta; na conta nova o histórico vem dos MDs e do Supabase do painel, não dos ids de sessão.

## 4. Como continuar
1. Ler o MD mestre e abrir chats novos com nomes novos (R12) por linha "retomar: sim".
2. Em cada worktree com árvore suja: `git status`, commitar o solto.
3. Fila da VPS: seguir os passos de `FILA-VPS--MD_EXECUCAO.md`.

## 5. Pendências e riscos
- Higgsfield MCP precisa de autenticação do Gabriel; formato da "Oportunidade de expansão" e itens [novo] do método de propostas aguardam decisão dele.

## 6. Ligações
`CONTINUIDADE-PROXIMA-CONTA--MD_EXECUCAO.md`, `UNI-universo-visao-e-chats.md`, `FILA-VPS--MD_EXECUCAO.md`, `processo/06_REGRAS_DO_GABRIEL_NA_INTEGRA.md`.
