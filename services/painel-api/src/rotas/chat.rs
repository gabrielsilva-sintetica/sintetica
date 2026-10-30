//! Chat do painel em `/v1/painel/chat/*` (contrato 06):
//! - conversas: `GET/POST /threads`, `GET /threads/{id}`;
//! - `GET /suggestions`: atalhos da tela vazia (acontecimentos do painel e pedidos repetidos, `sugestoes.rs`);
//! - `POST /threads/{id}/messages`: repassa o SSE do serviço do agente (`POST {AGENTE_URL}/v1/chat/turn`), com os
//!   anexos (`attachments`) e as opções da mensagem (`options`: web, código, esforço);
//! - `POST /anexos`: cria a URL assinada do Storage para o navegador subir um anexo direto (bucket público
//!   `anexos-vega`, até 50 MB), sem passar pela Vercel nem pela API;
//! - `POST /actions/{id}/approve | reject`: o clique do usuário. Só no `approve` a API executa a ação e cria o
//!   comando (`acoes.rs`); depois chama o agente com `action_result`.
//!
//! A API só autentica e repassa: quem produz os eventos é `services/agente`. O texto visível da conversa fica em
//! `chat_messages` (a API grava a mensagem do usuário e a resposta do agente, lida do próprio fluxo SSE).
use axum::{
    body::{Body, Bytes},
    extract::{Path, Query, State},
    http::{header, HeaderMap, StatusCode},
    response::Response,
    routing::{get, post},
    Extension, Json, Router,
};
use futures_util::StreamExt;
use serde::Deserialize;
use serde_json::{json, Value};
use sqlx::Row;
use std::collections::HashMap;
use tokio::sync::mpsc;
use tokio_stream::wrappers::ReceiverStream;
use uuid::Uuid;

use crate::{
    acoes::{self, EXPIRA_EM_MINUTOS},
    auth::COOKIE_SESSION_NAME,
    erro::AppError,
    sugestoes,
    usuarios::{self, UsuarioDaSessao},
    AppState,
};

pub fn rotas() -> Router<AppState> {
    Router::new()
        .route("/threads", get(listar_threads).post(criar_thread))
        .route("/suggestions", get(sugestoes))
        .route("/threads/{id}", get(ver_thread))
        .route("/threads/{id}/messages", post(enviar_mensagem))
        .route("/anexos", post(assinar_anexo))
        .route("/actions/{id}/approve", post(aprovar))
        .route("/actions/{id}/reject", post(rejeitar))
}

fn id_de(id: &str, o_que: &str) -> Result<Uuid, AppError> {
    Uuid::parse_str(id.trim())
        .map_err(|_| AppError::NotFound(format!("{o_que} '{id}' não encontrada")))
}

// ---------------------------------------------------------------- conversas
#[derive(Debug, Deserialize, Default)]
struct NovaConversa {
    title: Option<String>,
    project: Option<String>,
    /// Conversa focada num agente da frota do Grok (slug): o Vega manda tudo a ele pelo bot que o hospeda.
    focus_agent: Option<String>,
}

async fn criar_thread(
    State(state): State<AppState>,
    u: Option<Extension<UsuarioDaSessao>>,
    corpo: Bytes,
) -> Result<(StatusCode, Json<Value>), AppError> {
    let n: NovaConversa = if corpo.iter().all(u8::is_ascii_whitespace) {
        NovaConversa::default()
    } else {
        serde_json::from_slice(&corpo)
            .map_err(|e| AppError::ValidationFailed(format!("Corpo JSON inválido: {e}")))?
    };
    let titulo = n
        .title
        .as_deref()
        .map(str::trim)
        .filter(|t| !t.is_empty())
        .map(|t| t.chars().take(140).collect::<String>());
    let project_id: Option<Uuid> = match n.project.as_deref() {
        Some(slug) => Some(
            sqlx::query_scalar::<_, Uuid>("SELECT id FROM painel.projects WHERE slug = $1")
                .bind(slug)
                .fetch_optional(&state.pool)
                .await?
                .ok_or_else(|| AppError::NotFound(format!("Projeto '{slug}' não encontrado")))?,
        ),
        None => None,
    };
    let foco: Option<Uuid> = match n
        .focus_agent
        .as_deref()
        .map(str::trim)
        .filter(|s| !s.is_empty())
    {
        Some(slug) => Some(
            sqlx::query_scalar::<_, Uuid>("SELECT id FROM painel.agents WHERE slug = $1")
                .bind(slug)
                .fetch_optional(&state.pool)
                .await?
                .ok_or_else(|| AppError::NotFound(format!("Agente '{slug}' não encontrado")))?,
        ),
        None => None,
    };
    let v: Value = sqlx::query_scalar(
        r#"
        WITH nova AS (
          INSERT INTO painel.chat_threads (title, project_id, user_id, focus_agent_id) VALUES ($1, $2, $3, $4)
          RETURNING id, title, project_id, focus_agent_id, created_at, updated_at
        )
        SELECT jsonb_build_object('id', n.id, 'title', n.title, 'project', p.slug, 'focus_agent', a.slug,
                                  'created_at', n.created_at, 'updated_at', n.updated_at)
          FROM nova n LEFT JOIN painel.projects p ON p.id = n.project_id LEFT JOIN painel.agents a ON a.id = n.focus_agent_id
        "#,
    )
    .bind(titulo)
    .bind(project_id)
    .bind(u.map(|Extension(u)| u.id))
    .bind(foco)
    .fetch_one(&state.pool)
    .await?;
    Ok((StatusCode::CREATED, Json(v)))
}

