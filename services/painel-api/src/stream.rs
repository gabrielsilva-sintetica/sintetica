use serde::{Deserialize, Serialize};
use serde_json::{json, Value};
use sqlx::postgres::PgListener;
use sqlx::{PgPool, Row};
use std::{
    sync::{
        atomic::{AtomicU64, Ordering},
        Arc,
    },
    time::Duration,
};
use tokio::sync::broadcast;
use uuid::Uuid;

/// Última vez (segundos desde a época) que o Atlas foi acordado por uma mudança no banco.
static ULTIMO_ACORDAR_ATLAS: AtomicU64 = AtomicU64::new(0);
const INTERVALO_ACORDAR_ATLAS_S: u64 = 60;

/// Endereço do Atlas (Fly, dorme sem uso); `ATLAS_URL` vazio desliga. Padrão: o app `sintetica-atlas`.
fn url_do_atlas() -> Option<String> {
    let u = std::env::var("ATLAS_URL").unwrap_or_else(|_| "https://sintetica-atlas.fly.dev".to_string());
    let u = u.trim().trim_end_matches('/').to_string();
    (!u.is_empty()).then_some(u)
}

/// Decide, no máximo uma vez por minuto, se esta mudança do banco deve acordar o Atlas.
fn deve_acordar_atlas(agora_s: u64) -> bool {
    let ultimo = ULTIMO_ACORDAR_ATLAS.load(Ordering::Relaxed);
    agora_s.saturating_sub(ultimo) >= INTERVALO_ACORDAR_ATLAS_S
        && ULTIMO_ACORDAR_ATLAS
            .compare_exchange(ultimo, agora_s, Ordering::Relaxed, Ordering::Relaxed)
            .is_ok()
}

