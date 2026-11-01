# Guia do painel (`/guia`): tutorial dentro do painel — memória do agente

- **Data:** 2026-11-01 · **Agente:** claude-code (chat "guia-do-painel", aberto pelo controle) · **Branch:** claude/guia-do-painel-034e15, publicada na main

## 1. Estado em uma tela
- **Tela `/guia`** (item "Guia" no fim da seção Painel do menu, `iconName: graduation-cap`; o foco `crm` do Bruno também a vê). Índice lateral com a seção em foco (gaveta "Índice" no celular), busca sem acento (todos os termos), "o que há de novo", tour de cada tela do menu (para que serve, o que se vê, o que se faz, passos, atalhos, fonte), as 5 visualizações (galáxia, mapa do Spider, Universo, carta comercial, transições e trilha), 13 assuntos da plataforma, atalhos e "Em construção".
- **Tour sobre a tela real:** "Ver na tela" leva a `<rota>?guia=<id>` e o `TourNaTela` (montado em `app/(painel)/layout.tsx`) mostra os passos num cartão por cima; não destaca elementos específicos (decisão: nenhum seletor inventado).
- **Conteúdo em dados versionados:** `apps/painel/features/guia/conteudo/` (um arquivo por assunto), juntados em `dados.ts`. Teste `tests/unit/guia.test.ts` falha se um item de `NAV_ITEMS` ficar sem explicação completa, ou se sobrar explicação de tela que saiu do menu.
- Atalhos novos: `g h` abre o Guia (AppShell); `/` foca a busca do Guia; `/guia` entrou na área "arquivo" da trilha.

## 2. Decisões e o porquê
- Cada item de dado tem o campo `fonte` (arquivo do repo): o pedido era "não invente"; o que não tem fonte não entra.
- "Em construção" foi lido dos MDs de 31/10 e 01/11 (GVI, CGV, TRI, CONTINUIDADE, C4); é fotografia do dia, precisa ser relida a cada versão.
- `ITENS_DO_FOCO.crm` ganhou `guia`; o teste de `auditoria.test.ts` foi ajustado.

## 3. Armadilhas
- Worktree novo sem `node_modules`: junctions para o de outro worktree com `@alloc/quick-lru` e `@next/env` (ex.: `gvi-spiders-na-galaxia-4e0dc1`), mais `packages/ui/node_modules` (lucide-react). O `node_modules` da raiz principal não sobe o painel.
- Sessão de teste local: cookie `sintetica_session` = base64url de `{userId,email,role,createdAt,expiresAt}` (sem segredo); a API do Fly responde 401 a ela, então as telas abrem sem dados reais.
- Typecheck e vitest rodaram na VPS (`~/build/guia`, worktree detached de `origin/guia`; o `git fetch` da VPS só mapeia a main, buscar a branch com `branch:refs/remotes/origin/guia`).
- Heredoc com acento falha às vezes no Bash do Windows; Python ou a ferramenta Write resolvem.

## 4. Como continuar
Cada versão: linha em `novidades.ts`, explicação das telas novas, revisão de `em-construcao.ts`. Se o Gabriel quiser destaque de elementos na tela real, o gancho é o campo `passos` + `TourNaTela` (falta um seletor estável por passo, ex. `data-guia`).

## 5. Ligações
`docs/diario/execucoes/GUIA-tutorial--MD_EXECUCAO.md`, `apps/painel/features/guia/README.md`, [[2026-10-31--claude-code--trilha-e-animacoes]], `docs/integracoes/universo.md`.
