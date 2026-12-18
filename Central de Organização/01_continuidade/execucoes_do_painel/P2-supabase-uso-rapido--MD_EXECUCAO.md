# MD de Execução — P2 (feat/supabase-uso-rapido)

## RETOMADA
- **Estado atual:** os 4 blocos estão prontos e testados no local. Um commit na branch; sem push. A migration **não foi aplicada no Supabase remoto** (decisão do pedido: o agente de merge aplica).
- **Próximo ato (agente de merge):** (1) aplicar `supabase/migrations/20261028141500_painel_uso_rapido.sql` no remoto (`npx supabase@2.121.0 db push`), commit e push na hora, linha em `docs/ambiente/MUDANCAS_INFRA.md`; (2) rodar `verifica.sql` (198 verificações) e `rest_remoto.sh` no remoto; (3) corrigir o texto do contrato `01b` e do prompt A7 (`Prefer: params=single-object` → corpo `{"p": ...}`); (4) acrescentar uma linha em `docs/integracoes/agente.md` sobre o guia na BASE; (5) o Gabriel põe `A2A_SUPABASE_URL` e `A2A_SUPABASE_KEY` no computador do Grok.
- **Branch:** `feat/supabase-uso-rapido` · **Worktree:** `C:\dev\Sintetica-wt\supabase-uso-rapido` · **Corte:** `2913a7c`.

## Pedido do Gabriel (resumo)
Tornar rápido e simples o uso do Supabase pelos agentes: o Grok (terminal, chave de serviço, só por RPC) e o agente do chat (Claude API, fala com a `painel-api`). Eles precisam criar buckets, colunas, linhas e tabelas para organizar projetos, demandas, tarefas e dados, e ter MDs de instrução para preencher e ler o banco.

## Escopo
- **Lido:** receita de teste local da onda A; `docs/integracoes/supabase.md`; contratos `01` e `01b` (SQL); `supabase/README.md`, `supabase/tests/verifica.sql`; kit do Grok (`agentes/grokbot/**`); `docs/integracoes/grokbot.md` e `agente.md`; contrato 07 §4.
- **Tocado:** `supabase/**`, `agentes/grokbot/**`, `services/agente/instrucoes/**`, `services/agente/src/base-build.ts`, `services/agente/test/fundacao.test.ts` (testes da BASE), `docs/integracoes/{supabase,supabase-guia-de-uso,grokbot,README}.md`, `docs/ambiente/ENV_E_CHAVES.md`, este MD. Além da lista, duas mudanças mínimas que a BASE exige: `services/agente/Dockerfile` e `Dockerfile.dockerignore` (copiar o guia para o build) e uma linha no `services/agente/README.md`.
- **Não tocado:** `painel/` (contratos), `services/painel-api`, `apps/`, `packages/`, a `main`, outros worktrees. Nenhuma chamada ao Supabase remoto.

## Aceite
| ID | Critério | Estado |
|---|---|---|
| P2-1 | CLI manda `{"p": ...}` sem `Prefer`; o servidor falso recusa o formato antigo; `simular-sessao.mjs --real` passa os 9 passos contra PostgREST real local | **cumprido** |
| P2-2 | Migration aditiva: `metadata` em 3 tabelas, `collections`, `records`, funções RPC; RLS nas 22 tabelas; `run_local.sh` e `PIOR_CASO=1` verdes | **cumprido** (198/198 nos dois) |
| P2-3 | Subcomandos `projeto`, `demanda`, `tarefa`, `colecao`, `registro`, `bucket`, `schema`; `npm test` verde; dados validados contra PostgREST real local; Storage com servidor falso | **cumprido** (38/38) |
| P2-4 | Guias: `supabase-guia-de-uso.md`, `GUIA_BANCO_DE_DADOS.md` (Grok), `GUIA_DO_BANCO.md` (agente do chat, na BASE); testes do agente verdes | **cumprido** (90/90) |

