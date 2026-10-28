//! B9 T6b: `POST /v1/painel/connections/{slug}/check` faz a verificação de verdade (antes só marcava `ok`).
//! Os serviços são um servidor falso que GRAVA cada chamada: conferimos o que foi chamado, com qual credencial e o estado
//! gravado (`ok` / `degraded` / `down` / `unknown`) em `status`, `last_check_at` e `last_check_result`.
mod comum;

use axum::{
    extract::State,
    http::{HeaderMap, Method, StatusCode, Uri},
    response::{IntoResponse, Response},
    Json, Router,
};
use reqwest::StatusCode as Status;
use serde_json::{json, Value};
use std::sync::{Arc, Mutex};
use std::time::Duration;

#[derive(Clone, Default)]
struct Servicos {
    chamadas: Arc<Mutex<Vec<(String, String)>>>, // método, caminho
}

impl Servicos {
    fn de(&self, caminho: &str) -> usize {
        self.chamadas
            .lock()
            .unwrap()
            .iter()
            .filter(|c| c.1 == caminho)
            .count()
    }
}

fn cabecalho<'a>(h: &'a HeaderMap, nome: &str) -> &'a str {
    h.get(nome).and_then(|v| v.to_str().ok()).unwrap_or("")
}

async fn servicos(State(s): State<Servicos>, metodo: Method, uri: Uri, h: HeaderMap) -> Response {
    let caminho = uri.path().to_string();
    s.chamadas
        .lock()
        .unwrap()
        .push((metodo.to_string(), caminho.clone()));
    let bearer = cabecalho(&h, "authorization")
        .strip_prefix("Bearer ")
        .unwrap_or("")
        .to_string();
    let ok = Json(json!({"ok": true})).into_response();
    match (metodo.as_str(), caminho.as_str()) {
        // GitHub
        ("GET", "/user") => match bearer.as_str() {
            // token com vencimento: o GitHub diz quando vence neste cabeçalho
            "gh-valido" => (
                [(
                    "github-authentication-token-expiration",
                    "2026-11-27 15:01:06 UTC",
                )],
                Json(json!({"login": "sintetica"})),
            )
                .into_response(),
            // token sem expiração: sem o cabeçalho
            "gh-sem-expiracao" => Json(json!({"login": "sintetica"})).into_response(),
            _ => StatusCode::UNAUTHORIZED.into_response(),
        },
        // Supabase (PostgREST)
        ("GET", "/rest/v1/") => {
            if cabecalho(&h, "apikey") == "supa-valida" {
                ok
            } else {
                StatusCode::UNAUTHORIZED.into_response()
            }
        }
        // Anthropic
        ("GET", "/v1/models") => {
            if cabecalho(&h, "x-api-key") == "anthropic-valida" {
                ok
            } else {
                StatusCode::UNAUTHORIZED.into_response()
            }
        }
        // Vercel
        ("GET", "/v2/user") => {
            if bearer == "vercel-valido" {
                ok
            } else {
                StatusCode::FORBIDDEN.into_response()
            }
        }
        // Fly (GraphQL: token ruim volta 200 com `errors`)
        ("POST", "/graphql") => {
            if bearer == "fly-valido" {
                Json(json!({"data": {"viewer": {"id": "u1"}}})).into_response()
            } else {
                Json(json!({"errors": [{"message": "Not authorized"}]})).into_response()
            }
        }
        // alvos genéricos
        ("GET", "/vivo") => ok,
        ("GET", "/quebrado") => StatusCode::INTERNAL_SERVER_ERROR.into_response(),
        ("GET", "/exige-login") => StatusCode::UNAUTHORIZED.into_response(),
        ("GET", "/negado") => StatusCode::FORBIDDEN.into_response(),
        ("GET", "/nao-tem") => StatusCode::NOT_FOUND.into_response(),
        ("GET", "/webhook") => StatusCode::METHOD_NOT_ALLOWED.into_response(),
        ("GET", "/lento") => {
            tokio::time::sleep(Duration::from_millis(2_300)).await;
            ok
        }
        ("GET", "/muito-lento") => {
            tokio::time::sleep(Duration::from_secs(30)).await;
            ok
        }
        _ => StatusCode::NOT_FOUND.into_response(),
    }
}

async fn subir() -> (String, Servicos) {
    let s = Servicos::default();
    let app = Router::new().fallback(servicos).with_state(s.clone());
    let listener = tokio::net::TcpListener::bind("127.0.0.1:0").await.unwrap();
    let addr = listener.local_addr().unwrap();
    tokio::spawn(async move { axum::serve(listener, app).await.unwrap() });
    (format!("http://{addr}"), s)
}