async fn listar_threads(
    State(state): State<AppState>,
    Query(q): Query<HashMap<String, String>>,
) -> Result<Json<Value>, AppError> {
    let limite = q
        .get("limit")
        .and_then(|v| v.parse::<i64>().ok())
        .unwrap_or(50)
        .clamp(1, 200);
    let v: Value = sqlx::query_scalar(
        r#"
        SELECT coalesce(jsonb_agg(to_jsonb(t) ORDER BY t.updated_at DESC), '[]'::jsonb) FROM (
          SELECT c.id, c.title, c.description, p.slug AS project, c.created_at, c.updated_at,
                 (SELECT count(*) FROM painel.chat_messages m WHERE m.thread_id = c.id) AS messages,
                 (SELECT count(*) FROM painel.pending_actions a
                   WHERE a.thread_id = c.id AND a.status = 'pending'
                     AND a.created_at > now() - make_interval(mins => $2::int)) AS pending_actions
            FROM painel.chat_threads c LEFT JOIN painel.projects p ON p.id = c.project_id
           ORDER BY c.updated_at DESC LIMIT $1
        ) t
        "#,
    )
    .bind(limite)
    .bind(EXPIRA_EM_MINUTOS as i32)
    .fetch_one(&state.pool)
    .await?;
    Ok(Json(v))
}

/// Sugestões da tela vazia do Chat: acontecimentos do painel que pedem atenção e pedidos que o Gabriel repete
/// (`sugestoes.rs`). `?project=slug` restringe à conversa de um projeto.
async fn sugestoes(
    State(state): State<AppState>,
    Query(q): Query<HashMap<String, String>>,
) -> Result<Json<Value>, AppError> {
    let projeto = q.get("project").map(|s| s.trim()).filter(|s| !s.is_empty());
    let dados: Value = sqlx::query_scalar(
        r#"
        WITH proj AS (SELECT id, name FROM painel.projects WHERE slug = $1)
        SELECT jsonb_build_object(
          'erros', (SELECT jsonb_build_object('n', count(*), 'ultimo', (array_agg(e.summary ORDER BY e.occurred_at DESC))[1])
                      FROM painel.events e
                     WHERE e.severity IN ('error', 'critical') AND e.occurred_at > now() - interval '24 hours'
                       AND ($1::text IS NULL OR e.project_id = (SELECT id FROM proj))),
          'travadas', (SELECT jsonb_build_object('n', count(*), 'exemplos', coalesce(jsonb_agg(x.title) FILTER (WHERE x.rn <= 2), '[]'::jsonb))
                         FROM (SELECT t.title, row_number() OVER (ORDER BY t.updated_at DESC) AS rn FROM painel.tasks t
                                WHERE t.status IN ('blocked', 'failed') AND t.updated_at > now() - interval '14 days'
                                  AND ($1::text IS NULL OR t.project_id = (SELECT id FROM proj))) x),
          'revisao', (SELECT jsonb_build_object('n', count(*), 'exemplos', coalesce(jsonb_agg(x.title) FILTER (WHERE x.rn <= 2), '[]'::jsonb))
                        FROM (SELECT t.title, row_number() OVER (ORDER BY t.updated_at DESC) AS rn FROM painel.tasks t
                               WHERE t.status = 'review'
                                 AND ($1::text IS NULL OR t.project_id = (SELECT id FROM proj))) x),
          'comandos', (SELECT jsonb_build_object('n', count(*)) FROM painel.commands c
                        WHERE c.status IN ('pending', 'delivered') AND c.created_at < now() - interval '30 minutes'
                          AND c.created_at > now() - interval '3 days' AND $1::text IS NULL),
          'followups', (SELECT jsonb_build_object('n', count(*), 'exemplos', coalesce(jsonb_agg(x.title) FILTER (WHERE x.rn <= 2), '[]'::jsonb))
                          FROM (SELECT d.title, row_number() OVER (ORDER BY d.next_step_at) AS rn FROM painel.crm_deals d
                                 WHERE d.archived_at IS NULL AND d.outcome = 'open' AND d.next_step_at <= now()
                                   AND $1::text IS NULL) x),
          'execucoes', (SELECT jsonb_build_object('n', count(*)) FROM painel.runs r
                         WHERE r.ended_at IS NULL AND r.state NOT IN ('finished', 'error')
                           AND r.last_event_at > now() - interval '2 hours'
                           AND ($1::text IS NULL OR r.project_id = (SELECT id FROM proj)))
        )
        "#,
    )
    .bind(projeto)
    .fetch_one(&state.pool)
    .await?;
    let linhas = sqlx::query(
        r#"
        SELECT m.content, m.thread_id FROM painel.chat_messages m
          JOIN painel.chat_threads c ON c.id = m.thread_id
         WHERE m.role = 'user' AND m.created_at > now() - interval '60 days'
           AND ($1::text IS NULL OR c.project_id = (SELECT id FROM painel.projects WHERE slug = $1))
         ORDER BY m.created_at DESC LIMIT 400
        "#,
    )
    .bind(projeto)
    .fetch_all(&state.pool)
    .await?;
    let pedidos: Vec<sugestoes::PedidoGravado> = linhas
        .iter()
        .filter_map(|r| {
            let conteudo: Value = r.get("content");
            sugestoes::texto_do_pedido(&conteudo).map(|texto| sugestoes::PedidoGravado {
                texto,
                conversa: r.get("thread_id"),
            })
        })
        .collect();
    Ok(Json(json!({
        "acontecimentos": sugestoes::acontecimentos(&dados, projeto, 3),
        "fluxos": sugestoes::fluxos_repetidos(&pedidos, 3),
    })))
}