## Tópicos
- [x] 1. CLI: formato `{"p": ...}` (client.js, mock, testes, curls, grokbot.md); validado com PostgREST real
- [x] 2. Migration `uso_rapido` + `verifica.sql` + `run_local.sh` (normal e `PIOR_CASO=1`) + gerador `nova-migration.mjs`
- [x] 3. Subcomandos do CLI (projeto, demanda, tarefa, colecao, registro, bucket, schema), fila local, testes
- [x] 4. Guias em MD + BASE do agente + índices e variáveis

## Infra de teste (só minha; tudo apagado ao fim)
`usorapido-pg` (Postgres 16, porta 55450), `usorapido-rest` (PostgREST v16.2, 55451), proxy `/rest/v1/*` → `/*` (processo Node, 55452, de `kong_falso.mjs` com as portas trocadas), rede `usorapido-net`. `run_local.sh` usou `painel-pg16-teste` (55432), que o próprio script apaga. JWT `service_role` gerado na hora com segredo aleatório, só no processo local; nada gravado no repositório.

## Evidência

### Bloco 1 — formato `{"p": ...}`
- Teste do erro antes da correção (receita da onda A): `Prefer: params=single-object` → `PGRST202` 404 ("Could not find the function painel.register_agent(kind, slug)").
- `agentes/grokbot/cli/src/client.js`: `_rpcP(fn, json)` embrulha em `{"p": ...}`; nenhum `Prefer`. O `_rpc` agora mostra o código (`PGRST202`) e uma dica. **`isOffline` só para 408, 429, 502, 503, 504 e erro de rede** (antes qualquer 5xx): o PostgREST devolve HTTP 500 para `P0002` (usado pelo 01b em "não encontrado"), e isso não pode ir para a fila.
- `test/mock-supabase.js` agora imita a assinatura do PostgREST: recusa `Prefer: params=single-object` e corpo sem `{"p": ...}` (objeto ou array) com 404 `PGRST202`; funções de parâmetros nomeados recusam parâmetro desconhecido. `test/rpc-formato.test.mjs`: 6 testes.
- `curls.md`, `grokbot.md`, `supabase.md`, READMEs: formato novo; nenhum `params=single-object` sobrou como instrução (restam só os avisos "não use").
- **`simular-sessao.mjs --real`** (PostgREST real v16.2 + Postgres 16 com as migrations reais), saída final:
```
[Modo] Conectando ao Supabase Real: http://127.0.0.1:55452
[Passo 1/9] Registrando agentes ... ✔ Grok Bot registrado ... ✔ Claude Code registrado
[Passo 2/9] Reivindicando Task Packet ...  ✔ status=claimed
[Passo 3/9] run_started ✔ · [Passo 4/9] 6 batimentos ✔ · [Passo 5/9] account_limit_reached ✔
[Passo 6/9] Continuidade salva: status=accepted · [Passo 7/9] account_switched ✔ · [Passo 8/9] batimento 100% ✔
[Passo 9/9] ✔ Task Packet concluído: status=completed · ✔ run_ended registrado
  SIMULAÇÃO CONCLUÍDA COM 100% DE SUCESSO!
```
  Conferido no banco: 11 eventos do run (`account_limit_reached` 1, `account_switched` 1, `progress` 7, `run_ended` 1, `run_started` 1), run `finished`, packet `completed`, `claude-max-1` `limit_reached`, `claude-max-2` `active`.
- Achado e correção no simulador: `ingest_events` não falha o lote inteiro (item recusado volta em `rejected`) e o simulador imprimia "aceito" sem olhar. Agora `enviarEvento()` derruba a simulação se houver `rejected`. Novo `--packet <CODIGO>`. Em `--real` o packet precisa existir em `dispatched` (a chave de serviço não cria packet; no teste local foi inserido por SQL).
- `exemplos/curls.md` validado também: o `ingest_event` com arquivo de evento aceita (`accepted`). Achado: `curl.exe` no Windows estraga acento em argumento (`PGRST102`); documentado (usar `--data-binary @arquivo` ou o CLI).

