//! Frota do Grok (D1, 2026-10-29): os Grok Bots (os 4 centrais da seção "Painel de Controle VEGA", os de tarefa e o
//! antigo) e tudo o que cada um opera (chats do Claude, sessões do Antigravity, Cloud Agents do Cursor, VMs, Gemini,
//! ChatGPT, Grok e Claude no navegador, terminais). A regra mora no banco (migration `painel_frota_grok`); estas rotas
//! só repassam para as funções `painel.*`, as mesmas que o Grok chama por RPC.
//!
//! Interface (`/v1/painel`): `GET /fleet`, `GET /agent-messages?thread_id=`, `GET /agents/{slug}/messages`, `POST /agents/{slug}/talk`,
//! `POST /chat-threads/{id}/focus`, `GET /notices`.
//! Vega (`/v1/interno`): `GET /fleet`, `GET /agent-messages`, `POST /agents/talk`, `POST /notices`.
//! Spider (2026-10-30): `POST /spider/conversa` (só a porta interna, chave interna sem sessão de usuário) abre a conversa "Spider: <achado>" do agente de API Claude (a aplicação `services/spider` na VPS chama);
//! `GET /spider/dossie?horas=6` (o dossiê de logs da página /spider; `/spider/logs` é o mesmo, mas um filtro entre a Vercel e o Fly devolvia 404 para esse nome); `GET /spider/teia?horas=24` (só interface) devolve `painel.spider_teia`: nós (agentes com a saúde), fios e o estado da teia.
//! Manual de Bordo (2026-10-30): `GET /manual-de-bordo?camada=&status=` nas duas portas (`painel.list_manual_de_bordo`).
//! Seções dos projetos (galáxia viva, 2026-10-31): `GET /sections?project=&kind=&status=&include_archived=true` nas duas
//! portas (`painel.list_project_sections`; contrato em `docs/integracoes/secoes-dos-projetos.md`); o `GET /fleet` traz `sections`.
//! VMs e Workers (2026-10-30): `GET /compute?kind=vms|workers&project=&include_retired=true` nas duas portas
//! (`painel.list_compute`; contrato em `docs/integracoes/painel-vms-e-workers.md`).
use axum::{
    extract::{FromRequestParts, Path, Query, State},
    http::{header, request::Parts, StatusCode},
    routing::{get, post},
    Extension, Json, Router,
};
use serde_json::{json, Map, Value};
use std::collections::HashMap;
use subtle::ConstantTimeEq;
use uuid::Uuid;

use super::interno::Sessao;
use super::interno_colecoes::chamar;
use crate::{erro::AppError, usuarios::UsuarioDaSessao, AppState};

/// Cache curto de leitura (método de cache inteligente, 31/10): a galáxia e o /spider perguntam a teia e a frota várias
/// vezes por minuto, de várias abas e agentes. Medido em produção: `spider_teia` 3.389 chamadas a 1,6 s de média (89 min de
/// banco) e `list_fleet` 8.730 a 214 ms; com o banco ocupado, as escritas da frota estouravam o `statement_timeout`.
/// A resposta fica guardada por chave (função + parâmetros) durante `ttl`; dado novo aparece no máximo `ttl` depois.
async fn em_cache<F, Fut>(chave: String, ttl: std::time::Duration, buscar: F) -> Result<Value, AppError>
where
    F: FnOnce() -> Fut,
    Fut: std::future::Future<Output = Result<Value, AppError>>,
{
    use std::sync::{Mutex, OnceLock};
    use std::time::Instant;
    static CACHE: OnceLock<Mutex<HashMap<String, (Instant, Value)>>> = OnceLock::new();
    let cache = CACHE.get_or_init(|| Mutex::new(HashMap::new()));
    if let Some((quando, v)) = cache.lock().unwrap().get(&chave) {
        if quando.elapsed() < ttl {
            return Ok(v.clone());
        }
    }
    let v = buscar().await?;
    let mut c = cache.lock().unwrap();
    c.retain(|_, (quando, _)| quando.elapsed() < ttl * 4);
    c.insert(chave, (Instant::now(), v.clone()));
    Ok(v)
}

