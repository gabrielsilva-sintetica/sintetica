# Galáxia viva: agentes visíveis (quem trabalha e quem trabalhou em cada seção) — MD de execução

Início 31/10/2026. Chat `agentes-visiveis` (Claude Code), worktree `gvi-agentes-visiveis-cc8724`, branch `claude/gvi-agentes-visiveis-cc8724`, aberto pela fábrica de peças (`local_1b049ad9`). Plano mestre: `GVI-galaxia-viva--MD_EXECUCAO.md`; continua a frente 3 (`GVI-agentes-em-acao--MD_EXECUCAO.md`). Supabase: item `claude-code-gvi-agentes-visiveis` (`scripts/frota/sessoes-galaxia-viva.json`).

## Pedido (palavras do Gabriel, 31/10)
"ainda não vejo os workers, o que tá sendo mudado, as naves da Distilla que estiveram ali logo antes porque fiz mudanças de frontend hoje ... Precisa fazer sentido de verdade, entendeu?"

## Por que nada aparecia (diagnóstico com o dado de produção)
- **GET fleet** (31/10, 18 h): 34 agentes; nenhum com execução aberta num planeta de cliente com seção. Os chats da galáxia viva estão todos em `painel-a2a` (a sede, que não tem seções). O `vps-distilla-iocus` estava ocioso (as duas execuções de teste já tinham acabado) e a `maquina-viva` tinha execução com a seção `sistema-de-parcerias` (da K2CON) mas o agente é do `painel-a2a`.
- **O trabalho real de hoje está no Git:** 143 commits no IOCUS desde 0 h (Admin: remodelagem, check-up, Planta, Eventos com CRM, Check-in e Faturamentos, NFC agora; App: "Lançamento em breve"; Backend: check-up e NFC), 13 na Plataforma e 5 no Admin da Áurea. Todos de chats do Claude Code (coautoria Claude) que commitam direto no repositório: não passam pela fila da VPS nem pelo `ingest_event`, então a frota não sabia deles.
- **Quem terminava sumia sem marca:** a ação partia em 6,5 s e nada ficava na seção.

## O que foi feito
1. **Dado por código, sem IA** (`scripts/galaxia/rastros_das_secoes.py`): commits das últimas 48 h de todas as branches de cada repositório de cliente → passagem na seção cujas pastas tocaram (mesma branch, até 90 min de folga), com quem (Distilla nas telas de front-end, worker do Claude Code no resto, pessoa sem Claude), gesto pelos arquivos, telas (rota pelo caminho), arquivos, assuntos e branch → `project_sections.metadata.rastro` pela `upsert_project_section` (só grava quando muda). De trás para frente: as 48 h cobrem o dia inteiro de hoje. Timer na VPS a cada 5 min (`scripts/galaxia/deploy/`, clone próprio `~/rastros-repo` na main, repositórios da máquina viva).
2. **Execuções da frota com seção:** `recent_runs` do cartão da seção (migration `20261031250000`, da sessão `secao-abre-projeto`) entra no mesmo rastro (as duas da Distilla pela fila no Admin do IOCUS).
3. **Galáxia** (`rastros.ts`, `acoes.ts`, `AcaoNaSecao.tsx`, `acoes.module.css`, `frota-api.ts` lê `rastros`):
   - commit há menos de 20 min = a nave vai à seção e age (Distilla com a estação e as naves dela; drone do Claude Code com a carga), igual à execução da frota; ao parar, parte;
   - quem já foi deixa **rastro** por 12 h: pegada no chão na cor do último gesto e, de perto, a nave apagada num leque abaixo da obra, com a trilha de saída; até 4 por seção;
   - foco (mouse, toque) diz quem foi, há quanto tempo, os assuntos ou o resumo, as telas, os arquivos e a branch (`textoDaPassagem`); sem texto fixo;
   - naves pela fábrica, pelo índice do bucket (`pecas/nave-distilla-reconstruir` já está; `nave-distilla-pintar`, `nave-worker`, `nave-gerente`, `industria-orbital` entram sozinhas quando publicadas), com a peça do catálogo de reserva.