async fn ver_thread(
    State(state): State<AppState>,
    Path(id): Path<String>,
) -> Result<Json<Value>, AppError> {
    let uid = id_de(&id, "Conversa")?;
    let v: Option<Value> = sqlx::query_scalar(
        r#"
        SELECT jsonb_build_object(
          'id', c.id, 'title', c.title, 'description', c.description, 'project', p.slug, 'created_at', c.created_at, 'updated_at', c.updated_at,
          'focus_agent', (SELECT painel._agent_card(fa) FROM painel.agents fa WHERE fa.id = c.focus_agent_id),
          'spent_usd', (SELECT coalesce(sum(cost_usd), 0) FROM painel.llm_usage u WHERE u.thread_id = c.id),
          'messages', (SELECT coalesce(jsonb_agg(jsonb_build_object('id', m.id, 'role', m.role, 'content', m.content,
                                                  'layer', m.layer, 'model', m.model, 'created_at', m.created_at)
                                                  ORDER BY m.created_at, m.id), '[]'::jsonb)
                         FROM painel.chat_messages m WHERE m.thread_id = c.id),
          'pending_actions', (SELECT coalesce(jsonb_agg(jsonb_build_object('id', a.id, 'tool', a.tool_name, 'summary', a.summary,
                                                  'created_at', a.created_at,
                                                  'expires_at', a.created_at + make_interval(mins => $2::int)) ORDER BY a.created_at), '[]'::jsonb)
                                FROM painel.pending_actions a
                               WHERE a.thread_id = c.id AND a.status = 'pending'
                                 AND a.created_at > now() - make_interval(mins => $2::int))
        )
          FROM painel.chat_threads c LEFT JOIN painel.projects p ON p.id = c.project_id
         WHERE c.id = $1
        "#,
    )
    .bind(uid)
    .bind(EXPIRA_EM_MINUTOS as i32)
    .fetch_optional(&state.pool)
    .await?;
    v.map(Json)
        .ok_or_else(|| AppError::NotFound(format!("Conversa '{id}' não encontrada")))
}

// ---------------------------------------------------------------- repasse ao serviço do agente
/// Id da sessão do usuário que o agente repassa à porta interna: o hash do cookie (é o `panel_sessions.id`).
/// A segurança de `/v1/painel/*` é prioridade baixa (uso interno): sem cookie, segue com um id fixo.
fn sessao_do_navegador(h: &HeaderMap) -> String {
    h.get(header::COOKIE)
        .and_then(|v| v.to_str().ok())
        .and_then(|c| {
            c.split(';')
                .map(str::trim)
                .find_map(|p| p.strip_prefix(&format!("{COOKIE_SESSION_NAME}=")))
        })
        .filter(|t| !t.is_empty())
        .map(crate::auth::hash_token_sha256)
        .unwrap_or_else(|| "painel-sem-sessao".to_string())
}

/// Chama `POST {AGENTE_URL}/v1/chat/turn`. Erro do agente volta no envelope do contrato 06.
async fn chamar_agente(
    state: &AppState,
    sessao: &str,
    corpo: &Value,
) -> Result<reqwest::Response, AppError> {
    let base = state.config.agente_url.as_deref().ok_or_else(|| {
        AppError::UpstreamFailed(
            "O serviço do agente não está configurado (AGENTE_URL)".to_string(),
        )
    })?;
    let resp = state
        .http
        .post(format!("{base}/v1/chat/turn"))
        .bearer_auth(&state.config.internal_key)
        .header("X-Painel-Session", sessao)
        .json(corpo)
        .send()
        .await
        .map_err(|_| {
            AppError::UpstreamFailed("Não consegui falar com o serviço do agente".to_string())
        })?;
    if resp.status().is_success() {
        return Ok(resp);
    }
    let status = resp.status();
    let msg = resp.json::<Value>().await.ok().and_then(|v| {
        v.pointer("/error/message")
            .and_then(Value::as_str)
            .map(String::from)
    });
    Err(match status.as_u16() {
        409 => {
            AppError::Conflict(msg.unwrap_or_else(|| {
                "Já existe uma resposta em andamento nesta conversa".to_string()
            }))
        }
        400 | 413 => AppError::ValidationFailed(
            msg.unwrap_or_else(|| "O agente recusou o pedido".to_string()),
        ),
        _ => AppError::UpstreamFailed("O serviço do agente respondeu com erro".to_string()),
    })
}

/// Lê o SSE do agente à medida que passa e junta o texto visível da resposta, mais um resumo das execuções
/// (ferramentas do Vega e subagentes, como o Distilla) para a conversa reaberta mostrar o que foi feito.
/// As execuções vão num bloco `{"type":"execucoes"}` do `content`; o histórico mandado ao agente lê só os blocos `text`.
#[derive(Default)]
struct Acumulador {
    resto: Vec<u8>,
    texto: String,
    layer: Option<String>,
    model: Option<String>,
    falhou: bool,
    ferramentas: Vec<Value>,
    subagentes: Vec<Value>,
}

const MAX_FERRAMENTAS_GRAVADAS: usize = 60;
const MAX_RODADAS_GRAVADAS: usize = 8;

impl Acumulador {
    fn alimentar(&mut self, pedaco: &[u8]) {
        self.resto.extend_from_slice(pedaco);
        while let Some(i) = self.resto.windows(2).position(|w| w == b"\n\n") {
            let bloco: Vec<u8> = self.resto.drain(..i + 2).collect();
            self.evento(&String::from_utf8_lossy(&bloco));
        }
    }

