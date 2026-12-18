# Galáxia: posições com porquê — MD de execução

- **Pedido (Gabriel, 2026-10-30):** "nas constelações, os posicionamentos precisam fazer sentido; os planetas de clientes precisam ter um tipo de localização lógica; as estações de agentes uma localização que faz sentido também; cada lugar tem que ter um porquê, não é pra ser aleatório [...] as naves, os rádios, as interconexões".
- **Branch:** `claude/galaxia-posicoes-56cfa1` (sessão filha da C4). **Critério escrito:** `apps/painel/features/agentes/frota/POSICOES.md`.

## 1. Como era (mapa do que nascia de onde)
Tudo em `features/agentes/frota/galaxia.ts` (`montarGalaxia`):
- Centrais: ordem fixa por papel, a partir de -135°, sem relação com a sede.
- Planetas: com agente primeiro, depois **ordem alfabética**, espalhados por igual (`vagasNaOrbita`); a sede e os especialistas ocupavam cantos sem que os planetas soubessem.
- Estações do Vega: nos dois maiores vãos entre centrais (geometria pura).
- Luas: ângulo inicial = fatia + `hash(slug) % 30` e volta = `50 + hash % 50` (pseudo-sorteio por slug).
- Nave: tamanho `[16,20,24][i % 3]` por índice da rota.
- Fixos e coerentes já: sol no centro, sede no canto oposto aos especialistas, especialistas em leque, linhas de comando (pai → projeto), naves só com tráfego e no sentido dos dados.

## 2. O que mudou (cada posição agora vem de um dado e leva o `porque`)
1. **VEGA Retro de frente para a sede** (atualiza o painel; a sede é o painel): o anel dos centrais gira para isso.
2. **Planeta com trabalho do lado de quem o comanda** (direção média dos centrais com linha de comando até ele); **sem agente na fila do Task Giver** no cinturão, **mais tarefas em aberto primeiro** (`tasks.open` de `GET clients`, hook novo `useTarefasDosClientes`). Sem o dado, ordem alfabética dita no cartão.
3. **Cantos reservados**: nenhum planeta de cliente cai onde moram a sede e os especialistas.
4. **Estações do Vega no vão entre planetas**, onde há tráfego; reserva nos maiores vãos.
5. **Estações da Sintetica**: interno junto da sede, produto mais perto do Vega, por nome.
6. **Luas**: começam no alto, ordem por camada e nome, volta pelo peso do corpo (worker 45 s, gerente 75 s, indústria 100 s, estação 130 s), não pelo estado (mudaria o giro no meio da tela) nem por hash.
7. **Nave** cresce com o nº de agentes do destino.
8. **Porquê visível**: campo `porque` em cada corpo; "Por que aqui" no cartão, "Por que fica aqui" no painel do projeto e nos `<title>`.

## 3. Achados de dado (ditos, não escondidos)
- Todos os clientes têm o **mesmo** `created_at` (importação de 2026-10-28 22:31:49): não dá para ordenar por chegada; por isso a fila usa tarefas em aberto.
- Hoje só a Áurea tem agente trabalhando; os outros 4 clientes ativos ficam no cinturão. Prospects do CRM sem projeto não aparecem (sem trabalho deles na frota).
- A ordem dos diretores centrais continua fixa por papel (decisão de desenho, não de dado). Está dito no `POSICOES.md`.

## 4. Conferência
- Tela com dado real (o Fly respondeu 502 durante a sessão; o espelho local serviu a cópia real da frota e dos clientes capturada às ~21h): paisagem 1440 e retrato 375 conferidos, cartão do Task Giver, painel da Áurea e do K2CON, títulos das estações do Vega.
- Testes: `tests/unit/galaxia-posicoes.test.ts` (13: determinismo sem `Math.random`, Retro×sede, comandante×planeta, fila por tarefas, sem carteira, cantos, relés, interno×produto, porquê em todo corpo, luas, vagas); `frota.test.tsx`, `galaxia-antigravity.test.tsx` e o resto da suíte do painel passam (500). Falham 2 testes do `SubagenteCard` só porque o ambiente local resolve `@painel/vega` da `main` antiga (junção de `node_modules`); não são desta mudança.
- Não conferido: a tela em produção (sem login no navegador do app).

