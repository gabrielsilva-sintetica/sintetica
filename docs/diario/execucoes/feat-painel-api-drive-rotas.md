# feat/painel-api-drive-rotas — MD de execução (PKT-20261028-002)

- **Packet:** API Rust: rotas do Drive na porta do painel · base `origin/main` a3807f0 · ref 7f5965b
- **Agente:** claude-code (Sonnet 5.5) · **Início:** 2026-10-29

## Feito
- [x] `services/painel-api/src/rotas/painel_drive.rs`: `GET /v1/painel/drive/files` (`folder` do contrato; `folder_id` como apelido; `limit` 1–200, `page_token`) reaproveitando `drive::listar`; `POST /v1/painel/drive/upload-url` abre a sessão retomável (`uploadType=resumable`) e devolve `201 {upload_url, expires_hint, folder_id}`.
- [x] `rotas/mod.rs`: só `pub mod painel_drive;` e `.merge(painel_drive::rotas())` dentro do `painel_router` (herda a camada `usuarios::registrar`).
- [x] `tests/painel_drive.rs`: Google falso; 503, 401, lista, pasta padrão, ID inválido, upload-url (cabeçalhos, audit sem URL), validações.
- [x] `docs/integracoes/painel-api.md` §3.2 e `docs/integracoes/drive.md` §5 (sem "Planejado").
- [x] Memória em `docs/memorias/`.

## Decisões
- Auth: exige `Extension<UsuarioDaSessao>` (cookie), como `admin.rs`; sem cookie, 401. Sem trava nova de papel (R10).
- `upload-url` não usa `initiate_resumable_upload` do conector porque ele exige o tamanho e não repassa `Origin`; a abertura é feita com `DriveClient::execute_request` (pública) no próprio arquivo novo, sem tocar o crate. O `Origin` do navegador vai ao Google para liberar o CORS da URL.
- A URL da sessão é credencial de envio: não vai ao `audit_log`.
- Sem `Idempotency-Key` (é da porta interna); cada chamada abre uma sessão nova.

## Verificado (2026-10-29, Claude Code na máquina do Gabriel, rustc 1.98, Postgres de teste `painel-api-postgres-test`)
- `cargo check --tests` limpo; `cargo test -p painel-api` inteiro passa (os 8 de `painel_drive` e os 12 de `interno_drive` incluídos). As duas suposições (nome `pageToken` e o envelope de erro) estavam certas.
- `rustfmt` nos dois arquivos novos e o `clippy::type_complexity` do teste resolvido com os apelidos `Cabecalhos` e `Chamada`; `clippy` sem aviso em `painel_drive`.

## RETOMADA
Pronto para o merge na main. Publicar a API depois (`bash infra/deploy.sh`). A interface ainda não chama as duas rotas: a tela do Drive é trabalho à parte.
