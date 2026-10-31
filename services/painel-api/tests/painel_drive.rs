//! Drive na porta do painel (`/v1/painel/drive/files` e `/v1/painel/drive/upload-url`), com o Google falso que grava cada
//! chamada. Autenticação pelo cookie de sessão; sem credencial do Drive, 503 com envelope; upload-url audita e devolve só
//! a URL da sessão retomável (a mídia nunca passa pela API).
mod comum;

use axum::{
    body::Bytes,
    extract::State,
    http::{header, HeaderMap, Method, StatusCode, Uri},
    response::{IntoResponse, Response},
    Json, Router,
};
use painel_api::auth::hash_senha;
use serde_json::{json, Value};
use std::sync::{Arc, Mutex};

const PASTA: &str = "pasta-padrao";
const FOLDER: &str = "application/vnd.google-apps.folder";

type Cabecalhos = Vec<(String, String)>;
/// Uma chamada ao Google falso: caminho+consulta, cabeçalhos de interesse e corpo.
type Chamada = (String, Cabecalhos, Vec<u8>);

#[derive(Default)]
struct Estado {
    // método, caminho+consulta, cabeçalhos de interesse (origin, x-upload-content-length, x-upload-content-type), corpo
    chamadas: Vec<(String, String, Cabecalhos, Vec<u8>)>,
}

#[derive(Clone, Default)]
struct Google(Arc<Mutex<Estado>>);

impl Google {
    fn chamadas(&self, metodo: &str, prefixo: &str) -> Vec<Chamada> {
        self.0
            .lock()
            .unwrap()
            .chamadas
            .iter()
            .filter(|c| c.0 == metodo && c.1.starts_with(prefixo))
            .map(|c| (c.1.clone(), c.2.clone(), c.3.clone()))
            .collect()
    }
    fn total(&self) -> usize {
        self.0
            .lock()
            .unwrap()
            .chamadas
            .iter()
            .filter(|c| c.1 != "/oauth/token")
            .count()
    }
}

fn arquivo(id: &str, nome: &str, mime: &str, pai: &str) -> Value {
    json!({"id": id, "name": nome, "mimeType": mime, "parents": [pai], "size": "12",
           "modifiedTime": "2026-10-28T12:00:00Z", "webViewLink": format!("https://drive.google.com/file/d/{id}/view")})
}

async fn google(
    State(g): State<Google>,
    metodo: Method,
    uri: Uri,
    headers: HeaderMap,
    corpo: Bytes,
) -> Response {
    let interesse: Vec<(String, String)> =
        ["origin", "x-upload-content-length", "x-upload-content-type"]
            .iter()
            .filter_map(|h| {
                headers
                    .get(*h)
                    .and_then(|v| v.to_str().ok())
                    .map(|v| (h.to_string(), v.to_string()))
            })
            .collect();
    g.0.lock().unwrap().chamadas.push((
        metodo.to_string(),
        uri.to_string(),
        interesse,
        corpo.to_vec(),
    ));
    match (metodo, uri.path()) {
        (Method::POST, "/oauth/token") => Json(json!({"access_token": "token-do-google-falso", "expires_in": 3600, "token_type": "Bearer"})).into_response(),
        (Method::GET, "/drive/v3/files") => {
            let q = uri.query().unwrap_or_default();
            // A pasta consultada vem na consulta `q` (codificada); devolvemos uma lista fixa e uma página seguinte.
            let (files, proxima) = if q.contains("pasta-vazia") {
                (vec![], Value::Null)
            } else {
                (
                    vec![
                        arquivo("pasta-filha", "Cliente A", FOLDER, PASTA),
                        arquivo("video-1", "bruto.mp4", "video/mp4", PASTA),
                    ],
                    json!("pagina-2"),
                )
            };
            Json(json!({"files": files, "nextPageToken": proxima})).into_response()
        }
        (Method::POST, "/upload/drive/v3/files") => {
            let host = headers
                .get(header::HOST)
                .and_then(|v| v.to_str().ok())
                .unwrap_or("127.0.0.1");
            (
                StatusCode::OK,
                [(header::LOCATION, format!("http://{host}/upload/session/sessao-1"))],
            )
                .into_response()
        }
        _ => StatusCode::NOT_FOUND.into_response(),
    }
}

