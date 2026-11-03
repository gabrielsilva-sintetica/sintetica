use axum::{
    extract::{Path, Query, State},
    http::StatusCode,
    response::IntoResponse,
    routing::{get, patch, post},
    Json, Router,
};
use chrono::NaiveDate;
use serde::{Deserialize, Serialize};
use serde_json::{json, Value};
use sqlx::Row;
use uuid::Uuid;

use crate::{acoes, audit::gravar_audit_log, erro::AppError, AppState};
use a2a_core::{TaskPacket, TaskStatus};

pub fn rotas() -> Router<AppState> {
    Router::new()
        // Projetos
        .route("/projects", get(listar_projetos).post(criar_projeto))
        .route(
            "/projects/{slug}",
            get(obter_projeto).patch(atualizar_projeto),
        )
        // Demandas
        .route("/demands", get(listar_demandas).post(criar_demanda))
        .route("/demands/{id}", get(obter_demanda).patch(atualizar_demanda))
        // Tarefas
        .route("/tasks", get(listar_tarefas).post(criar_tarefa))
        .route("/tasks/{id}", get(obter_tarefa).patch(atualizar_tarefa))
        .route("/tasks/{id}/move", post(mover_tarefa))
        // Packets
        .route("/packets", get(listar_packets).post(criar_packet))
        .route("/packets/{code}", get(obter_packet))
        .route("/packets/{code}/dispatch", post(despachar_packet))
        .route("/packets/{code}/send", post(mandar_packet))
        .route("/packets/{code}/command", get(ultimo_comando_do_packet))
        // Agentes e contas
        .route("/agents", get(listar_agentes))
        .route("/agents/{slug}", get(obter_agente))
        .route("/accounts", get(listar_contas))
        .route("/accounts/{label}", patch(atualizar_conta))
        // Execuções
        .route("/runs", get(listar_runs))
        .route("/runs/{id}", get(obter_run))
        .route("/runs/{id}/events", get(listar_eventos_do_run))
        // Eventos
        .route("/events", get(listar_eventos))
        // Comandos
        .route("/commands", get(listar_comandos).post(criar_comando))
        .route("/commands/pending", get(listar_comandos_pendentes))
        .route("/commands/{id}/confirm", post(confirmar_comando))
        .route("/commands/{id}/cancel", post(cancelar_comando))
        // Colab
        .route("/colab/jobs", get(listar_colab_jobs))
        .route("/colab/jobs/{id}", get(obter_colab_job))
        // Continuidade
        .route("/continuity", get(listar_continuidade))
        .route("/continuity/{id}", get(obter_continuidade))
        // Conexões (NUNCA devolve valor de segredo, só secret_name)
        .route("/notificacoes", get(listar_notificacoes))
        .route("/notificacoes/{id}", patch(marcar_notificacao))
        .route("/connections", get(listar_conexoes).post(criar_conexao))
        .route("/connections/{slug}", patch(atualizar_conexao))
        .route("/connections/{slug}/check", post(verificar_conexao))
        // Custos e Auditoria
        .route("/usage", get(obter_usage))
        .route("/audit-log", get(listar_audit_log))
}

// ================================================================ Projetos
async fn listar_projetos(State(state): State<AppState>) -> Result<impl IntoResponse, AppError> {
    let rows = sqlx::query(
        "SELECT id, slug, name, kind, status, summary, repo_url, created_at, updated_at FROM painel.projects ORDER BY created_at DESC"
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
            let repo_url: Option<String> = r.get("repo_url");
            let created_at: chrono::DateTime<chrono::Utc> = r.get("created_at");
            let updated_at: chrono::DateTime<chrono::Utc> = r.get("updated_at");
            json!({
                "id": id,
                "slug": slug,
                "name": name,
                "kind": kind,
                "status": status,
                "summary": summary,
                "repo_url": repo_url,
                "created_at": created_at,
                "updated_at": updated_at
            })
        })
        .collect();

    Ok(Json(json_rows))
}

#[derive(Debug, Serialize, Deserialize)]
pub struct CriarProjetoPayload {
    pub slug: String,
    pub name: String,
    pub kind: String,
    pub summary: Option<String>,
    pub repo_url: Option<String>,
}

async fn criar_projeto(
    State(state): State<AppState>,
    Json(payload): Json<CriarProjetoPayload>,
) -> Result<impl IntoResponse, AppError> {
    let row = sqlx::query(
        r#"
        INSERT INTO painel.projects (slug, name, kind, summary, repo_url)
        VALUES ($1, $2, $3, $4, $5)
        RETURNING id
        "#,
    )
    .bind(&payload.slug)
    .bind(&payload.name)
    .bind(&payload.kind)
    .bind(&payload.summary)
    .bind(&payload.repo_url)
    .fetch_one(&state.pool)
    .await
    .map_err(AppError::Database)?;

    let id: Uuid = row.get("id");

    gravar_audit_log(
        &state.pool,
        "human",
        "create_project",
        Some(&payload.slug),
        json!({ "id": id, "name": payload.name }),
    )
    .await
    .ok();

    Ok(Json(
        json!({ "id": id, "slug": payload.slug, "status": "active" }),
    ))
}

async fn obter_projeto(
    State(state): State<AppState>,
    Path(slug): Path<String>,
) -> Result<impl IntoResponse, AppError> {
    let r = sqlx::query(
        "SELECT id, slug, name, kind, status, summary, repo_url, created_at, updated_at FROM painel.projects WHERE slug = $1"
    )
    .bind(&slug)
    .fetch_optional(&state.pool)
    .await
    .map_err(AppError::Database)?;

    match r {
        Some(row) => {
            let id: Uuid = row.get("id");
            let slug: String = row.get("slug");
            let name: String = row.get("name");
            let kind: String = row.get("kind");
            let status: String = row.get("status");
            let summary: Option<String> = row.get("summary");
            let repo_url: Option<String> = row.get("repo_url");
            let created_at: chrono::DateTime<chrono::Utc> = row.get("created_at");
            let updated_at: chrono::DateTime<chrono::Utc> = row.get("updated_at");
            Ok(Json(json!({
                "id": id,
                "slug": slug,
                "name": name,
                "kind": kind,
                "status": status,
                "summary": summary,
                "repo_url": repo_url,
                "created_at": created_at,
                "updated_at": updated_at
            })))
        }
        None => Err(AppError::NotFound(format!(
            "Projeto '{}' não encontrado",
            slug
        ))),
    }
}

#[derive(Debug, Serialize, Deserialize)]
pub struct AtualizarProjetoPayload {
    pub name: Option<String>,
    pub status: Option<String>,
    pub summary: Option<String>,
    pub repo_url: Option<String>,
}

async fn atualizar_projeto(
    State(state): State<AppState>,
    Path(slug): Path<String>,
    Json(payload): Json<AtualizarProjetoPayload>,
) -> Result<impl IntoResponse, AppError> {
    let r = sqlx::query(
        r#"
        UPDATE painel.projects
        SET name = coalesce($2, name),
            status = coalesce($3, status),
            summary = coalesce($4, summary),
            repo_url = coalesce($5, repo_url)
        WHERE slug = $1
        RETURNING id, slug, status
        "#,
    )
    .bind(&slug)
    .bind(&payload.name)
    .bind(&payload.status)
    .bind(&payload.summary)
    .bind(&payload.repo_url)
    .fetch_optional(&state.pool)
    .await
    .map_err(AppError::Database)?;

    match r {
        Some(row) => {
            let id: Uuid = row.get("id");
            let status: String = row.get("status");
            gravar_audit_log(
                &state.pool,
                "human",
                "update_project",
                Some(&slug),
                json!(payload),
            )
            .await
            .ok();
            Ok(Json(json!({ "id": id, "slug": slug, "status": status })))
        }
        None => Err(AppError::NotFound(format!(
            "Projeto '{}' não encontrado",
            slug
        ))),
    }
}

// ================================================================ Demandas
#[derive(Debug, Serialize, Deserialize)]
pub struct DemandsQuery {
    pub project: Option<String>,
}

async fn listar_demandas(
    State(state): State<AppState>,
    Query(query): Query<DemandsQuery>,
) -> Result<impl IntoResponse, AppError> {
    let rows = sqlx::query(
        r#"
        SELECT d.id, d.project_id, p.slug as project_slug, d.title, d.concept,
               d.description_md, d.status, d.priority, d.created_at, d.updated_at
        FROM painel.demands d
        JOIN painel.projects p ON p.id = d.project_id
        WHERE ($1::text IS NULL OR p.slug = $1)
        ORDER BY d.priority ASC, d.created_at DESC
        "#,
    )
    .bind(query.project)
    .fetch_all(&state.pool)
    .await
    .map_err(AppError::Database)?;

    let json_rows: Vec<Value> = rows
        .into_iter()
        .map(|r| {
            let id: Uuid = r.get("id");
            let project_id: Uuid = r.get("project_id");
            let project_slug: String = r.get("project_slug");
            let title: String = r.get("title");
            let concept: Option<String> = r.get("concept");
            let description_md: Option<String> = r.get("description_md");
            let status: String = r.get("status");
            let priority: i16 = r.get("priority");
            let created_at: chrono::DateTime<chrono::Utc> = r.get("created_at");
            let updated_at: chrono::DateTime<chrono::Utc> = r.get("updated_at");
            json!({
                "id": id,
                "project_id": project_id,
                "project_slug": project_slug,
                "title": title,
                "concept": concept,
                "description_md": description_md,
                "status": status,
                "priority": priority,
                "created_at": created_at,
                "updated_at": updated_at
            })
        })
        .collect();

    Ok(Json(json_rows))
}