### Bloco 2 — migration e testes SQL
- `supabase/migrations/20261028141500_painel_uso_rapido.sql` (aditiva). Conteúdo: `metadata jsonb` em `projects`, `demands` e `tasks`; `slug` em `demands` e `tasks` com índice único `(project_id, slug)` (é a chave natural que torna o upsert idempotente; linhas antigas ficam com `slug` nulo); tabelas `collections` e `records`; 11 funções RPC (as 10 pedidas mais `list_demands`, que o agente precisa para citar demanda por slug) e 14 auxiliares `_*` (sem EXECUTE para ninguém).
- Segurança igual às outras tabelas: RLS ligada, sem policy, `revoke` de `public`, `anon`, `authenticated`, `service_role` nas duas tabelas novas; funções `SECURITY DEFINER` com `search_path` fixo e `EXECUTE` só para `service_role`. A migration **não** usa `revoke ... on all functions` (tiraria os grants do 01b); revoga função por função.
- Erros: `<codigo>: <texto em PT-BR>`. Validação = SQLSTATE `22023` (HTTP 400). "Não encontrado" = `PT404` (HTTP 404). Achado: o `P0002` do 01b volta como **HTTP 500** no PostgREST (verificado), por isso as funções novas não o usam. O 01b continua com `P0002` (migration aplicada não se edita).
- `supabase/tests/verifica.sql`: tabelas 20 → 22, RLS 22, `service_role` executa 12 + 11 funções e nenhuma outra, auxiliares sem EXECUTE, `metadata` nas 3 tabelas, `anon`/`authenticated` negados, `service_role` sem SELECT em `records`/`collections`; mais ~115 verificações novas (criar e atualizar sem perder campos, idempotência, slug do título sem acento, status/prioridade/progresso, tags, pai/demanda/responsável por slug, filtros, cursor em páginas de 2 com ordem asc e desc, `limit` 1..200, `json_schema`, `put_records` item a item, `merge`, `auto_create`, lote 200/201, registro de 1 MB, apagado lógico idempotente e reativação, erros PT404/22023, erro não grava).
- `bash supabase/tests/run_local.sh` → `198 passaram, 0 falharam`; seed idempotente 4/8/8; avisos NOTIFY ok; **FIM: tudo passou**.
- `PIOR_CASO=1 bash supabase/tests/run_local.sh` → `198 passaram, 0 falharam`; **FIM: tudo passou**.
- Pelo PostgREST real: `PT404` → HTTP 404; `22023` → 400; `anon` → 401; `GET /collections` com a chave de serviço → 403; `list_*` com corpo `{}` → 200.
- Compatibilidade com a `painel-api`: os `INSERT` dela em `projects`, `demands` e `tasks` listam as colunas (`grep`), então as colunas novas não quebram. `cargo test` não foi rodado (fora do escopo; recomenda-se rodar no merge).
- `supabase/scripts/nova-migration.mjs` + `supabase/tests/nova-migration.test.mjs`: 7/7. Timestamp sempre maior que o da última migration; esqueleto seguro; `--aplicar` lê `SUPABASE_PROJECT_REF` e `SUPABASE_DB_PASSWORD` de `.env.local`, não imprime valor, senha só no ambiente do processo; `--simular` não executa nada. O `--aplicar` real **não** foi rodado (tocaria o remoto).