async fn api_com_drive(root: Option<&str>) -> (comum::Api, Google) {
    let g = Google::default();
    let app = Router::new().fallback(google).with_state(g.clone());
    let listener = tokio::net::TcpListener::bind("127.0.0.1:0").await.unwrap();
    let addr = listener.local_addr().unwrap();
    tokio::spawn(async move { axum::serve(listener, app).await.unwrap() });
    (
        comum::iniciar_com_drive(&format!("http://{addr}"), root, &[]).await,
        g,
    )
}

/// Usuário de teste com login real; devolve (nome, cookie).
async fn entrar(api: &comum::Api) -> (String, String) {
    let nome = format!("drive-{}", comum::sufixo());
    sqlx::query(
        "INSERT INTO painel.panel_users (username, password_hash, role) VALUES ($1, $2, 'admin')",
    )
    .bind(&nome)
    .bind(hash_senha("senha-de-teste-123").unwrap())
    .execute(&api.pool)
    .await
    .unwrap();
    let r = api
        .http
        .post(format!("{}/v1/painel/auth/login", api.base))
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
        .find_map(|v| {
            v.strip_prefix("painel_session=")
                .map(|r| r.split(';').next().unwrap().to_string())
        })
        .expect("cookie da sessão");
    (nome, format!("painel_session={token}"))
}

async fn get(api: &comum::Api, cookie: Option<&str>, rota: &str) -> (StatusCode, Value) {
    let mut r = api.http.get(format!("{}/v1/painel/{rota}", api.base));
    if let Some(c) = cookie {
        r = r.header("cookie", c);
    }
    comum::corpo(r.send().await.unwrap()).await
}

async fn post(
    api: &comum::Api,
    cookie: Option<&str>,
    rota: &str,
    corpo: Value,
    origem: Option<&str>,
) -> (StatusCode, Value) {
    let mut r = api
        .http
        .post(format!("{}/v1/painel/{rota}", api.base))
        .json(&corpo);
    if let Some(c) = cookie {
        r = r.header("cookie", c);
    }
    if let Some(o) = origem {
        r = r.header("origin", o);
    }
    comum::corpo(r.send().await.unwrap()).await
}

// ---------------------------------------------------------------- sem credencial: 503 com envelope
#[tokio::test]
async fn sem_credencial_do_drive_as_duas_rotas_respondem_503_com_os_nomes_que_faltam() {
    let api = comum::iniciar().await;
    let (_, cookie) = entrar(&api).await;
    let (st, v) = get(&api, Some(&cookie), "drive/files").await;
    assert_eq!(st, StatusCode::SERVICE_UNAVAILABLE, "{v}");
    assert_eq!(v["error"]["code"], "service_unavailable");
    let msg = v["error"]["message"].as_str().unwrap();
    for nome in [
        "GOOGLE_DRIVE_CLIENT_ID",
        "GOOGLE_DRIVE_CLIENT_SECRET",
        "GOOGLE_DRIVE_REFRESH_TOKEN",
    ] {
        assert!(msg.contains(nome), "{msg}");
    }
    let (st, v) = post(
        &api,
        Some(&cookie),
        "drive/upload-url",
        json!({"name": "a.mp4"}),
        None,
    )
    .await;
    assert_eq!(st, StatusCode::SERVICE_UNAVAILABLE, "{v}");
    assert_eq!(v["error"]["code"], "service_unavailable");
}