#[derive(Debug, Serialize, Deserialize)]
pub struct CriarDemandaPayload {
    pub project_slug: String,
    pub title: String,
    pub concept: Option<String>,
    pub description_md: Option<String>,
    pub priority: Option<i16>,
}

async fn criar_demanda(
    State(state): State<AppState>,
    Json(payload): Json<CriarDemandaPayload>,
) -> Result<impl IntoResponse, AppError> {
    let p_row = sqlx::query("SELECT id FROM painel.projects WHERE slug = $1")
        .bind(&payload.project_slug)
        .fetch_optional(&state.pool)
        .await
        .map_err(AppError::Database)?;

    let project_id: Uuid = match p_row {
        Some(r) => r.get("id"),
        None => {
            return Err(AppError::NotFound(format!(
                "Projeto '{}' não encontrado",
                payload.project_slug
            )))
        }
    };

    let row = sqlx::query(
        r#"
        INSERT INTO painel.demands (project_id, title, concept, description_md, priority)
        VALUES ($1, $2, $3, $4, coalesce($5, 3))
        RETURNING id
        "#,
    )
    .bind(project_id)
    .bind(&payload.title)
    .bind(&payload.concept)
    .bind(&payload.description_md)
    .bind(payload.priority)
    .fetch_one(&state.pool)
    .await
    .map_err(AppError::Database)?;

    let id: Uuid = row.get("id");

    gravar_audit_log(
        &state.pool,
        "human",
        "create_demand",
        Some(&payload.title),
        json!({ "id": id, "project": payload.project_slug }),
    )
    .await
    .ok();

    Ok(Json(
        json!({ "id": id, "title": payload.title, "status": "open" }),
    ))
}

async fn obter_demanda(
    State(state): State<AppState>,
    Path(id): Path<Uuid>,
) -> Result<impl IntoResponse, AppError> {
    let r = sqlx::query(
        "SELECT id, project_id, title, concept, description_md, status, priority, created_at, updated_at FROM painel.demands WHERE id = $1"
    )
    .bind(id)
    .fetch_optional(&state.pool)
    .await
    .map_err(AppError::Database)?;

    match r {
        Some(row) => {
            let id: Uuid = row.get("id");
            let project_id: Uuid = row.get("project_id");
            let title: String = row.get("title");
            let concept: Option<String> = row.get("concept");
            let description_md: Option<String> = row.get("description_md");
            let status: String = row.get("status");
            let priority: i16 = row.get("priority");
            let created_at: chrono::DateTime<chrono::Utc> = row.get("created_at");
            let updated_at: chrono::DateTime<chrono::Utc> = row.get("updated_at");
            Ok(Json(json!({
                "id": id,
                "project_id": project_id,
                "title": title,
                "concept": concept,
                "description_md": description_md,
                "status": status,
                "priority": priority,
                "created_at": created_at,
                "updated_at": updated_at
            })))
        }
        None => Err(AppError::NotFound(format!(
            "Demanda '{}' não encontrada",
            id
        ))),
    }
}

#[derive(Debug, Serialize, Deserialize)]
pub struct AtualizarDemandaPayload {
    pub title: Option<String>,
    pub concept: Option<String>,
    pub description_md: Option<String>,
    pub status: Option<String>,
    pub priority: Option<i16>,
}

async fn atualizar_demanda(
    State(state): State<AppState>,
    Path(id): Path<Uuid>,
    Json(payload): Json<AtualizarDemandaPayload>,
) -> Result<impl IntoResponse, AppError> {
    let r = sqlx::query(
        r#"
        UPDATE painel.demands
        SET title = coalesce($2, title),
            concept = coalesce($3, concept),
            description_md = coalesce($4, description_md),
            status = coalesce($5, status),
            priority = coalesce($6, priority)
        WHERE id = $1
        RETURNING id, title, status
        "#,
    )
    .bind(id)
    .bind(&payload.title)
    .bind(&payload.concept)
    .bind(&payload.description_md)
    .bind(&payload.status)
    .bind(payload.priority)
    .fetch_optional(&state.pool)
    .await
    .map_err(AppError::Database)?;

    match r {
        Some(row) => {
            let title: String = row.get("title");
            let status: String = row.get("status");
            gravar_audit_log(
                &state.pool,
                "human",
                "update_demand",
                Some(&id.to_string()),
                json!(payload),
            )
            .await
            .ok();
            Ok(Json(json!({ "id": id, "title": title, "status": status })))
        }
        None => Err(AppError::NotFound(format!(
            "Demanda '{}' não encontrada",
            id
        ))),
    }
}

// ================================================================ Tarefas
#[derive(Debug, Serialize, Deserialize)]
pub struct TasksQuery {
    pub project: Option<String>,
    pub demand_id: Option<Uuid>,
    pub status: Option<String>,
    pub q: Option<String>,
}

async fn listar_tarefas(
    State(state): State<AppState>,
    Query(query): Query<TasksQuery>,
) -> Result<impl IntoResponse, AppError> {
    let rows = sqlx::query(
        r#"
        SELECT t.id, t.project_id, p.slug as project_slug, t.demand_id, t.title,
               t.status, t.priority, t.branch, t.progress, t.created_at, t.updated_at,
               ag.slug AS assignee_slug, t.tags, t.acceptance
        FROM painel.tasks t
        JOIN painel.projects p ON p.id = t.project_id
        LEFT JOIN painel.agents ag ON ag.id = t.assignee_agent_id
        WHERE ($1::text IS NULL OR p.slug = $1)
          AND ($2::uuid IS NULL OR t.demand_id = $2)
          AND ($3::text IS NULL OR t.status = $3)
          AND ($4::text IS NULL OR t.title ILIKE '%' || $4 || '%')
        ORDER BY t.priority ASC, t.created_at DESC
        "#,
    )
    .bind(query.project)
    .bind(query.demand_id)
    .bind(query.status)
    .bind(query.q)
    .fetch_all(&state.pool)
    .await
    .map_err(AppError::Database)?;

    let json_rows: Vec<Value> = rows
        .into_iter()
        .map(|r| {
            let id: Uuid = r.get("id");
            let project_id: Uuid = r.get("project_id");
            let project_slug: String = r.get("project_slug");
            let demand_id: Option<Uuid> = r.get("demand_id");
            let title: String = r.get("title");
            let status: String = r.get("status");
            let priority: i16 = r.get("priority");
            let branch: Option<String> = r.get("branch");
            let progress: i16 = r.get("progress");
            let assignee_slug: Option<String> = r.get("assignee_slug");
            let tags: Vec<String> = r.get("tags");
            let acceptance: Value = r.get("acceptance");
            let created_at: chrono::DateTime<chrono::Utc> = r.get("created_at");
            let updated_at: chrono::DateTime<chrono::Utc> = r.get("updated_at");
            json!({
                "id": id,
                "project_id": project_id,
                "project_slug": project_slug,
                "demand_id": demand_id,
                "title": title,
                "status": status,
                "priority": priority,
                "branch": branch,
                "progress": progress,
                "assignee_slug": assignee_slug,
                "tags": tags,
                "acceptance": acceptance,
                "created_at": created_at,
                "updated_at": updated_at
            })
        })
        .collect();

    Ok(Json(json_rows))
}

#[derive(Debug, Serialize, Deserialize)]
pub struct CriarTarefaPayload {
    pub project_slug: String,
    pub demand_id: Option<Uuid>,
    pub title: String,
    pub description_md: Option<String>,
    pub priority: Option<i16>,
    pub branch: Option<String>,
    pub ref_commit: Option<String>,
    pub acceptance: Option<Value>,
    pub budget_hint: Option<Value>,
    pub tags: Option<Vec<String>>,
}

async fn criar_tarefa(
    State(state): State<AppState>,
    Json(payload): Json<CriarTarefaPayload>,
) -> Result<impl IntoResponse, AppError> {
    let p_row = sqlx::query("SELECT id FROM painel.projects WHERE slug = $1")
        .bind(&payload.project_slug)
        .fetch_optional(&state.pool)
        .await
        .map_err(AppError::Database)?;

    let project_id: Uuid = match p_row {
        Some(r) => r.get("id"),
        None => {
            return Err(AppError::NotFound(format!(
                "Projeto '{}' não encontrado",
                payload.project_slug
            )))
        }
    };

    let acceptance_val = payload.acceptance.unwrap_or_else(|| json!([]));
    let budget_val = payload.budget_hint.unwrap_or_else(|| json!({}));
    let tags_val = payload.tags.unwrap_or_default();

    let row = sqlx::query(
        r#"
        INSERT INTO painel.tasks (project_id, demand_id, title, description_md, priority, branch, ref_commit, acceptance, budget_hint, tags)
        VALUES ($1, $2, $3, $4, coalesce($5, 3), $6, $7, $8, $9, $10)
        RETURNING id
        "#,
    )
    .bind(project_id)
    .bind(payload.demand_id)
    .bind(&payload.title)
    .bind(&payload.description_md)
    .bind(payload.priority)
    .bind(&payload.branch)
    .bind(&payload.ref_commit)
    .bind(acceptance_val)
    .bind(budget_val)
    .bind(&tags_val)
    .fetch_one(&state.pool)
    .await
    .map_err(AppError::Database)?;

    let id: Uuid = row.get("id");

    gravar_audit_log(
        &state.pool,
        "human",
        "create_task",
        Some(&payload.title),
        json!({ "id": id, "project": payload.project_slug }),
    )
    .await
    .ok();

    Ok(Json(
        json!({ "id": id, "title": payload.title, "status": "backlog" }),
    ))
}

