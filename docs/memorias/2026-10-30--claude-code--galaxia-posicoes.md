# Galáxia: cada corpo no lugar que um dado manda — memória do agente

- **Data:** 2026-10-30 · **Agente:** claude-code · **Projeto/branch:** sintetica / `claude/galaxia-posicoes-56cfa1`

## 1. Estado em uma tela
Na Galáxia (`/`) nenhuma posição é sorteada: `galaxia.ts` põe cada corpo por um dado real e cada um carrega `porque` (cartão "Por que aqui", painel "Por que fica aqui", `<title>`). Critério por tipo de corpo em `apps/painel/features/agentes/frota/POSICOES.md`; teste `tests/unit/galaxia-posicoes.test.ts`.
- VEGA Retro de frente para a sede; planeta com agente do lado do diretor que o comanda (pai → projeto); sem agente no cinturão, na fila do Task Giver (mais tarefas em aberto primeiro, `tasks.open` de `GET clients`); cantos da sede e dos especialistas reservados; estações do Vega no vão entre planetas com tráfego; interno junto da sede e produto mais perto do Vega; luas começam no alto e giram pelo peso do corpo; nave cresce com os agentes do destino.

## 2. Decisões e o porquê
- Ordenar por tarefas em aberto, não por data de chegada — todos os clientes têm o mesmo `created_at` (importação de 28/10).
- Giro das luas pelo tipo, não pelo estado — o estado mudaria `animationDuration` e a lua pularia.
- O que não vem de dado está escrito no `POSICOES.md` (ordem dos centrais, raios, atraso das naves, arte genérica por hash). Nada de regra nova (R13).

## 3. O que aprendi
- Worktree sem `node_modules`: junção `apps/painel/node_modules` e `packages/ui/node_modules` para a `main` (`mklink /J`); o `@painel/vega` sai da `main` antiga e quebra 2 testes do `SubagenteCard` (ambiente, não código).
- Para ver a galáxia com dado real sem login: `GET /v1/painel/{fleet,clients}` aceita `Authorization: Bearer $PAINEL_INTERNAL_KEY` (só leitura); um espelho local em Node serve isso ao `next dev` (`PAINEL_API_URL`), com login falso local. Se o Fly estiver fora (502), serve JSON capturado.
- `useMidia`/retrato: o `GalaxiaDaFrota` monta `montarGalaxia` pelo formato; testar paisagem e retrato.

## 4. Como continuar
1. Conferir em produção depois do push (login do Gabriel): cartão do Task Giver e painel da Áurea mostram o porquê.
2. Se surgir dado para ordenar os diretores centrais, trocar a ordem fixa em `montarGalaxia`.

## 5. Pendências e riscos
- A tela de produção não foi conferida por mim (sem login).

## 6. Ligações
`[[2026-10-30--claude-code--galaxia-pagina-inicial]]`, `docs/diario/execucoes/galaxia-posicoes--MD_EXECUCAO.md`.