4. Critério completo em `apps/painel/features/agentes/frota/POSICOES.md`, "Rastro na seção".

## Tópicos
- [x] Leitura: plano mestre, frente 3, contrato de seções, níveis de detalhe, frota de produção, repositórios na VPS.
- [x] Diagnóstico (acima).
- [x] Script do rastro; rodado na VPS com dado real (IOCUS Admin 5 passagens/117 commits, App 3, Backend 3, Agente NFC 1; Áurea Plataforma 8, Admin 4) e gravado no banco.
- [x] Galáxia: typecheck limpo e 691 testes (55 arquivos, 8 novos em `galaxia-rastros.test.ts`) na VPS (`~/build/gvi-visiveis/repo`).
- [x] Conferência local (porta 3233, frota de produção pelo Fly): 1440 — no IOCUS, o chat da branch `feat/admin-nfc` agindo agora no Admin, Backend e Agente NFC; rastros da Distilla no Admin ("há 54 min" Eventos/CRM, "há 1 h" as duas execuções da fila, "há 6 h" Planta) e no App ("há 2 h" Lançamento em breve); o foco responde em cada nave. 375 — três naves agindo com andaime, 5 rastros na tela, sem rolagem lateral.
- [x] Combinado com `secao-abre-projeto` por mensagem: eu não toco no painel de hover/clique (`PainelLateralDoProjeto`, `EstacoesDoPlaneta`, `CartaoFlutuante`, `GalaxiaDaFrota`); `frota.rastros` e `textoDaPassagem` ficam prontos para o painel da seção usar.
- [x] Publicado na main por push (`674654d2`); typecheck e 710 testes na VPS depois do merge com a main (aranhas do Spider).
- [ ] Timer na VPS: a instalação (`scripts/galaxia/deploy/instalar-vps.sh`, serviço persistente do usuário) foi barrada pelo classificador do agente. O rastro já gravado no banco é o das 18 h de 31/10; sem o timer ele não se renova. Com o OK do Gabriel:
  ```bash
  ssh -i ~/.ssh/sintetica_vps sintetica@187.41.108.43 'bash -s' < scripts/galaxia/deploy/instalar-vps.sh
  ```

- [x] Painel da seção (liberado pela `secao-abre-projeto` depois do 65abd5eb): bloco **Esteve aqui** em `PainelDaSecao` (commits das últimas 12 h: assunto, quem, telas, commits, arquivos, branch, há quanto tempo) e quem commita agora entra no **Agora**. Typecheck e 716 testes na VPS; conferido na tela local: Admin do IOCUS com NFC (há 32 min), Eventos (há 1 h), Planta e check-up (há 6 h); em 375 o painel cabe (297 px), sem rolagem lateral.

## Achados
- Fila da VPS (aviso da fábrica, 31/10): 28 pedidos da Distilla nas últimas 24 h, só 2 viraram execução com seção. Conferido pelo `vps_pedidos_listar`: os 2 eram os únicos com `ref.projeto` (Admin do IOCUS); os outros 26 mexem no próprio painel (peças do Antigravity, Wan, desenho das seções, trilha), que é a sede e não tem seções, então não há planeta onde mostrá-los. Os 2 briefs da máquina viva trazem `ref.corpo = secoes/k2con--sistema-de-parcerias`: o executor passa a tirar projeto e seção daí (`alvoDoPedido`, 14 testes). Vale para os próximos pedidos depois que o executor reiniciar com a main na VPS (o mesmo passo da frente 3, com o OK do Gabriel).
- O banco levou de 17 a 40 s por chamada e devolveu 503 por alguns minutos às 18 h (VPS com carga 12); o script tenta três vezes com 120 s. Um minuto depois respondia em 0,05 s.
- `/srv/sintetica/sintetica` na VPS estava na branch `perf/cache-teia-frota` de outro chat; por isso o timer usa clone próprio na main.
- O painel do projeto em foco diz "IOCUS Park Indoor ainda não tem agente trabalhando" enquanto há chat commitando no Admin; o painel é da sessão `secao-abre-projeto` (avisada).
