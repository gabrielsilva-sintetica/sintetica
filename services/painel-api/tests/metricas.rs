//! Métricas de velocidade (2026-10-30): `GET /v1/painel/metrics/speed` e `GET /v1/interno/metrics/speed` calculam no
//! banco (`painel.metricas_de_velocidade`) a mediana e o p90 em minutos, sem inventar número; `painel.record_timing`
//! grava o horário real que o Grok já sabe.
mod comum;

use reqwest::StatusCode;
use serde_json::{json, Value};
use uuid::Uuid;

async fn tela(api: &comum::Api, rota: &str) -> (StatusCode, Value) {
    comum::corpo(
        api.http
            .get(format!("{}/v1/painel/{rota}", api.base))
            .send()
            .await
            .unwrap(),
    )
    .await
}

fn do_projeto<'a>(v: &'a Value, slug: &str) -> &'a Value {
    v["per_project"]
        .as_array()
        .unwrap()
        .iter()
        .find(|p| p["slug"] == slug)
        .unwrap_or_else(|| panic!("projeto {slug} fora de per_project: {v}"))
}

#[tokio::test]
async fn velocidade_de_tarefas_execucoes_e_horario_real() {
    let api = comum::iniciar().await;
    let s = comum::sufixo();
    let projeto = format!("proj-vel-{s}");
    let pid = api.projeto(&projeto).await;
    let agente = api.agente(&format!("agente-vel-{s}"), "claude_code").await;

    // duas tarefas entregues: lead 50 e 110 min (mediana 80); cycle 30 e 90 min
    for (slug, criada, iniciada) in [("t1", 60, 40), ("t2", 120, 100)] {
        sqlx::query(
            "INSERT INTO painel.tasks (project_id, slug, title, status, created_at, started_at, completed_at)
             VALUES ($1, $2, $2, 'done', now() - make_interval(mins => $3), now() - make_interval(mins => $4), now() - interval '10 minutes')",
        )
        .bind(pid)
        .bind(format!("{slug}-{s}"))
        .bind(criada)
        .bind(iniciada)
        .execute(&api.pool)
        .await
        .unwrap();
    }
    // uma tarefa importada já pronta (sem início, criada = concluída): fica fora da entrega e do lead time
    sqlx::query(
        "INSERT INTO painel.tasks (project_id, slug, title, status, created_at, completed_at)
         VALUES ($1, $2, 'Importada', 'done', now() - interval '5 minutes', now() - interval '5 minutes')",
    )
    .bind(pid)
    .bind(format!("imp-{s}"))
    .execute(&api.pool)
    .await
    .unwrap();
    // uma execução encerrada (20 min) e uma ativa
    sqlx::query(
        "INSERT INTO painel.runs (id, agent_id, project_id, tool, state, started_at, ended_at)
         VALUES (gen_random_uuid(), $1, $2, 'cursor_cloud', 'finished', now() - interval '30 minutes', now() - interval '10 minutes'),
                (gen_random_uuid(), $1, $2, 'cursor_cloud', 'working', now() - interval '5 minutes', null)",
    )
    .bind(agente)
    .bind(pid)
    .execute(&api.pool)
    .await
    .unwrap();

    let (st, v) = tela(&api, "metrics/speed?days=7").await;
    assert_eq!(st, StatusCode::OK, "{v}");
    assert_eq!(v["window_days"], 7);
    assert_eq!(v["tasks"]["per_day"].as_array().unwrap().len(), 7);
    let p = do_projeto(&v, &projeto);
    assert_eq!(p["delivered"], 2);
    assert!(v["tasks"]["imported"].as_i64().unwrap() >= 1, "{v}");
    assert_eq!(p["lead_time_p50_min"].as_f64(), Some(80.0));
    assert_eq!(p["active_runs"], 1);
    assert_eq!(p["finished_runs"], 1);
    assert!(v["runs"]["per_tool"]
        .as_array()
        .unwrap()
        .iter()
        .any(|t| t["tool"] == "cursor_cloud"));

    // janela fora de 1..90 é recusada (422); a porta do Vega responde igual
    let (st, _) = tela(&api, "metrics/speed?days=0").await;
    assert_eq!(st, StatusCode::UNPROCESSABLE_ENTITY);
    let (st, _) = tela(&api, "metrics/speed?days=abc").await;
    assert_eq!(st, StatusCode::UNPROCESSABLE_ENTITY);
    let (st, vi) = api.get("metrics/speed?days=30").await;
    assert_eq!(st, StatusCode::OK, "{vi}");
    assert_eq!(vi["window_days"], 30);

    // o Grok grava o horário real de uma tarefa que ele já sabe quando começou e terminou
    let t3: Uuid = sqlx::query_scalar(
        "INSERT INTO painel.tasks (project_id, slug, title, status) VALUES ($1, $2, 'Tarefa sem horário', 'done') RETURNING id",
    )
    .bind(pid)
    .bind(format!("t3-{s}"))
    .fetch_one(&api.pool)
    .await
    .unwrap();
    let r: Value = sqlx::query_scalar("SELECT painel.record_timing($1::jsonb)")
        .bind(json!({ "task": format!("t3-{s}"), "project": projeto,
                      "started_at": "2026-10-30T01:00:00Z", "completed_at": "2026-10-30T01:45:00Z" }))
        .fetch_one(&api.pool)
        .await
        .unwrap();
    assert_eq!(r["target"], "task");
    let ciclo: f64 = sqlx::query_scalar(
        "SELECT painel._minutos(started_at, completed_at)::float8 FROM painel.tasks WHERE id = $1",
    )
    .bind(t3)
    .fetch_one(&api.pool)
    .await
    .unwrap();
    assert_eq!(ciclo, 45.0);
    // a tarefa foi criada agora, mas o trabalho começou antes: a criação recua e o lead time existe
    let lead: f64 = sqlx::query_scalar(
        "SELECT painel._minutos(created_at, completed_at)::float8 FROM painel.tasks WHERE id = $1",
    )
    .bind(t3)
    .fetch_one(&api.pool)
    .await
    .unwrap();
    assert_eq!(lead, 45.0);

    // fim antes do início é recusado
    let erro = sqlx::query_scalar::<_, Value>("SELECT painel.record_timing($1::jsonb)")
        .bind(json!({ "task_id": t3, "started_at": "2026-10-30T02:00:00Z", "completed_at": "2026-10-30T01:00:00Z" }))
        .fetch_one(&api.pool)
        .await;
    assert!(erro.is_err());
}
