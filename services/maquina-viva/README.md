# `services/maquina-viva/` — a máquina viva da galáxia (VPS)

Frente 5 da galáxia viva (31/10/2026). Plano mestre: `docs/diario/execucoes/GVI-galaxia-viva--MD_EXECUCAO.md`. Execução: `docs/diario/execucoes/GVI-maquina-viva--MD_EXECUCAO.md`.

O pedido do Gabriel: "montar uma máquina viva dentro da VPS que cria os elementos novos à medida que novos projetos aparecem". O programa é Node 20, sem dependências, e roda por timer systemd de usuário na VPS (`sintetica@187.41.108.43`). Ele encadeia o que as outras frentes entregam e não refaz nenhuma delas.

## O ciclo (a cada 20 min; o próximo só começa quando o anterior termina)
| Passo | O quê | De onde |
|---|---|---|
| 1. Percebe | projetos do painel (`painel.list_projects`), seções dos repositórios (varredura da frente `projetos-dos-planetas`: `MAQUINA_SECOES_RPC` ou `MAQUINA_VARREDURA_CMD`), catálogo estático de peças, índice da pirâmide (`galaxia-lod/indice.json`), registro da máquina (`painel.galaxia_pecas`) | `src/fontes.mjs` |
| 2. Compara | corpos que deveriam existir: cliente sem planeta próprio, gerando `pecas/planeta-<slug>`; projeto da Sintetica sem estação própria, gerando `pecas/estacao-<slug>`; cada seção, gerando `secoes/<projeto>--<secao>`. Corpo que já está no índice sem ter passado pela máquina fica como está. Corpo pronto cujo dado real mudou bastante (semelhança de Jaccard abaixo de `MAQUINA_REFAZER_ABAIXO_DE`) é refeito | `src/plano.mjs` |
| 2b. Família | cliente → `planeta`; projeto da Sintetica → `estacao`; **seção → `terreno`**: estrutura viva no chão do planeta (região, cidade, complexo, obra), vista de cima, nascida do recorte da textura do próprio cliente (img2img) e com borda em alfa (pedido do Gabriel, repassado pela frente projetos-dos-planetas). Corpo de família que a fábrica ainda não tem fica como `semFamilia` no `estado.json` e não é gerado (`MAQUINA_FAMILIAS`, padrão `estacao,planeta`) | `src/plano.mjs`, `src/ciclo.mjs` |
| 3. Brief | sujeito PromptLens pelo dado real (leitura do repositório, resumo, porquê, contexto da empresa, escala pelo tamanho e o farol da Sintetica no fim); por código (a metáfora por tipo só sem dado nenhum) e, com `MAQUINA_BRIEF=fila`, reescrito pela Distilla na fila da VPS (`painel.vps_pedidos`, tipo `plano`). Se a fila não responder no prazo, vale o sujeito por código. Os outros 7 blocos são fixos na fábrica | `src/brief.mjs`, `src/ciclo.mjs` |
| 4. Fábrica | `scripts/pecas/fabrica.py novo` + `tudo --ate alfa`, com fila própria fora do Git (`~/.sintetica/maquina-viva/pecas-maquina.json`). A vista vai à Oficina GPT pela fila; depois vêm o Real-ESRGAN, o detalhe por recorte (`MAQUINA_DETALHE`), a mescla e o alfa | `src/linha.mjs` |
| 5. Pirâmide | `scripts/pecas/piramide.py cortar` e `publicar` (contrato `docs/integracoes/niveis-de-detalhe.md`): ladrilhos, depois o manifesto do corpo, depois o índice, no bucket público `galaxia-lod`. A galáxia lê sem deploy | `src/linha.mjs` |
| 6. Registro | `painel.galaxia_pecas` (estado, versão, dado real, brief, pedidos, níveis) e a frota: agente `maquina-viva` (Indústria, `cloud_vm`, no Grok Machine). Cada ciclo é uma execução no projeto `painel-a2a`; cada peça, uma execução no projeto da peça (`painel.ingest_event`) | `src/frota.mjs` |

`estado.json` (em `~/.sintetica/maquina-viva/`) guarda o último ciclo. O Spider audita esse arquivo (`services/spider/checagens/maquina-viva.mjs`) e também o timer (`servicos-da-vps.mjs`).

