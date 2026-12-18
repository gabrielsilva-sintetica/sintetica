# Guia de uso do banco do painel: como preencher e como ler

> **Referência única** para quem escreve ou lê o Supabase da Sintetica: o Grok Bot, o agente do chat, o Claude Code e as pessoas. Os guias curtos de cada agente (`agentes/grokbot/GUIA_BANCO_DE_DADOS.md` e `services/agente/instrucoes/GUIA_DO_BANCO.md`) seguem este modelo.
> Configuração, chaves (só nomes) e testes: `docs/integracoes/supabase.md`. Formatos de evento, comando e packet: `painel/contratos/`.

## 1. Em uma frase
Cada agente chega ao banco por **uma porta só**, e todas passam por funções ou ferramentas. Ninguém grava direto nas tabelas.

| Quem | Porta | Como |
|---|---|---|
| **Grok Bot** (terminal) | Funções do Supabase (RPC), chave de serviço | CLI `a2a` (ou `curl` cru) |
| **Agente do chat** (Claude pela API) | `painel-api` | ferramentas do chat (`classificar_e_organizar`, `rascunhar_packet` e as de leitura) |
| **Pessoas** | Interface do painel | telas |
| **Claude Code / Antigravity** | Migrations e testes | `supabase/` (só infra viva; peça ao Gabriel) |

## 2. Quero fazer X: o que uso

| Quero | Uso | Quem |
|---|---|---|
| Guardar um campo novo num projeto, demanda ou tarefa | `metadata` (objeto JSON) ou `tags` | Grok, chat (tags) |
| Criar uma "tabela" nova de dados (ex.: lista de fontes, métricas, decisões) | **Coleção** + registros | Grok (hoje); chat só depois |
| Criar coluna ou tabela de verdade (relação, índice, regra forte) | **Migration** | Claude Code, com aval do Gabriel |
| Guardar arquivo de agente (log, evidência, relatório pequeno) | **Bucket** (Storage), privado | Grok |
| Guardar vídeo, imagem pesada, base grande | **Google Drive** (nunca o banco, nunca o Storage) | quem gerou |
| Registrar o que um agente está fazendo | Evento (`a2a evento`, `a2a progresso`) | Grok |

## 3. Mapa das tabelas (schema `painel`, 22 tabelas)

| Tabela | Para que serve | Quem preenche |
|---|---|---|
| `projects` | projetos da Sintetica (slug, estado, repositório, pasta do Drive, `metadata`) | Grok (`projeto upsert`); pessoas |
| `demands` | pedidos que agrupam tarefas (conceito, estado, prioridade, `metadata`) | Grok (`demanda upsert`); chat (`classificar_e_organizar`); pessoas |
| `tasks` | unidade de trabalho (estado, responsável, tags, aceite, progresso, `metadata`) | Grok (`tarefa upsert`); chat (`classificar_e_organizar`); eventos de progresso atualizam estado e % |
| `packets` | Task Packets (ordem de serviço para um agente) | chat (`rascunhar_packet`); Grok conclui (`a2a packet ...`) |
| `agents` | agentes conhecidos e último sinal de vida | Grok (`a2a registrar`) |
| `ai_accounts` | rótulo e estado das contas de IA (o acesso fica em `painel.acessos`) | Grok (`a2a conta estado`) |
| `runs`, `events` | execuções ao vivo e linha do tempo (só acrescenta) | Grok (`a2a evento`, `a2a progresso`) |
| `commands` | comandos do painel para os agentes | `painel-api` cria; Grok lê e confirma (`a2a comandos`, `a2a ack`) |
| `continuity_docs` | memórias e MDs de execução estruturados | Grok (`a2a continuidade enviar`) |
| `colab_jobs` | jobs pesados no Colab | `painel-api` e runner do Colab |
| `connections` | conexões e o **nome** do segredo no Vault | `painel-api`; pessoas |
| `chat_threads`, `chat_messages`, `pending_actions`, `llm_usage` | conversa, botões de confirmação e custo de IA | só `painel-api` e agente do chat |
| `panel_users`, `panel_sessions`, `agent_tokens`, `audit_log` | acesso e auditoria | só `painel-api`. **Nenhum agente toca** |
| `collections` | "tabelas" flexíveis (slug, título, `json_schema` opcional) | Grok (`colecao criar`) |
| `records` | as "linhas" das coleções (`key`, `data`, `tags`, apagado lógico) | Grok (`registro gravar`) |