async fn obter_tarefa(
    State(state): State<AppState>,
    Path(id): Path<Uuid>,
) -> Result<impl IntoResponse, AppError> {
    let r = sqlx::query(
        r#"
        SELECT t.id, t.project_id, t.demand_id, t.parent_id, t.title, t.description_md, t.status, t.priority,
               t.assignee_agent_id, ag.slug AS assignee_slug, t.branch, t.ref_commit, t.acceptance, t.budget_hint, t.tags, t.progress,
               t.created_at, t.updated_at, t.started_at, t.completed_at
        FROM painel.tasks t
        LEFT JOIN painel.agents ag ON ag.id = t.assignee_agent_id
        WHERE t.id = $1
        "#,
    )
    .bind(id)
    .fetch_optional(&state.pool)
    .await
    .map_err(AppError::Database)?;

    match r {
        Some(row) => {
            let id: Uuid = row.get("id");
            let project_id: Uuid = row.get("project_id");
            let demand_id: Option<Uuid> = row.get("demand_id");
            let title: String = row.get("title");
            let description_md: Option<String> = row.get("description_md");
            let status: String = row.get("status");
            let priority: i16 = row.get("priority");
            let assignee_agent_id: Option<Uuid> = row.get("assignee_agent_id");
            let assignee_slug: Option<String> = row.get("assignee_slug");
            let branch: Option<String> = row.get("branch");
            let ref_commit: Option<String> = row.get("ref_commit");
            let acceptance: Value = row.get("acceptance");
            let budget_hint: Value = row.get("budget_hint");
            let tags: Vec<String> = row.get("tags");
            let progress: i16 = row.get("progress");
            let created_at: chrono::DateTime<chrono::Utc> = row.get("created_at");
            let updated_at: chrono::DateTime<chrono::Utc> = row.get("updated_at");

            Ok(Json(json!({
                "id": id,
                "project_id": project_id,
                "demand_id": demand_id,
                "title": title,
                "description_md": description_md,
                "status": status,
                "priority": priority,
                "assignee_agent_id": assignee_agent_id,
                "assignee_slug": assignee_slug,
                "branch": branch,
                "ref_commit": ref_commit,
                "acceptance": acceptance,
                "budget_hint": budget_hint,
                "tags": tags,
                "progress": progress,
                "created_at": created_at,
                "updated_at": updated_at
            })))
        }
        None => Err(AppError::NotFound(format!(
            "Tarefa '{}' não encontrada",
            id
        ))),
    }
}

#[derive(Debug, Serialize, Deserialize)]
pub struct AtualizarTarefaPayload {
    pub title: Option<String>,
    pub description_md: Option<String>,
    pub priority: Option<i16>,
    pub progress: Option<i16>,
    pub branch: Option<String>,
    pub ref_commit: Option<String>,
}

async fn atualizar_tarefa(
    State(state): State<AppState>,
    Path(id): Path<Uuid>,
    Json(payload): Json<AtualizarTarefaPayload>,
) -> Result<impl IntoResponse, AppError> {
    let r = sqlx::query(
        r#"
        UPDATE painel.tasks
        SET title = coalesce($2, title),
            description_md = coalesce($3, description_md),
            priority = coalesce($4, priority),
            progress = coalesce($5, progress),
            branch = coalesce($6, branch),
            ref_commit = coalesce($7, ref_commit)
        WHERE id = $1
        RETURNING id, title, status, progress
        "#,
    )
    .bind(id)
    .bind(&payload.title)
    .bind(&payload.description_md)
    .bind(payload.priority)
    .bind(payload.progress)
    .bind(&payload.branch)
    .bind(&payload.ref_commit)
    .fetch_optional(&state.pool)
    .await
    .map_err(AppError::Database)?;

    match r {
        Some(row) => {
            let title: String = row.get("title");
            let status: String = row.get("status");
            let progress: i16 = row.get("progress");
            gravar_audit_log(
                &state.pool,
                "human",
                "update_task",
                Some(&id.to_string()),
                json!(payload),
            )
            .await
            .ok();
            Ok(Json(
                json!({ "id": id, "title": title, "status": status, "progress": progress }),
            ))
        }
        None => Err(AppError::NotFound(format!(
            "Tarefa '{}' não encontrada",
            id
        ))),
    }
}

#[derive(Debug, Serialize, Deserialize)]
pub struct MoverTarefaPayload {
    pub status: String,
    pub demand_id: Option<Uuid>,
    pub priority: Option<i16>,
    /// O clique de confirmação da interface. Só pesa quando o piloto automático está desligado
    /// (`PAINEL_AUTOAPROVAR=nenhum`): sem `confirmed: true` a rota não move e devolve a confirmação pendente.
    pub confirmed: Option<bool>,
}

async fn mover_tarefa(
    State(state): State<AppState>,
    Path(id): Path<Uuid>,
    Json(payload): Json<MoverTarefaPayload>,
) -> Result<impl IntoResponse, AppError> {
    let task_row = sqlx::query("SELECT id, status FROM painel.tasks WHERE id = $1")
        .bind(id)
        .fetch_optional(&state.pool)
        .await
        .map_err(AppError::Database)?;

    let task_row =
        task_row.ok_or_else(|| AppError::NotFound(format!("Tarefa '{}' não encontrada", id)))?;
    let db_status: String = task_row.get("status");

    let atual: TaskStatus = db_status.parse()?;
    let novo: TaskStatus = payload.status.parse()?;
    atual.transition_to(novo)?;

    // Piloto automático ligado (padrão `*`): aplica direto, como sempre. Desligado (`nenhum`): a mudança de estado espera o
    // clique da pessoa e a resposta é a confirmação pendente (HTTP 202); a interface reenvia com `confirmed: true`.
    if !state.config.autoaprova("mover_tarefa") && payload.confirmed != Some(true) {
        return Ok((
            StatusCode::ACCEPTED,
            Json(json!({
                "id": id,
                "status": atual.as_str(),
                "pending_confirmation": true,
                "confirmation": {
                    "tool": "mover_tarefa",
                    "task_id": id,
                    "from": atual.as_str(),
                    "to": novo.as_str(),
                    "message": format!("Mover a tarefa de {} para {}? Reenvie com confirmed=true para aplicar.", atual.as_str(), novo.as_str()),
                }
            })),
        ));
    }

    let row = sqlx::query(
        r#"
        UPDATE painel.tasks
        SET status = $2,
            demand_id = coalesce($3, demand_id),
            priority = coalesce($4, priority)
        WHERE id = $1
        RETURNING id, status, demand_id, priority
        "#,
    )
    .bind(id)
    .bind(novo.as_str())
    .bind(payload.demand_id)
    .bind(payload.priority)
    .fetch_one(&state.pool)
    .await
    .map_err(AppError::Database)?;

    let status_res: String = row.get("status");
    let demand_id_res: Option<Uuid> = row.get("demand_id");
    let priority_res: i16 = row.get("priority");

    gravar_audit_log(
        &state.pool,
        "human",
        "move_task",
        Some(&id.to_string()),
        json!({ "de": atual.as_str(), "para": novo.as_str() }),
    )
    .await
    .ok();

    Ok((
        StatusCode::OK,
        Json(json!({
            "id": id,
            "status": status_res,
            "demand_id": demand_id_res,
            "priority": priority_res
        })),
    ))
}

// ================================================================ Packets
async fn listar_packets(State(state): State<AppState>) -> Result<impl IntoResponse, AppError> {
    let rows = sqlx::query(
        "SELECT id, code, task_id, status, assignee_agent_id, created_at, dispatched_at, claimed_at, completed_at FROM painel.packets ORDER BY created_at DESC"
    )
    .fetch_all(&state.pool)
    .await
    .map_err(AppError::Database)?;

    let json_rows: Vec<Value> = rows
        .into_iter()
        .map(|r| {
            let id: Uuid = r.get("id");
            let code: String = r.get("code");
            let task_id: Uuid = r.get("task_id");
            let status: String = r.get("status");
            let assignee_agent_id: Option<Uuid> = r.get("assignee_agent_id");
            let created_at: chrono::DateTime<chrono::Utc> = r.get("created_at");
            let dispatched_at: Option<chrono::DateTime<chrono::Utc>> = r.get("dispatched_at");
            let claimed_at: Option<chrono::DateTime<chrono::Utc>> = r.get("claimed_at");
            let completed_at: Option<chrono::DateTime<chrono::Utc>> = r.get("completed_at");
            json!({
                "id": id,
                "code": code,
                "task_id": task_id,
                "status": status,
                "assignee_agent_id": assignee_agent_id,
                "created_at": created_at,
                "dispatched_at": dispatched_at,
                "claimed_at": claimed_at,
                "completed_at": completed_at
            })
        })
        .collect();

    Ok(Json(json_rows))
}

