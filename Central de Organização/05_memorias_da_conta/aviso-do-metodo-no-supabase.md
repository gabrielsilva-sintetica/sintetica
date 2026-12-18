---
name: aviso-do-metodo-no-supabase
description: Método do leitor e regras 06/07 como texto no Supabase (painel.avisos_do_metodo), em leituras de agentes, send_message e porta interna
metadata:
  type: project
---
Migrations 20261101060000/061000/062000 no remoto (01/11/2026). Tabela versionada + aviso_do_metodo()/aviso_gravar(); RPCs de leitura embrulhadas (originais em _<nome>_base); send_message leva o aviso no payload.text por gatilho; /v1/interno/* leva campo (objetos) e cabeçalho; /state só cabeçalho. pull_commands e claim_packet NÃO levam campo (schema 03 fechado, CLI valida). Deploy do painel-api com a porta interna ainda não feito.
**Why:** Gabriel exige o método em tudo, repetido. **How to apply:** migration futura que redefina RPC embrulhada deve redefinir a _base. Ver docs/memorias/aviso-do-metodo-no-supabase.md.
