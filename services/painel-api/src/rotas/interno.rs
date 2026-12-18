//! Porta interna `/v1/interno/*` (contrato 06): o que o agente do chat (`services/agente`) chama.
//! Credencial: `Authorization: Bearer <PAINEL_INTERNAL_KEY>` + `X-Painel-Session`; escritas com `Idempotency-Key`.
//! Leituras devolvem JSON pronto para o modelo. As escritas daqui só mexem em dados do painel; a ação que age
//! fora do banco vira `pending_action` e só é executada no clique do usuário (ver `acoes.rs`).
use axum::{
    body::Bytes,
    extract::{FromRequestParts, Path, Query, State},
    http::{header, request::Parts, HeaderMap, StatusCode},
    routing::{get, post},
    Json, Router,
};
use chrono::{DateTime, NaiveDate, Utc};
use serde::{de::DeserializeOwned, Deserialize};
use serde_json::{json, Value};
use sqlx::{Postgres, Row, Transaction};
use std::collections::HashMap;
use std::str::FromStr;
use subtle::ConstantTimeEq;
use uuid::Uuid;

use a2a_core::{TaskPacket, TaskStatus};

use crate::{
    acoes::{self, EXPIRA_EM_MINUTOS, FERRAMENTAS_CONFIRM},
    erro::AppError,
    AppState,
};

pub fn rotas() -> Router<AppState> {
    Router::new()
        .route("/metodo", get(ler_metodo))
        .route("/state", get(ler_state))
        .route("/projects", get(ler_projects))
        .route("/demands", get(ler_demands))
        .route("/tasks", get(ler_tasks))
        .route("/tasks/{id}", get(ler_task))
        .route("/agents", get(ler_agents))
        .route("/accounts", get(ler_accounts))
        .route("/runs", get(ler_runs))
        .route("/events", get(ler_events))
        .route("/continuity", get(ler_continuity))
        .route("/usage", get(ler_usage).post(gravar_usage))
        .route("/threads/{id}/dono", post(herdar_dono_da_conversa))
        .route("/repo-md", get(ler_repo_md))
        .route("/organize", post(organizar))
        .route("/packets", post(rascunhar_packet))
        .route("/pending-actions", post(criar_pending_action))
        .route("/pending-actions/{id}", get(ler_pending_action))
        // B10: repositório vivo e coleções/conexões/pendências (módulos próprios)
        .merge(super::interno_repo::rotas())
        .merge(super::interno_colecoes::rotas())
        // Drive (agente v2, T4): listar, buscar, ler texto, salvar texto, criar pasta
        .merge(super::interno_drive::rotas())
        // Clientes, CRM e rotinas (C2)
        .merge(super::clientes::rotas_internas())
        // Área Proposta do CRM (C4): a versão com o contexto e a entrega do .docx
        .merge(super::propostas::rotas_internas())
        // Edwin: ver o pedido, gravar os blocos e as etapas
        .merge(super::edwin::rotas_internas())
        // Fila painel -> VPS (pedido do agente e porta do executor)
        .merge(super::vps::rotas_internas())
        // WhatsApp dos sócios (C3): conversas, busca, métricas e o pacote do comercial
        .merge(super::whatsapp::rotas_internas())
        // Frota do Grok (D1): bots, agentes hospedados, conversa com agentes e avisos do painel
        .merge(super::frota::rotas_internas())
        // Métricas de velocidade (tarefas, execuções, packets, demandas)
        .merge(super::metricas::rotas_internas())
        // Central de Comando (camadas, latência, fila, custo e cache, rotinas, cotas, pulsos)
        .merge(super::central::rotas_internas())
        // Rádio da galáxia
        .merge(super::radio::rotas_internas())
}

// ---------------------------------------------------------------- credencial
/// Sessão do usuário que originou a conversa (só aceita se a chave interna estiver certa).
pub struct Sessao(pub String);

impl FromRequestParts<AppState> for Sessao {
    type Rejection = AppError;

    async fn from_request_parts(
        parts: &mut Parts,
        state: &AppState,
    ) -> Result<Self, Self::Rejection> {
        let chave = parts
            .headers
            .get(header::AUTHORIZATION)
            .and_then(|h| h.to_str().ok())
            .and_then(|v| v.strip_prefix("Bearer "))
            .ok_or_else(|| AppError::Unauthorized("Credencial interna ausente".to_string()))?;
        let certa: bool = chave
            .as_bytes()
            .ct_eq(state.config.internal_key.as_bytes())
            .into();
        if !certa {
            return Err(AppError::Unauthorized(
                "Credencial interna inválida".to_string(),
            ));
        }
        let sessao = parts
            .headers
            .get("x-painel-session")
            .and_then(|h| h.to_str().ok())
            .map(str::trim)
            .filter(|s| !s.is_empty())
            .ok_or_else(|| {
                AppError::Unauthorized("Sessão do usuário ausente (X-Painel-Session)".to_string())
            })?;
        Ok(Sessao(sessao.to_string()))
    }
}

// ---------------------------------------------------------------- utilidades
type Filtros = Query<HashMap<String, String>>;

fn texto(q: &HashMap<String, String>, chave: &str) -> Option<String> {
    q.get(chave)
        .map(|s| s.trim())
        .filter(|s| !s.is_empty())
        .map(String::from)
}

fn uuid_opcional(q: &HashMap<String, String>, chave: &str) -> Result<Option<Uuid>, AppError> {
    match texto(q, chave) {
        None => Ok(None),
        Some(v) => Uuid::parse_str(&v).map(Some).map_err(|_| {
            AppError::ValidationFailed(format!("O filtro '{chave}' deve ser um id (uuid)"))
        }),
    }
}

fn inteiro_opcional(q: &HashMap<String, String>, chave: &str) -> Result<Option<i64>, AppError> {
    match texto(q, chave) {
        None => Ok(None),
        Some(v) => v
            .parse::<i64>()
            .ok()
            .filter(|n| *n >= 0)
            .map(Some)
            .ok_or_else(|| {
                AppError::ValidationFailed(format!(
                    "O filtro '{chave}' deve ser um número inteiro não negativo"
                ))
            }),
    }
}

fn limite(q: &HashMap<String, String>, padrao: i64) -> i64 {
    texto(q, "limit")
        .and_then(|v| v.parse::<i64>().ok())
        .unwrap_or(padrao)
        .clamp(1, 200)
}

pub(super) fn ler_corpo<T: DeserializeOwned>(corpo: &Bytes) -> Result<T, AppError> {
    serde_json::from_slice(corpo)
        .map_err(|e| AppError::ValidationFailed(format!("Corpo JSON inválido: {e}")))
}

pub(super) fn chave_idempotencia(h: &HeaderMap) -> Option<String> {
    h.get("idempotency-key")
        .and_then(|v| v.to_str().ok())
        .map(str::trim)
        .filter(|s| !s.is_empty() && s.len() <= 255)
        .map(String::from)
}

/// Em escritas idempotentes o registro de auditoria guarda a resposta; reenviar a mesma chave devolve essa resposta.
/// O lock de aviso serializa duas chamadas simultâneas com a mesma chave até o fim da transação.
pub(super) async fn resposta_anterior(
    tx: &mut Transaction<'_, Postgres>,
    acao: &str,
    chave: &str,
) -> Result<Option<Value>, AppError> {
    sqlx::query("SELECT pg_advisory_xact_lock(hashtextextended($1, 0))")
        .bind(format!("{acao}:{chave}"))
        .execute(&mut **tx)
        .await?;
    let r: Option<Option<Value>> =
        sqlx::query_scalar("SELECT data->'response' FROM painel.audit_log WHERE action = $1 AND target = $2 ORDER BY id DESC LIMIT 1")
            .bind(acao)
            .bind(chave)
            .fetch_optional(&mut **tx)
            .await?;
    Ok(r.flatten())
}

