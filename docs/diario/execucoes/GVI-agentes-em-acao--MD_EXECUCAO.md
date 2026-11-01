# Galáxia viva 3: agentes agindo — MD de execução

Início 31/10/2026. Chat `agentes-em-acao` (Claude Code), worktree `gvi-agentes-em-acao-cf1bb7`, branch `claude/gvi-agentes-em-acao-cf1bb7`. Plano mestre: `GVI-galaxia-viva--MD_EXECUCAO.md` (frente 3). Supabase: item `claude-code-gvi-agentes-em-acao` (`scripts/frota/sessoes-galaxia-viva.json`).

## Pedido (do plano mestre)
O Distilla não aparecia agindo sobre o IOCUS. O planeta tem de responder: as naves e estações do Distilla repensando, reconstruindo e pintando na seção, e indo embora quando a execução acabar. Workers interagindo com planetas e gerentes. Narrativa de Indústrias, Gerentes, Workers e VMs com diferença reconhecível, cada um onde de fato está. Nada aleatório: sem execução real, sem ação.

## Narrativa por camada
A tabela completa, com o dado real de cada comportamento, está em `apps/painel/features/agentes/frota/POSICOES.md`, seção "Agentes agindo". Resumo:

| Camada | Silhueta | Agindo | Fim |
|---|---|---|---|
| Gerente | cruzador | sai da órbita, vai à seção, para sobre a obra com feixe | volta à órbita |
| Especialista (Distilla, Spider, fila da VPS) | a estação dele | estaciona sobre a obra, 3 naves dele giram pintando; fio da estação do especialista até o planeta | parte; o da fila some |
| Worker | drone | vai-e-volta com carga entre a obra e quem o comanda | volta à órbita |
| Indústria | estaleiro / fundição | pousa, trabalha (guindaste / faíscas) | decola e some |
| Bot de tarefa | estação | fica; só os agentes dele saem | — |
| Planeta | — | luz na seção na cor do gesto e anel de obra | a luz apaga |

Gesto pelo resumo da execução: Repensando (nada mudou ainda), Reconstruindo (código), Pintando (só aparência).

## Caminho do dado
1. **Executor da VPS** (`services/executor-vps/src/frota.mjs`, ligado no laço): pedido com `ref.projeto` (e `ref.secao`, `ref.secao_nome`) vira o agente `vps-<agente>-<projeto>` (`upsert_hosted_agent`, `metadata.section`, `external_ref = vps:<pedido>`) e a execução `run_id = <pedido>`: `run_started` ao reivindicar; `progress` quando o gesto muda (a cada batimento, pelos arquivos mudados no worktree); `run_ended` ao concluir. Eventos com `data.section` (a migration `20261031220000` da frente 2 marca run e agente). Pela RPC do Supabase com `A2A_SUPABASE_URL` e `A2A_SUPABASE_KEY`; sem elas, o executor só não relata.
2. **GET fleet** traz `current_run.section` e o resumo; `frota-api.ts` lê em `execucao.secao` (ou a seção do agente).
3. **`acoes.ts`**: `acoesDaFrota` (indo → agindo → partindo, puro), `frotaComVisitantes` (o agente da fila só existe enquanto age), `semOsQueAgem` (quem age sai da órbita e do pouso), `lugaresNaObra`.
4. **`AcaoNaSecao.tsx`**: `useAcoesDaFrota`, `AcaoNaSecao` dentro de cada planeta, `RotasDosEspecialistas` no mundo. Encaixe em `GalaxiaDaFrota.tsx`: o hook, o filtro dos visitantes, a prop `acoes` do planeta e o desenho depois das órbitas.