async fn criar_packet(
    State(state): State<AppState>,
    Json(payload): Json<Value>,
) -> Result<impl IntoResponse, AppError> {
    let packet = TaskPacket::validar_valor_json(&payload)?;

    let p_row = sqlx::query("SELECT id FROM painel.projects WHERE slug = $1")
        .bind(&packet.project)
        .fetch_optional(&state.pool)
        .await
        .map_err(AppError::Database)?;

    let project_id: Uuid = match p_row {
        Some(r) => r.get("id"),
        None => {
            return Err(AppError::NotFound(format!(
                "Projeto '{}' não encontrado",
                packet.project
            )))
        }
    };

    let task_row = sqlx::query(
        r#"
        INSERT INTO painel.tasks (project_id, title, status, branch, ref_commit, acceptance, budget_hint, source)
        VALUES ($1, $2, 'ready', $3, $4, $5, $6, 'packet')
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
        "human",
        "create_packet",
        Some(&packet.code),
        json!({ "packet_id": packet_id, "task_id": task_id }),
    )
    .await
    .ok();

    Ok(Json(
        json!({ "id": packet_id, "code": packet.code, "status": "draft" }),
    ))
}

async fn obter_packet(
    State(state): State<AppState>,
    Path(code): Path<String>,
) -> Result<impl IntoResponse, AppError> {
    let r = sqlx::query(
        "SELECT id, code, task_id, body, status, evidence, created_at, dispatched_at, claimed_at, completed_at FROM painel.packets WHERE code = $1"
    )
    .bind(&code)
    .fetch_optional(&state.pool)
    .await
    .map_err(AppError::Database)?;

    match r {
        Some(row) => {
            let id: Uuid = row.get("id");
            let code: String = row.get("code");
            let task_id: Uuid = row.get("task_id");
            let body: Value = row.get("body");
            let status: String = row.get("status");
            let evidence: Option<Value> = row.get("evidence");
            let created_at: chrono::DateTime<chrono::Utc> = row.get("created_at");
            let dispatched_at: Option<chrono::DateTime<chrono::Utc>> = row.get("dispatched_at");
            let claimed_at: Option<chrono::DateTime<chrono::Utc>> = row.get("claimed_at");
            let completed_at: Option<chrono::DateTime<chrono::Utc>> = row.get("completed_at");
            Ok(Json(json!({
                "id": id,
                "code": code,
                "task_id": task_id,
                "body": body,
                "status": status,
                "evidence": evidence,
                "created_at": created_at,
                "dispatched_at": dispatched_at,
                "claimed_at": claimed_at,
                "completed_at": completed_at
            })))
        }
        None => Err(AppError::NotFound(format!(
            "Packet '{}' não encontrado",
            code
        ))),
    }
}

/// Despacho pela interface: o mesmo caminho do clique de `despachar_packet` no chat (`acoes.rs`), sem confirmação
/// extra porque o próprio clique do usuário é a decisão. Comando `start_task { packet_code }` (ou `delegate_cursor`).
async fn despachar_packet(
    State(state): State<AppState>,
    Path(code): Path<String>,
) -> Result<impl IntoResponse, AppError> {
    let origem = acoes::Origem {
        created_by: "human",
        thread_id: None,
    };
    let mut tx = state.pool.begin().await?;
    let r = acoes::despachar_packet(&mut tx, origem, &code, None).await?;
    gravar_audit_log_tx(
        &mut tx,
        "dispatch_packet",
        &code,
        json!({ "command_id": r["command_id"] }),
    )
    .await?;
    tx.commit().await?;
    Ok(Json(
        json!({ "status": "dispatched", "code": code, "command_id": r["command_id"], "target": r["target"] }),
    ))
}

#[derive(Debug, Deserialize)]
struct MandarPacket {
    /// `cursor` ou `colab`.
    to: String,
}

/// Botões "Mandar para o Cursor" / "Rodar no Colab": o clique é a decisão, sem confirmação extra.
async fn mandar_packet(
    State(state): State<AppState>,
    Path(code): Path<String>,
    Json(body): Json<MandarPacket>,
) -> Result<impl IntoResponse, AppError> {
    let origem = acoes::Origem {
        created_by: "human",
        thread_id: None,
    };
    let mut tx = state.pool.begin().await?;
    let r = acoes::mandar_packet(&mut tx, origem, &code, body.to.trim()).await?;
    gravar_audit_log_tx(
        &mut tx,
        "send_packet",
        &code,
        json!({ "command_id": r["command_id"], "to": body.to }),
    )
    .await?;
    tx.commit().await?;
    Ok(Json(
        json!({ "status": "dispatched", "code": code, "to": body.to, "command_id": r["command_id"], "target": r["target"] }),
    ))
}

/// O último envio do packet (`delegate_cursor` ou `start_task`) e como ele terminou: os botões acompanham por aqui
/// se o Grok recebeu, se o agente começou ou se falhou (com o motivo que o Grok gravou em `result.error`).
/// `packet_status` vai junto: o Grok pode deixar o comando em `acked` e só reivindicar o packet (`claimed`).
async fn ultimo_comando_do_packet(
    State(state): State<AppState>,
    Path(code): Path<String>,
) -> Result<impl IntoResponse, AppError> {
    let r = sqlx::query(
        r#"
        SELECT c.id, c.seq, c.kind, c.target_tool, c.status, c.result, c.created_at, c.acked_at, c.finished_at,
               p.status AS packet_status
          FROM painel.commands c
          LEFT JOIN painel.packets p ON p.code = $1
         WHERE c.payload->>'packet_code' = $1 AND c.kind IN ('delegate_cursor', 'start_task')
         ORDER BY c.seq DESC
         LIMIT 1
        "#,
    )
    .bind(&code)
    .fetch_optional(&state.pool)
    .await?;
    let Some(r) = r else {
        return Ok(Json(json!({ "command": null })));
    };
    let result: Option<Value> = r.get("result");
    let erro = result
        .as_ref()
        .and_then(|v| v.get("error"))
        .and_then(Value::as_str)
        .map(String::from);
    Ok(Json(json!({ "command": {
        "id": r.get::<Uuid, _>("id"),
        "seq": r.get::<i64, _>("seq"),
        "kind": r.get::<String, _>("kind"),
        "tool": r.get::<Option<String>, _>("target_tool"),
        "status": r.get::<String, _>("status"),
        "error": erro,
        "created_at": r.get::<chrono::DateTime<chrono::Utc>, _>("created_at"),
        "acked_at": r.get::<Option<chrono::DateTime<chrono::Utc>>, _>("acked_at"),
        "finished_at": r.get::<Option<chrono::DateTime<chrono::Utc>>, _>("finished_at"),
        "packet_status": r.get::<Option<String>, _>("packet_status"),
    }})))
}

async fn gravar_audit_log_tx(
    tx: &mut sqlx::Transaction<'_, sqlx::Postgres>,
    acao: &str,
    alvo: &str,
    dados: Value,
) -> Result<(), AppError> {
    sqlx::query(
        "INSERT INTO painel.audit_log (actor, action, target, data) VALUES ('human', $1, $2, $3)",
    )
    .bind(acao)
    .bind(alvo)
    .bind(dados)
    .execute(&mut **tx)
    .await?;
    Ok(())
}

// ================================================================ Agentes e Contas
async fn listar_agentes(State(state): State<AppState>) -> Result<impl IntoResponse, AppError> {
    let rows = sqlx::query(
        "SELECT id, slug, kind, display_name, host, status, last_seen_at, capabilities FROM painel.agents ORDER BY slug"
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
            let capabilities: Value = r.get("capabilities");
            json!({
                "id": id,
                "slug": slug,
                "kind": kind,
                "display_name": display_name,
                "host": host,
                "status": status,
                "last_seen_at": last_seen_at,
                "capabilities": capabilities
            })
        })
        .collect();

    Ok(Json(json_rows))
}

async fn obter_agente(
    State(state): State<AppState>,
    Path(slug): Path<String>,
) -> Result<impl IntoResponse, AppError> {
    let r = sqlx::query(
        "SELECT id, slug, kind, display_name, host, status, last_seen_at, capabilities FROM painel.agents WHERE slug = $1"
    )
    .bind(&slug)
    .fetch_optional(&state.pool)
    .await
    .map_err(AppError::Database)?;

    match r {
        Some(row) => {
            let id: Uuid = row.get("id");
            let slug: String = row.get("slug");
            let kind: String = row.get("kind");
            let display_name: String = row.get("display_name");
            let host: Option<String> = row.get("host");
            let status: String = row.get("status");
            let last_seen_at: Option<chrono::DateTime<chrono::Utc>> = row.get("last_seen_at");
            let capabilities: Value = row.get("capabilities");
            Ok(Json(json!({
                "id": id,
                "slug": slug,
                "kind": kind,
                "display_name": display_name,
                "host": host,
                "status": status,
                "last_seen_at": last_seen_at,
                "capabilities": capabilities
            })))
        }
        None => Err(AppError::NotFound(format!(
            "Agente '{}' não encontrado",
            slug
        ))),
    }
}

async fn listar_contas(State(state): State<AppState>) -> Result<impl IntoResponse, AppError> {
    let rows = sqlx::query(
        "SELECT id, provider, label, tier, state, limit_resets_at, failover_order, notes FROM painel.ai_accounts WHERE tipo IS DISTINCT FROM 'api_modelo' ORDER BY failover_order"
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
            let notes: Option<String> = r.get("notes");
            json!({
                "id": id,
                "provider": provider,
                "label": label,
                "tier": tier,
                "state": state,
                "limit_resets_at": limit_resets_at,
                "failover_order": failover_order,
                "notes": notes
            })
        })
        .collect();

    Ok(Json(json_rows))
}