    fn evento(&mut self, bloco: &str) {
        let (mut nome, mut dados) = (None, String::new());
        for linha in bloco.lines() {
            if let Some(v) = linha.strip_prefix("event:") {
                nome = Some(v.trim().to_string());
            } else if let Some(v) = linha.strip_prefix("data:") {
                dados.push_str(v.strip_prefix(' ').unwrap_or(v));
            }
        }
        let Ok(d) = serde_json::from_str::<Value>(&dados) else {
            return;
        };
        match nome.as_deref() {
            Some("text_delta") => self.texto.push_str(d["text"].as_str().unwrap_or_default()),
            Some("layer") if d["delegated"] != json!(true) => {
                self.layer = d["layer"]
                    .as_str()
                    .filter(|l| matches!(*l, "scout" | "worker" | "manager"))
                    .map(String::from);
                self.model = d["model"].as_str().map(String::from);
            }
            Some("error") => self.falhou = true,
            Some("tool_call") => {
                if self.ferramentas.len() < MAX_FERRAMENTAS_GRAVADAS {
                    self.ferramentas.push(json!({
                        "tool_use_id": d["tool_use_id"], "name": d["name"], "class": d["class"],
                        "summary": d["summary"], "ok": Value::Null, "result": Value::Null,
                    }));
                }
            }
            Some("tool_result") => {
                let id = d["tool_use_id"].clone();
                if let Some(f) = self.ferramentas.iter_mut().find(|f| f["tool_use_id"] == id) {
                    f["ok"] = d["ok"].clone();
                    f["result"] = d["summary"].clone();
                }
            }
            Some("subagent") => self.subagente(&d),
            _ => {}
        }
    }

    /// Junta os eventos `subagent` num cartão por chamada (sem o texto corrido: só fases, rodadas e resumo).
    fn subagente(&mut self, d: &Value) {
        let id = d["tool_use_id"].clone();
        let i = match self.subagentes.iter().position(|s| s["tool_use_id"] == id) {
            Some(i) => i,
            None => {
                self.subagentes.push(json!({
                    "tool_use_id": id, "agent": d["agent"], "name": d["name"], "mode": Value::Null,
                    "total_rounds": Value::Null, "rounds": [], "summary": Value::Null, "status": "running",
                }));
                self.subagentes.len() - 1
            }
        };
        let s = &mut self.subagentes[i];
        match d["phase"].as_str().unwrap_or_default() {
            "start" => {
                s["mode"] = d["mode"].clone();
                s["total_rounds"] = d["total_rounds"].clone();
                s["mission"] = d["summary"].clone();
            }
            "round_start" => {
                if let Some(r) = s["rounds"].as_array_mut() {
                    if r.len() < MAX_RODADAS_GRAVADAS {
                        r.push(json!({ "round": d["round"], "lens": d["summary"], "summary": Value::Null, "ok": Value::Null }));
                    }
                }
            }
            "round_done" => {
                if let Some(r) = s["rounds"]
                    .as_array_mut()
                    .and_then(|r| r.iter_mut().find(|x| x["round"] == d["round"]))
                {
                    r["summary"] = d["summary"].clone();
                    r["ok"] = json!(true);
                }
            }
            "done" => {
                s["summary"] = d["summary"].clone();
                s["status"] = json!(if d["ok"] == json!(false) {
                    "partial"
                } else {
                    "done"
                });
            }
            "error" => {
                s["summary"] = d["summary"].clone();
                s["status"] = json!("failed");
            }
            _ => {}
        }
    }

    /// Grava a resposta visível do agente. Falha de gravação não derruba nada: o texto já foi ao navegador.
    async fn persistir(self, state: &AppState, thread_id: Uuid) {
        if self.texto.trim().is_empty() && self.ferramentas.is_empty() && self.subagentes.is_empty()
        {
            return;
        }
        let mut blocos = vec![json!({ "type": "text", "text": self.texto })];
        if !self.ferramentas.is_empty() || !self.subagentes.is_empty() {
            blocos.push(json!({ "type": "execucoes", "ferramentas": self.ferramentas, "subagentes": self.subagentes }));
        }
        let r = sqlx::query(
            "INSERT INTO painel.chat_messages (thread_id, role, content, layer, model) VALUES ($1, 'assistant', $2, $3, $4)",
        )
        .bind(thread_id)
        .bind(Value::Array(blocos))
        .bind(self.layer)
        .bind(self.model)
        .execute(&state.pool)
        .await;
        if r.is_ok() {
            sqlx::query("UPDATE painel.chat_threads SET updated_at = now() WHERE id = $1")
                .bind(thread_id)
                .execute(&state.pool)
                .await
                .ok();
        } else {
            tracing::warn!("não consegui gravar a resposta do agente na conversa {thread_id}");
        }
    }
}

/// Conversa aberta pelo próprio painel (rotina do Vega ou botão "Atualizar com o Vega", C2): cria a conversa com nome e
/// descrição (R12), chama o agente, grava o pedido como mensagem do usuário e lê o turno até o fim em segundo plano.
/// Devolve o id da conversa e a tarefa do turno (true = terminou sem erro).
pub(crate) async fn abrir_conversa_do_vega_com(
    state: &AppState,
    titulo: &str,
    descricao: &str,
    pedido: &str,
    options: Option<Value>,
) -> Result<(Uuid, tokio::task::JoinHandle<bool>), AppError> {
    abrir_conversa_do_vega_com_anexos(state, titulo, descricao, pedido, options, &[]).await
}