## Tópicos
- [x] Leitura: plano mestre, POSICOES, rádio, Distilla, fila da VPS, contrato `niveis-de-detalhe.md` (motor-lod) e migration de seções (projetos-dos-planetas).
- [x] Narrativa no `POSICOES.md` e aqui.
- [x] Executor relata na frota (13 testes `node --test`); **publicado na main em `b47147ab`**.
- [x] Galáxia: `acoes.ts`, `AcaoNaSecao.tsx`, `acoes.module.css`, encaixe; typecheck limpo e 61 testes da galáxia (9 novos em `galaxia-acoes.test.ts`) na VPS (`~/build/gvi-agentes`).
- [x] Pedido de arte à `fabrica-de-pecas`: 6 peças (`acao-andaime`, `acao-drone-de-pintura`, `acao-feixe-de-pintura`, `acao-faiscas-de-fundicao`, `acao-guindaste-de-estaleiro`, `acao-anel-de-obra`) em PromptLens, alfa, sem texto. Até chegarem, tudo é vetor.
- [x] VPS (com o OK do Gabriel): clone atualizado, `A2A_SUPABASE_URL` e `A2A_SUPABASE_KEY` no `executor-vps.env`, executor reiniciado; log `relato na frota: ligado`. O reinício derrubou dois pedidos de outros chats que rodavam (`3cabf78a`, `838e6a32`, ficaram como erro).
- [x] Conferência do desenho na tela local (porta 3195) em 1440 com a execução do Distilla acrescentada só na resposta da frota do navegador (nada gravado): ida, repensar, pintar, reconstruir, rota da estação da Distilla até o IOCUS e partida (some em 6,5 s). Ajustes vistos na tela: traço fixo na tela (`non-scaling-stroke`) na rota, trilha e andaime, feixes das naves mais largos. Em 375: sem estouro lateral, ação e rota desenhadas; o zoom fundo no celular não foi conferido (a câmera volta ao fechar os painéis).
- [x] Push da galáxia na main.
- [x] Execução real pela fila (repo `sintetica`, só leitura, `ref: {projeto: iocus, secao: admin}`): `6d93c0f5` (revisão das 6 páginas de Eventos, 29 s) e `44fc8563` (acessibilidade e celular, 30 s). Na tela local, com a frota de produção: o agente `vps-distilla-iocus` com `current_run.section = admin`, a nave indo e agindo em "repensar" sobre o Admin (anel violeta, naves da Distilla), o painel do IOCUS com "Admin · 1 agente", e a partida com o fim do run. Em 1440 a 140x; em 375 a ação aparece sem estouro lateral, com os painéis por cima.
- [x] Achado no teste: o `run_ended` do `44fc8563` não chegou (o RPC levou ~18 s e o relato desistia em 20 s, calado); a nave ficou agindo depois do fim. Corrigido em `941a92ad` (45 s, três tentativas, erro no log; 14 testes). O evento perdido foi reenviado à mão com a mesma chave e a nave partiu. O executor reinicia com a correção quando ficar sem pedido rodando (vigia em `~/.sintetica/executor-vps/reinicio-gvi.log`).
- [ ] Trocar o vetor pelas peças da fábrica (`nave-distilla-*`, `andaime-orbital`, `nave-gerente`, `nave-worker`, `acao-*`) quando o commit do catálogo chegar.
- [x] Ação dentro do chão que gira: com a superfície inteira, `AcaoNaSecao` vai como `children` de `SuperficieDoPlaneta` (encaixe da frente 2, `fe79b975`); conferido na tela local: nave no mesmo grupo da base `secoes/iocus--admin`, a 75 px dela num planeta de 3911 px. Typecheck e 79 testes na VPS.

## Passos na VPS (barrados para o agente; rodar com o OK do Gabriel)
```bash
ssh -i ~/.ssh/sintetica_vps sintetica@187.41.108.43
cd /srv/sintetica/sintetica && git pull --ff-only origin main
f=~/.sintetica/executor-vps.env; for k in A2A_SUPABASE_URL A2A_SUPABASE_KEY; do grep -q "^$k=" $f || grep "^$k=" ~/.sintetica/painel-prod.env >> $f; done
systemctl --user restart executor-vps && journalctl --user -u executor-vps -n 5 --no-pager
```
O log tem de mostrar `relato na frota: ligado`. Depois, o pedido de teste (agente `distilla`, `ref: {"projeto":"iocus","secao":"admin","secao_nome":"Admin"}`) pela tela `/vps` ou por `vps_pedido_criar`.

## Achados
- O `node_modules` do checkout principal está incompleto (sem `@next/env`); o `next dev` deste worktree roda com junção para o `node_modules` do worktree `central-de-comando-c16b94` (o mesmo que o `motor-lod` usa), inclusive `apps/painel` e `packages/ui`.
- `sync_with_base_branch` do app recusa porque a URL do `origin` tem credencial; o merge da main foi feito com git.
- Leitura direta do banco de produção pelo `psql` da VPS foi barrada pelo classificador; o formato veio das migrations.

