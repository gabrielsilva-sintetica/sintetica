//! Usuários e auditoria: quem chama (cookie da sessão), "visto por último" e tela aberta, auditoria das escritas com
//! frase legível, tela do admin (só o Gabriel) e teto de gasto do Vega por usuário.
mod comum;

use comum::*;
use painel_api::auth::hash_senha;
use reqwest::StatusCode;
use serde_json::{json, Value};
use std::time::Duration;
use uuid::Uuid;

struct Pessoa {
    id: Uuid,
    cookie: String,
}

async fn pessoa(api: &Api, nome: &str, role: &str) -> Pessoa {
    let id: Uuid = sqlx::query_scalar(
        "INSERT INTO painel.panel_users (username, password_hash, role) VALUES ($1, $2, $3) RETURNING id",
    )
    .bind(nome)
    .bind(hash_senha("senha-de-teste-123").unwrap())
    .bind(role)
    .fetch_one(&api.pool)
    .await
    .unwrap();
    let r = api
        .http
        .post(format!("{}/v1/painel/auth/login", api.base))
        .header("user-agent", "Mozilla/5.0 (Windows NT 10.0) Chrome/130")
        .header("x-forwarded-for", "200.1.2.3, 10.0.0.1")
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
    Pessoa { id, cookie: format!("painel_session={token}") }
}

async fn como(api: &Api, p: &Pessoa, m: reqwest::Method, rota: &str, corpo: Option<Value>) -> (StatusCode, Value) {
    let mut r = api
        .http
        .request(m, format!("{}/v1/painel/{rota}", api.base))
        .header("cookie", &p.cookie);
    if let Some(c) = corpo {
        r = r.json(&c);
    }
    corpo_de(r.send().await.unwrap()).await
}

async fn corpo_de(r: reqwest::Response) -> (StatusCode, Value) {
    let st = r.status();
    let t = r.text().await.unwrap();
    (st, serde_json::from_str(&t).unwrap_or(Value::Null))
}

async fn frases(api: &Api, user: Uuid, minimo: usize) -> Vec<String> {
    // A auditoria é gravada em segundo plano: espera um pouco.
    for _ in 0..30 {
        let v: Vec<String> = sqlx::query_scalar("SELECT summary FROM painel.user_activity WHERE user_id = $1 ORDER BY id")
            .bind(user)
            .fetch_all(&api.pool)
            .await
            .unwrap();
        if v.len() >= minimo {
            return v;
        }
        tokio::time::sleep(Duration::from_millis(100)).await;
    }
    sqlx::query_scalar("SELECT summary FROM painel.user_activity WHERE user_id = $1 ORDER BY id")
        .bind(user)
        .fetch_all(&api.pool)
        .await
        .unwrap()
}

#[tokio::test]
async fn auditoria_usuarios_ativos_e_tela_so_do_admin() {
    let api = iniciar().await;
    let s = sufixo();
    let admin = pessoa(&api, &format!("adm-{s}"), "admin").await;
    let bruno = pessoa(&api, &format!("op-{s}"), "operator").await;

    let (st, eu) = como(&api, &bruno, reqwest::Method::GET, "me", None).await;
    assert_eq!(st, StatusCode::OK, "{eu}");
    assert_eq!(eu["role"], "operator");
    let (st, _) = como(&api, &bruno, reqwest::Method::POST, "me/visit", Some(json!({ "path": "/clientes/crm", "tela": "CRM" }))).await;
    assert_eq!(st, StatusCode::NO_CONTENT);
    let p = format!("proj-{s}");
    let (st, b) = como(&api, &bruno, reqwest::Method::POST, "projects", Some(json!({ "slug": p, "name": "Projeto do Bruno", "kind": "internal" }))).await;
    assert!(st.is_success(), "{b}");

    let f = frases(&api, bruno.id, 3).await;
    assert!(f.contains(&"Entrou no painel".to_string()), "{f:?}");
    assert!(f.contains(&"Abriu CRM".to_string()), "{f:?}");
    assert!(f.iter().any(|x| x == "Criou o projeto “Projeto do Bruno”"), "{f:?}");

    // Só o admin vê usuários e auditoria.
    assert_eq!(como(&api, &bruno, reqwest::Method::GET, "admin/users", None).await.0, StatusCode::FORBIDDEN);
    assert_eq!(como(&api, &bruno, reqwest::Method::GET, "admin/activity", None).await.0, StatusCode::FORBIDDEN);
    assert_eq!(
        corpo_de(api.http.get(format!("{}/v1/painel/admin/users", api.base)).send().await.unwrap()).await.0,
        StatusCode::UNAUTHORIZED
    );
    let (st, u) = como(&api, &admin, reqwest::Method::GET, "admin/users", None).await;
    assert_eq!(st, StatusCode::OK, "{u}");
    let linha = u["items"].as_array().unwrap().iter().find(|x| x["id"] == json!(bruno.id)).unwrap().clone();
    assert_eq!(linha["online"], true, "{linha}");
    assert_eq!(linha["last_path"], "CRM");
    assert_eq!(linha["ip"], "200.1.2.3");
    assert!(linha["user_agent"].as_str().unwrap().contains("Chrome"));
    let (st, a) = como(&api, &admin, reqwest::Method::GET, &format!("admin/activity?user={}&kind=telas", bruno.id), None).await;
    assert_eq!(st, StatusCode::OK);
    assert_eq!(a["items"][0]["summary"], "Abriu CRM", "{a}");
}

