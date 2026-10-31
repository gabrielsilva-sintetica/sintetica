# Galáxia viva: a seção abre o projeto — MD de execução

Início 31/10/2026. Chat `gvi-secao-abre-projeto` (Claude Code), worktree `gvi-secao-abre-projeto-be7e2f`, branch `claude/gvi-secao-abre-projeto-be7e2f`, aberto pelo chat de controle da galáxia viva. Plano mestre: `GVI-galaxia-viva--MD_EXECUCAO.md`. Supabase: item `claude-code-gvi-secao-abre-projeto` (`scripts/frota/sessoes-galaxia-viva.json`).

## Pedido do Gabriel (31/10, palavras dele)
- "Ao clicar numa seção dentro do planeta tem que mostrar aquele projeto! E não tirar o zoom, uai"
- "passo o mouse e não tenho ainda o painel na nossa identidade visual, não vejo nada, só desenhos genéricos! Precisa fazer sentido de verdade"

## O que mudou
| Onde | O quê |
|---|---|
| `supabase/migrations/20261031250000_painel_secao_ultimas_execucoes.sql` | `_section_card` traz `recent_runs` (6 últimas execuções da seção, com agente, estado, resumo, branch). Aplicada em produção (ensaio desfeito antes), linha `INFRA-GVI-SECAO-001`, commit e push na hora (`2ec6624a`) |
| `frota-api.ts` | a seção ganha `deploy` (`deploy.targets`), `execucoesAbertas` (`runs_open`) e `ultimasExecucoes` (`recent_runs`), que a API já mandava ou passou a mandar |
| `EstacoesDoPlaneta.tsx` | sem `<title>`; a seção vira botão (teclado também), o clique para no próprio corpo (não sobe ao planeta) e chama `SecoesContexto.aoAbrir`; mouse e foco mostram o cartão; anel teal tracejado na seção aberta |
| `PainelLateralDoProjeto.tsx` | modo seção (`PainelDaSecao`): tipo de quem, estado, Agora, Por último, resumo, porquê, pastas, commits, arquivos, último commit, deploy, execuções abertas, agentes da seção (falar pelo Vega) e as últimas execuções; voltar ao projeto e fechar. A lista "Seções do projeto" abre cada seção |
| `CartaoDoCorpo.tsx` (novo) | o cartão de quem é na identidade do painel (mesmo vidro e faixas do cartão dos agentes) para seção, planeta, sede, estação do Vega, especialista, serviço da sede, nave, sol e agente agindo na seção; contexto `CartaoDosCorpos` |
| `GalaxiaDaFrota.tsx` | `secaoAberta`; foco separado da câmera: clicar no planeta já de perto não mexe na câmera (só voa quando está longe ou pela busca); fechar o painel e Esc soltam o foco e a câmera fica; o painel do planeta de perto, fechado, não volta sozinho; todos os `<title>` da galáxia saíram |
| `AcaoNaSecao.tsx` | sem `<title>`; o agente agindo mostra o cartão (o que faz agora, onde, quem comanda, branch, última mensagem) |
| `CartaoFlutuante.tsx` | posicionamento virou `usePosicaoDoCartao` (o cartão dos corpos usa o mesmo) |

Nenhuma `<image>` nova (o cartão é HTML; as seções seguem no `CorpoEmNiveis`, que já leva `DECODIFICAR_NA_HORA`).

## Tópicos
- [x] Leitura: CLAUDE.md, plano mestre, contrato das seções, código da galáxia.
- [x] Migration `recent_runs` aplicada e publicada (`2ec6624a`).
- [x] Clique na seção abre o painel dela; câmera parada.
- [x] Cartão de quem é em seção, planeta, sede, estação, especialista, serviço, nave, sol e agente agindo.
- [x] Typecheck, 683 testes e `next build` na VPS (`~/build/gvi-secao`).
- [x] Conferência local (`next dev` porta 3211 com a API de produção, cookie de sessão local) por Chromium headless (o painel de browser do app não desenha com a janela da sessão escondida): 1440 — cartão do IOCUS ("Por último: Distilla na VPS · Admin"), cartão do Admin, clique no Admin abre o painel com a câmera idêntica (`transform` igual antes e depois), voltar ao projeto, fechar com a câmera idêntica, nenhum `<title>` no SVG; 375 — clique no Admin abre a gaveta da seção, câmera idêntica, fechar mantém.
- [x] Push na main.
- [x] Spider (TREINAMENTO §7.x), Distilla (receitas §21), contrato `secoes-dos-projetos.md`, memória.

## Segunda rodada (31/10, achado do chat agentes-visiveis)
O painel e o cartão diziam "nada em execução" enquanto um chat commitava no Admin. Agora "Agora", "Por último" e o estado da seção, do planeta e da nave contam os rastros do Git (`frota.rastros`, `rastros.ts`; trabalhando = commit há menos de 20 min). O painel do projeto ganhou o bloco "Agora" (frota e chats commitando nas seções); o da seção, "Esteve aqui" (commits das últimas 12 h; quem commita agora fica no "Agora"). Clique no rastro ou na nave agindo de perto abre a seção (antes subia ao planeta, e em 375 o rastro cobre o centro da seção); de longe, clicar na nave agindo sobre o planeta abre o projeto (antes não fazia nada). Publicado em `ebff835d`; typecheck, 717 testes e build na VPS; conferido em 1440 e 375 (cartão do Admin: "trabalhando · Distilla commitando").

## Fica para depois (dado, não código)
- "Agentes nesta seção" mostra só quem está marcado nela agora (`metadata.section` do agente ou execução aberta); as execuções passadas aparecem em "Últimas execuções".

## RETOMADA
Ler este MD e a memória `docs/memorias/2026-10-31--claude-code--gvi-secao-abre-projeto.md`. Teste da tela: script Playwright descrito na memória (cookie `sintetica_session`, porta 3211, configuração `gvi-secao-web` no `.claude/launch.json`).