// ---------------------------------------------------------------- sem cookie: 401
#[tokio::test]
async fn sem_cookie_de_sessao_as_rotas_respondem_401_e_o_google_nao_e_chamado() {
    let (api, g) = api_com_drive(None).await;
    let (st, v) = get(&api, None, "drive/files").await;
    assert_eq!(st, StatusCode::UNAUTHORIZED, "{v}");
    assert_eq!(v["error"]["code"], "unauthorized");
    let (st, _) = post(
        &api,
        None,
        "drive/upload-url",
        json!({"name": "a.mp4"}),
        None,
    )
    .await;
    assert_eq!(st, StatusCode::UNAUTHORIZED);
    assert_eq!(g.total(), 0);
}

// ---------------------------------------------------------------- files
#[tokio::test]
async fn files_lista_a_pasta_pedida_no_formato_da_porta_interna() {
    let (api, g) = api_com_drive(Some(PASTA)).await;
    let (_, cookie) = entrar(&api).await;
    let (st, v) = get(
        &api,
        Some(&cookie),
        "drive/files?folder=pasta-filha&limit=2&page_token=pag-1",
    )
    .await;
    assert_eq!(st, StatusCode::OK, "{v}");
    assert_eq!(v["folder_id"], "pasta-filha");
    assert_eq!(v["default_folder"], false);
    assert_eq!(v["count"], 2);
    assert_eq!(v["next_page_token"], "pagina-2");
    let itens = v["items"].as_array().unwrap();
    assert_eq!(itens[0]["type"], "folder");
    assert_eq!(itens[1]["name"], "bruto.mp4");
    assert_eq!(itens[1]["type"], "file");
    assert_eq!(itens[1]["size"], 12);
    assert!(itens[1]["link"].as_str().unwrap().contains("video-1"));
    let consultas = g.chamadas("GET", "/drive/v3/files?");
    assert_eq!(consultas.len(), 1);
    assert!(consultas[0].0.contains("pasta-filha"), "{}", consultas[0].0);
    assert!(consultas[0].0.contains("pageSize=2"), "{}", consultas[0].0);
    assert!(
        consultas[0].0.contains("pageToken=pag-1"),
        "{}",
        consultas[0].0
    );
}

#[tokio::test]
async fn files_sem_folder_usa_a_pasta_padrao_e_aceita_folder_id_como_apelido() {
    let (api, g) = api_com_drive(Some(PASTA)).await;
    let (_, cookie) = entrar(&api).await;
    let (st, v) = get(&api, Some(&cookie), "drive/files").await;
    assert_eq!(st, StatusCode::OK, "{v}");
    assert_eq!(v["folder_id"], PASTA);
    assert_eq!(v["default_folder"], true);
    assert!(g.chamadas("GET", "/drive/v3/files?")[0].0.contains(PASTA));
    let (st, v) = get(&api, Some(&cookie), "drive/files?folder_id=pasta-vazia").await;
    assert_eq!(st, StatusCode::OK, "{v}");
    assert_eq!(v["count"], 0);
    assert_eq!(v["next_page_token"], Value::Null);
}

#[tokio::test]
async fn files_recusa_id_invalido_sem_chamar_o_google() {
    let (api, g) = api_com_drive(None).await;
    let (_, cookie) = entrar(&api).await;
    let (st, v) = get(&api, Some(&cookie), "drive/files?folder=a/b").await;
    assert_eq!(st, StatusCode::UNPROCESSABLE_ENTITY, "{v}");
    assert_eq!(v["error"]["code"], "validation_failed");
    assert_eq!(g.total(), 0);
}

