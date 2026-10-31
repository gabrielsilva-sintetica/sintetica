//! WhatsApp dos sócios (C3). Contrato: `docs/integracoes/painel-whatsapp.md`. Regra de dados nas funções SQL da
//! migration 20261030220000; parser, resumo e provedores em `crate::whatsapp`.
//! - `rotas()`: telas, em `/v1/painel/whatsapp/*` (conversas, mensagens, busca, métricas, contas).
//! - `rotas_de_importacao()`: `POST /v1/painel/whatsapp/import`, montada FORA do limite de 2 MB (zip com anexos).
//! - `rotas_internas()`: o Vega, em `/v1/interno/whatsapp/*` (mesmas leituras + o pacote `commercial`).
//! - `rotas_de_ingestao()`: `POST /v1/ingest/whatsapp/{provedor}` (Periskope, agentes do Zombee, webhook).
use axum::{
    body::Bytes,
    extract::{DefaultBodyLimit, FromRequest, Multipart, Path, Query, Request, State},
    http::{header, HeaderMap},
    routing::{get, post},
    Json, Router,
};
use base64::Engine;
use serde_json::{json, Map, Value};
use std::collections::HashMap;
use subtle::ConstantTimeEq;

use super::interno::Sessao;
use super::interno_colecoes::chamar;
use crate::{
    audit::gravar_audit_log,
    auth::hash_token_sha256,
    erro::AppError,
    usuarios::{self, UsuarioDaSessao},
    whatsapp::{self, provedores, Importacao},
    AppState,
};

type Filtros = Query<HashMap<String, String>>;

/// Arquivo de exportação com mídia pode passar de 2 MB; o front manda só o texto (ver o contrato).
const LIMITE_DA_IMPORTACAO: usize = 60 * 1024 * 1024;

pub fn rotas() -> Router<AppState> {
    Router::new()
        .route("/whatsapp/chats", get(listar))
        .route(
            "/whatsapp/chats/{id}",
            get(ver).patch(atualizar).delete(apagar),
        )
        .route("/whatsapp/chats/{id}/summary", post(refazer_resumo))
        .route("/whatsapp/search", get(buscar))
        .route("/whatsapp/metrics", get(metricas))
        .route("/whatsapp/accounts", get(contas).post(gravar_conta))
}

pub fn rotas_de_importacao() -> Router<AppState> {
    Router::new()
        .route("/v1/painel/whatsapp/import", post(importar))
        .layer(DefaultBodyLimit::max(LIMITE_DA_IMPORTACAO))
}

pub fn rotas_internas() -> Router<AppState> {
    Router::new()
        .route("/whatsapp/chats", get(vega_listar))
        .route("/whatsapp/chats/{id}", get(vega_ver))
        .route("/whatsapp/search", get(vega_buscar))
        .route("/whatsapp/metrics", get(vega_metricas))
        .route("/whatsapp/commercial", get(vega_comercial))
}

pub fn rotas_de_ingestao() -> Router<AppState> {
    Router::new().route("/ingest/whatsapp/{provedor}", post(ingerir))
}

// ---------------------------------------------------------------- auxiliares
fn filtros(q: &HashMap<String, String>, nomes: &[&str]) -> Value {
    let mut p = Map::new();
    for n in nomes {
        if let Some(v) = q.get(*n).map(|s| s.trim()).filter(|s| !s.is_empty()) {
            let v = match *n {
                "limit" | "recent" => v.parse::<i64>().map(|x| json!(x)).unwrap_or(json!(v)),
                _ => json!(v),
            };
            p.insert((*n).to_string(), v);
        }
    }
    Value::Object(p)
}

fn objeto(corpo: Value) -> Result<Map<String, Value>, AppError> {
    match corpo {
        Value::Object(m) => Ok(m),
        _ => Err(AppError::ValidationFailed(
            "O corpo deve ser um objeto JSON".into(),
        )),
    }
}

const FILTROS_DA_LISTA: &[&str] = &["client", "project", "owner", "account", "q", "limit"];
const FILTROS_DA_BUSCA: &[&str] = &["q", "client", "project", "chat", "limit"];

async fn ver_conversa(
    state: &AppState,
    id: &str,
    q: &HashMap<String, String>,
) -> Result<Value, AppError> {
    let mut p = filtros(q, &["before", "limit", "q"]);
    p["id"] = json!(whatsapp::id_valido(id)?);
    chamar(state, "whatsapp_get_chat", p).await
}

// ---------------------------------------------------------------- tela
async fn listar(State(state): State<AppState>, Query(q): Filtros) -> Result<Json<Value>, AppError> {
    Ok(Json(
        chamar(&state, "whatsapp_list_chats", filtros(&q, FILTROS_DA_LISTA)).await?,
    ))
}

