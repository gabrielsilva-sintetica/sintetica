# Memória: ouvinte da fila do Grok (2026-10-30)

Chat do controle do painel (`feat/frota-galaxia`). Pedido do Gabriel: tarefas do Vega chegando ao Grok de 3 em 3 min ou na hora, com "um exe MUITO simples" sempre ligado na máquina do Grok.

## 1. O que ficou pronto
- **Por que não é `.exe`:** a máquina do Grok é Debian 13 (`grok-bot-vm-418548245`). O programa é o comando `a2a ouvinte` da CLI 1.6.0, que os bots já têm; não precisa instalar nada.
- **Como funciona:**
  - espia a fila a cada 3 s pela função `painel.peek_commands`, que só lê (migration `20261030230000`, INFRA-D1-006): o comando segue `pending` para o bot pegar com `a2a comandos`;
  - anota o comando novo em `~/.a2a/caixa/<slug>.jsonl` e roda o despertar do bot dono; redesperta a cada 2 min, até 3 vezes;
  - mede a entrega e bate o ponto como `grok-machine--ouvinte-da-fila`.
- **No ar:** ligado pelo Grok Machine às 19:23 (pid 754800), com fila lida e 1 entrega medida (69 s). Pedido feito pelo comando 75 (`machine_job`), na conversa "Ouvinte da fila do Grok (Claude Code)".
- **Rotina:** a do Grok Machine passa a começar por `a2a ouvinte ligar`, que religa o ouvinte se a máquina reiniciar.

## 2. O que aprendi
- A rotina do Grok tem mínimo de 5 min; 3 min não existe.
- Não há API pública da xAI para mandar mensagem a um Grok Bot. Acordar o bot na hora depende de algo de dentro da máquina: o tratador de `grokbot://`, um socket ou CLI local, o "rodar agora" da automação ou o Chrome logado. O Grok Machine está investigando.
- `pull_commands` marca `delivered`: quem só observa não pode chamá-lo, ou rouba o comando do bot. Por isso existe o `peek_commands`.
- **Custo do Vega:** cada conversa nova regrava a BASE (~193 mil tokens) no cache de 1 h, a US$ 8 por milhão, sem ler o cache gravado por outra conversa minutos antes. Hoje isso foi US$ 16,87 dos US$ 25,96. Ficou como proposta de sessão ("Vega: parar de pagar ~US$ 1 de cache em cada conversa nova").

## 3. Como continuar
- Ler a resposta do Grok Machine na conversa "Ouvinte da fila do Grok (Claude Code)". Se ele achou o despertar, conferir `despertar_configurado: true` e o `tempo_mediano_s` caindo para segundos no agente `grok-machine--ouvinte-da-fila`. Se não achou, decidir com o Gabriel.
- O campo `metadata.instalado: false` no agente é resto do registro feito antes da instalação; pode ser ignorado.
