//! C4: área "Proposta" do negócio do CRM. Tela (`/v1/painel/crm/deals/{id}/proposal*`), porta interna do Vega
//! (`/v1/interno/crm/proposals/{id}*`) contra um agente e um Google Drive falsos no mesmo servidor: campos e entradas,
//! geração (número SIN-P/C, versão, conversa com os documentos anexados), entrega do .docx (vira .docx e Google Doc na
//! subpasta "02" do cliente), atividade "proposal" e o erro quando o Vega não entrega.
mod comum;

use axum::{
    body::{Body, Bytes},
    extract::State,
    http::{header, HeaderMap, Method as M, StatusCode, Uri},
    response::{IntoResponse, Response},
    routing::any,
    Json, Router,
};
use base64::Engine;
use painel_api::config::DriveEnv;
use reqwest::{Method, StatusCode as Status};
use serde_json::{json, Value};
use std::{
    collections::HashMap,
    sync::{Arc, Mutex},
    time::Duration,
};

#[derive(Default)]
struct Falso {
    turnos: Vec<Value>,
    sessoes: HashMap<String, Value>,
    uploads: Vec<Value>,
    proximo: u32,
}
type Estado = Arc<Mutex<Falso>>;

const PASTA_CLIENTE: &str = "pasta-cliente-c4";
const PASTA_02: &str = "pasta-02-c4";

async fn falso(
    State(e): State<Estado>,
    metodo: M,
    uri: Uri,
    headers: HeaderMap,
    corpo: Bytes,
) -> Response {
    let caminho = uri.path().to_string();
    if caminho == "/oauth/token" {
        return Json(json!({"access_token": "t", "expires_in": 3600, "token_type": "Bearer"}))
            .into_response();
    }
    if caminho == "/v1/chat/turn" {
        e.lock()
            .unwrap()
            .turnos
            .push(serde_json::from_slice(&corpo).unwrap_or(Value::Null));
        let sse = "event: text_delta\ndata: {\"text\":\"ok\"}\n\nevent: done\ndata: {\"stop_reason\":\"end_turn\",\"turn_cost_usd\":0.01,\"thread_spent_usd\":0.01,\"tool_rounds\":0}\n\n";
        return Response::builder()
            .status(200)
            .header("Content-Type", "text/event-stream")
            .body(Body::from(sse))
            .unwrap();
    }
    let mut g = e.lock().unwrap();
    match (metodo, caminho.as_str()) {
        (M::GET, "/drive/v3/files") => {
            let q = uri.query().unwrap_or_default();
            let lista = if q.contains(PASTA_CLIENTE) {
                vec![
                    json!({"id": PASTA_02, "name": "02 Contratos e propostas", "mimeType": "application/vnd.google-apps.folder", "parents": [PASTA_CLIENTE]}),
                    json!({"id": "pasta-01-c4", "name": "01 Contexto e atas", "mimeType": "application/vnd.google-apps.folder", "parents": [PASTA_CLIENTE]}),
                ]
            } else {
                vec![]
            };
            Json(json!({"files": lista})).into_response()
        }
        (M::POST, "/upload/drive/v3/files") => {
            let b: Value = serde_json::from_slice(&corpo).unwrap_or(Value::Null);
            g.proximo += 1;
            let s = format!("s{}", g.proximo);
            g.sessoes.insert(s.clone(), b);
            let host = headers
                .get(header::HOST)
                .and_then(|v| v.to_str().ok())
                .unwrap_or("127.0.0.1")
                .to_string();
            (
                StatusCode::OK,
                [(
                    header::LOCATION,
                    format!("http://{host}/upload/session/{s}"),
                )],
            )
                .into_response()
        }
        (M::PUT, p) if p.starts_with("/upload/session/") => {
            let meta = g
                .sessoes
                .get(&p["/upload/session/".len()..])
                .cloned()
                .unwrap_or(Value::Null);
            g.proximo += 1;
            let id = format!("arq-{}", g.proximo);
            let item = json!({"id": id, "name": meta["name"], "mimeType": meta.get("mimeType").cloned().unwrap_or(json!("application/octet-stream")),
                              "parents": meta["parents"], "modifiedTime": "2026-10-30T12:00:00Z"});
            g.uploads.push(item.clone());
            Json(item).into_response()
        }
        _ => StatusCode::NOT_FOUND.into_response(),
    }
}

