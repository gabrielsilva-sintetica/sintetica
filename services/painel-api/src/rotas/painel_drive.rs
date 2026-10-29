//! Google Drive na porta do painel (`/v1/painel/drive/*`, contrato 06): `GET drive/files` (lista uma pasta) e
//! `POST drive/upload-url` (abre a sessão de upload retomável no Google e devolve a URL para o navegador enviar direto).
//! A mídia nunca passa pela API. Autenticação pelo cookie de sessão (camada `usuarios::registrar`); sem credencial do
//! Drive no ambiente, as duas rotas respondem 503 com os nomes que faltam. A escrita grava em `audit_log`.
use axum::{
    body::Bytes,
    extract::{Query, State},
    http::{header, HeaderMap, StatusCode},
    routing::{get, post},
    Extension, Json, Router,
};
use conector_drive::operations::DEFAULT_FIELDS;
use serde::Deserialize;
use serde_json::{json, Value};
use std::collections::HashMap;

use crate::{
    audit::gravar_audit_log, drive, erro::AppError, usuarios::UsuarioDaSessao, AppState,
};

pub fn rotas() -> Router<AppState> {
    Router::new()
        .route("/drive/files", get(listar))
        .route("/drive/upload-url", post(url_de_envio))
}

/// A sessão de upload do Google vale por 1 semana (documentação do Drive).
const VALIDADE: &str = "7 dias";

fn sessao(u: Option<Extension<UsuarioDaSessao>>) -> Result<UsuarioDaSessao, AppError> {
    u.map(|Extension(u)| u)
        .ok_or_else(|| AppError::Unauthorized("Entre no painel para continuar".into()))
}

fn texto(q: &HashMap<String, String>, chave: &str) -> Option<String> {
    q.get(chave)
        .map(|s| s.trim())
        .filter(|s| !s.is_empty())
        .map(String::from)
}

async fn listar(
    State(state): State<AppState>,
    u: Option<Extension<UsuarioDaSessao>>,
    Query(q): Query<HashMap<String, String>>,
) -> Result<Json<Value>, AppError> {
    sessao(u)?;
    // `folder` é o nome do contrato 06; `folder_id` é aceito por ser o da porta interna.
    let pasta = texto(&q, "folder").or_else(|| texto(&q, "folder_id"));
    if let Some(p) = &pasta {
        drive::validar_id(p)?;
    }
    let limite = texto(&q, "limit")
        .and_then(|v| v.parse::<u32>().ok())
        .unwrap_or(100)
        .clamp(1, 200);
    let v = drive::listar(
        &state,
        pasta.as_deref(),
        limite,
        texto(&q, "page_token").as_deref(),
    )
    .await?;
    Ok(Json(v))
}

#[derive(Debug, Deserialize)]
#[serde(deny_unknown_fields)]
struct UploadUrlIn {
    name: String,
    folder_id: Option<String>,
    mime: Option<String>,
    size: Option<u64>,
}

/// Tipo (MIME) no formato `tipo/subtipo`, como o do envio de texto.
fn validar_mime(m: &str) -> Result<(), AppError> {
    let ok = !m.is_empty()
        && m.len() <= 100
        && m.split_once('/')
            .is_some_and(|(a, b)| !a.is_empty() && !b.is_empty())
        && m.chars().all(|c| {
            c.is_ascii_alphanumeric() || matches!(c, '/' | '.' | '+' | '-' | ';' | '=' | ' ')
        });
    if ok {
        Ok(())
    } else {
        Err(AppError::ValidationFailed(
            "'mime' deve ser um tipo como video/mp4".to_string(),
        ))
    }
}

async fn url_de_envio(
    State(state): State<AppState>,
    u: Option<Extension<UsuarioDaSessao>>,
    headers: HeaderMap,
    corpo: Bytes,
) -> Result<(StatusCode, Json<Value>), AppError> {
    let usuario = sessao(u)?;
    let p: UploadUrlIn = serde_json::from_slice(&corpo)
        .map_err(|e| AppError::ValidationFailed(format!("Corpo JSON inválido: {e}")))?;
    drive::validar_nome(&p.name)?;
    if let Some(f) = &p.folder_id {
        drive::validar_id(f)?;
    }
    if let Some(m) = &p.mime {
        validar_mime(m)?;
    }
    let cliente = drive::cliente(&state)?;
    let pasta = p
        .folder_id
        .as_deref()
        .unwrap_or_else(|| cliente.default_folder())
        .to_string();
    let mime = p
        .mime
        .clone()
        .unwrap_or_else(|| "application/octet-stream".to_string());
    // Com `Origin`, o Google libera o CORS da URL da sessão para o navegador de quem pediu.
    let origem = headers
        .get(header::ORIGIN)
        .and_then(|v| v.to_str().ok())
        .map(String::from);
    let metadados = json!({ "name": p.name, "parents": [pasta] });

    let res = cliente
        .execute_request(|http, _, token| {
            let url = format!(
                "{}/files?uploadType=resumable&fields={}",
                cliente.config().upload_base_url,
                DEFAULT_FIELDS
            );
            let mut rb = http
                .post(url)
                .bearer_auth(token)
                .header("X-Upload-Content-Type", mime.as_str())
                .json(&metadados);
            if let Some(n) = p.size {
                rb = rb.header("X-Upload-Content-Length", n.to_string());
            }
            if let Some(o) = &origem {
                rb = rb.header(header::ORIGIN, o.as_str());
            }
            rb
        })
        .await
        .map_err(drive::mapear)?;
    let upload_url = res
        .headers()
        .get(header::LOCATION)
        .and_then(|h| h.to_str().ok())
        .map(String::from)
        .ok_or_else(|| {
            AppError::UpstreamFailed("O Drive não devolveu a URL da sessão de upload".to_string())
        })?;

    // A URL da sessão é uma credencial de envio: fica fora do audit_log.
    gravar_audit_log(
        &state.pool,
        &usuario.username,
        "painel.drive.upload-url",
        Some(&p.name),
        json!({ "name": p.name, "folder_id": pasta, "mime": mime, "size": p.size }),
    )
    .await?;
    Ok((
        StatusCode::CREATED,
        Json(json!({
            "upload_url": upload_url,
            "expires_hint": VALIDADE,
            "folder_id": pasta,
        })),
    ))
}