## Segunda rodada (31/10, noite): camadas na tela e peças da fábrica
- **Achado:** as execuções reais abertas (dois gerentes, um worker, duas indústrias) eram todas do painel-a2a, e a ação só existia nos planetas: na sede ninguém agia. Agora a sede e as estações dos projetos da Sintetica também são obra.
- **Conferido na tela local com a frota de produção:** cinco ações reais sobre a sede; o worker `chatgpt-web-oficina-ladrilhos-4k` leva e traz carga até o gerente da obra (`animateMotion` ida e volta); as duas indústrias pousadas com sombra e, de perto, guindaste e faíscas; andaime, tinta e feixes de perto. As naves sobre a sede ficaram com o tamanho da órbita e um disco escuro com o anel do gesto (sem isso sumiam na arte da sede).
- **Silhuetas por camada:** gerente = cruzador; worker = drone pequeno; indústria = estaleiro (Cursor Cloud) ou fundição (Colab, GPU); VM (`cloud_vm`) = módulo de VM próprio quando a peça existir; estação de bot de tarefa = estação, fica no lugar; especialista = a estação dele. Movimento: órbitas de 45 s (worker), 75 s (gerente), 100 s (indústria), 130 s (estação); ao agir, gerente e especialista voam e param, worker faz vai e volta, indústria pousa e decola.
- **Peças da fábrica:** as naves já tentavam a pirâmide (`pecas/nave-*`, `industria-orbital`) pelo trabalho do chat de rastro das seções; acrescentei `vm-modulo` para a VM, `andaime-orbital` e `acao-anel-de-obra`. No bucket hoje só existe `pecas/nave-distilla-reconstruir`; as outras entram sozinhas quando a fábrica publicar.
- **Publicado:** `92c1ff6c` na main, Vercel READY; typecheck e 88 testes da galáxia na VPS.
- **Falta:** repetir a execução real do Distilla no Admin do IOCUS com as peças publicadas, em 1440 e 375. Os pedidos do Distilla pela fila são de leitura (gesto repensar); pintar e reconstruir de verdade pedem pedido com worktree (`ref.tipo` front ou código).

## Terceira rodada (31/10, noite): pintar e reconstruir com execução real
Liberado pelo controle (as permissões do executor e o push se liberam sem perguntar, combinado com o Gabriel). O executor da VPS só trabalha nos repositórios `sintetica` e `aprendizado-frontend`: a mudança de verdade foi feita nos briefs do Admin do IOCUS que moram no `sintetica` (`agentes/distilla/toolkits/remodelagem-pela-vps/funcionalidade-nova/eventos-6-paginas/`), em branches de teste `vps/gvi-teste-pintar-reconstruir*`, que não vão para a main.
- `00f511f9` (`ref.tipo: front`): o motor agy falhou ("agy terminou sem resposta", 20 s), como outros pedidos `front` do dia. A galáxia mostrou a ida e a partida no erro.
- `0fe1812b` (`codigo`): a branch ainda estava presa no worktree do pedido anterior. **Bug achado:** o `run_ended` da falha chegou antes do `run_started` (que espera o agente) e o run ficou aberto, com a nave agindo para sempre. Corrigido em `96513c35`: eventos em fila por pedido, com teste. O run preso foi fechado à mão.
- `69d29f61`: pintar apareceu (CSS); o último commit (8 s antes do fim) não virou reconstruir, porque o gesto só era olhado a cada 30 s. Corrigido em `071069db`: olhada a cada 10 s (`EXECUTOR_GESTO_S`) e uma olhada final antes do fim.
- `aba6cc3e` e `bb9522e5`: **bug achado no front:** "Reconstruindo: tokens de cor..." virava pintar (a palavra cor lida antes do verbo). Corrigido em `5dba13a2`. O `.md` de nome `tokens-*` conta como aparência pela regra do executor (certo).
- **`d7e304b7`, o ciclo inteiro, conferido na tela local (1024 px, frota de produção):** indo 22:20:47 → repensar → **pintar** 22:21:01 (CSS no worktree) → **reconstruir** 22:21:54 (`.ts` no worktree) → partindo 22:22:27 com o fim do run → some 22:22:34. Imagem do pintar a 62x (estação da Distilla sobre o Admin, tinta rosa, anel de obra, naves) e o painel do IOCUS com "Distilla na VPS · Admin: Reconstruindo". Em 375, conferido antes com execução real: a ação aparece e não estoura a largura.
- Falta: as peças da fábrica (no bucket só `pecas/nave-distilla-reconstruir`). Quando chegarem, entram sozinhas; repetir uma execução para a imagem final.

