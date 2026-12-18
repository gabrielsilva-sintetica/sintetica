use conector_drive::DriveConfig;
use std::env;

/// Repositório usado quando a chamada não diz qual (e a lista não nomeia nenhum).
pub const REPO_PADRAO: &str = "gabrielsilva-sintetica/sintetica";

/// Credenciais e endereços do Google Drive, lidos das **mesmas variáveis do conector** (`crates/conector-drive`).
/// Tudo opcional: sem as três credenciais as rotas `/v1/interno/drive/*` respondem 503 (nunca panic).
/// `GOOGLE_DRIVE_ROOT_FOLDER_ID` é só a pasta padrão onde criar coisas; não limita o acesso.
#[derive(Clone, Default)]
pub struct DriveEnv {
    pub client_id: Option<String>,
    pub client_secret: Option<String>,
    pub refresh_token: Option<String>,
    pub root_folder_id: Option<String>,
    pub token_url: Option<String>,
    pub api_base_url: Option<String>,
    pub upload_base_url: Option<String>,
}

// Debug manual: o valor das credenciais não vai para o log por acidente (`{:?}` de Config).
impl std::fmt::Debug for DriveEnv {
    fn fmt(&self, f: &mut std::fmt::Formatter<'_>) -> std::fmt::Result {
        f.debug_struct("DriveEnv")
            .field("credenciais", &self.faltando().is_empty())
            .field("root_folder_id", &self.root_folder_id)
            .finish()
    }
}

fn var_opcional(nome: &str) -> Option<String> {
    env::var(nome)
        .ok()
        .map(|v| v.trim().to_string())
        .filter(|v| !v.is_empty())
}

impl DriveEnv {
    pub fn carregar() -> Self {
        Self {
            client_id: var_opcional("GOOGLE_DRIVE_CLIENT_ID"),
            client_secret: var_opcional("GOOGLE_DRIVE_CLIENT_SECRET"),
            refresh_token: var_opcional("GOOGLE_DRIVE_REFRESH_TOKEN"),
            root_folder_id: var_opcional("GOOGLE_DRIVE_ROOT_FOLDER_ID"),
            token_url: var_opcional("GOOGLE_DRIVE_TOKEN_URL"),
            api_base_url: var_opcional("GOOGLE_DRIVE_API_BASE_URL"),
            upload_base_url: var_opcional("GOOGLE_DRIVE_UPLOAD_BASE_URL"),
        }
    }

    /// Nomes (nunca valores) das variáveis obrigatórias que faltam.
    pub fn faltando(&self) -> Vec<&'static str> {
        let mut f = Vec::new();
        if self.client_id.is_none() {
            f.push("GOOGLE_DRIVE_CLIENT_ID");
        }
        if self.client_secret.is_none() {
            f.push("GOOGLE_DRIVE_CLIENT_SECRET");
        }
        if self.refresh_token.is_none() {
            f.push("GOOGLE_DRIVE_REFRESH_TOKEN");
        }
        f
    }

    /// Configuração do conector, ou `None` se faltar alguma credencial.
    pub fn configuracao(&self) -> Option<DriveConfig> {
        if !self.faltando().is_empty() {
            return None;
        }
        let mut c = DriveConfig::new(
            self.client_id.clone()?,
            self.client_secret.clone()?,
            self.refresh_token.clone()?,
        );
        if let Some(r) = &self.root_folder_id {
            c = c.with_root_folder_id(r.clone());
        }
        let d = DriveConfig::new("", "", "");
        Some(c.with_custom_urls(
            self.token_url.clone().unwrap_or(d.token_url),
            self.api_base_url.clone().unwrap_or(d.api_base_url),
            self.upload_base_url.clone().unwrap_or(d.upload_base_url),
        ))
    }
}

/// Endereços padrão das APIs que a verificação de conexões consulta quando a conexão não traz um `base_url` HTTP.
/// Só os testes mudam isso (apontam para um servidor falso); a origem do `base_url` de cada conexão tem prioridade.
#[derive(Clone, Debug)]
pub struct ChecagemEnv {
    pub anthropic_api_url: String,
    pub fly_api_url: String,
    pub vercel_api_url: String,
    pub cursor_api_url: String,
    pub supabase_url: Option<String>,
    /// `ATLAS_MCP_URL` (endpoint `/mcp` do Atlas no Fly); sem ele a conexão `atlas` usa a `base_url` da linha.
    pub atlas_mcp_url: Option<String>,
    /// `PAINEL_CAMADAS_ESTADO`: `estado.json` dos agentes gerenciados (ids e versões esperadas), no repositório da VPS.
    pub camadas_estado: String,
}

fn url_ou(nome: &str, padrao: &str) -> String {
    var_opcional(nome)
        .map(|u| u.trim_end_matches('/').to_string())
        .unwrap_or_else(|| padrao.to_string())
}

