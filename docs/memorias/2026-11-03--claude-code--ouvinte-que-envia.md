# Memória: ouvinte que também envia, sem gastar crédito do Grok (2026-11-03)

Pedido do Gabriel (conta grok-1 sem créditos; bots no grupo secundário `-b`): "Se você tem um programa ouvinte, porque o programa não pode enviar dados também? ... Para que diabos gastar créditos nisso? Não precisa da CLI nesse caso! A CLI é só para ligar os bots (os 4 principais e, quando precisar, a Cobaia); dali pra frente os demais enviam dados com o programa instalado." E: sem rotinas constantes do Grok Bot, só a rotina diária de memórias.

## O que ficou pronto (CLI 1.17.0, `agentes/grokbot/cli`)
- `src/entregador.js` + `rodarOuvinte`: o `a2a ouvinte` varre `~/.a2a/outbox` a cada 5 s e entrega ao Supabase (idempotente; espera 5 s, 10 s... até 2 min se a rede cair; nada some até o banco aceitar; log em `~/.a2a/ouvinte.log`, sem chave).
- `--so-local` em qualquer escrita (evento, progresso, ack, responder, registro, andamento, bot agente upsert...): grava na pasta de saída sem rede, sai com 0. `ack` agora entra na fila (tipo `rpc_nomeado`). Envelope solto em arquivo e `lote` (vários itens num arquivo) também são entregues.
- `src/coleta.js`: coleta sem modelo a cada 5 min (máquina, bots vivos por `~/.a2a/atividade/<slug>.json`, commits dos clones, `registro_tarefas` em andamento desta máquina ganham branch e `metadata.coleta`).
- Correção do Gabriel (03/11): o Grok é gestor inteligente, manda execuções e OBSERVA; a coleta sem modelo (`coleta.js`) é só complemento simples. Rotina "Observação <slug>" de 5 min SÓ nos 4 centrais (e a Cobaia ligada) e SÓ enquanto ativos; bots de tarefa e desligados sem rotina; diária de memórias continua. Toda escrita do bot termina com `--so-local`; o ouvinte envia. Webhooks: URL e chave vão ao cofre (`a2a acesso gravar --rotulo webhook-ciclo-<slug>`) por quem o Gabriel entregar, nunca por bot, log ou chat; ouvinte e Atlas leem de lá (o bot não vê a chave que ele cola no campo mascarado da rotina, então não grava ela).
- Prompts: `frota/01` a `05`, `07`, `PROMPT_DE_ATIVACAO_DO_GROK.md`, `MENSAGEM_DE_INSTALACAO.md` e `secundaria/*` (regerados por `scripts/gerar-prompts-secundaria.mjs`); menções à API do Cursor trocadas por CLI.

## Honestidade sobre crédito
Soltar o arquivo local ainda é um passo do modelo (um comando). A economia vem de: sem rotina de 5 min (antes, 288 ciclos/dia por bot), sem passos de rede/retentativa, coleta feita pelo programa, e lotes (um arquivo por ciclo de trabalho).

## Prova real (VPS, Supabase de verdade, dados de teste apagados)
3 rodadas: normal; rede derrubada (ouvinte com URL inalcançável: arquivos guardados, espera 4/8/16 s, entrega ao voltar); reenvio dos mesmos 3 arquivos sem duplicar. Log sem chave. Testes da CLI na VPS: 101/101.

## Não feito
Nada foi enviado aos bots Grok. Prova com bot Grok real usando `--so-local` não existe; a prova foi um bot simulado na VPS.
