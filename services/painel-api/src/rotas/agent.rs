use axum::{
    extract::{Path, Query, State},
    http::{HeaderMap, StatusCode},
    response::IntoResponse,
    routing::{get, post, put},
    Json, Router,
};
use serde::{Deserialize, Serialize};
use serde_json::Value;
use sqlx::{PgPool, Row};
use std::time::{Duration, Instant};
use uuid::Uuid;

use crate::{
    auth::{hash_token_sha256, AgenteAutenticado},
    erro::AppError,
    AppState,
};

pub fn rotas() -> Router<AppState> {
    Router::new()
        // Agent routes
        .route("/agent/register", post(register))
        .route("/agent/commands", get(commands))
        .route("/agent/commands/{id}/ack", post(ack_command))
        .route("/agent/packets/{code}", get(get_packet))
        .route("/agent/packets/{code}/claim", post(claim_packet))
        .route("/agent/packets/{code}/complete", post(complete_packet))
        .route("/agent/packets/{code}/fail", post(fail_packet))
        .route("/agent/accounts", get(list_accounts))
        .route("/agent/accounts/{label}/state", put(set_account_state))
        // Ingest routes
        .route("/ingest/events", post(ingest_events))
        .route("/ingest/continuity", post(ingest_continuity))
}

pub async fn autenticar_agente(
    headers: &HeaderMap,
    pool: &PgPool,
    escopo_exigido: &str,
) -> Result<AgenteAutenticado, AppError> {
    let auth_header = headers
        .get("Authorization")
        .and_then(|h| h.to_str().ok())
        .ok_or_else(|| AppError::Unauthorized("Cabeçalho Authorization ausente".to_string()))?;

    let token = auth_header
        .strip_prefix("Bearer ")
        .map(|s| s.trim())
        .ok_or_else(|| {
            AppError::Unauthorized("Formato inválido. Esperado Bearer <token>".to_string())
        })?;

    let token_hash = hash_token_sha256(token);

    let row = sqlx::query(
        r#"
        SELECT t.agent_id, a.slug as agent_slug, t.scopes
        FROM painel.agent_tokens t
        JOIN painel.agents a ON a.id = t.agent_id
        WHERE t.token_hash = $1
          AND t.revoked_at IS NULL
          AND (t.expires_at IS NULL OR t.expires_at > now())
        "#,
    )
    .bind(&token_hash)
    .fetch_optional(pool)
    .await
    .map_err(AppError::Database)?;

    let row = row.ok_or_else(|| {
        AppError::Unauthorized("Token de agente inválido, revogado ou expirado".to_string())
    })?;

    let agent_id: Uuid = row.get("agent_id");
    let agent_slug: String = row.get("agent_slug");
    let scopes: Vec<String> = row.get("scopes");

    let agente = AgenteAutenticado {
        agent_id,
        agent_slug,
        scopes,
    };

    if !agente.tem_escopo(escopo_exigido) {
        return Err(AppError::Forbidden(format!(
            "Token não possui o escopo necessário '{}'",
            escopo_exigido
        )));
    }

    sqlx::query(
        r#"
        UPDATE painel.agent_tokens
        SET last_used_at = now()
        WHERE token_hash = $1
        "#,
    )
    .bind(&token_hash)
    .execute(pool)
    .await
    .ok();

    Ok(agente)
}

// ---------------------------------------------------------------- Register
async fn register(
    State(state): State<AppState>,
    headers: HeaderMap,
    Json(payload): Json<Value>,
) -> Result<impl IntoResponse, AppError> {
    let _agente = autenticar_agente(&headers, &state.pool, "agent:register").await?;

    let row = sqlx::query("SELECT painel.register_agent($1::jsonb) as res")
        .bind(payload)
        .fetch_one(&state.pool)
        .await
        .map_err(AppError::Database)?;

    let res: Option<Value> = row.get("res");
    Ok(Json(res.unwrap_or_default()))
}