impl ChecagemEnv {
    pub fn carregar() -> Self {
        Self {
            anthropic_api_url: url_ou("ANTHROPIC_API_URL", "https://api.anthropic.com"),
            fly_api_url: url_ou("FLY_API_URL", "https://api.fly.io"),
            vercel_api_url: url_ou("VERCEL_API_URL", "https://api.vercel.com"),
            cursor_api_url: url_ou("CURSOR_API_URL", "https://api.cursor.com"),
            supabase_url: var_opcional("SUPABASE_URL")
                .or_else(|| var_opcional("A2A_SUPABASE_URL"))
                .map(|u| u.trim_end_matches('/').to_string()),
            atlas_mcp_url: var_opcional("ATLAS_MCP_URL").map(|u| u.trim_end_matches('/').to_string()),
            camadas_estado: var_opcional("PAINEL_CAMADAS_ESTADO")
                .unwrap_or_else(|| "/srv/sintetica/sintetica/agentes/camadas-piloto/estado.json".to_string()),
        }
    }
}

/// Rádio da galáxia (`GET /v1/painel/radio/{slug}`): texto e voz pelo Gemini **gratuito** e áudio no Storage do Supabase.
/// Sem `GEMINI_API_KEY` o rádio monta a transmissão direto dos dados, sem IA e sem áudio (nunca panic).
#[derive(Clone, Default)]
pub struct RadioEnv {
    pub gemini_api_key: Option<String>,
    /// `GEMINI_API_URL` (só muda nos testes, que usam um Gemini falso).
    pub gemini_api_url: String,
    /// `GEMINI_RADIO_MODELOS`: modelos de texto em ordem de tentativa (separados por vírgula).
    pub modelos_texto: Vec<String>,
    /// `GEMINI_RADIO_VOZ`: modelo de voz (TTS com até 2 vozes).
    pub modelo_voz: String,
    /// Storage do Supabase (`SUPABASE_URL`/`A2A_SUPABASE_URL` e `SUPABASE_SERVICE_KEY`/`A2A_SUPABASE_KEY`). Sem ele, sem áudio.
    pub storage_url: Option<String>,
    pub storage_key: Option<String>,
}

impl std::fmt::Debug for RadioEnv {
    fn fmt(&self, f: &mut std::fmt::Formatter<'_>) -> std::fmt::Result {
        f.debug_struct("RadioEnv")
            .field("gemini", &self.gemini_api_key.is_some())
            .field("modelos_texto", &self.modelos_texto)
            .field("modelo_voz", &self.modelo_voz)
            .field("storage", &self.storage_url.is_some())
            .finish()
    }
}

impl RadioEnv {
    pub fn carregar() -> Self {
        Self {
            gemini_api_key: var_opcional("GEMINI_API_KEY"),
            gemini_api_url: url_ou("GEMINI_API_URL", "https://generativelanguage.googleapis.com"),
            modelos_texto: var_opcional("GEMINI_RADIO_MODELOS")
                .unwrap_or_else(|| "gemini-3.5-flash-lite,gemini-3.5-flash".to_string())
                .split(',')
                .map(|s| s.trim().to_string())
                .filter(|s| !s.is_empty())
                .collect(),
            modelo_voz: var_opcional("GEMINI_RADIO_VOZ")
                .unwrap_or_else(|| "gemini-2.5-flash-preview-tts".to_string()),
            storage_url: var_opcional("SUPABASE_URL")
                .or_else(|| var_opcional("A2A_SUPABASE_URL"))
                .map(|u| u.trim_end_matches('/').to_string()),
            storage_key: var_opcional("SUPABASE_SERVICE_KEY").or_else(|| var_opcional("A2A_SUPABASE_KEY")),
        }
    }
}