/// Igual a `abrir_conversa_do_vega`, com anexos já no Storage (`{url, nome, tipo, tamanho}`, o mesmo formato da mensagem
/// do Chat): o agente entrega cada um ao Claude e a conversa grava os blocos `attachment` (área Proposta do CRM, C4).
pub(crate) async fn abrir_conversa_do_vega_com_anexos(
    state: &AppState,
    titulo: &str,
    descricao: &str,
    pedido: &str,
    options: Option<Value>,
    anexos: &[Value],
) -> Result<(Uuid, tokio::task::JoinHandle<bool>), AppError> {
    let thread_id: Uuid = sqlx::query_scalar(
        "INSERT INTO painel.chat_threads (title, description) VALUES ($1, $2) RETURNING id",
    )
    .bind(titulo.chars().take(140).collect::<String>())
    .bind(descricao)
    .fetch_one(&state.pool)
    .await?;
    let mut mensagem = json!({ "kind": "user_text", "text": pedido });
    if !anexos.is_empty() {
        mensagem["attachments"] = json!(anexos);
    }
    let mut corpo = json!({
        "thread_id": thread_id, "message": mensagem, "mode": "chat",
        "history": [], "thread_spent_usd": 0.0,
    });
    if let Some(o) = options {
        corpo["options"] = o;
    }
    let resp = chamar_agente(state, "painel-rotina-do-vega", &corpo).await?;
    let mut blocos = vec![json!({ "type": "text", "text": pedido })];
    blocos.extend(anexos.iter().map(|a| {
        json!({ "type": "attachment", "url": a["url"], "nome": a["nome"], "tipo": a["tipo"], "tamanho": a["tamanho"] })
    }));
    sqlx::query(
        "INSERT INTO painel.chat_messages (thread_id, role, content) VALUES ($1, 'user', $2)",
    )
    .bind(thread_id)
    .bind(Value::Array(blocos))
    .execute(&state.pool)
    .await?;
    let st = state.clone();
    let turno = tokio::spawn(async move {
        let mut acc = Acumulador::default();
        let mut agente = resp.bytes_stream();
        while let Some(pedaco) = agente.next().await {
            match pedaco {
                Ok(b) => acc.alimentar(&b),
                Err(_) => {
                    acc.falhou = true;
                    break;
                }
            }
        }
        let ok = !acc.falhou;
        acc.persistir(&st, thread_id).await;
        ok
    });
    Ok((thread_id, turno))
}

type FluxoSse = ReceiverStream<Result<Bytes, std::io::Error>>;

/// Repassa o SSE do agente ao navegador. Uma tarefa lê o agente até o fim mesmo que o navegador saia (o agente
/// aborta o turno se a conexão cair), e grava a resposta no fim. `prefixo` é um evento SSE enviado antes do fluxo.
fn repassar(
    state: &AppState,
    thread_id: Uuid,
    resp: Option<reqwest::Response>,
    prefixo: Option<String>,
) -> FluxoSse {
    let (tx, rx) = mpsc::channel::<Result<Bytes, std::io::Error>>(64);
    let state = state.clone();
    tokio::spawn(async move {
        let mut vivo = true;
        if let Some(p) = prefixo {
            vivo = tx.send(Ok(Bytes::from(p))).await.is_ok();
        }
        let Some(resp) = resp else { return };
        let mut acc = Acumulador::default();
        let mut agente = resp.bytes_stream();
        while let Some(pedaco) = agente.next().await {
            match pedaco {
                Ok(b) => {
                    acc.alimentar(&b);
                    if vivo && tx.send(Ok(b)).await.is_err() {
                        vivo = false;
                    }
                }
                Err(_) => {
                    acc.falhou = true;
                    if vivo {
                        let aviso = "event: error\ndata: {\"code\":\"upstream_failed\",\"message\":\"A conexão com o agente caiu.\"}\n\n";
                        tx.send(Ok(Bytes::from(aviso))).await.ok();
                    }
                    break;
                }
            }
        }
        acc.persistir(&state, thread_id).await;
    });
    ReceiverStream::new(rx)
}

fn resposta_sse(fluxo: FluxoSse) -> Response {
    Response::builder()
        .status(StatusCode::OK)
        .header(header::CONTENT_TYPE, "text/event-stream; charset=utf-8")
        .header(header::CACHE_CONTROL, "no-cache, no-transform")
        .header("X-Accel-Buffering", "no")
        .body(Body::from_stream(fluxo))
        .expect("resposta SSE")
}

#[derive(Debug, Deserialize)]
struct MensagemIn {
    #[serde(default)]
    text: String,
    mode: Option<String>,
    /// Anexos já no Storage (o navegador subiu pela URL assinada de `POST /anexos`).
    #[serde(default)]
    attachments: Vec<AnexoIn>,
    /// Opções desta mensagem, repassadas ao agente como vieram (ele valida): web, codigo, esforco.
    options: Option<Value>,
}

#[derive(Debug, Deserialize, serde::Serialize)]
struct AnexoIn {
    url: String,
    nome: String,
    #[serde(default)]
    tipo: String,
    #[serde(default)]
    tamanho: i64,
}

pub(crate) const BUCKET_DE_ANEXOS: &str = "anexos-vega";
/// Limite de arquivo do Storage no plano gratuito do Supabase.
const MAX_ANEXO_BYTES: i64 = 50 * 1024 * 1024;

#[derive(Deserialize)]
struct PedidoDeAnexo {
    nome: String,
    #[serde(default)]
    tipo: String,
    tamanho: i64,
}

