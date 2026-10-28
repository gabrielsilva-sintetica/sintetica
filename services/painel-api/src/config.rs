use std::env;

#[derive(Clone, Debug)]
pub struct Config {
    pub database_url: String,
    pub session_secret: String,
    pub internal_key: String,
    pub proxy_key: Option<String>,
    pub host: String,
    pub port: u16,
}

impl Config {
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
            host,
            port,
        }
    }
}
