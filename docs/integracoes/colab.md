# Integração: VM do Google Colab (`agentes/colab`)

> Branch B4 (`feat/colab-runner`). Testado com CLI `colab` falsa e repositório Git falso; **job real na VM ainda não rodou** (depende de login do Colab no WSL e de uma credencial do GitHub para a VM).

## O que existe
`a2a-colab.sh` (no WSL) + `vm/runner.py` (na VM) + jobs/receitas/modelos/testes. Mapa completo e conexões: `agentes/colab/README.md`.

## Fluxo de um job
1. Quem pede (Claude Code, Antigravity, Grok ou o painel) entrega um `job.json` (`a2a.colab-job.v1`). Do painel vem o comando `run_colab_job` (contrato 03); `vm/comando_para_job.py` o converte.
2. `executar` valida, cria/reaproveita a sessão `name` (marca no computador se foi criada por ele), sobe o runner, as entradas e um `.env` temporário, e dispara o runner **destacado**.
3. O runner clona o repositório no `ref` (token por variável de ambiente do git, nunca na URL), instala `setup`, executa o script com tempo limite e, a cada batimento (padrão 5 min), grava `progress`; a cada checkpoint (padrão 10 min) e no fim, empurra `log.md`, `log.json`, `eventos.jsonl`, `checkpoint.json` e `stdout.log` ao ramo `logs/colab`.
4. Se a VM cair, `executar` de novo (mesmo `log.path`) busca o checkpoint do GitHub e o script pula o que já está concluído.
5. `trazer` baixa log e (com `--saida`) artefatos; peso vai ao Drive; `parar` desliga só a sessão criada pela ferramenta.

## Eventos
Formato do contrato 02: `run_started`, `colab_job` (`running` → `succeeded`/`failed`), `progress` por batimento (`tool: colab`, percentual/etapa que o script informou), `run_ended`, `error`. Gravados em `eventos.jsonl`. **Por padrão quem pediu o job (o Grok, com o CLI `a2a`) encaminha ao Supabase**; se `A2A_SUPABASE_URL`/`A2A_SUPABASE_KEY` forem entregues à VM, o runner envia direto por `ingest_events` (contrato 01b) e tenta de novo nos batimentos seguintes.

## Ligação com o registro de tarefas (troca de contas)
`a2a colab job upsert <sessao> --estado running --registro <registro_id>` grava o job e liga a VM à tarefa (`registro_tarefas.colab_job_id`), para o Atlas e a próxima máquina saberem que a VM está viva e de qual tarefa. A VM fica ligada até o fim da tarefa (contrato `docs/integracoes/registro-de-tarefas-e-troca-de-contas.md`, item 6): `parar` só depois que o log chegou ao ramo `logs/colab` e a tarefa terminou; o Atlas confere o estado (`a2a worker listar`) antes de qualquer troca de conta. Os links dos chats de Workers da mesma tarefa ficam em `a2a worker link`.

## Limites e custos (do documento `a2a/referencia/01` e `05`; conferir no Colab antes de jobs longos)
CU expiram em 90 dias; plano grátis: sessão de até ~12 h, GPU não garantida, ociosidade derruba; disco da VM some com a sessão. `colab usage` mostra saldo. `colab` CLI instalada no WSL: 0.7.4 (há 0.7.5 disponível).

## Credencial do GitHub para a VM (decidida em 2026-10-28)
Token fino do GitHub `a2a-colab-logs` (só o repositório `sintetica`, Contents leitura e escrita, validade de 30 dias, **expira em 2026-11-27**), guardado em `~/.config/a2a/colab.env` no WSL (modo 600) e carregado no ambiente de quem dispara (`set -a; . ~/.config/a2a/colab.env; set +a`). O runner o leva à VM por arquivo temporário, usa só para clonar e empurrar ao ramo `logs/colab` e não o repassa ao script do job. Provado com job real: clone do repositório privado e log no GitHub, com 0 achados do token nos arquivos do log. **Renovar o token até 2026-11-27.** Uma regra de ramo não protegeria a `main` (o token fino do dono age como o dono); o reforço possível é um repositório só de logs.

## Não confirmado
- Montagem do Drive na VM (`colab drivemount`) e `outputs.drive_copy_to`: previsto, mas **[NÃO CONFIRMADO]** sem teste real.
- Receitas de imagem/vídeo/transcrição: dependem de pacotes que só a VM tem; testadas só quanto ao ciclo do runner.
- Nenhuma execução em Safari/…: não se aplica; Windows nativo: não suportado (WSL/Linux).

## Colab via Grok (decisão do Gabriel, 2026-10-28)
O Colab **nunca é conectado direto** ao painel, à `painel-api` nem ao agente do chat. Quem o opera é o Grok (runner em `agentes/colab`, CLI `colab` no WSL). O Grok lê as execuções (log no ramo `logs/colab`, saída dos runners, ou o que os outros agentes do computador dele receberam do Colab) e as grava no banco como dados: `a2a colab job upsert <sessao> --estado ... --runtime ... --inicio/--fim ... --cu ... --artefatos ... --log ... --projeto ... --packet ...` (função `painel.upsert_colab_job`; leitura com `a2a colab job listar` ou `painel.list_colab_jobs`). A tela Colab e a conexão `colab` mostram só o que ele reportou (última atividade nas últimas 24 h = `ok`; último job falhou ou relato antigo = `degraded`; nunca houve dado = `unknown`, "Aguardando o Grok enviar execuções do Colab"). Para pedir um job: packet com `assignee.tool = colab` despachado (vira `start_task` para o `grok-bot-1`, com a nota de rodar na VM do Colab) ou mensagem ao Grok; `iniciar_job_colab` (`run_colab_job`) continua existindo.