/// Cria a conexão, aperta "verificar agora" e devolve (HTTP, resposta, linha gravada no banco).
async fn verificar(
    api: &comum::Api,
    slug: &str,
    kind: &str,
    base_url: Option<&str>,
    secret_name: Option<&str>,
) -> (Status, Value, Value) {
    sqlx::query("INSERT INTO painel.connections (slug, kind, name, base_url, secret_name) VALUES ($1, $2, $1, $3, $4)")
        .bind(slug)
        .bind(kind)
        .bind(base_url)
        .bind(secret_name)
        .execute(&api.pool)
        .await
        .unwrap();
    let r = api
        .http
        .post(format!("{}/v1/painel/connections/{slug}/check", api.base))
        .send()
        .await
        .unwrap();
    let (st, corpo) = comum::corpo(r).await;
    let linha: (String, Option<chrono::DateTime<chrono::Utc>>, Option<Value>) = sqlx::query_as(
        "SELECT status, last_check_at, last_check_result FROM painel.connections WHERE slug = $1",
    )
    .bind(slug)
    .fetch_one(&api.pool)
    .await
    .unwrap();
    assert!(linha.1.is_some(), "last_check_at gravado");
    (st, corpo, json!({"status": linha.0, "result": linha.2}))
}

fn token(nome: &str, valor: &str) {
    std::env::set_var(nome, valor);
}

#[tokio::test]
async fn http_na_base_url_ok_down_degraded_e_negado() {
    let (url, _s) = subir().await;
    let api = comum::iniciar().await;
    let sfx = comum::sufixo();

    let (st, r, banco) = verificar(
        &api,
        &format!("site-{sfx}"),
        "api",
        Some(&format!("{url}/vivo")),
        None,
    )
    .await;
    assert_eq!(st, Status::OK, "{r}");
    assert_eq!(r["status"], "ok", "{r}");
    assert_eq!(banco["status"], "ok");
    assert_eq!(banco["result"]["status_code"], 200);
    assert!(banco["result"]["latency_ms"].as_u64().unwrap() < 2_000);
    assert_eq!(banco["result"]["checked_by"], "painel-api");
    assert!(banco["result"]["message"]
        .as_str()
        .unwrap()
        .contains("Responde"));
    assert_eq!(r["last_check_result"]["probe"], "http");

    // 5xx = down
    let (_, r, banco) = verificar(
        &api,
        &format!("quebrado-{sfx}"),
        "api",
        Some(&format!("{url}/quebrado")),
        None,
    )
    .await;
    assert_eq!(r["status"], "down", "{r}");
    assert_eq!(banco["result"]["status_code"], 500);

    // 401/403 sem serviço conhecido = down (a conexão não está utilizável)
    let (_, r, _) = verificar(
        &api,
        &format!("negado-{sfx}"),
        "api",
        Some(&format!("{url}/negado")),
        None,
    )
    .await;
    assert_eq!(r["status"], "down", "{r}");
    let (_, r, _) = verificar(
        &api,
        &format!("login-{sfx}"),
        "api",
        Some(&format!("{url}/exige-login")),
        None,
    )
    .await;
    assert_eq!(r["status"], "down", "{r}");

    // 4xx que não é de credencial = degraded
    let (_, r, banco) = verificar(
        &api,
        &format!("sem-rota-{sfx}"),
        "api",
        Some(&format!("{url}/nao-tem")),
        None,
    )
    .await;
    assert_eq!(r["status"], "degraded", "{r}");
    assert_eq!(banco["result"]["status_code"], 404);

    // webhook que recusa GET com 405 prova que o endereço está vivo
    let (_, r, _) = verificar(
        &api,
        &format!("hook-{sfx}"),
        "webhook",
        Some(&format!("{url}/webhook")),
        None,
    )
    .await;
    assert_eq!(r["status"], "ok", "{r}");
    let (_, r, _) = verificar(
        &api,
        &format!("nao-hook-{sfx}"),
        "api",
        Some(&format!("{url}/webhook")),
        None,
    )
    .await;
    assert_eq!(r["status"], "degraded", "{r}");

    // erro de rede = down (porta sem ninguém)
    let (_, r, banco) = verificar(
        &api,
        &format!("fora-do-ar-{sfx}"),
        "api",
        Some("http://127.0.0.1:9/"),
        None,
    )
    .await;
    assert_eq!(r["status"], "down", "{r}");
    assert!(banco["result"]["status_code"].is_null());
    assert!(banco["result"]["message"].as_str().unwrap().len() > 5);
}