// ---------------------------------------------------------------- upload-url
#[tokio::test]
async fn upload_url_abre_a_sessao_retomavel_devolve_so_a_url_e_audita_sem_a_url() {
    let (api, g) = api_com_drive(Some(PASTA)).await;
    let (nome, cookie) = entrar(&api).await;
    let arquivo = format!("bruto-{}.mp4", comum::sufixo());
    let (st, v) = post(
        &api,
        Some(&cookie),
        "drive/upload-url",
        json!({"name": arquivo, "folder_id": "pasta-filha", "mime": "video/mp4", "size": 52_428_800u64}),
        Some("https://painel.exemplo.test"),
    )
    .await;
    assert_eq!(st, StatusCode::CREATED, "{v}");
    let url = v["upload_url"].as_str().unwrap();
    assert!(url.ends_with("/upload/session/sessao-1"), "{url}");
    assert!(!v["expires_hint"].as_str().unwrap().is_empty());
    assert_eq!(v["folder_id"], "pasta-filha");

    // Só a abertura da sessão foi ao Google: nenhum byte de mídia passou pela API.
    let aberturas = g.chamadas("POST", "/upload/drive/v3/files?uploadType=resumable");
    assert_eq!(aberturas.len(), 1);
    assert_eq!(g.chamadas("PUT", "/").len(), 0);
    let (_, cab, corpo) = &aberturas[0];
    let cab = |n: &str| cab.iter().find(|(k, _)| k == n).map(|(_, v)| v.as_str());
    assert_eq!(cab("x-upload-content-type"), Some("video/mp4"));
    assert_eq!(cab("x-upload-content-length"), Some("52428800"));
    assert_eq!(cab("origin"), Some("https://painel.exemplo.test"));
    let meta: Value = serde_json::from_slice(corpo).unwrap();
    assert_eq!(meta["name"], arquivo.as_str());
    assert_eq!(meta["parents"], json!(["pasta-filha"]));

    let (ator, alvo, dados): (String, Option<String>, Value) = sqlx::query_as(
        "SELECT actor, target, data FROM painel.audit_log WHERE action = 'painel.drive.upload-url' AND target = $1",
    )
    .bind(&arquivo)
    .fetch_one(&api.pool)
    .await
    .unwrap();
    assert_eq!(ator, nome);
    assert_eq!(alvo.as_deref(), Some(arquivo.as_str()));
    assert!(
        !dados.to_string().contains("sessao-1"),
        "a URL da sessão não vai ao audit_log: {dados}"
    );
    assert_eq!(dados["size"], 52_428_800u64);
}

#[tokio::test]
async fn upload_url_sem_pasta_nem_tipo_usa_a_pasta_padrao_e_octet_stream() {
    let (api, g) = api_com_drive(Some(PASTA)).await;
    let (_, cookie) = entrar(&api).await;
    let (st, v) = post(
        &api,
        Some(&cookie),
        "drive/upload-url",
        json!({"name": "dados.bin"}),
        None,
    )
    .await;
    assert_eq!(st, StatusCode::CREATED, "{v}");
    assert_eq!(v["folder_id"], PASTA);
    let (_, cab, corpo) = &g.chamadas("POST", "/upload/drive/v3/files?uploadType=resumable")[0];
    assert!(cab.contains(&(
        "x-upload-content-type".to_string(),
        "application/octet-stream".to_string()
    )));
    assert!(!cab.iter().any(|(k, _)| k == "x-upload-content-length"));
    let meta: Value = serde_json::from_slice(corpo).unwrap();
    assert_eq!(meta["parents"], json!([PASTA]));
}

#[tokio::test]
async fn upload_url_valida_o_corpo_antes_de_falar_com_o_google() {
    let (api, g) = api_com_drive(None).await;
    let (_, cookie) = entrar(&api).await;
    for corpo in [
        json!({}),
        json!({"name": ""}),
        json!({"name": "a\nb.mp4"}),
        json!({"name": "a.mp4", "folder_id": "a/b"}),
        json!({"name": "a.mp4", "mime": "lixo"}),
        json!({"name": "a.mp4", "extra": 1}),
        json!({"name": "a.mp4", "size": -1}),
    ] {
        let (st, v) = post(&api, Some(&cookie), "drive/upload-url", corpo.clone(), None).await;
        assert_eq!(st, StatusCode::UNPROCESSABLE_ENTITY, "{corpo} → {v}");
        assert_eq!(v["error"]["code"], "validation_failed", "{corpo} → {v}");
    }
    assert_eq!(g.total(), 0);
}
