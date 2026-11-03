pub mod admin;
pub mod agent;
pub mod auth;
pub mod central;
pub mod chat;
pub mod clientes;
pub mod contas;
pub mod edwin;
pub mod frota;
pub mod health;
pub mod interno;
pub mod interno_colecoes;
pub mod interno_drive;
pub mod interno_repo;
pub mod metricas;
pub mod painel;
pub mod painel_drive;
pub mod propostas;
pub mod radio;
pub mod stream;
pub mod vps;
pub mod creditos;
pub mod whatsapp;

use axum::{
    http::{header, Method},
    Router,
};
use tower_http::{
    cors::{Any, CorsLayer},
    limit::RequestBodyLimitLayer,
    trace::TraceLayer,
};

use crate::AppState;

pub fn criar_roteador(state: AppState) -> Router {
    let cors = CorsLayer::new()
        .allow_methods([
            Method::GET,
            Method::POST,
            Method::PATCH,
            Method::PUT,
            Method::DELETE,
        ])
        .allow_headers([
            header::AUTHORIZATION,
            header::CONTENT_TYPE,
            header::ACCEPT,
            header::HeaderName::from_static("x-painel-internal-key"),
            header::HeaderName::from_static("x-painel-csrf"),
            header::HeaderName::from_static("last-event-id"),
        ])
        .allow_origin(Any);

    let painel_router = Router::new()
        .nest("/auth", auth::rotas())
        .merge(stream::rotas())
        .nest("/chat", chat::rotas())
        .merge(painel::rotas())
        .merge(painel_drive::rotas())
        .merge(clientes::rotas())
        .merge(propostas::rotas())
        .merge(edwin::rotas())
        .merge(frota::rotas())
        .merge(vps::rotas())
        .merge(creditos::rotas())
        .merge(contas::rotas())
        .merge(metricas::rotas())
        .merge(central::rotas())
        .merge(radio::rotas())
        .merge(crate::spider::rotas())
        .merge(admin::rotas())
        .merge(whatsapp::rotas())
        // Quem chama (cookie da sessão), "visto por último" e a auditoria das escritas (`usuarios.rs`).
        .layer(axum::middleware::from_fn_with_state(state.clone(), crate::usuarios::registrar));

    let v1_router = Router::new()
        .nest("/painel", painel_router)
        .nest(
            "/interno",
            interno::rotas().layer(axum::middleware::from_fn_with_state(state.clone(), crate::aviso::acrescentar)),
        )
        .merge(agent::rotas())
        .merge(whatsapp::rotas_de_ingestao());

    Router::new()
        .merge(health::rotas())
        .nest("/v1", v1_router)
        .layer(RequestBodyLimitLayer::new(2 * 1024 * 1024)) // 2 MB para continuidade / 1 MB demais
        // importação de conversa do WhatsApp: fora do limite de 2 MB (zip com anexos), com o limite próprio dela
        .merge(whatsapp::rotas_de_importacao())
        .layer(TraceLayer::new_for_http())
        .layer(cors)
        .with_state(state)
}
