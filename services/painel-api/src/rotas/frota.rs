//! Frota do Grok (D1, 2026-10-29): os Grok Bots (os 4 centrais da seção "Painel de Controle VEGA", os de tarefa e o
//! antigo) e tudo o que cada um opera (chats do Claude, sessões do Antigravity, Cloud Agents do Cursor, VMs, Gemini,
//! ChatGPT, Grok e Claude no navegador, terminais). A regra mora no banco (migration `painel_frota_grok`); estas rotas
//! só repassam para as funções `painel.*`, as mesmas que o Grok chama por RPC.
//!
//! Interface (`/v1/painel`): `GET /fleet`, `GET /agent-messages?thread_id=`, `GET /agents/{slug}/messages`, `POST /agents/{slug}/talk`,
//! `POST /chat-threads/{id}/focus`, `GET /notices`.
//! Vega (`/v1/interno`): `GET /fleet`, `GET /agent-messages`, `POST /agents/talk`, `POST /notices`.
//! Spider (2026-10-30): `GET /spider/teia?horas=24` (só interface) devolve `painel.spider_teia`: nós (agentes com a saúde), fios e o estado da teia.
//! Manual de Bordo (2026-10-30): `GET /manual-de-bordo?camada=&status=` nas duas portas (`painel.list_manual_de_bordo`).
//! VMs e Workers (2026-10-30): `GET /compute?kind=vms|workers&project=&include_retired=true` nas duas portas
//! (`painel.list_compute`; contrato em `docs/integracoes/painel-vms-e-workers.md`).
use axum::{
    extract::{Path, Query, State},
    routing::{get, post},
    Extension, Json, Router,
};
use serde_json::{json, Map, Value};
use std::collections::HashMap;
use uuid::Uuid;

use super::interno::Sessao;
use super::interno_colecoes::chamar;
use crate::{erro::AppError, usuarios::UsuarioDaSessao, AppState};

type Filtros = Query<HashMap<String, String>>;

pub fn rotas() -> Router<AppState> {
    Router::new()
        .route("/fleet", get(frota))
        .route("/agents/{slug}/messages", get(mensagens_do_agente))
        .route("/agent-messages", get(mensagens_da_tela))
        .route("/agents/{slug}/talk", post(falar_pela_tela))
        .route("/chat-threads/{id}/focus", post(focar_conversa))
        .route("/notices", get(avisos))
        .route("/compute", get(computacao))
        .route("/manual-de-bordo", get(manual))
        .route("/spider/teia", get(teia_do_spider))
}

pub fn rotas_internas() -> Router<AppState> {
    Router::new()
        .route("/fleet", get(frota_interna))
        .route("/agent-messages", get(mensagens_internas))
        .route("/agents/talk", post(falar_pelo_vega))
        .route("/notices", post(avisar))
        .route("/compute", get(computacao_interna))
        .route("/manual-de-bordo", get(manual_interno))
}

/// Copia da query só os filtros conhecidos (texto não vazio).
fn filtros(q: &HashMap<String, String>, chaves: &[&str]) -> Map<String, Value> {
    let mut p = Map::new();
    for &c in chaves {
        if let Some(v) = q.get(c).map(|s| s.trim()).filter(|s| !s.is_empty()) {
            p.insert(c.to_string(), json!(v));
        }
    }
    p
}

fn objeto(corpo: Value, permitidos: &[&str]) -> Result<Map<String, Value>, AppError> {
    let obj = match corpo {
        Value::Object(o) => o,
        _ => {
            return Err(AppError::ValidationFailed(
                "O corpo deve ser um objeto JSON".to_string(),
            ))
        }
    };
    if let Some(extra) = obj.keys().find(|k| !permitidos.contains(&k.as_str())) {
        return Err(AppError::ValidationFailed(format!(
            "Campo não permitido: '{extra}'"
        )));
    }
    Ok(obj)
}