#[tokio::test]
async fn lento_vira_degraded_e_sem_resposta_em_5s_vira_down() {
    let (url, _s) = subir().await;
    let api = comum::iniciar().await;
    let sfx = comum::sufixo();

    let (_, r, banco) = verificar(
        &api,
        &format!("lento-{sfx}"),
        "api",
        Some(&format!("{url}/lento")),
        None,
    )
    .await;
    assert_eq!(r["status"], "degraded", "{r}");
    assert!(banco["result"]["latency_ms"].as_u64().unwrap() > 2_000);
    assert!(banco["result"]["message"]
        .as_str()
        .unwrap()
        .contains("devagar"));

    let inicio = std::time::Instant::now();
    let (_, r, _) = verificar(
        &api,
        &format!("travado-{sfx}"),
        "api",
        Some(&format!("{url}/muito-lento")),
        None,
    )
    .await;
    assert_eq!(r["status"], "down", "{r}");
    assert!(
        r["last_check_result"]["message"]
            .as_str()
            .unwrap()
            .contains("5 s"),
        "{r}"
    );
    assert!(
        inicio.elapsed() < Duration::from_secs(8),
        "o prazo da checagem é 5 s"
    );
}

#[tokio::test]
async fn token_valido_ok_e_recusado_down_em_cada_servico() {
    let (url, s) = subir().await;
    let api = comum::iniciar().await;
    let sfx = comum::sufixo();

    // (serviço, base_url da conexão, token bom, caminho que a checagem chama)
    let casos = [
        ("github", url.to_string(), "gh-valido", "/user"),
        (
            "supabase",
            format!("{url}/rest/v1"),
            "supa-valida",
            "/rest/v1/",
        ),
        (
            "anthropic",
            format!("{url}/v1"),
            "anthropic-valida",
            "/v1/models",
        ),
        ("vercel", url.to_string(), "vercel-valido", "/v2/user"),
        (
            "fly",
            format!("{url}/webhooks/sintetica"),
            "fly-valido",
            "/graphql",
        ),
    ];
    for (servico, base, bom, caminho) in casos {
        // credencial boa
        let var_boa = format!(
            "TESTE_CHECK_BOM_{}_{}",
            servico.to_uppercase(),
            sfx.to_uppercase()
        );
        token(&var_boa, bom);
        let antes = s.de(caminho);
        let (st, r, banco) = verificar(
            &api,
            &format!("{servico}-bom-{sfx}"),
            "api",
            Some(&base),
            Some(&var_boa),
        )
        .await;
        assert_eq!(st, Status::OK, "{servico}: {r}");
        assert_eq!(r["status"], "ok", "{servico}: {r}");
        assert_eq!(banco["status"], "ok");
        assert_eq!(r["last_check_result"]["probe"], "token", "{servico}");
        assert_eq!(r["last_check_result"]["service"], servico);
        assert_eq!(s.de(caminho), antes + 1, "{servico}: chamou {caminho}");
        assert!(
            r["last_check_result"]["message"]
                .as_str()
                .unwrap()
                .contains(&var_boa),
            "a mensagem cita o NOME da variável: {r}"
        );

        // credencial recusada
        let var_ruim = format!(
            "TESTE_CHECK_RUIM_{}_{}",
            servico.to_uppercase(),
            sfx.to_uppercase()
        );
        token(&var_ruim, "token-errado");
        let (_, r, banco) = verificar(
            &api,
            &format!("{servico}-ruim-{sfx}"),
            "api",
            Some(&base),
            Some(&var_ruim),
        )
        .await;
        assert_eq!(r["status"], "down", "{servico}: {r}");
        assert_eq!(banco["status"], "down");
        assert!(
            r["last_check_result"]["message"]
                .as_str()
                .unwrap()
                .contains("recusada"),
            "{servico}: {r}"
        );
    }
}

#[tokio::test]
async fn servico_conhecido_sem_credencial_no_ambiente_nao_inventa_estado() {
    let (url, _s) = subir().await;
    let api = comum::iniciar().await;
    let sfx = comum::sufixo();
    let var = format!("TESTE_CHECK_AUSENTE_{}", sfx.to_uppercase());

    // responde 2xx na base_url: ok, avisando que o token não foi validado
    let (_, r, _) = verificar(
        &api,
        &format!("github-sem-token-{sfx}"),
        "api",
        Some(&format!("{url}/vivo")),
        Some(&var),
    )
    .await;
    assert_eq!(r["status"], "ok", "{r}");
    let msg = r["last_check_result"]["message"].as_str().unwrap();
    assert!(
        msg.contains("Token não validado") && msg.contains(&var),
        "{msg}"
    );

    // exige login e o painel não tem o token: unknown (não dá para saber), e não "down"
    let (_, r, _) = verificar(
        &api,
        &format!("anthropic-sem-chave-{sfx}"),
        "api",
        Some(&format!("{url}/exige-login")),
        Some(&var),
    )
    .await;
    assert_eq!(r["status"], "unknown", "{r}");
    assert!(r["last_check_result"]["message"]
        .as_str()
        .unwrap()
        .contains(&var));

    // mas rede fora do ar continua sendo down
    let (_, r, _) = verificar(
        &api,
        &format!("vercel-fora-{sfx}"),
        "api",
        Some("http://127.0.0.1:9/"),
        Some(&var),
    )
    .await;
    assert_eq!(r["status"], "down", "{r}");
}

