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

## Testes
- `npm test` em `services/maquina-viva` na VPS: 7 de 7. Spider: 50 de 50.
- `maquina-viva plano` contra o banco real: 9 projetos, 19 seções, 19 corpos a criar, 2 por ciclo.
- Teste sem modelo (L7, `teste-sem-modelo`): em andamento. Ver a retomada.

## Medido
- O Real-ESRGAN na CPU com 4 ampliações ao mesmo tempo deixa a carga em 27 nos 8 núcleos. A sugestão de `flock` foi mandada à fábrica.

## RETOMADA
1. Conferir o teste sem modelo: `node services/maquina-viva/bin/maquina-viva.mjs teste-sem-modelo` na VPS (com `MAQUINA_FABRICA` apontando para o fabrica.py enquanto ele não está na main).
2. Quando o `fabrica.py` chegar à main, o timer começa a produzir sozinho, 2 corpos por ciclo. Primeiro corpo real: rodar `ciclo --so secoes/k2con--sistema-de-parcerias`.
3. Galáxia: o corpo `secoes/...` aparece pelo `CorpoEmNiveis` (frentes motor-lod, projetos-dos-planetas e agentes-em-acao). Conferir em 1440 e 375.
