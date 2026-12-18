# Memória — Galáxia viva: a seção abre o projeto (31/10/2026)

Chat `gvi-secao-abre-projeto`, branch `claude/gvi-secao-abre-projeto-be7e2f`. MD: `docs/diario/execucoes/GVI-secao-abre-projeto--MD_EXECUCAO.md`.

## Estado
No ar pela main. Clique numa seção dentro do planeta abre o painel dela (dado real: varredura, `recent_runs`, frota) sem mexer na câmera; fechar e Esc não tiram o zoom; cartão de quem é na identidade do painel em todo corpo da galáxia (nenhum `<title>` nativo sobrou no SVG).

## Rastros do Git
O que está sendo feito agora vem também dos commits (`frota.rastros`, chat agentes-visiveis): um chat commitando numa seção conta como trabalhando. Use `agoraNaSecao`, `ultimoNaSecao`, `estadoDaSecao` e `agoraNoProjeto` de `CartaoDoCorpo.tsx` com `frota.rastros`, nunca só a frota.

## Decisões
- Foco do projeto e câmera são coisas separadas: o foco abre o painel; a câmera só voa quando está longe do planeta (ou pela busca, ou por "Ver todos os planetas" / 0 / reset).
- Ações e cartão por contexto (`SecoesContexto` em `EstacoesDoPlaneta.tsx`, `CartaoDosCorpos` em `CartaoDoCorpo.tsx`), não por prop.
- `recent_runs` no cartão da seção (migration `20261031250000`, aplicada).

## Como conferir a tela sem a janela visível
O painel de browser do app congela (`requestAnimationFrame` parado) quando a sessão não está aberta numa janela. Usar Playwright com Chromium headless (`node_modules/playwright` do worktree) contra o `next dev` local: cookie `sintetica_session` = base64url de `{userId,email,role,createdAt,expiresAt}`, rolar até `[role="application"]`, clicar no planeta, roda do mouse sobre `[data-corpo="secoes/iocus--admin"]` até a seção crescer, comparar o `transform` de `g[class*="camadaCorpos"]` antes e depois do clique. Em 375, contexto sem `isMobile` (a roda não chega no modo celular).
