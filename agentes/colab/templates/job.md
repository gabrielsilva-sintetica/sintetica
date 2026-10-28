# Modelo de pedido de job para o Colab

> Preencha, converta em `job.json` (`jobs/job.schema.json`) e rode `a2a-colab.sh executar job.json`. Se o pedido vier do painel (`run_colab_job`), o Grok usa `vm/comando_para_job.py`.

| Campo | O que colocar |
|---|---|
| Nome da sessão (`name`) | uma sessão por frente: `assets-painel-converter`, `frontend-videos-quadros`… (a-z, 0-9, `-`) |
| Projeto (`project`) | slug do projeto no painel (ex.: `painel-a2a`) |
| Quem pediu (`requested_by`) | slug do agente (ex.: `grok-bot-1`) |
| Repositório e ref (`repo`) | o que tem o script; `ref` = branch ou hash |
| Hardware (`runtime`) | vazio = CPU (mais barato em unidades); `gpu`: T4, L4, G4, H100, A100; `high_mem` só se precisar |
| Preparo (`setup`) | `apt` e `pip` com **versão fixa** (pacote com mais de 2 semanas) |
| Entradas (`inputs`) | arquivos locais que sobem antes: `local` → `dest` em `/content/` |
| O que roda (`run`) | `script` (Python do repositório) **ou** `command` (lista, sem shell); `args`; `timeout_minutes` |
| Saídas pesadas (`outputs`) | globs dentro da pasta de saída; ficam fora do Git (Drive ou `trazer`) |
| Log (`log.path`) | `logs/colab/<nome>` — **estável**, é ele que permite retomar depois de uma queda |
| Critério de aceite | opcional, só dado: uma frase (ex.: "todas as imagens têm .webp; `resumo.json` lista antes/depois") |

Antes de rodar: `a2a-colab.sh validar job.json` e `a2a-colab.sh unidades` (saldo). GPU só quando o script realmente usa.
