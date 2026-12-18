# Aviso do método (processo/08) dentro dos programas — 01/11/2026

**Pedido do Gabriel:** o método do leitor e dos avisos tem de estar "dentro dos programas que criamos". Fonte única: `processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md`; texto para colar: `docs/integracoes/aviso-do-metodo.txt`.

## O que ficou feito
- `services/executor-vps/src/aviso.mjs` (`comAviso`): lê o texto do repositório e o põe no início do prompt. Ligado em `prompts.mjs` → `promptDoAgente`, então Edwin, Distilla e Spider da fila (Claude, Cursor e agy) levam o aviso. A mensagem de retomada ("Continue de onde parou") não leva: a sessão já o tem.
- `services/spider/src/aviso.mjs`: mesmo corpo, mas procura o texto em `SPIDER_AVISO`, depois em `$SPIDER_REPO/docs/integracoes/aviso-do-metodo.txt` (padrão `/srv/sintetica/sintetica`), depois no caminho relativo. Ligado em `ia.mjs` → `montarPedido` (revisão diária; os dados cedem o espaço do aviso para o pedido continuar abaixo de 20.000 caracteres) e `conserto.mjs` → `montarPrompt`.
- `services/oficina-gpt/src/aviso.mjs`: ligado em `montarPrompt` para os tipos de texto (documento, edição, código). Prompt de **imagem** segue só com o PromptLens (decisão técnica: aviso de método dentro de prompt de gerador de imagem entra na imagem; o Gabriel pode mudar).
- Testes atualizados nos três serviços (22 + 57 + 4 passam na VPS em `~/build/sintetica`).

## Na VPS
- Executor roda de `/srv/sintetica/sintetica` (git pull) e foi reiniciado (`systemctl --user restart executor-vps`).
- Spider roda de `/opt/spider`: copiados à mão só `aviso.mjs`, `ia.mjs` e `conserto.mjs` (sudo), e `systemctl restart spider`.
- O texto do aviso é lido uma vez por processo: se `aviso-do-metodo.txt` mudar, reiniciar executor e Spider para pegar o novo.

## Não coberto (e por quê)
- `scripts/pecas/*.py` (fábrica de peças, GVI, músicas): chamam Gemini/Imagen/Lyria com prompts de geração de mídia no formato PromptLens; aviso de método ali iria para dentro da peça. Máquina viva (`~/.sintetica/maquina-viva`) roda esses mesmos scripts. `apps/desktop` não monta prompt.
- Leitura pesada passar pelo leitor nesses programas: o executor já tem o motor `cursor` e o Spider já usa a fila; nada novo foi inventado.
