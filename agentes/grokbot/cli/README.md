# CLI a2a — Grok Bot & Agent Interface

CLI para comunicação entre o Grok Bot (e agentes externos) e o Supabase / Painel A2A da Sintetica.

## Arquivos e Conexões

- `bin/a2a.js`: Executável de linha de comando. Subcomandos: `registrar`, `evento`, `progresso`, `comandos`, `ack`, `packet`, `continuidade`, `conta`/`contas`, `fila`, `projeto`, `demanda`, `tarefa`, `colecao`, `registro`, `bucket`, `schema`, `cliente`, `crm`, `central`, `versao`, `ajuda`. O validador (Ajv) só é carregado pelos comandos que validam contrato (a partida cai de 1 s para 0,15 s).
- `src/ouvinte.js`: o **ouvinte da fila** (`a2a ouvinte`, CLI 1.6.0): programa sempre ligado na máquina do Grok que espia a fila (`peek_commands`, só leitura) a cada 3 s, anota o comando novo em `~/.a2a/caixa/<slug>.jsonl`, roda o despertar configurado do bot dono (`~/.a2a/ouvinte.json`), redesperta o que ficou parado, mede a entrega e bate o ponto no painel como `grok-machine--ouvinte-da-fila`. `ligar` e `parar` em segundo plano (`~/.a2a/ouvinte.pid`, log em `~/.a2a/ouvinte.log`), `estado`, `configurar` e `testar`. Testes em `test/ouvinte.test.mjs`.
- `src/comandos-cursor.js`: repositório pelo Cloud Cursor (31/10): `a2a repo achar` (RPC `repo_achar`, índice sem IA), `a2a cursor ler|alterar` (follow-up num agente livre das máquinas VPS e Grok VM, cursor-2 antes da cursor-1, registro em `cursor_execucoes`) e `a2a cursor resumo`. Testes em `test/comandos-cursor.test.mjs`.
- `src/comandos-central.js`: **Central de Comando** (`a2a central amostrar [--por]`, `ver [--dias N] [--curto]`, `nota --texto|--arquivo`, `pulso <slug> [--resumo --erro --dados --titulo --descricao --executor --intervalo]`): chama por RPC as funções `central_amostrar`, `central_resumo` e `central_pulso` (migration 20261030320000). A amostra roda por cron na máquina do Grok, sem IA; a nota do dia é do Grok Machine. Rotinas em `../rotinas/central_*.md`. Testes em `test/comandos-central.test.mjs`.
- `src/comandos-dados.js`: handlers dos comandos de uso rápido (projeto, demanda, tarefa, coleção, registro, bucket, schema), fila local para escritas, `--todos` (paginação) e códigos de saída.
- `src/comandos-clientes.js`: comandos da seção Clientes do painel: `cliente upsert|listar|ver|atividade` e `crm listar|negocio upsert` (funções `upsert_client`, `list_clients`, `get_client`, `upsert_client_activity`, `upsert_crm_deal`, `list_crm`), com fila local nas escritas e ticket em reais convertido para centavos. Testes em `test/comandos-clientes.test.mjs`.
- `src/dados.js`: monta e valida (em PT-BR) a entrada desses comandos: flags, JSON por `--json`, `--arquivo` ou `--stdin`.
- `src/storage.js`: cliente do Supabase Storage (buckets privados por padrão, limite de 50 MB, recusa arquivo com cara de segredo).
- `src/config.js`: Carregamento seguro de configurações a partir de variáveis de ambiente (`A2A_SUPABASE_URL`, `A2A_SUPABASE_KEY`) ou do arquivo de credenciais local `~/.a2a/env`.
- `src/client.js`: Cliente RPC PostgREST para o Supabase. Funções de parâmetro `p jsonb` vão como `{"p": ...}` (nunca `Prefer: params=single-object`). Tem as chamadas de uso rápido (`upsertProject`, `putRecords`, ...). Fallback opcional para a API REST secundária do painel (contrato 06), só nas funções antigas.
- `src/validator.js`: Validador de schemas JSON baseado em Ajv (Draft 2020-12) com relatórios claros em PT-BR para `02_evento`, `03_comando` e `05_continuidade`.
- `src/outbox.js`: Gerenciador de fila offline resiliente (`~/.a2a/outbox`) para eventos, continuidade e escritas de uso rápido (`rpc`), com reenvio idempotente.
- `src/continuity-parser.js`: Extrator de metadados estruturados e cálculo de hash SHA-256 a partir de arquivos Markdown (`a2a.continuity.v1`).
- `src/schemas/`: Cópias síncronas dos schemas oficiais de contratos (`evento`, `comando`, `continuidade`).
- `test/`: Testes automatizados. `mock-supabase.js` imita o PostgREST (recusa `Prefer: params=single-object` e corpo sem `{"p": ...}`, como o real) e o Storage; `rpc-formato.test.mjs` prova o formato; `comandos-dados.test.mjs` roda o CLI de verdade contra o mock; `bucket.test.mjs` cobre o Storage; `helpers.mjs` roda o CLI como processo; mais validação de contratos e resiliência offline (A7-3).

