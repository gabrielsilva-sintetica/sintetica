//! Chat do painel em `/v1/painel/chat/*`: o clique do usuário nas confirmações (`approve` / `reject`).
//! Só no `approve` a API cria o comando (ver `acoes.rs`).
use axum::{
    extract::{Path, State},
    routing::post,
    Json, Router,
};
use serde_json::{json, Value};
use uuid::Uuid;

use crate::{acoes, erro::AppError, AppState};

pub fn rotas() -> Router<AppState> {
    Router::new()
        .route("/actions/{id}/approve", post(aprovar))
        .route("/actions/{id}/reject", post(rejeitar))
}

fn id_da_acao(id: &str) -> Result<Uuid, AppError> {
    Uuid::parse_str(id.trim()).map_err(|_| AppError::NotFound(format!("Ação pendente '{id}' não encontrada")))
}

fn resposta(d: &acoes::Decisao) -> Value {
    json!({ "id": d.id, "action_id": d.id, "status": d.status, "tool": d.tool, "result": d.detalhe })
}

async fn aprovar(State(state): State<AppState>, Path(id): Path<String>) -> Result<Json<Value>, AppError> {
    let d = acoes::decidir(&state, id_da_acao(&id)?, true).await?;
    match d.erro {
        Some(e) => Err(e),
        None => Ok(Json(resposta(&d))),
    }
}

async fn rejeitar(State(state): State<AppState>, Path(id): Path<String>) -> Result<Json<Value>, AppError> {
    let d = acoes::decidir(&state, id_da_acao(&id)?, false).await?;
    Ok(Json(resposta(&d)))
}