const TTL_TEIA: std::time::Duration = std::time::Duration::from_secs(30);
const TTL_FROTA: std::time::Duration = std::time::Duration::from_secs(10);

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
        .route("/sections", get(secoes))
        .route("/spider/teia", get(teia_do_spider))
        .route("/spider/logs", get(logs_do_spider))
        .route("/spider/dossie", get(logs_do_spider))
}

pub fn rotas_internas() -> Router<AppState> {
    Router::new()
        .route("/fleet", get(frota_interna))
        .route("/agent-messages", get(mensagens_internas))
        .route("/agents/talk", post(falar_pelo_vega))
        .route("/notices", post(avisar))
        .route("/compute", get(computacao_interna))
        .route("/manual-de-bordo", get(manual_interno))
        .route("/sections", get(secoes_internas))
        .route("/spider/conversa", post(spider_conversa))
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
    let p = Value::Object(p);
    let mut v = em_cache(format!("list_fleet:{p}"), TTL_FROTA, || chamar(&state, "list_fleet", p.clone())).await?;
    // Projetos para agrupar na tela (nome e cliente), sem outra chamada.
    let projetos: Value = sqlx::query_scalar(
        r#"SELECT coalesce(jsonb_agg(jsonb_build_object('slug', p.slug, 'name', p.name, 'kind', p.kind, 'status', p.status)
                                     ORDER BY p.name), '[]'::jsonb)
             FROM painel.projects p WHERE p.status <> 'archived'"#,
    )
    .fetch_one(&state.pool)
    .await?;
    v["projects"] = projetos;
    // Seções de cada projeto (estações dos planetas na galáxia), na mesma resposta.
    let mut secoes = chamar(&state, "list_project_sections", json!({})).await?;
    v["sections"] = secoes["items"].take();
    Ok(Json(v))
}

fn filtros_de_secao(q: &HashMap<String, String>) -> Value {
    let mut p = filtros(q, &["project", "kind", "status"]);
    if q.get("include_archived").is_some_and(|v| v == "true") {
        p.insert("include_archived".into(), json!(true));
    }
    Value::Object(p)
}

async fn secoes(State(state): State<AppState>, Query(q): Filtros) -> Result<Json<Value>, AppError> {
    Ok(Json(chamar(&state, "list_project_sections", filtros_de_secao(&q)).await?))
}

