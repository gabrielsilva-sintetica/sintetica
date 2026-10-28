use axum::{
    extract::{Path, Query, State},
    http::HeaderMap,
    response::IntoResponse,
    routing::{get, post},
    Json, Router,
};
use chrono::{Duration, Utc};
use serde::{Deserialize, Serialize};
use serde_json::{json, Value};
use sqlx::Row;
use uuid::Uuid;

use a2a_core::TaskPacket;
use crate::{
    audit::gravar_audit_log,
    erro::AppError,
    AppState,
};

pub fn rotas() -> Router<AppState> {
    Router::new()
        .route("/projetos", get(listar_projetos))
        .route("/demandas", get(listar_demandas))
        .route("/tarefas", get(listar_tarefas))
        .route("/tarefas/{id}", get(ver_tarefa))
        .route("/agentes", get(ver_agentes))
        .route("/contas", get(ver_contas))
        .route("/execucoes", get(ver_execucoes))
        .route("/eventos", get(ver_eventos))
        .route("/continuidade", get(buscar_continuidade))
        .route("/custos", get(ver_custos))
        .route("/classificar-e-organizar", post(classificar_e_organizar))
        .route("/rascunhar-packet", post(rascunhar_packet))
        .route("/llm-usage", post(registrar_llm_usage))
        .route("/pending-actions", post(criar_pending_action))
}

pub fn rotas_chat_actions() -> Router<AppState> {
    Router::new()
        .route("/actions/{id}/approve", post(aprovar_acao))
        .route("/actions/{id}/reject", post(rejeitar_acao))
}

fn verificar_chave_interna(headers: &HeaderMap, chave_esperada: &str) -> Result<(), AppError> {
    let chave = headers
        .get("X-Painel-Internal-Key")
        .and_then(|h| h.to_str().ok())
        .ok_or_else(|| AppError::Unauthorized("Chave interna ausente".to_string()))?;

    if chave != chave_esperada {
        return Err(AppError::Forbidden("Chave interna incorreta".to_string()));
    }
    Ok(())
}

// ---------------------------------------------------------------- Ferramentas de Leitura
async fn listar_projetos(
    State(state): State<AppState>,
    headers: HeaderMap,
) -> Result<impl IntoResponse, AppError> {
    verificar_chave_interna(&headers, &state.config.internal_key)?;

    let rows = sqlx::query(
        "SELECT id, slug, name, kind, status, summary FROM painel.projects WHERE status != 'archived'"
    )
    .fetch_all(&state.pool)
    .await
    .map_err(AppError::Database)?;

    let json_rows: Vec<Value> = rows
        .into_iter()
        .map(|r| {
            let id: Uuid = r.get("id");
            let slug: String = r.get("slug");
            let name: String = r.get("name");
            let kind: String = r.get("kind");
            let status: String = r.get("status");
            let summary: Option<String> = r.get("summary");
            json!({
                "id": id,
                "slug": slug,
                "name": name,
                "kind": kind,
                "status": status,
                "summary": summary
            })
        })
        .collect();

    Ok(Json(json_rows))
}

async fn listar_demandas(
    State(state): State<AppState>,
    headers: HeaderMap,
) -> Result<impl IntoResponse, AppError> {
    verificar_chave_interna(&headers, &state.config.internal_key)?;

    let rows = sqlx::query(
        "SELECT id, project_id, title, concept, status, priority FROM painel.demands ORDER BY priority ASC"
    )
    .fetch_all(&state.pool)
    .await
    .map_err(AppError::Database)?;

    let json_rows: Vec<Value> = rows
        .into_iter()
        .map(|r| {
            let id: Uuid = r.get("id");
            let project_id: Uuid = r.get("project_id");
            let title: String = r.get("title");
            let concept: Option<String> = r.get("concept");
            let status: String = r.get("status");
            let priority: i16 = r.get("priority");
            json!({
                "id": id,
                "project_id": project_id,
                "title": title,
                "concept": concept,
                "status": status,
                "priority": priority
            })
        })
        .collect();

    Ok(Json(json_rows))
}

