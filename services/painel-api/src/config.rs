use std::env;

#[derive(Clone, Debug)]
pub struct Config {
    pub database_url: String,
    pub session_secret: String,
    pub internal_key: String,
    pub proxy_key: Option<String>,
    /// Repositórios que `GET /v1/interno/repo-md` pode servir (`PAINEL_REPOS_PERMITIDOS`, separados por vírgula).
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
    pub host: String,
    pub port: u16,
}

impl Config {
    /// A ferramenta de confirmação está no piloto automático?
    pub fn autoaprova(&self, ferramenta: &str) -> bool {
        self.autoaprovar.iter().any(|t| t == "*" || t == ferramenta)
    }

    pub fn carregar() -> Self {
        dotenvy::dotenv().ok();

        let database_url = env::var("PAINEL_DATABASE_URL")
            .or_else(|_| env::var("DATABASE_URL"))
            .unwrap_or_else(|_| "postgres://postgres:postgrespassword@localhost:5432/painel_test".to_string());

        let session_secret = env::var("PAINEL_SESSION_SECRET")
            .unwrap_or_else(|_| "dev_session_secret_32_bytes_long_minimum_required".to_string());

        let internal_key = env::var("PAINEL_INTERNAL_KEY")
            .unwrap_or_else(|_| "chave-interna-padrao-dev".to_string());

        let proxy_key = env::var("PAINEL_PROXY_KEY").ok();

        let repos_permitidos = env::var("PAINEL_REPOS_PERMITIDOS")
            .unwrap_or_else(|_| "gabrielsilva-sintetica/sintetica,gabrielsilva-sintetica/aprendizado-frontend".to_string())
            .split(',')
            .map(|r| r.trim().to_string())
            .filter(|r| !r.is_empty())
            .collect();

        let agente_url = env::var("AGENTE_URL")
            .ok()
            .map(|u| u.trim().trim_end_matches('/').to_string())
            .filter(|u| !u.is_empty());

        let github_read_token = env::var("GITHUB_READ_TOKEN").ok().map(|t| t.trim().to_string()).filter(|t| !t.is_empty());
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
            host,
            port,
        }
    }
}
