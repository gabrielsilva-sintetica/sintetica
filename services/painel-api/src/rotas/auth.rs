use axum::{
    extract::{ConnectInfo, State},
    response::IntoResponse,
    routing::{get, post},
    Json, Router,
};
use axum_extra::extract::CookieJar;
use chrono::{Duration, Utc};
use serde::{Deserialize, Serialize};
use serde_json::json;
use sqlx::Row;
use std::net::SocketAddr;
use uuid::Uuid;

use crate::{
    audit::gravar_audit_log,
    auth::{
        criar_cookie_remocao, criar_cookie_sessao, gerar_token_aleatorio, hash_token_sha256,
        verificar_senha, COOKIE_SESSION_NAME, SESSION_DURATION_HOURS,
    },
    erro::AppError,
    AppState,
};

pub fn rotas() -> Router<AppState> {
    Router::new()
        .route("/login", post(login))
        .route("/logout", post(logout))
        .route("/me", get(me))
}

#[derive(Debug, Serialize, Deserialize)]
pub struct LoginPayload {
    pub username: String,
    pub password: Option<String>,
    pub senha: Option<String>,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct LoginResponse {
    pub user_id: Uuid,
    pub username: String,
    pub message: String,
}

async fn login(
    State(state): State<AppState>,
    headers: axum::http::HeaderMap,
    jar: CookieJar,
    ConnectInfo(addr): ConnectInfo<SocketAddr>,
    Json(payload): Json<LoginPayload>,
) -> Result<(CookieJar, impl IntoResponse), AppError> {
    let username = payload.username.trim();
    let senha = payload
        .password
        .as_deref()
        .or(payload.senha.as_deref())
        .ok_or_else(|| AppError::ValidationFailed("Senha é obrigatória".to_string()))?;

    // Rate limiting por IP e por usuário
    let ip_str = addr.ip().to_string();
    let chave_rate = format!("{}:{}", ip_str, username);
    state.rate_limiter.verificar_e_registrar(&chave_rate)?;

    let row = sqlx::query(
        r#"
        SELECT id, username, password_hash
        FROM painel.panel_users
        WHERE username = $1
        "#,
    )
    .bind(username)
    .fetch_optional(&state.pool)
    .await
    .map_err(AppError::Database)?;

    let row = match row {
        Some(r) => r,
        None => {
            return Err(AppError::Unauthorized(
                "Usuário ou senha incorretos".to_string(),
            ));
        }
    };

    let user_id: Uuid = row.get("id");
    let db_username: String = row.get("username");
    let password_hash: String = row.get("password_hash");

    if !verificar_senha(senha, &password_hash) {
        return Err(AppError::Unauthorized(
            "Usuário ou senha incorretos".to_string(),
        ));
    }

    // Sucesso: limpa contador de rate limiting
    state.rate_limiter.limpar(&chave_rate);

    // Cria token e sessão de 12h
    let token = gerar_token_aleatorio();
    let token_hash = hash_token_sha256(&token);
    let expires_at = Utc::now() + Duration::hours(SESSION_DURATION_HOURS);

    sqlx::query(
        r#"
        INSERT INTO painel.panel_sessions (id, user_id, expires_at, ip, user_agent, last_seen_at)
        VALUES ($1, $2, $3, $4::inet, $5, now())
        "#,
    )
    .bind(&token_hash)
    .bind(user_id)
    .bind(expires_at)
    .bind(ip_do_navegador(&headers).unwrap_or_else(|| addr.ip().to_string()))
    .bind(
        headers
            .get(axum::http::header::USER_AGENT)
            .and_then(|v| v.to_str().ok())
            .map(|v| v.chars().take(300).collect::<String>()),
    )
    .execute(&state.pool)
    .await
    .map_err(AppError::Database)?;

    sqlx::query(
        r#"
        UPDATE painel.panel_users
        SET last_login_at = now()
        WHERE id = $1
        "#,
    )
    .bind(user_id)
    .execute(&state.pool)
    .await
    .ok();

    gravar_audit_log(
        &state.pool,
        "human",
        "login",
        Some(&db_username),
        json!({ "user_id": user_id, "ip": ip_str }),
    )
    .await
    .ok();

    let cookie = criar_cookie_sessao(&token);
    let jar = jar.add(cookie);

    Ok((
        jar,
        Json(LoginResponse {
            user_id,
            username: db_username,
            message: "Login realizado com sucesso".to_string(),
        }),
    ))
}

/// IP do navegador: o BFF repassa `x-forwarded-for` (o primeiro da lista); só vale se for um IP de verdade.
fn ip_do_navegador(h: &axum::http::HeaderMap) -> Option<String> {
    h.get("x-forwarded-for")
        .and_then(|v| v.to_str().ok())
        .and_then(|v| v.split(',').next())
        .map(str::trim)
        .filter(|v| v.parse::<std::net::IpAddr>().is_ok())
        .map(String::from)
}

async fn logout(
    State(state): State<AppState>,
    jar: CookieJar,
) -> Result<(CookieJar, impl IntoResponse), AppError> {
    if let Some(cookie) = jar.get(COOKIE_SESSION_NAME) {
        let token = cookie.value();
        let token_hash = hash_token_sha256(token);

        sqlx::query(
            r#"
            DELETE FROM painel.panel_sessions
            WHERE id = $1
            "#,
        )
        .bind(token_hash)
        .execute(&state.pool)
        .await
        .ok();
    }

    let jar = jar.add(criar_cookie_remocao());
    Ok((jar, Json(json!({ "status": "logged_out" }))))
}

async fn me(State(state): State<AppState>, jar: CookieJar) -> Result<impl IntoResponse, AppError> {
    let cookie = jar
        .get(COOKIE_SESSION_NAME)
        .ok_or_else(|| AppError::Unauthorized("Sessão não encontrada".to_string()))?;

    let token = cookie.value();
    let token_hash = hash_token_sha256(token);

    let row = sqlx::query(
        r#"
        SELECT s.id, s.user_id, s.expires_at, u.username
        FROM painel.panel_sessions s
        JOIN painel.panel_users u ON u.id = s.user_id
        WHERE s.id = $1 AND s.expires_at > now()
        "#,
    )
    .bind(token_hash)
    .fetch_optional(&state.pool)
    .await
    .map_err(AppError::Database)?;

    match row {
        Some(r) => {
            let user_id: Uuid = r.get("user_id");
            let username: String = r.get("username");
            let expires_at: chrono::DateTime<Utc> = r.get("expires_at");
            Ok(Json(json!({
                "user_id": user_id,
                "username": username,
                "expires_at": expires_at
            })))
        }
        None => Err(AppError::Unauthorized(
            "Sessão inválida ou expirada".to_string(),
        )),
    }
}