#[derive(Debug, Serialize, Deserialize)]
pub struct AtualizarContaPayload {
    pub state: Option<String>,
    pub limit_resets_at: Option<chrono::DateTime<chrono::Utc>>,
    pub failover_order: Option<i16>,
    pub notes: Option<String>,
}

async fn atualizar_conta(
    State(state): State<AppState>,
    Path(label): Path<String>,
    Json(payload): Json<AtualizarContaPayload>,
) -> Result<impl IntoResponse, AppError> {
    let r = sqlx::query(
        r#"
        UPDATE painel.ai_accounts
        SET state = coalesce($2, state),
            limit_resets_at = coalesce($3, limit_resets_at),
            failover_order = coalesce($4, failover_order),
            notes = coalesce($5, notes)
        WHERE label = $1
        RETURNING id, label, state, limit_resets_at
        "#,
    )
    .bind(&label)
    .bind(&payload.state)
    .bind(payload.limit_resets_at)
    .bind(payload.failover_order)
    .bind(&payload.notes)
    .fetch_optional(&state.pool)
    .await
    .map_err(AppError::Database)?;

    match r {
        Some(row) => {
            let id: Uuid = row.get("id");
            let state_res: String = row.get("state");
            let limit_resets_at: Option<chrono::DateTime<chrono::Utc>> = row.get("limit_resets_at");
            gravar_audit_log(
                &state.pool,
                "human",
                "update_account",
                Some(&label),
                json!(payload),
            )
            .await
            .ok();
            Ok(Json(json!({
                "id": id,
                "label": label,
                "state": state_res,
                "limit_resets_at": limit_resets_at
            })))
        }
        None => Err(AppError::NotFound(format!(
            "Conta '{}' não encontrada",
            label
        ))),
    }
}

// ================================================================ Execuções & Eventos
async fn listar_runs(State(state): State<AppState>) -> Result<impl IntoResponse, AppError> {
    let rows = sqlx::query(
        "SELECT id, agent_id, project_id, task_id, tool, host, branch, state, summary, started_at, last_event_at, ended_at FROM painel.runs ORDER BY last_event_at DESC NULLS LAST LIMIT 100"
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
            let ended_at: Option<chrono::DateTime<chrono::Utc>> = r.get("ended_at");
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
                "last_event_at": last_event_at,
                "ended_at": ended_at
            })
        })
        .collect();

    Ok(Json(json_rows))
}

async fn obter_run(
    State(state): State<AppState>,
    Path(id): Path<Uuid>,
) -> Result<impl IntoResponse, AppError> {
    let r = sqlx::query(
        "SELECT id, agent_id, project_id, task_id, tool, host, branch, state, summary, started_at, last_event_at, ended_at FROM painel.runs WHERE id = $1"
    )
    .bind(id)
    .fetch_optional(&state.pool)
    .await
    .map_err(AppError::Database)?;

    match r {
        Some(row) => {
            let id: Uuid = row.get("id");
            let agent_id: Option<Uuid> = row.get("agent_id");
            let project_id: Option<Uuid> = row.get("project_id");
            let task_id: Option<Uuid> = row.get("task_id");
            let tool: String = row.get("tool");
            let host: Option<String> = row.get("host");
            let branch: Option<String> = row.get("branch");
            let state: String = row.get("state");
            let summary: Option<String> = row.get("summary");
            let started_at: chrono::DateTime<chrono::Utc> = row.get("started_at");
            let last_event_at: Option<chrono::DateTime<chrono::Utc>> = row.get("last_event_at");
            let ended_at: Option<chrono::DateTime<chrono::Utc>> = row.get("ended_at");
            Ok(Json(json!({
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
                "last_event_at": last_event_at,
                "ended_at": ended_at
            })))
        }
        None => Err(AppError::NotFound(format!(
            "Execução '{}' não encontrada",
            id
        ))),
    }
}

async fn listar_eventos_do_run(
    State(state): State<AppState>,
    Path(id): Path<Uuid>,
) -> Result<impl IntoResponse, AppError> {
    let rows = sqlx::query(
        "SELECT seq, id, occurred_at, type, severity, summary, data FROM painel.events WHERE run_id = $1 ORDER BY seq ASC"
    )
    .bind(id)
    .fetch_all(&state.pool)
    .await
    .map_err(AppError::Database)?;

    let json_rows: Vec<Value> = rows
        .into_iter()
        .map(|r| {
            let seq: i64 = r.get("seq");
            let eid: Uuid = r.get("id");
            let occurred_at: chrono::DateTime<chrono::Utc> = r.get("occurred_at");
            let ev_type: String = r.get("type");
            let severity: String = r.get("severity");
            let summary: String = r.get("summary");
            let data: Value = r.get("data");
            json!({
                "seq": seq,
                "id": eid,
                "occurred_at": occurred_at,
                "type": ev_type,
                "severity": severity,
                "summary": summary,
                "data": data
            })
        })
        .collect();

    Ok(Json(json_rows))
}

#[derive(Debug, Serialize, Deserialize)]
pub struct EventsQuery {
    pub project_slug: Option<String>,
    pub after_seq: Option<i64>,
    pub limit: Option<i64>,
}

async fn listar_eventos(
    State(state): State<AppState>,
    Query(query): Query<EventsQuery>,
) -> Result<impl IntoResponse, AppError> {
    let after_seq = query.after_seq.unwrap_or(0);
    let limit = query.limit.unwrap_or(50).min(200);

    let rows = sqlx::query(
        r#"
        SELECT e.seq, e.id, e.occurred_at, e.type, e.severity, e.summary, e.data, e.run_id, e.task_id
        FROM painel.events e
        WHERE e.seq > $1
        ORDER BY e.seq ASC
        LIMIT $2
        "#,
    )
    .bind(after_seq)
    .bind(limit)
    .fetch_all(&state.pool)
    .await
    .map_err(AppError::Database)?;

    let json_rows: Vec<Value> = rows
        .into_iter()
        .map(|r| {
            let seq: i64 = r.get("seq");
            let eid: Uuid = r.get("id");
            let occurred_at: chrono::DateTime<chrono::Utc> = r.get("occurred_at");
            let ev_type: String = r.get("type");
            let severity: String = r.get("severity");
            let summary: String = r.get("summary");
            let data: Value = r.get("data");
            let run_id: Option<Uuid> = r.get("run_id");
            let task_id: Option<Uuid> = r.get("task_id");
            json!({
                "seq": seq,
                "id": eid,
                "occurred_at": occurred_at,
                "type": ev_type,
                "severity": severity,
                "summary": summary,
                "data": data,
                "run_id": run_id,
                "task_id": task_id
            })
        })
        .collect();

    Ok(Json(json_rows))
}

// ================================================================ Comandos
async fn listar_comandos(State(state): State<AppState>) -> Result<impl IntoResponse, AppError> {
    let rows = sqlx::query(
        "SELECT id, seq, target_agent_id, kind, status, payload, created_by, created_at, delivered_at, finished_at FROM painel.commands ORDER BY seq DESC LIMIT 50"
    )
    .fetch_all(&state.pool)
    .await
    .map_err(AppError::Database)?;

    let json_rows: Vec<Value> = rows
        .into_iter()
        .map(|r| {
            let id: Uuid = r.get("id");
            let seq: i64 = r.get("seq");
            let target_agent_id: Uuid = r.get("target_agent_id");
            let kind: String = r.get("kind");
            let status: String = r.get("status");
            let payload: Value = r.get("payload");
            let created_by: String = r.get("created_by");
            let created_at: chrono::DateTime<chrono::Utc> = r.get("created_at");
            let delivered_at: Option<chrono::DateTime<chrono::Utc>> = r.get("delivered_at");
            let finished_at: Option<chrono::DateTime<chrono::Utc>> = r.get("finished_at");
            json!({
                "id": id,
                "seq": seq,
                "target_agent_id": target_agent_id,
                "kind": kind,
                "status": status,
                "payload": payload,
                "created_by": created_by,
                "created_at": created_at,
                "delivered_at": delivered_at,
                "finished_at": finished_at
            })
        })
        .collect();

    Ok(Json(json_rows))
}