O que a chave de serviço do Grok enxerga: **só as funções**. Select direto em tabela responde 403.

## 4. Convenções (valem para todos)

1. **Idioma.** Tabelas, colunas, rotas, chaves de JSON e valores de enum em inglês `snake_case`. Texto que a pessoa lê (título, resumo, descrição, notas) em português do Brasil, frases curtas.
2. **Slug em kebab-case.** Letras minúsculas, números e hífen, até 63 caracteres: `painel-a2a`, `fontes-de-pesquisa`. Sem acento, sem espaço, sem maiúscula. É a chave natural: **repetir o mesmo slug atualiza, não duplica**.
3. **Idempotência.** Toda escrita pode ser repetida sem duplicar:
   - projeto e coleção: pelo `slug`;
   - demanda e tarefa: por `(projeto, slug)`. Sem `slug`, o slug sai do título (título igual no mesmo projeto = mesma tarefa);
   - registro: pela `key` dentro da coleção. **Registro sem `key` sempre insere**: use `key` sempre que o dado puder ser reenviado;
   - evento: pela `idempotency_key`; continuidade: pelo `content_hash`.
4. **Status válidos** (só estes):
   - projeto: `active`, `paused`, `archived`
   - demanda: `open`, `in_progress`, `blocked`, `done`, `canceled`
   - tarefa: `backlog`, `ready`, `running`, `blocked`, `review`, `done`, `failed`, `canceled`
   - prioridade: número de 1 (mais alta) a 5; padrão 3
   - origem da tarefa (`source`): `chat`, `manual`, `packet`, `system` (o Grok usa `system`)
5. **Tags.** Até 20 por item, até 60 caracteres cada, minúsculas em kebab-case (`infra`, `precisa-de-revisao`). Servem para filtrar (`--tag`). Repetidas são removidas.
6. **Datas em UTC**, ISO 8601 com `Z` (`2026-10-28T14:30:00Z`). O banco devolve `created_at` e `updated_at` por conta própria.
7. **`metadata`: campo novo sem migration.** Objeto JSON com chaves em `snake_case` inglês e valores simples. Ao gravar, o banco **mescla** com o que já existe; chave com valor `null` **remove** a chave. Não guarde nada que já tenha coluna (status, título, tags). Exemplo: `{"source_url": "https://...", "owner_notes": "falar com o Bruno"}`.
8. **Coleção para dado novo.** Dado que não é projeto, demanda, tarefa nem evento mora numa coleção. Defina um `json_schema` leve quando o formato importar (seção 6).
9. **Acessos no cofre.** Login, senha, token, 2FA e cookie de serviço vão para `painel.acessos` pelo `acesso_gravar` (a senha vai para o Vault), com o tutorial de uso. A conta de IA aparece em `ai_accounts` pelo rótulo, e o acesso dela fica no cofre.
11. **Nada de cliente.** O painel é da Sintetica. Projeto de cliente guarda só ponteiro e estado; dado de cliente não entra em tabela, coleção nem bucket.
12. **Apagar é lógico.** Registro apagado ganha `deleted_at` e some das consultas (volta com `--apagados`). Nenhum agente apaga linha de tabela, bucket ou migration.
13. **Tamanho.** Registro até 1 MB; lote até 200 registros; página até 200 itens; arquivo de bucket até 50 MB. Passou disso: arquivo vai para bucket (pequeno) ou Drive (pesado).

## 5. Árvore de decisão: onde guardar

```
O dado é um arquivo (log, evidência, relatório)?
 ├─ sim → é pesado (vídeo, imagem grande, base, > 50 MB)?
 │         ├─ sim → Google Drive (guarde só o id ou link em metadata ou numa coleção)
 │         └─ não → bucket privado (a2a bucket enviar)
 └─ não → cabe como campo de um projeto, demanda ou tarefa que já existe?
           ├─ sim, é rótulo para filtrar → tags
           ├─ sim, é informação extra → metadata
           └─ não → é uma lista de itens parecidos (fontes, decisões, métricas, contatos da empresa)?
                     ├─ sim, formato simples ou ainda mudando → COLEÇÃO + registros
                     └─ precisa de relação forte, índice, regra do banco ou consulta pesada → MIGRATION
                          (a2a schema nova-migration "<nome>"; quem aplica é quem tem a senha do banco)
```
Na dúvida entre coleção e migration, comece pela **coleção**. Quando o formato firmar, vira migration e os registros são copiados.