async fn listar_tarefas(
    State(state): State<AppState>,
    headers: HeaderMap,
) -> Result<impl IntoResponse, AppError> {
    verificar_chave_interna(&headers, &state.config.internal_key)?;

    let rows = sqlx::query(
        "SELECT id, project_id, demand_id, title, status, priority, branch, progress FROM painel.tasks ORDER BY priority ASC"
    )
    .fetch_all(&state.pool)
    .await
    .map_err(AppError::Database)?;

    let json_rows: Vec<Value> = rows
        .into_iter()
        .map(|r| {
            let id: Uuid = r.get("id");
            let project_id: Uuid = r.get("project_id");
            let demand_id: Option<Uuid> = r.get("demand_id");
            let title: String = r.get("title");
            let status: String = r.get("status");
            let priority: i16 = r.get("priority");
            let branch: Option<String> = r.get("branch");
            let progress: i16 = r.get("progress");
            json!({
                "id": id,
                "project_id": project_id,
                "demand_id": demand_id,
                "title": title,
                "status": status,
                "priority": priority,
                "branch": branch,
                "progress": progress
            })
        })
        .collect();

    Ok(Json(json_rows))
}

async fn ver_tarefa(
    State(state): State<AppState>,
    headers: HeaderMap,
    Path(id): Path<Uuid>,
) -> Result<impl IntoResponse, AppError> {
    verificar_chave_interna(&headers, &state.config.internal_key)?;

    let row = sqlx::query(
        r#"
        SELECT id, project_id, demand_id, title, description_md, status, priority,
               assignee_agent_id, branch, ref_commit, acceptance, budget_hint, tags, progress
        FROM painel.tasks WHERE id = $1
        "#,
    )
    .bind(id)
    .fetch_optional(&state.pool)
    .await
    .map_err(AppError::Database)?;

    match row {
        Some(r) => {
            let tid: Uuid = r.get("id");
            let project_id: Uuid = r.get("project_id");
            let demand_id: Option<Uuid> = r.get("demand_id");
            let title: String = r.get("title");
            let description_md: Option<String> = r.get("description_md");
            let status: String = r.get("status");
            let priority: i16 = r.get("priority");
            let assignee_agent_id: Option<Uuid> = r.get("assignee_agent_id");
            let branch: Option<String> = r.get("branch");
            let ref_commit: Option<String> = r.get("ref_commit");
            let acceptance: Value = r.get("acceptance");
            let budget_hint: Value = r.get("budget_hint");
            let tags: Vec<String> = r.get("tags");
            let progress: i16 = r.get("progress");

            Ok(Json(json!({
                "id": tid,
                "project_id": project_id,
                "demand_id": demand_id,
                "title": title,
                "description_md": description_md,
                "status": status,
                "priority": priority,
                "assignee_agent_id": assignee_agent_id,
                "branch": branch,
                "ref_commit": ref_commit,
                "acceptance": acceptance,
                "budget_hint": budget_hint,
                "tags": tags,
                "progress": progress
            })))
        }
        None => Err(AppError::NotFound(format!("Tarefa '{}' não encontrada", id))),
    }
}

async fn ver_agentes(
    State(state): State<AppState>,
    headers: HeaderMap,
) -> Result<impl IntoResponse, AppError> {
    verificar_chave_interna(&headers, &state.config.internal_key)?;

    let rows = sqlx::query(
        "SELECT id, slug, kind, display_name, host, status, last_seen_at FROM painel.agents ORDER BY slug"
    )
    .fetch_all(&state.pool)
    .await
    .map_err(AppError::Database)?;

    let json_rows: Vec<Value> = rows
        .into_iter()
        .map(|r| {
            let id: Uuid = r.get("id");
            let slug: String = r.get("slug");
            let kind: String = r.get("kind");
            let display_name: String = r.get("display_name");
            let host: Option<String> = r.get("host");
            let status: String = r.get("status");
            let last_seen_at: Option<chrono::DateTime<chrono::Utc>> = r.get("last_seen_at");
            json!({
                "id": id,
                "slug": slug,
                "kind": kind,
                "display_name": display_name,
                "host": host,
                "status": status,
                "last_seen_at": last_seen_at
            })
        })
        .collect();

    Ok(Json(json_rows))
}

