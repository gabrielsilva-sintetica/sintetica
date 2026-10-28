//! Google Drive na porta interna (agente v2, T4): `GET drive/list|search|file`, `POST drive/upload-text|mkdir`.
//! Mesma credencial das outras rotas internas (chave interna + `X-Painel-Session`); as escritas aceitam `Idempotency-Key`.
//! Sem trava de pasta raiz: o Drive inteiro da conta é acessível; `GOOGLE_DRIVE_ROOT_FOLDER_ID` é só a pasta padrão onde
//! criar coisas. Sem credencial do Drive no ambiente, as rotas respondem 503 com o envelope do contrato 06.
use axum::{
    body::Bytes,
    extract::{Query, State},
    http::{HeaderMap, StatusCode},
    routing::{get, post},
    Json, Router,
};
use serde::Deserialize;
use serde_json::{json, Value};
use std::collections::HashMap;

use super::interno::{auditar, chave_idempotencia, ler_corpo, resposta_anterior, Sessao};
use crate::{drive, erro::AppError, AppState};

pub fn rotas() -> Router<AppState> {
    Router::new()
        .route("/drive/list", get(listar))
        .route("/drive/search", get(buscar))
        .route("/drive/file", get(arquivo))
        .route("/drive/upload-text", post(enviar_texto))
        .route("/drive/mkdir", post(criar_pasta))
}

type Filtros = Query<HashMap<String, String>>;

fn texto(q: &HashMap<String, String>, chave: &str) -> Option<String> {
    q.get(chave)
        .map(|s| s.trim())
        .filter(|s| !s.is_empty())
        .map(String::from)
}

fn limite(q: &HashMap<String, String>, padrao: u32) -> u32 {
    texto(q, "limit")
        .and_then(|v| v.parse::<u32>().ok())
        .unwrap_or(padrao)
        .clamp(1, 200)
}

async fn listar(
    State(state): State<AppState>,
    _s: Sessao,
    Query(q): Filtros,
) -> Result<Json<Value>, AppError> {
    let pasta = texto(&q, "folder_id");
    if let Some(p) = &pasta {
        drive::validar_id(p)?;
    }
    let v = drive::listar(
        &state,
        pasta.as_deref(),
        limite(&q, 100),
        texto(&q, "page_token").as_deref(),
    )
    .await?;
    Ok(Json(v))
}

async fn buscar(
    State(state): State<AppState>,
    _s: Sessao,
    Query(q): Filtros,
) -> Result<Json<Value>, AppError> {
    let termo = texto(&q, "q").ok_or_else(|| {
        AppError::ValidationFailed("Informe 'q' (parte do nome a procurar)".to_string())
    })?;
    if termo.chars().count() > 200 {
        return Err(AppError::ValidationFailed(
            "'q' deve ter até 200 caracteres".to_string(),
        ));
    }
    let pasta = texto(&q, "folder_id");
    if let Some(p) = &pasta {
        drive::validar_id(p)?;
    }
    Ok(Json(
        drive::buscar(&state, &termo, pasta.as_deref(), limite(&q, 50)).await?,
    ))
}

async fn arquivo(
    State(state): State<AppState>,
    _s: Sessao,
    Query(q): Filtros,
) -> Result<Json<Value>, AppError> {
    let id = texto(&q, "id").ok_or_else(|| {
        AppError::ValidationFailed("Informe 'id' (o ID do arquivo no Drive)".to_string())
    })?;
    drive::validar_id(&id)?;
    Ok(Json(drive::arquivo(&state, &id).await?))
}

#[derive(Debug, Deserialize)]
#[serde(deny_unknown_fields)]
struct EnviarTextoIn {
    name: String,
    folder_id: Option<String>,
    content: String,
    mime: Option<String>,
}

async fn enviar_texto(
    State(state): State<AppState>,
    sessao: Sessao,
    headers: HeaderMap,
    corpo: Bytes,
) -> Result<(StatusCode, Json<Value>), AppError> {
    let p: EnviarTextoIn = ler_corpo(&corpo)?;
    // Falha cedo (antes de abrir transação ou falar com o Google): nome, pasta, tamanho e tipo.
    drive::validar_texto_novo(
        &p.name,
        p.folder_id.as_deref(),
        &p.content,
        p.mime.as_deref(),
    )?;
    drive::cliente(&state)?;

    let chave = chave_idempotencia(&headers);
    let mut tx = state.pool.begin().await?;
    if let Some(k) = &chave {
        if let Some(anterior) = resposta_anterior(&mut tx, "interno.drive.upload-text", k).await? {
            return Ok((StatusCode::OK, Json(anterior)));
        }
    }
    let resposta = drive::salvar_texto(
        &state,
        &p.name,
        p.folder_id.as_deref(),
        &p.content,
        p.mime.as_deref(),
    )
    .await?;
    auditar(
        &mut tx,
        &sessao,
        "interno.drive.upload-text",
        chave.as_deref().or(Some(&p.name)),
        json!({ "drive_id": resposta["id"], "name": p.name, "bytes": p.content.len(), "response": resposta }),
    )
    .await?;
    tx.commit().await?;
    Ok((StatusCode::CREATED, Json(resposta)))
}

#[derive(Debug, Deserialize)]
#[serde(deny_unknown_fields)]
struct CriarPastaIn {
    name: String,
    parent_id: Option<String>,
}

async fn criar_pasta(
    State(state): State<AppState>,
    sessao: Sessao,
    headers: HeaderMap,
    corpo: Bytes,
) -> Result<(StatusCode, Json<Value>), AppError> {
    let p: CriarPastaIn = ler_corpo(&corpo)?;
    drive::validar_nome(&p.name)?;
    if let Some(id) = &p.parent_id {
        drive::validar_id(id)?;
    }
    drive::cliente(&state)?;

    let chave = chave_idempotencia(&headers);
    let mut tx = state.pool.begin().await?;
    if let Some(k) = &chave {
        if let Some(anterior) = resposta_anterior(&mut tx, "interno.drive.mkdir", k).await? {
            return Ok((StatusCode::OK, Json(anterior)));
        }
    }
    let resposta = drive::criar_pasta(&state, &p.name, p.parent_id.as_deref()).await?;
    auditar(
        &mut tx,
        &sessao,
        "interno.drive.mkdir",
        chave.as_deref().or(Some(&p.name)),
        json!({ "drive_id": resposta["id"], "name": p.name, "response": resposta }),
    )
    .await?;
    tx.commit().await?;
    Ok((StatusCode::CREATED, Json(resposta)))
}