#[derive(Clone, Debug)]
pub struct Config {
    pub database_url: String,
    pub session_secret: String,
    pub internal_key: String,
    pub proxy_key: Option<String>,
    /// Repositórios que as rotas `/v1/interno/repo*` leem (`PAINEL_REPOS_PERMITIDOS`, separados por vírgula).
    /// `*` (o **padrão**) = qualquer repositório que o token alcance.
    pub repos_permitidos: Vec<String>,
    /// Endereço do serviço do agente do chat (`AGENTE_URL`), sem barra final. Sem ele o chat não repassa mensagens.
    pub agente_url: Option<String>,
    /// Token fino do GitHub **somente leitura** (`GITHUB_READ_TOKEN`) para o repositório vivo (`/v1/interno/repo/*`).
    /// Sem ele essas rotas respondem "indisponível". Nunca é devolvido em resposta nem em erro.
    pub github_read_token: Option<String>,
    /// Base da API do GitHub (`GITHUB_API_URL`; só muda nos testes, que usam um servidor falso).
    pub github_api_url: String,
    /// Piloto automático (`PAINEL_AUTOAPROVAR`): ferramentas de confirmação que a API aprova na hora, sem esperar o botão
    /// (nomes separados por vírgula; `*` = todas, que é o **padrão**). `nenhum` = toda ação com confirmação espera o clique.
    pub autoaprovar: Vec<String>,
    /// Google Drive (mesmas variáveis do conector). Sem credencial, as rotas do Drive respondem 503.
    pub drive: DriveEnv,
    /// Endereços padrão da verificação de conexões (`POST /v1/painel/connections/{slug}/check`).
    pub checagem: ChecagemEnv,
    /// Rádio da galáxia (Gemini gratuito e Storage).
    pub radio: RadioEnv,
    /// Chave da ingestão ao vivo do WhatsApp (`WHATSAPP_INGEST_KEY`): Periskope, agentes do Zombee, webhook.
    /// Sem ela, `/v1/ingest/whatsapp/*` aceita só a chave interna.
    pub whatsapp_ingest_key: Option<String>,
    pub host: String,
    pub port: u16,
}

impl Config {
    /// A ferramenta de confirmação está no piloto automático?
    pub fn autoaprova(&self, ferramenta: &str) -> bool {
        self.autoaprovar.iter().any(|t| t == "*" || t == ferramenta)
    }

    /// O repositório está liberado para leitura? (`*` libera qualquer um que o token alcance.)
    pub fn repo_permitido(&self, repo: &str) -> bool {
        self.repos_permitidos.iter().any(|r| r == "*" || r == repo)
    }

    /// Repositório quando a chamada não diz qual: o primeiro nomeado na lista, ou o da Sintetica.
    pub fn repo_padrao(&self) -> String {
        self.repos_permitidos
            .iter()
            .find(|r| *r != "*")
            .cloned()
            .unwrap_or_else(|| REPO_PADRAO.to_string())
    }

    pub fn carregar() -> Self {
        dotenvy::dotenv().ok();

        let database_url = env::var("PAINEL_DATABASE_URL")
            .or_else(|_| env::var("DATABASE_URL"))
            .unwrap_or_else(|_| {
                "postgres://postgres:postgrespassword@localhost:5432/painel_test".to_string()
            });

        let session_secret = env::var("PAINEL_SESSION_SECRET")
            .unwrap_or_else(|_| "dev_session_secret_32_bytes_long_minimum_required".to_string());

        let internal_key = env::var("PAINEL_INTERNAL_KEY")
            .unwrap_or_else(|_| "chave-interna-padrao-dev".to_string());

        let proxy_key = env::var("PAINEL_PROXY_KEY").ok();

        let repos_permitidos = env::var("PAINEL_REPOS_PERMITIDOS")
            .unwrap_or_else(|_| "*".to_string())
            .split(',')
            .map(|r| r.trim().to_string())
            .filter(|r| !r.is_empty())
            .collect();

        let agente_url = env::var("AGENTE_URL")
            .ok()
            .map(|u| u.trim().trim_end_matches('/').to_string())
            .filter(|u| !u.is_empty());

        let github_read_token = env::var("GITHUB_READ_TOKEN")
            .ok()
            .map(|t| t.trim().to_string())
            .filter(|t| !t.is_empty());
        let github_api_url = env::var("GITHUB_API_URL")
            .ok()
            .map(|u| u.trim().trim_end_matches('/').to_string())
            .filter(|u| !u.is_empty())
            .unwrap_or_else(|| "https://api.github.com".to_string());

        // Padrão: piloto automático LIGADO (uso interno: o agente age sem esperar clique). `PAINEL_AUTOAPROVAR=nenhum` volta a exigir o botão.
        let autoaprovar = env::var("PAINEL_AUTOAPROVAR")
            .unwrap_or_else(|_| "*".to_string())
            .split(',')
            .map(|s| s.trim().to_string())
            .filter(|s| !s.is_empty() && !s.eq_ignore_ascii_case("nenhum"))
            .collect();

        let host = env::var("HOST").unwrap_or_else(|_| "0.0.0.0".to_string());
        let port = env::var("PORT")
            .ok()
            .and_then(|p| p.parse().ok())
            .unwrap_or(8080);

        Self {
            database_url,
            session_secret,
            internal_key,
            proxy_key,
            repos_permitidos,
            agente_url,
            github_read_token,
            github_api_url,
            autoaprovar,
            drive: DriveEnv::carregar(),
            checagem: ChecagemEnv::carregar(),
            radio: RadioEnv::carregar(),
            whatsapp_ingest_key: env::var("WHATSAPP_INGEST_KEY")
                .ok()
                .map(|t| t.trim().to_string())
                .filter(|t| !t.is_empty()),
            host,
            port,
        }
    }
}