/// Nome de arquivo seguro para o caminho no Storage (mantém a extensão; o nome original segue no anexo).
fn nome_no_storage(nome: &str) -> String {
    let limpo: String = nome
        .chars()
        .map(|c| {
            if c.is_ascii_alphanumeric() || matches!(c, '.' | '-' | '_') {
                c
            } else {
                '-'
            }
        })
        .collect();
    let limpo = limpo.trim_matches(|c| c == '-' || c == '.');
    let limpo = if limpo.is_empty() { "arquivo" } else { limpo };
    let n = limpo.chars().count();
    limpo.chars().skip(n.saturating_sub(80)).collect()
}

/// URL assinada para o navegador subir o anexo direto no Storage, e o endereço público que vai na mensagem.
async fn assinar_anexo(
    State(state): State<AppState>,
    Json(p): Json<PedidoDeAnexo>,
) -> Result<Json<Value>, AppError> {
    let nome = p.nome.trim();
    if nome.is_empty() || nome.chars().count() > 300 {
        return Err(AppError::ValidationFailed(
            "O nome do anexo deve ter de 1 a 300 caracteres".to_string(),
        ));
    }
    if p.tamanho <= 0 || p.tamanho > MAX_ANEXO_BYTES {
        return Err(AppError::ValidationFailed(format!(
            "Cada anexo pode ter até 50 MB (este tem {:.1} MB)",
            p.tamanho as f64 / 1_048_576.0
        )));
    }
    let (Some(base), Some(chave)) = (
        state.config.radio.storage_url.as_deref(),
        state.config.radio.storage_key.as_deref(),
    ) else {
        return Err(AppError::Unavailable(
            "O Storage dos anexos não está configurado (SUPABASE_URL e SUPABASE_SERVICE_KEY)"
                .to_string(),
        ));
    };
    let caminho = format!(
        "vega/{}/{}-{}",
        chrono::Utc::now().format("%Y-%m"),
        Uuid::new_v4().simple(),
        nome_no_storage(nome)
    );
    let r = state
        .http
        .post(format!(
            "{base}/storage/v1/object/upload/sign/{BUCKET_DE_ANEXOS}/{caminho}"
        ))
        .bearer_auth(chave)
        .header("apikey", chave)
        .json(&json!({}))
        .timeout(std::time::Duration::from_secs(15))
        .send()
        .await
        .map_err(|e| AppError::UpstreamFailed(format!("Storage: {e}")))?;
    if !r.status().is_success() {
        return Err(AppError::UpstreamFailed(format!(
            "Storage recusou a URL do anexo (HTTP {})",
            r.status().as_u16()
        )));
    }
    let v: Value = r
        .json()
        .await
        .map_err(|e| AppError::UpstreamFailed(format!("Storage: {e}")))?;
    let assinada = v["url"].as_str().ok_or_else(|| {
        AppError::UpstreamFailed("Storage não devolveu a URL assinada".to_string())
    })?;
    Ok(Json(json!({
        "upload_url": format!("{base}/storage/v1{assinada}"),
        "url": format!("{base}/storage/v1/object/public/{BUCKET_DE_ANEXOS}/{caminho}"),
        "nome": nome,
        "tipo": p.tipo,
        "tamanho": p.tamanho,
    })))
}

