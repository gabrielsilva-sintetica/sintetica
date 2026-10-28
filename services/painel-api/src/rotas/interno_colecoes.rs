//! Coleções flexíveis do painel na porta interna (B10): o agente lista, consulta e grava registros pelas funções
//! `painel.list_collections`, `painel.query_records` e `painel.put_records` (migration de uso rápido). Só o schema `painel`;
//! o agente nunca recebe a chave de serviço do Supabase. Apagar registro é ação com confirmação (`acoes.rs`).
//! Também expõe `connections` (só leitura, sem valor de segredo) e `pending` (confirmações abertas).
use axum::{
    extract::{Query, State},
    routing::{get, post},
    Json, Router,
};
use serde_json::{json, Map, Value};
use std::collections::HashMap;

use super::interno::Sessao;
use crate::{audit::gravar_audit_log, erro::AppError, AppState};

pub fn rotas() -> Router<AppState> {
    Router::new()
        .route("/collections", get(listar))
        .route("/collections/query", post(consultar))
        .route("/collections/records", post(gravar))
        .route("/threads/rename", post(renomear_conversa))
        .route("/connections", get(conexoes))
        .route("/colab-jobs", get(jobs_colab))
        .route("/pending", get(pendencias))
}

type Filtros = Query<HashMap<String, String>>;

/// Traduz as exceções das funções SQL (`22023` = pedido inválido, `PT404` = não existe) para o envelope da API.
pub(crate) fn erro_da_funcao(e: sqlx::Error) -> AppError {
    if let sqlx::Error::Database(db) = &e {
        let msg = db.message().to_string();
        match db.code().as_deref() {
            Some("22023") | Some("P0001") => return AppError::ValidationFailed(msg),
            Some("PT404") => return AppError::NotFound(msg),
            _ => {}
        }
    }
    AppError::Database(e)
}

/// Nome da função vem sempre de constante no código, nunca do usuário.
pub(crate) async fn chamar(
    state: &AppState,
    funcao: &'static str,
    p: Value,
) -> Result<Value, AppError> {
    sqlx::query_scalar::<_, Value>(&format!("SELECT painel.{funcao}($1::jsonb)"))
        .bind(p)
        .fetch_one(&state.pool)
        .await
        .map_err(erro_da_funcao)
}

/// Copia só os campos permitidos do corpo para o objeto enviado à função.
fn so_estes(corpo: &Value, permitidos: &[&str]) -> Result<Map<String, Value>, AppError> {
    let obj = corpo
        .as_object()
        .ok_or_else(|| AppError::ValidationFailed("O corpo deve ser um objeto JSON".to_string()))?;
    if let Some(extra) = obj.keys().find(|k| !permitidos.contains(&k.as_str())) {
        return Err(AppError::ValidationFailed(format!(
            "Campo não permitido: '{extra}'"
        )));
    }
    Ok(obj.clone())
}

async fn listar(
    State(state): State<AppState>,
    _s: Sessao,
    Query(q): Filtros,
) -> Result<Json<Value>, AppError> {
    let mut p = Map::new();
    for chave in ["slug", "project", "cursor"] {
        if let Some(v) = q.get(chave).map(|s| s.trim()).filter(|s| !s.is_empty()) {
            p.insert(chave.to_string(), json!(v));
        }
    }
    if let Some(n) = q.get("limit").and_then(|v| v.parse::<i64>().ok()) {
        p.insert("limit".to_string(), json!(n.clamp(1, 200)));
    }
    Ok(Json(
        chamar(&state, "list_collections", Value::Object(p)).await?,
    ))
}

async fn consultar(
    State(state): State<AppState>,
    _s: Sessao,
    Json(corpo): Json<Value>,
) -> Result<Json<Value>, AppError> {
    let mut p = so_estes(
        &corpo,
        &[
            "collection",
            "key",
            "id",
            "tags",
            "contains",
            "limit",
            "cursor",
            "order",
        ],
    )?;
    if let Some(n) = p.get("limit").and_then(Value::as_i64) {
        p.insert("limit".to_string(), json!(n.clamp(1, 200)));
    }
    Ok(Json(
        chamar(&state, "query_records", Value::Object(p)).await?,
    ))
}

async fn gravar(
    State(state): State<AppState>,
    _s: Sessao,
    Json(corpo): Json<Value>,
) -> Result<Json<Value>, AppError> {
    let mut p = so_estes(&corpo, &["collection", "records", "merge", "auto_create"])?;
    // Toda gravação do agente carrega a origem e exige `key` (reenviar o mesmo registro atualiza, nunca duplica).
    let registros = p
        .get("records")
        .and_then(Value::as_array)
        .cloned()
        .unwrap_or_default();
    if registros.iter().any(|r| {
        r.get("key")
            .and_then(Value::as_str)
            .is_none_or(|k| k.trim().is_empty())
    }) {
        return Err(AppError::ValidationFailed(
            "Cada registro do agente precisa de 'key' (assim reenviar atualiza em vez de duplicar)"
                .to_string(),
        ));
    }
    p.insert("created_by".to_string(), json!("panel_agent"));
    let colecao = p
        .get("collection")
        .and_then(Value::as_str)
        .unwrap_or("")
        .to_string();
    let resposta = chamar(&state, "put_records", Value::Object(p)).await?;
    gravar_audit_log(
        &state.pool,
        "panel_agent",
        "interno.collections.put",
        Some(&colecao),
        json!({ "records": registros.len() }),
    )
    .await
    .ok();
    Ok(Json(resposta))
}