// ---------------------------------------------------------------- Ingest Events
async fn ingest_events(
    State(state): State<AppState>,
    headers: HeaderMap,
    Json(payload): Json<Value>,
) -> Result<(StatusCode, impl IntoResponse), AppError> {
    let _agente = autenticar_agente(&headers, &state.pool, "ingest:events").await?;

    let array_val = match payload {
        Value::Array(arr) => Value::Array(arr),
        Value::Object(mut map) => {
            if let Some(events) = map.remove("events") {
                events
            } else {
                return Err(AppError::ValidationFailed(
                    "Esperado array de eventos ou objeto com chave 'events'".to_string(),
                ));
            }
        }
        _ => {
            return Err(AppError::ValidationFailed(
                "Esperado array de eventos".to_string(),
            ));
        }
    };

    let row = sqlx::query("SELECT painel.ingest_events($1::jsonb) as res")
        .bind(array_val)
        .fetch_one(&state.pool)
        .await
        .map_err(AppError::Database)?;

    let res: Option<Value> = row.get("res");
    Ok((StatusCode::ACCEPTED, Json(res.unwrap_or_default())))
}

// ---------------------------------------------------------------- Ingest Continuity
async fn ingest_continuity(
    State(state): State<AppState>,
    headers: HeaderMap,
    Json(payload): Json<Value>,
) -> Result<impl IntoResponse, AppError> {
    let _agente = autenticar_agente(&headers, &state.pool, "ingest:continuity").await?;

    let row = sqlx::query("SELECT painel.ingest_continuity($1::jsonb) as res")
        .bind(payload)
        .fetch_one(&state.pool)
        .await
        .map_err(AppError::Database)?;

    let res: Option<Value> = row.get("res");
    Ok(Json(res.unwrap_or_default()))
}

// ---------------------------------------------------------------- Pull Commands (Long Polling)
#[derive(Debug, Serialize, Deserialize)]
pub struct CommandsQuery {
    pub after_seq: Option<i64>,
    pub wait: Option<u64>,
    pub limit: Option<i32>,
}

async fn commands(
    State(state): State<AppState>,
    headers: HeaderMap,
    Query(query): Query<CommandsQuery>,
) -> Result<impl IntoResponse, AppError> {
    let agente = autenticar_agente(&headers, &state.pool, "commands:read").await?;
    let after_seq = query.after_seq.unwrap_or(0);
    let wait_secs = query.wait.unwrap_or(0).min(30);
    let limit = query.limit.unwrap_or(20);

    let start = Instant::now();
    loop {
        let row = sqlx::query("SELECT painel.pull_commands($1, $2, $3) as res")
            .bind(&agente.agent_slug)
            .bind(after_seq)
            .bind(limit)
            .fetch_one(&state.pool)
            .await
            .map_err(AppError::Database)?;

        let val: Option<Value> = row.get("res");
        let val = val.unwrap_or_default();
        if let Some(arr) = val.as_array() {
            if !arr.is_empty()
                || wait_secs == 0
                || start.elapsed() >= Duration::from_secs(wait_secs)
            {
                return Ok(Json(val));
            }
        } else {
            return Ok(Json(val));
        }

        tokio::time::sleep(Duration::from_millis(500)).await;
    }
}

// ---------------------------------------------------------------- Ack Command
#[derive(Debug, Serialize, Deserialize)]
pub struct AckPayload {
    pub status: String,
    pub result: Option<Value>,
    pub error: Option<String>,
}

async fn ack_command(
    State(state): State<AppState>,
    headers: HeaderMap,
    Path(id): Path<Uuid>,
    Json(payload): Json<AckPayload>,
) -> Result<impl IntoResponse, AppError> {
    let _agente = autenticar_agente(&headers, &state.pool, "commands:read").await?;

    let row = sqlx::query("SELECT painel.ack_command($1, $2, $3, $4) as res")
        .bind(id)
        .bind(&payload.status)
        .bind(payload.result)
        .bind(payload.error)
        .fetch_one(&state.pool)
        .await
        .map_err(AppError::Database)?;

    let res: Option<Value> = row.get("res");
    Ok(Json(res.unwrap_or_default()))
}

// ---------------------------------------------------------------- Packets
async fn get_packet(
    State(state): State<AppState>,
    headers: HeaderMap,
    Path(code): Path<String>,
) -> Result<impl IntoResponse, AppError> {
    let _agente = autenticar_agente(&headers, &state.pool, "packets:claim").await?;

    let row = sqlx::query("SELECT painel.get_packet($1) as res")
        .bind(&code)
        .fetch_one(&state.pool)
        .await
        .map_err(|e| {
            let s = e.to_string();
            if s.contains("P0002") || s.contains("packet_nao_encontrado") {
                AppError::NotFound(format!("Packet '{}' não encontrado", code))
            } else {
                AppError::Database(e)
            }
        })?;

    let res: Option<Value> = row.get("res");
    Ok(Json(res.unwrap_or_default()))
}