#[tokio::test]
async fn sem_checagem_possivel_fica_unknown_com_o_motivo() {
    let api = comum::iniciar().await;
    let sfx = comum::sufixo();
    for (slug, kind, base, esperado) in [
        (
            format!("mcp-devtools-{sfx}"),
            "mcp",
            Some("mcp://chrome-devtools"),
            "MCP",
        ),
        (
            format!("cli-grokbot-{sfx}"),
            "cli",
            Some("cli://agentes/grokbot/cli"),
            "CLI",
        ),
        (format!("sem-endereco-{sfx}"), "api", None, "base_url"),
    ] {
        let (st, r, banco) = verificar(&api, &slug, kind, base, None).await;
        assert_eq!(st, Status::OK, "{r}");
        assert_eq!(r["status"], "unknown", "{slug}: {r}");
        assert_eq!(banco["status"], "unknown");
        assert!(
            r["last_check_result"]["message"]
                .as_str()
                .unwrap()
                .contains(esperado),
            "{slug}: {r}"
        );
        assert_eq!(r["last_check_result"]["probe"], "nenhuma");
    }
}

#[tokio::test]
async fn drive_usa_o_conector_e_sem_credencial_fica_unknown() {
    let api = comum::iniciar().await;
    let sfx = comum::sufixo();
    let (_, r, _) = verificar(
        &api,
        &format!("google-drive-{sfx}"),
        "api",
        Some("https://www.googleapis.com/drive/v3"),
        None,
    )
    .await;
    assert_eq!(r["status"], "unknown", "{r}");
    assert!(
        r["last_check_result"]["message"]
            .as_str()
            .unwrap()
            .contains("GOOGLE_DRIVE_CLIENT_ID"),
        "{r}"
    );

    // (a trava de leitura precisa ser solta antes de pedir outra API de teste: com um teste exclusivo na fila, pedir de novo travaria)
    drop(api);

    // com credenciais (Google falso): lista a pasta padrão e fica ok
    let (drive_url, _g) = google_falso(true).await;
    let api = comum::iniciar_com_drive(&drive_url, Some("pasta-padrao"), &[]).await;
    let (_, r, banco) = verificar(&api, &format!("google-drive-ok-{sfx}"), "api", None, None).await;
    assert_eq!(r["status"], "ok", "{r}");
    assert_eq!(r["last_check_result"]["probe"], "drive");
    assert_eq!(banco["result"]["service"], "drive");

    drop(api);

    // o Google recusa o refresh token: down
    let (drive_url, _g) = google_falso(false).await;
    let api = comum::iniciar_com_drive(&drive_url, Some("pasta-padrao"), &[]).await;
    let (_, r, _) = verificar(&api, &format!("google-drive-ruim-{sfx}"), "api", None, None).await;
    assert_eq!(r["status"], "down", "{r}");
    assert!(
        r["last_check_result"]["message"]
            .as_str()
            .unwrap()
            .contains("refresh token"),
        "{r}"
    );
}

async fn google_falso(token_vale: bool) -> (String, Servicos) {
    let s = Servicos::default();
    async fn h(State(s): State<(Servicos, bool)>, metodo: Method, uri: Uri) -> Response {
        s.0.chamadas
            .lock()
            .unwrap()
            .push((metodo.to_string(), uri.path().to_string()));
        match uri.path() {
            "/oauth/token" if s.1 => Json(json!({"access_token": "t", "expires_in": 3600})).into_response(),
            "/oauth/token" => (StatusCode::BAD_REQUEST, Json(json!({"error": "invalid_grant", "error_description": "Token has been expired or revoked."}))).into_response(),
            "/drive/v3/files" => Json(json!({"files": []})).into_response(),
            _ => StatusCode::NOT_FOUND.into_response(),
        }
    }
    let app = Router::new()
        .fallback(h)
        .with_state((s.clone(), token_vale));
    let listener = tokio::net::TcpListener::bind("127.0.0.1:0").await.unwrap();
    let addr = listener.local_addr().unwrap();
    tokio::spawn(async move { axum::serve(listener, app).await.unwrap() });
    (format!("http://{addr}"), s)
}

