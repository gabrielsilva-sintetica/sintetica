# Workers e Colab no registro de tarefas (frente 4, 03/11/2026)

Contrato: `docs/integracoes/registro-de-tarefas-e-troca-de-contas.md`. Código: `agentes/grokbot/cli/src/comandos-worker-link.js` (+ teste `test/comandos-worker-link.test.mjs`).

- **Comandos:** `a2a andamento gravar|estado|listar` (registro de tarefa), `a2a worker link <registro_id> --tipo --nome --url [--host --conta --substitui]`, `a2a worker abrir <registro_id> [--tipo]`, `a2a worker listar` (como o Atlas lê: tarefas em aberto com `worker_links` e a VM do Colab ligada, com `vms_vivas`), `a2a colab job upsert <sessao> ... --registro <id>` (grava `colab_job_id`).
- **Idempotência:** `worker link` usa `registro_tarefa_worker_link` (mesma url só atualiza o item) e `upsert_worker` (agents.external_ref). Chat que muda de endereço: `--substitui <url antiga>`. Link com usuário:senha ou parâmetro de credencial (token, key, password...) é recusado antes da rede.
- **Achado técnico (não é regra):** `registro_tarefas_listar` não filtra por id; a CLI lê até 1000 e escolhe. As tabelas `painel.*` não são acessíveis por REST nem com a chave de serviço (só por RPC): apagar dado de teste exige `psql` com `PAINEL_DATABASE_URL` na VPS.
- **Ensino:** `frota/00_METODO_DA_FROTA.md` (bullet do Worker), `05_MODELO_DO_BOT_DE_TAREFA.md`, `02_PROMPT_TASK_GIVER.md` (passa o `registro_id` ao bot), `docs/integracoes/colab.md` e `agentes/colab/LEIA_PRIMEIRO_COLAB.md` (item 6a: VM ligada até o fim da tarefa).
- **Teste na VPS:** CLI 93/93 (cópia limpa do `origin/main` em `~/build/wlink-test`, porque `~/build/sintetica` tem arquivos soltos de outras sessões que impedem o checkout). Registro real x3 no banco (criar tarefa, 2 links, 1 VM, abrir, listar, repetir link) e dados de teste apagados por `psql` (restaram 0).
- **Sem teste:** reabrir um chat real no navegador; o vínculo com um job do Colab real (só jobs de teste); Atlas consumindo `worker listar` (sessão do Atlas).
