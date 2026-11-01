//! Usuários e auditoria em `/v1/painel/*` (`usuarios.rs` identifica quem chama):
//! - `GET /me`: o usuário da sessão, o papel, o teto e o gasto do Vega (a interface mostra a tela Auditoria só ao admin);
//! - `POST /me/visit {path, tela}`: a tela aberta (usuários ativos e auditoria das telas);
//! - só admin: `GET /admin/users` (usuários, online, sessões, gasto e teto), `PATCH /admin/users/{id}` (teto do Vega)
//!   e `GET /admin/activity?user=&kind=&before=&limit=` (o que cada usuário fez, mais recente primeiro).
use axum::{
    extract::{Path, Query, State},
    http::StatusCode,
    routing::{get, patch, post},
    Extension, Json, Router,
};
use serde::Deserialize;
use serde_json::{json, Value};
use sqlx::Row;
use std::collections::HashMap;
use uuid::Uuid;

use crate::{
    erro::AppError,
    usuarios::{gasto_do_vega, UsuarioDaSessao},
    AppState,
};

pub fn rotas() -> Router<AppState> {
    Router::new()
        .route("/me", get(eu))
        .route("/me/visit", post(visita))
        .route("/admin/users", get(usuarios))
        .route("/admin/users/{id}", patch(ajustar_usuario))
        .route("/admin/activity", get(atividade))
}

fn sessao(u: Option<Extension<UsuarioDaSessao>>) -> Result<UsuarioDaSessao, AppError> {
    u.map(|Extension(u)| u)
        .ok_or_else(|| AppError::Unauthorized("Entre no painel para continuar".into()))
}

fn so_admin(u: Option<Extension<UsuarioDaSessao>>) -> Result<UsuarioDaSessao, AppError> {
    let u = sessao(u)?;
    if !u.admin() {
        return Err(AppError::Forbidden("A auditoria é só do Gabriel".into()));
    }
    Ok(u)
}

async fn eu(State(state): State<AppState>, u: Option<Extension<UsuarioDaSessao>>) -> Result<Json<Value>, AppError> {
    let u = sessao(u)?;
    let r = sqlx::query("SELECT focus, avatar, titulo, acesso_creditos, vega_limit_day_usd::float8 AS dia, vega_limit_month_usd::float8 AS mes FROM painel.panel_users WHERE id = $1")
        .bind(u.id)
        .fetch_one(&state.pool)
        .await?;
    let (dia, mes) = gasto_do_vega(&state.pool, u.id).await?;
    Ok(Json(json!({
        "id": u.id, "username": u.username, "role": u.role, "focus": r.get::<Option<String>, _>("focus"),
        "avatar": r.get::<Option<String>, _>("avatar"), "titulo": r.get::<Option<String>, _>("titulo"),
        "creditos": u.admin() || r.get::<bool, _>("acesso_creditos"),
        "vega": { "limit_day_usd": r.get::<Option<f64>, _>("dia"), "limit_month_usd": r.get::<Option<f64>, _>("mes"),
                  "spent_day_usd": dia, "spent_month_usd": mes },
    })))
}

#[derive(Deserialize)]
struct Visita {
    path: Option<String>,
    tela: Option<String>,
}

async fn visita(
    State(state): State<AppState>,
    headers: axum::http::HeaderMap,
    u: Option<Extension<UsuarioDaSessao>>,
    Json(v): Json<Visita>,
) -> Result<StatusCode, AppError> {
    sessao(u)?;
    let onde: String = v
        .tela
        .or(v.path)
        .unwrap_or_default()
        .chars()
        .take(120)
        .collect();
    if let Some(t) = crate::usuarios::token_do_cookie(&headers) {
        sqlx::query("UPDATE painel.panel_sessions SET last_path = $2, last_seen_at = now() WHERE id = $1")
            .bind(crate::auth::hash_token_sha256(&t))
            .bind(onde)
            .execute(&state.pool)
            .await?;
    }
    Ok(StatusCode::NO_CONTENT)
}