## 5. Como continuar
- Quando um cliente novo ganhar agente, o planeta sobe da fila para o anel de trabalho do lado do diretor dele sem mudar código.
- Se o Gabriel quiser que a ordem dos diretores centrais também venha de dado, dizer qual dado (hoje não há).

## 6. Estações de serviço com conexão real (retomada na conta nova, 2026-10-31)
- A sede ganhou o anel de fora com as estações dos serviços reais (Supabase, Fly.io, Vercel, GitHub, Google Drive), paradas no lugar (`posicaoDosServicos`, começa no alto, sentido horário), cada uma com a doca de onde sai a nave.
- **Porquê da nave do serviço:** `useConexoesDosServicos` lê `GET connections` (o mesmo de /conexoes) a cada 60 s; a nave só voa quando a conexão existe e não está caída; o ciclo é 7 s + a latência da última verificação (resposta lenta = nave lenta); degradada ou caída = doca vermelha; sem conexão verificada = porta fechada, sem nave. Os slugs batem com o banco (`supabase`, `fly`, `vercel`, `github`, `google-drive`).
- Portos: um por planeta com tráfego, do lado médio de onde vêm as naves (antes era um porto por rota, empilhados); emissor sem rota mostra a doca de repouso.
- Conserto: o `<title>` das estações tinha quebra de linha dentro de aspas simples (quebrava o build).
- Typecheck e testes rodados na VPS (`~/build/galaxia-posicoes`), não no computador do Gabriel: tsc limpo, 586 testes passando. De quebra: lista de telas do teste B9-3 ganhou `spider`, `universo` e `vps`; teste do mapa do Spider sem estreitamento de tipo.
- Conferido com dado real (build de produção na VPS + espelho): as 5 estações mostram a conexão real no título (ex.: Supabase ok 39 ms, Fly.io ok 397 ms); sem estouro em 375 e 768 (quadro no `mobile-visualizacoes--MD_EXECUCAO.md`).

## 7. Receitas salvas (31/10)
- Spider: `agentes/spider/TREINAMENTO.md` §7.5 (conferir branch do painel com dado real pela VPS + espelho, medir estouro, publicar).
- Distilla: `agentes/distilla/04_receitas_e_snippets.md` §12 (movimento que conta um dado real: naves das estações de serviço).
- BASE do Vega (`services/agente`) não mexida: sem `memoria:indexar`.

## Para a VPS (pedidos que o controle enfileira para o Claude e o Antigravity da VPS)
Cada pedido sai de branch própria cortada da `main` (`vps/galaxia-<nome>`), testa na VPS (receita do Spider §7.5) e publica por push na `main` depois de `git merge origin/main`. A arte da galáxia é do chat "Galáxia: acabamento": nenhum pedido aqui reescreve as peças dele. Briefs no PromptLens, do geral ao particular, fechando com o que evitar.

