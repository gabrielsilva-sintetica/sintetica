# Integração: Google Drive v3 (conector-drive)

> Conector do Google Drive REST API v3 da Sintetica para gestão de mídias e arquivos pesados.

---

## 1. Objetivo e Princípio de Separação (Git × Drive)
- **O Git guarda texto; o Drive guarda peso.**
- Arquivos binários, capturas de tela, vídeos, protótipos zipados, logs e relatórios brutos com tamanho **superior a 5 MB** devem ser armazenados no Google Drive.
- No repositório Git, versionam-se apenas os arquivos `INDICE.md` contendo as tabelas com nome, tipo, tamanho formatado, data de modificação, ID e link direto de visualização no Drive.
- A biblioteca Rust `conector-drive` opera sem binários externos, comunicando-se diretamente com a API REST v3 do Google Drive.
- **Sem trava de pasta raiz (decisão do Gabriel, 2026-10-28):** a plataforma é interna e interconectada. O conector acessa o **Drive inteiro da conta**; `GOOGLE_DRIVE_ROOT_FOLDER_ID` é só a **pasta padrão** onde criar coisas (opcional; sem ela, a raiz do Meu Drive). O erro `AccessDenied` e a verificação de ancestrais deixaram de existir. *Atenção:* a conta tem pastas de clientes; quem escreve um agente ou uma rotina deve passar o `folder_id` certo.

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
   - Guarde as credenciais diretamente em `.env.local` na máquina local ou em `fly secrets` em produção. No Git, só os nomes (R5); os valores também vão para o cofre do painel (`a2a acesso`).

---

## 3. Variáveis de Ambiente

| Variável | Onde vive | Quem lê | Finalidade |
|---|---|---|---|
| `GOOGLE_DRIVE_CLIENT_ID` | `.env.local` / `fly secrets` | `conector-drive`, `painel-api` | ID da aplicação OAuth |
| `GOOGLE_DRIVE_CLIENT_SECRET` | `.env.local` / `fly secrets` | `conector-drive`, `painel-api` | Segredo da aplicação OAuth |
| `GOOGLE_DRIVE_REFRESH_TOKEN` | `.env.local` / `fly secrets` | `conector-drive`, `painel-api` | Token permanente para renovação de sessão |
| `GOOGLE_DRIVE_ROOT_FOLDER_ID` | `.env.local` / `fly secrets` | `conector-drive`, `painel-api` | ID da pasta padrão do painel (opcional): destino quando a chamada não diz a pasta. Não limita o acesso |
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

### Integração com a `painel-api`:
- **Agente do chat (F3, porta interna `/v1/interno/drive/*`):** `GET drive/list`, `drive/search`, `drive/file` (texto até 200 KB; Docs/Slides como texto, Planilhas como CSV) e `POST drive/upload-text`, `drive/mkdir`. A `painel-api` lê as `GOOGLE_DRIVE_*` do ambiente; sem credencial responde 503. Detalhes em `docs/integracoes/agente.md` §13.
- **Verificação de conexão:** `POST /v1/painel/connections/{slug}/check` usa o conector (lista a pasta padrão) para as conexões do Drive.
- **Porta do painel (contrato 06, cookie de sessão):** `GET /v1/painel/drive/files?folder=&limit=&page_token=` lista a pasta (sem `folder`, a pasta padrão; mesma forma de `drive/list`) e `POST /v1/painel/drive/upload-url` `{name, folder_id?, mime?, size?}` abre a sessão de upload retomável no Google e devolve `{upload_url, expires_hint, folder_id}`: o navegador envia direto ao Google e a mídia nunca passa pela API. O `Origin` do pedido é repassado ao Google (libera o CORS da URL). Sem credencial: 503. O `upload-url` grava em `audit_log` (`painel.drive.upload-url`, sem a URL da sessão). Código: `services/painel-api/src/rotas/painel_drive.rs`.

## 6. Regras de segurança do conector (atualizado em 2026-10-28)
- **Sem isolamento por pasta (2026-10-28):** `assert_within_root` e `assert_not_root` foram removidos. Qualquer ID da conta pode ser listado, lido, criado, renomeado, movido ou mandado para a lixeira, inclusive a pasta padrão.
- **Apagar:** `delete_file` (e `drive-cli rm`) manda para a **lixeira** do Drive, recuperável. `delete_file_permanently` apaga de vez e é só para arquivos que o próprio chamador criou (por exemplo, o do teste real).
- **IDs e busca (correção, não trava):** IDs só aceitam letras, números, `_` e `-` (entram em URL e consulta); o termo de busca é escapado (barra invertida primeiro, depois a aspa) antes de entrar na consulta `q`. Busca com `folder_id` olha os itens daquela pasta; **sem** `folder_id` olha o Drive inteiro.
- **Texto em memória (`texto.rs`, F3):** `read_text(id, limite)` lê arquivo de texto (ou exporta Docs/Planilhas/Apresentações) em fluxo, parando no limite e cortando em fronteira UTF-8; `upload_bytes`/`upload_text` criam arquivo a partir de texto, sem arquivo local.

