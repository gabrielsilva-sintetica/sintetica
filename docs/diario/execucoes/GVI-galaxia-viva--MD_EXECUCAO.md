# Galáxia viva: zoom total, projetos por planeta, agentes agindo e máquina que cria peças sozinha — MD de execução (controle)

Início 31/10/2026. Chat de controle desta frente: o chat da galáxia (polimento), na pasta principal. Cada frente abaixo tem um chat próprio, em worktree próprio, e publica por push na main depois de conferir a tela local em 1440 e 375.

## Pedido do Gabriel (31/10, palavras dele, resumidas sem perder nada)
- Muitas partes da galáxia não deixam aproximar até o fim ou, aproximadas, **perdem toda a definição**.
- Os workers ainda **não interagem de fato** com os planetas, com os gerentes etc.
- Alguns elementos **não foram repensados para a narrativa** de Indústrias, Gerentes etc.: diferenças reconhecíveis.
- É preciso **renderizar e criar muitos elementos** para chegar ao nível de qualidade e de detalhe: workers, VMs etc. **aparecendo onde de fato estão**, nas estações e nos planetas.
- **Reconhecer os projetos de cada planeta.** Exemplo: o Sistema de Parcerias não apareceu no planeta da K2CON, e foram criados os continentes mas não a estação do Sistema de Parcerias.
- **Estudar renderização de videogame**: vários níveis de zoom, entrada em seções e estações, cache e memória, gerar vários pedaços em 4K de um elemento para manter coesão ao aproximar, e renderizar isso bem.
- Exemplo vivo: numa execução, o Distilla não aparecia agindo sobre o IOCUS. O planeta do IOCUS precisa **responder**:
  - um zoom que mostre as naves e estações do Distilla **repensando, reconstruindo, pintando**, e elas **indo embora quando acabar**;
  - os projetos Admin, WebApp e Site dentro do IOCUS.
  - "Tudo de todo projeto tá nos repositórios."
- Montar **uma máquina viva dentro da VPS** que cria os elementos novos à medida que novos projetos aparecem.
- "Gera o necessário de chats e manda isso pra VPS executar, com calma, até realmente resolver." Usar **toda IA possível ao mesmo tempo**, principalmente as que quase não têm limite, como o **Wan 2.2 open source na VM do Colab**.
- "Não deixa de **avisar pro nosso Supabase** tudo que tá fazendo": cada chat e cada execução registrados na frota (`scripts/frota/registrar_sessoes.py`), e os pedidos da VPS na fila (`painel.vps_pedidos`).

