//! Fila de pedidos painel -> VPS (2026-10-30; migration 20261030350000, `painel.vps_pedidos`).
//! O painel só grava o pedido; o executor (`services/executor-vps`, na VPS) reivindica, roda `claude -p` e devolve a saída.
//! - Tela (sessão do usuário): `GET /v1/painel/vps/pedidos`, `POST /v1/painel/vps/pedidos`, `GET /v1/painel/vps/pedidos/{id}`.
//! - Agente do painel (porta interna com sessão): `POST /v1/interno/vps/pedir` e `GET /v1/interno/vps/pedidos/{id}`.
//! - Executor (porta interna, só a chave interna, como `spider/conversa`): `POST /v1/interno/vps/reivindicar|batimento|concluir`.
//! Ao concluir: Edwin grava os blocos (`edwin_blocks_put`) ou marca o pedido com erro; Distilla e Spider avisam o painel.
//! Cada conclusão entra em `llm_usage` com o motor de verdade (`vps-claude-code:<tipo>`, `vps-cursor:<tipo>`,
//! `vps-agy:front`, `vps-comando`, `vps-gpt:<tipo>`) e o agente que pediu em `tool_names` (feito pela função SQL).
use axum::{
    extract::{Path, Query, State},
    http::StatusCode,
    routing::{get, post},
    Json, Router,
};
use serde_json::{json, Value};
use std::collections::HashMap;

use super::frota::ChaveInterna;
use super::interno::Sessao;
use super::interno_colecoes::chamar;
use crate::{erro::AppError, AppState};

type Filtros = Query<HashMap<String, String>>;

pub fn rotas() -> Router<AppState> {
    Router::new()
        .route("/vps/pedidos", get(listar).post(criar_da_tela))
        .route("/vps/pedidos/{id}", get(ver))
}

pub fn rotas_internas() -> Router<AppState> {
    Router::new()
        .route("/vps/pedir", post(criar_do_agente))
        .route("/vps/pedidos/{id}", get(ver_interno))
        .route("/vps/reivindicar", post(reivindicar))
        .route("/vps/batimento", post(batimento))
        .route("/vps/concluir", post(concluir))
        .route("/vps/dia", get(dia))
}

/// Grava um pedido na fila (também usado pelo `acordar` do Edwin e pelo diagnóstico do Spider).
pub async fn enfileirar(state: &AppState, pedido: Value) -> Result<Value, AppError> {
    chamar(state, "vps_pedido_criar", pedido).await
}

async fn listar(State(state): State<AppState>, Query(q): Filtros) -> Result<Json<Value>, AppError> {
    let mut p = json!({});
    if let Some(a) = q.get("agente") {
        p["agente"] = json!(a);
    }
    if let Some(l) = q.get("limite").and_then(|l| l.parse::<i64>().ok()) {
        p["limite"] = json!(l);
    }
    Ok(Json(chamar(&state, "vps_pedidos_listar", p).await?))
}

async fn ver(State(state): State<AppState>, Path(id): Path<String>) -> Result<Json<Value>, AppError> {
    Ok(Json(chamar(&state, "vps_pedido_ver", json!({ "id": id })).await?))
}

async fn ver_interno(State(state): State<AppState>, _s: Sessao, Path(id): Path<String>) -> Result<Json<Value>, AppError> {
    Ok(Json(chamar(&state, "vps_pedido_ver", json!({ "id": id })).await?))
}

fn pedido_valido(corpo: Value, por: &str) -> Result<Value, AppError> {
    let mut p = match corpo {
        Value::Object(m) => m,
        _ => return Err(AppError::ValidationFailed("O corpo deve ser um objeto JSON".to_string())),
    };
    if p.get("prompt").and_then(Value::as_str).map(|s| s.chars().count()).unwrap_or(0) > 300_000 {
        return Err(AppError::ValidationFailed("\"prompt\" tem no máximo 300000 caracteres".to_string()));
    }
    p.insert("pedido_por".into(), json!(por));
    Ok(Value::Object(p))
}