async fn claim_packet(
    State(state): State<AppState>,
    headers: HeaderMap,
    Path(code): Path<String>,
) -> Result<impl IntoResponse, AppError> {
    let agente = autenticar_agente(&headers, &state.pool, "packets:claim").await?;

    let row = sqlx::query("SELECT painel.claim_packet($1, $2) as res")
        .bind(&code)
        .bind(&agente.agent_slug)
        .fetch_one(&state.pool)
        .await
        .map_err(|e| {
            let s = e.to_string();
            if s.contains("P0001") || s.contains("packet_indisponivel") {
                AppError::Conflict(
                    "Packet indisponível ou já reivindicado por outro agente".to_string(),
                )
            } else {
                AppError::Database(e)
            }
        })?;

    let res: Option<Value> = row.get("res");
    Ok(Json(res.unwrap_or_default()))
}

#[derive(Debug, Serialize, Deserialize)]
pub struct EvidencePayload {
    /// Opcional (sem regra de aceite): sem evidência o banco grava `{}`; qualquer forma vale.
    #[serde(default)]
    pub evidence: Value,
}

async fn complete_packet(
    State(state): State<AppState>,
    headers: HeaderMap,
    Path(code): Path<String>,
    Json(payload): Json<EvidencePayload>,
) -> Result<impl IntoResponse, AppError> {
    let agente = autenticar_agente(&headers, &state.pool, "packets:claim").await?;

    let row = sqlx::query("SELECT painel.complete_packet($1, $2, $3) as res")
        .bind(&code)
        .bind(&agente.agent_slug)
        .bind(if payload.evidence.is_null() {
            serde_json::json!({})
        } else {
            payload.evidence
        })
        .fetch_one(&state.pool)
        .await
        .map_err(AppError::Database)?;

    let res: Option<Value> = row.get("res");
    Ok(Json(res.unwrap_or_default()))
}

async fn fail_packet(
    State(state): State<AppState>,
    headers: HeaderMap,
    Path(code): Path<String>,
    Json(payload): Json<EvidencePayload>,
) -> Result<impl IntoResponse, AppError> {
    let agente = autenticar_agente(&headers, &state.pool, "packets:claim").await?;

    let row = sqlx::query("SELECT painel.fail_packet($1, $2, $3) as res")
        .bind(&code)
        .bind(&agente.agent_slug)
        .bind(if payload.evidence.is_null() {
            serde_json::json!({})
        } else {
            payload.evidence
        })
        .fetch_one(&state.pool)
        .await
        .map_err(AppError::Database)?;

    let res: Option<Value> = row.get("res");
    Ok(Json(res.unwrap_or_default()))
}

// ---------------------------------------------------------------- Accounts
async fn list_accounts(
    State(state): State<AppState>,
    headers: HeaderMap,
) -> Result<impl IntoResponse, AppError> {
    let _agente = autenticar_agente(&headers, &state.pool, "accounts:read").await?;

    let row = sqlx::query("SELECT painel.list_accounts() as res")
        .fetch_one(&state.pool)
        .await
        .map_err(AppError::Database)?;

    let res: Option<Value> = row.get("res");
    Ok(Json(res.unwrap_or_default()))
}

#[derive(Debug, Serialize, Deserialize)]
pub struct AccountStatePayload {
    pub state: String,
    pub limit_resets_at: Option<chrono::DateTime<chrono::Utc>>,
}

async fn set_account_state(
    State(state): State<AppState>,
    headers: HeaderMap,
    Path(label): Path<String>,
    Json(payload): Json<AccountStatePayload>,
) -> Result<impl IntoResponse, AppError> {
    let _agente = autenticar_agente(&headers, &state.pool, "accounts:write").await?;

    let row = sqlx::query("SELECT painel.set_account_state($1, $2, $3) as res")
        .bind(&label)
        .bind(&payload.state)
        .bind(payload.limit_resets_at)
        .fetch_one(&state.pool)
        .await
        .map_err(AppError::Database)?;

    let res: Option<Value> = row.get("res");
    Ok(Json(res.unwrap_or_default()))
}
