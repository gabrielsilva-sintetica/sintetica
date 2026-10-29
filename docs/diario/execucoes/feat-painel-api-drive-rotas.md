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

## Não verificado (ambiente)
- **Nada compilou nem rodou aqui:** a VM tem rustc 1.85.1 (dependências pedem 1.88/1.89), sem `rustup`, sem `rustfmt` e sem Postgres (`PAINEL_DATABASE_URL`). Rodar onde houver toolchain do `rust-toolchain.toml` e o banco: `cargo test -p painel-api --test painel_drive` e `cargo fmt --check`.
- Suposições a conferir no teste: o nome do parâmetro `pageToken` no fake e a forma `{error:{code,message}}` do envelope.

## RETOMADA
Próximo ato: em máquina com Rust ≥ 1.89 e Postgres de teste, rodar `cargo fmt`, `cargo clippy -p painel-api` e `cargo test -p painel-api --test painel_drive --test interno_drive`; corrigir o que aparecer; só então fazer o merge (agente de merge).