#[tokio::test]
async fn rota_devolve_conexao_inexistente_como_404_e_a_listagem_traz_o_resultado() {
    let (url, _s) = subir().await;
    let api = comum::iniciar().await;
    let r = api
        .http
        .post(format!(
            "{}/v1/painel/connections/nao-existe-{}/check",
            api.base,
            comum::sufixo()
        ))
        .send()
        .await
        .unwrap();
    assert_eq!(r.status(), Status::NOT_FOUND);

    let slug = format!("lista-{}", comum::sufixo());
    let (_, _, _) = verificar(&api, &slug, "api", Some(&format!("{url}/vivo")), None).await;
    // a listagem da interface e a leitura do agente mostram o último resultado
    let (_, lista) = comum::corpo(
        api.http
            .get(format!("{}/v1/painel/connections", api.base))
            .send()
            .await
            .unwrap(),
    )
    .await;
    let c = lista
        .as_array()
        .unwrap()
        .iter()
        .find(|c| c["slug"] == slug.as_str())
        .unwrap();
    assert_eq!(c["status"], "ok");
    assert_eq!(c["last_check_result"]["status_code"], 200);
    let (_, v) = api.get("connections").await;
    let c = v["connections"]
        .as_array()
        .unwrap()
        .iter()
        .find(|c| c["slug"] == slug.as_str())
        .unwrap();
    assert_eq!(c["last_check_result"]["checked_by"], "painel-api");
}

// ---------------------------------------------------------------- alerta de expiração de chaves (PARTE 5)
async fn banco_expira(api: &comum::Api, slug: &str) -> Option<chrono::DateTime<chrono::Utc>> {
    sqlx::query_scalar("SELECT expires_at FROM painel.connections WHERE slug = $1")
        .bind(slug)
        .fetch_one(&api.pool)
        .await
        .unwrap()
}

#[tokio::test]
async fn check_do_github_grava_o_vencimento_do_cabecalho_ou_null() {
    let (url, _s) = subir().await;
    let api = comum::iniciar().await;
    let sfx = comum::sufixo();
    let antiga = "2020-01-01T00:00:00Z";

    // token com vencimento: o cabeçalho `github-authentication-token-expiration` vira `expires_at`
    let var = format!("TESTE_CHECK_GH_EXP_{}", sfx.to_uppercase());
    token(&var, "gh-valido");
    let slug = format!("github-exp-{sfx}");
    sqlx::query("INSERT INTO painel.connections (slug, kind, name, base_url, secret_name, expires_at) VALUES ($1, 'api', $1, $2, $3, $4::timestamptz)")
        .bind(&slug).bind(&url).bind(&var).bind(antiga).execute(&api.pool).await.unwrap();
    let r = api
        .http
        .post(format!("{}/v1/painel/connections/{slug}/check", api.base))
        .send()
        .await
        .unwrap();
    let (st, corpo) = comum::corpo(r).await;
    assert_eq!(st, Status::OK, "{corpo}");
    assert_eq!(corpo["status"], "ok");
    assert_eq!(
        corpo["expires_at"], "2026-11-27T15:01:06Z",
        "a resposta já traz o vencimento: {corpo}"
    );
    assert_eq!(
        banco_expira(&api, &slug).await.unwrap().to_rfc3339(),
        "2026-11-27T15:01:06+00:00"
    );
    let (_, lista) = comum::corpo(
        api.http
            .get(format!("{}/v1/painel/connections", api.base))
            .send()
            .await
            .unwrap(),
    )
    .await;
    let c = lista
        .as_array()
        .unwrap()
        .iter()
        .find(|c| c["slug"] == slug.as_str())
        .unwrap();
    assert_eq!(c["expires_at"], "2026-11-27T15:01:06Z");

    // token sem expiração: o cabeçalho não vem e o campo vira null (mesmo que houvesse data antes)
    let var2 = format!("TESTE_CHECK_GH_SEM_{}", sfx.to_uppercase());
    token(&var2, "gh-sem-expiracao");
    let slug2 = format!("github-sem-exp-{sfx}");
    sqlx::query("INSERT INTO painel.connections (slug, kind, name, base_url, secret_name, expires_at) VALUES ($1, 'api', $1, $2, $3, $4::timestamptz)")
        .bind(&slug2).bind(&url).bind(&var2).bind(antiga).execute(&api.pool).await.unwrap();
    let (_, corpo) = comum::corpo(
        api.http
            .post(format!("{}/v1/painel/connections/{slug2}/check", api.base))
            .send()
            .await
            .unwrap(),
    )
    .await;
    assert_eq!(corpo["status"], "ok", "{corpo}");
    assert!(corpo["expires_at"].is_null(), "{corpo}");
    assert!(banco_expira(&api, &slug2).await.is_none());

    // token recusado: a checagem não sabe nada do vencimento e não mexe na data que estava lá
    let var3 = format!("TESTE_CHECK_GH_RUIM_{}", sfx.to_uppercase());
    token(&var3, "gh-errado");
    let slug3 = format!("github-ruim-exp-{sfx}");
    sqlx::query("INSERT INTO painel.connections (slug, kind, name, base_url, secret_name, expires_at) VALUES ($1, 'api', $1, $2, $3, $4::timestamptz)")
        .bind(&slug3).bind(&url).bind(&var3).bind(antiga).execute(&api.pool).await.unwrap();
    let (_, corpo) = comum::corpo(
        api.http
            .post(format!("{}/v1/painel/connections/{slug3}/check", api.base))
            .send()
            .await
            .unwrap(),
    )
    .await;
    assert_eq!(corpo["status"], "down", "{corpo}");
    assert_eq!(
        banco_expira(&api, &slug3).await.unwrap().to_rfc3339(),
        "2020-01-01T00:00:00+00:00"
    );

    // outro serviço (HTTP genérico): a data cadastrada à mão fica como está
    let slug4 = format!("site-exp-{sfx}");
    sqlx::query("INSERT INTO painel.connections (slug, kind, name, base_url, expires_at) VALUES ($1, 'api', $1, $2, $3::timestamptz)")
        .bind(&slug4).bind(format!("{url}/vivo")).bind("2027-01-01T00:00:00Z").execute(&api.pool).await.unwrap();
    let (_, corpo) = comum::corpo(
        api.http
            .post(format!("{}/v1/painel/connections/{slug4}/check", api.base))
            .send()
            .await
            .unwrap(),
    )
    .await;
    assert_eq!(corpo["status"], "ok", "{corpo}");
    assert_eq!(
        banco_expira(&api, &slug4).await.unwrap().to_rfc3339(),
        "2027-01-01T00:00:00+00:00"
    );
}