/// Comandos que esperam a confirmação da pessoa (`status = awaiting_confirmation`), os mais antigos primeiro.
async fn listar_comandos_pendentes(
    State(state): State<AppState>,
) -> Result<impl IntoResponse, AppError> {
    let rows = sqlx::query(
        r#"
        SELECT c.id, c.seq, c.target_agent_id, a.slug AS target_agent_slug, c.target_tool, c.kind, c.status, c.payload,
               c.requires_confirmation, c.created_by, c.thread_id, c.created_at, c.expires_at
          FROM painel.commands c
          JOIN painel.agents a ON a.id = c.target_agent_id
         WHERE c.status = 'awaiting_confirmation'
           AND (c.expires_at IS NULL OR c.expires_at > now())
         ORDER BY c.seq ASC
         LIMIT 200
        "#,
    )
    .fetch_all(&state.pool)
    .await
    .map_err(AppError::Database)?;

    let json_rows: Vec<Value> = rows
        .into_iter()
        .map(|r| {
            let id: Uuid = r.get("id");
            let seq: i64 = r.get("seq");
            let target_agent_id: Uuid = r.get("target_agent_id");
            let target_agent_slug: String = r.get("target_agent_slug");
            let target_tool: Option<String> = r.get("target_tool");
            let kind: String = r.get("kind");
            let status: String = r.get("status");
            let payload: Value = r.get("payload");
            let requires_confirmation: bool = r.get("requires_confirmation");
            let created_by: String = r.get("created_by");
            let thread_id: Option<Uuid> = r.get("thread_id");
            let created_at: chrono::DateTime<chrono::Utc> = r.get("created_at");
            let expires_at: Option<chrono::DateTime<chrono::Utc>> = r.get("expires_at");
            json!({
                "id": id,
                "seq": seq,
                "target_agent_id": target_agent_id,
                "target_agent_slug": target_agent_slug,
                "target_tool": target_tool,
                "kind": kind,
                "status": status,
                "payload": payload,
                "requires_confirmation": requires_confirmation,
                "created_by": created_by,
                "thread_id": thread_id,
                "created_at": created_at,
                "expires_at": expires_at
            })
        })
        .collect();

    Ok(Json(json_rows))
}

#[derive(Debug, Serialize, Deserialize)]
pub struct CriarComandoPayload {
    pub target_agent_slug: String,
    pub kind: String,
    pub payload: Value,
    pub requires_confirmation: Option<bool>,
}

async fn criar_comando(
    State(state): State<AppState>,
    Json(payload): Json<CriarComandoPayload>,
) -> Result<impl IntoResponse, AppError> {
    let a_row = sqlx::query("SELECT id FROM painel.agents WHERE slug = $1")
        .bind(&payload.target_agent_slug)
        .fetch_optional(&state.pool)
        .await
        .map_err(AppError::Database)?;

    let agent_id: Uuid = match a_row {
        Some(r) => r.get("id"),
        None => {
            return Err(AppError::NotFound(format!(
                "Agente '{}' não encontrado",
                payload.target_agent_slug
            )))
        }
    };

    let req_conf = payload.requires_confirmation.unwrap_or(false);
    let status = if req_conf {
        "awaiting_confirmation"
    } else {
        "pending"
    };

    let row = sqlx::query(
        r#"
        INSERT INTO painel.commands (target_agent_id, kind, payload, status, requires_confirmation, created_by)
        VALUES ($1, $2, $3, $4, $5, 'human')
        RETURNING id
        "#,
    )
    .bind(agent_id)
    .bind(&payload.kind)
    .bind(&payload.payload)
    .bind(status)
    .bind(req_conf)
    .fetch_one(&state.pool)
    .await
    .map_err(AppError::Database)?;

    let id: Uuid = row.get("id");

    gravar_audit_log(
        &state.pool,
        "human",
        "create_command",
        Some(&payload.target_agent_slug),
        json!({ "id": id, "kind": payload.kind }),
    )
    .await
    .ok();

    Ok(Json(json!({ "id": id, "status": status })))
}

async fn confirmar_comando(
    State(state): State<AppState>,
    Path(id): Path<Uuid>,
) -> Result<impl IntoResponse, AppError> {
    let r = sqlx::query(
        "UPDATE painel.commands SET status = 'pending', confirmed_at = now() WHERE id = $1 AND status = 'awaiting_confirmation' RETURNING id, status"
    )
    .bind(id)
    .fetch_optional(&state.pool)
    .await
    .map_err(AppError::Database)?;

    match r {
        Some(row) => {
            let id_res: Uuid = row.get("id");
            let status: String = row.get("status");
            gravar_audit_log(
                &state.pool,
                "human",
                "confirm_command",
                Some(&id.to_string()),
                json!({}),
            )
            .await
            .ok();
            Ok(Json(json!({ "id": id_res, "status": status })))
        }
        None => Err(AppError::Conflict(
            "Comando não está aguardando confirmação".to_string(),
        )),
    }
}

async fn cancelar_comando(
    State(state): State<AppState>,
    Path(id): Path<Uuid>,
) -> Result<impl IntoResponse, AppError> {
    let r = sqlx::query(
        "UPDATE painel.commands SET status = 'failed', finished_at = now(), result = '{\"canceled\":true}'::jsonb WHERE id = $1 AND status IN ('awaiting_confirmation', 'pending') RETURNING id, status"
    )
    .bind(id)
    .fetch_optional(&state.pool)
    .await
    .map_err(AppError::Database)?;

    match r {
        Some(row) => {
            let id_res: Uuid = row.get("id");
            let status: String = row.get("status");
            gravar_audit_log(
                &state.pool,
                "human",
                "cancel_command",
                Some(&id.to_string()),
                json!({}),
            )
            .await
            .ok();
            Ok(Json(json!({ "id": id_res, "status": status })))
        }
        None => Err(AppError::Conflict(
            "Comando não encontrado ou já encerrado".to_string(),
        )),
    }
}

// ================================================================ Colab
async fn listar_colab_jobs(State(state): State<AppState>) -> Result<impl IntoResponse, AppError> {
    let rows = sqlx::query(
        "SELECT j.id, j.project_id, j.task_id, j.session_name, j.runtime, j.state, j.cu_used, j.repo_log_path, a.slug AS requested_by, j.metadata, j.started_at, j.ended_at, j.created_at, j.updated_at FROM painel.colab_jobs j LEFT JOIN painel.agents a ON a.id = j.requested_by_agent ORDER BY j.created_at DESC"
    )
    .fetch_all(&state.pool)
    .await
    .map_err(AppError::Database)?;

    let json_rows: Vec<Value> = rows
        .into_iter()
        .map(|r| {
            let id: Uuid = r.get("id");
            let project_id: Option<Uuid> = r.get("project_id");
            let task_id: Option<Uuid> = r.get("task_id");
            let session_name: String = r.get("session_name");
            let runtime: Option<String> = r.get("runtime");
            let state_str: String = r.get("state");
            let cu_used: Option<bigdecimal::BigDecimal> = r.get("cu_used");
            let repo_log_path: Option<String> = r.get("repo_log_path");
            let requested_by: Option<String> = r.get("requested_by");
            let metadata: Value = r.get("metadata");
            let updated_at: chrono::DateTime<chrono::Utc> = r.get("updated_at");
            let started_at: Option<chrono::DateTime<chrono::Utc>> = r.get("started_at");
            let ended_at: Option<chrono::DateTime<chrono::Utc>> = r.get("ended_at");
            let created_at: chrono::DateTime<chrono::Utc> = r.get("created_at");
            json!({
                "id": id,
                "project_id": project_id,
                "task_id": task_id,
                "session_name": session_name,
                "runtime": runtime,
                "state": state_str,
                "cu_used": cu_used,
                "repo_log_path": repo_log_path,
                "requested_by": requested_by,
                "metadata": metadata,
                "started_at": started_at,
                "ended_at": ended_at,
                "created_at": created_at,
                "updated_at": updated_at
            })
        })
        .collect();

    Ok(Json(json_rows))
}

async fn obter_colab_job(
    State(state): State<AppState>,
    Path(id): Path<Uuid>,
) -> Result<impl IntoResponse, AppError> {
    let r = sqlx::query(
        "SELECT j.id, j.project_id, j.task_id, j.session_name, j.runtime, j.state, j.cu_used, j.artifacts, j.repo_log_path, a.slug AS requested_by, j.started_at, j.ended_at, j.created_at FROM painel.colab_jobs j LEFT JOIN painel.agents a ON a.id = j.requested_by_agent WHERE j.id = $1"
    )
    .bind(id)
    .fetch_optional(&state.pool)
    .await
    .map_err(AppError::Database)?;

    match r {
        Some(row) => {
            let id: Uuid = row.get("id");
            let project_id: Option<Uuid> = row.get("project_id");
            let task_id: Option<Uuid> = row.get("task_id");
            let session_name: String = row.get("session_name");
            let runtime: Option<String> = row.get("runtime");
            let state_str: String = row.get("state");
            let cu_used: Option<bigdecimal::BigDecimal> = row.get("cu_used");
            let artifacts: Value = row.get("artifacts");
            let repo_log_path: Option<String> = row.get("repo_log_path");
            let requested_by: Option<String> = row.get("requested_by");
            let started_at: Option<chrono::DateTime<chrono::Utc>> = row.get("started_at");
            let ended_at: Option<chrono::DateTime<chrono::Utc>> = row.get("ended_at");
            let created_at: chrono::DateTime<chrono::Utc> = row.get("created_at");
            Ok(Json(json!({
                "id": id,
                "project_id": project_id,
                "task_id": task_id,
                "session_name": session_name,
                "runtime": runtime,
                "state": state_str,
                "cu_used": cu_used,
                "artifacts": artifacts,
                "repo_log_path": repo_log_path,
                "requested_by": requested_by,
                "started_at": started_at,
                "ended_at": ended_at,
                "created_at": created_at
            })))
        }
        None => Err(AppError::NotFound(format!(
            "Job Colab '{}' não encontrado",
            id
        ))),
    }
}

