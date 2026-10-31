# Trilha por área e animações em tudo — memória do agente

- **Data:** 2026-10-31 · **Agente:** claude-code · **Projeto/branch:** painel / claude/trilha-animacoes-0c3ba8

## 1. Estado em uma tela
- **Música por área:** `apps/painel/lib/trilha-areas.ts` liga rota → área → famílias de estilo (tabela em `components/sons/README.md`). O tocador (`lib/trilha.ts`) troca com transição de 3,5 s quando a faixa tocando não é de uma família da área nova, pesa a família própria e nunca repete em menos de 4 h (o Gabriel pediu 2 h). A galáxia também troca de faixa: o tema dela virou uma das faixas da família `galaxia`, sem loop.
- **Leva nova:** 12 famílias por área (`AREAS` em `scripts/pecas/musica_em_lote.py`, 4 variações excêntricas cada, 5 min) geradas no Lyria e publicadas no bucket `trilhas`; lista em `lib/trilhas-geradas.json`.
- **Animações:** bloco "ANIMAÇÕES EM TUDO" no fim de `packages/ui/src/styles/globals.css` (cartões, linhas de tabela, selos, abas, cabeçalho de página, botões, navegação, estado vazio) e a pílula da trilha tingida pela área, com o nome acendendo a cada faixa.

## 2. Decisões e o porquê
- Janela mantida em 4 h (mais que as 2 h do pedido; nunca baixar do que o Gabriel pediu).
- Tudo gerado aqui, sem frota do Grok nem Vega, pelo script com a chave `GEMINI_API_KEY` do plano gratuito.
- Entradas animadas terminam em `transform: none` e não mexem em diálogo/gaveta fixa (a cascata de blocos da página só usa opacidade, ver comentário em `globals.css`).

## 3. O que aprendi
- Worktree sem `node_modules`: junctions para o `node_modules` da main, **exceto `@painel`**, que tem de apontar para `packages/` da própria worktree (senão o CSS editado não aparece).
- `.claude/launch.json` é versionado e tem entradas de outros chats: acrescente a sua, nunca sobrescreva, e não commite a sua (`git update-index --assume-unchanged`).
- `/_kit` (dev) abre sem login e serve para ver componentes; o shell real exige sessão.
- O Lyria gera ~6 faixas de 5 min juntas em ~5,5 min; 48 faixas levam ~45 min.

## 4. Como continuar
1. Mais faixas: acrescente variações em `AREAS` e rode `python -I scripts/pecas/musica_em_lote.py --juntas 6` (pula o que já está na lista).
2. Área nova: linha em `AREAS_DA_TRILHA` e família com faixas.

## 5. Pendências e riscos
- Faixa pulada em poucos segundos já conta na janela (anota ao escolher).

## 6. Ligações
`docs/diario/execucoes/TRI-trilha-animacoes--MD_EXECUCAO.md`, `components/sons/README.md`, `[[galaxia-polimento]]`, `UNI-universo-visao-e-chats.md`.