async fn iniciar() -> (comum::Api, Estado) {
    let estado: Estado = Arc::default();
    let listener = tokio::net::TcpListener::bind("127.0.0.1:0").await.unwrap();
    let url = format!("http://{}", listener.local_addr().unwrap());
    let e = estado.clone();
    tokio::spawn(async move {
        axum::serve(listener, Router::new().fallback(any(falso)).with_state(e))
            .await
            .unwrap();
    });
    let api = comum::iniciar_com(comum::Opcoes {
        agente_url: Some(url.clone()),
        drive: Some(DriveEnv {
            client_id: Some("c".into()),
            client_secret: Some("s".into()),
            refresh_token: Some("r".into()),
            root_folder_id: Some("raiz-c4".into()),
            token_url: Some(format!("{url}/oauth/token")),
            api_base_url: Some(format!("{url}/drive/v3")),
            upload_base_url: Some(format!("{url}/upload/drive/v3")),
        }),
        ..Default::default()
    })
    .await;
    (api, estado)
}

async fn tela(api: &comum::Api, m: Method, rota: &str, corpo: Option<Value>) -> (Status, Value) {
    let mut r = api
        .http
        .request(m, format!("{}/v1/painel/{rota}", api.base));
    if let Some(c) = corpo {
        r = r.json(&c);
    }
    comum::corpo(r.send().await.unwrap()).await
}

async fn status_da_versao(api: &comum::Api, id: &str) -> String {
    let (_, v) = api.get(&format!("crm/proposals/{id}")).await;
    v["current"]["status"]
        .as_str()
        .unwrap_or_default()
        .to_string()
}

