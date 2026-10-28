pub mod acoes;
pub mod audit;
pub mod auth;
pub mod config;
pub mod db;
pub mod erro;
pub mod openapi;
pub mod rotas;
pub mod stream;

use sqlx::PgPool;
use std::sync::Arc;

pub use auth::LoginRateLimiter;
pub use config::Config;
pub use erro::AppError;
pub use stream::StreamBroadcaster;

#[derive(Clone)]
pub struct AppState {
    pub pool: PgPool,
    pub config: Arc<Config>,
    pub rate_limiter: LoginRateLimiter,
    pub broadcaster: Arc<StreamBroadcaster>,
    /// Cliente HTTP para o serviço do agente (resposta em streaming: sem prazo total, só de conexão).
    pub http: reqwest::Client,
}

impl AppState {
    pub fn new(pool: PgPool, config: Config) -> Self {
        let (broadcaster, _) = StreamBroadcaster::new(pool.clone());
        let broadcaster = Arc::new(broadcaster);
        broadcaster.clone().iniciar_escuta(config.database_url.clone());

        Self {
            pool,
            config: Arc::new(config),
            rate_limiter: LoginRateLimiter::new(),
            broadcaster,
            http: reqwest::Client::builder()
                .connect_timeout(std::time::Duration::from_secs(5))
                .build()
                .expect("cliente HTTP"),
        }
    }
}

pub fn criar_app(state: AppState) -> axum::Router {
    rotas::criar_roteador(state)
}

pub fn version() -> &'static str {
    env!("CARGO_PKG_VERSION")
}
