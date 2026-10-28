# Rotinas Operacionais do Grok Bot

Este diretório contém as 5 rotinas centrais de operação autônoma e orquestração executadas pelo Grok Bot.

## Arquivos e Conexões

- `observar.md`: Ciclo de 5 minutos por execução ativa. Coleta saída do terminal, calcula progresso percentual, audita regras básicas e emite eventos `progress` ao Supabase via CLI `a2a`.
- `comandos.md`: Ciclo de escuta ativa via long polling (`a2a comandos --esperar`) com despacho de ordens vindas do painel (`start_task`, `send_message`, `switch_account`, `run_colab_job`, `delegate_cursor`, `save_continuity`) e confirmação imediata de recebimento (`ack`).
- `auditar.md`: Auditoria concomitante do trabalho dos agentes: verificação de `touch`/`do_not_touch`, integridade de segredos (grep), atualização do MD de execução e proibição de commits intermediários desnecessários.
- `continuidade.md`: Procedimento de salvamento e envio estruturado de arquivos de sessão e execução para o Git e para o Supabase (`a2a.continuity.v1`).
- `rodizio_contas.md`: Tratamento completo de esgotamento de quota ou janela de 5 horas de provedores de IA, salvamento de snapshot, consulta de fila ordenada de failover, alternância de perfis e retomada sem perda de contexto.