## Frentes (um chat cada)
| Frente | Chat | Arquivos que são dela | Entrega |
|---|---|---|---|
| **1. Motor de níveis de detalhe** | `motor-lod` | `features/agentes/frota/` (motor: câmera, carregamento por nível, cache), contrato `docs/integracoes/niveis-de-detalhe.md` | Estudo de renderização de jogo aplicado; pirâmide de ladrilhos por corpo (quadtree, como mapa e textura virtual); troca por nível sem perder definição em nenhum corpo; orçamento de memória e cache (LRU em memória, cache do navegador); entrada em seções e estações (portais do `/universo`) |
| **2. Projetos dentro dos planetas** | `projetos-dos-planetas` | dados: migration de subprojetos/seções, varredura dos repositórios por código, rota da API, `galaxia.ts` só na parte de estações de projeto (com o chat 1) | Cada planeta com as estações dos seus projetos reais, tirados dos repositórios (`C:\dev\K2CON`, `C:\dev\IOCUS_Park\iocus`, `C:\dev\AureaCustodiaMVP`…): K2CON com Sistema de Parcerias (portal `apps/parceiros`), Social Selling, LPs, Marketing; IOCUS com Admin, App/WebApp, Site, Backend, NFC… Cada execução da frota marcada com o projeto e a seção em que age |
| **3. Agentes agindo** | `agentes-em-acao` | componentes de ação sobre a superfície e as estações; narrativa visual por camada | Quem trabalha **vai até onde trabalha** (Distilla sobre o Admin do IOCUS: naves e estações dela repensando, reconstruindo, pintando; vão embora no fim da execução); gerente, worker, indústria, VM e estação com diferença reconhecível; o planeta responde (luz, obra, andaime) |
| **4. Fábrica de peças 4K** | `fabrica-de-pecas` | `scripts/pecas/`, `assets-src/galaxia/`, originais fora do Git, bucket | Peças de cada elemento em vários pedaços 4K coesos (estações por projeto, naves por camada, planetas por ladrilho), com Wan 2.2 no Colab, Oficina GPT da VPS, Gemini, Grok, Antigravity ao mesmo tempo; Real-ESRGAN na VPS; corte em pirâmide no formato do contrato da frente 1 |
| **5. Máquina viva na VPS** | `maquina-viva` | serviço novo na VPS (`services/` + `deploy/`), registro no Spider | Serviço que percebe projeto ou seção nova (banco e repositórios), escreve o brief PromptLens, chama a fábrica (frente 4), amplia, corta, publica e grava o manifesto no Supabase; a galáxia lê o manifesto, sem deploy |
| **6. Spiders na galáxia** (pedido do Gabriel, 31/10: "tem que ter os spiders também na galáxia viva") | `spiders-na-galaxia` `local_3b7132a0` | módulo comum das aranhas (tirado de `features/spider/mapa/`), camada das aranhas na galáxia, estação do Spider | Aranhas reais saem da estação do Spider por fio de teia até o corpo que auditam ou consertam, agem e voltam (fio recolhe no fim do caso); estação vira a casa das aranhas, com portal para `/spider` |

## Ordem e dependências
- A frente 1 publica **primeiro o contrato** (`niveis-de-detalhe.md`: formato da pirâmide, nomes de arquivo, níveis, manifesto). As frentes 3, 4 e 5 leem o contrato antes de gerar ou cortar. Enquanto ele não existe, começam pelo estudo e pelo levantamento.
- A frente 2 publica o **formato dos projetos/seções** (tabela e rota) cedo; as frentes 3 e 5 dependem dele.
- Arquivos compartilhados (`GalaxiaDaFrota.tsx`, `galaxia.ts`): quem for mexer avisa o chat dono da parte por mensagem. Nunca reescrever posições e conexões do `POSICOES.md` sem dado novo.

