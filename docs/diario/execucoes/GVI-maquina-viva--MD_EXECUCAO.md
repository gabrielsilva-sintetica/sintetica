# Galáxia viva, frente 5: máquina viva na VPS — MD de execução

Início em 31/10/2026, no chat `maquina-viva`, worktree `gvi-maquina-viva-0feb59`, branch `claude/gvi-maquina-viva-0feb59`. O plano mestre está em `GVI-galaxia-viva--MD_EXECUCAO.md`. Código: `services/maquina-viva/` (README com o ciclo, os comandos e as variáveis).

## Pedido (Gabriel, 31/10)
"Montar uma máquina viva dentro da VPS que cria os elementos novos à medida que novos projetos aparecem." Cada ciclo e cada peça devem ser avisados ao Supabase; os pedidos vão para a fila da VPS; a máquina é auditada pelo Spider.

## O que existe agora
| Peça | Onde | Estado |
|---|---|---|
| Serviço (Node, sem dependências) | `services/maquina-viva/` | na main, instalado na VPS (`maquina-viva.timer`, a cada 20 min, systemd de usuário `sintetica`) |
| Manifesto da máquina | `painel.galaxia_pecas` + `galaxia_peca_gravar`, `galaxia_pecas_listar`, `galaxia_peca_ver`, `galaxia_peca_apagar` (migration `20261031200000`) | aplicada no remoto por `psql`, com a linha em `schema_migrations` |
| Pirâmide lida pela galáxia | bucket `galaxia-lod` (contrato `docs/integracoes/niveis-de-detalhe.md`, frente motor-lod) | a máquina publica pelo `piramide.py` |
| Seções | `painel.project_sections` / `list_project_sections` e `scripts/galaxia/varrer_secoes.py` (frente projetos-dos-planetas) | 19 seções no banco; o plano real já vê as 19 sem peça |
| Fábrica | `scripts/pecas/fabrica.py` (frente fabrica-de-pecas), com fila própria em `~/.sintetica/maquina-viva/pecas-maquina.json` | ainda fora da main: até ela chegar, o ciclo só percebe (`esperandoLinha` no estado.json) |
| Frota | agente `maquina-viva` (Indústria, `cloud_vm`, no Grok Machine); execução por ciclo (projeto `painel-a2a`) e por peça (projeto e `data.section` da peça) | pronto |
| Spider | checagem `services/spider/checagens/maquina-viva.mjs`, o timer em `servicos-da-vps.mjs`, a tarefa `pecas-da-galaxia` em `capacidade.mjs` e a entrada `maquina-viva` no playbook | instalado em `/opt/spider` (50 testes passando) |

## Decisões e porquês
- **Encadear, não refazer.** A máquina chama a fábrica (frente 4) e o cortador da pirâmide (frente 1) por subprocesso e lê as seções da frente 2. Assim nada é duplicado e cada frente continua dona do seu código.
- **Dois manifestos, cada um com o seu papel.** O da pirâmide (`galaxia-lod/<corpo>/manifesto.json` e `indice.json`) é o que a galáxia lê, sem deploy. O `painel.galaxia_pecas` guarda o que a máquina fez: o dado real, o brief, os pedidos, o estado e a versão. É dele que sai o "refazer quando mudou bastante".
- **Refazer.** A impressão digital (sha1 do texto do dado real) diz se algo mudou. A semelhança de Jaccard, abaixo de `MAQUINA_REFAZER_ABAIXO_DE` (0,55, padrão de ritmo), diz se mudou bastante.
- **Brief.** O sujeito por código sempre existe (metáfora pelo que a seção faz). Com `MAQUINA_BRIEF=fila`, a Distilla o reescreve pela fila da VPS (tipo `plano`); sem resposta em 30 min, vale o sujeito por código.
- **Corpo que já está no índice sem ter passado pela máquina** (feito pela fábrica ou à mão) não é refeito.

