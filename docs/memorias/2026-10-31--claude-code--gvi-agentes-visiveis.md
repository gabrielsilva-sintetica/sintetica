# Galáxia viva: agentes visíveis nas seções — memória do agente

- **Data:** 2026-10-31 · **Agente:** claude-code · **Projeto/branch:** painel-a2a, `claude/gvi-agentes-visiveis-cc8724` (publicado na main)

## 1. Estado em uma tela
- No ar: cada seção de planeta de cliente sabe quem trabalhou nela nas últimas 48 h (`project_sections.metadata.rastro`) e as últimas execuções da frota (`recent_runs`). O timer `rastros-das-secoes` (a cada 5 min) ainda não está instalado na VPS: a instalação foi barrada pelo classificador e espera o OK do Gabriel (comando no MD de execução).
- Na galáxia de `/`: commit há menos de 20 min = nave agindo na seção (Distilla nas telas, drone do Claude Code no resto); depois, rastro por 12 h (pegada no chão + nave apagada perto da obra, até 4 por seção); o foco diz quem, há quanto tempo e o que mudou.
- Naves pela fábrica no índice do bucket `galaxia-lod`; só `pecas/nave-distilla-reconstruir` estava publicada em 31/10; as outras caem no catálogo até chegarem.

## 2. Decisões e o porquê
- Fonte = Git, não execução inventada — o trabalho de hoje (IOCUS, Áurea) foi feito por chats commitando direto; nenhuma execução existia na frota.
- Front-end de chat do Claude Code numa seção admin/app/site/portal = Distilla — é o subagente e o método de front-end que esses chats seguem (IOCUS: "5 passadas da Distilla").
- Rastro em `metadata` da seção, sem migration nova — o `upsert_project_section` já mescla `metadata`, e o cartão já vai no GET fleet.
- Não toquei no painel de hover/clique — é da sessão `secao-abre-projeto`; deixei `frota.rastros` e `textoDaPassagem` prontos.

## 3. O que aprendi
- `/srv/sintetica/sintetica` na VPS pode estar em branch de outro chat; o timer usa `~/rastros-repo` (sparse, só `scripts/galaxia`, na main).
- Repositórios dos clientes na VPS: `~/.sintetica/maquina-viva/repos/{iocus,k2con,AureaCustodiaMVP}` (a máquina viva mantém).
- O banco às vezes leva 17 a 40 s ou dá 503 por minutos; o script tenta 3 vezes com 120 s.
- Build e testes do painel na VPS: `~/build/gvi-visiveis/repo` (`npm ci -w apps/painel --include-workspace-root`, `npx tsc --noEmit -p .`, `npx vitest run tests/unit/`).
- Variáveis: `A2A_SUPABASE_URL`, `A2A_SUPABASE_KEY` (de `~/.sintetica/painel-prod.env`).

## 4. Como continuar
1. Ver o rastro: `python3 -X utf8 ~/rastros-repo/scripts/galaxia/rastros_das_secoes.py --simular --raiz ~/.sintetica/maquina-viva/repos` na VPS.
2. Projeto novo: só entrar no mapa `scripts/galaxia/secoes.json` (repositório e pastas); o rastro vem sozinho.
3. A sede (`painel-a2a`) não tem seções; os chats do próprio painel continuam sem rastro na galáxia até ela ganhar seções.

## 6. Ligações
`docs/diario/execucoes/GVI-agentes-visiveis--MD_EXECUCAO.md`, `GVI-agentes-em-acao--MD_EXECUCAO.md`, `apps/painel/features/agentes/frota/POSICOES.md` ("Rastro na seção"), `docs/integracoes/secoes-dos-projetos.md`.
