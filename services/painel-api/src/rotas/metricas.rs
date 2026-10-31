//! Métricas de velocidade reais (2026-10-30): tempo de entrega de tarefas e demandas, duração das execuções por
//! ferramenta e espera dos packets, em minutos, com mediana e p90. O cálculo mora no banco
//! (`painel.metricas_de_velocidade`, migration `painel_metricas_velocidade`), o mesmo que o Grok chama por RPC
//! (`a2a metricas`); estas rotas só validam a janela e repassam.
//!
//! Interface: `GET /v1/painel/metrics/speed?days=7`. Vega: `GET /v1/interno/metrics/speed?days=7`. Janela de 1 a 90 dias.
use axum::{
    extract::{Query, State},
    routing::get,
    Json, Router,
};
use serde_json::Value;
use std::collections::HashMap;

use super::interno::Sessao;
use crate::{erro::AppError, AppState};

pub fn rotas() -> Router<AppState> {
    Router::new().route("/metrics/speed", get(velocidade))
}

pub fn rotas_internas() -> Router<AppState> {
    Router::new().route("/metrics/speed", get(velocidade_interna))
}

fn janela(q: &HashMap<String, String>) -> Result<i32, AppError> {
    match q.get("days").map(|s| s.trim()).filter(|s| !s.is_empty()) {
        None => Ok(7),
        Some(v) => v
            .parse::<i32>()
            .ok()
            .filter(|d| (1..=90).contains(d))
            .ok_or_else(|| {
                AppError::ValidationFailed("'days' deve ser um inteiro de 1 a 90".to_string())
            }),
    }
}

async fn calcular(state: &AppState, dias: i32) -> Result<Json<Value>, AppError> {
    let v: Value = sqlx::query_scalar("SELECT painel.metricas_de_velocidade($1)")
        .bind(dias)
        .fetch_one(&state.pool)
        .await?;
    Ok(Json(v))
}

async fn velocidade(
    State(state): State<AppState>,
    Query(q): Query<HashMap<String, String>>,
) -> Result<Json<Value>, AppError> {
    calcular(&state, janela(&q)?).await
}

async fn velocidade_interna(
    State(state): State<AppState>,
    _s: Sessao,
    Query(q): Query<HashMap<String, String>>,
) -> Result<Json<Value>, AppError> {
    calcular(&state, janela(&q)?).await
}
