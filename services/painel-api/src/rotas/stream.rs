use axum::{
    extract::{Query, State},
    http::HeaderMap,
    response::sse::{Event, KeepAlive, Sse},
    routing::get,
    Router,
};
use futures_util::stream::{self, Stream, StreamExt};
use serde::{Deserialize, Serialize};
use serde_json::{json, Value};
use sqlx::Row;
use std::{convert::Infallible, time::Duration};
use tokio_stream::wrappers::BroadcastStream;
use uuid::Uuid;

use crate::{erro::AppError, AppState};

pub fn rotas() -> Router<AppState> {
    Router::new().route("/stream", get(stream_handler))
}

#[derive(Debug, Serialize, Deserialize)]
pub struct StreamQuery {
    pub after_seq: Option<i64>,
}

async fn stream_handler(
    State(state): State<AppState>,
    headers: HeaderMap,
    Query(query): Query<StreamQuery>,
) -> Result<Sse<impl Stream<Item = Result<Event, Infallible>>>, AppError> {
    let last_event_id: Option<i64> = headers
        .get("Last-Event-ID")
        .and_then(|h| h.to_str().ok())
        .and_then(|s| s.parse().ok())
        .or(query.after_seq);

    let mut eventos_historicos: Vec<Event> = Vec::new();
    if let Some(after_seq) = last_event_id {
        if let Ok(rows) = sqlx::query(
            r#"
            SELECT seq, id, occurred_at, received_at, reporter_agent_id,
                   agent_id, run_id, project_id, task_id, type, severity,
                   summary, data, idempotency_key
            FROM painel.events
            WHERE seq > $1
            ORDER BY seq ASC
            LIMIT 500
            "#,
        )
        .bind(after_seq)
        .fetch_all(&state.pool)
        .await
        {
            for r in rows {
                let seq: i64 = r.get("seq");
                let eid: Uuid = r.get("id");
                let occurred_at: chrono::DateTime<chrono::Utc> = r.get("occurred_at");
                let received_at: chrono::DateTime<chrono::Utc> = r.get("received_at");
                let ev_type: String = r.get("type");
                let severity: String = r.get("severity");
                let summary: String = r.get("summary");
                let data: Value = r.get("data");
                let task_id: Option<Uuid> = r.get("task_id");
                let run_id: Option<Uuid> = r.get("run_id");
                let project_id: Option<Uuid> = r.get("project_id");

                let item_data = json!({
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
                let ev = Event::default()
                    .event("event")
                    .id(seq.to_string())
                    .data(item_data.to_string());
                eventos_historicos.push(ev);
            }
        }
    }

    // Um comentário logo na abertura: a Vercel (BFF) só repassa os cabeçalhos com o primeiro byte; sem ele, o
    // navegador ficava "Reconectando" até o primeiro ping (15 s) a cada tela aberta.
    let abertura = Event::default().comment("conectado");
    let stream_historico = stream::iter(std::iter::once(abertura).chain(eventos_historicos).map(Ok));

    let rx = state.broadcaster.subscribe();
    let stream_ao_vivo = BroadcastStream::new(rx).filter_map(|msg| async move {
        match msg {
            Ok(payload) => {
                let mut ev = Event::default()
                    .event(payload.event_type)
                    .data(payload.data.to_string());
                if let Some(id) = payload.id {
                    ev = ev.id(id.to_string());
                }
                Some(Ok(ev))
            }
            Err(_) => None,
        }
    });

    let combined = stream_historico.chain(stream_ao_vivo);

    Ok(Sse::new(combined).keep_alive(
        KeepAlive::new()
            .interval(Duration::from_secs(15))
            .text("ping"),
    ))
}