## Rodada 3 (31/10, noite): teste real com IA, galáxia na tela e Colab
Pedido do chat de acabamento: teste com IA num corpo novo de verdade, conferir na galáxia em 1440 e 375, timer sozinho e o envio ao Colab.
- **Método do dado real (fábrica):** sujeito do dado real (leitura pelo Cursor (CLI), resumo, porquê, contexto da empresa), escala pelo tamanho e farol da Sintetica; recorte da seção sai da MESMA textura que a galáxia desenha (`src/textura.mjs`, hash comparado com o `galaxia.ts` real por teste).
- **Colab:** `src/colab.mjs` + `MAQUINA_COLAB=on` na VPS; Drive verificado da VPS; receita da T4 do Estúdio Wan (11,8 s por peça). O operador rodar o script a partir do pedido não foi verificado.
- **Teste com IA: concluído (31/10 a 1/11).** Projeto `teste-maquina-viva` e seção `obra-de-teste` (marcados como teste): o timer pegou sozinho, com a **leitura do repositório pelo Cursor** (nessa rodada ainda pela API, cursor-1, 109 a 136 s), o **brief pela Distilla na fila**, a vista na Oficina GPT, a **ampliação no Colab** (889 s na primeira, quando o operador demorou a pegar o pedido; 131 s na segunda), o corte (z0..3, 85 e 79 ladrilhos), a publicação no `galaxia-lod` e o registro (`galaxia_pecas` `pronta`, `ampliado_por = real-esrgan-x4plus-colab`). O planeta falhou na primeira tentativa (a vista não saiu da Oficina) e o ciclo seguinte refez sozinho. Depois do teste: ladrilhos, manifestos, índice, registro e fila local apagados (166 arquivos), projeto e seção arquivados, `MAQUINA_DETALHE=gpt` de volta, espelho e servidor local desligados.
- **Galáxia na tela (painel local com espelho de leitura, sem login real):** o corpo da seção de teste aparece como complexo com vias iluminadas no terreno (401 px a ×51) e o planeta de teste carrega o corpo gerado (`pecas/planeta-teste-maquina-viva`), os dois **sem deploy** (o build do painel era anterior à publicação). Em 375: sem estouro horizontal, a seção de teste entra no DOM (95 px, com imagem) ao aproximar; o banner do app cobre parte do quadro. O pane do app tem 1024 de largura: 1440 foi emulado (medida do DOM), não enquadrado.

### O que sobra
- Operador do Colab: o pedido da máquina foi atendido (o Grok rodou o script), mas a primeira rodada levou 15 min até alguém pegar; o prazo de 20 min com queda para a CPU cobre.
- `secoes/aurea-custodia--estacao` aparece em `criar` em todo ciclo porque a fábrica tem a peça `secao-aurea-custodia--estacao` como `vista-na-fila` (travada); a máquina a pula por ser da fábrica.
- Drive: sobraram arquivos de teste em `pecas-ampliacao/` (entrada, saída, feitas e `teste-vps`); os scripts atuais não apagam.

## Rodada 2 (31/10, noite): revisão, limpeza, Cursor e Colab
Pedido do Gabriel: ver o que melhorar e onde há erro, documentar todo o processo, revisar o painel, limpar o finalizado (só nos logs), evitar acúmulo de testes, usar o Cloud Cursor e o Origin para repositório e pôr o Colab no fluxo. Documento completo em `docs/integracoes/maquina-viva.md`.
- **Limpeza:** migration `20261031240000` (aplicada) com `painel.frota_arquivar_finalizados`; 19 chats e bots finalizados arquivados (52 → 33 agentes ativos), nada apagado; a máquina arquiva sozinha ao fim de cada ciclo (`MAQUINA_ARQUIVAR`, comando `limpar`).
- **Eventos de teste:** o ciclo vazio deixou de emitir execução na frota; só emite quando há corpo sendo gerado.
- **Cursor:** `src/cursor.mjs` lê o repositório da seção pelo Cursor e põe o resultado no brief (**até 01/11 por Cloud Agent na API; trocado em 02/11 pela CLI via fila `cursor-leitura`**, porque o Gabriel proibiu Cloud Agent e API). Leitura real da VPS: Sistema de Parcerias da K2CON, cursor-1, 99 s.
- **Capacidade e Colab:** `src/capacidade.mjs` usa a decisão do Spider; sem folga (hoje 4,49 por núcleo), adia. Envio ao Colab **não construído**: o desenho está na seção 6 do documento (Real-ESRGAN na T4 e loops Wan).
- **Testes:** 12 da máquina e 51 do Spider passando. Teste com IA em projeto real e conferência em 1440 e 375 seguem para a primeira seção ou projeto novo.