// ================================================================ Continuidade
async fn listar_continuidade(State(state): State<AppState>) -> Result<impl IntoResponse, AppError> {
    let rows = sqlx::query(
        "SELECT d.id, d.repo, d.path, d.kind, d.commit_sha, d.content_hash, d.structured, d.created_at, p.slug AS project_slug FROM painel.continuity_docs d LEFT JOIN painel.projects p ON p.id = d.project_id ORDER BY d.created_at DESC LIMIT 50"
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
            let structured: Value = r.get("structured");
            let project_slug: Option<String> = r.get("project_slug");
            let created_at: chrono::DateTime<chrono::Utc> = r.get("created_at");
            json!({
                "id": id,
                "project_slug": project_slug,
                "repo": repo,
                "path": path,
                "kind": kind,
                "commit_sha": commit_sha,
                "content_hash": content_hash,
                "structured": structured,
                "created_at": created_at
            })
        })
        .collect();

    Ok(Json(json_rows))
}

async fn obter_continuidade(
    State(state): State<AppState>,
    Path(id): Path<Uuid>,
) -> Result<impl IntoResponse, AppError> {
    let r = sqlx::query(
        "SELECT d.id, d.project_id, p.slug AS project_slug, d.repo, d.path, d.kind, d.commit_sha, d.content_hash, d.content_md, d.structured, d.created_at FROM painel.continuity_docs d LEFT JOIN painel.projects p ON p.id = d.project_id WHERE d.id = $1"
    )
    .bind(id)
    .fetch_optional(&state.pool)
    .await
    .map_err(AppError::Database)?;

    match r {
        Some(row) => {
            let id: Uuid = row.get("id");
            let project_id: Option<Uuid> = row.get("project_id");
            let repo: String = row.get("repo");
            let path: String = row.get("path");
            let kind: String = row.get("kind");
            let commit_sha: Option<String> = row.get("commit_sha");
            let content_hash: String = row.get("content_hash");
            let content_md: Option<String> = row.get("content_md");
            let project_slug: Option<String> = row.get("project_slug");
            let structured: Value = row.get("structured");
            let created_at: chrono::DateTime<chrono::Utc> = row.get("created_at");
            Ok(Json(json!({
                "id": id,
                "project_id": project_id,
                "project_slug": project_slug,
                "repo": repo,
                "path": path,
                "kind": kind,
                "commit_sha": commit_sha,
                "content_hash": content_hash,
                "content_md": content_md,
                "structured": structured,
                "created_at": created_at
            })))
        }
        None => Err(AppError::NotFound(format!(
            "Documento de continuidade '{}' não encontrado",
            id
        ))),
    }
}

// ================================================================ Conexões
// INVARIANTE: NENHUMA ROTA DEVOLVE VALOR DE SEGREDO! Apenas secret_name e status.
async fn listar_conexoes(State(state): State<AppState>) -> Result<impl IntoResponse, AppError> {
    let rows = sqlx::query(
        "SELECT id, slug, kind, name, base_url, doc_path, secret_name, status, last_check_at, last_check_result, expires_at, updated_at FROM painel.connections ORDER BY slug"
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
            let name: String = r.get("name");
            let base_url: Option<String> = r.get("base_url");
            let doc_path: Option<String> = r.get("doc_path");
            let secret_name: Option<String> = r.get("secret_name");
            let status: String = r.get("status");
            let last_check_at: Option<chrono::DateTime<chrono::Utc>> = r.get("last_check_at");
            let last_check_result: Option<Value> = r.get("last_check_result");
            let expires_at: Option<chrono::DateTime<chrono::Utc>> = r.get("expires_at");
            let updated_at: chrono::DateTime<chrono::Utc> = r.get("updated_at");
            json!({
                "id": id,
                "slug": slug,
                "kind": kind,
                "name": name,
                "base_url": base_url,
                "doc_path": doc_path,
                "secret_name": secret_name, // SOMENTE O NOME DO SEGREDO NO VAULT
                "status": status,
                "last_check_at": last_check_at,
                "last_check_result": last_check_result,
                "expires_at": expires_at,
                "updated_at": updated_at
            })
        })
        .collect();

    Ok(Json(json_rows))
}

#[derive(Debug, Serialize, Deserialize)]
pub struct CriarConexaoPayload {
    pub slug: String,
    pub kind: String,
    pub name: String,
    pub base_url: Option<String>,
    pub doc_path: Option<String>,
    pub secret_name: Option<String>,
    pub notes: Option<String>,
    /// Quando a credencial vence (ISO 8601 ou AAAA-MM-DD); ausente ou null = sem expiração. É só aviso.
    pub expires_at: Option<String>,
}

/// Lê o vencimento enviado pela interface: ISO 8601, `AAAA-MM-DD` ou o formato do GitHub; formato inválido é erro 422.
fn ler_expiracao(texto: &str) -> Result<chrono::DateTime<chrono::Utc>, AppError> {
    crate::conexoes::parse_expiracao(texto)
        .ok_or_else(|| AppError::ValidationFailed("'expires_at' deve ser uma data ISO 8601 (2026-11-27T15:01:06Z) ou AAAA-MM-DD, ou null para sem expiração".to_string()))
}

async fn criar_conexao(
    State(state): State<AppState>,
    Json(payload): Json<CriarConexaoPayload>,
) -> Result<impl IntoResponse, AppError> {
    let expira = payload
        .expires_at
        .as_deref()
        .filter(|t| !t.trim().is_empty())
        .map(ler_expiracao)
        .transpose()?;
    let row = sqlx::query(
        r#"
        INSERT INTO painel.connections (slug, kind, name, base_url, doc_path, secret_name, notes, expires_at)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
        RETURNING id
        "#,
    )
    .bind(&payload.slug)
    .bind(&payload.kind)
    .bind(&payload.name)
    .bind(&payload.base_url)
    .bind(&payload.doc_path)
    .bind(&payload.secret_name)
    .bind(&payload.notes)
    .bind(expira)
    .fetch_one(&state.pool)
    .await
    .map_err(AppError::Database)?;

    let id: Uuid = row.get("id");

    gravar_audit_log(
        &state.pool,
        "human",
        "create_connection",
        Some(&payload.slug),
        json!({ "id": id, "name": payload.name }),
    )
    .await
    .ok();

    Ok(Json(
        json!({ "id": id, "slug": payload.slug, "status": "unknown", "expires_at": expira }),
    ))
}

#[derive(Debug, Serialize, Deserialize)]
pub struct AtualizarConexaoPayload {
    pub name: Option<String>,
    pub base_url: Option<String>,
    pub status: Option<String>,
    pub notes: Option<String>,
    /// Ausente = não mexe; `null` = sem expiração; texto = ISO 8601 ou AAAA-MM-DD.
    #[serde(default, deserialize_with = "campo_que_aceita_null")]
    pub expires_at: Option<Option<String>>,
}

/// Distingue campo ausente (`None`) de `null` explícito (`Some(None)`).
fn campo_que_aceita_null<'de, D>(d: D) -> Result<Option<Option<String>>, D::Error>
where
    D: serde::Deserializer<'de>,
{
    Ok(Some(Option::<String>::deserialize(d)?))
}

async fn atualizar_conexao(
    State(state): State<AppState>,
    Path(slug): Path<String>,
    Json(payload): Json<AtualizarConexaoPayload>,
) -> Result<impl IntoResponse, AppError> {
    // `expires_at`: ausente = mantém; null (ou texto vazio) = limpa; texto = nova data.
    let mexe_na_expiracao = payload.expires_at.is_some();
    let nova_expiracao = match payload
        .expires_at
        .as_ref()
        .and_then(|v| v.as_deref())
        .filter(|t| !t.trim().is_empty())
    {
        Some(t) => Some(ler_expiracao(t)?),
        None => None,
    };
    let r = sqlx::query(
        r#"
        UPDATE painel.connections
        SET name = coalesce($2, name),
            base_url = coalesce($3, base_url),
            status = coalesce($4, status),
            notes = coalesce($5, notes),
            expires_at = CASE WHEN $6 THEN $7 ELSE expires_at END
        WHERE slug = $1
        RETURNING id, slug, status, expires_at
        "#,
    )
    .bind(&slug)
    .bind(&payload.name)
    .bind(&payload.base_url)
    .bind(&payload.status)
    .bind(&payload.notes)
    .bind(mexe_na_expiracao)
    .bind(nova_expiracao)
    .fetch_optional(&state.pool)
    .await
    .map_err(AppError::Database)?;

    match r {
        Some(row) => {
            let id: Uuid = row.get("id");
            let status: String = row.get("status");
            let expires_at: Option<chrono::DateTime<chrono::Utc>> = row.get("expires_at");
            gravar_audit_log(
                &state.pool,
                "human",
                "update_connection",
                Some(&slug),
                json!(payload),
            )
            .await
            .ok();
            Ok(Json(
                json!({ "id": id, "slug": slug, "status": status, "expires_at": expires_at }),
            ))
        }
        None => Err(AppError::NotFound(format!(
            "Conexão '{}' não encontrada",
            slug
        ))),
    }
}

// ================================================================ Notificações (pendências que pedem o Gabriel)
#[derive(Debug, Deserialize)]
pub struct NotificacoesQuery {
    /// `abertas` (padrão), `resolvidas` ou `todas`.
    pub estado: Option<String>,
    pub urgencia: Option<String>,
    pub limit: Option<i32>,
}