async fn secoes_internas(
    State(state): State<AppState>,
    _s: Sessao,
    Query(q): Filtros,
) -> Result<Json<Value>, AppError> {
    Ok(Json(chamar(&state, "list_project_sections", filtros_de_secao(&q)).await?))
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

/// A teia do Spider: nós, fios e estado (`painel.spider_teia`). `horas` limita a janela dos fios (1 a 168, padrão 24).
async fn teia_do_spider(State(state): State<AppState>, Query(q): Filtros) -> Result<Json<Value>, AppError> {
    let horas = q.get("horas").and_then(|h| h.trim().parse::<i32>().ok()).unwrap_or(24).clamp(1, 168);
    let mut teia = em_cache(format!("spider_teia:{horas}"), TTL_TEIA, || async {
        sqlx::query_scalar::<_, Value>("SELECT painel.spider_teia($1::int)")
            .bind(horas)
            .fetch_one(&state.pool)
            .await
            .map_err(super::interno_colecoes::erro_da_funcao)
    })
    .await?;
    // `?logs=1[&janela=6]` junta o dossiê de logs (`painel.spider_logs`) na mesma resposta, em `dossie`
    if q.get("logs").map(String::as_str) == Some("1") {
        let janela = q.get("janela").and_then(|h| h.trim().parse::<i32>().ok()).unwrap_or(6).clamp(1, 72);
        let dossie = chamar(&state, "spider_logs", json!({ "horas": janela })).await?;
        if let Value::Object(m) = &mut teia {
            m.insert("dossie".to_string(), dossie);
        }
    }
    Ok(Json(teia))
}

/// O dossiê de logs do Spider (`painel.spider_logs`): agentes, erros que se repetem, filas, paralelismo, regras sem origem e
/// as últimas mensagens dos agentes. `horas` de 1 a 72 (padrão 6).
async fn logs_do_spider(State(state): State<AppState>, Query(q): Filtros) -> Result<Json<Value>, AppError> {
    let horas = q.get("horas").and_then(|h| h.trim().parse::<i32>().ok()).unwrap_or(6).clamp(1, 72);
    Ok(Json(chamar(&state, "spider_logs", json!({ "horas": horas })).await?))
}

/// Manual de Bordo (2026-10-30): a inteligência de uso de cada camada da frota (`painel.list_manual_de_bordo`).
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
    let p = Value::Object(p);
    Ok(Json(em_cache(format!("list_fleet:{p}"), TTL_FROTA, || chamar(&state, "list_fleet", p.clone())).await?))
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

/// A chave interna sem sessão de usuário: quem chama é uma aplicação de máquina (o Spider na VPS), não uma pessoa.
pub struct ChaveInterna;

impl FromRequestParts<AppState> for ChaveInterna {
    type Rejection = AppError;

    async fn from_request_parts(parts: &mut Parts, state: &AppState) -> Result<Self, Self::Rejection> {
        let chave = parts
            .headers
            .get(header::AUTHORIZATION)
            .and_then(|h| h.to_str().ok())
            .and_then(|v| v.strip_prefix("Bearer "))
            .ok_or_else(|| AppError::Unauthorized("Credencial interna ausente".to_string()))?;
        let certa: bool = chave.as_bytes().ct_eq(state.config.internal_key.as_bytes()).into();
        if certa {
            Ok(ChaveInterna)
        } else {
            Err(AppError::Unauthorized("Credencial interna inválida".to_string()))
        }
    }
}

/// O Spider abre a conversa do agente de API Claude (o Vega vestido): mesma BASE e mesmas ferramentas, a persona e o
/// dossiê vão na mensagem (nunca no system, para não abrir uma segunda BASE no cache). Esforço médio.
/// Corpo: `{ "titulo": "Spider: ...", "descricao": "...", "pedido": "..." }`. Devolve `{ "thread_id" }`.
/// Com `"repo": "sintetica"|"aprendizado-frontend"` o pedido vai para a fila da VPS e devolve `{ "pedido_id" }`.
async fn spider_conversa(
    State(state): State<AppState>,
    _chave: ChaveInterna,
    Json(corpo): Json<Value>,
) -> Result<(StatusCode, Json<Value>), AppError> {
    let texto = |k: &str| corpo.get(k).and_then(Value::as_str).map(str::trim).unwrap_or("");
    let titulo = texto("titulo");
    let pedido = texto("pedido");
    if titulo.is_empty() || pedido.is_empty() {
        return Err(AppError::ValidationFailed("\"titulo\" e \"pedido\" são obrigatórios".to_string()));
    }
    if pedido.chars().count() > 60_000 {
        return Err(AppError::ValidationFailed("\"pedido\" tem no máximo 60000 caracteres".to_string()));
    }
    let descricao = match texto("descricao") {
        "" => "Aberta pelo Spider (aplicação na VPS): achado que o código não resolve.",
        d => d,
    };
    let titulo: String = titulo.chars().take(120).collect();
    // Tudo do Spider vai para a fila da VPS (Claude Code na assinatura, custo 0), nunca para o chat do Vega na API
    // (Gabriel, 31/10). Sem `repo`, vale o repositório da Sintetica.
    let _ = descricao;
    let repo = corpo.get("repo").and_then(Value::as_str).filter(|r| !r.is_empty()).unwrap_or("sintetica");
    let v = super::vps::enfileirar(&state, json!({
        "agente": "spider", "titulo": titulo, "prompt": pedido, "repo": repo, "pedido_por": "spider",
        "ref": { "tipo": "plano", "frente": "spider:conversa" },
    })).await?;
    Ok((StatusCode::CREATED, Json(json!({ "pedido_id": v["id"], "fila": "vps" }))))
}
