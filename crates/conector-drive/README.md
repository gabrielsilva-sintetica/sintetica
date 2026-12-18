# conector-drive

<!-- aviso-do-metodo -->
> MÉTODO DO GABRIEL (leia sempre; fonte: [processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md](../../processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md); regras na íntegra: processo/06 e 07)
> 1. Leitura pesada (repositório, banco, Spider, índices, arquivos) NÃO fica na conversa do Vega: vai para o leitor (CLI do Cursor, workers de IA gratuitos pelo navegador como DeepSeek/GPT/Grok, API do Gemini para busca por sentido).
> 2. O leitor não resume: entrega o EXATO: arquivo, link e caminho exatos, o índice do que mais ler, quais toolkits, scripts, máquinas, VMs e workers usar e quais regras seguir.
> 3. O agente repassa aos Diretores e Gerentes só o que cada um precisa, com esse mapa; eles fazem o processamento pesado.
> 6a. NUNCA, NUNCA, JAMAIS, diga que algo funciona ou não funciona sem testar de fato (palavras do Gabriel, 01/11: "Para de pressupor"). Rode o teste real, cite o que observou; sem teste, diga "não testei".
> 7. Método completo (tudo que o Gabriel definiu e está montado): [processo/09_METODO_COMPLETO_DE_EFICIENCIA.md](../../processo/09_METODO_COMPLETO_DE_EFICIENCIA.md)
<!-- /aviso-do-metodo -->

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
- `src/texto.rs`: Texto em memória (F3): `read_text` (arquivo de texto ou exportação de Google Docs/Planilhas/Apresentações, com limite e corte em UTF-8), `upload_bytes`/`upload_text` (cria arquivo de texto sem arquivo local).
- `src/upload.rs`: Upload retomável (Google Resumable Upload protocol) em chunks sem carregamento do arquivo na memória.
- `src/download.rs`: Download em fluxo contínuo (stream) gravando diretamente em disco ou destino assíncrono.
- `src/indexer.rs`: Geração e atualização de `INDICE.md` para versionar referências e links no Git.
- `src/bin/drive_cli.rs`: CLI utilitário com subcomandos (`auth`, `list`, `search`, `upload`, `download`, `indexar`, `mkdir`, `move`, `rename`).
- `tests/`: Suíte de testes automatizados com servidor falso para validação de renovação de token, 429, upload retomável com queda e recuperação, escape da consulta, lixeira e acesso sem trava de raiz. `tests/real_drive_leitura.rs` e `tests/real_drive_test.rs` são provas com o Drive de verdade (`#[ignore]`; a primeira só lê).

## Sem trava de pasta raiz
Decisão do Gabriel (2026-10-28): o conector acessa o Drive inteiro da conta. `GOOGLE_DRIVE_ROOT_FOLDER_ID` é só a pasta padrão onde criar coisas (`DriveClient::default_folder()`; sem ela, `root`). `assert_within_root`, `assert_not_root`, `AccessDenied` e `RootFolderNotConfigured` foram removidos. Continuam: formato do ID, escape da consulta e lixeira no lugar de apagar.

## Conexões Externas
- **Google OAuth 2.0 Token Endpoint:** `https://oauth2.googleapis.com/token`
- **Google Drive API v3:** `https://www.googleapis.com/drive/v3`
- **Google Drive Upload v3:** `https://www.googleapis.com/upload/drive/v3`
- Documentação completa em `docs/integracoes/drive.md`.
