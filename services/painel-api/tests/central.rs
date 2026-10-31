//! Central de Comando (2026-10-30): `GET /v1/painel/central` e `GET /v1/interno/central` repassam `painel.central_resumo`
//! (camadas, latência por Diretor, fila, custo e cache, rotinas, cotas, pulsos e séries); `painel.central_amostrar`
//! grava a série e bate o pulso; `painel.central_pulso` registra a tarefa de quem executa.
mod comum;

use reqwest::StatusCode;
use serde_json::{json, Value};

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

#[tokio::test]
async fn resumo_da_central_amostra_e_pulso() {
    let api = comum::iniciar().await;
    let s = comum::sufixo();
    let diretor = format!("dir-central-{s}");
    let id = api.agente(&diretor, "grok_bot").await;

    // dois pedidos concluídos (10 e 30 min) e um ainda na fila
    sqlx::query(
        "INSERT INTO painel.commands (target_agent_id, kind, status, requires_confirmation, created_by, created_at, acked_at, finished_at)
         VALUES ($1, 'send_message', 'done', false, 'human', now() - interval '60 min', now() - interval '58 min', now() - interval '50 min'),
                ($1, 'send_message', 'done', false, 'human', now() - interval '90 min', now() - interval '85 min', now() - interval '60 min'),
                ($1, 'send_message', 'pending', false, 'human', now() - interval '20 min', null, null)",
    )
    .bind(id)
    .execute(&api.pool)
    .await
    .unwrap();

    // quem executa a tarefa recorrente bate o pulso
    let amostra: Value = sqlx::query_scalar("SELECT painel.central_amostrar($1::jsonb)")
        .bind(json!({ "por": "teste-rust" }))
        .fetch_one(&api.pool)
        .await
        .unwrap();
    assert!(amostra["amostras"].as_i64().unwrap() > 5, "{amostra}");
    let nota: Value = sqlx::query_scalar("SELECT painel.central_pulso($1::jsonb)")
        .bind(json!({ "slug": "central-nota-do-dia", "resumo": "Dia calmo." }))
        .fetch_one(&api.pool)
        .await
        .unwrap();
    assert_eq!(nota["resumo"], "Dia calmo.");

    let (st, v) = tela(&api, "central?days=7").await;
    assert_eq!(st, StatusCode::OK, "{v}");
    assert_eq!(v["janela_dias"], 7);
    for chave in ["camadas", "diretores", "fila", "vega", "rotinas", "contas", "pulsos", "series"] {
        assert!(v.get(chave).is_some(), "falta {chave}: {v}");
    }
    let d = v["diretores"]
        .as_array()
        .unwrap()
        .iter()
        .find(|x| x["slug"] == diretor.as_str())
        .unwrap_or_else(|| panic!("Diretor fora do resumo: {v}"));
    assert_eq!(d["p50_min"].as_f64(), Some(20.0));
    assert_eq!(d["pendentes"], 1);
    assert!(v["fila"]["na_fila"].as_i64().unwrap() >= 1);
    assert!(v["pulsos"]
        .as_array()
        .unwrap()
        .iter()
        .any(|p| p["slug"] == "central-amostra" && p["ok"] == true));

    // janela fora de 1..30 é recusada (422); a porta do Vega responde igual
    for ruim in ["central?days=0", "central?days=31", "central?days=abc"] {
        let (st, _) = tela(&api, ruim).await;
        assert_eq!(st, StatusCode::UNPROCESSABLE_ENTITY, "{ruim}");
    }
    let (st, vi) = api.get("central?days=14").await;
    assert_eq!(st, StatusCode::OK, "{vi}");
    assert_eq!(vi["janela_dias"], 14);
}