async fn enviar_mensagem(
    State(state): State<AppState>,
    headers: HeaderMap,
    Path(id): Path<String>,
    u: Option<Extension<UsuarioDaSessao>>,
    corpo: Bytes,
) -> Result<Response, AppError> {
    let uid = id_de(&id, "Conversa")?;
    let m: MensagemIn = serde_json::from_slice(&corpo)
        .map_err(|e| AppError::ValidationFailed(format!("Corpo JSON inválido: {e}")))?;
    if m.attachments.len() > 20 {
        return Err(AppError::ValidationFailed(
            "No máximo 20 anexos por mensagem".to_string(),
        ));
    }
    // só anexo do bucket dos anexos (o agente baixa o que estiver aqui)
    let prefixo_dos_anexos = state
        .config
        .radio
        .storage_url
        .as_deref()
        .map(|b| format!("{b}/storage/v1/object/public/{BUCKET_DE_ANEXOS}/"));
    if m.attachments.iter().any(|a| {
        a.nome.trim().is_empty()
            || prefixo_dos_anexos
                .as_deref()
                .is_none_or(|p| !a.url.starts_with(p))
    }) {
        return Err(AppError::ValidationFailed(
            "Anexo inválido: suba pelo painel (POST /chat/anexos)".to_string(),
        ));
    }
    let texto = m.text.trim();
    // mensagem só com anexo: o pedido vira "veja o anexo"
    let texto = if texto.is_empty() && !m.attachments.is_empty() {
        if m.attachments.len() == 1 {
            "Veja o anexo."
        } else {
            "Veja os anexos."
        }
    } else {
        texto
    };
    if texto.is_empty() || texto.chars().count() > 20_000 {
        return Err(AppError::ValidationFailed(
            "A mensagem deve ter de 1 a 20000 caracteres".to_string(),
        ));
    }
    let modo = m.mode.as_deref().unwrap_or("chat");
    if !matches!(modo, "chat" | "plan") {
        return Err(AppError::ValidationFailed(
            "'mode' deve ser chat ou plan".to_string(),
        ));
    }
    let usuario = u.map(|Extension(u)| u);
    // Teto de gasto do Vega por usuário (o Bruno começa com teto; o Gabriel ajusta em Auditoria).
    usuarios::checar_limite_do_vega(&state.pool, usuario.as_ref()).await?;
    if sqlx::query("SELECT 1 FROM painel.chat_threads WHERE id = $1")
        .bind(uid)
        .fetch_optional(&state.pool)
        .await?
        .is_none()
    {
        return Err(AppError::NotFound(format!(
            "Conversa '{id}' não encontrada"
        )));
    }

    // Texto visível anterior (o agente só usa na partida a frio) e gasto da conversa, antes desta mensagem.
    let linhas = sqlx::query(
        r#"
        SELECT role, (SELECT string_agg(CASE WHEN b->>'type' = 'attachment' THEN '[anexo ' || (b->>'nome') || ': ' || (b->>'url') || ']' ELSE b->>'text' END, E'\n')
                        FROM jsonb_array_elements(content) b WHERE b->>'type' IN ('text', 'attachment')) AS texto
          FROM painel.chat_messages WHERE thread_id = $1 AND role IN ('user', 'assistant')
         ORDER BY created_at DESC, id DESC LIMIT 40
        "#,
    )
    .bind(uid)
    .fetch_all(&state.pool)
    .await?;
    let mut historico: Vec<Value> = linhas
        .iter()
        .filter_map(|r| {
            let t: Option<String> = r.get("texto");
            t.filter(|t| !t.trim().is_empty())
                .map(|t| json!({ "role": r.get::<String, _>("role"), "text": t.chars().take(20_000).collect::<String>() }))
        })
        .collect();
    historico.reverse();
    let gasto: f64 = sqlx::query_scalar(
        "SELECT coalesce(sum(cost_usd), 0)::float8 FROM painel.llm_usage WHERE thread_id = $1",
    )
    .bind(uid)
    .fetch_one(&state.pool)
    .await?;

    // Quem tem foco (o Bruno: CRM e comercial) avisa o Vega; o texto gravado na conversa continua só o pedido.
    let texto_ao_agente = match usuario.as_ref().and_then(UsuarioDaSessao::foco_para_o_vega) {
        Some(f) => format!(
            "[Contexto do painel] {f}

{texto}"
        ),
        None => texto.to_string(),
    };
    let mut mensagem = json!({ "kind": "user_text", "text": texto_ao_agente });
    if !m.attachments.is_empty() {
        mensagem["attachments"] = json!(m.attachments);
    }
    let mut pedido = json!({
        "thread_id": uid, "message": mensagem, "mode": modo,
        "history": historico, "thread_spent_usd": gasto,
    });
    if let Some(o) = &m.options {
        pedido["options"] = o.clone();
    }
    let resp = chamar_agente(&state, &sessao_do_navegador(&headers), &pedido).await?;

    // A mensagem só é guardada depois que o agente aceitou o turno (recusa por conversa ocupada não deixa lixo).
    sqlx::query(
        "INSERT INTO painel.chat_messages (thread_id, role, content, user_id) VALUES ($1, 'user', $2, $3)",
    )
    .bind(uid)
    .bind({
        let mut blocos = vec![json!({ "type": "text", "text": texto })];
        blocos.extend(m.attachments.iter().map(|a| {
            json!({ "type": "attachment", "url": a.url, "nome": a.nome, "tipo": a.tipo, "tamanho": a.tamanho })
        }));
        Value::Array(blocos)
    })
    .bind(usuario.as_ref().map(|u| u.id))
    .execute(&state.pool)
    .await?;
    sqlx::query("UPDATE painel.chat_threads SET updated_at = now(), title = coalesce(title, left($2, 60)) WHERE id = $1")
        .bind(uid)
        .bind(texto)
        .execute(&state.pool)
        .await?;
    Ok(resposta_sse(repassar(&state, uid, Some(resp), None)))
}

// ---------------------------------------------------------------- clique do usuário
fn quer_sse(h: &HeaderMap) -> bool {
    h.get(header::ACCEPT)
        .and_then(|v| v.to_str().ok())
        .is_some_and(|a| a.contains("text/event-stream"))
}

fn resposta_da_decisao(d: &acoes::Decisao) -> Value {
    let mut v = json!({ "id": d.id, "action_id": d.id, "status": d.status, "tool": d.tool, "result": d.detalhe });
    if let Some(e) = &d.erro {
        v["error"] = json!({ "code": e.code(), "message": e.message() });
    }
    v
}

/// Frase curta do que o painel fez, para o agente (que a trata como dado).
fn detalhe_para_o_agente(d: &acoes::Decisao) -> String {
    let t = |p: &str| {
        d.detalhe
            .pointer(p)
            .and_then(Value::as_str)
            .map(String::from)
    };
    let texto = match d.status {
        "executed" => match (t("/kind"), t("/command_id"), t("/target/agent")) {
            (Some(k), Some(c), Some(a)) => {
                format!("Comando {k} criado (id {c}) para o agente {a}.")
            }
            _ => match (t("/task_status"), t("/project_status")) {
                (Some(_), _) => format!("Tarefa {} cancelada.", t("/task_id").unwrap_or_default()),
                (_, Some(_)) => format!("Projeto {} arquivado.", t("/project").unwrap_or_default()),
                _ => "Ação executada.".to_string(),
            },
        },
        "rejected" => String::new(),
        _ => d.erro.as_ref().map(|e| e.message()).unwrap_or_default(),
    };
    texto.chars().take(1500).collect()
}