async fn criar_da_tela(State(state): State<AppState>, Json(corpo): Json<Value>) -> Result<(StatusCode, Json<Value>), AppError> {
    Ok((StatusCode::CREATED, Json(enfileirar(&state, pedido_valido(corpo, "tela")?).await?)))
}

async fn criar_do_agente(State(state): State<AppState>, _s: Sessao, Json(corpo): Json<Value>) -> Result<(StatusCode, Json<Value>), AppError> {
    Ok((StatusCode::CREATED, Json(enfileirar(&state, pedido_valido(corpo, "vega")?).await?)))
}

async fn reivindicar(State(state): State<AppState>, _c: ChaveInterna, Json(corpo): Json<Value>) -> Result<Json<Value>, AppError> {
    // fila vazia = a função devolve NULL (corpo `null`), que não cabe em `Value`
    let r = sqlx::query_scalar::<_, Option<Value>>("SELECT painel.vps_pedido_reivindicar($1::jsonb)")
        .bind(corpo)
        .fetch_one(&state.pool)
        .await
        .map_err(super::interno_colecoes::erro_da_funcao)?;
    Ok(Json(r.unwrap_or(Value::Null)))
}

async fn batimento(State(state): State<AppState>, _c: ChaveInterna, Json(corpo): Json<Value>) -> Result<Json<Value>, AppError> {
    Ok(Json(chamar(&state, "vps_pedido_batimento", corpo).await?))
}

/// Conclui o pedido. `blocos` (só do Edwin) = `{ summary_md, blocks }` já lido da saída pelo executor.
async fn concluir(State(state): State<AppState>, _c: ChaveInterna, Json(mut corpo): Json<Value>) -> Result<Json<Value>, AppError> {
    let blocos = corpo.as_object_mut().and_then(|m| m.remove("blocos"));
    let r = chamar(&state, "vps_pedido_concluir", corpo).await?;
    let agente = r["agente"].as_str().unwrap_or_default();
    let titulo = r["titulo"].as_str().unwrap_or_default();
    let ok = r["estado"] == "feito";
    let edwin = r["ref"]["edwin_request"].as_str().map(str::to_string);
    if agente == "edwin" {
        if let Some(req) = edwin {
            let falha = |nota: String| json!({ "id": req, "status": "erro", "error": nota, "step": "erro", "note": nota });
            let efeito = match (ok, blocos) {
                (true, Some(Value::Object(mut b))) => {
                    b.insert("request".into(), json!(req));
                    b.insert("by".into(), json!("edwin"));
                    b.insert("replace".into(), json!(true));
                    chamar(&state, "edwin_blocks_put", Value::Object(b)).await.map(|_| ()).map_err(|e| e.to_string())
                }
                (true, _) => Err("o Edwin não devolveu blocos legíveis (saída do pedido na fila da VPS)".to_string()),
                (false, _) => Err("o pedido na VPS terminou com erro".to_string()),
            };
            if let Err(nota) = efeito {
                chamar(&state, "edwin_upsert", falha(nota)).await.ok();
            }
        }
    } else if agente != "atlas" {
        // o Atlas lê a saída pelo ver_pedido_na_vps; um aviso por comando dele seria só ruído na Central
        let corpo = json!({
            "kind": "info",
            "title": format!("{} {}: {titulo}", match agente { "distilla" => "Distilla", "gpt" => "Oficina GPT", _ => "Spider" }, if ok { "terminou na VPS" } else { "falhou na VPS" }),
            "by": "executor-vps",
            "data": { "pedido_vps": r["id"], "thread_id": r["thread_id"] },
        });
        chamar(&state, "post_system_notice", corpo).await.ok();
    }
    Ok(Json(r))
}

/// O dia do painel para o estudo diário do Spider (executor-vps `estudo`): dossiê de logs de 24 h e a fila da VPS.
async fn dia(State(state): State<AppState>, _c: ChaveInterna) -> Result<Json<Value>, AppError> {
    let logs = chamar(&state, "spider_logs", json!({ "horas": 24 })).await.unwrap_or(Value::Null);
    let fila = chamar(&state, "vps_pedidos_listar", json!({ "limite": 100 })).await.unwrap_or(Value::Null);
    Ok(Json(json!({ "logs": logs, "fila": fila })))
}