async fn ver_contas(
    State(state): State<AppState>,
    headers: HeaderMap,
) -> Result<impl IntoResponse, AppError> {
    verificar_chave_interna(&headers, &state.config.internal_key)?;

    let rows = sqlx::query(
        "SELECT id, provider, label, tier, state, limit_resets_at, failover_order FROM painel.ai_accounts ORDER BY failover_order"
    )
    .fetch_all(&state.pool)
    .await
    .map_err(AppError::Database)?;

    let json_rows: Vec<Value> = rows
        .into_iter()
        .map(|r| {
            let id: Uuid = r.get("id");
            let provider: String = r.get("provider");
            let label: String = r.get("label");
            let tier: Option<String> = r.get("tier");
            let state: String = r.get("state");
            let limit_resets_at: Option<chrono::DateTime<chrono::Utc>> = r.get("limit_resets_at");
            let failover_order: i16 = r.get("failover_order");
            json!({
                "id": id,
                "provider": provider,
                "label": label,
                "tier": tier,
                "state": state,
                "limit_resets_at": limit_resets_at,
                "failover_order": failover_order
            })
        })
        .collect();

    Ok(Json(json_rows))
}

async fn ver_execucoes(
    State(state): State<AppState>,
    headers: HeaderMap,
) -> Result<impl IntoResponse, AppError> {
    verificar_chave_interna(&headers, &state.config.internal_key)?;

    let rows = sqlx::query(
        r#"
        SELECT id, agent_id, project_id, task_id, tool, host, branch, state, summary, started_at, last_event_at
        FROM painel.runs
        ORDER BY last_event_at DESC NULLS LAST
        LIMIT 50
        "#,
    )
    .fetch_all(&state.pool)
    .await
    .map_err(AppError::Database)?;

    let json_rows: Vec<Value> = rows
        .into_iter()
        .map(|r| {
            let id: Uuid = r.get("id");
            let agent_id: Option<Uuid> = r.get("agent_id");
            let project_id: Option<Uuid> = r.get("project_id");
            let task_id: Option<Uuid> = r.get("task_id");
            let tool: String = r.get("tool");
            let host: Option<String> = r.get("host");
            let branch: Option<String> = r.get("branch");
            let state: String = r.get("state");
            let summary: Option<String> = r.get("summary");
            let started_at: chrono::DateTime<chrono::Utc> = r.get("started_at");
            let last_event_at: Option<chrono::DateTime<chrono::Utc>> = r.get("last_event_at");
            json!({
                "id": id,
                "agent_id": agent_id,
                "project_id": project_id,
                "task_id": task_id,
                "tool": tool,
                "host": host,
                "branch": branch,
                "state": state,
                "summary": summary,
                "started_at": started_at,
                "last_event_at": last_event_at
            })
        })
        .collect();

    Ok(Json(json_rows))
}

async fn ver_eventos(
    State(state): State<AppState>,
    headers: HeaderMap,
) -> Result<impl IntoResponse, AppError> {
    verificar_chave_interna(&headers, &state.config.internal_key)?;

    let rows = sqlx::query(
        r#"
        SELECT seq, id, occurred_at, type, severity, summary, project_id, task_id
        FROM painel.events
        ORDER BY seq DESC
        LIMIT 50
        "#,
    )
    .fetch_all(&state.pool)
    .await
    .map_err(AppError::Database)?;

    let json_rows: Vec<Value> = rows
        .into_iter()
        .map(|r| {
            let seq: i64 = r.get("seq");
            let id: Uuid = r.get("id");
            let occurred_at: chrono::DateTime<chrono::Utc> = r.get("occurred_at");
            let ev_type: String = r.get("type");
            let severity: String = r.get("severity");
            let summary: String = r.get("summary");
            let project_id: Option<Uuid> = r.get("project_id");
            let task_id: Option<Uuid> = r.get("task_id");
            json!({
                "seq": seq,
                "id": id,
                "occurred_at": occurred_at,
                "type": ev_type,
                "severity": severity,
                "summary": summary,
                "project_id": project_id,
                "task_id": task_id
            })
        })
        .collect();

    Ok(Json(json_rows))
}