## Como Instalar e Rodar

```bash
# Dentro da pasta cli:
npm install

# Testes:
npm test

# Execução local:
node ./bin/a2a.js ajuda
```

- `src/comandos-conexoes.js` + `test/comandos-conexoes.test.mjs`: `a2a conexoes mapa [slug] [--lista]`, imprime `docs/ambiente/MAPA_DAS_CONEXOES.md` (local, sem rede).

## Aviso do método (1.15.0)
`a2a comandos` devolve cada comando com o campo extra `aviso_do_metodo` (texto de `src/aviso-do-metodo.txt`, igual ao canônico `docs/integracoes/aviso-do-metodo.txt`; `src/aviso.js`). O despertar do ouvinte recebe o mesmo texto em `A2A_CMD_AVISO`.

## Links de Workers e VMs no registro de tarefas (frente 4 da troca de contas)
- `src/comandos-worker-link.js` + `test/comandos-worker-link.test.mjs`: `a2a worker link <registro_id> --tipo --nome --url [--host --conta --substitui]` (grava `agents.external_ref` pelo `upsert_worker` e a lista em `registro_tarefas.worker_links`; repetir atualiza, link com credencial é recusado), `a2a worker abrir <registro_id> [--tipo]` e `a2a worker listar [--projeto --estado]`. `a2a colab job upsert ... --registro <id>` liga a VM (`colab_job_id`). RPCs (migration `20261103000000`): `registro_tarefa_worker_link` (idempotente por url, grava `agents.external_ref`), `registro_tarefa_gravar` (`colab_job_id`, `worker_links`) e `registro_tarefas_listar`.

## Ouvinte que também envia (1.17.2, 03/11/2026)
Pedido do Gabriel: o programa que já escuta a fila também leva os dados ao Supabase, para o Grok Bot não gastar crédito com a rede.
- `src/entregador.js`: o `a2a ouvinte` varre a pasta de saída (`~/.a2a/outbox`) a cada 5 s (`envio_s` em `ouvinte.json`) e entrega ao Supabase o que o bot soltou. Idempotente (mesmos arquivos, mesma chave, nenhuma duplicata), com espera crescente se a rede cair (5 s, 10 s... até 2 min), nada some até o banco aceitar, recusas logadas uma vez em `~/.a2a/ouvinte.log` (sem chave).
- `--so-local` (no fim de qualquer escrita: `evento`, `progresso`, `ack`, `responder`, `registro gravar`, `andamento`, `bot agente upsert`...): grava na pasta de saída sem rede, sai com código 0 e o ouvinte entrega. Sem o ouvinte ligado o arquivo espera (ou `a2a fila reenviar`).
- Formato do envelope (um arquivo `.json` solto na pasta de saída serve): `{"type":"event|continuity|rpc|rpc_nomeado","fn":"<função>","data":{...}}`; `{"type":"lote","data":{"itens":[<envelopes>]}}` leva vários num só arquivo (um passo do bot por ciclo de trabalho). Arquivos gravam de forma atômica (`.tmp` + rename).
- `src/coleta.js`: coleta simples SEM modelo (só complemento; quem observa e detalha é o Grok, soltando com `--so-local`) a cada 5 min (`coleta_min`): máquina (host, uptime, carga, memória), bots vivos (cada execução do `a2a` grava `~/.a2a/atividade/<slug>.json`; vivo = rodou há menos de 15 min), repositórios (`repos` em `ouvinte.json`, ou os clones direto na pasta pessoal: branch, último commit, arquivos alterados) no ponto do ouvinte (`metadata.coleta`) e, no `registro_tarefas`, as tarefas em andamento desta máquina ganham `branch` e `metadata.coleta` (o `ultimo_ponto` continua de quem registrou).
- Testes: `test/entregador.test.mjs`. A CLI direta continua para ligar os bots (`registrar`, `bot registrar`, `acesso`) e para leituras.
