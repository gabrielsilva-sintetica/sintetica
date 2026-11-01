# Guia do painel: tutorial `/guia` — MD de execução

Início 01/11/2026. Branch `claude/guia-do-painel-034e15` (worktree `guia-do-painel-034e15`). Pedido do chat de controle, para o Gabriel, o Bruno e o Fernando.

## RETOMADA
Tela `/guia` (item "Guia" no menu, todos os usuários) que explica o painel a quem nunca o viu. Conteúdo em arquivos de dados versionados em `apps/painel/features/guia/conteudo/` (um por assunto); teste `tests/unit/guia.test.ts` falha se uma tela do menu ficar sem explicação. Fonte de cada fato: nav.ts, README das features, `docs/integracoes/*`, GUIA_DO_PAINEL_E_DO_VEGA, MDs de execução e memórias (nada inventado).

## Ler / Touch / Do not touch
- Ler: `packages/ui/src/lib/nav.ts`, `features/*/README.md`, `docs/integracoes/universo.md`, `GVI-galaxia-viva`, `CONTINUIDADE-PROXIMA-CONTA`, `docs/memorias/README.md`.
- Touch: `apps/painel/features/guia/**`, `apps/painel/app/(painel)/guia/**`, `packages/ui/src/lib/nav.ts` (item novo), `apps/painel/tests/unit/guia.test.ts`, `auditoria.test.ts` (Bruno passa a ver o Guia), README e memória.
- Do not touch: galáxia, spider, universo, carta comercial (só são descritos).

## Tópicos
- [x] 1 MD de execução criado (primeiro ato)
- [x] 2 dados do guia (telas, visualizações, plataforma, em construção, novidades)
- [x] 3 tela `/guia` (índice lateral, busca, tour com destaque, novidades)
- [x] 4 teste de cobertura do menu
- [x] 5 conferido em 1440 e 375
- [ ] 6 memória, README, merge, push

## Decisões
- Item "Guia" na seção Painel, no fim; o foco `crm` (Bruno) também o vê.
- Tour com destaque sobre a própria tela: `?destacar=` não é necessário; o tour abre a tela de verdade em nova guia e o passo mostra onde olhar. Destaque sobre o próprio guia (tour do guia) fica para depois, se o Gabriel pedir.

## Estado (01/11)
- Feito: 12 arquivos de dados (5 visualizações, 13 assuntos da plataforma, 4 de telas, em construção, novidades, atalhos), `GuiaPagina`, `TourNaTela`, item no menu, `g h`, teste `guia.test.ts` (4 testes). Typecheck e vitest (guia, auditoria, trilha) na VPS: limpos.
- Conferido no servidor local do worktree (`guia-web`, porta 3197) em 1440 (sem estouro, 41 cartões, índice com seção em foco) e 375 (índice em gaveta, busca, tour em cartão acima da barra inferior). A sessão local é de teste (API do Fly responde 401), então a tela abre sem dados reais; o `/guia` não usa dado da API.
- Falta: conferir no ar depois do deploy da Vercel; tour sem destaque de elementos (só cartão com os passos).
