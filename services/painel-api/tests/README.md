# Testes da `painel-api`

Testes de integração contra um Postgres 16 real com as migrations reais (`supabase/migrations/*.sql`). Nenhum usa o Supabase remoto.

## Arquivos
- `integracao.rs` — testes da A3 (login, escopos, idempotência, long polling, claim, confirmação, SSE, conexões).
- `porta_interna.rs` — porta interna `/v1/interno/*` do contrato 06: credencial, leituras e filtros, `state`, `usage` (idempotência por `request_id`), `pending_actions` (30 min), `organize`, `packets`, e o mapeamento ferramenta → comando no `approve` (cada comando é validado contra o JSON Schema do contrato 03). Cada teste cria os próprios projetos e agentes; o teste de `state` roda sozinho (trava de leitura/escrita).
- `interno_v2.rs` — B10: repositório vivo (GitHub falso, sem travas: `.env` e qualquer repositório), coleções, conexões, pendências, piloto automático.
- `interno_drive.rs` — F3: rotas `/v1/interno/drive/*` e ferramentas de escrita do Drive contra um Google falso (list, search com injeção de aspas, file de texto e de Google Doc, upload, mkdir, itens fora da pasta padrão acessíveis, 503 sem credencial, piloto automático).
- `painel_telas.rs` — F3 (PARTE 4): formatos das telas em `/v1/painel/*`: `usage` agrupado, `commands/pending`, `colab/jobs` (`requested_by`, `repo_log_path`), `continuity` (`project_slug`, `content_md`), `tasks` (`assignee_slug`, `tags`, `acceptance`), conexões com `last_check_result` e `tasks/{id}/move` com e sem piloto automático.
- `central.rs` — Central de Comando: `GET /v1/painel/central` e `/v1/interno/central` (camadas, latência por Diretor, fila, pulsos, janela de 1 a 30 dias), `central_amostrar` e `central_pulso` por RPC.
- `conexoes.rs` — F3: `POST /v1/painel/connections/{slug}/check` contra serviços falsos (ok, down, degraded, unknown, token válido e recusado em cada serviço, Drive).
- `chat.rs` — chat: conversas, repasse do SSE do agente (agente **falso** que segue `docs/integracoes/agente.md` e chama a porta interna como o real), gravação da conversa, e o clique `approve`/`reject` avisando o agente (`action_result`), em JSON e em SSE.
- `whatsapp.rs` — C3: importação (JSON com texto do Android, multipart com zip do iPhone, reimportação sem duplicar, corpo acima de 2 MB), resumo sem IA na memória e na atividade do cliente, conversas, mensagens paginadas, busca, métricas com o CRM, correção de "nós", apagar; ingestão ao vivo (Periskope e Zombee, chave na URL e no cabeçalho, ligação automática pelo telefone, retentativa sem duplicar, evento bruto guardado) e o pacote `commercial` da porta interna. Conversas inventadas. O banco do teste precisa da extensão `vector` (imagem `pgvector/pgvector:pg16` e `create schema extensions` antes das migrations).
- `comum/mod.rs` — apoio dos testes acima: API em porta livre, fixtures com sufixo único, validação de comando no schema 03.
- `costura/` — teste de costura: o `PainelClient` real do agente (`services/agente/src/painel/client.ts`) contra a API real.
  - `rodar.sh` — prepara dados, sobe a API (chave de teste gerada na hora), roda o script e encerra a API.
  - `costura.mjs` — chama `state`, leituras, `organize`, `packets`, `pending-actions` (POST e GET), o clique de `approve` e `usage`.

## Como rodar (Git Bash)
```bash
docker run -d --name NOME_PG -e POSTGRES_HOST_AUTH_METHOD=trust -p 127.0.0.1:PORTA:5432 postgres:16
# esperar: docker exec NOME_PG pg_isready -U postgres -q   (e mais 3 s: o servidor reinicia uma vez)
psql_in() { docker exec -i NOME_PG psql -U postgres -v ON_ERROR_STOP=1 -q "$@"; }
psql_in < supabase/tests/local_roles.sql
for f in supabase/migrations/*.sql; do psql_in < "$f"; done

export PAINEL_DATABASE_URL=postgres://postgres@127.0.0.1:PORTA/postgres
cargo test -p a2a-core
cargo test -p painel-api -- --test-threads=1     # --test-threads=1 só para saída mais limpa; os testes são isolados
PG_CONTAINER=NOME_PG bash services/painel-api/tests/costura/rodar.sh
```
A costura precisa do Node 24 (roda `.ts` sem flag) e de `zod` resolvível a partir de `services/agente` (`npm install` na raiz).

## Conexões
- Lê: `painel/contratos/03_comando.schema.json` (via `a2a-core`), `services/agente/src/painel/client.ts` e `services/agente/src/tools/packet.ts`.
- Variáveis (só nomes): `PAINEL_DATABASE_URL`, `PAINEL_INTERNAL_KEY` (nos testes Rust a chave é gerada por teste; na costura, por execução).