/// Regra do Gabriel (03/11): toda informação que um agente de qualquer camada grava no banco acorda o Atlas (GET /healthz).
/// Em segundo plano, sem esperar e sem derrubar nada se o Atlas não responder.
fn acordar_atlas() {
    let agora_s = std::time::SystemTime::now()
        .duration_since(std::time::UNIX_EPOCH)
        .map(|d| d.as_secs())
        .unwrap_or(0);
    let Some(url) = url_do_atlas() else { return };
    if !deve_acordar_atlas(agora_s) {
        return;
    }
    tokio::spawn(async move {
        let r = reqwest::Client::new()
            .get(format!("{url}/healthz"))
            .timeout(Duration::from_secs(8))
            .send()
            .await;
        match r {
            Ok(r) => tracing::debug!("Atlas acordado por mudança no banco (HTTP {})", r.status()),
            Err(e) => tracing::warn!("Não consegui acordar o Atlas: {e}"),
        }
    });
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct SsePayload {
    pub event_type: String,
    pub id: Option<i64>,
    pub data: Value,
}

#[derive(Clone)]
pub struct StreamBroadcaster {
    sender: broadcast::Sender<SsePayload>,
    pool: PgPool,
}

impl StreamBroadcaster {
    pub fn new(pool: PgPool) -> (Self, broadcast::Sender<SsePayload>) {
        let (sender, _) = broadcast::channel(1000);
        let broadcaster = Self {
            sender: sender.clone(),
            pool,
        };
        (broadcaster, sender)
    }

    pub fn publish(&self, payload: SsePayload) {
        let _ = self.sender.send(payload);
    }

    pub fn subscribe(&self) -> broadcast::Receiver<SsePayload> {
        self.sender.subscribe()
    }

    pub fn pool(&self) -> &PgPool {
        &self.pool
    }

    /// Inicia o laço de escuta com auto-reconexão e backoff exponencial
    pub fn iniciar_escuta(self: Arc<Self>, database_url: String) {
        tokio::spawn(async move {
            let mut backoff = Duration::from_millis(500);
            let max_backoff = Duration::from_secs(10);

            loop {
                tracing::info!("Conectando listener PgListener em 'painel_changes'...");
                match PgListener::connect(&database_url).await {
                    Ok(mut listener) => {
                        if let Err(e) = listener.listen("painel_changes").await {
                            tracing::error!("Falha ao executar LISTEN painel_changes: {e}");
                            tokio::time::sleep(backoff).await;
                            backoff = (backoff * 2).min(max_backoff);
                            continue;
                        }
                        tracing::info!("LISTEN painel_changes ativo com sucesso!");
                        backoff = Duration::from_millis(500);

                        loop {
                            match listener.recv().await {
                                Ok(notification) => {
                                    let payload_str = notification.payload();
                                    self.processar_notificacao(payload_str).await;
                                }
                                Err(e) => {
                                    tracing::warn!("Queda na conexão do listener PgListener: {e}");
                                    break;
                                }
                            }
                        }
                    }
                    Err(e) => {
                        tracing::warn!(
                            "Erro ao conectar PgListener: {e}, tentando novamente em {:?}",
                            backoff
                        );
                    }
                }

                tokio::time::sleep(backoff).await;
                backoff = (backoff * 2).min(max_backoff);
            }
        });
    }

    async fn processar_notificacao(&self, payload_str: &str) {
        let parsed: Value = match serde_json::from_str(payload_str) {
            Ok(v) => v,
            Err(_) => return,
        };
        acordar_atlas();
        // execução nova no registro permanente acorda o Spider (ele roda em todo processo, só enquanto há tarefa)
        if parsed.get("t").and_then(|v| v.as_str()) == Some("registro_tarefas") && parsed.get("op").and_then(|v| v.as_str()) == Some("INSERT") {
            crate::spider::acordar_spider();
        }

        let tabela = match parsed.get("t").and_then(|v| v.as_str()) {
            Some(t) => t,
            None => return,
        };
        let id_str = match parsed.get("id").and_then(|v| v.as_str()) {
            Some(i) => i,
            None => return,
        };
        let id = match Uuid::parse_str(id_str) {
            Ok(u) => u,
            Err(_) => return,
        };

        match tabela {
            "events" => {
                if let Ok(Some(r)) = sqlx::query(
                    r#"
                    SELECT seq, id, occurred_at, received_at, reporter_agent_id,
                           agent_id, run_id, project_id, task_id, type, severity,
                           summary, data, idempotency_key
                    FROM painel.events
                    WHERE id = $1
                    "#,
                )
                .bind(id)
                .fetch_optional(&self.pool)
                .await
                {
                    let seq: i64 = r.get("seq");
                    let eid: Uuid = r.get("id");
                    let occurred_at: chrono::DateTime<chrono::Utc> = r.get("occurred_at");
                    let received_at: chrono::DateTime<chrono::Utc> = r.get("received_at");
                    let ev_type: String = r.get("type");
                    let severity: String = r.get("severity");
                    if severity == "error" || severity == "critical" {
                        crate::spider::acordar_spider();
                    }
                    let summary: String = r.get("summary");
                    let data: Value = r.get("data");
                    let task_id: Option<Uuid> = r.get("task_id");
                    let run_id: Option<Uuid> = r.get("run_id");
                    let project_id: Option<Uuid> = r.get("project_id");

                    let event_data = json!({
                        "seq": seq,
                        "id": eid,
                        "occurred_at": occurred_at,
                        "received_at": received_at,
                        "type": ev_type,
                        "severity": severity,
                        "summary": summary,
                        "data": data,
                        "task_id": task_id,
                        "run_id": run_id,
                        "project_id": project_id,
                    });
                    self.publish(SsePayload {
                        event_type: "event".to_string(),
                        id: Some(seq),
                        data: event_data,
                    });
                }
            }
            "runs" => {
                if let Ok(Some(r)) = sqlx::query(
                    r#"
                    SELECT id, agent_id, project_id, task_id, tool, state, summary, last_event_at
                    FROM painel.runs
                    WHERE id = $1
                    "#,
                )
                .bind(id)
                .fetch_optional(&self.pool)
                .await
                {
                    let run_id: Uuid = r.get("id");
                    let agent_id: Option<Uuid> = r.get("agent_id");
                    let project_id: Option<Uuid> = r.get("project_id");
                    let task_id: Option<Uuid> = r.get("task_id");
                    let tool: String = r.get("tool");
                    let state: String = r.get("state");
                    let summary: Option<String> = r.get("summary");
                    let last_event_at: Option<chrono::DateTime<chrono::Utc>> =
                        r.get("last_event_at");

                    self.publish(SsePayload {
                        event_type: "run".to_string(),
                        id: None,
                        data: json!({
                            "id": run_id,
                            "agent_id": agent_id,
                            "project_id": project_id,
                            "task_id": task_id,
                            "tool": tool,
                            "state": state,
                            "summary": summary,
                            "last_event_at": last_event_at
                        }),
                    });
                }
            }
            "tasks" => {
                if let Ok(Some(r)) = sqlx::query(
                    r#"
                    SELECT id, project_id, title, status, priority, progress, updated_at
                    FROM painel.tasks
                    WHERE id = $1
                    "#,
                )
                .bind(id)
                .fetch_optional(&self.pool)
                .await
                {
                    let tid: Uuid = r.get("id");
                    let pid: Uuid = r.get("project_id");
                    let title: String = r.get("title");
                    let status: String = r.get("status");
                    let priority: i16 = r.get("priority");
                    let progress: i16 = r.get("progress");
                    let updated_at: chrono::DateTime<chrono::Utc> = r.get("updated_at");

                    self.publish(SsePayload {
                        event_type: "task".to_string(),
                        id: None,
                        data: json!({
                            "id": tid,
                            "project_id": pid,
                            "title": title,
                            "status": status,
                            "priority": priority,
                            "progress": progress,
                            "updated_at": updated_at
                        }),
                    });
                }
            }
            "commands" => {
                if let Ok(Some(r)) = sqlx::query(
                    r#"
                    SELECT id, seq, target_agent_id, kind, status, payload, created_at
                    FROM painel.commands
                    WHERE id = $1
                    "#,
                )
                .bind(id)
                .fetch_optional(&self.pool)
                .await
                {
                    let cid: Uuid = r.get("id");
                    let seq: i64 = r.get("seq");
                    let target_agent_id: Uuid = r.get("target_agent_id");
                    let kind: String = r.get("kind");
                    let status: String = r.get("status");
                    let payload: Value = r.get("payload");
                    let created_at: chrono::DateTime<chrono::Utc> = r.get("created_at");

                    self.publish(SsePayload {
                        event_type: "command".to_string(),
                        id: Some(seq),
                        data: json!({
                            "id": cid,
                            "seq": seq,
                            "target_agent_id": target_agent_id,
                            "kind": kind,
                            "status": status,
                            "payload": payload,
                            "created_at": created_at
                        }),
                    });
                }
            }
            "agents" => {
                if let Ok(Some(r)) = sqlx::query(
                    r#"
                    SELECT id, slug, status, last_seen_at
                    FROM painel.agents
                    WHERE id = $1
                    "#,
                )
                .bind(id)
                .fetch_optional(&self.pool)
                .await
                {
                    let aid: Uuid = r.get("id");
                    let slug: String = r.get("slug");
                    let status: String = r.get("status");
                    let last_seen_at: Option<chrono::DateTime<chrono::Utc>> = r.get("last_seen_at");

                    self.publish(SsePayload {
                        event_type: "agent".to_string(),
                        id: None,
                        data: json!({
                            "id": aid,
                            "slug": slug,
                            "status": status,
                            "last_seen_at": last_seen_at
                        }),
                    });
                }
            }
            "pending_actions" => {
                if let Ok(Some(r)) = sqlx::query(
                    r#"
                    SELECT id, thread_id, tool_name, summary, status, created_at
                    FROM painel.pending_actions
                    WHERE id = $1
                    "#,
                )
                .bind(id)
                .fetch_optional(&self.pool)
                .await
                {
                    let pid: Uuid = r.get("id");
                    let thread_id: Uuid = r.get("thread_id");
                    let tool_name: String = r.get("tool_name");
                    let summary: String = r.get("summary");
                    let status: String = r.get("status");
                    let created_at: chrono::DateTime<chrono::Utc> = r.get("created_at");

                    self.publish(SsePayload {
                        event_type: "pending_action".to_string(),
                        id: None,
                        data: json!({
                            "id": pid,
                            "thread_id": thread_id,
                            "tool_name": tool_name,
                            "summary": summary,
                            "status": status,
                            "created_at": created_at
                        }),
                    });
                }
            }
            // D1: conversa com os agentes da frota (ida e volta) e avisos do VEGA Retro.
            "agent_messages" => {
                if let Ok(Some(r)) = sqlx::query(
                    r#"SELECT m.seq, m.thread_id, m.direction, m.author, left(m.text, 280) AS texto, m.created_at,
                              b.slug AS bot, f.slug AS foco
                         FROM painel.agent_messages m
                         JOIN painel.agents b ON b.id = m.bot_agent_id
                         LEFT JOIN painel.agents f ON f.id = m.focus_agent_id
                        WHERE m.id = $1"#,
                )
                .bind(id)
                .fetch_optional(&self.pool)
                .await
                {
                    let thread_id: Option<Uuid> = r.get("thread_id");
                    let created_at: chrono::DateTime<chrono::Utc> = r.get("created_at");
                    self.publish(SsePayload {
                        event_type: "agent_message".to_string(),
                        id: None,
                        data: json!({
                            "id": id,
                            "seq": r.get::<i64, _>("seq"),
                            "thread_id": thread_id,
                            "direction": r.get::<String, _>("direction"),
                            "author": r.get::<String, _>("author"),
                            "text": r.get::<String, _>("texto"),
                            "bot": r.get::<String, _>("bot"),
                            "focus": r.get::<Option<String>, _>("foco"),
                            "created_at": created_at
                        }),
                    });
                }
            }
            "system_notices" => {
                if let Ok(Some(r)) = sqlx::query(
                    "SELECT kind, title, body, requires_reload, created_by, created_at, ends_at FROM painel.system_notices WHERE id = $1",
                )
                .bind(id)
                .fetch_optional(&self.pool)
                .await
                {
                    let created_at: chrono::DateTime<chrono::Utc> = r.get("created_at");
                    let ends_at: Option<chrono::DateTime<chrono::Utc>> = r.get("ends_at");
                    self.publish(SsePayload {
                        event_type: "notice".to_string(),
                        id: None,
                        data: json!({
                            "id": id,
                            "kind": r.get::<String, _>("kind"),
                            "title": r.get::<String, _>("title"),
                            "body": r.get::<Option<String>, _>("body"),
                            "requires_reload": r.get::<bool, _>("requires_reload"),
                            "created_by": r.get::<String, _>("created_by"),
                            "created_at": created_at,
                            "ends_at": ends_at
                        }),
                    });
                }
            }
            // C3: conversa de WhatsApp (importação, mensagem ao vivo, troca de cliente) vira "whatsapp"; a tela busca de novo.
            "whatsapp_chats" => {
                if let Ok(Some(r)) = sqlx::query(
                    "SELECT client_id, project_id, last_message_at FROM painel.whatsapp_chats WHERE id = $1",
                )
                .bind(id)
                .fetch_optional(&self.pool)
                .await
                {
                    let client_id: Option<Uuid> = r.get("client_id");
                    let project_id: Option<Uuid> = r.get("project_id");
                    let ultima: Option<chrono::DateTime<chrono::Utc>> = r.get("last_message_at");
                    self.publish(SsePayload {
                        event_type: "whatsapp".to_string(),
                        id: None,
                        data: json!({
                            "id": id,
                            "op": parsed.get("op").and_then(|v| v.as_str()).unwrap_or("UPDATE"),
                            "client_id": client_id,
                            "project_id": project_id,
                            "last_message_at": ultima
                        }),
                    });
                }
            }
            // C2: clientes, CRM, atividades e rotinas viram um evento só ("client"); as telas buscam de novo.
            // C4: a proposta do negócio e as versões geradas pelo Vega também (a gaveta do negócio recarrega).
            "clients" | "crm_deals" | "client_activities" | "vega_routines" | "crm_proposals"
            | "crm_proposal_versions" => {
                let consulta = match tabela {
                    "clients" => "SELECT id AS client_id, updated_at FROM painel.clients WHERE id = $1",
                    "crm_deals" => "SELECT client_id, updated_at FROM painel.crm_deals WHERE id = $1",
                    "crm_proposals" => "SELECT client_id, updated_at FROM painel.crm_proposals WHERE id = $1",
                    "crm_proposal_versions" => {
                        "SELECT p.client_id, coalesce(v.finished_at, v.created_at) AS updated_at
                           FROM painel.crm_proposal_versions v JOIN painel.crm_proposals p ON p.id = v.proposal_id
                          WHERE v.id = $1"
                    }
                    "client_activities" => {
                        "SELECT client_id, updated_at FROM painel.client_activities WHERE id = $1"
                    }
                    _ => "SELECT NULL::uuid AS client_id, updated_at FROM painel.vega_routines WHERE id = $1",
                };
                if let Ok(Some(r)) = sqlx::query(consulta)
                    .bind(id)
                    .fetch_optional(&self.pool)
                    .await
                {
                    let client_id: Option<Uuid> = r.get("client_id");
                    let updated_at: chrono::DateTime<chrono::Utc> = r.get("updated_at");
                    self.publish(SsePayload {
                        event_type: "client".to_string(),
                        id: None,
                        data: json!({
                            "id": id,
                            "table": tabela,
                            "op": parsed.get("op").and_then(|v| v.as_str()).unwrap_or("UPDATE"),
                            "client_id": client_id,
                            "updated_at": updated_at
                        }),
                    });
                }
            }
            _ => {}
        }
    }
}

#[cfg(test)]
mod testes_acordar_atlas {
    use super::*;

    #[test]
    fn acorda_no_maximo_uma_vez_por_minuto() {
        ULTIMO_ACORDAR_ATLAS.store(0, Ordering::Relaxed);
        assert!(deve_acordar_atlas(1_000_000));
        assert!(!deve_acordar_atlas(1_000_030));
        assert!(deve_acordar_atlas(1_000_061));
    }
}