async fn usuarios(State(state): State<AppState>, u: Option<Extension<UsuarioDaSessao>>) -> Result<Json<Value>, AppError> {
    so_admin(u)?;
    let linhas = sqlx::query(
        r#"
        SELECT u.id, u.username, u.role, u.focus, u.created_at, u.last_login_at,
               u.vega_limit_day_usd::float8 AS limite_dia, u.vega_limit_month_usd::float8 AS limite_mes,
               s.last_seen_at, s.last_path, s.user_agent, host(s.ip) AS ip,
               (SELECT count(*) FROM painel.panel_sessions x WHERE x.user_id = u.id AND x.expires_at > now()
                  AND x.last_seen_at > now() - interval '7 days') AS sessoes,
               (SELECT count(*) FROM painel.user_activity a WHERE a.user_id = u.id
                  AND a.ts >= date_trunc('day', now() AT TIME ZONE 'America/Sao_Paulo') AT TIME ZONE 'America/Sao_Paulo') AS acoes_hoje
          FROM painel.panel_users u
          LEFT JOIN LATERAL (
            SELECT last_seen_at, last_path, user_agent, ip FROM painel.panel_sessions
             WHERE user_id = u.id AND expires_at > now()
             ORDER BY last_seen_at DESC NULLS LAST, created_at DESC LIMIT 1
          ) s ON true
         ORDER BY s.last_seen_at DESC NULLS LAST, u.username
        "#,
    )
    .fetch_all(&state.pool)
    .await?;
    let mut lista = Vec::with_capacity(linhas.len());
    for r in linhas {
        let id: Uuid = r.get("id");
        let (dia, mes) = gasto_do_vega(&state.pool, id).await?;
        let visto: Option<chrono::DateTime<chrono::Utc>> = r.get("last_seen_at");
        lista.push(json!({
            "id": id, "username": r.get::<String, _>("username"), "role": r.get::<String, _>("role"),
            "focus": r.get::<Option<String>, _>("focus"),
            "created_at": r.get::<chrono::DateTime<chrono::Utc>, _>("created_at"),
            "last_login_at": r.get::<Option<chrono::DateTime<chrono::Utc>>, _>("last_login_at"),
            "last_seen_at": visto,
            "online": visto.is_some_and(|v| chrono::Utc::now() - v < chrono::Duration::minutes(5)),
            "last_path": r.get::<Option<String>, _>("last_path"),
            "user_agent": r.get::<Option<String>, _>("user_agent"),
            "ip": r.get::<Option<String>, _>("ip"),
            "sessions": r.get::<i64, _>("sessoes"),
            "actions_today": r.get::<i64, _>("acoes_hoje"),
            "vega": { "limit_day_usd": r.get::<Option<f64>, _>("limite_dia"), "limit_month_usd": r.get::<Option<f64>, _>("limite_mes"),
                      "spent_day_usd": dia, "spent_month_usd": mes },
        }));
    }
    Ok(Json(json!({ "items": lista })))
}

/// Campo do PATCH: ausente = não muda; `null` = tira o teto; número = novo teto.
fn campo_do_ajuste(corpo: &Value, nome: &str) -> Result<Option<Option<f64>>, AppError> {
    match corpo.get(nome) {
        None => Ok(None),
        Some(Value::Null) => Ok(Some(None)),
        Some(v) => v
            .as_f64()
            .filter(|x| (0.0..=10_000.0).contains(x))
            .map(|x| Some(Some(x)))
            .ok_or_else(|| AppError::ValidationFailed(format!("'{nome}' vai de US$ 0 a US$ 10.000 (ou null para sem limite)"))),
    }
}

async fn ajustar_usuario(
    State(state): State<AppState>,
    u: Option<Extension<UsuarioDaSessao>>,
    Path(id): Path<String>,
    Json(corpo): Json<Value>,
) -> Result<Json<Value>, AppError> {
    so_admin(u)?;
    let id = Uuid::parse_str(&id).map_err(|_| AppError::NotFound(format!("Usuário '{id}' não encontrado")))?;
    let dia = campo_do_ajuste(&corpo, "vega_limit_day_usd")?;
    let mes = campo_do_ajuste(&corpo, "vega_limit_month_usd")?;
    let r = sqlx::query(
        r#"
        UPDATE painel.panel_users SET
          vega_limit_day_usd = CASE WHEN $2 THEN $3::numeric ELSE vega_limit_day_usd END,
          vega_limit_month_usd = CASE WHEN $4 THEN $5::numeric ELSE vega_limit_month_usd END
         WHERE id = $1
        RETURNING username, vega_limit_day_usd::float8 AS dia, vega_limit_month_usd::float8 AS mes
        "#,
    )
    .bind(id)
    .bind(dia.is_some())
    .bind(dia.flatten())
    .bind(mes.is_some())
    .bind(mes.flatten())
    .fetch_optional(&state.pool)
    .await?
    .ok_or_else(|| AppError::NotFound("Usuário não encontrado".into()))?;
    Ok(Json(json!({
        "id": id, "username": r.get::<String, _>("username"),
        "vega": { "limit_day_usd": r.get::<Option<f64>, _>("dia"), "limit_month_usd": r.get::<Option<f64>, _>("mes") },
    })))
}

async fn atividade(
    State(state): State<AppState>,
    u: Option<Extension<UsuarioDaSessao>>,
    Query(q): Query<HashMap<String, String>>,
) -> Result<Json<Value>, AppError> {
    so_admin(u)?;
    let usuario = q.get("user").and_then(|v| Uuid::parse_str(v).ok());
    let tipo = q.get("kind").filter(|k| !k.is_empty() && k.as_str() != "all").cloned();
    let antes = q.get("before").and_then(|v| v.parse::<i64>().ok());
    let limite = q.get("limit").and_then(|v| v.parse::<i64>().ok()).unwrap_or(80).clamp(1, 300);
    let v: Value = sqlx::query_scalar(
        r#"
        SELECT coalesce(jsonb_agg(to_jsonb(a) ORDER BY a.id DESC), '[]'::jsonb) FROM (
          SELECT id, ts, user_id, username, kind, summary, method, path, status, duration_ms, data
            FROM painel.user_activity
           WHERE ($1::uuid IS NULL OR user_id = $1) AND ($2::text IS NULL OR kind = $2) AND ($3::bigint IS NULL OR id < $3)
           ORDER BY id DESC LIMIT $4
        ) a
        "#,
    )
    .bind(usuario)
    .bind(tipo)
    .bind(antes)
    .bind(limite)
    .fetch_one(&state.pool)
    .await?;
    Ok(Json(json!({ "items": v })))
}