1. **Antigravity: sinal de estado na doca das estações de serviço.** *(concluído na branch `vps/galaxia-doca-estado`, 2026-10-31)*
   - Brief: painel espacial interno da Sintetica; galáxia `/`; as 5 estações de serviço em volta da sede; hoje a doca só muda de âmbar para vermelho. Desenhar três estados da luz da doca (ok, degradado, caído) e um pulso curto quando a verificação chega (`verificadoEm` muda), em SVG/CSS no `DocaDeNaves.tsx`; leitura em 375 px; desligado com `prefers-reduced-motion`.
   - Evitar: texto fixo no desenho, mexer nas imagens `estacao-servico-*.webp`, cor fora da paleta de `packages/ui`.
   - Arquivos: `features/agentes/frota/DocaDeNaves.tsx`, `galaxia.module.css`, `features/agentes/frota/GalaxiaDaFrota.tsx`, `tests/unit/galaxia-antigravity.test.tsx`.
   - O que foi feito:
     - `DocaDeNaves.tsx` ganhou `estado` (`'ok' | 'degraded' | 'down' | 'unknown' | 'degradado' | 'caido'`) e `verificadoEm` (`string | null`), mantendo `alerta` compatível (`resolverEstadoDaDoca`).
     - Três estados desenhados por cor (somente tokens de `packages/ui/src/styles/tokens.css`: `#34d399` `--ok`, `#ffcf70` `--spider-solda` / `#c9a38a` `--warm`, `#f87171` `--danger`, `#eaf3ff` `--spider-hi`, `#6b7789` `--spider-lo`, `#11151c` `--spider-ink`, `#0a0a0c` `--bg-surface`, `#000000` `--bg-main`) e por forma geométrica sem texto fixo: `ok` (barra contínua e faróis circulares com anel duplo estável), `degraded` (barra tracejada e faróis em losango com cadência `.docaLuzDegradada`), `down` (porta trancada em `0`, trava em `X` sobre as folhas e faróis de alerta duplo `.docaLuzCaida`).
     - Leitura em 375 px (`longe` com raio mínimo em pixels de tela via `1 / nivel.pxPorUnidade`): anel + núcleo circular em `ok`, anel tracejado + losango em `degraded`, anel + `X` em `down`.
     - Pulso curto (`850 ms`, `.docaPulsoVerificacao` / `.docaPulsoOnda`) disparado quando `verificadoEm` muda, desligado em `prefers-reduced-motion: reduce` (no hook e no CSS).
     - `GalaxiaDaFrota.tsx` passa `estado={estado?.status}` e `verificadoEm={estado?.verificadoEm}` para a doca de cada uma das 5 estações de serviço da sede.
   - Resultado dos testes na VPS: `npx vitest run tests/unit/galaxia-antigravity.test.tsx tests/unit/galaxia-posicoes.test.ts tests/unit/galaxia-polimento.test.ts tests/unit/galaxia-controles.test.tsx tests/unit/frota.test.tsx tests/unit/pecas-visuais.test.tsx` (111 testes passando) e `npx tsc --noEmit` (0 erros).
2. **Claude: teste unitário das estações e dos portos.**
   - Brief: `posicaoDosServicos` (anel parado, começa no alto, sentido horário), `duracaoDoCicloDoServico` (7 s + latência/60, teto 30, 12 s sem latência) e `montarRotas` (um porto por planeta, na média das direções dos emissores; emissor mais perto puxa o porto para ~metade do caminho) ainda não têm teste. Acrescentar em `tests/unit/galaxia-posicoes.test.ts`, sem rede.
   - Evitar: `Math.random`, depender do relógio.
   - Teste: `npx vitest run tests/unit/galaxia-posicoes.test.ts` na VPS.
3. **Claude: o hook das conexões sem buscar duas vezes.**
   - Brief: `/conexoes` e a galáxia leem `GET connections` cada um por si; quando a pessoa passa de uma tela para a outra, a busca se repete. Levar `useConexoesDosServicos` e a tela de Conexões a um cache comum curto (o mesmo padrão de `useTarefasDosClientes`, se houver) e revalidar a cada 60 s.
   - Evitar: mudar o contrato da API, apagar o `POST connections/{slug}/check`.
   - Teste: `tests/unit/` da galáxia e de conexões; `npm run typecheck`.
4. **Claude: busca da galáxia acha a estação pelo estado.**
   - Brief: `busca-galaxia.ts` lista as estações pelo nome; acrescentar o estado da conexão ao `sub` ("Estação da sede · ok · 39 ms") e deixar a busca por "caído" ou "degradado" achar a estação com problema.
   - Evitar: rótulo fixo novo na tela; texto só no resultado da busca.
   - Teste: `tests/unit/galaxia-controles.test.tsx`.
   - **Feito (31/10, branch `vps/galaxia-busca-estado`):** `corposDoSistema(s, conexoes?)` em `busca-galaxia.ts` recebe o mapa de `useConexoesDosServicos` e monta o `sub` como `Estação da sede · <estado> · <ms> ms · <papel>` (estados: ok, degradado, caído, sem verificação; sem conexão carregada o estado some). `GalaxiaDaFrota.tsx` passa `conexoes` ao `useMemo` dos corpos. A busca por "caído"/"caido"/"degradado" acha a estação com problema (o `pontos` já olha o `sub`). Nenhum rótulo novo na tela. Testes: 3 casos novos em `galaxia-controles.test.tsx`; `npx vitest run tests/unit/galaxia-controles.test.tsx tests/unit/galaxia-polimento.test.ts` = 26 passam; `npx tsc --noEmit` limpo. Sem conferir: tela real (resultado da busca no navegador) e `next build`.