/// `GET /notificacoes`: a lista (mais urgente primeiro); os totais vêm nos cabeçalhos `x-notificacoes-abertas` e `-urgentes`.
async fn listar_notificacoes(
    State(state): State<AppState>,
    Query(q): Query<NotificacoesQuery>,
) -> Result<impl IntoResponse, AppError> {
    let filtro = json!({ "estado": q.estado, "urgencia": q.urgencia, "limit": q.limit });
    let r: Value = sqlx::query_scalar("SELECT painel.notificacoes_listar($1::jsonb)")
        .bind(&filtro)
        .fetch_one(&state.pool)
        .await
        .map_err(AppError::Database)?;
    let itens = r.get("itens").cloned().unwrap_or_else(|| json!([]));
    let abertas = r.get("abertas").and_then(Value::as_i64).unwrap_or(0).to_string();
    let urgentes = r.get("urgentes").and_then(Value::as_i64).unwrap_or(0).to_string();
    let mut cab = axum::http::HeaderMap::new();
    if let Ok(v) = abertas.parse() {
        cab.insert("x-notificacoes-abertas", v);
    }
    if let Ok(v) = urgentes.parse() {
        cab.insert("x-notificacoes-urgentes", v);
    }
    Ok((cab, Json(itens)))
}

#[derive(Debug, Deserialize)]
pub struct MarcarNotificacaoPayload {
    /// `aberta`, `vista` ou `resolvida`.
    pub estado: String,
}

/// `PATCH /notificacoes/{id}`: marca como vista, resolvida ou reabre.
async fn marcar_notificacao(
    State(state): State<AppState>,
    Path(id): Path<Uuid>,
    Json(payload): Json<MarcarNotificacaoPayload>,
) -> Result<impl IntoResponse, AppError> {
    if !["aberta", "vista", "resolvida"].contains(&payload.estado.as_str()) {
        return Err(AppError::ValidationFailed(format!("Estado inválido: '{}'", payload.estado)));
    }
    let corpo = json!({ "id": id, "estado": payload.estado, "por": "painel" });
    let r: Value = sqlx::query_scalar("SELECT painel.notificacao_marcar($1::jsonb)")
        .bind(&corpo)
        .fetch_one(&state.pool)
        .await
        .map_err(|e| match &e {
            sqlx::Error::Database(d) if d.code().as_deref() == Some("P0002") => AppError::NotFound(format!("Notificação '{id}' não encontrada")),
            _ => AppError::Database(e),
        })?;
    Ok(Json(r))
}

async fn verificar_conexao(
    State(state): State<AppState>,
    Path(slug): Path<String>,
) -> Result<impl IntoResponse, AppError> {
    // Checagem de verdade (B9 T6b): ver `conexoes.rs`. A rota não pede confirmação (nunca pediu: é o botão "verificar agora").
    let linha = sqlx::query(
        "SELECT id, kind, base_url, secret_name FROM painel.connections WHERE slug = $1",
    )
    .bind(&slug)
    .fetch_optional(&state.pool)
    .await
    .map_err(AppError::Database)?
    .ok_or_else(|| AppError::NotFound(format!("Conexão '{}' não encontrada", slug)))?;
    let id: Uuid = linha.get("id");
    let conexao = crate::conexoes::Conexao {
        slug: slug.clone(),
        kind: linha.get("kind"),
        base_url: linha.get("base_url"),
        secret_name: linha.get("secret_name"),
    };
    let resultado = crate::conexoes::verificar(&state, &conexao).await;
    let agora = chrono::Utc::now();
    let detalhe = resultado.json(agora);

    // O GitHub diz quando o token vence (cabeçalho da resposta): grava a data, ou null se o token não expira.
    let mexe_na_expiracao = resultado.expira_em.is_some();
    let nova_expiracao = resultado.expira_em.flatten();
    let row = sqlx::query(
        "UPDATE painel.connections SET status = $2, last_check_at = $3, last_check_result = $4, expires_at = CASE WHEN $5 THEN $6 ELSE expires_at END WHERE id = $1 RETURNING status, last_check_at, expires_at",
    )
    .bind(id)
    .bind(resultado.status)
    .bind(agora)
    .bind(&detalhe)
    .bind(mexe_na_expiracao)
    .bind(nova_expiracao)
    .fetch_one(&state.pool)
    .await
    .map_err(AppError::Database)?;
    let status: String = row.get("status");
    let last_check_at: chrono::DateTime<chrono::Utc> = row.get("last_check_at");
    let expires_at: Option<chrono::DateTime<chrono::Utc>> = row.get("expires_at");
    gravar_audit_log(
        &state.pool,
        "human",
        "check_connection",
        Some(&slug),
        json!({ "status": status, "service": resultado.service, "probe": resultado.probe, "message": resultado.message }),
    )
    .await
    .ok();
    Ok(Json(json!({
        "id": id,
        "slug": slug,
        "status": status,
        "last_check_at": last_check_at,
        "last_check_result": detalhe,
        "expires_at": expires_at,
    })))
}

// ================================================================ Custos & Auditoria
#[derive(Debug, Deserialize)]
pub struct UsageQuery {
    pub from: Option<String>,
    pub to: Option<String>,
    /// `layer`, `model` ou `day`. Sem ele, `groups` vem vazio.
    pub group: Option<String>,
    /// `today`, `7d`/`30d`/`NNd` (últimos N dias, hoje incluído), `month` (do dia 1 até hoje), `all` ou `AAAA-MM-DD..AAAA-MM-DD`.
    pub period: Option<String>,
}

fn data_aaaa_mm_dd(v: &str, campo: &str) -> Result<NaiveDate, AppError> {
    NaiveDate::parse_from_str(v.trim(), "%Y-%m-%d")
        .map_err(|_| AppError::ValidationFailed(format!("'{campo}' deve ser uma data AAAA-MM-DD")))
}

/// Traduz `period` em (de, até), em datas de São Paulo (UTC-3, sem horário de verão desde 2019).
pub fn periodo_do_usage(
    period: &str,
    hoje: NaiveDate,
) -> Result<(Option<NaiveDate>, Option<NaiveDate>), AppError> {
    use chrono::Datelike;
    let p = period.trim().to_lowercase();
    match p.as_str() {
        "" | "all" | "tudo" => Ok((None, None)),
        "today" | "hoje" => Ok((Some(hoje), Some(hoje))),
        "month" | "mes" | "mês" => Ok((hoje.with_day(1), Some(hoje))),
        _ => {
            if let Some((a, b)) = p.split_once("..") {
                return Ok((
                    Some(data_aaaa_mm_dd(a, "period")?),
                    Some(data_aaaa_mm_dd(b, "period")?),
                ));
            }
            if let Some(n) = p
                .strip_suffix('d')
                .and_then(|n| n.parse::<i64>().ok())
                .filter(|n| (1..=3650).contains(n))
            {
                return Ok((Some(hoje - chrono::Duration::days(n - 1)), Some(hoje)));
            }
            Err(AppError::ValidationFailed(
                "'period' deve ser today, 7d, 30d, month, all ou AAAA-MM-DD..AAAA-MM-DD"
                    .to_string(),
            ))
        }
    }
}

/// Custo de IA. `{from, to, group, period, total:{cost_usd, input_tokens, output_tokens, cache_write_tokens, cache_read_tokens, calls},
/// groups:[{key, cost_usd, input_tokens, output_tokens, cache_write_tokens, cache_read_tokens, calls}]}`. Os campos antigos
/// (`total_cost_usd`, `input_tokens`, `output_tokens`, `cache_read_tokens`) continuam na raiz.
async fn obter_usage(
    State(state): State<AppState>,
    Query(q): Query<UsageQuery>,
) -> Result<impl IntoResponse, AppError> {
    let hoje = (chrono::Utc::now() - chrono::Duration::hours(3)).date_naive();
    let (mut de, mut ate) = match q.period.as_deref() {
        Some(p) => periodo_do_usage(p, hoje)?,
        None => (None, None),
    };
    if let Some(f) = q.from.as_deref().filter(|v| !v.trim().is_empty()) {
        de = Some(data_aaaa_mm_dd(f, "from")?);
    }
    if let Some(t) = q.to.as_deref().filter(|v| !v.trim().is_empty()) {
        ate = Some(data_aaaa_mm_dd(t, "to")?);
    }
    let grupo = q
        .group
        .map(|g| g.trim().to_string())
        .filter(|g| !g.is_empty());
    let mut v = super::interno::consultar_usage(&state.pool, de, ate, grupo).await?;
    let total = v["total"].clone();
    v["period"] = json!(q.period);
    v["total_cost_usd"] = total["cost_usd"].clone();
    v["input_tokens"] = total["input_tokens"].clone();
    v["output_tokens"] = total["output_tokens"].clone();
    v["cache_read_tokens"] = total["cache_read_tokens"].clone();
    Ok(Json(v))
}

async fn listar_audit_log(State(state): State<AppState>) -> Result<impl IntoResponse, AppError> {
    let rows = sqlx::query(
        "SELECT id, ts, actor, action, target, data FROM painel.audit_log ORDER BY ts DESC LIMIT 100"
    )
    .fetch_all(&state.pool)
    .await
    .map_err(AppError::Database)?;

    let json_rows: Vec<Value> = rows
        .into_iter()
        .map(|r| {
            let id: i64 = r.get("id");
            let ts: chrono::DateTime<chrono::Utc> = r.get("ts");
            let actor: String = r.get("actor");
            let action: String = r.get("action");
            let target: Option<String> = r.get("target");
            let data: Value = r.get("data");
            json!({
                "id": id,
                "ts": ts,
                "actor": actor,
                "action": action,
                "target": target,
                "data": data
            })
        })
        .collect();

    Ok(Json(json_rows))
}
