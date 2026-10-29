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
            host,
            port,
        }
    }
}