5. **Antigravity: medição automática de estouro como teste e2e.**
   - Brief: o medidor de estouro (seção da receita do Spider §7.5) virou rotina manual; transformar em teste Playwright em `apps/painel/tests/e2e/` que abre `/`, `/spider`, `/vega` e `/vega?aba=conexoes` em 375 e 768 com `PAINEL_MOCK=1`, espera `[data-corpo]` quando houver e falha se algum elemento sair da largura sem recorte.
   - Evitar: rodar no computador do Gabriel (só VPS), screenshot como critério.
   - Teste: `npx playwright test tests/e2e/<arquivo>` na VPS.

## 8. Pedido VPS item 2: teste das estações e dos portos (2026-10-31, branch `vps/galaxia-teste-estacoes`)
- Acrescentados 6 testes em `apps/painel/tests/unit/galaxia-posicoes.test.ts`: `posicaoDosServicos` (começa no alto, horário, raio fixo, parado), `duracaoDoCicloDoServico` (7 s + latência/60, teto 30, 12 s sem latência ou indefinido) e `montarRotas` (um porto por planeta; média das direções; emissor perto puxa o porto para 0,55 da distância; sentido ida/volta). Sem rede, sem `Math.random`, sem relógio.
- Resultado: `npx vitest run tests/unit/galaxia-posicoes.test.ts` na VPS, 19 de 19 passando (eram 13). Sem mudança de código de produção.
- Não conferido: typecheck e o resto da suíte (só o arquivo do item foi rodado).
### Pedido VPS 3 — conexões sem buscar duas vezes (31/10/2026, branch `vps/galaxia-conexoes-cache`)
- Causa: `useConexoesDosServicos` (galáxia) e `useConnections` (via `useResource`) chamavam `buscarConexoes` cada um por si; `useTarefasDosClientes` não é cache (só um intervalo próprio), então não havia padrão a copiar.
- Feito: `apps/painel/features/conexoes/cache-de-conexoes.ts` (TTL 20 s, busca única em voo, `invalidarConexoes()`); a galáxia e a tela de Conexões leem por `buscarConexoesEmCache`; a galáxia segue revalidando a cada 60 s; "Verificar agora", salvar validade e "Tentar de novo" invalidam o cache antes de reler. `POST connections/{slug}/check` e o contrato da API intactos. `tests/unit/setup.ts` limpa o cache a cada teste.
- Testes: `tests/unit/cache-de-conexoes.test.ts` (5 casos, novo). `npx vitest run` em cache-de-conexoes, galaxia-*, fluxos-operacao, alerta-de-chaves, telas: 8 arquivos, 153 testes passando. `npm run typecheck`: sem erros.
- Sem conferir: suíte completa, navegação real galáxia ↔ `/vega?aba=conexoes`; `useAlertasDeChaves` continua com busca própria (10 min), fora do cache.

## 9. Pedido VPS item 5: medição de estouro como teste e2e (2026-10-31, branch `vps/galaxia-estouro-e2e`)
- Novos: `apps/painel/tests/e2e/estouro.spec.ts` e `playwright.estouro.config.ts` (config própria: sobe `next dev` com `PAINEL_MOCK=1`, sem Docker nem o global-setup da pilha). 4 telas (`/`, `/spider`, `/vega`, `/vega?aba=conexoes`) × 375 e 768 = 8 testes. Falha se elemento com caixa fora de `clientWidth` não tem ancestral com `overflow-x` hidden/clip/auto/scroll, ou se `scrollWidth` do documento passa de `clientWidth`. Sem screenshot.
- Achado: com `PAINEL_MOCK=1` o BFF não serve `fleet` (404) e o cliente não entra em demonstração, então `/` mostrava "A frota não respondeu" e `[data-corpo]` ficava em 0 (o zero falso da receita). O teste dá uma frota de exemplo a `/` por `page.route('**/api/fleet')` e espera `[data-corpo]` > 0 ali; nas outras telas espera até 5 s se houver.
- Resultado na VPS: `npx playwright test -c tests/e2e/playwright.estouro.config.ts` → 8 de 8 passando (54 s). Sem mudança de código de produção; nenhum estouro encontrado.
- Não conferido: o teste nunca foi visto falhando de propósito (sem estouro injetado); `typecheck` e vitest não rodados; `/spider`, `/vega` e a aba de conexões em mock não têm `[data-corpo]`/dados reais (conexões sem API respondem 404 em mock), então medem a casca da tela.

