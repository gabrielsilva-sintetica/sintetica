//! Central de Comando (2026-10-30): tudo que a página `/comando` precisa numa chamada só. O cálculo mora no banco
//! (`painel.central_resumo`, migration `painel_central_de_comando`): camadas da frota, latência por Diretor, fila de
//! comandos, custo e cache do Vega, rotinas, cotas, as tarefas recorrentes terceirizadas (pulsos) e a série das
//! últimas 24 h que elas gravam. As rotas só validam a janela e repassam.
//!
//! Tela: `GET /v1/painel/central?days=7`. Vega: `GET /v1/interno/central?days=7`. Janela de 1 a 30 dias.
//! Quem mantém a central viva (Grok Machine e código) chama `central_amostrar` e `central_pulso` por RPC (`a2a central`).
use axum::{
    extract::{Query, State},
    routing::get,
    Json, Router,
};
use serde_json::{json, Value};
use std::collections::HashMap;

use super::interno::Sessao;
use crate::{erro::AppError, AppState};

pub fn rotas() -> Router<AppState> {
    Router::new().route("/central", get(central))
}

pub fn rotas_internas() -> Router<AppState> {
    Router::new().route("/central", get(central_interna))
}

fn janela(q: &HashMap<String, String>) -> Result<i32, AppError> {
    match q.get("days").map(|s| s.trim()).filter(|s| !s.is_empty()) {
        None => Ok(7),
        Some(v) => v
            .parse::<i32>()
            .ok()
            .filter(|d| (1..=30).contains(d))
            .ok_or_else(|| {
                AppError::ValidationFailed("'days' deve ser um inteiro de 1 a 30".to_string())
            }),
    }
}

async fn calcular(state: &AppState, dias: i32) -> Result<Json<Value>, AppError> {
    let v: Value = sqlx::query_scalar("SELECT painel.central_resumo($1::jsonb)")
        .bind(json!({ "dias": dias }))
        .fetch_one(&state.pool)
        .await?;
    Ok(Json(v))
}

async fn central(
    State(state): State<AppState>,
    Query(q): Query<HashMap<String, String>>,
) -> Result<Json<Value>, AppError> {
    calcular(&state, janela(&q)?).await
}

async fn central_interna(
    State(state): State<AppState>,
    _s: Sessao,
    Query(q): Query<HashMap<String, String>>,
) -> Result<Json<Value>, AppError> {
    calcular(&state, janela(&q)?).await
}
