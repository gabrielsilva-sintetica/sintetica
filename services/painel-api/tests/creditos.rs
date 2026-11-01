//! Créditos da API (`/v1/painel/creditos*`): só admin e quem tem `acesso_creditos`; registrar, apagar, validar e estimar.
mod comum;

use comum::*;
use painel_api::auth::hash_senha;
use reqwest::{Method, StatusCode};
use serde_json::{json, Value};

/// Cria o usuário e devolve o cookie da sessão.
async fn entrar(api: &Api, role: &str, acesso: bool) -> (String, uuid::Uuid) {
    let nome = format!("cred-{}", comum::sufixo());
    let id: uuid::Uuid = sqlx::query_scalar(
        "INSERT INTO painel.panel_users (username, password_hash, role, acesso_creditos) VALUES ($1, $2, $3, $4) RETURNING id",
    )
    .bind(&nome)
    .bind(hash_senha("senha-de-teste-123").unwrap())
    .bind(role)
    .bind(acesso)
    .fetch_one(&api.pool)
    .await
    .unwrap();
    let r = api
        .http
        .post(format!("{}/v1/painel/auth/login", api.base))
        .header("user-agent", "Mozilla/5.0 (Windows NT 10.0) Chrome/130")
        .json(&json!({ "username": nome, "password": "senha-de-teste-123" }))
        .send()
        .await
        .unwrap();
    assert_eq!(r.status(), StatusCode::OK);
    let token = r
        .headers()
        .get_all("set-cookie")
        .iter()
        .filter_map(|v| v.to_str().ok())
        .find_map(|v| v.strip_prefix("painel_session=").map(|r| r.split(';').next().unwrap().to_string()))
        .expect("cookie da sessão");
    (format!("painel_session={token}"), id)
}

async fn chamar(api: &Api, cookie: Option<&str>, m: Method, rota: &str, corpo: Option<Value>) -> (StatusCode, Value) {
    let mut r = api.http.request(m, format!("{}/v1/painel/{rota}", api.base));
    if let Some(c) = cookie {
        r = r.header("cookie", c);
    }
    if let Some(c) = corpo {
        r = r.json(&c);
    }
    let resp = r.send().await.unwrap();
    let st = resp.status();
    (st, resp.json().await.unwrap_or(Value::Null))
}

#[tokio::test]
async fn so_quem_tem_acesso_ve_os_creditos() {
    let api = comum::iniciar().await;
    let (sem, _) = entrar(&api, "operator", false).await;
    let (com, _) = entrar(&api, "operator", true).await;
    let (admin, _) = entrar(&api, "admin", false).await;

    let (st, _) = chamar(&api, None, Method::GET, "creditos", None).await;
    assert_eq!(st, StatusCode::UNAUTHORIZED);
    let (st, _) = chamar(&api, Some(&sem), Method::GET, "creditos", None).await;
    assert_eq!(st, StatusCode::FORBIDDEN);
    let (st, _) = chamar(&api, Some(&sem), Method::POST, "creditos/recargas", Some(json!({ "valor_usd": 10 }))).await;
    assert_eq!(st, StatusCode::FORBIDDEN);
    for c in [&com, &admin] {
        let (st, r) = chamar(&api, Some(c), Method::GET, "creditos", None).await;
        assert_eq!(st, StatusCode::OK, "{r}");
        assert!(r["por_dia"].as_array().unwrap().len() == 30, "{r}");
    }
    // o /me diz quem pode, para o menu
    let (_, eu) = chamar(&api, Some(&com), Method::GET, "me", None).await;
    assert_eq!(eu["creditos"], true);
    let (_, eu) = chamar(&api, Some(&sem), Method::GET, "me", None).await;
    assert_eq!(eu["creditos"], false);
    let (_, eu) = chamar(&api, Some(&admin), Method::GET, "me", None).await;
    assert_eq!(eu["creditos"], true);
}

#[tokio::test]
async fn registrar_apagar_e_validar_recargas() {
    let api = comum::iniciar().await;
    let (c, _) = entrar(&api, "operator", true).await;
    sqlx::query("DELETE FROM painel.api_creditos").execute(&api.pool).await.unwrap();

    let (st, r) = chamar(&api, Some(&c), Method::GET, "creditos", None).await;
    assert_eq!(st, StatusCode::OK);
    assert!(r["saldo_estimado_usd"].is_null(), "sem recarga não há saldo: {r}");

    for ruim in [json!({ "valor_usd": 0 }), json!({ "valor_usd": -5 }), json!({ "valor_usd": 100001 }), json!({ "valor_usd": 5, "carregado_em": "ontem" })] {
        let (st, r) = chamar(&api, Some(&c), Method::POST, "creditos/recargas", Some(ruim.clone())).await;
        assert_eq!(st, StatusCode::UNPROCESSABLE_ENTITY, "{ruim}: {r}");
    }

    let (st, r) = chamar(&api, Some(&c), Method::POST, "creditos/recargas", Some(json!({ "valor_usd": 50.256, "nota": "teste" }))).await;
    assert_eq!(st, StatusCode::CREATED, "{r}");
    assert_eq!(r["total_carregado_usd"].as_f64().unwrap(), 50.26);
    assert!(r["saldo_estimado_usd"].as_f64().is_some(), "{r}");
    assert!(r["saldo_estimado_usd"].as_f64().unwrap() <= 50.26);
    let id = r["recargas"][0]["id"].as_str().unwrap().to_string();

    let (st, r) = chamar(&api, Some(&c), Method::PATCH, "creditos/config", Some(json!({ "alerta_saldo_usd": 25, "alerta_dias": 5 }))).await;
    assert_eq!(st, StatusCode::OK, "{r}");
    assert_eq!(r["config"]["alerta_saldo_usd"].as_f64().unwrap(), 25.0);
    let (st, _) = chamar(&api, Some(&c), Method::PATCH, "creditos/config", Some(json!({ "alerta_dias": -1 }))).await;
    assert_eq!(st, StatusCode::UNPROCESSABLE_ENTITY);

    let (st, r) = chamar(&api, Some(&c), Method::DELETE, &format!("creditos/recargas/{id}"), None).await;
    assert_eq!(st, StatusCode::OK, "{r}");
    assert!(r["saldo_estimado_usd"].is_null() && r["recargas"].as_array().unwrap().is_empty(), "{r}");
    let (st, _) = chamar(&api, Some(&c), Method::DELETE, &format!("creditos/recargas/{id}"), None).await;
    assert_eq!(st, StatusCode::NOT_FOUND);
}
