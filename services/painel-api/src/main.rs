use std::net::SocketAddr;
use tracing_subscriber::{layer::SubscriberExt, util::SubscriberInitExt};

use painel_api::{
    config::Config, criar_app, db::criar_pool, openapi::gerar_openapi_json, AppState,
};

#[tokio::main]
async fn main() -> Result<(), Box<dyn std::error::Error>> {
    tracing_subscriber::registry()
        .with(
            tracing_subscriber::EnvFilter::try_from_default_env()
                .unwrap_or_else(|_| "painel_api=info,tower_http=info".into()),
        )
        .with(tracing_subscriber::fmt::layer())
        .init();

    let config = Config::carregar();
    tracing::info!("Iniciando painel-api na porta {}...", config.port);

    // Gera o arquivo openapi.json localmente se estiver em ambiente de build/dev
    let openapi_json = gerar_openapi_json();
    if std::fs::write("openapi.json", &openapi_json).is_ok() {
        tracing::info!("openapi.json gerado com sucesso.");
    }

    let pool = criar_pool(&config.database_url).await?;
    let state = AppState::new(pool, config.clone());
    // Rotinas do Vega (C2): abre as conversas agendadas (rotinas.rs)
    painel_api::rotinas::iniciar_agendador(state.clone());
    painel_api::spider::iniciar_agendador(state.clone());

    let app = criar_app(state);

    let addr_str = format!("{}:{}", config.host, config.port);
    let listener = tokio::net::TcpListener::bind(&addr_str).await?;
    tracing::info!("Servidor painel-api ouvindo em http://{}", addr_str);

    axum::serve(
        listener,
        app.into_make_service_with_connect_info::<SocketAddr>(),
    )
    .await?;

    Ok(())
}