pub(super) async fn auditar(
    tx: &mut Transaction<'_, Postgres>,
    sessao: &Sessao,
    acao: &str,
    alvo: Option<&str>,
    mut dados: Value,
) -> Result<(), AppError> {
    dados["session"] = json!(sessao.0.chars().take(8).collect::<String>());
    sqlx::query("INSERT INTO painel.audit_log (actor, action, target, data) VALUES ('panel_agent', $1, $2, $3)")
        .bind(acao)
        .bind(alvo)
        .bind(dados)
        .execute(&mut **tx)
        .await?;
    Ok(())
}

async fn id_do_projeto(tx: &mut Transaction<'_, Postgres>, slug: &str) -> Result<Uuid, AppError> {
    sqlx::query("SELECT id FROM painel.projects WHERE slug = $1")
        .bind(slug)
        .fetch_optional(&mut **tx)
        .await?
        .map(|r| r.get("id"))
        .ok_or_else(|| AppError::NotFound(format!("Projeto '{slug}' não encontrado")))
}

fn uuid_de(valor: &str, o_que: &str) -> Result<Uuid, AppError> {
    Uuid::parse_str(valor.trim()).map_err(|_| {
        AppError::ValidationFailed(format!("{o_que} deve ser um id (uuid): '{valor}'"))
    })
}

// ---------------------------------------------------------------- leituras
/// Estado dinâmico que o agente põe na mensagem do usuário. Compacto de propósito: o agente corta o texto em
/// 1500 caracteres, e o jsonb ordena as chaves por tamanho (`pending` vem antes de `active_projects`).
/// O método do Gabriel (processo/08) e as regras 06 e 07 na íntegra, como estão no banco.
async fn ler_metodo(State(state): State<AppState>, _s: Sessao) -> Result<Json<Value>, AppError> {
    let v: Value = sqlx::query_scalar("SELECT painel.aviso_do_metodo('{\"completo\": true}'::jsonb)")
        .fetch_one(&state.pool)
        .await?;
    Ok(Json(v))
}