## Como cada chat trabalha (ordens que já existem)
- **Compilar fora do PC.** Build, typecheck, testes, Real-ESRGAN e corte vão para a VPS (`ssh -i ~/.ssh/sintetica_vps sintetica@187.41.108.43`). GPU vai para as VMs do Colab, onde o Wan 2.2 é tratado pelo chat [Estúdio Wan](#local_6487ac7f-aa47-4b42-9541-5e699340747c). Local fica só com edição, Git e conferência de tela.
- **Fila da VPS** (`painel.vps_pedidos`, `vps_pedido_criar`, tipos `codigo`/`front`/`plano`/`leitura`, agente `gpt` para a Oficina GPT). Usar ao máximo para subtarefas em paralelo, cada uma com `ref.branch` própria (`vps/gvi-<item>`).
- **Prompts no método PromptLens** (8 blocos, do geral ao particular, fechando com o que evitar). Visualizações sem texto fixo e com alfa. Toda peça gerada passa por upscaling: Gemini do navegador, ou Real-ESRGAN na VPS quando a cota acabar.
- **Supabase.** Cada chat se registra e atualiza a própria execução em `scripts/frota/sessoes-galaxia-viva.json`, rodando `python scripts/frota/registrar_sessoes.py scripts/frota/sessoes-galaxia-viva.json` ao começar, a cada etapa e ao terminar (trocar `resumo` e subir `versao`, senão o evento sai como duplicado; `fim: true` e `estado: idle` no fim). Antes de editar o JSON, puxar a main: os cinco chats escrevem nele.
- **Registro do que funcionou.** Vai para o Spider (`agentes/spider/TREINAMENTO.md`) e para a Distilla (`agentes/distilla/04_receitas_e_snippets.md`).
- **MD de execução e memória.** Cada chat mantém o MD de execução próprio, com o prefixo `GVI-<frente>`, e grava a memória em `docs/memorias/`.
- **Pronto** = publicado na main e conferido na tela em 1440 e 375.

## Estado
- 31/10: chats abertos e registrados na frota do Supabase (`upsert_hosted_agent` + `ingest_event`, os seis itens ok): motor-lod `local_0af2c921`, projetos-dos-planetas `local_916f22c0`, agentes-em-acao `local_d2c765c7`, fabrica-de-pecas `local_1b049ad9`, maquina-viva `local_9e8cd630`.
- [ ] 1 motor-lod
- [x] 2 projetos-dos-planetas: 19 seções no banco (`project_sections`), varredura `scripts/galaxia/varrer_secoes.py`, `GET /sections`, bases na superfície; publicado e conferido em 1440 e 375 (`GVI-projetos-dos-planetas--MD_EXECUCAO.md`)
- [ ] 3 agentes-em-acao
- [ ] 4 fabrica-de-pecas
- [ ] 5 maquina-viva
- [x] 6 spiders-na-galaxia: módulo comum `features/spider/aranhas/` (mapa e galáxia com as mesmas aranhas), uma aranha por caso aberto com desenho por programa e interação no corpo (inspecionar, soldar, tecer, capturar), fio de teia da estação até o alvo e recolhido quando o caso fecha, ronda e rádio; peças 4K pedidas à fábrica; conferido em 1440 e 375 (`GVI-spiders-na-galaxia--MD_EXECUCAO.md`)

## Conferência do controle (31/10, noite): o que falta para dizer "tudo"
O Gabriel pediu: só parar quando realmente tiver tudo. Conferido na tela local (1440) e na VPS contra o pedido dele. Os itens abaixo estão com as frentes, que respondem só quando conferirem na tela.
- **Zoom até o corpo em foco** (`motor-lod`): com `/?foco=iocus`, o botão + aproximou no centro do quadro e o planeta saiu da vista (×13, só estrelas). Fazer o zoom ir ao corpo em foco e pôr "Ir até aqui" nas seções.
- **Busca de seções** (`projetos-dos-planetas`): "admin" na busca da galáxia só achou o bot da Áurea.
- **Peças 4K** (`fabrica-de-pecas`): 93 peças na VPS, 26 publicadas, 19 substituídas, 29 na fila de vista e 19 na de detalhe. Enquanto elas não chegam, o motor corta as peças antigas e as ações e camadas ficam em vetor.
- **Troca do vetor pelas peças e confirmação das camadas** (`agentes-em-acao`), **peças e estação das aranhas** (`spiders-na-galaxia`).
- **Máquina viva com IA num corpo novo e conferência na galáxia** (`maquina-viva`): ainda não feito; envio ao Colab só desenhado.
- **Wan 2.2 no Colab**: loops pedidos ao Estúdio Wan (`local_6487ac7f`), a cobrar pela fábrica.

## Fechamento do controle (1/11, manhã)
Conferido pelo controle: main em `83d0089c`; todo o código das frentes está dentro do deploy de produção `b7748027` (Vercel READY; os dois commits depois dele só mudaram documentos, e a Vercel os cancelou). Bucket `galaxia-lod`: 108 corpos no índice (66 peças, 19 seções, 7 aranhas, 9 asteroides, 7 superfícies), todos os manifestos respondendo. Frentes: motor (zoom até o corpo em foco, "Ir até aqui"), seções (19 publicadas, busca acha seção), agentes em ação (peças trocadas, ciclo real do Distilla no Admin do IOCUS, a 412x nada borra), spiders (aranhas e estação de perto ligadas), fábrica (lote fechado, 74 peças publicadas), máquina viva (teste com IA fechado, timer de 20 min rodando). A tela do controle não foi refeita: o `node_modules` compartilhado do checkout principal não sobe o painel; vale a conferência de cada frente em 1440 e 375.