#[derive(Debug, Serialize, Deserialize)]
pub struct BuscarContinuidadeQuery {
    pub project: Option<String>,
    pub q: Option<String>,
}

async fn buscar_continuidade(
    State(state): State<AppState>,
    headers: HeaderMap,
    Query(_query): Query<BuscarContinuidadeQuery>,
) -> Result<impl IntoResponse, AppError> {
    verificar_chave_interna(&headers, &state.config.internal_key)?;

    let rows = sqlx::query(
        r#"
        SELECT id, repo, path, kind, commit_sha, content_hash, content_md, structured, created_at
        FROM painel.continuity_docs
        ORDER BY created_at DESC
        LIMIT 20
        "#,
    )
    .fetch_all(&state.pool)
    .await
    .map_err(AppError::Database)?;

    let json_rows: Vec<Value> = rows
        .into_iter()
        .map(|r| {
            let id: Uuid = r.get("id");
            let repo: String = r.get("repo");
            let path: String = r.get("path");
            let kind: String = r.get("kind");
            let commit_sha: Option<String> = r.get("commit_sha");
            let content_hash: String = r.get("content_hash");
            let content_md: Option<String> = r.get("content_md");
            let structured: Value = r.get("structured");
            let created_at: chrono::DateTime<chrono::Utc> = r.get("created_at");
            json!({
                "id": id,
                "repo": repo,
                "path": path,
                "kind": kind,
                "commit_sha": commit_sha,
                "content_hash": content_hash,
                "content_md": content_md,
                "structured": structured,
                "created_at": created_at
            })
        })
        .collect();

    Ok(Json(json_rows))
}

async fn ver_custos(
    State(state): State<AppState>,
    headers: HeaderMap,
) -> Result<impl IntoResponse, AppError> {
    verificar_chave_interna(&headers, &state.config.internal_key)?;

    let row = sqlx::query(
        r#"
        SELECT coalesce(sum(cost_usd), 0) as total_usd,
               coalesce(sum(input_tokens), 0) as total_input,
               coalesce(sum(output_tokens), 0) as total_output,
               coalesce(sum(cache_read_tokens), 0) as total_cache_read
        FROM painel.llm_usage
        "#,
    )
    .fetch_one(&state.pool)
    .await
    .map_err(AppError::Database)?;

    let total_usd: bigdecimal::BigDecimal = row.get("total_usd");
    let total_input: i64 = row.get("total_input");
    let total_output: i64 = row.get("total_output");
    let total_cache_read: i64 = row.get("total_cache_read");

    Ok(Json(json!({
        "total_usd": total_usd,
        "total_input_tokens": total_input,
        "total_output_tokens": total_output,
        "total_cache_read_tokens": total_cache_read
    })))
}

// ---------------------------------------------------------------- Escrita Interna
#[derive(Debug, Serialize, Deserialize)]
pub struct ClassificarPayload {
    pub project_slug: Option<String>,
    pub demand_title: Option<String>,
    pub task_title: Option<String>,
    pub task_id: Option<Uuid>,
    pub tags: Option<Vec<String>>,
}

