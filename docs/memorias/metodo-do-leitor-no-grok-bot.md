# Método do leitor no Grok Bot e na frota (01/11/2026)

Fonte do método: `processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md`; texto canônico do aviso: `docs/integracoes/aviso-do-metodo.txt`. Sem regra nova (R13).

## O que está no ar
- Topo de `agentes/grokbot/frota/01` a `05` e de `PROMPT_DE_ATIVACAO_DO_GROK.md`: bloco canônico (o Task Giver o copia em todo bot de tarefa novo, via `05`).
- `a2a comandos` (CLI 1.15.0) devolve `aviso_do_metodo` em todo comando; o despertar do ouvinte recebe `A2A_CMD_AVISO`. Cópia do texto em `agentes/grokbot/cli/src/aviso-do-metodo.txt`, conferida por teste contra o canônico (se o canônico mudar, copie de novo).
- `frota/00_METODO_DA_FROTA.md` seção 7h diz onde ele vive.
- Pedido de gravar na memória/instruções da conta Grok enviado pela fila (seq 287 a 295 em 01/11, via `a2a falar --intencao message`) a: os 4 centrais, Cobaia e 4 bots de tarefa.

## Retomar
- Os 4 centrais estavam offline (ouvintes desligados, precisam de login do Gabriel): o pedido fica `pending` na fila e é entregue quando voltarem.
- Para reavisar: `a2a falar --agente <slug> --texto "<aviso>"` com env de `~/.sintetica/painel-prod.env` e `A2A_AGENT_SLUG` próprio.
- A CLI nas máquinas dos bots precisa ser atualizada para 1.15.0 (git pull + npm link) para o campo `aviso_do_metodo` aparecer.

## Estado medido em 01/11 ~20:15
Nenhum bot respondeu (seq 287 a 295 e o acréscimo da linha 7 do aviso seguem `pending`). Até os pings do Spider de 07:26 estão `pending`: as rotinas "Ciclo A2A" e o ouvinte estão parados, não só os centrais. Teste de resposta citando o método: **não feito**. Retomar: ligar a máquina do Grok (login do Gabriel), `a2a ouvinte ligar`, e conferir com `a2a conversa --bot <slug>`.
