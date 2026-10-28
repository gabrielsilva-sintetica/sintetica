# conector-drive

Crate Rust que implementa o conector da Sintetica com o Google Drive v3 REST API.

## Objetivo
Permitir que o painel A2A e agentes manipulem arquivos pesados (> 5 MB, vídeos, capturas, binários) no Google Drive sem armazenar mídia no Git nem passar grandes volumes de dados pela memória ou pela `painel-api`.

## Arquivos e Estrutura
- `Cargo.toml`: Definição do crate, dependências e binário `drive-cli`.
- `src/lib.rs`: Ponto de exportação principal da biblioteca.
- `src/config.rs`: Leitura e validação de configurações e variáveis de ambiente (`GOOGLE_DRIVE_*`).
- `src/error.rs`: Enum `DriveError` com mensagens claras em PT-BR e categorização.
- `src/auth.rs`: Gerenciamento do ciclo de vida de tokens OAuth 2.0 (cache em memória e renovação segura).
- `src/client.rs`: Cliente HTTP base com rate limiting (8-10 req/s) e recuo exponencial com jitter em erros transitórios / 429.
- `src/files.rs`: Modelos de dados e serialização de arquivos, pastas e listagens do Google Drive v3.
- `src/operations.rs`: Operações de CRUD de pastas, busca, metadados, renomeação e movimentação.
- `src/upload.rs`: Upload retomável (Google Resumable Upload protocol) em chunks sem carregamento do arquivo na memória.
- `src/download.rs`: Download em fluxo contínuo (stream) gravando diretamente em disco ou destino assíncrono.
- `src/indexer.rs`: Geração e atualização de `INDICE.md` para versionar referências e links no Git.
- `src/bin/drive_cli.rs`: CLI utilitário com subcomandos (`auth`, `list`, `search`, `upload`, `download`, `indexar`, `mkdir`, `move`, `rename`).
- `tests/`: Suíte de testes automatizados com servidor falso para validação de renovação de token, 429 e upload retomável com queda e recuperação.

## Conexões Externas
- **Google OAuth 2.0 Token Endpoint:** `https://oauth2.googleapis.com/token`
- **Google Drive API v3:** `https://www.googleapis.com/drive/v3`
- **Google Drive Upload v3:** `https://www.googleapis.com/upload/drive/v3`
- Documentação completa em `docs/integracoes/drive.md`.