async fn ver(
    State(state): State<AppState>,
    Path(id): Path<String>,
    Query(q): Filtros,
) -> Result<Json<Value>, AppError> {
    Ok(Json(ver_conversa(&state, &id, &q).await?))
}

async fn atualizar(
    State(state): State<AppState>,
    Path(id): Path<String>,
    Json(corpo): Json<Value>,
) -> Result<Json<Value>, AppError> {
    let mut p = objeto(corpo)?;
    p.retain(|k, _| {
        matches!(
            k.as_str(),
            "client" | "project" | "title" | "owner" | "our_authors"
        )
    });
    p.insert("id".into(), json!(whatsapp::id_valido(&id)?));
    let r = chamar(&state, "whatsapp_update_chat", Value::Object(p.clone())).await?;
    gravar_audit_log(
        &state.pool,
        "human",
        "whatsapp_update_chat",
        Some(&id),
        Value::Object(p),
    )
    .await
    .ok();
    Ok(Json(r))
}

async fn apagar(
    State(state): State<AppState>,
    Path(id): Path<String>,
) -> Result<Json<Value>, AppError> {
    let r = chamar(
        &state,
        "whatsapp_delete_chat",
        json!({ "id": whatsapp::id_valido(&id)? }),
    )
    .await?;
    gravar_audit_log(
        &state.pool,
        "human",
        "whatsapp_delete_chat",
        Some(&id),
        json!({}),
    )
    .await
    .ok();
    Ok(Json(r))
}

async fn refazer_resumo(
    State(state): State<AppState>,
    Path(id): Path<String>,
) -> Result<Json<Value>, AppError> {
    let id = whatsapp::id_valido(&id)?;
    // confere que existe (404 certo antes de chamar a IA)
    chamar(&state, "whatsapp_get_chat", json!({ "id": id, "limit": 1 })).await?;
    Ok(Json(whatsapp::resumir(&state, &id).await?))
}

async fn buscar(State(state): State<AppState>, Query(q): Filtros) -> Result<Json<Value>, AppError> {
    Ok(Json(
        chamar(&state, "whatsapp_search", filtros(&q, FILTROS_DA_BUSCA)).await?,
    ))
}

async fn metricas(
    State(state): State<AppState>,
    Query(q): Filtros,
) -> Result<Json<Value>, AppError> {
    Ok(Json(
        chamar(
            &state,
            "whatsapp_metrics",
            filtros(&q, &["client", "project"]),
        )
        .await?,
    ))
}

async fn contas(State(state): State<AppState>) -> Result<Json<Value>, AppError> {
    Ok(Json(
        chamar(&state, "whatsapp_list_accounts", json!({})).await?,
    ))
}

async fn gravar_conta(
    State(state): State<AppState>,
    Json(corpo): Json<Value>,
) -> Result<Json<Value>, AppError> {
    let p = objeto(corpo)?;
    let r = chamar(&state, "whatsapp_upsert_account", Value::Object(p.clone())).await?;
    gravar_audit_log(
        &state.pool,
        "human",
        "whatsapp_upsert_account",
        r["slug"].as_str(),
        Value::Object(p),
    )
    .await
    .ok();
    Ok(Json(r))
}

// ---------------------------------------------------------------- importação
fn texto_do_campo(v: Option<&Value>) -> Option<String> {
    v.and_then(Value::as_str)
        .map(str::trim)
        .filter(|s| !s.is_empty())
        .map(String::from)
}

fn lista(v: Option<&Value>) -> Vec<String> {
    match v {
        Some(Value::Array(l)) => l
            .iter()
            .filter_map(Value::as_str)
            .map(|s| s.trim().to_string())
            .filter(|s| !s.is_empty())
            .collect(),
        Some(Value::String(s)) => s
            .split(',')
            .map(|x| x.trim().to_string())
            .filter(|x| !x.is_empty())
            .collect(),
        _ => Vec::new(),
    }
}