## 6. Como preencher (CLI e RPC cru)

O CLI `a2a` está em `agentes/grokbot/cli/` (variáveis `A2A_SUPABASE_URL` e `A2A_SUPABASE_KEY` no ambiente ou em `~/.a2a/env`). Toda saída é JSON. Entrada por flags, `--json '<json>'`, `--arquivo <json>` ou `--stdin`. No Windows, JSON longo na linha de comando quebra aspas: grave num arquivo e use `@arquivo.json` ou `--stdin`.

**Chamada crua (para quem não tem o CLI).** Corpo sempre `{"p": <json>}`, **sem** o cabeçalho `Prefer`. No Windows, o `curl` estraga acento na linha de comando: grave o corpo num arquivo e use `--data-binary @corpo.json`, ou prefira o CLI. Função de apoio:
```bash
rpc() {  # uso: rpc <função> '<json de p>'
  curl -sS -X POST "$A2A_SUPABASE_URL/rest/v1/rpc/$1" \
    -H "apikey: $A2A_SUPABASE_KEY" -H "Authorization: Bearer $A2A_SUPABASE_KEY" \
    -H "Content-Profile: painel" -H "Accept-Profile: painel" -H "Content-Type: application/json" \
    -d "{\"p\": $2}"
}
```

### Projetos, demandas e tarefas
```bash
a2a projeto upsert pesquisa-de-mercado --nome "Pesquisa de mercado" --tipo internal --resumo "Levantamento inicial" --metadata '{"source_url":"https://exemplo.com"}'
a2a demanda upsert --projeto pesquisa-de-mercado --titulo "Levantar concorrentes" --conceito dados --prioridade 2
a2a tarefa upsert --projeto pesquisa-de-mercado --titulo "Listar 10 concorrentes" --demanda levantar-concorrentes --tags pesquisa,dados --status ready --responsavel claude-code-a
a2a tarefa upsert --projeto pesquisa-de-mercado --slug listar-10-concorrentes --status running --progresso 40   # atualiza só o que foi enviado
```
```bash
rpc upsert_task '{"project":"pesquisa-de-mercado","title":"Listar 10 concorrentes","demand":"levantar-concorrentes","tags":["pesquisa","dados"],"status":"ready","assignee":"claude-code-a"}'
```
Campos de `upsert_task`: `project` (slug), `slug`, `id` (atualiza por id), `title`, `demand` (slug), `parent` (slug de outra tarefa), `description_md`, `status`, `priority`, `assignee` (slug do agente), `branch`, `ref_commit`, `acceptance` (texto livre ou lista; opcional, só dado), `budget_hint` (objeto), `tags` (array; **substitui** a lista), `source`, `progress` (0 a 100), `metadata` (mescla). Só os campos enviados mudam; `"assignee": null` limpa o responsável. `status: running` preenche `started_at`; `done`, `failed` e `canceled` preenchem `completed_at`; reabrir limpa.
`upsert_project` aceita `slug`, `name`, `kind` (`internal`, `product`, `client`), `status`, `summary`, `repo_url`, `drive_folder_id`, `metadata`. `upsert_demand` aceita `project`, `slug`, `id`, `title`, `concept`, `description_md`, `status`, `priority`, `created_by`, `metadata`.
Resposta: `{"id": "...", "slug": "...", "action": "created" | "updated"}`.