async fn ler_state(State(state): State<AppState>, _s: Sessao) -> Result<Json<Value>, AppError> {
    let v: Value = sqlx::query_scalar(
        r#"
        SELECT jsonb_build_object(
          'now', to_char(now() AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI"Z"'),
          'active_projects', (
            SELECT coalesce(jsonb_agg(jsonb_build_object('slug', x.slug, 'open_tasks', x.open_tasks) ORDER BY x.recente DESC), '[]'::jsonb)
            FROM (SELECT p.slug, p.updated_at AS recente,
                         (SELECT count(*) FROM painel.tasks k
                           WHERE k.project_id = p.id AND k.status IN ('backlog','ready','running','blocked','review')) AS open_tasks
                    FROM painel.projects p WHERE p.status = 'active'
                   ORDER BY p.updated_at DESC LIMIT 6) x),
          'live_runs', (
            SELECT coalesce(jsonb_agg(jsonb_build_object('agent', x.agent, 'project', x.project, 'tool', x.tool, 'state', x.state,
                                                         'summary', x.summary, 'idle_min', x.idle_min) ORDER BY x.recente DESC), '[]'::jsonb)
            FROM (SELECT a.slug AS agent, p.slug AS project, r.tool, r.state, left(r.summary, 60) AS summary,
                         coalesce(r.last_event_at, r.started_at) AS recente,
                         floor(extract(epoch FROM now() - coalesce(r.last_event_at, r.started_at)) / 60)::int AS idle_min
                    FROM painel.runs r
                    LEFT JOIN painel.agents a ON a.id = r.agent_id
                    LEFT JOIN painel.projects p ON p.id = r.project_id
                   WHERE r.ended_at IS NULL AND r.state <> 'finished'
                     AND coalesce(r.last_event_at, r.started_at) > now() - interval '12 hours'
                   ORDER BY coalesce(r.last_event_at, r.started_at) DESC LIMIT 4) x),
          'pending', (
            SELECT coalesce(jsonb_agg(jsonb_build_object('id', x.id, 'tool', x.tool, 'summary', x.summary, 'age_min', x.age_min)
                                      ORDER BY x.created_at DESC), '[]'::jsonb)
            FROM (SELECT id, tool_name AS tool, left(summary, 80) AS summary, created_at,
                         floor(extract(epoch FROM now() - created_at) / 60)::int AS age_min
                    FROM painel.pending_actions
                   WHERE status = 'pending' AND created_at > now() - make_interval(mins => $1::int)
                   ORDER BY created_at DESC LIMIT 3) x),
          'agents_online', (SELECT count(*) FROM painel.agents WHERE status IN ('online','idle','busy')),
          'expiring', (
            SELECT coalesce(jsonb_agg(jsonb_build_object('slug', x.slug, 'expires_at', x.expires_at, 'days_left', x.days_left) ORDER BY x.expires_at), '[]'::jsonb)
            FROM (SELECT slug, expires_at, floor(extract(epoch FROM expires_at - now()) / 86400)::int AS days_left
                    FROM painel.connections
                   WHERE expires_at IS NOT NULL AND expires_at <= now() + interval '14 days'
                   ORDER BY expires_at LIMIT 5) x)
        )
        "#,
    )
    .bind(EXPIRA_EM_MINUTOS as i32)
    .fetch_one(&state.pool)
    .await?;
    Ok(Json(v))
}

async fn ler_projects(
    State(state): State<AppState>,
    _s: Sessao,
    Query(q): Filtros,
) -> Result<Json<Value>, AppError> {
    let v: Value = sqlx::query_scalar(
        r#"
        SELECT coalesce(jsonb_agg(to_jsonb(t) ORDER BY t.name), '[]'::jsonb) FROM (
          SELECT p.id, p.slug, p.name, p.kind, p.status, p.summary, p.repo_url,
                 (SELECT count(*) FROM painel.tasks k
                   WHERE k.project_id = p.id AND k.status IN ('backlog','ready','running','blocked','review')) AS open_tasks
            FROM painel.projects p
           WHERE ($1::text IS NULL OR p.status = $1)
             AND ($2::text IS NULL OR p.slug = $2)
           ORDER BY p.name LIMIT 200
        ) t
        "#,
    )
    .bind(texto(&q, "status"))
    .bind(texto(&q, "slug"))
    .fetch_one(&state.pool)
    .await?;
    Ok(Json(v))
}

async fn ler_demands(
    State(state): State<AppState>,
    _s: Sessao,
    Query(q): Filtros,
) -> Result<Json<Value>, AppError> {
    let v: Value = sqlx::query_scalar(
        r#"
        SELECT coalesce(jsonb_agg(to_jsonb(t) ORDER BY t.created_at DESC, t.id DESC), '[]'::jsonb) FROM (
          SELECT d.id, p.slug AS project, d.title, d.concept, d.status, d.priority, d.created_by, d.created_at,
                 (SELECT count(*) FROM painel.tasks k WHERE k.demand_id = d.id) AS tasks
            FROM painel.demands d
            JOIN painel.projects p ON p.id = d.project_id
           WHERE ($1::text IS NULL OR p.slug = $1)
             AND ($2::text IS NULL OR d.status = $2)
             AND ($3::uuid IS NULL OR (d.created_at, d.id) < (SELECT c.created_at, c.id FROM painel.demands c WHERE c.id = $3))
           ORDER BY d.created_at DESC, d.id DESC
           LIMIT $4
        ) t
        "#,
    )
    .bind(texto(&q, "project"))
    .bind(texto(&q, "status"))
    .bind(uuid_opcional(&q, "after_id")?)
    .bind(limite(&q, 50))
    .fetch_one(&state.pool)
    .await?;
    Ok(Json(v))
}

async fn ler_tasks(
    State(state): State<AppState>,
    _s: Sessao,
    Query(q): Filtros,
) -> Result<Json<Value>, AppError> {
    let v: Value = sqlx::query_scalar(
        r#"
        SELECT coalesce(jsonb_agg(to_jsonb(t) ORDER BY t.created_at DESC, t.id DESC), '[]'::jsonb) FROM (
          SELECT k.id, p.slug AS project, k.demand_id, k.title, k.status, k.priority, a.slug AS assignee,
                 k.branch, k.progress, k.tags, k.source, k.created_at, k.updated_at
            FROM painel.tasks k
            JOIN painel.projects p ON p.id = k.project_id
            LEFT JOIN painel.agents a ON a.id = k.assignee_agent_id
           WHERE ($1::text IS NULL OR p.slug = $1)
             AND ($2::uuid IS NULL OR k.demand_id = $2)
             AND ($3::text IS NULL OR k.status = $3)
             AND ($4::text IS NULL OR a.slug = $4)
             AND ($5::text IS NULL OR $5 = ANY (k.tags))
             AND ($6::text IS NULL OR strpos(lower(k.title || ' ' || coalesce(k.description_md, '')), lower($6)) > 0)
             AND ($7::uuid IS NULL OR (k.created_at, k.id) < (SELECT c.created_at, c.id FROM painel.tasks c WHERE c.id = $7))
           ORDER BY k.created_at DESC, k.id DESC
           LIMIT $8
        ) t
        "#,
    )
    .bind(texto(&q, "project"))
    .bind(uuid_opcional(&q, "demand")?)
    .bind(texto(&q, "status"))
    .bind(texto(&q, "assignee"))
    .bind(texto(&q, "tag"))
    .bind(texto(&q, "q"))
    .bind(uuid_opcional(&q, "after_id")?)
    .bind(limite(&q, 50))
    .fetch_one(&state.pool)
    .await?;
    Ok(Json(v))
}

async fn ler_task(
    State(state): State<AppState>,
    _s: Sessao,
    Path(id): Path<String>,
) -> Result<Json<Value>, AppError> {
    let uid = Uuid::parse_str(id.trim())
        .map_err(|_| AppError::NotFound(format!("Tarefa '{id}' não encontrada")))?;
    let v: Option<Value> = sqlx::query_scalar(
        r#"
        SELECT jsonb_build_object(
          'id', k.id, 'project', p.slug, 'title', k.title, 'description_md', k.description_md,
          'status', k.status, 'priority', k.priority, 'assignee', a.slug, 'branch', k.branch,
          'ref_commit', k.ref_commit, 'acceptance', k.acceptance, 'budget_hint', k.budget_hint,
          'tags', k.tags, 'source', k.source, 'progress', k.progress,
          'created_at', k.created_at, 'updated_at', k.updated_at, 'started_at', k.started_at, 'completed_at', k.completed_at,
          'demand', (SELECT jsonb_build_object('id', d.id, 'title', d.title, 'concept', d.concept, 'status', d.status)
                       FROM painel.demands d WHERE d.id = k.demand_id),
          'packets', (SELECT coalesce(jsonb_agg(jsonb_build_object('code', pk.code, 'status', pk.status) ORDER BY pk.created_at), '[]'::jsonb)
                        FROM painel.packets pk WHERE pk.task_id = k.id),
          'recent_events', (SELECT coalesce(jsonb_agg(to_jsonb(e) ORDER BY e.seq DESC), '[]'::jsonb)
                              FROM (SELECT seq, occurred_at, type, severity, summary FROM painel.events
                                     WHERE task_id = k.id ORDER BY seq DESC LIMIT 10) e)
        )
        FROM painel.tasks k
        JOIN painel.projects p ON p.id = k.project_id
        LEFT JOIN painel.agents a ON a.id = k.assignee_agent_id
        WHERE k.id = $1
        "#,
    )
    .bind(uid)
    .fetch_optional(&state.pool)
    .await?;
    v.map(Json)
        .ok_or_else(|| AppError::NotFound(format!("Tarefa '{id}' não encontrada")))
}

async fn ler_agents(
    State(state): State<AppState>,
    _s: Sessao,
    Query(q): Filtros,
) -> Result<Json<Value>, AppError> {
    let v: Value = sqlx::query_scalar(
        r#"
        SELECT coalesce(jsonb_agg(to_jsonb(t) ORDER BY t.slug), '[]'::jsonb) FROM (
          SELECT a.slug, a.kind, a.display_name, a.host, a.status, a.last_seen_at, a.capabilities,
                 (SELECT jsonb_build_object('id', r.id, 'tool', r.tool, 'state', r.state, 'summary', left(r.summary, 160),
                                            'project', p.slug, 'account', c.label, 'last_event_at', r.last_event_at)
                    FROM painel.runs r
                    LEFT JOIN painel.projects p ON p.id = r.project_id
                    LEFT JOIN painel.ai_accounts c ON c.id = r.account_id
                   WHERE r.agent_id = a.id AND r.ended_at IS NULL AND r.state <> 'finished'
                   ORDER BY r.last_event_at DESC NULLS LAST LIMIT 1) AS current_run
            FROM painel.agents a
           WHERE ($1::text IS NULL OR a.slug = $1)
        ) t
        "#,
    )
    .bind(texto(&q, "slug"))
    .fetch_one(&state.pool)
    .await?;
    Ok(Json(v))
}

async fn ler_accounts(State(state): State<AppState>, _s: Sessao) -> Result<Json<Value>, AppError> {
    // Rótulo e estado; o acesso de cada conta fica no cofre (`painel.acessos`).
    let v: Value = sqlx::query_scalar(
        r#"
        SELECT coalesce(jsonb_agg(jsonb_build_object(
                 'label', label, 'provider', provider, 'tier', tier, 'state', state,
                 'limit_resets_at', limit_resets_at, 'failover_order', failover_order
               ) ORDER BY provider, failover_order, label), '[]'::jsonb)
          FROM painel.ai_accounts
        "#,
    )
    .fetch_one(&state.pool)
    .await?;
    Ok(Json(v))
}

async fn ler_runs(
    State(state): State<AppState>,
    _s: Sessao,
    Query(q): Filtros,
) -> Result<Json<Value>, AppError> {
    let v: Value = sqlx::query_scalar(
        r#"
        SELECT coalesce(jsonb_agg(to_jsonb(t) ORDER BY t.live DESC, t.last_event_at DESC NULLS LAST), '[]'::jsonb) FROM (
          SELECT r.id, a.slug AS agent, p.slug AS project, r.task_id, r.tool, r.host, r.branch, r.state,
                 r.summary, r.started_at, r.last_event_at, r.ended_at, c.label AS account,
                 (r.ended_at IS NULL AND r.state <> 'finished') AS live
            FROM painel.runs r
            LEFT JOIN painel.agents a ON a.id = r.agent_id
            LEFT JOIN painel.projects p ON p.id = r.project_id
            LEFT JOIN painel.ai_accounts c ON c.id = r.account_id
           WHERE ($1::text IS NULL OR p.slug = $1)
           ORDER BY (r.ended_at IS NULL AND r.state <> 'finished') DESC, r.last_event_at DESC NULLS LAST
           LIMIT $2
        ) t
        "#,
    )
    .bind(texto(&q, "project"))
    .bind(limite(&q, 50))
    .fetch_one(&state.pool)
    .await?;
    Ok(Json(v))
}

async fn ler_events(
    State(state): State<AppState>,
    _s: Sessao,
    Query(q): Filtros,
) -> Result<Json<Value>, AppError> {
    // Com `after_seq`: os próximos eventos a partir do cursor. Sem ele: os mais recentes. Sempre do mais velho ao mais novo.
    let v: Value = sqlx::query_scalar(
        r#"
        SELECT coalesce(jsonb_agg(to_jsonb(t) ORDER BY t.seq), '[]'::jsonb) FROM (
          SELECT e.seq, e.id, e.occurred_at, e.type, e.severity, e.summary, p.slug AS project, a.slug AS agent,
                 e.run_id, e.task_id, e.data
            FROM painel.events e
            LEFT JOIN painel.projects p ON p.id = e.project_id
            LEFT JOIN painel.agents a ON a.id = e.agent_id
           WHERE ($1::text IS NULL OR p.slug = $1)
             AND ($2::uuid IS NULL OR e.run_id = $2)
             AND ($3::bigint IS NULL OR e.seq > $3)
           ORDER BY CASE WHEN $3::bigint IS NULL THEN e.seq END DESC,
                    CASE WHEN $3::bigint IS NOT NULL THEN e.seq END ASC
           LIMIT $4
        ) t
        "#,
    )
    .bind(texto(&q, "project"))
    .bind(uuid_opcional(&q, "run_id")?)
    .bind(inteiro_opcional(&q, "after_seq")?)
    .bind(limite(&q, 50))
    .fetch_one(&state.pool)
    .await?;
    Ok(Json(v))
}

async fn ler_continuity(
    State(state): State<AppState>,
    _s: Sessao,
    Query(q): Filtros,
) -> Result<Json<Value>, AppError> {
    let v: Value = sqlx::query_scalar(
        r#"
        SELECT coalesce(jsonb_agg(to_jsonb(t) ORDER BY t.created_at DESC), '[]'::jsonb) FROM (
          SELECT d.id, p.slug AS project, d.repo, d.path, d.kind, d.commit_sha, d.content_hash, d.created_at,
                 length(d.content_md) AS content_chars,
                 CASE WHEN $2::text IS NULL THEN left(d.content_md, 1200)
                      ELSE substr(d.content_md, greatest(strpos(lower(d.content_md), lower($2)) - 200, 1), 1200) END AS excerpt
            FROM painel.continuity_docs d
            LEFT JOIN painel.projects p ON p.id = d.project_id
           WHERE ($1::text IS NULL OR p.slug = $1)
             AND ($2::text IS NULL OR strpos(lower(coalesce(d.content_md, '') || ' ' || d.path), lower($2)) > 0)
           ORDER BY d.created_at DESC
           LIMIT $3
        ) t
        "#,
    )
    .bind(texto(&q, "project"))
    .bind(texto(&q, "q"))
    .bind(limite(&q, 20))
    .fetch_one(&state.pool)
    .await?;
    Ok(Json(v))
}

async fn ler_usage(
    State(state): State<AppState>,
    _s: Sessao,
    Query(q): Filtros,
) -> Result<Json<Value>, AppError> {
    let data = |chave: &str| -> Result<Option<NaiveDate>, AppError> {
        texto(&q, chave)
            .map(|v| {
                NaiveDate::from_str(&v).map_err(|_| {
                    AppError::ValidationFailed(format!("'{chave}' deve ser uma data AAAA-MM-DD"))
                })
            })
            .transpose()
    };
    let (de, ate) = (data("from")?, data("to")?);
    Ok(Json(
        consultar_usage(&state.pool, de, ate, texto(&q, "group")).await?,
    ))
}

/// Custo agregado de `painel.llm_usage`: `{from, to, group, total:{...}, groups:[{key, cost_usd, input_tokens, output_tokens,
/// cache_write_tokens, cache_read_tokens, calls}]}`. `groups` fica vazio sem `group`. Usada pela porta interna e por `GET /v1/painel/usage`.
pub(super) async fn consultar_usage(
    pool: &sqlx::PgPool,
    de: Option<NaiveDate>,
    ate: Option<NaiveDate>,
    grupo: Option<String>,
) -> Result<Value, AppError> {
    if let Some(g) = &grupo {
        if !matches!(g.as_str(), "layer" | "model" | "day" | "conta") {
            return Err(AppError::ValidationFailed(
                "'group' deve ser layer, model, day ou conta".to_string(),
            ));
        }
    }
    let v: Value = sqlx::query_scalar(
        r#"
        WITH base AS (
          SELECT * FROM painel.llm_usage
           WHERE ($1::date IS NULL OR created_at >= $1::date)
             AND ($2::date IS NULL OR created_at < $2::date + 1)
        )
        SELECT jsonb_build_object(
          'from', $1::date, 'to', $2::date, 'group', $3::text,
          'total', (SELECT jsonb_build_object('cost_usd', coalesce(sum(cost_usd), 0), 'input_tokens', coalesce(sum(input_tokens), 0),
                                              'output_tokens', coalesce(sum(output_tokens), 0),
                                              'cache_write_tokens', coalesce(sum(cache_write_tokens), 0),
                                              'cache_read_tokens', coalesce(sum(cache_read_tokens), 0), 'calls', count(*))
                      FROM base),
          'groups', (SELECT coalesce(jsonb_agg(to_jsonb(g) ORDER BY g.key), '[]'::jsonb) FROM (
                       SELECT CASE $3::text WHEN 'layer' THEN layer WHEN 'model' THEN model
                                            WHEN 'conta' THEN coalesce(conta, 'sem_conta')
                                            ELSE to_char(created_at AT TIME ZONE 'America/Sao_Paulo', 'YYYY-MM-DD') END AS key,
                              sum(cost_usd) AS cost_usd, sum(input_tokens) AS input_tokens, sum(output_tokens) AS output_tokens,
                              sum(cache_write_tokens) AS cache_write_tokens, sum(cache_read_tokens) AS cache_read_tokens,
                              count(*) AS calls
                         FROM base WHERE $3::text IS NOT NULL GROUP BY 1) g)
        )
        "#,
    )
    .bind(de)
    .bind(ate)
    .bind(grupo)
    .fetch_one(pool)
    .await?;
    Ok(v)
}

/// Caminho de MD: relativo, só `.md`. Sem filtro de segredo (decisão do Gabriel, 2026-10-28); a chave da `continuity_docs`
/// é o caminho exato, então `..` e `.` não levam a lugar nenhum além de "não encontrado".
fn caminho_md_ok(p: &str) -> bool {
    !p.is_empty()
        && p.len() <= 300
        && p.to_lowercase().ends_with(".md")
        && !p.starts_with('/')
        && !p.contains('\\')
        && !p.contains('\0')
}

/// Texto de um MD de repositório. A API é dona da lista de repositórios permitidos (`PAINEL_REPOS_PERMITIDOS`);
/// o texto vem do espelho em `continuity_docs` (a versão mais recente salva pelos agentes).
async fn ler_repo_md(
    State(state): State<AppState>,
    _s: Sessao,
    Query(q): Filtros,
) -> Result<Json<Value>, AppError> {
    let repo = texto(&q, "repo").unwrap_or_else(|| state.config.repo_padrao());
    let path = texto(&q, "path")
        .ok_or_else(|| AppError::ValidationFailed("Informe 'path'".to_string()))?;
    if !state.config.repo_permitido(&repo) {
        return Err(AppError::Forbidden(format!(
            "O repositório '{repo}' não está na lista PAINEL_REPOS_PERMITIDOS"
        )));
    }
    if !caminho_md_ok(&path) {
        return Err(AppError::ValidationFailed(
            "Caminho recusado: use o caminho relativo de um arquivo .md".to_string(),
        ));
    }
    let v: Option<Value> = sqlx::query_scalar(
        r#"
        SELECT jsonb_build_object('repo', repo, 'path', path, 'content', content_md, 'commit_sha', commit_sha,
                                  'saved_at', created_at, 'source', 'continuity_docs')
          FROM painel.continuity_docs
         WHERE repo = $1 AND path = $2 AND content_md IS NOT NULL
         ORDER BY created_at DESC LIMIT 1
        "#,
    )
    .bind(&repo)
    .bind(&path)
    .fetch_optional(&state.pool)
    .await?;
    v.map(Json).ok_or_else(|| {
        AppError::NotFound(format!("O MD '{path}' ainda não foi salvo no painel (continuidade) para o repositório '{repo}'"))
    })
}

// ---------------------------------------------------------------- escrita interna: classificar_e_organizar
#[derive(Debug, Deserialize)]
struct OrganizarIn {
    reason: Option<String>,
    operations: Vec<Value>,
}

#[derive(Debug, Deserialize)]
#[serde(tag = "op", rename_all = "snake_case")]
enum Operacao {
    LinkItem {
        item_kind: String,
        item_id: String,
        project: Option<String>,
        demand_id: Option<String>,
        concept: Option<String>,
        tags: Option<Vec<String>>,
    },
    CreateDemand {
        project: String,
        title: String,
        description: Option<String>,
    },
    CreateTask {
        project: String,
        demand_id: Option<String>,
        title: String,
        description: Option<String>,
        assignee: Option<String>,
        tags: Option<Vec<String>>,
    },
    UpdateTask {
        task_id: String,
        title: Option<String>,
        description: Option<String>,
        status: Option<String>,
        tags: Option<Vec<String>>,
    },
}

fn titulo_ok(t: &str) -> Result<(), AppError> {
    if t.trim().is_empty() || t.chars().count() > 140 {
        return Err(AppError::ValidationFailed(
            "O título deve ter de 1 a 140 caracteres".to_string(),
        ));
    }
    Ok(())
}

async fn demanda_do_projeto(
    tx: &mut Transaction<'_, Postgres>,
    demand_id: Uuid,
    project_id: Uuid,
) -> Result<(), AppError> {
    let r = sqlx::query("SELECT project_id FROM painel.demands WHERE id = $1")
        .bind(demand_id)
        .fetch_optional(&mut **tx)
        .await?
        .ok_or_else(|| AppError::NotFound(format!("Demanda '{demand_id}' não encontrada")))?;
    let dono: Uuid = r.get("project_id");
    if dono != project_id {
        return Err(AppError::ValidationFailed(format!(
            "A demanda '{demand_id}' pertence a outro projeto"
        )));
    }
    Ok(())
}

async fn aplicar_operacao(
    tx: &mut Transaction<'_, Postgres>,
    op: Operacao,
) -> Result<Value, AppError> {
    match op {
        Operacao::CreateDemand {
            project,
            title,
            description,
        } => {
            titulo_ok(&title)?;
            let project_id = id_do_projeto(tx, &project).await?;
            let id: Uuid = sqlx::query_scalar(
                "INSERT INTO painel.demands (project_id, title, description_md, created_by) VALUES ($1, $2, $3, 'panel_agent') RETURNING id",
            )
            .bind(project_id)
            .bind(title.trim())
            .bind(description)
            .fetch_one(&mut **tx)
            .await?;
            Ok(json!({ "op": "create_demand", "id": id }))
        }
        Operacao::CreateTask {
            project,
            demand_id,
            title,
            description,
            assignee,
            tags,
        } => {
            titulo_ok(&title)?;
            let project_id = id_do_projeto(tx, &project).await?;
            let demand = demand_id
                .as_deref()
                .map(|d| uuid_de(d, "demand_id"))
                .transpose()?;
            if let Some(d) = demand {
                demanda_do_projeto(tx, d, project_id).await?;
            }
            let agent_id: Option<Uuid> = match assignee {
                Some(slug) => Some(
                    sqlx::query_scalar::<_, Uuid>("SELECT id FROM painel.agents WHERE slug = $1")
                        .bind(&slug)
                        .fetch_optional(&mut **tx)
                        .await?
                        .ok_or_else(|| {
                            AppError::NotFound(format!("Agente '{slug}' não encontrado"))
                        })?,
                ),
                None => None,
            };
            let id: Uuid = sqlx::query_scalar(
                r#"
                INSERT INTO painel.tasks (project_id, demand_id, title, description_md, assignee_agent_id, tags, source)
                VALUES ($1, $2, $3, $4, $5, $6, 'chat') RETURNING id
                "#,
            )
            .bind(project_id)
            .bind(demand)
            .bind(title.trim())
            .bind(description)
            .bind(agent_id)
            .bind(tags.unwrap_or_default())
            .fetch_one(&mut **tx)
            .await?;
            Ok(json!({ "op": "create_task", "id": id }))
        }
        Operacao::UpdateTask {
            task_id,
            title,
            description,
            status,
            tags,
        } => {
            let id = uuid_de(&task_id, "task_id")?;
            if let Some(t) = &title {
                titulo_ok(t)?;
            }
            let atual: String =
                sqlx::query_scalar("SELECT status FROM painel.tasks WHERE id = $1 FOR UPDATE")
                    .bind(id)
                    .fetch_optional(&mut **tx)
                    .await?
                    .ok_or_else(|| AppError::NotFound(format!("Tarefa '{id}' não encontrada")))?;
            let novo = match &status {
                Some(s) => {
                    let novo = TaskStatus::from_str(s).map_err(|_| {
                        AppError::ValidationFailed(format!("Estado de tarefa inválido: '{s}'"))
                    })?;
                    TaskStatus::from_str(&atual)?.transition_to(novo)?;
                    Some(novo.as_str())
                }
                None => None,
            };
            sqlx::query(
                r#"
                UPDATE painel.tasks SET title = coalesce($2, title), description_md = coalesce($3, description_md),
                                        status = coalesce($4, status), tags = coalesce($5, tags)
                 WHERE id = $1
                "#,
            )
            .bind(id)
            .bind(title.as_deref().map(str::trim))
            .bind(description)
            .bind(novo)
            .bind(tags)
            .execute(&mut **tx)
            .await?;
            Ok(json!({ "op": "update_task", "id": id }))
        }
        Operacao::LinkItem {
            item_kind,
            item_id,
            project,
            demand_id,
            concept,
            tags,
        } => {
            let project_id = match &project {
                Some(slug) => Some(id_do_projeto(tx, slug).await?),
                None => None,
            };
            let demand = demand_id
                .as_deref()
                .map(|d| uuid_de(d, "demand_id"))
                .transpose()?;
            match item_kind.as_str() {
                "task" => {
                    let id = uuid_de(&item_id, "item_id")?;
                    let row = sqlx::query(
                        "SELECT project_id, demand_id FROM painel.tasks WHERE id = $1 FOR UPDATE",
                    )
                    .bind(id)
                    .fetch_optional(&mut **tx)
                    .await?
                    .ok_or_else(|| AppError::NotFound(format!("Tarefa '{id}' não encontrada")))?;
                    let projeto_final: Uuid = project_id.unwrap_or_else(|| row.get("project_id"));
                    let demanda_final: Option<Uuid> =
                        demand.or_else(|| row.get::<Option<Uuid>, _>("demand_id"));
                    if let Some(d) = demanda_final {
                        demanda_do_projeto(tx, d, projeto_final).await?;
                    }
                    let mut tags_finais = tags.unwrap_or_default();
                    // Tarefa não tem coluna de conceito: vai para a demanda; sem demanda, vira etiqueta.
                    if let Some(c) = &concept {
                        match demanda_final {
                            Some(d) => {
                                sqlx::query("UPDATE painel.demands SET concept = $2 WHERE id = $1")
                                    .bind(d)
                                    .bind(c)
                                    .execute(&mut **tx)
                                    .await?;
                            }
                            None => tags_finais.push(format!("concept:{c}")),
                        }
                    }
                    sqlx::query(
                        r#"
                        UPDATE painel.tasks
                           SET project_id = $2, demand_id = $3,
                               tags = ARRAY(SELECT DISTINCT x FROM unnest(tags || $4::text[]) AS x ORDER BY x)
                         WHERE id = $1
                        "#,
                    )
                    .bind(id)
                    .bind(projeto_final)
                    .bind(demanda_final)
                    .bind(&tags_finais)
                    .execute(&mut **tx)
                    .await?;
                    Ok(json!({ "op": "link_item", "item_kind": "task", "id": id }))
                }
                "event" => {
                    let id: Uuid = match Uuid::parse_str(item_id.trim()) {
                        Ok(u) => u,
                        Err(_) => {
                            let seq: i64 = item_id.trim().parse().map_err(|_| {
                                AppError::ValidationFailed(
                                    "item_id do evento deve ser o id (uuid) ou o seq".to_string(),
                                )
                            })?;
                            sqlx::query_scalar::<_, Uuid>(
                                "SELECT id FROM painel.events WHERE seq = $1",
                            )
                            .bind(seq)
                            .fetch_optional(&mut **tx)
                            .await?
                            .ok_or_else(|| {
                                AppError::NotFound(format!("Evento seq {seq} não encontrado"))
                            })?
                        }
                    };
                    let organizado =
                        json!({ "demand_id": demand, "concept": concept, "tags": tags });
                    let r = sqlx::query(
                        r#"
                        UPDATE painel.events
                           SET project_id = coalesce($2, project_id),
                               data = data || jsonb_build_object('organized', coalesce(data->'organized', '{}'::jsonb) || jsonb_strip_nulls($3::jsonb))
                         WHERE id = $1
                        "#,
                    )
                    .bind(id)
                    .bind(project_id)
                    .bind(organizado)
                    .execute(&mut **tx)
                    .await?;
                    if r.rows_affected() == 0 {
                        return Err(AppError::NotFound(format!("Evento '{id}' não encontrado")));
                    }
                    Ok(json!({ "op": "link_item", "item_kind": "event", "id": id }))
                }
                outro => Err(AppError::ValidationFailed(format!(
                    "item_kind '{outro}' inválido: use event ou task"
                ))),
            }
        }
    }
}

async fn organizar(
    State(state): State<AppState>,
    sessao: Sessao,
    headers: HeaderMap,
    corpo: Bytes,
) -> Result<(StatusCode, Json<Value>), AppError> {
    let entrada: OrganizarIn = ler_corpo(&corpo)?;
    if entrada.operations.is_empty() || entrada.operations.len() > 20 {
        return Err(AppError::ValidationFailed(
            "Envie de 1 a 20 operações".to_string(),
        ));
    }
    let mut operacoes = Vec::with_capacity(entrada.operations.len());
    for (i, v) in entrada.operations.into_iter().enumerate() {
        operacoes.push(
            serde_json::from_value::<Operacao>(v)
                .map_err(|e| AppError::ValidationFailed(format!("Operação {i} inválida: {e}")))?,
        );
    }
    let chave = chave_idempotencia(&headers);
    let mut tx = state.pool.begin().await?;
    if let Some(k) = &chave {
        if let Some(anterior) = resposta_anterior(&mut tx, "interno.organize", k).await? {
            return Ok((StatusCode::OK, Json(anterior)));
        }
    }
    let total = operacoes.len();
    let mut resultados = Vec::with_capacity(total);
    for (i, op) in operacoes.into_iter().enumerate() {
        let mut r = aplicar_operacao(&mut tx, op).await.map_err(|e| {
            AppError::ValidationFailed(format!(
                "Operação {i} falhou e nada foi aplicado: {}",
                e.message()
            ))
        })?;
        r["index"] = json!(i);
        resultados.push(r);
    }
    let resposta = json!({ "status": "applied", "applied": total, "results": resultados });
    auditar(
        &mut tx,
        &sessao,
        "interno.organize",
        chave.as_deref(),
        json!({ "reason": entrada.reason, "operations": total, "response": resposta }),
    )
    .await?;
    tx.commit().await?;
    Ok((StatusCode::OK, Json(resposta)))
}

// ---------------------------------------------------------------- escrita interna: rascunhar_packet
#[derive(Debug, Deserialize)]
struct PacketsIn {
    schema: Option<String>,
    status: Option<String>,
    packet: Value,
}

const CODIGO_PROVISORIO: &str = "PKT-00000000-000";

/// Próximo `PKT-AAAAMMDD-NNN` do dia (fuso de São Paulo). Chamar com o lock de `packet-code` já tomado.
async fn proximo_codigo(tx: &mut Transaction<'_, Postgres>) -> Result<String, AppError> {
    let dia: String =
        sqlx::query_scalar("SELECT to_char(now() AT TIME ZONE 'America/Sao_Paulo', 'YYYYMMDD')")
            .fetch_one(&mut **tx)
            .await?;
    let ultimo: i32 = sqlx::query_scalar(
        "SELECT coalesce(max(substr(code, 14)::int), 0) FROM painel.packets WHERE code ~ ('^PKT-' || $1 || '-[0-9]{3}$')",
    )
    .bind(&dia)
    .fetch_one(&mut **tx)
    .await?;
    if ultimo >= 999 {
        return Err(AppError::Conflict(
            "Limite de 999 packets por dia atingido".to_string(),
        ));
    }
    Ok(format!("PKT-{dia}-{:03}", ultimo + 1))
}

async fn rascunhar_packet(
    State(state): State<AppState>,
    sessao: Sessao,
    headers: HeaderMap,
    corpo: Bytes,
) -> Result<(StatusCode, Json<Value>), AppError> {
    let entrada: PacketsIn = ler_corpo(&corpo)?;
    if entrada
        .schema
        .as_deref()
        .is_some_and(|s| s != "a2a.packet.v1")
    {
        return Err(AppError::ValidationFailed(
            "schema deve ser a2a.packet.v1".to_string(),
        ));
    }
    if entrada.status.as_deref().is_some_and(|s| s != "draft") {
        return Err(AppError::ValidationFailed(
            "Só é possível criar packet em 'draft'".to_string(),
        ));
    }
    let Value::Object(mut packet) = entrada.packet else {
        return Err(AppError::ValidationFailed(
            "'packet' deve ser um objeto".to_string(),
        ));
    };
    packet.insert("schema".to_string(), json!("a2a.packet.v1"));
    // O código é da API: o que o agente mandar é ignorado. Valida com um código provisório antes de pegar o lock.
    packet.insert("code".to_string(), json!(CODIGO_PROVISORIO));
    TaskPacket::validar_valor_json(&Value::Object(packet.clone()))?;

    let chave = chave_idempotencia(&headers);
    let mut tx = state.pool.begin().await?;
    if let Some(k) = &chave {
        if let Some(anterior) = resposta_anterior(&mut tx, "interno.packets", k).await? {
            return Ok((StatusCode::OK, Json(anterior)));
        }
    }
    let slug = packet
        .get("project")
        .and_then(Value::as_str)
        .unwrap_or_default()
        .to_string();
    let project_id = id_do_projeto(&mut tx, &slug).await?;

    sqlx::query("SELECT pg_advisory_xact_lock(hashtextextended('packet-code', 0))")
        .execute(&mut *tx)
        .await?;
    let code = proximo_codigo(&mut tx).await?;
    packet.insert("code".to_string(), json!(code));
    let body = Value::Object(packet);
    let p = TaskPacket::validar_valor_json(&body)?;

    // Se o agente já criou a tarefa (mesmo projeto e mesmo título, ainda sem packet), o packet **assume** essa tarefa em vez
    // de criar outra igual (o teste vivo de 2026-10-28 mostrou duas tarefas "BFF com SSE sem buffer").
    let existente: Option<Uuid> = sqlx::query_scalar(
        r#"
        SELECT t.id FROM painel.tasks t
         WHERE t.project_id = $1 AND lower(t.title) = lower($2) AND t.status IN ('backlog', 'ready')
           AND NOT EXISTS (SELECT 1 FROM painel.packets pk WHERE pk.task_id = t.id)
         ORDER BY t.created_at DESC LIMIT 1
         FOR UPDATE
        "#,
    )
    .bind(project_id)
    .bind(&p.title)
    .fetch_optional(&mut *tx)
    .await?;
    let acceptance = serde_json::to_value(&p.acceptance).unwrap_or_else(|_| json!([]));
    let budget = serde_json::to_value(&p.budget_hint).unwrap_or_else(|_| json!({}));
    let task_id: Uuid = match existente {
        Some(id) => {
            sqlx::query(
                r#"
                UPDATE painel.tasks
                   SET status = 'ready', branch = $2, ref_commit = $3, acceptance = $4, budget_hint = $5,
                       description_md = CASE WHEN coalesce(trim(description_md), '') = '' THEN $6 ELSE description_md END
                 WHERE id = $1
                "#,
            )
            .bind(id)
            .bind(&p.branch)
            .bind(&p.ref_commit)
            .bind(&acceptance)
            .bind(&budget)
            .bind(&p.objective_md)
            .execute(&mut *tx)
            .await?;
            id
        }
        None => {
            sqlx::query_scalar(
                r#"
                INSERT INTO painel.tasks (project_id, title, description_md, status, branch, ref_commit, acceptance, budget_hint, source)
                VALUES ($1, $2, $3, 'ready', $4, $5, $6, $7, 'chat')
                RETURNING id
                "#,
            )
            .bind(project_id)
            .bind(&p.title)
            .bind(&p.objective_md)
            .bind(&p.branch)
            .bind(&p.ref_commit)
            .bind(&acceptance)
            .bind(&budget)
            .fetch_one(&mut *tx)
            .await?
        }
    };
    let packet_id: Uuid = sqlx::query_scalar(
        "INSERT INTO painel.packets (code, task_id, body, status) VALUES ($1, $2, $3, 'draft') RETURNING id",
    )
    .bind(&code)
    .bind(task_id)
    .bind(&body)
    .fetch_one(&mut *tx)
    .await?;

    let resposta = json!({ "code": code, "status": "draft", "packet_id": packet_id, "task_id": task_id, "task_reused": existente.is_some() });
    auditar(
        &mut tx,
        &sessao,
        "interno.packets",
        chave.as_deref().or(Some(&code)),
        json!({ "code": code, "task_id": task_id, "response": resposta }),
    )
    .await?;
    tx.commit().await?;
    Ok((StatusCode::CREATED, Json(resposta)))
}

// ---------------------------------------------------------------- uso do modelo (llm_usage)
#[derive(Debug, Deserialize)]
struct UsoIn {
    thread_id: Option<String>,
    task_id: Option<String>,
    layer: String,
    model: String,
    #[serde(default)]
    input_tokens: i64,
    #[serde(default)]
    output_tokens: i64,
    #[serde(default, alias = "cache_write_tokens")]
    cache_creation_input_tokens: i64,
    #[serde(default, alias = "cache_read_tokens")]
    cache_read_input_tokens: i64,
    #[serde(default)]
    cost_usd: f64,
    request_id: String,
    purpose: Option<String>,
    tool_names: Option<Vec<String>>,
    /// Conta da API que cobrou: vega | spider | distilla | assinatura.
    conta: Option<String>,
}

fn como_i32(n: i64, campo: &str) -> Result<i32, AppError> {
    i32::try_from(n).ok().filter(|v| *v >= 0).ok_or_else(|| {
        AppError::ValidationFailed(format!("'{campo}' deve estar entre 0 e 2147483647"))
    })
}

async fn gravar_usage(
    State(state): State<AppState>,
    _s: Sessao,
    corpo: Bytes,
) -> Result<(StatusCode, Json<Value>), AppError> {
    let u: UsoIn = ler_corpo(&corpo)?;
    if !matches!(u.layer.as_str(), "scout" | "worker" | "manager") {
        return Err(AppError::ValidationFailed(
            "'layer' deve ser scout, worker ou manager".to_string(),
        ));
    }
    if u.request_id.trim().is_empty() || u.request_id.len() > 200 || u.model.trim().is_empty() {
        return Err(AppError::ValidationFailed(
            "'request_id' e 'model' são obrigatórios".to_string(),
        ));
    }
    if !u.cost_usd.is_finite() || u.cost_usd < 0.0 || u.cost_usd >= 1.0e6 {
        return Err(AppError::ValidationFailed(
            "'cost_usd' deve ser um número entre 0 e 999999".to_string(),
        ));
    }
    if let Some(c) = u.conta.as_deref() {
        if !matches!(c, "vega" | "spider" | "distilla" | "assinatura") {
            return Err(AppError::ValidationFailed(
                "'conta' deve ser vega, spider, distilla ou assinatura".to_string(),
            ));
        }
    }
    // Uma conversa ou tarefa que não existe mais não deve perder o custo: a ligação fica vazia.
    let thread = u
        .thread_id
        .as_deref()
        .and_then(|t| Uuid::parse_str(t.trim()).ok());
    let task = u
        .task_id
        .as_deref()
        .and_then(|t| Uuid::parse_str(t.trim()).ok());
    let id: Option<Uuid> = sqlx::query_scalar(
        r#"
        INSERT INTO painel.llm_usage
          (thread_id, task_id, layer, model, input_tokens, output_tokens, cache_write_tokens, cache_read_tokens,
           cost_usd, tool_names, request_id, purpose, conta)
        VALUES ((SELECT id FROM painel.chat_threads WHERE id = $1), (SELECT id FROM painel.tasks WHERE id = $2),
                $3, $4, $5, $6, $7, $8, $9::float8::numeric, $10, $11, $12, $13)
        ON CONFLICT (request_id) DO NOTHING
        RETURNING id
        "#,
    )
    .bind(thread)
    .bind(task)
    .bind(&u.layer)
    .bind(&u.model)
    .bind(como_i32(u.input_tokens, "input_tokens")?)
    .bind(como_i32(u.output_tokens, "output_tokens")?)
    .bind(como_i32(u.cache_creation_input_tokens, "cache_creation_input_tokens")?)
    .bind(como_i32(u.cache_read_input_tokens, "cache_read_input_tokens")?)
    .bind(u.cost_usd)
    .bind(u.tool_names.unwrap_or_default())
    .bind(u.request_id.trim())
    .bind(u.purpose.as_deref().map(|p| p.chars().take(40).collect::<String>()))
    .bind(u.conta.as_deref())
    .fetch_optional(&state.pool)
    .await?;
    match id {
        Some(id) => Ok((
            StatusCode::CREATED,
            Json(json!({ "id": id, "status": "recorded" })),
        )),
        None => {
            let existente: Option<Uuid> =
                sqlx::query_scalar("SELECT id FROM painel.llm_usage WHERE request_id = $1")
                    .bind(u.request_id.trim())
                    .fetch_optional(&state.pool)
                    .await?;
            Ok((
                StatusCode::OK,
                Json(json!({ "id": existente, "status": "duplicated" })),
            ))
        }
    }
}

// ---------------------------------------------------------------- dono de conversa aberta por agente
#[derive(Debug, Deserialize)]
struct DonoIn {
    /// Conversa da pessoa que originou o pedido (ex.: a do VEGA gerenciado que chamou o Atlas).
    como_a_conversa: String,
}

/// Conversa aberta por um agente (o Atlas abre uma "Atlas: …" por pedido) passa a ter o mesmo dono da conversa da pessoa:
/// o teto do Vega por usuário (`usuarios::gasto_do_vega`) soma o uso pelo dono das mensagens e, na conversa sem mensagem
/// da pessoa (a do Atlas), pelo dono da conversa; assim o custo do Atlas entra no teto de quem pediu. Só preenche o que
/// está vazio (nunca troca um dono que já existe).
async fn herdar_dono_da_conversa(
    State(state): State<AppState>,
    _s: Sessao,
    Path(id): Path<String>,
    corpo: Bytes,
) -> Result<Json<Value>, AppError> {
    let d: DonoIn = ler_corpo(&corpo)?;
    let (Ok(alvo), Ok(origem)) = (
        Uuid::parse_str(id.trim()),
        Uuid::parse_str(d.como_a_conversa.trim()),
    ) else {
        return Err(AppError::ValidationFailed(
            "ids de conversa inválidos".to_string(),
        ));
    };
    let dono: Option<Uuid> = sqlx::query_scalar(
        r#"SELECT coalesce((SELECT user_id FROM painel.chat_messages WHERE thread_id = $1 AND role = 'user' AND user_id IS NOT NULL
                             ORDER BY created_at DESC LIMIT 1),
                           (SELECT user_id FROM painel.chat_threads WHERE id = $1))"#,
    )
    .bind(origem)
    .fetch_optional(&state.pool)
    .await?
    .flatten();
    let Some(dono) = dono else {
        return Ok(Json(json!({ "status": "sem_dono" })));
    };
    let mensagens = sqlx::query(
        "UPDATE painel.chat_messages SET user_id = $2 WHERE thread_id = $1 AND role = 'user' AND user_id IS NULL",
    )
    .bind(alvo)
    .bind(dono)
    .execute(&state.pool)
    .await?
    .rows_affected();
    sqlx::query("UPDATE painel.chat_threads SET user_id = $2 WHERE id = $1 AND user_id IS NULL")
        .bind(alvo)
        .bind(dono)
        .execute(&state.pool)
        .await?;
    Ok(Json(json!({ "status": "ok", "mensagens": mensagens })))
}