/// Monta a importação a partir dos campos de texto (JSON ou multipart).
fn importacao_de(campos: &Map<String, Value>) -> Result<Importacao, AppError> {
    let bytes = match texto_do_campo(campos.get("content_base64")) {
        Some(b) => Some(
            base64::engine::general_purpose::STANDARD
                .decode(b.split_once("base64,").map(|(_, x)| x).unwrap_or(&b))
                .map_err(|_| AppError::ValidationFailed("content_base64 inválido".into()))?,
        ),
        None => None,
    };
    Ok(Importacao {
        client: texto_do_campo(campos.get("client")),
        project: texto_do_campo(campos.get("project")),
        filename: texto_do_campo(campos.get("filename")),
        texto: campos
            .get("text")
            .and_then(Value::as_str)
            .filter(|s| !s.trim().is_empty())
            .map(String::from),
        bytes,
        media_files: lista(campos.get("media_files")),
        owner: texto_do_campo(campos.get("owner")),
        our_authors: lista(campos.get("our_authors")),
        title: texto_do_campo(campos.get("title")),
        timezone: texto_do_campo(campos.get("timezone")),
        summarize: match campos.get("summarize") {
            Some(Value::Bool(b)) => *b,
            Some(Value::String(s)) => !matches!(s.as_str(), "false" | "0" | "nao" | "não"),
            _ => true,
        },
        criado_por: "human".into(),
    })
}

async fn usuario(state: &AppState, h: &HeaderMap) -> Option<UsuarioDaSessao> {
    let sessao = usuarios::token_do_cookie(h).map(|t| hash_token_sha256(&t))?;
    usuarios::usuario_da_sessao(&state.pool, &sessao).await
}

async fn importar(State(state): State<AppState>, req: Request) -> Result<Json<Value>, AppError> {
    let u = usuario(&state, req.headers()).await;
    let tipo = req
        .headers()
        .get(header::CONTENT_TYPE)
        .and_then(|v| v.to_str().ok())
        .unwrap_or_default()
        .to_ascii_lowercase();
    let mut imp = if tipo.starts_with("multipart/") {
        let mut mp = Multipart::from_request(req, &state)
            .await
            .map_err(|e| AppError::ValidationFailed(format!("Multipart inválido: {e}")))?;
        let mut campos = Map::new();
        let mut arquivo: Option<(Option<String>, Vec<u8>)> = None;
        while let Some(f) = mp
            .next_field()
            .await
            .map_err(|e| AppError::ValidationFailed(format!("Multipart inválido: {e}")))?
        {
            let nome = f.name().unwrap_or_default().to_string();
            if nome == "file" {
                let fname = f.file_name().map(String::from);
                let b = f.bytes().await.map_err(|e| {
                    AppError::ValidationFailed(format!("Arquivo não chegou inteiro: {e}"))
                })?;
                arquivo = Some((fname, b.to_vec()));
            } else {
                let t = f
                    .text()
                    .await
                    .map_err(|e| AppError::ValidationFailed(format!("Campo {nome}: {e}")))?;
                campos.insert(nome, json!(t));
            }
        }
        let mut imp = importacao_de(&campos)?;
        if let Some((fname, b)) = arquivo {
            imp.filename = imp.filename.or(fname);
            imp.bytes = Some(b);
        }
        imp
    } else {
        let b = Bytes::from_request(req, &state)
            .await
            .map_err(|e| AppError::ValidationFailed(format!("Corpo inválido: {e}")))?;
        let v: Value = serde_json::from_slice(&b)
            .map_err(|e| AppError::ValidationFailed(format!("JSON inválido: {e}")))?;
        importacao_de(&objeto(v)?)?
    };
    if let Some(u) = &u {
        imp.criado_por = u.username.clone();
        if imp.owner.is_none() {
            imp.owner = Some(u.username.clone());
        }
    }
    let r = whatsapp::importar(&state, imp).await?;
    gravar_audit_log(
        &state.pool,
        u.as_ref().map(|u| u.username.as_str()).unwrap_or("human"),
        "whatsapp_import",
        r["chat_id"].as_str(),
        json!({ "title": r["title"], "client": r["client"], "project": r["project"], "messages": r["messages"] }),
    )
    .await
    .ok();
    Ok(Json(r))
}

// ---------------------------------------------------------------- Vega (porta interna)
async fn vega_listar(
    State(state): State<AppState>,
    _s: Sessao,
    Query(q): Filtros,
) -> Result<Json<Value>, AppError> {
    Ok(Json(
        chamar(&state, "whatsapp_list_chats", filtros(&q, FILTROS_DA_LISTA)).await?,
    ))
}

async fn vega_ver(
    State(state): State<AppState>,
    _s: Sessao,
    Path(id): Path<String>,
    Query(q): Filtros,
) -> Result<Json<Value>, AppError> {
    Ok(Json(ver_conversa(&state, &id, &q).await?))
}

async fn vega_buscar(
    State(state): State<AppState>,
    _s: Sessao,
    Query(q): Filtros,
) -> Result<Json<Value>, AppError> {
    Ok(Json(
        chamar(&state, "whatsapp_search", filtros(&q, FILTROS_DA_BUSCA)).await?,
    ))
}