async fn classificar_e_organizar(
    State(state): State<AppState>,
    headers: HeaderMap,
    Json(payload): Json<ClassificarPayload>,
) -> Result<impl IntoResponse, AppError> {
    verificar_chave_interna(&headers, &state.config.internal_key)?;

    if let Some(task_id) = payload.task_id {
        if let Some(tags) = &payload.tags {
            sqlx::query("UPDATE painel.tasks SET tags = $1 WHERE id = $2")
                .bind(tags)
                .bind(task_id)
                .execute(&state.pool)
                .await
                .map_err(AppError::Database)?;
        }
    }

    gravar_audit_log(
        &state.pool,
        "panel_agent",
        "classificar_e_organizar",
        None,
        json!(payload),
    )
    .await
    .ok();

    Ok(Json(json!({ "status": "success", "message": "Classificação aplicada" })))
}

async fn rascunhar_packet(
    State(state): State<AppState>,
    headers: HeaderMap,
    Json(payload): Json<Value>,
) -> Result<impl IntoResponse, AppError> {
    verificar_chave_interna(&headers, &state.config.internal_key)?;

    let packet = TaskPacket::validar_valor_json(&payload)?;

    let p_row = sqlx::query("SELECT id FROM painel.projects WHERE slug = $1")
        .bind(&packet.project)
        .fetch_optional(&state.pool)
        .await
        .map_err(AppError::Database)?;

    let project_id: Uuid = match p_row {
        Some(r) => r.get("id"),
        None => return Err(AppError::NotFound(format!("Projeto '{}' não encontrado", packet.project))),
    };

    let task_row = sqlx::query(
        r#"
        INSERT INTO painel.tasks (project_id, title, status, branch, ref_commit, acceptance, budget_hint, source)
        VALUES ($1, $2, 'ready', $3, $4, $5, $6, 'chat')
        RETURNING id
        "#,
    )
    .bind(project_id)
    .bind(&packet.title)
    .bind(&packet.branch)
    .bind(&packet.ref_commit)
    .bind(serde_json::to_value(&packet.acceptance).unwrap())
    .bind(serde_json::to_value(&packet.budget_hint).unwrap())
    .fetch_one(&state.pool)
    .await
    .map_err(AppError::Database)?;

    let task_id: Uuid = task_row.get("id");

    let packet_row = sqlx::query(
        r#"
        INSERT INTO painel.packets (code, task_id, body, status)
        VALUES ($1, $2, $3, 'draft')
        RETURNING id
        "#,
    )
    .bind(&packet.code)
    .bind(task_id)
    .bind(&payload)
    .fetch_one(&state.pool)
    .await
    .map_err(AppError::Database)?;

    let packet_id: Uuid = packet_row.get("id");

    gravar_audit_log(
        &state.pool,
        "panel_agent",
        "rascunhar_packet",
        Some(&packet.code),
        json!({ "packet_id": packet_id, "task_id": task_id }),
    )
    .await
    .ok();

    Ok(Json(json!({
        "status": "draft",
        "packet_id": packet_id,
        "code": packet.code,
        "task_id": task_id
    })))
}

#[derive(Debug, Serialize, Deserialize)]
pub struct LlmUsagePayload {
    pub thread_id: Option<Uuid>,
    pub task_id: Option<Uuid>,
    pub layer: String,
    pub model: String,
    pub input_tokens: i32,
    pub output_tokens: i32,
    pub cache_write_tokens: Option<i32>,
    pub cache_read_tokens: Option<i32>,
    pub cost_usd: f64,
    pub tool_names: Option<Vec<String>>,
}

async fn registrar_llm_usage(
    State(state): State<AppState>,
    headers: HeaderMap,
    Json(payload): Json<LlmUsagePayload>,
) -> Result<impl IntoResponse, AppError> {
    verificar_chave_interna(&headers, &state.config.internal_key)?;

    let cost_dec = bigdecimal::BigDecimal::try_from(payload.cost_usd)
        .unwrap_or_else(|_| bigdecimal::BigDecimal::from(0));
    let tool_names = payload.tool_names.unwrap_or_default();

    let row = sqlx::query(
        r#"
        INSERT INTO painel.llm_usage
          (thread_id, task_id, layer, model, input_tokens, output_tokens,
           cache_write_tokens, cache_read_tokens, cost_usd, tool_names)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
        RETURNING id
        "#,
    )
    .bind(payload.thread_id)
    .bind(payload.task_id)
    .bind(&payload.layer)
    .bind(&payload.model)
    .bind(payload.input_tokens)
    .bind(payload.output_tokens)
    .bind(payload.cache_write_tokens.unwrap_or(0))
    .bind(payload.cache_read_tokens.unwrap_or(0))
    .bind(cost_dec)
    .bind(&tool_names)
    .fetch_one(&state.pool)
    .await
    .map_err(AppError::Database)?;

    let id: Uuid = row.get("id");
    Ok(Json(json!({ "id": id, "status": "recorded" })))
}

