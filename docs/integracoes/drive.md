# Integração: Google Drive v3 (conector-drive)

> Conector do Google Drive REST API v3 da Sintetica para gestão de mídias e arquivos pesados.

---

## 1. Objetivo e Princípio de Separação (Git × Drive)
- **O Git guarda texto; o Drive guarda peso.**
- Arquivos binários, capturas de tela, vídeos, protótipos zipados, logs e relatórios brutos com tamanho **superior a 5 MB** devem ser armazenados no Google Drive.
- No repositório Git, versionam-se apenas os arquivos `INDICE.md` contendo as tabelas com nome, tipo, tamanho formatado, data de modificação, ID e link direto de visualização no Drive.
- A biblioteca Rust `conector-drive` opera sem binários externos, comunicando-se diretamente com a API REST v3 do Google Drive.
- **Isolamento de Segurança e Fronteira de Clientes:** Como a conta Google Drive contém pastas de clientes e outros projetos, o conector opera **exclusivamente dentro da sub-árvore da pasta raiz autorizada** (`GOOGLE_DRIVE_ROOT_FOLDER_ID`). Qualquer tentativa de acessar, listar, buscar ou baixar arquivos fora dessa pasta raiz é terminantemente recusada com erro `AccessDenied`.

---

## 2. Como Obter e Configurar as Credenciais OAuth 2.0