/// Depois do clique, avisa o agente (`action_result`). Sem `AGENTE_URL` ou com o agente fora do ar, a decisão
/// continua valendo: o agente a confere em `GET /v1/interno/pending-actions/{id}` quando a conversa seguir.
async fn avisar_agente(
    state: &AppState,
    headers: &HeaderMap,
    d: &acoes::Decisao,
) -> Option<reqwest::Response> {
    let decisao = match d.status {
        "executed" => "approved",
        "rejected" => "rejected",
        "expired" => "expired",
        _ => "failed",
    };
    let mut msg = json!({ "kind": "action_result", "action_id": d.id, "decision": decisao });
    let detalhe = detalhe_para_o_agente(d);
    if !detalhe.is_empty() {
        msg["detail"] = json!(detalhe);
    }
    let pedido = json!({ "thread_id": d.thread_id, "message": msg, "mode": "chat" });
    match chamar_agente(state, &sessao_do_navegador(headers), &pedido).await {
        Ok(r) => Some(r),
        Err(e) => {
            tracing::warn!(
                "agente não recebeu o resultado da ação {}: {}",
                d.id,
                e.message()
            );
            None
        }
    }
}

async fn decidir_e_responder(
    state: AppState,
    headers: HeaderMap,
    id: String,
    aprovar: bool,
) -> Result<Response, AppError> {
    let d = acoes::decidir(&state, id_de(&id, "Ação pendente")?, aprovar).await?;
    let continuacao = avisar_agente(&state, &headers, &d).await;
    let corpo = resposta_da_decisao(&d);
    if quer_sse(&headers) {
        // O navegador recebe o resultado da ação e, em seguida, a continuação da resposta do agente.
        let prefixo = format!("event: action\ndata: {corpo}\n\n");
        return Ok(resposta_sse(repassar(
            &state,
            d.thread_id,
            continuacao,
            Some(prefixo),
        )));
    }
    // Sem SSE: a continuação roda em segundo plano (a resposta do agente é gravada na conversa).
    let encaminhada = continuacao.is_some();
    drop(repassar(&state, d.thread_id, continuacao, None));
    if let Some(e) = d.erro {
        return Err(e);
    }
    let mut corpo = corpo;
    corpo["agent_notified"] = json!(encaminhada);
    Ok(Response::builder()
        .status(StatusCode::OK)
        .header(header::CONTENT_TYPE, "application/json")
        .body(Body::from(corpo.to_string()))
        .expect("resposta json"))
}

async fn aprovar(
    State(state): State<AppState>,
    headers: HeaderMap,
    Path(id): Path<String>,
) -> Result<Response, AppError> {
    decidir_e_responder(state, headers, id, true).await
}

async fn rejeitar(
    State(state): State<AppState>,
    headers: HeaderMap,
    Path(id): Path<String>,
) -> Result<Response, AppError> {
    decidir_e_responder(state, headers, id, false).await
}

#[cfg(test)]
mod testes_do_acumulador {
    use super::*;

    fn sse(nome: &str, dados: Value) -> Vec<u8> {
        format!("event: {nome}\ndata: {dados}\n\n").into_bytes()
    }

    #[test]
    fn junta_texto_ferramentas_e_o_cartao_do_distilla() {
        let mut a = Acumulador::default();
        a.alimentar(&sse("tool_call", json!({"tool_use_id": "t1", "name": "invocar_distilla", "class": "internal_write", "summary": "Distilla (polimento 5x): chat"})));
        a.alimentar(&sse("subagent", json!({"tool_use_id": "t1", "agent": "distilla", "name": "Distilla", "phase": "start", "mode": "polimento", "total_rounds": 5, "summary": "chat"})));
        a.alimentar(&sse("subagent", json!({"tool_use_id": "t1", "agent": "distilla", "name": "Distilla", "phase": "round_start", "round": 1, "summary": "Estrutura e hierarquia"})));
        a.alimentar(&sse("subagent", json!({"tool_use_id": "t1", "agent": "distilla", "name": "Distilla", "phase": "text", "round": 1, "text": "pensando"})));
        // Evento cortado no meio: só conta quando chega o fim do bloco.
        let fim = sse(
            "subagent",
            json!({"tool_use_id": "t1", "agent": "distilla", "name": "Distilla", "phase": "round_done", "round": 1, "summary": "3 achados"}),
        );
        a.alimentar(&fim[..10]);
        a.alimentar(&fim[10..]);
        a.alimentar(&sse("subagent", json!({"tool_use_id": "t1", "agent": "distilla", "name": "Distilla", "phase": "done", "ok": true, "summary": "1 de 1"})));
        a.alimentar(&sse("tool_result", json!({"tool_use_id": "t1", "name": "invocar_distilla", "ok": true, "summary": "Distilla: 1 de 1"})));
        a.alimentar(&sse("text_delta", json!({"text": "Feito."})));

        assert_eq!(a.texto, "Feito.");
        assert_eq!(a.ferramentas.len(), 1);
        assert_eq!(a.ferramentas[0]["ok"], json!(true));
        assert_eq!(a.subagentes.len(), 1);
        let s = &a.subagentes[0];
        assert_eq!(s["mode"], json!("polimento"));
        assert_eq!(s["status"], json!("done"));
        assert_eq!(s["rounds"][0]["summary"], json!("3 achados"));
        // O texto corrido do subagente não entra no cartão gravado.
        assert!(!s.to_string().contains("pensando"));
    }
}

#[cfg(test)]
mod testes_dos_anexos {
    use super::nome_no_storage;

    #[test]
    fn nome_no_storage_limpa_acentos_e_espacos_e_mantem_a_extensao() {
        assert_eq!(
            nome_no_storage("Relatório de vendas.xlsx"),
            "Relat-rio-de-vendas.xlsx"
        );
        assert_eq!(nome_no_storage("../../etc/passwd"), "etc-passwd");
        assert_eq!(nome_no_storage("???"), "arquivo");
        let longo = format!("{}.pdf", "a".repeat(200));
        let n = nome_no_storage(&longo);
        assert_eq!(n.len(), 80);
        assert!(n.ends_with(".pdf"));
    }
}