### Coleções e registros (a "tabela" rápida)
```bash
# 1. criar a coleção (schema leve opcional)
a2a colecao criar fontes-de-pesquisa --titulo "Fontes de pesquisa" --projeto pesquisa-de-mercado --schema @schema.json
# schema.json: {"type":"object","required":["url","titulo"],"properties":{"url":{"type":"string"},"nota":{"type":"integer"}}}

# 2. gravar linhas (key = idempotência)
a2a registro gravar fontes-de-pesquisa --chave site-a --dados '{"url":"https://a.com","titulo":"Site A","nota":4}' --tags web,confiavel
echo '[{"key":"site-b","data":{"url":"https://b.com","titulo":"Site B"}},{"key":"site-c","data":{"url":"https://c.com","titulo":"Site C"}}]' | a2a registro gravar fontes-de-pesquisa --stdin
a2a registro gravar fontes-de-pesquisa --chave site-a --dados '{"nota":5}' --mesclar        # muda só "nota"
a2a registro gravar notas-soltas --chave n1 --dados '{"texto":"oi"}' --criar-colecao         # cria a coleção na hora

# 3. ler
a2a registro consultar fontes-de-pesquisa --tag web --ordem desc --limite 20
a2a registro consultar fontes-de-pesquisa --chave site-a
a2a registro consultar fontes-de-pesquisa --contem '{"nota":5}'
a2a registro consultar fontes-de-pesquisa --todos                                           # todas as páginas (até 20 de 200)
a2a colecao listar                                                                           # coleções, schema e contagem de registros

# 4. apagar (lógico)
a2a registro apagar fontes-de-pesquisa --chave site-b
```
```bash
rpc upsert_collection '{"slug":"fontes-de-pesquisa","title":"Fontes de pesquisa","json_schema":{"type":"object","required":["url"]}}'
rpc put_records '{"collection":"fontes-de-pesquisa","records":[{"key":"site-a","data":{"url":"https://a.com"},"tags":["web"]}]}'
rpc query_records '{"collection":"fontes-de-pesquisa","tags":["web"],"limit":20}'
rpc delete_record '{"collection":"fontes-de-pesquisa","key":"site-a"}'
```
Regras de `put_records`:
- Com `key`: cria ou atualiza (e **reativa** registro apagado). Sem `key`: sempre cria.
- `data` **substitui** o registro. Com `"merge": true` (CLI: `--mesclar`) mescla só no nível de cima.
- `tags` ausentes mantêm as tags atuais; `tags` enviadas substituem.
- Cada item é aceito ou recusado sozinho. A resposta traz `accepted`, `created`, `updated`, `rejected` (`index`, `key`, `reason`) e `items`. **Sempre olhe `rejected`**: o CLI sai com código 4 se houver recusa.
- `json_schema` leve valida: `type` do topo, `required` e o `type` de cada `properties`. Tipos: `object`, `array`, `string`, `number`, `integer`, `boolean`, `null` (ou lista deles). Registros antigos não são revalidados quando o schema muda.

Filtros de `query_records`: `key`, `tags` (todas), `contains` (o `data` contém esse objeto), `include_deleted`, `order` (`asc` ou `desc`, por data de criação), `limit` (1 a 200; padrão 50), `cursor`.

### Buckets (arquivos de agente)
```bash
a2a bucket criar evidencias-agentes                                   # privado, limite de 50 MB
a2a bucket enviar evidencias-agentes ./teste.log --destino a2a/2026-10-28/teste.log
a2a bucket listar evidencias-agentes --prefixo a2a/2026-10-28/
a2a bucket baixar evidencias-agentes a2a/2026-10-28/teste.log --saida ./teste-baixado.log
a2a bucket listar                                                      # todos os buckets
```
Só para artefato de agente (log, evidência, relatório). **Privado por padrão**; `--publico` só com ordem do Gabriel. O caminho no bucket usa letras sem acento, números, ponto, hífen, sublinhado e barra. O CLI recusa `.env`, `.pem`, `.key`, `id_rsa`, `credentials.json` e arquivo acima de 50 MB. Enviar o mesmo caminho de novo exige `--sobrescrever`. O Storage fala com a API do Supabase (`/storage/v1`) usando a mesma chave de serviço.

### Coluna ou tabela de verdade (migration)
```bash
a2a schema nova-migration "tabela de relatorios"        # cria supabase/migrations/<timestamp>_tabela_de_relatorios.sql com esqueleto seguro
node supabase/scripts/nova-migration.mjs "tabela de relatorios" --aplicar   # cria e aplica (supabase db push; precisa de .env.local com a senha do banco)
```
O esqueleto já traz: RLS ligada sem policy, `revoke` das três funções-papel, `grant execute` só para `service_role` nas funções novas. Migration aplicada é infra viva: **commit e push na hora** e uma linha em `docs/ambiente/MUDANCAS_INFRA.md`. Nunca se edita migration já aplicada. O Grok cria o arquivo; **aplicar** exige a senha do banco (Claude Code com `.env.local` ou o Gabriel).

## 7. Como ler: resumo