### Passo a passo no Google Cloud Console:
1. Acesse o [Google Cloud Console](https://console.cloud.google.com/) com a conta da Sintetica.
2. Selecione ou crie o projeto do painel (ex.: `sintetica-painel-a2a`).
3. Em **APIs e Serviços › Biblioteca**, procure e ative a **Google Drive API**.
4. Em **APIs e Serviços › Tela de permissão OAuth**:
   - Tipo de usuário: Externo (ou Interno se Google Workspace).
   - Escopos necessários: `https://www.googleapis.com/auth/drive.file` (ou `drive`).
5. Em **APIs e Serviços › Credenciais**:
   - Clique em **Criar credenciais › ID do cliente OAuth**.
   - Tipo de aplicativo: **Aplicativo para Computador** (Desktop App).
   - Copie o **Client ID** e o **Client Secret**.
6. **Consentimento e Refresh Token (Ação do Gabriel):**
   - Gere o link de autorização com `access_type=offline` e `prompt=consent`:
     ```text
     https://accounts.google.com/o/oauth2/v2/auth?client_id=<CLIENT_ID>&redirect_uri=http://localhost:8080&response_type=code&scope=https://www.googleapis.com/auth/drive&access_type=offline&prompt=consent
     ```
   - O Gabriel faz o login no navegador e autoriza o acesso.
   - O código recebido é trocado pelo `refresh_token` definitivo.
   - Guarde as credenciais diretamente em `.env.local` na máquina local ou em `fly secrets` em produção. **Nunca no chat nem no Git.**

---

## 3. Variáveis de Ambiente

| Variável | Onde vive | Quem lê | Finalidade |
|---|---|---|---|
| `GOOGLE_DRIVE_CLIENT_ID` | `.env.local` / `fly secrets` | `conector-drive`, `painel-api` | ID da aplicação OAuth |
| `GOOGLE_DRIVE_CLIENT_SECRET` | `.env.local` / `fly secrets` | `conector-drive`, `painel-api` | Segredo da aplicação OAuth |
| `GOOGLE_DRIVE_REFRESH_TOKEN` | `.env.local` / `fly secrets` | `conector-drive`, `painel-api` | Token permanente para renovação de sessão |
| `GOOGLE_DRIVE_ROOT_FOLDER_ID` | `.env.local` / `fly secrets` | `conector-drive`, `painel-api` | ID da pasta raiz do painel para isolamento estrito e proteção de pastas de clientes |
| `GOOGLE_DRIVE_TOKEN_URL` | Opcional (dev/testes) | `conector-drive` | Endpoint de token (padrão: `https://oauth2.googleapis.com/token`) |
| `GOOGLE_DRIVE_API_BASE_URL` | Opcional (dev/testes) | `conector-drive` | Endpoint REST (padrão: `https://www.googleapis.com/drive/v3`) |
| `GOOGLE_DRIVE_UPLOAD_BASE_URL` | Opcional (dev/testes) | `conector-drive` | Endpoint de upload (padrão: `https://www.googleapis.com/upload/drive/v3`) |

---

## 4. Limites de Taxa e Resiliência

- **Vazão e Rate Limiting:**
  - O cliente base possui controle de taxa (Token Bucket) calibrado para **8 a 10 requisições por segundo**, evitando atingir cotas de usuário do Google Cloud.
- **Tratamento de 429 e 5xx:**
  - Respostas HTTP 429 (*Too Many Requests*) e erros de servidor (500, 502, 503, 504) disparam recuo exponencial com jitter aleatório (`backoff = base * 2^attempt + jitter_ms`).
  - Respeita o cabeçalho `Retry-After` quando fornecido pela API.
- **Upload Retomável (Resumable Upload):**
  - Implementa o protocolo oficial de upload retomável em chunks (múltiplos de 256 KiB; padrão de 2 MiB por bloco).
  - Em caso de falha de conexão ou interrupção do envio, o cliente consulta o status da sessão via `PUT` com `Content-Range: bytes */total`, identifica os bytes já persistidos e retoma exatamente do ponto de corte sem retransmitir blocos anteriores.
  - **Zero arquivos completos em memória:** o leitor lê e envia chunk por chunk a partir do disco.
- **Download em Fluxo Contínuo:**
  - O download utiliza `reqwest::Response::bytes_stream()`, gravando os blocos recebidos sequencialmente no arquivo de destino e calculando o hash SHA-256 em tempo real.

---

## 5. Como a `painel-api` e Agentes Utilizam

### No Rust (`crates/conector-drive`):
```rust
use conector_drive::{DriveClient, DriveConfig};

// 1. Inicializar cliente a partir de variáveis de ambiente
let config = DriveConfig::from_env()?;
let client = DriveClient::new(config);

// 2. Listar arquivos de uma pasta
let files = client.list_files("folder_id_123", Some(50), None).await?;

// 3. Upload retomável
let uploaded = client.upload_file("video.mp4", Some("video-apresentacao.mp4"), Some("folder_id_123"), None, None).await?;

// 4. Download em stream
let summary = client.download_file_to_path(&uploaded.id, "video_local.mp4").await?;

// 5. Atualizar INDICE.md para o Git
client.update_folder_index("folder_id_123", "docs/diario/capturas/INDICE.md").await?;
```

### CLI Administrativo (`drive-cli`):
O binário utilitário permite que operadores e rotinas de automação executem tarefas diretamente do terminal:
```bash
# Testar autenticação e validade do refresh token
cargo run --bin drive-cli -- auth

# Listar pasta
cargo run --bin drive-cli -- list --folder <FOLDER_ID>

# Enviar arquivo pesado
cargo run --bin drive-cli -- upload --file video_4k.mp4 --folder <FOLDER_ID>

# Baixar arquivo em fluxo
cargo run --bin drive-cli -- download --id <FILE_ID> --dest video_local.mp4

# Gerar ou atualizar INDICE.md da pasta
cargo run --bin drive-cli -- indexar --folder <FOLDER_ID> --out INDICE.md
```

### Integração com a `painel-api` (Contrato 06):
Na integração durante o merge da onda:
- `GET /v1/painel/drive/files?folder=...`: Chama `client.list_files()`.
- `POST /v1/painel/drive/upload-url`: Chama `client.initiate_resumable_upload()`, retornando a URL de upload direto para que o frontend/cliente envie o binário diretamente ao Google Drive, sem sobrecarregar a memória da API no Fly.

## 6. Regras de segurança do conector (atualizado em 2026-10-28)
- **Isolamento:** toda operação confere que o ID está dentro da árvore de `GOOGLE_DRIVE_ROOT_FOLDER_ID`; sem a variável, nada roda. A pasta raiz em si só pode ser listada ou usada como destino: **não** pode ser renomeada, movida nem apagada.
- **Apagar:** `delete_file` (e `drive-cli rm`) manda para a **lixeira** do Drive, recuperável. `delete_file_permanently` apaga de vez e é só para arquivos que o próprio chamador criou (por exemplo, o do teste real).
- **IDs e busca:** IDs só aceitam letras, números, `_` e `-`; o termo de busca é escapado (barra invertida primeiro, depois a aspa) antes de entrar na consulta `q`.