#[tokio::test]
async fn post_e_patch_aceitam_expires_at_iso_data_e_null() {
    let api = comum::iniciar().await;
    let sfx = comum::sufixo();
    let slug = format!("exp-api-{sfx}");
    let base = |rota: &str| format!("{}/v1/painel/connections{rota}", api.base);

    // POST com ISO
    let (st, r) = comum::corpo(
        api.http.post(base("")).json(&json!({ "slug": slug, "kind": "api", "name": "Com vencimento", "expires_at": "2026-12-01T10:30:00Z" })).send().await.unwrap(),
    )
    .await;
    assert_eq!(st, Status::OK, "{r}");
    assert_eq!(r["expires_at"], "2026-12-01T10:30:00Z");
    assert_eq!(
        banco_expira(&api, &slug).await.unwrap().to_rfc3339(),
        "2026-12-01T10:30:00+00:00"
    );

    // PATCH com data AAAA-MM-DD (meia-noite UTC)
    let (st, r) = comum::corpo(
        api.http
            .patch(base(&format!("/{slug}")))
            .json(&json!({ "expires_at": "2027-03-15" }))
            .send()
            .await
            .unwrap(),
    )
    .await;
    assert_eq!(st, Status::OK, "{r}");
    assert_eq!(r["expires_at"], "2027-03-15T00:00:00Z");

    // PATCH sem o campo: não mexe
    let (st, r) = comum::corpo(
        api.http
            .patch(base(&format!("/{slug}")))
            .json(&json!({ "notes": "só uma nota" }))
            .send()
            .await
            .unwrap(),
    )
    .await;
    assert_eq!(st, Status::OK, "{r}");
    assert_eq!(
        r["expires_at"], "2027-03-15T00:00:00Z",
        "campo ausente mantém a data"
    );

    // PATCH com ISO e fuso
    let (_, r) = comum::corpo(
        api.http
            .patch(base(&format!("/{slug}")))
            .json(&json!({ "expires_at": "2026-11-27T12:01:06-03:00" }))
            .send()
            .await
            .unwrap(),
    )
    .await;
    assert_eq!(r["expires_at"], "2026-11-27T15:01:06Z");

    // PATCH com null: sem expiração
    let (st, r) = comum::corpo(
        api.http
            .patch(base(&format!("/{slug}")))
            .json(&json!({ "expires_at": null }))
            .send()
            .await
            .unwrap(),
    )
    .await;
    assert_eq!(st, Status::OK, "{r}");
    assert!(r["expires_at"].is_null(), "{r}");
    assert!(banco_expira(&api, &slug).await.is_none());

    // formato inválido: erro normal, e nada muda
    for ruim in [
        json!({ "expires_at": "ontem" }),
        json!({ "expires_at": "27/11/2026" }),
        json!({ "expires_at": 20261127 }),
    ] {
        let (st, _) = comum::corpo(
            api.http
                .patch(base(&format!("/{slug}")))
                .json(&ruim)
                .send()
                .await
                .unwrap(),
        )
        .await;
        assert_eq!(st, Status::UNPROCESSABLE_ENTITY, "{ruim}");
    }
    let (st, _) = comum::corpo(api.http.post(base("")).json(&json!({ "slug": format!("exp-ruim-{sfx}"), "kind": "api", "name": "x", "expires_at": "nunca" })).send().await.unwrap()).await;
    assert_eq!(st, Status::UNPROCESSABLE_ENTITY);

    // POST sem o campo: sem expiração
    let slug2 = format!("exp-sem-{sfx}");
    let (st, r) = comum::corpo(
        api.http
            .post(base(""))
            .json(&json!({ "slug": slug2, "kind": "api", "name": "Sem vencimento" }))
            .send()
            .await
            .unwrap(),
    )
    .await;
    assert_eq!(st, Status::OK);
    assert!(r["expires_at"].is_null());

    // lista da interface e leitura interna do agente trazem o campo
    sqlx::query(
        "UPDATE painel.connections SET expires_at = '2026-12-31T00:00:00Z' WHERE slug = $1",
    )
    .bind(&slug2)
    .execute(&api.pool)
    .await
    .unwrap();
    let (_, lista) = comum::corpo(api.http.get(base("")).send().await.unwrap()).await;
    assert_eq!(
        lista
            .as_array()
            .unwrap()
            .iter()
            .find(|c| c["slug"] == slug2.as_str())
            .unwrap()["expires_at"],
        "2026-12-31T00:00:00Z"
    );
    let (st, v) = api.get("connections").await;
    assert_eq!(st, Status::OK, "{v}");
    let c = v["connections"]
        .as_array()
        .unwrap()
        .iter()
        .find(|c| c["slug"] == slug2.as_str())
        .unwrap();
    assert!(
        c["expires_at"]
            .as_str()
            .unwrap()
            .starts_with("2026-12-31T00:00:00"),
        "{c}"
    );
    let sem = v["connections"]
        .as_array()
        .unwrap()
        .iter()
        .find(|c| c["slug"] == slug.as_str())
        .unwrap();
    assert!(sem["expires_at"].is_null());
}