// ---------------------------------------------------------------- interface
async fn frota(State(state): State<AppState>, Query(q): Filtros) -> Result<Json<Value>, AppError> {
    let mut p = filtros(&q, &["project", "bot"]);
    if q.get("include_retired").is_some_and(|v| v == "true") {
        p.insert("include_retired".into(), json!(true));
    }
    let mut v = chamar(&state, "list_fleet", Value::Object(p)).await?;
    // Projetos para agrupar na tela (nome e cliente), sem outra chamada.
    let projetos: Value = sqlx::query_scalar(
        r#"SELECT coalesce(jsonb_agg(jsonb_build_object('slug', p.slug, 'name', p.name, 'kind', p.kind, 'status', p.status)
                                     ORDER BY p.name), '[]'::jsonb)
             FROM painel.projects p WHERE p.status <> 'archived'"#,
    )
    .fetch_one(&state.pool)
    .await?;
    v["projects"] = projetos;
    Ok(Json(v))
}

/// Conversa com os agentes numa conversa do Vega (`thread_id`), de todos os agentes dela.
async fn mensagens_da_tela(
    State(state): State<AppState>,
    Query(q): Filtros,
) -> Result<Json<Value>, AppError> {
    let p = filtros(&q, &["thread_id", "agent", "bot", "after_seq", "limit"]);
    Ok(Json(
        chamar(&state, "list_agent_messages", Value::Object(p)).await?,
    ))
}

async fn mensagens_do_agente(
    State(state): State<AppState>,
    Path(slug): Path<String>,
    Query(q): Filtros,
) -> Result<Json<Value>, AppError> {
    let mut p = filtros(&q, &["thread_id", "after_seq", "limit"]);
    p.insert("agent".into(), json!(slug));
    Ok(Json(
        chamar(&state, "list_agent_messages", Value::Object(p)).await?,
    ))
}

/// Mensagem direta do Gabriel a um agente (sem passar pelo Vega): vai ao bot que hospeda, com o pré-prompt.
async fn falar_pela_tela(
    State(state): State<AppState>,
    u: Option<Extension<UsuarioDaSessao>>,
    Path(slug): Path<String>,
    Json(corpo): Json<Value>,
) -> Result<Json<Value>, AppError> {
    let mut p = objeto(corpo, &["text", "thread_id", "intent", "context"])?;
    p.insert("agent".into(), json!(slug));
    let autor = u
        .map(|Extension(u)| u.username.to_lowercase())
        .unwrap_or_else(|| "gabriel".into());
    p.insert(
        "author".into(),
        json!(if autor.starts_with("gabriel") {
            "gabriel".to_string()
        } else {
            autor
        }),
    );
    Ok(Json(
        chamar(&state, "talk_to_agent", Value::Object(p)).await?,
    ))
}

async fn focar_conversa(
    State(state): State<AppState>,
    Path(id): Path<Uuid>,
    Json(corpo): Json<Value>,
) -> Result<Json<Value>, AppError> {
    let mut p = objeto(corpo, &["agent"])?;
    p.insert("thread_id".into(), json!(id));
    Ok(Json(
        chamar(&state, "focus_thread", Value::Object(p)).await?,
    ))
}

async fn avisos(State(state): State<AppState>, Query(q): Filtros) -> Result<Json<Value>, AppError> {
    Ok(Json(
        chamar(
            &state,
            "list_system_notices",
            Value::Object(filtros(&q, &["hours"])),
        )
        .await?,
    ))
}

/// Máquinas (VMs) e chats em guias de navegador (Workers), para as páginas "VMs" e "Workers".
fn filtros_de_computacao(q: &HashMap<String, String>) -> Value {
    let mut p = filtros(q, &["kind", "project"]);
    if q.get("include_retired").is_some_and(|v| v == "true") {
        p.insert("include_retired".into(), json!(true));
    }
    Value::Object(p)
}