| Quero ver | CLI | Função |
|---|---|---|
| Projetos | `a2a projeto listar [--status active]` | `list_projects` |
| Demandas | `a2a demanda listar --projeto <slug> [--status open]` | `list_demands` |
| Tarefas | `a2a tarefa listar --projeto <slug> --status ready,running [--responsavel <agente>] [--tag <t>] [--q <texto>]` | `list_tasks` |
| Coleções | `a2a colecao listar [<slug>]` | `list_collections` |
| Registros | `a2a registro consultar <coleção> [filtros]` | `query_records` |
| Comandos pendentes | `a2a comandos` | `pull_commands` |
| Contas de IA | `a2a contas` | `list_accounts` |
| Packet | `a2a packet ver <código>` | `get_packet` |

Todas as listagens devolvem `{"items": [...], "next_cursor": "..." | null}`. Para a próxima página, mande o `next_cursor` em `cursor` (CLI: `--cursor`), ou use `--todos`. O cursor é opaco: não monte, não edite. Ordem: do mais antigo para o mais novo (em `query_records`, mude com `order`). `limit` máximo é 200: passar disso dá erro, não corte silencioso.

## 8. Erros: o que significam e o que fazer

Toda falha de regra volta no formato `<codigo>: <texto em PT-BR>`. HTTP 400 = entrada inválida (corrija e repita); 404 = o que você citou não existe (crie antes); 401/403 = chave errada ou acesso direto a tabela.

| Código | Quando | O que fazer |
|---|---|---|
| `slug_invalido` | slug fora de kebab-case | use `a-z`, `0-9` e hífen |
| `projeto_nao_encontrado` | citou projeto que não existe | `a2a projeto upsert <slug>` antes |
| `demanda_nao_encontrada`, `tarefa_pai_nao_encontrada`, `agente_nao_encontrado` | demanda, tarefa-pai ou agente inexistente | crie a demanda antes, ou confira o slug com `listar` / `a2a registrar` |
| `status_invalido`, `kind_invalido`, `source_invalida`, `valor_invalido` | valor fora da lista ou da faixa | use os valores da seção 4 |
| `titulo_obrigatorio`, `titulo_ou_slug_obrigatorio` | criando sem título | informe `--titulo` |
| `tags_invalidas`, `tags_demais` | tags não são lista de textos, ou mais de 20 | corrija |
| `colecao_nao_encontrada` | coleção não existe | `a2a colecao criar` ou `--criar-colecao` |
| `data_invalido` (em `rejected`) | registro não passa no `json_schema` | veja o campo citado; corrija o dado ou o schema |
| `data_grande_demais` | registro acima de 1 MB | arquivo vai para bucket ou Drive |
| `lote_grande_demais` | mais de 200 registros | divida o lote |
| `limite_invalido`, `cursor_invalido` | `limit` fora de 1 a 200; cursor editado | use o `next_cursor` devolvido |
| `registro_nao_encontrado` | apagar chave que não existe | confira com `registro consultar` |
| `PGRST202` (HTTP 404) | função não encontrada | formato do corpo errado (falta `{"p": ...}`, ou sobrou `Prefer`) ou a migration `painel_uso_rapido` ainda não foi aplicada |

Códigos de saída do CLI: **0** ok · **1** erro de execução (veja `message`) · **2** entrada inválida (nada foi enviado) · **3** Supabase fora do ar: a escrita foi para a fila local · **4** algum registro foi recusado pela regra.

## 9. Supabase fora do ar
Escritas de projeto, demanda, tarefa, coleção e registro (como eventos e continuidade) vão para a **fila local** (`~/.a2a/outbox`) e o CLI sai com código 3. Reenvie com `a2a fila reenviar`; a repetição é segura porque a escrita é idempotente (por isso `key` em registro). Leituras e arquivos de bucket **não** entram na fila: tente de novo depois.

## 10. Ainda não existe
- **Agente do chat:** não tem ferramenta de coleção, registro nem bucket. Chegam depois, com rotas na `painel-api`. Até lá ele organiza projeto, demanda e tarefa por `classificar_e_organizar` e pede ao Grok (por packet) o que exigir coleção, bucket ou migration.
- **Interface:** sem tela para coleções e registros.
- **Porta secundária da API (`A2A_API_URL`):** não tem as rotas de uso rápido; só a chave de serviço (`A2A_SUPABASE_KEY`) as alcança.

