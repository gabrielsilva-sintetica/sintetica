//! Créditos da API do Claude em `/v1/painel/creditos*` (só admin ou quem tem `panel_users.acesso_creditos`: Gabriel e
//! Fernando; os outros recebem 403). A Anthropic não tem API de saldo nem de compra: o painel guarda as recargas que a
//! pessoa registra e estima o saldo (`painel.creditos_resumo`). Nenhuma rota aqui paga ou compra nada.
//! - `GET /creditos`: resumo (saldo estimado, gasto, média, dias restantes, 30 dias, por finalidade e modelo, recargas);
//! - `POST /creditos/recargas {valor_usd, carregado_em?, nota?}`: registra uma recarga que a pessoa fez no Console;
//! - `DELETE /creditos/recargas/{id}`: apaga um registro errado;
//! - `PATCH /creditos/config {alerta_saldo_usd?, alerta_dias?}`: quando a tela avisa que o crédito está acabando.
use axum::{
    extract::{Path, State},
    http::StatusCode,
    routing::{delete, get, patch, post},
    Extension, Json, Router,
};
use serde::Deserialize;
use serde_json::Value;
use sqlx::Row;
use uuid::Uuid;

use crate::{erro::AppError, usuarios::UsuarioDaSessao, AppState};

pub fn rotas() -> Router<AppState> {
    Router::new()
        .route("/creditos", get(resumo))
        .route("/creditos/recargas", post(registrar))
        .route("/creditos/recargas/{id}", delete(apagar))
        .route("/creditos/config", patch(ajustar))
}

/// Admin sempre; os outros só com `acesso_creditos`.
pub(crate) async fn autorizar(
    state: &AppState,
    u: Option<Extension<UsuarioDaSessao>>,
) -> Result<UsuarioDaSessao, AppError> {
    let u = u
        .map(|Extension(u)| u)
        .ok_or_else(|| AppError::Unauthorized("Entre no painel para continuar".into()))?;
    if u.admin() {
        return Ok(u);
    }
    let pode: bool = sqlx::query("SELECT acesso_creditos FROM painel.panel_users WHERE id = $1")
        .bind(u.id)
        .fetch_optional(&state.pool)
        .await?
        .map(|r| r.get("acesso_creditos"))
        .unwrap_or(false);
    if !pode {
        return Err(AppError::Forbidden("Os créditos da API são só dos sócios com acesso".into()));
    }
    Ok(u)
}

async fn montar(state: &AppState) -> Result<Json<Value>, AppError> {
    let v: Value = sqlx::query_scalar("SELECT painel.creditos_resumo()").fetch_one(&state.pool).await?;
    Ok(Json(v))
}

async fn resumo(State(state): State<AppState>, u: Option<Extension<UsuarioDaSessao>>) -> Result<Json<Value>, AppError> {
    autorizar(&state, u).await?;
    montar(&state).await
}

#[derive(Deserialize)]
struct Recarga {
    valor_usd: f64,
    carregado_em: Option<String>,
    nota: Option<String>,
}

async fn registrar(
    State(state): State<AppState>,
    u: Option<Extension<UsuarioDaSessao>>,
    Json(r): Json<Recarga>,
) -> Result<(StatusCode, Json<Value>), AppError> {
    let u = autorizar(&state, u).await?;
    if !r.valor_usd.is_finite() || r.valor_usd <= 0.0 || r.valor_usd > 100_000.0 {
        return Err(AppError::ValidationFailed("\"valor_usd\" tem de ser maior que 0 e até 100000".into()));
    }
    let nota = r.nota.as_deref().map(str::trim).filter(|n| !n.is_empty());
    if nota.is_some_and(|n| n.chars().count() > 300) {
        return Err(AppError::ValidationFailed("\"nota\" tem no máximo 300 caracteres".into()));
    }
    let data = match r.carregado_em.as_deref().map(str::trim).filter(|d| !d.is_empty()) {
        Some(d) => Some(
            chrono::NaiveDate::parse_from_str(d, "%Y-%m-%d")
                .map_err(|_| AppError::ValidationFailed("\"carregado_em\" é uma data AAAA-MM-DD".into()))?,
        ),
        None => None,
    };
    sqlx::query(
        "INSERT INTO painel.api_creditos (valor_usd, carregado_em, nota, por)
         VALUES (round($1::numeric, 2), COALESCE($2, (now() AT TIME ZONE 'America/Sao_Paulo')::date), $3, $4)",
    )
    .bind(r.valor_usd)
    .bind(data)
    .bind(nota)
    .bind(u.id)
    .execute(&state.pool)
    .await?;
    Ok((StatusCode::CREATED, montar(&state).await?))
}

async fn apagar(
    State(state): State<AppState>,
    u: Option<Extension<UsuarioDaSessao>>,
    Path(id): Path<Uuid>,
) -> Result<Json<Value>, AppError> {
    autorizar(&state, u).await?;
    let n = sqlx::query("DELETE FROM painel.api_creditos WHERE id = $1").bind(id).execute(&state.pool).await?.rows_affected();
    if n == 0 {
        return Err(AppError::NotFound("Recarga não encontrada".into()));
    }
    montar(&state).await
}

#[derive(Deserialize)]
struct Config {
    alerta_saldo_usd: Option<f64>,
    alerta_dias: Option<f64>,
}

async fn ajustar(
    State(state): State<AppState>,
    u: Option<Extension<UsuarioDaSessao>>,
    Json(c): Json<Config>,
) -> Result<Json<Value>, AppError> {
    autorizar(&state, u).await?;
    let ok = |v: Option<f64>, max: f64| v.is_none_or(|x| x.is_finite() && (0.0..=max).contains(&x));
    if !ok(c.alerta_saldo_usd, 100_000.0) || !ok(c.alerta_dias, 365.0) {
        return Err(AppError::ValidationFailed("Os avisos aceitam valores de 0 em diante (saldo até 100000, dias até 365)".into()));
    }
    sqlx::query(
        "UPDATE painel.api_creditos_config
            SET alerta_saldo_usd = COALESCE(round($1::numeric, 2), alerta_saldo_usd),
                alerta_dias = COALESCE(round($2::numeric, 1), alerta_dias)
          WHERE id",
    )
    .bind(c.alerta_saldo_usd)
    .bind(c.alerta_dias)
    .execute(&state.pool)
    .await?;
    montar(&state).await
}