## Comandos
```bash
node bin/maquina-viva.mjs plano                  # percebe e compara, sem gerar nada
node bin/maquina-viva.mjs ciclo [--so <corpo>]   # um ciclo agora (o timer faz o mesmo)
node bin/maquina-viva.mjs limpar [--seco]               # arquiva chats e bots finalizados (aposenta, não apaga)
node bin/maquina-viva.mjs teste-sem-modelo       # L7: a linha inteira sem IA, com uma vista pronta; cria e apaga os próprios dados
node bin/maquina-viva.mjs status                 # último ciclo e configuração
npm test                                         # sem rede e sem modelo
```

## Instalar e atualizar na VPS
```bash
cd /srv/sintetica/sintetica && git pull --ff-only && bash services/maquina-viva/deploy/instalar-vps.sh
```
O `atualizar-repos.timer` já faz o `git pull` a cada 10 min, e o ciclo seguinte roda o código novo sem reinstalar. Reinstale só quando a unit mudar.

## Variáveis (nomes; valores em `~/.sintetica/painel-prod.env` e `~/.sintetica/maquina-viva.env`)
`A2A_SUPABASE_URL`, `A2A_SUPABASE_KEY` (do painel-prod.env); `MAQUINA_SECOES_RPC`, `MAQUINA_VARREDURA_CMD`, `MAQUINA_BRIEF`, `MAQUINA_DETALHE`, `MAQUINA_POR_CICLO`, `MAQUINA_FAMILIAS`, `MAQUINA_REFAZER_ABAIXO_DE`, `MAQUINA_ESPERA_PEDIDO_MIN`, `MAQUINA_FABRICA_TIMEOUT_MIN`, `MAQUINA_COLAB`, `MAQUINA_COLAB_AGENTE`, `MAQUINA_COLAB_ESPERA_MIN`, `MAQUINA_COLAB_PASSO_S`, `GOOGLE_DRIVE_*` (do painel-prod.env), `MAQUINA_LEITURA_CURSOR`, `MAQUINA_CARGA_ADIAR`, `MAQUINA_MEMORIA_ADIAR`, `MAQUINA_ARQUIVAR`, `MAQUINA_ARQUIVAR_HORAS`, `CURSOR_API_KEY_SINTETICA`, `CURSOR_API_KEY`, `MAQUINA_BUCKET`, `MAQUINA_PIRAMIDE`, `MAQUINA_FABRICA`, `MAQUINA_PASTA`, `MAQUINA_RAIZ`. Os números são padrões de ritmo e nenhum deles é trava.

## Arquivos
| Arquivo | Para quê |
|---|---|
| `bin/maquina-viva.mjs` | a CLI e o teste sem modelo |
| `src/config.mjs` | variáveis |
| `src/fontes.mjs` | dado real (banco, varredura, catálogo, índice, registro) |
| `src/plano.mjs` | o que criar e o que refazer (puro) |
| `src/brief.mjs` | sujeito PromptLens por código e pela fila (puro) |
| `src/linha.mjs` | fábrica e pirâmide por subprocesso |
| `src/frota.mjs` | agente e execuções na frota |
| `src/supabase.mjs` | RPC e Storage |
| `src/ciclo.mjs` | o ciclo, a produção de um corpo e o arquivamento de finalizados |
| `src/cursor.mjs` | leitura do repositório pelo Cloud Cursor (regra do Gabriel, 31/10) |
| `src/colab.mjs` | ampliação no Colab pela troca do Drive (`MAQUINA_COLAB`), com queda para a CPU |
| `src/textura.mjs` | a textura de superfície do projeto (a mesma que a galáxia desenha), para o recorte da seção |
| `src/capacidade.mjs` | folga da VPS pela decisão do Spider (gera aqui, aponta o Colab ou adia) |
| `deploy/` | unit, timer e instalador (systemd de usuário) |
| `test/` | testes do plano, do brief e das leituras |

Banco: `supabase/migrations/20261031200000_painel_galaxia_pecas.sql` (tabela `painel.galaxia_pecas`; funções `galaxia_peca_gravar`, `galaxia_pecas_listar`, `galaxia_peca_ver` e `galaxia_peca_apagar`, só para `service_role`). Aplicada no remoto em 31/10.

Processo de criação, revisão do painel, Cursor e Colab: `docs/integracoes/maquina-viva.md`. Banco: `20261031240000_painel_frota_arquivar_finalizados.sql` (função `frota_arquivar_finalizados`, `simular: true` só lista, `desfazer: [slugs]` traz de volta).