#[tokio::test]
async fn proposta_do_negocio_ponta_a_ponta() {
    let (api, falso) = iniciar().await;
    let s = comum::sufixo();
    let slug = format!("prop-{s}");
    let (st, _) = tela(&api, Method::POST, "clients", Some(json!({
        "slug": slug, "name": "Cliente Proposta", "status": "prospect", "drive_folder_id": PASTA_CLIENTE,
        "legal_name": "Cliente Proposta Ltda", "cnpj": "00.000.000/0001-00"
    }))).await;
    assert_eq!(st, Status::OK);
    let (st, d) = tela(&api, Method::POST, "crm/deals", Some(json!({
        "client": slug, "slug": slug, "title": "Agente de WhatsApp", "stage": "follow_up", "decision_maker": "Ana, sócia"
    }))).await;
    assert_eq!(st, Status::OK, "{d}");
    let deal = d["id"].as_str().unwrap().to_string();

    // sem proposta ainda: o padrão (facilitada), sem versões, com o cadastro do cliente
    let (st, p) = tela(
        &api,
        Method::GET,
        &format!("crm/deals/{deal}/proposal"),
        None,
    )
    .await;
    assert_eq!(st, Status::OK, "{p}");
    assert_eq!(p["proposal"]["kind"], "facilitada");
    assert!(p["proposal"]["id"].is_null());
    assert_eq!(p["versions"], json!([]));
    assert_eq!(p["client"]["legal_name"], "Cliente Proposta Ltda");
    assert_eq!(p["deal"]["decision_maker"], "Ana, sócia");

    // campos (com as execuções principais) e entradas: texto, áudio transcrito e documento
    let campos = json!({ "titulo": "Agente SDR", "execucoes": [
        { "nome": "Agente de WhatsApp", "descricao": "responde e qualifica", "fase": "Semana 1", "valor": "R$ 1.500/mês" },
        { "nome": "Relatório quinzenal", "descricao": "conversas e leads" }
    ], "mensalidade": "R$ 1.500,00" });
    let (st, p) = tela(&api, Method::PATCH, &format!("crm/deals/{deal}/proposal"), Some(json!({
        "fields": campos, "add_input": { "kind": "text", "text": "Querem antes do Réveillon." }, "deal_id": "ignorado"
    }))).await;
    assert_eq!(st, Status::OK, "{p}");
    assert_eq!(
        p["proposal"]["fields"]["execucoes"]
            .as_array()
            .unwrap()
            .len(),
        2
    );
    for entrada in [
        json!({ "kind": "audio", "text": "Fala do Gabriel transcrita.", "nome": "audio.webm" }),
        json!({ "kind": "document", "url": "https://x.supabase.co/storage/v1/object/public/anexos-vega/briefing.pdf", "nome": "briefing.pdf", "tipo": "application/pdf", "tamanho": 1200 }),
    ] {
        let (st, _) = tela(
            &api,
            Method::PATCH,
            &format!("crm/deals/{deal}/proposal"),
            Some(json!({ "add_input": entrada })),
        )
        .await;
        assert_eq!(st, Status::OK);
    }
    let (_, p) = tela(
        &api,
        Method::GET,
        &format!("crm/deals/{deal}/proposal"),
        None,
    )
    .await;
    let entradas = p["proposal"]["inputs"].as_array().unwrap().clone();
    assert_eq!(entradas.len(), 3);
    assert!(entradas
        .iter()
        .all(|e| e["id"].is_string() && e["created_at"].is_string()));
    // tirar uma entrada
    let (_, p) = tela(
        &api,
        Method::PATCH,
        &format!("crm/deals/{deal}/proposal"),
        Some(json!({ "remove_input": entradas[0]["id"] })),
    )
    .await;
    assert_eq!(p["proposal"]["inputs"].as_array().unwrap().len(), 2);
    // tipo inválido não passa
    let (st, _) = tela(
        &api,
        Method::PATCH,
        &format!("crm/deals/{deal}/proposal"),
        Some(json!({ "kind": "orcamento" })),
    )
    .await;
    assert_eq!(st, Status::UNPROCESSABLE_ENTITY);

    // gerar: número novo, versão 1, conversa com o pedido e o documento anexado
    let (st, g) = tela(
        &api,
        Method::POST,
        &format!("crm/deals/{deal}/proposal/generate"),
        None,
    )
    .await;
    assert_eq!(st, Status::OK, "{g}");
    let numero = g["number"].as_str().unwrap().to_string();
    assert!(
        numero.starts_with("SIN-P-") && numero.len() == "SIN-P-2026-004".len(),
        "{numero}"
    );
    assert_eq!(g["version"], 1);
    let v1 = g["version_id"].as_str().unwrap().to_string();
    let turno = falso.lock().unwrap().turnos.last().cloned().unwrap();
    let texto = turno["message"]["text"].as_str().unwrap();
    assert!(texto.contains(&v1) && texto.contains("gerar_proposta") && texto.contains(&numero));
    assert_eq!(turno["message"]["attachments"][0]["nome"], "briefing.pdf");
    let (titulo,): (String,) =
        sqlx::query_as("SELECT title FROM painel.chat_threads WHERE id = $1::uuid")
            .bind(g["thread_id"].as_str().unwrap())
            .fetch_one(&api.pool)
            .await
            .unwrap();
    assert!(
        titulo.starts_with(&format!("Vega: proposta {numero} v1 Cliente Proposta")),
        "{titulo}"
    );

    // o turno terminou sem entregar: a versão vira erro (não fica "gerando")
    let mut st_v1 = String::new();
    for _ in 0..50 {
        st_v1 = status_da_versao(&api, &v1).await;
        if st_v1 != "generating" {
            break;
        }
        tokio::time::sleep(Duration::from_millis(100)).await;
    }
    assert_eq!(st_v1, "error");

    // versão 2: mesmo número; o Vega lê a versão com o contexto e entrega o .docx
    let (_, g2) = tela(
        &api,
        Method::POST,
        &format!("crm/deals/{deal}/proposal/generate"),
        None,
    )
    .await;
    assert_eq!(g2["number"], numero.as_str());
    assert_eq!(g2["version"], 2);
    let v2 = g2["version_id"].as_str().unwrap().to_string();
    let (st, ctx) = api.get(&format!("crm/proposals/{v2}")).await;
    assert_eq!(st, Status::OK, "{ctx}");
    assert_eq!(ctx["current"]["fields"]["titulo"], "Agente SDR");
    assert_eq!(ctx["client"]["slug"], slug.as_str());
    assert_eq!(ctx["versions"].as_array().unwrap().len(), 2);

    let (st, _) = api
        .post(
            &format!("crm/proposals/{v2}/document"),
            json!({ "docx_base64": "bmFvLWUtemlw" }),
            None,
        )
        .await;
    assert_eq!(st, Status::UNPROCESSABLE_ENTITY);
    let docx = base64::engine::general_purpose::STANDARD.encode(b"PK\x03\x04 docx de teste");
    let (st, r) = api.post(&format!("crm/proposals/{v2}/document"), json!({
        "docx_base64": docx, "title": "Agente de WhatsApp", "summary": "Duas frentes; valores combinados.",
        "content": { "titulo": "Agente de WhatsApp" }
    }), None).await;
    assert_eq!(st, Status::OK, "{r}");
    assert_eq!(r["status"], "ready");
    assert_eq!(r["folder_id"], PASTA_02);
    assert!(r["gdoc_url"]
        .as_str()
        .unwrap()
        .starts_with("https://docs.google.com/document/d/arq-"));
    let ups = falso.lock().unwrap().uploads.clone();
    let nome = format!("RASCUNHO — Proposta Cliente Proposta — Agente de WhatsApp ({numero} v2)");
    assert!(ups
        .iter()
        .any(|u| u["name"] == format!("{nome}.docx").as_str() && u["parents"][0] == PASTA_02));
    assert!(ups
        .iter()
        .any(|u| u["name"] == nome.as_str()
            && u["mimeType"] == "application/vnd.google-apps.document"));
    assert_eq!(status_da_versao(&api, &v2).await, "ready");
    let (kind, key): (String, String) = sqlx::query_as(
        "SELECT a.kind, a.key FROM painel.client_activities a JOIN painel.clients c ON c.id = a.client_id
          WHERE c.slug = $1 AND a.kind = 'proposal'",
    )
    .bind(&slug)
    .fetch_one(&api.pool)
    .await
    .unwrap();
    assert_eq!(
        (kind.as_str(), key),
        ("proposal", format!("proposta:{numero}:v2"))
    );

    // marcar erro pela porta interna
    let (_, g3) = tela(
        &api,
        Method::POST,
        &format!("crm/deals/{deal}/proposal/generate"),
        None,
    )
    .await;
    let v3 = g3["version_id"].as_str().unwrap().to_string();
    let (st, r) = api
        .post(
            &format!("crm/proposals/{v3}/fail"),
            json!({ "error": "Faltou o escopo." }),
            None,
        )
        .await;
    assert_eq!(st, Status::OK);
    assert_eq!(r["error"], "Faltou o escopo.");

    // fechado como ganho vira contrato: número novo da série C
    let (_, _) = tela(
        &api,
        Method::PATCH,
        &format!("crm/deals/{deal}/proposal"),
        Some(json!({ "kind": "contrato" })),
    )
    .await;
    let (_, gc) = tela(
        &api,
        Method::POST,
        &format!("crm/deals/{deal}/proposal/generate"),
        None,
    )
    .await;
    assert!(gc["number"].as_str().unwrap().starts_with("SIN-C-"));
    assert_eq!(gc["kind"], "contrato");
    assert_eq!(gc["version"], 4);

    // id ruim
    let (st, _) = tela(&api, Method::GET, "crm/deals/nao-e-uuid/proposal", None).await;
    assert_eq!(st, Status::UNPROCESSABLE_ENTITY);
    let (st, _) = api
        .get("crm/proposals/00000000-0000-0000-0000-000000000000")
        .await;
    assert_eq!(st, Status::NOT_FOUND);
}