## Conexões
`supabase/migrations/20261028141500_painel_uso_rapido.sql` (a migration), `supabase/tests/verifica.sql` (provas), `agentes/grokbot/cli/` (CLI), `agentes/grokbot/GUIA_BANCO_DE_DADOS.md`, `services/agente/instrucoes/GUIA_DO_BANCO.md`, `docs/integracoes/supabase.md`, `docs/integracoes/grokbot.md`.

## Aviso do método em toda leitura (01/11/2026, pedido do Gabriel)
O método do leitor e as regras dele (`processo/08`, `06`, `07`) vivem no banco como texto (`painel.avisos_do_metodo`, versionada) e **acompanham toda leitura dos agentes**: `peek_commands`, `list_agent_messages`, `list_system_notices`, `list_manual_de_bordo`, `despachar_sugestao`, `memoria_buscar`, `memoria_indice` e toda resposta JSON de `/v1/interno/*` (campo `aviso_do_metodo`; objeto = chave no topo, lista = chave em cada item; cabeçalho `X-Metodo-Do-Leitor` sempre). Texto completo com as regras 06 e 07: RPC `aviso_do_metodo` com `{"completo": true}` ou `GET /v1/interno/metodo`. Atualizar o texto: `painel.aviso_gravar({"texto": ..., "origem": ...})` (nova versão; a anterior fica guardada), sempre a partir de `docs/integracoes/aviso-do-metodo.txt`. Quem não lê o campo não quebra. **Comando e packet:** o JSON de `pull_commands` (schema 03) e de `claim_packet` tem contrato fechado e o CLI valida, então não ganham campo; o aviso vai **dentro do `payload.text` de todo `send_message`** (gatilho `trg_commands_zz_aviso_metodo`, migrations `20261101061000` e `20261101062000`; vem depois das orientações) e o CLI `a2a` acrescenta `aviso_do_metodo` na saída. `GET /v1/interno/state` leva só o cabeçalho (o agente o corta em 1500 caracteres). Atenção: as funções acima têm a original em `_<nome>_base`; uma migration futura que redefina uma delas com `create or replace` deve redefinir a `_base`, senão tira o embrulho.

## Registro de tarefas, conta ativa e auditoria do Atlas (03/11/2026)
Migration `20261103000000_painel_registro_tarefas_e_troca_de_contas.sql`; contrato em `docs/integracoes/registro-de-tarefas-e-troca-de-contas.md`; teste `supabase/tests/registro_tarefas.sql`. Tabelas (RLS sem policy, só por função): `painel.contas_ativas` (camada+provider: `conta_ativa`, `grupo_ativo`), `painel.registro_tarefas` (id texto estável; `estado` em_andamento|parada|finalizada; `worker_links`), `painel.atlas_auditoria`. RPCs (`p jsonb`, só `service_role`): `trocar_conta` (`camada`, `provider`, `conta_ativa`, `grupo_ativo?`, `motivo?`, `por?`, `limit_resets_at?`, `marcar_antiga?`: grava, marca a conta antiga `limit_reached` e audita), `conta_ativa_ler` (`camada?`, `provider?`), `registro_tarefa_gravar` (upsert por `id`; campo ausente preserva, `metadata` mescla e `null` remove a chave), `registro_tarefa_estado` (`id`, `estado`, `ultimo_ponto?`), `registro_tarefa_worker_link` (`id`, `url`, `worker?`, `titulo?`, `conta_label?`, `maquina?`, `agente_slug?` que também grava `agents.external_ref`), `registro_tarefas_listar` (filtros estado, projeto, camada, agente_slug, conta_label, grupo, limit), `registro_tarefas_abertas_por_projeto` (em andamento e paradas agrupadas), `atlas_auditar` (`acao`, `alvo?`, `registros?`, `projetos?`, `detalhes?`), `atlas_limpar_finalizadas()` (apaga só `finalizada` e audita `limpeza_diaria`). Visões `v_contas_ativas` e `v_registro_tarefas_abertas`. Limpeza diária: timer systemd de usuário na VPS `atlas-limpeza-diaria.timer` (23:50 America/Sao_Paulo; modelo em `services/executor-vps/deploy/`).
Grupos de Grok Bots: `agents_papel_central_grupo_uidx` (um bot central por papel e por `metadata.grupo`, sem grupo = principal) e `_central_bot(role)` preferindo o grupo ativo (migration `20261103000100`).