// ---------------------------------------------------------------- Pending Actions & Confirmação
#[derive(Debug, Serialize, Deserialize)]
pub struct PendingActionPayload {
    pub thread_id: Uuid,
    pub tool_name: String,
    pub args: Value,
    pub summary: String,
}

async fn criar_pending_action(
    State(state): State<AppState>,
    headers: HeaderMap,
    Json(payload): Json<PendingActionPayload>,
) -> Result<impl IntoResponse, AppError> {
    verificar_chave_interna(&headers, &state.config.internal_key)?;

    let row = sqlx::query(
        r#"
        INSERT INTO painel.pending_actions (thread_id, tool_name, args, summary, status)
        VALUES ($1, $2, $3, $4, 'pending')
        RETURNING id
        "#,
    )
    .bind(payload.thread_id)
    .bind(&payload.tool_name)
    .bind(&payload.args)
    .bind(&payload.summary)
    .fetch_one(&state.pool)
    .await
    .map_err(AppError::Database)?;

    let id: Uuid = row.get("id");

    gravar_audit_log(
        &state.pool,
        "panel_agent",
        "create_pending_action",
        Some(&payload.tool_name),
        json!({ "pending_action_id": id, "summary": payload.summary }),
    )
    .await
    .ok();

    Ok(Json(json!({
        "id": id,
        "status": "pending",
        "summary": payload.summary,
        "message": "Ação criada, aguardando confirmação humana"
    })))
}

