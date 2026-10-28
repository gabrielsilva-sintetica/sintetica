# F3 — Drive para o agente, verificação de conexão e plataforma sem travas (`feat/painel-agente-drive`)

```
Branch:   feat/painel-agente-drive (worktree C:\dev\Sintetica-wt\painel-agente-drive), a partir da ponta da main de 2026-10-28
Agente:   F3 (Claude Code)
Estado:   código e testes prontos; SEM commit (o merge e o commit completo ficam para o agente do fechamento, regra B1)
Pendência de infraestrutura: migration 20261028200000_painel_conexoes_expiracao.sql precisa de commit + push + `supabase db push` (R8)
```

## Tópicos
- [x] **P1 — Drive para o agente (B10 T4).** `crates/conector-drive/src/texto.rs` (`read_text`, `upload_bytes`), `services/painel-api/src/drive.rs` e `rotas/interno_drive.rs` (`GET drive/list|search|file`, `POST drive/upload-text|mkdir`), executores em `acoes.rs`, cinco ferramentas no fim do catálogo do agente (36 no total). Documentado em `docs/integracoes/agente.md` §13.
- [x] **P2 — Verificação de conexão de verdade (B9 T6b).** `services/painel-api/src/conexoes.rs`; rota `POST /v1/painel/connections/{slug}/check` grava `status`, `last_check_at` e `last_check_result`.
- [x] **P3 — Sem travas (decisão do Gabriel).** Raiz do Drive, filtros de caminho e de segredo do repositório, lista de repositórios, envelope e varredura de "dado é dado", validação de repositório/caminho no agente, política de caminho do Colab, recusa do Cursor por aceite. Lista exata no relatório da F3.
- [x] **P4 — Formatos das telas da F2.** `usage` agrupado, `commands/pending`, `colab/jobs`, `continuity`, `tasks`, `move` com piloto automático. `services/painel-api/tests/painel_telas.rs`.
- [x] **P5 — Alerta de expiração de chaves.** Migration `20261028200000_painel_conexoes_expiracao.sql`, `expires_at` em listar/criar/atualizar, leitura do cabeçalho do GitHub na checagem, `expiring` no estado do agente e regra no PAPEL do gerente.

## Verificação (2026-10-28)
| Comando | Resultado |
|---|---|
| `cargo test -p painel-api -p conector-drive` (Postgres 16 em Docker, porta 55471) | painel-api 87 testes ok (10 unitários, chat 6, conexoes 10, integracao 8, interno_drive 12, interno_v2 14, painel_telas 8, porta_interna 19); conector-drive 19 ok (4 + 9 + 6) e 2 `#[ignore]` (provas reais) |
| `npm run typecheck -w @sintetica/agente` · `npm test -w @sintetica/agente` | sem erro · 106 testes ok |
| `node --test` em `agentes/cursor` (3 arquivos) | 9 testes ok |
| `cargo test -p conector-drive --test real_drive_leitura -- --ignored` (Drive real, só leitura) | ok: token renovado, raiz do Meu Drive listada (fora da pasta padrão), busca no Drive inteiro, leitura de texto real |
| `cargo clippy --no-deps` | sobram só os avisos que já existiam (`stream.rs`, `chat.rs`, `main.rs`, `interno_colecoes.rs`, `mock_drive_server.rs`, `drive_cli.rs`); `-D warnings` no repositório inteiro já falha em `a2a-core` antes desta branch |

## Variáveis novas (só nomes)
`GOOGLE_DRIVE_CLIENT_ID`, `GOOGLE_DRIVE_CLIENT_SECRET`, `GOOGLE_DRIVE_REFRESH_TOKEN`, `GOOGLE_DRIVE_ROOT_FOLDER_ID` (opcional), `GOOGLE_DRIVE_TOKEN_URL`/`_API_BASE_URL`/`_UPLOAD_BASE_URL` (testes), `ANTHROPIC_API_URL`, `FLY_API_URL`, `VERCEL_API_URL`, `SUPABASE_URL` (testes da verificação). Padrões que mudaram: `PAINEL_REPOS_PERMITIDOS=*`, `AGENTE_REPOS_PERMITIDOS=*`, `AGENTE_COST_CEILING_USD=20`, `AGENTE_MAX_TOOL_ROUNDS` 40 (máximo 60).

## Não testado
- Escrita no Drive de verdade (`upload_bytes`, `create_folder`): só contra o Google falso; a prova real foi só de leitura para não deixar arquivo no Drive.
- Migration `20261028200000` no Supabase remoto (testada só no Postgres local, duas vezes seguidas).