async fn vega_metricas(
    State(state): State<AppState>,
    _s: Sessao,
    Query(q): Filtros,
) -> Result<Json<Value>, AppError> {
    Ok(Json(
        chamar(
            &state,
            "whatsapp_metrics",
            filtros(&q, &["client", "project"]),
        )
        .await?,
    ))
}

async fn vega_comercial(
    State(state): State<AppState>,
    _s: Sessao,
    Query(q): Filtros,
) -> Result<Json<Value>, AppError> {
    Ok(Json(
        chamar(
            &state,
            "whatsapp_commercial",
            filtros(&q, &["client", "project", "recent"]),
        )
        .await?,
    ))
}

// ---------------------------------------------------------------- ingestão ao vivo
/// Aceita `WHATSAPP_INGEST_KEY` (ou a chave interna) no cabeçalho `x-painel-ingest-key`, em `Authorization: Bearer`
/// ou em `?key=` (webhook que não deixa pôr cabeçalho).
fn checar_chave(
    state: &AppState,
    h: &HeaderMap,
    q: &HashMap<String, String>,
) -> Result<(), AppError> {
    let dada = h
        .get("x-painel-ingest-key")
        .and_then(|v| v.to_str().ok())
        .map(String::from)
        .or_else(|| {
            h.get(header::AUTHORIZATION)
                .and_then(|v| v.to_str().ok())
                .and_then(|v| v.strip_prefix("Bearer "))
                .map(String::from)
        })
        .or_else(|| q.get("key").cloned())
        .ok_or_else(|| AppError::Unauthorized("Chave de ingestão ausente".into()))?;
    let bate = |certa: &str| -> bool {
        !certa.is_empty() && bool::from(dada.as_bytes().ct_eq(certa.as_bytes()))
    };
    let ok = state
        .config
        .whatsapp_ingest_key
        .as_deref()
        .is_some_and(bate)
        || bate(&state.config.internal_key);
    if ok {
        Ok(())
    } else {
        Err(AppError::Unauthorized("Chave de ingestão inválida".into()))
    }
}

async fn ingerir(
    State(state): State<AppState>,
    Path(provedor): Path<String>,
    Query(q): Filtros,
    h: HeaderMap,
    Json(corpo): Json<Value>,
) -> Result<Json<Value>, AppError> {
    let p = provedores::Provedor::de(&provedor).ok_or_else(|| {
        AppError::NotFound(format!(
            "Provedor '{provedor}' não existe (periskope, zombee, webhook)"
        ))
    })?;
    checar_chave(&state, &h, &q)?;
    let evento: uuid::Uuid = sqlx::query_scalar(
        "INSERT INTO painel.whatsapp_events (provider, payload) VALUES ($1, $2) RETURNING id",
    )
    .bind(p.nome())
    .bind(&corpo)
    .fetch_one(&state.pool)
    .await?;
    let pedido = match p {
        provedores::Provedor::Periskope => provedores::periskope(&corpo),
        _ => provedores::generico(p, &corpo),
    };
    let marcar = |status: &'static str, erro: Option<String>, chat: Option<String>, n: i64| {
        let pool = state.pool.clone();
        async move {
            sqlx::query("UPDATE painel.whatsapp_events SET status = $2, error = $3, chat_id = $4::uuid, inserted = $5 WHERE id = $1")
                .bind(evento)
                .bind(status)
                .bind(erro)
                .bind(chat)
                .bind(n as i32)
                .execute(&pool)
                .await
                .ok();
        }
    };
    let pedido = match pedido {
        Ok(Some(x)) => x,
        Ok(None) => {
            marcar("ignored", None, None, 0).await;
            return Ok(Json(
                json!({ "accepted": true, "ignored": true, "event_id": evento }),
            ));
        }
        Err(e) => {
            marcar("error", Some(e.clone()), None, 0).await;
            return Err(AppError::ValidationFailed(e));
        }
    };
    match chamar(&state, "whatsapp_ingest", pedido).await {
        Ok(r) => {
            let chat = r["chat_id"].as_str().map(String::from);
            let n = r["inserted"].as_i64().unwrap_or(0);
            sqlx::query("UPDATE painel.whatsapp_events SET account_id = $2 WHERE id = $1")
                .bind(evento)
                .bind(
                    r["account_id"]
                        .as_str()
                        .and_then(|s| uuid::Uuid::parse_str(s).ok()),
                )
                .execute(&state.pool)
                .await
                .ok();
            marcar("processed", None, chat.clone(), n).await;
            Ok(Json(json!({
                "accepted": true, "event_id": evento, "chat_id": chat,
                "inserted": r["inserted"], "duplicates": r["duplicates"]
            })))
        }
        Err(e) => {
            marcar("error", Some(e.to_string()), None, 0).await;
            Err(e)
        }
    }
}