#[tokio::test]
async fn estado_do_agente_traz_as_conexoes_que_vencem_em_ate_14_dias() {
    // o `state` é global: este teste roda sozinho e limpa só as conexões que os testes desta suíte criaram em execuções anteriores
    let api = comum::iniciar_exclusivo().await;
    sqlx::query(
        "DELETE FROM painel.connections WHERE slug ~ '(-exp-|^exp-|^vence-em-|^ja-venceu-)'",
    )
    .execute(&api.pool)
    .await
    .unwrap();
    let sfx = comum::sufixo();
    for (slug, ajuste) in [
        (
            format!("vence-em-3-dias-{sfx}"),
            "now() + interval '3 days 2 hours'",
        ),
        (
            format!("ja-venceu-{sfx}"),
            "now() - interval '1 day 2 hours'",
        ),
        (
            format!("vence-em-30-dias-{sfx}"),
            "now() + interval '30 days'",
        ),
    ] {
        sqlx::query(&format!("INSERT INTO painel.connections (slug, kind, name, expires_at) VALUES ($1, 'api', $1, {ajuste})")).bind(&slug).execute(&api.pool).await.unwrap();
    }
    sqlx::query("INSERT INTO painel.connections (slug, kind, name) VALUES ($1, 'api', $1)")
        .bind(format!("sem-vencimento-{sfx}"))
        .execute(&api.pool)
        .await
        .unwrap();

    let (st, v) = api.get("state").await;
    assert_eq!(st, Status::OK, "{v}");
    let expirando = v["expiring"].as_array().expect("state.expiring");
    let slugs: Vec<&str> = expirando
        .iter()
        .map(|e| e["slug"].as_str().unwrap())
        .collect();
    assert_eq!(
        slugs,
        vec![format!("ja-venceu-{sfx}"), format!("vence-em-3-dias-{sfx}")],
        "mais urgente primeiro; fora do prazo e sem data não entram"
    );
    assert_eq!(
        expirando[0]["days_left"], -2,
        "já venceu: dias negativos ({})",
        expirando[0]
    );
    assert_eq!(expirando[1]["days_left"], 3);
    assert!(expirando[1]["expires_at"].is_string());
    sqlx::query(
        "DELETE FROM painel.connections WHERE slug ~ '(-exp-|^exp-|^vence-em-|^ja-venceu-)'",
    )
    .execute(&api.pool)
    .await
    .unwrap();
    let (_, v) = api.get("state").await;
    assert_eq!(
        v["expiring"],
        json!([]),
        "sem conexão perto de vencer, a lista é vazia"
    );
}

// ---------------------------------------------------------------- Colab via Grok: o estado vem dos dados que ele mandou
async fn checar_colab(api: &comum::Api, slug: &str) -> Value {
    sqlx::query("DELETE FROM painel.connections WHERE slug = $1")
        .bind(slug)
        .execute(&api.pool)
        .await
        .unwrap();
    let (st, r, _) = verificar(
        api,
        slug,
        "cli",
        Some("cli://services/colab-runner"),
        Some("COLAB_TOKEN_AUSENTE"),
    )
    .await;
    assert_eq!(st, Status::OK, "{r}");
    assert_eq!(r["last_check_result"]["service"], "colab");
    assert_eq!(r["last_check_result"]["probe"], "dados");
    r
}

