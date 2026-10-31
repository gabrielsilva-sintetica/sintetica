//! C4: área "Proposta" do negócio do CRM, com a geração pela FROTA (sem API do Claude). Tela
//! (`/v1/painel/crm/deals/{id}/proposal*`), pedido ao Task Giver (`talk_to_agent`), entrega do Diretor por RPC
//! (`deliver_crm_proposal_content`), agendador (`propostas::acordar`) montando o .docx no agente (falso) e salvando
//! .docx e Google Doc na subpasta "02" do cliente (Drive falso), erro de formato, prazo de 90 minutos e a porta interna do Vega.
mod comum;

use axum::{
    body::Bytes,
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
};

#[derive(Default)]
struct Falso {
    sessoes: HashMap<String, Value>,
    uploads: Vec<Value>,
    docx_pedidos: Vec<Value>,
    proximo: u32,
}
type Estado = Arc<Mutex<Falso>>;

const PASTA_CLIENTE: &str = "pasta-cliente-c4";
const PASTA_02: &str = "pasta-02-c4";

/// Agente falso (só a rota de código `/v1/propostas/docx`) e Google Drive falso no mesmo servidor.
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
    if caminho == "/v1/propostas/docx" {
        let b: Value = serde_json::from_slice(&corpo).unwrap_or(Value::Null);
        e.lock().unwrap().docx_pedidos.push(b.clone());
        if b["conteudo"]["frentes"].is_null() {
            return (
                StatusCode::UNPROCESSABLE_ENTITY,
                Json(json!({"error": {"code": "validation_failed", "message": "O conteúdo entregue não está no formato esperado. Corrija e entregue de novo: frentes: Invalid input"}})),
            )
                .into_response();
        }
        let docx = base64::engine::general_purpose::STANDARD
            .encode(b"PK\x03\x04 docx montado pelo agente");
        let titulo = b["conteudo"]["titulo"].as_str().unwrap_or("");
        return Json(json!({"docx_base64": docx, "title": titulo})).into_response();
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

/// O que o Diretor faz pela CLI (`a2a proposta ...`): chama a função SQL direto.
async fn rpc(api: &comum::Api, funcao: &str, p: Value) -> Result<Value, String> {
    let sql = format!("SELECT painel.{funcao}($1::jsonb)");
    sqlx::query_scalar::<_, Value>(&sql)
        .bind(p)
        .fetch_one(&api.pool)
        .await
        .map_err(|e| e.to_string())
}

async fn versao(api: &comum::Api, id: &str) -> Value {
    let (_, v) = api.get(&format!("crm/proposals/{id}")).await;
    v["current"].clone()
}

#[tokio::test]
async fn proposta_pela_frota_ponta_a_ponta() {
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
    let (_, p) = tela(
        &api,
        Method::PATCH,
        &format!("crm/deals/{deal}/proposal"),
        Some(json!({ "remove_input": entradas[0]["id"] })),
    )
    .await;
    assert_eq!(p["proposal"]["inputs"].as_array().unwrap().len(), 2);
    let (st, _) = tela(
        &api,
        Method::PATCH,
        &format!("crm/deals/{deal}/proposal"),
        Some(json!({ "kind": "orcamento" })),
    )
    .await;
    assert_eq!(st, Status::UNPROCESSABLE_ENTITY);

    // gerar: vai para a FROTA (Task Giver), sem conversa do Vega e sem chamar o agente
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
    assert_eq!(
        (g["version"].clone(), g["via"].clone()),
        (json!(1), json!("frota"))
    );
    let v1 = g["version_id"].as_str().unwrap().to_string();
    let thread = g["thread_id"].as_str().unwrap().to_string();
    let titulo: String =
        sqlx::query_scalar("SELECT title FROM painel.chat_threads WHERE id = $1::uuid")
            .bind(&thread)
            .fetch_one(&api.pool)
            .await
            .unwrap();
    assert_eq!(titulo, format!("Proposta {numero} v1 · Cliente Proposta"));
    let ida: String = sqlx::query_scalar("SELECT text FROM painel.agent_messages WHERE thread_id = $1::uuid AND direction = 'to_agent' ORDER BY seq DESC LIMIT 1")
        .bind(&thread)
        .fetch_one(&api.pool)
        .await
        .unwrap();
    for trecho in [
        format!("a2a proposta ver {v1}"),
        "a2a proposta entregar".into(),
        "deliver_crm_proposal_content".into(),
        "https://x.supabase.co/storage/v1/object/public/anexos-vega/briefing.pdf".into(),
        "DeepSeek".into(),
    ] {
        assert!(ida.contains(&trecho), "falta {trecho}: {ida}");
    }
    assert!(ida.chars().count() < 12_000);
    let atual = versao(&api, &v1).await;
    assert_eq!(
        (
            atual["status"].clone(),
            atual["stage"].clone(),
            atual["via"].clone()
        ),
        (json!("generating"), json!("na frota"), json!("frota"))
    );
    assert!(atual["director"].is_string() && atual["command_id"].is_string());
    assert!(
        falso.lock().unwrap().docx_pedidos.is_empty(),
        "nada de montar antes da entrega"
    );

    // o Diretor conta a etapa e entrega o conteúdo (RPC da CLI); formato que não é objeto é recusado
    let r = rpc(
        &api,
        "step_crm_proposal_version",
        json!({ "id": v1, "step": "redigindo", "by": "proposta-5d0b6c8e" }),
    )
    .await
    .unwrap();
    assert_eq!(
        (r["stage"].clone(), r["director"].clone()),
        (json!("redigindo"), json!("proposta-5d0b6c8e"))
    );
    assert!(rpc(
        &api,
        "deliver_crm_proposal_content",
        json!({ "id": v1, "content": "texto solto" })
    )
    .await
    .is_err());
    let conteudo = json!({ "titulo": "Agente de WhatsApp", "frentes": [{ "nome": "Agente", "itens": ["responde 24 h"] }], "precos": [] });
    let r = rpc(&api, "deliver_crm_proposal_content", json!({ "id": v1, "content": conteudo, "summary": "Uma frente; valor estimado.", "by": "proposta-5d0b6c8e" })).await.unwrap();
    assert_eq!(
        (r["status"].clone(), r["title"].clone()),
        (json!("drafted"), json!("Agente de WhatsApp"))
    );

    // o agendador monta o .docx (agente falso, código), salva .docx e Google Doc na subpasta 02 e fecha a versão
    painel_api::rotas::propostas::acordar(&api.state)
        .await
        .unwrap();
    let pronta = versao(&api, &v1).await;
    assert_eq!(pronta["status"], "ready", "{pronta}");
    assert_eq!(pronta["folder_id"], PASTA_02);
    assert!(pronta["gdoc_url"]
        .as_str()
        .unwrap()
        .starts_with("https://docs.google.com/document/d/arq-"));
    assert_eq!(pronta["summary"], "Uma frente; valor estimado.");
    let nome = format!("RASCUNHO — Proposta Cliente Proposta — Agente de WhatsApp ({numero} v1)");
    {
        let g = falso.lock().unwrap();
        assert!(g
            .uploads
            .iter()
            .any(|u| u["name"] == format!("{nome}.docx").as_str() && u["parents"][0] == PASTA_02));
        assert!(g.uploads.iter().any(|u| u["name"] == nome.as_str()
            && u["mimeType"] == "application/vnd.google-apps.document"));
        let pedido = &g.docx_pedidos[0];
        assert_eq!(pedido["pacote"]["current"]["number"], numero.as_str());
        assert_eq!(
            pedido["pacote"]["client"]["legal_name"],
            "Cliente Proposta Ltda"
        );
        assert_eq!(pedido["conteudo"]["titulo"], "Agente de WhatsApp");
    }
    let (kind, key): (String, String) = sqlx::query_as(
        "SELECT a.kind, a.key FROM painel.client_activities a JOIN painel.clients c ON c.id = a.client_id WHERE c.slug = $1 AND a.kind = 'proposal'",
    )
    .bind(&slug)
    .fetch_one(&api.pool)
    .await
    .unwrap();
    assert_eq!(
        (kind.as_str(), key),
        ("proposal", format!("proposta:{numero}:v1"))
    );
    // versão pronta não aceita nova entrega
    assert!(rpc(
        &api,
        "deliver_crm_proposal_content",
        json!({ "id": v1, "content": conteudo })
    )
    .await
    .is_err());
    // o agendador de novo não refaz nada
    let antes = falso.lock().unwrap().uploads.len();
    painel_api::rotas::propostas::acordar(&api.state)
        .await
        .unwrap();
    assert_eq!(falso.lock().unwrap().uploads.len(), antes);

    // versão 2: mesmo número; conteúdo no formato errado volta como erro com o que corrigir
    let (_, g2) = tela(
        &api,
        Method::POST,
        &format!("crm/deals/{deal}/proposal/generate"),
        None,
    )
    .await;
    assert_eq!(
        (g2["number"].clone(), g2["version"].clone()),
        (json!(numero), json!(2))
    );
    let v2 = g2["version_id"].as_str().unwrap().to_string();
    rpc(
        &api,
        "deliver_crm_proposal_content",
        json!({ "id": v2, "content": { "titulo": "sem frentes" } }),
    )
    .await
    .unwrap();
    painel_api::rotas::propostas::acordar(&api.state)
        .await
        .unwrap();
    let erro = versao(&api, &v2).await;
    assert_eq!(erro["status"], "error");
    assert!(
        erro["error"].as_str().unwrap().contains("frentes"),
        "{erro}"
    );

    // versão 3: a frota não entregou em 90 minutos
    let (_, g3) = tela(
        &api,
        Method::POST,
        &format!("crm/deals/{deal}/proposal/generate"),
        None,
    )
    .await;
    let v3 = g3["version_id"].as_str().unwrap().to_string();
    sqlx::query("UPDATE painel.crm_proposal_versions SET created_at = now() - interval '91 minutes' WHERE id = $1::uuid")
        .bind(&v3)
        .execute(&api.pool)
        .await
        .unwrap();
    painel_api::rotas::propostas::acordar(&api.state)
        .await
        .unwrap();
    let vencida = versao(&api, &v3).await;
    assert_eq!(vencida["status"], "error");
    assert!(
        vencida["error"].as_str().unwrap().contains("90 minutos"),
        "{vencida}"
    );

    // montagem travada (processo reiniciado no meio) volta para a fila e fecha
    let (_, g4) = tela(
        &api,
        Method::POST,
        &format!("crm/deals/{deal}/proposal/generate"),
        None,
    )
    .await;
    let v4 = g4["version_id"].as_str().unwrap().to_string();
    rpc(
        &api,
        "deliver_crm_proposal_content",
        json!({ "id": v4, "content": conteudo }),
    )
    .await
    .unwrap();
    sqlx::query("UPDATE painel.crm_proposal_versions SET status = 'building', claimed_at = now() - interval '20 minutes' WHERE id = $1::uuid")
        .bind(&v4)
        .execute(&api.pool)
        .await
        .unwrap();
    painel_api::rotas::propostas::acordar(&api.state)
        .await
        .unwrap();
    assert_eq!(versao(&api, &v4).await["status"], "ready");

    // porta interna do Vega (se o Gabriel pedir a ele): ler a versão e entregar um .docx pronto
    let (st, ctx) = api.get(&format!("crm/proposals/{v4}")).await;
    assert_eq!(st, Status::OK, "{ctx}");
    assert_eq!(ctx["current"]["fields"]["titulo"], "Agente SDR");
    assert_eq!(ctx["client"]["slug"], slug.as_str());
    let (st, _) = api
        .post(
            &format!("crm/proposals/{v4}/document"),
            json!({ "docx_base64": "bmFvLWUtemlw" }),
            None,
        )
        .await;
    assert_eq!(st, Status::UNPROCESSABLE_ENTITY);
    let (_, g5) = tela(
        &api,
        Method::POST,
        &format!("crm/deals/{deal}/proposal/generate"),
        None,
    )
    .await;
    let v5 = g5["version_id"].as_str().unwrap().to_string();
    let docx = base64::engine::general_purpose::STANDARD.encode(b"PK\x03\x04 docx do Vega");
    let (st, r) = api
        .post(
            &format!("crm/proposals/{v5}/document"),
            json!({ "docx_base64": docx, "title": "Pelo Vega", "summary": "x" }),
            None,
        )
        .await;
    assert_eq!(st, Status::OK, "{r}");
    assert_eq!(r["status"], "ready");
    let (_, g6) = tela(
        &api,
        Method::POST,
        &format!("crm/deals/{deal}/proposal/generate"),
        None,
    )
    .await;
    let v6 = g6["version_id"].as_str().unwrap().to_string();
    let (st, r) = api
        .post(
            &format!("crm/proposals/{v6}/fail"),
            json!({ "error": "Faltou o escopo." }),
            None,
        )
        .await;
    assert_eq!(st, Status::OK);
    assert_eq!(r["error"], "Faltou o escopo.");

    // fechado como ganho vira contrato: número novo da série C
    tela(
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
    assert_eq!(
        (gc["kind"].clone(), gc["version"].clone()),
        (json!("contrato"), json!(7))
    );

    // id ruim
    let (st, _) = tela(&api, Method::GET, "crm/deals/nao-e-uuid/proposal", None).await;
    assert_eq!(st, Status::UNPROCESSABLE_ENTITY);
    let (st, _) = api
        .get("crm/proposals/00000000-0000-0000-0000-000000000000")
        .await;
    assert_eq!(st, Status::NOT_FOUND);
}