async fn computacao(
    State(state): State<AppState>,
    Query(q): Filtros,
) -> Result<Json<Value>, AppError> {
    Ok(Json(
        chamar(&state, "list_compute", filtros_de_computacao(&q)).await?,
    ))
}

/// Manual de Bordo (2026-10-30): a inteligência de uso de cada camada da frota (`painel.list_manual_de_bordo`).
/// A teia do Spider: nós, fios e estado (`painel.spider_teia`). `horas` limita a janela dos fios (1 a 168, padrão 24).
async fn teia_do_spider(State(state): State<AppState>, Query(q): Filtros) -> Result<Json<Value>, AppError> {
    let horas = q.get("horas").and_then(|h| h.trim().parse::<i32>().ok()).unwrap_or(24).clamp(1, 168);
    let teia = sqlx::query_scalar::<_, Value>("SELECT painel.spider_teia($1::int)")
        .bind(horas)
        .fetch_one(&state.pool)
        .await
        .map_err(super::interno_colecoes::erro_da_funcao)?;
    Ok(Json(teia))
}

async fn manual(State(state): State<AppState>, Query(q): Filtros) -> Result<Json<Value>, AppError> {
    Ok(Json(
        chamar(
            &state,
            "list_manual_de_bordo",
            Value::Object(filtros(&q, &["camada", "status"])),
        )
        .await?,
    ))
}

async fn manual_interno(
    State(state): State<AppState>,
    _s: Sessao,
    Query(q): Filtros,
) -> Result<Json<Value>, AppError> {
    Ok(Json(
        chamar(
            &state,
            "list_manual_de_bordo",
            Value::Object(filtros(&q, &["camada", "status"])),
        )
        .await?,
    ))
}

// ---------------------------------------------------------------- Vega
async fn computacao_interna(
    State(state): State<AppState>,
    _s: Sessao,
    Query(q): Filtros,
) -> Result<Json<Value>, AppError> {
    Ok(Json(
        chamar(&state, "list_compute", filtros_de_computacao(&q)).await?,
    ))
}

async fn frota_interna(
    State(state): State<AppState>,
    _s: Sessao,
    Query(q): Filtros,
) -> Result<Json<Value>, AppError> {
    let mut p = filtros(&q, &["project", "bot"]);
    if q.get("include_retired").is_some_and(|v| v == "true") {
        p.insert("include_retired".into(), json!(true));
    }
    Ok(Json(chamar(&state, "list_fleet", Value::Object(p)).await?))
}

async fn mensagens_internas(
    State(state): State<AppState>,
    _s: Sessao,
    Query(q): Filtros,
) -> Result<Json<Value>, AppError> {
    let p = filtros(&q, &["agent", "bot", "thread_id", "after_seq", "limit"]);
    Ok(Json(
        chamar(&state, "list_agent_messages", Value::Object(p)).await?,
    ))
}

/// O Vega fala com um agente (`agent`) ou com um bot central (`role`). Piloto automático: vai direto, sem botão.
async fn falar_pelo_vega(
    State(state): State<AppState>,
    _s: Sessao,
    Json(corpo): Json<Value>,
) -> Result<Json<Value>, AppError> {
    let mut p = objeto(
        corpo,
        &["agent", "role", "text", "thread_id", "intent", "context"],
    )?;
    p.insert("author".into(), json!("vega"));
    Ok(Json(
        chamar(&state, "talk_to_agent", Value::Object(p)).await?,
    ))
}

async fn avisar(
    State(state): State<AppState>,
    _s: Sessao,
    Json(corpo): Json<Value>,
) -> Result<Json<Value>, AppError> {
    let mut p = objeto(
        corpo,
        &[
            "kind",
            "title",
            "body",
            "requires_reload",
            "broadcast",
            "data",
        ],
    )?;
    p.insert("by".into(), json!("vega"));
    Ok(Json(
        chamar(&state, "post_system_notice", Value::Object(p)).await?,
    ))
}