/// Jobs do Colab que o Grok reportou (`a2a colab job upsert` -> `painel.upsert_colab_job`), os mais recentes primeiro.
/// Filtros: `project`, `state` (um ou vários separados por vírgula), `session_name`, `since` (data/hora), `limit`, `cursor`.
async fn jobs_colab(
    State(state): State<AppState>,
    _s: Sessao,
    Query(q): Filtros,
) -> Result<Json<Value>, AppError> {
    let mut p = Map::new();
    for chave in ["project", "session_name", "since", "cursor"] {
        if let Some(v) = q.get(chave).map(|s| s.trim()).filter(|s| !s.is_empty()) {
            p.insert(chave.to_string(), json!(v));
        }
    }
    if let Some(estados) = q.get("state").map(|s| s.trim()).filter(|s| !s.is_empty()) {
        let lista: Vec<&str> = estados
            .split(',')
            .map(str::trim)
            .filter(|s| !s.is_empty())
            .collect();
        p.insert("state".to_string(), json!(lista));
    }
    if let Some(n) = q.get("limit").and_then(|v| v.parse::<i64>().ok()) {
        p.insert("limit".to_string(), json!(n.clamp(1, 200)));
    }
    let mut v = chamar(&state, "list_colab_jobs", Value::Object(p)).await?;
    v["nota"] = json!("O Colab nunca é conectado direto: o Grok lê as execuções e reporta com 'a2a colab job upsert'. Para rodar algo no Colab, peça ao Grok (despachar_packet com assignee.tool=colab ou enviar_comando_agente).");
    Ok(Json(v))
}

/// Conexões cadastradas, só com o que é seguro mostrar: nome, tipo, estado e o NOME do segredo (nunca o valor).
async fn conexoes(State(state): State<AppState>, _s: Sessao) -> Result<Json<Value>, AppError> {
    let v: Value = sqlx::query_scalar(
        r#"
        SELECT coalesce(jsonb_agg(jsonb_build_object(
                 'slug', c.slug, 'kind', c.kind, 'name', c.name, 'status', c.status, 'last_check_at', c.last_check_at,
                 'base_url', c.base_url, 'doc_path', c.doc_path, 'secret_name', c.secret_name,
                 'last_check_result', c.last_check_result, 'expires_at', c.expires_at) ORDER BY c.slug), '[]'::jsonb)
          FROM painel.connections c
        "#,
    )
    .fetch_one(&state.pool)
    .await?;
    Ok(Json(json!({
        "connections": v,
        "nota": "O estado vem da última verificação feita pelo botão 'verificar agora' do painel (ok, degraded, down ou unknown); last_check_result traz o HTTP, a latência e a mensagem. Conexão nunca verificada fica unknown.",
    })))
}

/// Confirmações que esperam o botão do usuário (não expiradas).
async fn pendencias(State(state): State<AppState>, _s: Sessao) -> Result<Json<Value>, AppError> {
    let v: Value = sqlx::query_scalar(
        r#"
        SELECT coalesce(jsonb_agg(jsonb_build_object(
                 'id', a.id, 'tool', a.tool_name, 'summary', a.summary, 'created_at', a.created_at,
                 'expires_at', a.created_at + interval '30 minutes') ORDER BY a.created_at DESC), '[]'::jsonb)
          FROM painel.pending_actions a
         WHERE a.status = 'pending' AND a.created_at > now() - interval '30 minutes'
        "#,
    )
    .fetch_one(&state.pool)
    .await?;
    Ok(Json(json!({ "pending_actions": v })))
}

/// Renomeia a conversa do chat (R12): nome e descrição de execução que batem com o que está sendo feito.
async fn renomear_conversa(
    State(state): State<AppState>,
    _s: Sessao,
    Json(corpo): Json<Value>,
) -> Result<Json<Value>, AppError> {
    let p = so_estes(&corpo, &["thread_id", "title", "description"])?;
    let id = p
        .get("thread_id")
        .and_then(Value::as_str)
        .and_then(|v| v.parse::<uuid::Uuid>().ok())
        .ok_or_else(|| AppError::ValidationFailed("thread_id deve ser um UUID".to_string()))?;
    let titulo: String = p
        .get("title")
        .and_then(Value::as_str)
        .map(|t| t.trim().chars().take(60).collect())
        .filter(|t: &String| !t.is_empty())
        .ok_or_else(|| AppError::ValidationFailed("title é obrigatório".to_string()))?;
    let descricao: Option<String> = p
        .get("description")
        .and_then(Value::as_str)
        .map(|t| t.trim().chars().take(300).collect());
    let linha: Option<Value> = sqlx::query_scalar(
        "UPDATE painel.chat_threads SET title = $2, description = coalesce($3, description), updated_at = now() WHERE id = $1 \
         RETURNING jsonb_build_object('id', id, 'title', title, 'description', description)",
    )
    .bind(id)
    .bind(&titulo)
    .bind(descricao)
    .fetch_optional(&state.pool)
    .await?;
    let v = linha.ok_or_else(|| AppError::NotFound("Conversa não encontrada".to_string()))?;
    gravar_audit_log(
        &state.pool,
        "panel_agent",
        "rename_thread",
        Some(&id.to_string()),
        json!({ "title": titulo }),
    )
    .await
    .ok();
    Ok(Json(v))
}