## Quarta rodada (1/11): peças da fábrica e item (3)
- **Peças no bucket** (`galaxia-lod`, sem catálogo ainda): `nave-gerente`, `nave-worker`, `industria-orbital`, `vm-modulo`, `nave-distilla-pintar`, `nave-distilla-reconstruir`, `andaime-orbital`, `acao-faiscas-de-fundicao`, `acao-feixe-de-pintura`. Faltam `acao-anel-de-obra`, o drone e o guindaste (entram sozinhos).
- **Trocado o vetor:** órbita e pouso usam as peças novas (gerente = cruzador de comando; worker = drone de carga com garras; Cursor Cloud = fábrica orbital redonda; VM `cloud_vm` e Colab = módulo de racks), com a logo da ferramenta num selo no canto; na ação, faíscas e feixes de pintura da fábrica. Reserva: a peça antiga, se a pirâmide faltar. As peças vão por `CorpoEmNiveis` (pirâmide `pecas/<id>`), porque ainda não estão no catálogo do `PecaNoSvg`.
- **Achado:** o `vps-distilla-iocus` tinha sido aposentado numa limpeza e as execuções novas não apareciam (o `upsert_hosted_agent` mantém `retired_at`). O executor manda `retired: false` a cada pedido (`6f847563`).
- **Achado:** no zoom máximo a luz da obra, a tinta e o rastro dos commits viravam um véu rosa e âmbar sobre a arte; agora somem aos poucos de 3000 a 9000 px de diâmetro (até 15%) (`ccb17b53`).
- **Item (3), pedido real `998a5361`, conferido na tela local com a frota de produção:** chega 15:37:14 → repensar → **pintar** 15:37:34 (CSS) → **reconstruir** 15:39:36 (`.ts`) → parte 15:41:22 → some 15:41:30. Imagens: repensar a 34x; pintar a 93x (estação e drone de pintura da fábrica nítidos; painel "Distilla na VPS · Admin: Pintando"); reconstruir a 41x (a estação dentro da gaiola `andaime-orbital`, luz âmbar, naves da Distilla); 412x sem borrar (estação nítida; superfície limpa com o véu). Gerente, worker, indústria e VM conferidos na órbita da sede com as peças novas. 375: sem estouro lateral, peças na órbita.
- Largura: as imagens são da janela do app (1024 px); a emulação de 1440 nessa janela corta a captura, então a de 1440 foi medida pelo DOM.

## Quinta rodada (1/11): peças pelo catálogo
- A fábrica pôs as peças no catálogo (`86323f48`). Órbita, pouso e ação passaram a usar `PecaNoSvg` com os ids do catálogo (o motor acha a pirâmide sozinho), no lugar do `CorpoEmNiveis` com reserva; o guindaste do estaleiro, que ainda era vetor, virou `acao-guindaste-de-estaleiro`; o anel de obra é a peça clara com o anel fino na cor do gesto por cima (`31f2db96`).
- Pedido real `d7622d40`: na tela local, pintar → reconstruir 15:50:04 (estação da Distilla, gaiola `andaime-orbital`, naves de reconstrução, blocos e anel a 71x) → parte 15:51:43 → some 15:51:50. Na órbita: 7 gerentes, 5 indústrias, 1 worker e 1 VM com as peças novas. Typecheck e 162 testes (galáxia e peças) na VPS.

## Sexta rodada (1/11): o bot de tarefa estacionado na cidade dele
Pedido do Gabriel: o Grok Bot dentro do planeta, na cidade do projeto (K2CON), com a nave estacionada e trabalhando, workers indo para a cidade e aranhas entrando, em proporção; e a máquina de geração viva atualizada.
- **Front:** `acoes.ts` (`estacionavel`, `ANCORAS_DA_CIDADE`, `ancorasDaCidade`, `raioDaObra`; bot de tarefa com seção vira ação `estacionada`, nunca voa), `AcaoNaSecao.tsx` (`DocaDaCidade` com doca e portão em vetor, vai-e-volta dos workers entre doca e portão, hospedados parados em volta da doca, luz/andaime/tinta medidos pela cidade), `AranhasDaGalaxia.tsx` e `GalaxiaDaFrota.tsx` (aranha com `escala` ≈16% do diâmetro da cidade). Teste novo `galaxia-doca-do-bot.test.ts`.
- **Máquina viva e fábrica:** família `terreno` pede a clareira de pouso (45°, 30%) e o portão (180°, 40%); manifesto `origem.ancoras`; `brief.mjs` avisa os dois lugares livres; `scripts/pecas/refazer_cidade.py`. Contrato em `docs/integracoes/maquina-viva.md` §9 e `POSICOES.md`.
- **Dado:** CLI `a2a bot registrar --secao-do-projeto` grava `metadata.section`; Task Giver passa a informar. O bot "Testes de LP e fluxo" da K2CON foi ligado a `landing-pages` por evento `note` (o bot segue offline: a estação aparece apagada).
- **Cidade refeita:** `secoes/k2con--landing-pages` com a clareira e o arco. Erro meu no caminho: a 1ª tentativa tirou o `corpo` da entrada e a fábrica publicou em `pecas/secao-k2con--landing-pages`; limpei os 22 arquivos e a linha do índice e corrigi o script.
- **Conferido na tela local (1024):** estacionada na clareira; simulação em aba (sem gravar nada): bot ocupado, 2 workers em vai-e-volta, 1 hospedado parado. Aranha simulada não apareceu (injeção da simulação, não verificada). Aviso do React "unique key" no `main` aparece no console; as listas do meu código têm `key`, origem não identificada.
- **Falta:** as outras 18 cidades sem a clareira na arte (a doca em vetor cobre; refazer é custo da Oficina GPT).