async fn aprovar_acao(
    State(state): State<AppState>,
    Path(id): Path<Uuid>,
) -> Result<impl IntoResponse, AppError> {
    let action_row = sqlx::query(
        r#"
        SELECT id, thread_id, tool_name, args, summary, status, created_at
        FROM painel.pending_actions
        WHERE id = $1
        "#,
    )
    .bind(id)
    .fetch_optional(&state.pool)
    .await
    .map_err(AppError::Database)?;

    let action_row = action_row.ok_or_else(|| AppError::NotFound(format!("Ação pendente '{}' não encontrada", id)))?;

    let status: String = action_row.get("status");
    let created_at: chrono::DateTime<Utc> = action_row.get("created_at");
    let tool_name: String = action_row.get("tool_name");
    let args: Value = action_row.get("args");
    let thread_id: Uuid = action_row.get("thread_id");

    if status != "pending" {
        return Err(AppError::Conflict(format!(
            "Ação não está pendente (estado atual: '{}')",
            status
        )));
    }

    // Expira após 30 minutos
    if Utc::now() - created_at > Duration::minutes(30) {
        sqlx::query("UPDATE painel.pending_actions SET status = 'expired', decided_at = now() WHERE id = $1")
            .bind(id)
            .execute(&state.pool)
            .await
            .ok();
        return Err(AppError::ValidationFailed("Ação expirou (limite de 30 minutos excedido)".to_string()));
    }

    let mut command_id: Option<Uuid> = None;

    if tool_name == "despachar_packet" {
        let code = args.get("code").and_then(|v| v.as_str()).unwrap_or("");
        let target_slug = args.get("target_agent").and_then(|v| v.as_str()).unwrap_or("antigravity");

        let agent_row = sqlx::query("SELECT id FROM painel.agents WHERE slug = $1")
            .bind(target_slug)
            .fetch_optional(&state.pool)
            .await
            .map_err(AppError::Database)?;

        let agent_id: Uuid = match agent_row {
            Some(r) => r.get("id"),
            None => return Err(AppError::NotFound(format!("Agente '{}' não encontrado", target_slug))),
        };

        sqlx::query("UPDATE painel.packets SET status = 'dispatched', dispatched_at = now() WHERE code = $1")
            .bind(code)
            .execute(&state.pool)
            .await
            .ok();

        let cmd_row = sqlx::query(
            r#"
            INSERT INTO painel.commands
              (target_agent_id, kind, payload, status, requires_confirmation, confirmed_at, created_by, thread_id)
            VALUES ($1, 'start_task', $2, 'pending', false, now(), 'human', $3)
            RETURNING id
            "#,
        )
        .bind(agent_id)
        .bind(&args)
        .bind(thread_id)
        .fetch_one(&state.pool)
        .await
        .map_err(AppError::Database)?;

        command_id = Some(cmd_row.get("id"));
    } else if tool_name == "enviar_comando_agente" {
        let target_slug = args.get("target_agent").and_then(|v| v.as_str()).unwrap_or("");
        let kind = args.get("kind").and_then(|v| v.as_str()).unwrap_or("send_message");

        let agent_row = sqlx::query("SELECT id FROM painel.agents WHERE slug = $1")
            .bind(target_slug)
            .fetch_optional(&state.pool)
            .await
            .map_err(AppError::Database)?;

        let agent_id: Uuid = match agent_row {
            Some(r) => r.get("id"),
            None => return Err(AppError::NotFound(format!("Agente '{}' não encontrado", target_slug))),
        };

        let cmd_row = sqlx::query(
            r#"
            INSERT INTO painel.commands
              (target_agent_id, kind, payload, status, requires_confirmation, confirmed_at, created_by, thread_id)
            VALUES ($1, $2, $3, 'pending', false, now(), 'human', $4)
            RETURNING id
            "#,
        )
        .bind(agent_id)
        .bind(kind)
        .bind(&args)
        .bind(thread_id)
        .fetch_one(&state.pool)
        .await
        .map_err(AppError::Database)?;

        command_id = Some(cmd_row.get("id"));
    }

    sqlx::query(
        r#"
        UPDATE painel.pending_actions
        SET status = 'approved', decided_at = now(), result = $2
        WHERE id = $1
        "#,
    )
    .bind(id)
    .bind(json!({ "command_id": command_id }))
    .execute(&state.pool)
    .await
    .map_err(AppError::Database)?;

    gravar_audit_log(
        &state.pool,
        "human",
        "approve_pending_action",
        Some(&tool_name),
        json!({ "action_id": id, "command_id": command_id }),
    )
    .await
    .ok();

    Ok(Json(json!({
        "status": "approved",
        "action_id": id,
        "command_id": command_id,
        "message": "Ação aprovada e executada com sucesso"
    })))
}

async fn rejeitar_acao(
    State(state): State<AppState>,
    Path(id): Path<Uuid>,
) -> Result<impl IntoResponse, AppError> {
    let row = sqlx::query("SELECT id, status FROM painel.pending_actions WHERE id = $1")
        .bind(id)
        .fetch_optional(&state.pool)
        .await
        .map_err(AppError::Database)?;

    let row = row.ok_or_else(|| AppError::NotFound(format!("Ação pendente '{}' não encontrada", id)))?;
    let status: String = row.get("status");

    if status != "pending" {
        return Err(AppError::Conflict(format!(
            "Ação não está pendente (estado atual: '{}')",
            status
        )));
    }

    sqlx::query("UPDATE painel.pending_actions SET status = 'rejected', decided_at = now() WHERE id = $1")
        .bind(id)
        .execute(&state.pool)
        .await
        .map_err(AppError::Database)?;

    gravar_audit_log(
        &state.pool,
        "human",
        "reject_pending_action",
        None,
        json!({ "action_id": id }),
    )
    .await
    .ok();

    Ok(Json(json!({ "status": "rejected", "action_id": id })))
}
