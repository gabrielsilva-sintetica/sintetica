use crate::{db::verificar_saude, erro::AppError, AppState};
use axum::{extract::State, response::IntoResponse, routing::get, Json, Router};
use serde_json::json;

pub fn rotas() -> Router<AppState> {
    Router::new()
        .route("/healthz", get(healthz))
        .route("/readyz", get(readyz))
}

async fn healthz() -> impl IntoResponse {
    Json(json!({
        "status": "ok",
        "service": "painel-api",
        "version": env!("CARGO_PKG_VERSION")
    }))
}

async fn readyz(State(state): State<AppState>) -> Result<impl IntoResponse, AppError> {
    verificar_saude(&state.pool)
        .await
        .map_err(|e| AppError::UpstreamFailed(format!("Banco de dados indisponível: {e}")))?;

    Ok(Json(json!({
        "status": "ready",
        "database": "ok",
        "service": "painel-api"
    })))
}
