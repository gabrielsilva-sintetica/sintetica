//! Rádio da galáxia: `GET /v1/painel/radio/{slug}?minutes=5` (boletim do corpo) e `GET /v1/painel/radio/rota/{projeto}`
//! (o diálogo da nave do projeto), e as mesmas em `/v1/interno` (Vega). `slug` = agente, bot de tarefa, bot central ou
//! `vega` (a estação do Vega). Janela de 1 a 60 minutos (padrão 5). Só leitura do banco (o Grok escreve).
//! A lógica mora em `crate::radio`; contrato em `docs/integracoes/painel-radio.md`.
use axum::{
    extract::{Path, Query, State},
    routing::get,
    Json, Router,
};
use serde_json::Value;
use std::collections::HashMap;

use super::interno::Sessao;
use crate::{erro::AppError, radio, AppState};

pub fn rotas() -> Router<AppState> {
    Router::new()
        .route("/radio/{slug}", get(ouvir))
        .route("/radio/rota/{projeto}", get(ouvir_rota))
}

pub fn rotas_internas() -> Router<AppState> {
    Router::new()
        .route("/radio/{slug}", get(ouvir_interno))
        .route("/radio/rota/{projeto}", get(ouvir_rota_interno))
}

fn entrada(slug: &str, q: &HashMap<String, String>) -> Result<(String, i32), AppError> {
    let slug = slug.trim().to_lowercase();
    if slug.is_empty()
        || slug.len() > 160
        || !slug
            .chars()
            .all(|c| c.is_ascii_alphanumeric() || "-_.".contains(c))
    {
        return Err(AppError::ValidationFailed("slug inválido".to_string()));
    }
    let minutos = match q.get("minutes").map(|s| s.trim()).filter(|s| !s.is_empty()) {
        None => 5,
        Some(v) => v
            .parse::<i32>()
            .ok()
            .filter(|m| (1..=60).contains(m))
            .ok_or_else(|| {
                AppError::ValidationFailed("'minutes' deve ser um inteiro de 1 a 60".to_string())
            })?,
    };
    Ok((slug, minutos))
}

async fn ouvir(
    State(state): State<AppState>,
    Path(slug): Path<String>,
    Query(q): Query<HashMap<String, String>>,
) -> Result<Json<Value>, AppError> {
    let (slug, minutos) = entrada(&slug, &q)?;
    Ok(Json(
        radio::ouvir(&state, &radio::Alvo::Corpo(slug), minutos).await?,
    ))
}

async fn ouvir_interno(
    State(state): State<AppState>,
    _s: Sessao,
    Path(slug): Path<String>,
    Query(q): Query<HashMap<String, String>>,
) -> Result<Json<Value>, AppError> {
    let (slug, minutos) = entrada(&slug, &q)?;
    Ok(Json(
        radio::ouvir(&state, &radio::Alvo::Corpo(slug), minutos).await?,
    ))
}

async fn ouvir_rota(
    State(state): State<AppState>,
    Path(projeto): Path<String>,
    Query(q): Query<HashMap<String, String>>,
) -> Result<Json<Value>, AppError> {
    let (projeto, minutos) = entrada(&projeto, &q)?;
    Ok(Json(
        radio::ouvir(&state, &radio::Alvo::Rota(projeto), minutos).await?,
    ))
}

async fn ouvir_rota_interno(
    State(state): State<AppState>,
    _s: Sessao,
    Path(projeto): Path<String>,
    Query(q): Query<HashMap<String, String>>,
) -> Result<Json<Value>, AppError> {
    let (projeto, minutos) = entrada(&projeto, &q)?;
    Ok(Json(
        radio::ouvir(&state, &radio::Alvo::Rota(projeto), minutos).await?,
    ))
}