// ---------------------------------------------------------------- pending_actions
#[derive(Debug, Deserialize)]
struct PendingIn {
    thread_id: String,
    #[serde(alias = "tool_name")]
    tool: String,
    args: Value,
    summary: String,
}

async fn criar_pending_action(
    State(state): State<AppState>,
    sessao: Sessao,
    headers: HeaderMap,
    corpo: Bytes,
) -> Result<(StatusCode, Json<Value>), AppError> {
    let p: PendingIn = ler_corpo(&corpo)?;
    let thread_id = uuid_de(&p.thread_id, "thread_id")?;
    if !FERRAMENTAS_CONFIRM.contains(&p.tool.as_str()) {
        return Err(AppError::ValidationFailed(format!(
            "A ferramenta '{}' não é uma ação com confirmação (use: {})",
            p.tool,
            FERRAMENTAS_CONFIRM.join(", ")
        )));
    }
    let resumo = p.summary.trim();
    if resumo.is_empty() || resumo.chars().count() > 300 {
        return Err(AppError::ValidationFailed(
            "'summary' deve ter de 1 a 300 caracteres".to_string(),
        ));
    }
    if !p.args.is_object() {
        return Err(AppError::ValidationFailed(
            "'args' deve ser um objeto".to_string(),
        ));
    }
    // Falha cedo: argumentos que a aprovação não conseguiria executar não viram botão.
    acoes::interpretar(&p.tool, &p.args)?;

    let chave = chave_idempotencia(&headers);
    let mut tx = state.pool.begin().await?;
    if let Some(k) = &chave {
        if let Some(anterior) = resposta_anterior(&mut tx, "interno.pending-actions", k).await? {
            return Ok((StatusCode::OK, Json(anterior)));
        }
    }
    let existe = sqlx::query("SELECT 1 FROM painel.chat_threads WHERE id = $1")
        .bind(thread_id)
        .fetch_optional(&mut *tx)
        .await?;
    if existe.is_none() {
        return Err(AppError::NotFound(format!(
            "Conversa '{thread_id}' não encontrada"
        )));
    }
    let row = sqlx::query(
        r#"
        INSERT INTO painel.pending_actions (thread_id, tool_name, args, summary, status)
        VALUES ($1, $2, $3, $4, 'pending')
        RETURNING id, created_at, created_at + make_interval(mins => $5::int) AS expires_at
        "#,
    )
    .bind(thread_id)
    .bind(&p.tool)
    .bind(&p.args)
    .bind(resumo)
    .bind(EXPIRA_EM_MINUTOS as i32)
    .fetch_one(&mut *tx)
    .await?;
    let id: Uuid = row.get("id");
    let criada: DateTime<Utc> = row.get("created_at");
    let expira: DateTime<Utc> = row.get("expires_at");
    let resposta = json!({
        "id": id, "status": "pending", "tool": p.tool, "summary": resumo,
        "created_at": criada, "expires_at": expira,
    });
    auditar(
        &mut tx,
        &sessao,
        "interno.pending-actions",
        chave.as_deref().or(Some(&p.tool)),
        json!({ "pending_action_id": id, "tool": p.tool, "response": resposta }),
    )
    .await?;
    tx.commit().await?;
    // Piloto automático: a política da instalação aprova na hora (mesma execução do clique: tudo ou nada) e o agente
    // segue o turno sem esperar o botão. A auditoria ganha uma linha própria do ator `policy`.
    if state.config.autoaprova(&p.tool) {
        let d = acoes::decidir(&state, id, true).await?;
        crate::audit::gravar_audit_log(
            &state.pool,
            "policy",
            "auto_approve_pending_action",
            Some(&p.tool),
            json!({ "action_id": id, "status": d.status }),
        )
        .await
        .ok();
        let mut final_ = resposta;
        final_["status"] = json!(d.status);
        final_["auto_approved"] = json!(true);
        final_["result"] = d.detalhe;
        return Ok((StatusCode::CREATED, Json(final_)));
    }
    Ok((StatusCode::CREATED, Json(resposta)))
}