#[tokio::test]
async fn teto_do_vega_barra_o_usuario_que_passou_do_limite() {
    let api = iniciar().await;
    let s = sufixo();
    let admin = pessoa(&api, &format!("adm2-{s}"), "admin").await;
    let bruno = pessoa(&api, &format!("op2-{s}"), "operator").await;

    let (st, t) = como(&api, &bruno, reqwest::Method::POST, "chat/threads", Some(json!({}))).await;
    assert_eq!(st, StatusCode::CREATED, "{t}");
    let thread = Uuid::parse_str(t["id"].as_str().unwrap()).unwrap();
    let dono: Option<Uuid> = sqlx::query_scalar("SELECT user_id FROM painel.chat_threads WHERE id = $1")
        .bind(thread)
        .fetch_one(&api.pool)
        .await
        .unwrap();
    assert_eq!(dono, Some(bruno.id), "a conversa é de quem abriu");

    // Um turno do Bruno que custou US$ 0,60 hoje.
    sqlx::query("INSERT INTO painel.chat_messages (thread_id, role, content, user_id, created_at) VALUES ($1, 'user', '[]', $2, now() - interval '1 minute')")
        .bind(thread)
        .bind(bruno.id)
        .execute(&api.pool)
        .await
        .unwrap();
    sqlx::query("INSERT INTO painel.llm_usage (thread_id, layer, model, cost_usd, request_id) VALUES ($1, 'manager', 'claude-opus-5-5', 0.6, $2)")
        .bind(thread)
        .bind(format!("req-{s}"))
        .execute(&api.pool)
        .await
        .unwrap();

    let (st, b) = como(&api, &admin, reqwest::Method::PATCH, &format!("admin/users/{}", bruno.id), Some(json!({ "vega_limit_day_usd": 0.5 }))).await;
    assert_eq!(st, StatusCode::OK, "{b}");
    assert_eq!(como(&api, &bruno, reqwest::Method::PATCH, &format!("admin/users/{}", bruno.id), Some(json!({ "vega_limit_day_usd": null }))).await.0, StatusCode::FORBIDDEN);

    let rota = format!("chat/threads/{thread}/messages");
    let (st, e) = como(&api, &bruno, reqwest::Method::POST, &rota, Some(json!({ "text": "Revise o CRM" }))).await;
    assert_eq!(st, StatusCode::TOO_MANY_REQUESTS, "{e}");
    assert!(e["error"]["message"].as_str().unwrap().contains("Limite diário do Vega atingido: US$ 0.60 de US$ 0.50"), "{e}");
    let (_, eu) = como(&api, &bruno, reqwest::Method::GET, "me", None).await;
    assert_eq!(eu["vega"]["spent_day_usd"], 0.6);
    assert!(frases(&api, bruno.id, 3).await.iter().any(|f| f.ends_with("(barrado pelo limite do Vega)")));

    // Teto maior: o limite deixa passar (sem agente no teste, a API responde que o agente não está configurado).
    como(&api, &admin, reqwest::Method::PATCH, &format!("admin/users/{}", bruno.id), Some(json!({ "vega_limit_day_usd": 1 }))).await;
    let (st, _) = como(&api, &bruno, reqwest::Method::POST, &rota, Some(json!({ "text": "Revise o CRM" }))).await;
    assert_ne!(st, StatusCode::TOO_MANY_REQUESTS);
    // O admin sem teto nunca é barrado.
    let (st, _) = como(&api, &admin, reqwest::Method::POST, &rota, Some(json!({ "text": "oi" }))).await;
    assert_ne!(st, StatusCode::TOO_MANY_REQUESTS);
}