### Bloco 3 — CLI
- Novos: `src/comandos-dados.js`, `src/dados.js`, `src/storage.js`; `outbox.js` ganhou `saveRpc` e reenvio de `rpc`; `bin/a2a.js` ganhou os subcomandos, `BOOLEANAS` (opções sem valor que não engolem o argumento seguinte), versão 1.1.0 e **carga preguiçosa do Ajv** (partida de ~1,1 s para ~0,15 s).
- `npm test` no CLI: **38/38** (eram 12): 6 de formato, 12 e2e dos comandos de dados (processo real do CLI contra o servidor falso), 1 de fila offline com reenvio, 7 do Storage, mais os antigos. `validar-exemplos.mjs`: 27/27.
- Contra o PostgREST **real** local (sem mock): `projeto upsert` (criar, atualizar), `demanda upsert` (slug do título com acento), `tarefa upsert/listar`, `colecao criar`, `registro gravar` (um, lote por `--stdin`, lote por `--arquivo`), recusa por `json_schema` com código de saída 4, `consultar --tag`, `apagar`, erro 404 de projeto inexistente (exit 1, não vai para a fila), slug inválido (exit 2, sem rede). Volume: 450 registros em 3 lotes, regravar o lote 0 → `created 0, updated 150`; `consultar --todos` → 450 ids distintos em 3 páginas (inclui empate de `created_at` no mesmo lote); `--tag impar --todos` → 225; `colecao listar` → `records 450`.
- Storage: só contra servidor falso (`/storage/v1/bucket`, `/object/{bucket}/{path}`, `/object/authenticated/...`, `/object/list/{bucket}`); privado por padrão, limite 50 MB, recusa `.env`/`.pem`/`.key`/`id_rsa`/`credentials.json`, caminho com `..` ou acento, arquivo > 50 MB. **Não testado contra o Storage real** (não se chama o remoto).

### Bloco 4 — guias e BASE
- `docs/integracoes/supabase-guia-de-uso.md` (referência única), `agentes/grokbot/GUIA_BANCO_DE_DADOS.md` (linkado no `LEIA_PRIMEIRO_GROK.md`), `services/agente/instrucoes/GUIA_DO_BANCO.md` + `README.md`.
- BASE: `ARQUIVOS_DA_BASE` ganhou o guia no fim (depois do contrato 07). O build agora checa seções **por arquivo** e falha se faltar "## 5. O que você não pode fazer" ou "## 6. Ainda não existe" no guia (ou as seções 5 e 6 do contrato 07). `npm run base:build` → `BASE gerada: 43546 caracteres, 7 arquivos`.
- `npm test -w @sintetica/agente`: **90/90** (87 + 3 novos: falha sem as seções do guia, guia no fim da BASE, guia só cita ferramentas que existem no catálogo). `npm run typecheck` do agente limpo. `base:contar` e teste vivo **não** rodados (custam API); o guia acrescenta cerca de 2 mil tokens à BASE (estimativa por caracteres), uma única vez por escrita de cache.
- `Dockerfile` e `Dockerfile.dockerignore` do agente copiam o guia para o contexto do build. **Aviso:** o `Dockerfile` já copia `services/agente/package-lock.json`, que não existe mais depois do merge da onda A (o lock é o da raiz). O build da imagem falha por isso, antes e depois desta branch. Não foi corrigido (fora do escopo); não rodei `docker build`.

## Decisões e ressalvas
1. **Chave natural de demanda e tarefa.** O contrato 01 não tem `slug` nessas tabelas; sem chave natural o upsert não é idempotente. Acrescentei `slug` (único por projeto; nulo nas linhas existentes). Sem `slug` no pedido, ele sai do título (título igual no mesmo projeto = mesma tarefa).
2. **`list_demands` a mais.** O pedido listava 10 funções; criei 11. O agente precisa ler demandas para citá-las por slug. Custo: uma função pequena.
3. **`json_schema` leve:** além de `type` e `required` do topo, confere o `type` de cada `properties` (é o que dá "coluna tipada"). Registros antigos não são revalidados quando o schema muda.
4. **`put_records`:** `data` substitui; `merge: true` mescla no topo; `auto_create` cria a coleção; item inválido é recusado sozinho (como `ingest_events`); limite de 1 MB por registro.
5. **Metadata:** mesclada; chave `null` remove (inclusive `null` aninhado).
6. **Fila local** passa a guardar escritas de uso rápido; arquivos de bucket não entram na fila.
7. **Sem tela nem ferramenta de coleção para o agente do chat:** o guia dele tem a seção "Ainda não existe" para ele não inventar ferramenta.
8. **Não resolvido:** `rest_remoto.sh` (teste pela API do remoto) não ganhou casos de uso rápido; só dá para escrevê-los e provar depois que a migration estiver no remoto.
9. **Para o merge:** o texto dos contratos `01b` e `06` e o prompt A7 ainda citam `Prefer: params=single-object` (não toquei em `painel/`).