## Mudança de conceito (frente 2, 31/10, pedido do Gabriel)
A seção deixou de ser "estação orbital": é **estrutura viva no chão do planeta** (região, cidade, complexo de prédios, obra), com a arte nascendo do **recorte da textura do próprio cliente** (img2img) e borda em alfa. A máquina já gera o sujeito assim (`src/brief.mjs`) e marca a seção com a família `terreno`. A fábrica ainda não tem essa família: as 19 seções ficam em `semFamilia` e nada é gerado até ela existir (pedido mandado à frente 4). Planeta e estação de projeto continuam liberados (`MAQUINA_FAMILIAS=estacao,planeta`), mas hoje todos os projetos têm peça no catálogo, então não há o que gerar além das seções.

## Estado em 31/10, fim do dia
`MAQUINA_FAMILIAS=estacao,planeta,terreno` está ligado na VPS. As 19 seções estão na fila própria da fábrica (`assets-src/galaxia/pecas-gvi.json`, 85 peças), que as gera; a máquina as pula (`agora: []`) e cuida só de seção, planeta ou estação **nova** dali em diante. O primeiro corpo gerado pela máquina e a conferência em 1440 e 375 saem na primeira seção nova.

## Testes
- `npm test` em `services/maquina-viva`: 7 de 7. Spider: 50 de 50.
- `maquina-viva plano` contra o banco real: 9 projetos, 19 seções, 19 corpos a criar (seção mais ativa primeiro).
- **Teste sem modelo (L7) passou duas vezes** na VPS: vista pronta, Real-ESRGAN a 4096, alfa, pirâmide z0..3 com 72 ladrilhos publicada no `galaxia-lod`, manifesto e índice com 200, tudo apagado no fim. Na segunda rodada os eventos da frota entraram (execução no projeto da peça com `section_id`).
- **Teste com IA em projeto real: não feito.** A tentativa com `secoes/k2con--sistema-de-parcerias` foi parada de propósito quando o conceito mudou (o brief orbital não vale mais); a linha e os pedidos de brief foram limpos. Falta a família `terreno` da fábrica.
- **Conferência da galáxia em 1440 e 375: não feita**, pelo mesmo motivo (ainda não há corpo de seção publicado de verdade).

## Medido
- O Real-ESRGAN na CPU com 4 ampliações ao mesmo tempo deixa a carga em 27 nos 8 núcleos. A sugestão de `flock` foi mandada à fábrica.

## RETOMADA
1. Quando a fábrica tiver a família `terreno`: pôr `MAQUINA_FAMILIAS=estacao,planeta,terreno` em `~/.sintetica/maquina-viva.env` (e ajustar `linha.mjs` se o recorte for argumento). O timer produz 2 seções por ciclo; para forçar uma: `ciclo --so secoes/k2con--sistema-de-parcerias`.
2. `fabrica.py` já está na main (3502c785).
3. Galáxia: o corpo `secoes/...` aparece pelo `CorpoEmNiveis` (frentes motor-lod, projetos-dos-planetas e agentes-em-acao). Conferir em 1440 e 375.

## Rodada 4 (02/11): Cursor só pela CLI
A regra do Gabriel de 01/11 (Cursor só pela CLI `agent`, nunca Cloud Agent nem API) contrariava o `cursor.mjs` da rodada 2, que criava Cloud Agent por `POST /v1/agents` (e o teste real da rodada 3 usou isso). Corrigido: a máquina pede `cursor-leitura` na fila da VPS e o motor `cursor` do executor roda a CLI no clone (caminho absoluto). Testado de verdade: K2CON `apps/parceiros`, 17,8 s, cursor-2. 17 testes passando. Grok: a máquina não usa Grok diretamente; só o passo do Colab passa por um Grok Bot (o operador do `colab-vm`), cuja conta ela não escolhe; sem resposta em 20 min a ampliação cai na CPU.