#[tokio::test]
async fn colab_vem_dos_dados_que_o_grok_mandou() {
    // os dados do Colab são globais: este teste roda sozinho e começa com as tabelas do Colab vazias
    let api = comum::iniciar_exclusivo().await;
    sqlx::query("DELETE FROM painel.colab_jobs")
        .execute(&api.pool)
        .await
        .unwrap();
    sqlx::query("DELETE FROM painel.events WHERE type = 'colab_job'")
        .execute(&api.pool)
        .await
        .unwrap();
    let slug = format!("colab-via-grok-{}", comum::sufixo());

    // nunca houve dado: unknown, e é o único caso
    let r = checar_colab(&api, &slug).await;
    assert_eq!(r["status"], "unknown", "{r}");
    assert_eq!(
        r["last_check_result"]["message"],
        "Aguardando o Grok enviar execuções do Colab"
    );

    // o Grok mandou um job rodando (pela função RPC que a CLI chama): ok, com a mensagem pedida
    let _: Value = sqlx::query_scalar("SELECT painel.upsert_colab_job($1::jsonb)")
        .bind(json!({ "session_name": "treino-teste", "state": "running", "runtime": "gpu-t4" }))
        .fetch_one(&api.pool)
        .await
        .unwrap();
    let r = checar_colab(&api, &slug).await;
    assert_eq!(r["status"], "ok", "{r}");
    let msg = r["last_check_result"]["message"].as_str().unwrap();
    assert!(
        msg.starts_with("Grok reportou o Colab há ")
            && msg.contains(" min (job treino-teste, estado running)"),
        "{msg}"
    );

    // o último job falhou: degraded
    let _: Value = sqlx::query_scalar("SELECT painel.upsert_colab_job($1::jsonb)")
        .bind(json!({ "session_name": "treino-teste", "state": "failed" }))
        .fetch_one(&api.pool)
        .await
        .unwrap();
    let r = checar_colab(&api, &slug).await;
    assert_eq!(r["status"], "degraded", "{r}");
    assert!(
        r["last_check_result"]["message"]
            .as_str()
            .unwrap()
            .contains("estado failed"),
        "{r}"
    );

    // um job novo que terminou bem volta a ok
    let _: Value = sqlx::query_scalar("SELECT painel.upsert_colab_job($1::jsonb)")
        .bind(json!({ "session_name": "treino-novo", "state": "succeeded", "started_at": "2026-10-28T10:00:00Z" }))
        .fetch_one(&api.pool)
        .await
        .unwrap();
    let r = checar_colab(&api, &slug).await;
    assert_eq!(r["status"], "ok", "{r}");
    assert!(r["last_check_result"]["message"]
        .as_str()
        .unwrap()
        .contains("job treino-novo, estado succeeded"));

    // relato antigo (mais de 24 h): degraded, dizendo que faz tempo
    sqlx::query("DELETE FROM painel.colab_jobs")
        .execute(&api.pool)
        .await
        .unwrap();
    sqlx::query("INSERT INTO painel.colab_jobs (session_name, state, created_at, updated_at) VALUES ('treino-velho', 'succeeded', now() - interval '30 hours', now() - interval '30 hours')")
        .execute(&api.pool)
        .await
        .unwrap();
    let r = checar_colab(&api, &slug).await;
    assert_eq!(r["status"], "degraded", "{r}");
    let msg = r["last_check_result"]["message"].as_str().unwrap();
    assert!(
        msg.contains("job treino-velho") && msg.contains("mais de 24 h"),
        "{msg}"
    );

    // só evento colab_job (sem linha em colab_jobs): também conta
    sqlx::query("DELETE FROM painel.colab_jobs")
        .execute(&api.pool)
        .await
        .unwrap();
    sqlx::query(
        "INSERT INTO painel.events (occurred_at, type, summary, data, idempotency_key) VALUES (now(), 'colab_job', 'Job reportado pelo Grok', $1, $2)",
    )
    .bind(json!({ "session_name": "so-evento", "state": "running" }))
    .bind(format!("colab-evento-{}", comum::sufixo()))
    .execute(&api.pool)
    .await
    .unwrap();
    let r = checar_colab(&api, &slug).await;
    assert_eq!(r["status"], "ok", "{r}");
    assert!(r["last_check_result"]["message"]
        .as_str()
        .unwrap()
        .contains("job so-evento, estado running"));

    sqlx::query("DELETE FROM painel.events WHERE type = 'colab_job'")
        .execute(&api.pool)
        .await
        .unwrap();
}