async fn ler_pending_action(
    State(state): State<AppState>,
    _s: Sessao,
    Path(id): Path<String>,
) -> Result<Json<Value>, AppError> {
    let nao_achou = || AppError::NotFound(format!("Ação pendente '{id}' não encontrada"));
    let uid = Uuid::parse_str(id.trim()).map_err(|_| nao_achou())?;
    // Venceu sem decisão: passa a `expired` na leitura (a conferência do agente nunca vê `pending` vencida).
    sqlx::query(
        "UPDATE painel.pending_actions SET status = 'expired', decided_at = now() WHERE id = $1 AND status = 'pending' AND created_at < now() - make_interval(mins => $2::int)",
    )
    .bind(uid)
    .bind(EXPIRA_EM_MINUTOS as i32)
    .execute(&state.pool)
    .await?;
    let v: Option<Value> = sqlx::query_scalar(
        r#"
        SELECT jsonb_build_object('id', id, 'status', status, 'tool', tool_name, 'summary', summary,
                                  'created_at', created_at, 'expires_at', created_at + make_interval(mins => $2::int),
                                  'decided_at', decided_at)
          FROM painel.pending_actions WHERE id = $1
        "#,
    )
    .bind(uid)
    .bind(EXPIRA_EM_MINUTOS as i32)
    .fetch_optional(&state.pool)
    .await?;
    v.map(Json).ok_or_else(nao_achou)
}
