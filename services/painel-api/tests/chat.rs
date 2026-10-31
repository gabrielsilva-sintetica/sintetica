//! Testes do chat da `painel-api` (contrato 06): conversas, repasse do SSE do agente e o clique do usuário.
//! O serviço do agente é falso, mas segue `docs/integracoes/agente.md` §4–§6: `POST /v1/chat/turn` com Bearer da
//! chave interna e `X-Painel-Session`; SSE com `layer`, `text_delta`, `confirmation_request`, `done`; e, como o agente
//! real, ele chama a porta interna da API (cria a `pending_action` e confere o estado depois do clique).
mod comum;

use axum::{
    body::{Body, Bytes},
    extract::State,
    http::HeaderMap,
    response::Response,
    routing::post,
    Json, Router,
};
use comum::*;
use futures_util::StreamExt;
use reqwest::StatusCode;
use serde_json::{json, Value};
use sha2::{Digest, Sha256};
use std::convert::Infallible;
use std::sync::{Arc, Mutex};
use std::time::Duration;
use uuid::Uuid;

// ================================================================ agente falso
#[derive(Clone, Debug)]
struct Chamada {
    bearer: Option<String>,
    sessao: Option<String>,
    corpo: Value,
}

#[derive(Clone, Default)]
struct AgenteFalso {
    chamadas: Arc<Mutex<Vec<Chamada>>>,
    /// Endereço e chave da painel-api sob teste (o agente real recebe os dois pela configuração).
    api: Arc<Mutex<Option<(String, String)>>>,
}

fn sse(eventos: Vec<(&'static str, Value)>) -> Response {
    let blocos: Vec<String> = eventos
        .into_iter()
        .enumerate()
        .map(|(i, (e, d))| format!("id: {}\nevent: {e}\ndata: {d}\n\n", i + 1))
        .collect();
    // Um evento por vez, com pausa: o teste prova que o repasse é em fluxo e não em bloco.
    let fluxo = futures_util::stream::iter(blocos).then(|b| async move {
        tokio::time::sleep(Duration::from_millis(40)).await;
        Ok::<_, Infallible>(Bytes::from(b))
    });
    Response::builder()
        .status(200)
        .header("Content-Type", "text/event-stream; charset=utf-8")
        .body(Body::from_stream(fluxo))
        .unwrap()
}

fn erro_json(status: u16, code: &str, msg: &str) -> Response {
    Response::builder()
        .status(status)
        .header("Content-Type", "application/json")
        .body(Body::from(
            json!({ "error": { "code": code, "message": msg, "details": [], "request_id": null } })
                .to_string(),
        ))
        .unwrap()
}

fn fim(motivo: &'static str) -> (&'static str, Value) {
    (
        "done",
        json!({ "stop_reason": motivo, "turn_cost_usd": 0.01, "thread_spent_usd": 0.01, "tool_rounds": 0 }),
    )
}

async fn turno(
    State(ag): State<AgenteFalso>,
    headers: HeaderMap,
    Json(corpo): Json<Value>,
) -> Response {
    let texto = |h: &str| {
        headers
            .get(h)
            .and_then(|v| v.to_str().ok())
            .map(String::from)
    };
    let bearer = texto("authorization").and_then(|a| a.strip_prefix("Bearer ").map(String::from));
    let sessao = texto("x-painel-session");
    ag.chamadas.lock().unwrap().push(Chamada {
        bearer: bearer.clone(),
        sessao: sessao.clone(),
        corpo: corpo.clone(),
    });
    if bearer.is_none() || sessao.is_none() {
        return erro_json(401, "unauthorized", "Credencial inválida.");
    }
    let (base, chave) = ag.api.lock().unwrap().clone().unwrap_or_default();
    let cliente = reqwest::Client::new();
    let interno = |rota: String| format!("{base}/v1/interno/{rota}");
    let msg = &corpo["message"];

    if msg["kind"] == "action_result" {
        // Como o agente real: confere o estado da ação na painel-api antes de aceitar a aprovação.
        let id = msg["action_id"].as_str().unwrap_or_default().to_string();
        let estado: Value = cliente
            .get(interno(format!("pending-actions/{id}")))
            .bearer_auth(&chave)
            .header("X-Painel-Session", sessao.unwrap_or_default())
            .send()
            .await
            .unwrap()
            .json()
            .await
            .unwrap();
        let fala = format!(
            "Decisão {} (painel: {}). {}",
            msg["decision"].as_str().unwrap_or("?"),
            estado["status"].as_str().unwrap_or("?"),
            msg["detail"].as_str().unwrap_or("")
        );
        return sse(vec![
            (
                "layer",
                json!({ "layer": "manager", "model": "claude-opus-5-5", "effort": "medium", "delegated": false }),
            ),
            ("text_delta", json!({ "text": fala })),
            fim("end_turn"),
        ]);
    }

    let texto_usuario = msg["text"].as_str().unwrap_or_default().to_string();
    if texto_usuario.contains("ocupada") {
        return erro_json(
            409,
            "conflict",
            "Já existe uma resposta em andamento nesta conversa.",
        );
    }
    if let Some(pedido) = texto_usuario.strip_prefix("despachar:") {
        // "despachar:<código do packet>:<agente Grok>" -> o agente cria a confirmação (única escrita dele) e para.
        let (codigo, grok) = pedido.split_once(':').unwrap_or((pedido, ""));
        let mut args =
            json!({ "packet_code": codigo, "summary": "Despachar o packet ao Claude Code" });
        if !grok.is_empty() {
            args["agent_slug"] = json!(grok);
        }
        let r = cliente
            .post(interno("pending-actions".to_string()))
            .bearer_auth(&chave)
            .header("X-Painel-Session", sessao.unwrap_or_default())
            .header("Idempotency-Key", format!("{}:{codigo}", corpo["thread_id"].as_str().unwrap_or_default()))
            .json(&json!({ "thread_id": corpo["thread_id"], "tool": "despachar_packet", "args": args, "summary": "Despachar o packet ao Claude Code" }))
            .send()
            .await
            .unwrap();
        let criada: Value = r.json().await.unwrap();
        return sse(vec![
            (
                "layer",
                json!({ "layer": "manager", "model": "claude-opus-5-5", "effort": "medium", "delegated": false }),
            ),
            (
                "confirmation_request",
                json!({ "action_id": criada["id"], "tool": "despachar_packet", "summary": "Despachar o packet ao Claude Code", "expires_at": criada["expires_at"] }),
            ),
            fim("awaiting_confirmation"),
        ]);
    }
    sse(vec![
        (
            "layer",
            json!({ "layer": "scout", "model": "claude-haiku-5-5", "effort": "low", "delegated": true }),
        ),
        (
            "layer",
            json!({ "layer": "manager", "model": "claude-opus-5-5", "effort": "medium", "delegated": false }),
        ),
        ("text_delta", json!({ "text": "Olá, " })),
        ("text_delta", json!({ "text": "tudo bem?" })),
        (
            "usage",
            json!({ "layer": "manager", "model": "claude-opus-5-5", "cost_usd": 0.01 }),
        ),
        fim("end_turn"),
    ])
}

async fn iniciar_agente() -> (String, AgenteFalso) {
    let ag = AgenteFalso::default();
    let app = Router::new()
        .route("/v1/chat/turn", post(turno))
        .with_state(ag.clone());
    let listener = tokio::net::TcpListener::bind("127.0.0.1:0").await.unwrap();
    let url = format!("http://{}", listener.local_addr().unwrap());
    tokio::spawn(async move {
        axum::serve(listener, app).await.unwrap();
    });
    (url, ag)
}

async fn api_com_agente() -> (Api, AgenteFalso) {
    let (url, ag) = iniciar_agente().await;
    let api = iniciar_com_agente(&url).await;
    *ag.api.lock().unwrap() = Some((api.base.clone(), api.key.clone()));
    (api, ag)
}

// ================================================================ apoio
async fn nova_conversa(api: &Api, corpo: Value) -> Uuid {
    let r = api
        .http
        .post(format!("{}/v1/painel/chat/threads", api.base))
        .json(&corpo)
        .send()
        .await
        .unwrap();
    let (st, b) = comum_corpo(r).await;
    assert_eq!(st, StatusCode::CREATED, "{b}");
    Uuid::parse_str(b["id"].as_str().unwrap()).unwrap()
}

async fn comum_corpo(r: reqwest::Response) -> (StatusCode, Value) {
    let st = r.status();
    let t = r.text().await.unwrap_or_default();
    (st, serde_json::from_str(&t).unwrap_or(Value::Null))
}

async fn ver_conversa(api: &Api, id: Uuid) -> Value {
    let r = api
        .http
        .get(format!("{}/v1/painel/chat/threads/{id}", api.base))
        .send()
        .await
        .unwrap();
    comum_corpo(r).await.1
}

/// Lê o SSE até o fim e devolve `(evento, dados)` na ordem em que chegaram, com o instante de cada um.
async fn ler_sse(r: reqwest::Response) -> Vec<(String, Value, std::time::Instant)> {
    assert_eq!(r.status(), StatusCode::OK);
    assert!(r.headers()["content-type"]
        .to_str()
        .unwrap()
        .starts_with("text/event-stream"));
    let mut fluxo = r.bytes_stream();
    let (mut buf, mut eventos) = (String::new(), vec![]);
    while let Some(p) = fluxo.next().await {
        buf.push_str(&String::from_utf8_lossy(&p.unwrap()));
        while let Some(i) = buf.find("\n\n") {
            let bloco: String = buf.drain(..i + 2).collect();
            let nome = bloco
                .lines()
                .find_map(|l| l.strip_prefix("event: "))
                .unwrap_or("")
                .to_string();
            let dados = bloco
                .lines()
                .find_map(|l| l.strip_prefix("data: "))
                .unwrap_or("null");
            eventos.push((
                nome,
                serde_json::from_str(dados).unwrap_or(Value::Null),
                std::time::Instant::now(),
            ));
        }
    }
    eventos
}

fn nomes(ev: &[(String, Value, std::time::Instant)]) -> Vec<&str> {
    ev.iter().map(|(n, _, _)| n.as_str()).collect()
}

/// A gravação da resposta acontece depois do último byte do SSE: espera até aparecer.
async fn esperar_mensagens(api: &Api, id: Uuid, quantas: usize) -> Value {
    for _ in 0..50 {
        let v = ver_conversa(api, id).await;
        if v["messages"].as_array().map_or(0, Vec::len) >= quantas {
            return v;
        }
        tokio::time::sleep(Duration::from_millis(100)).await;
    }
    panic!(
        "a conversa não chegou a {quantas} mensagens: {}",
        ver_conversa(api, id).await
    );
}

async fn enviar(api: &Api, id: Uuid, corpo: Value, cookie: Option<&str>) -> reqwest::Response {
    let mut rb = api
        .http
        .post(format!("{}/v1/painel/chat/threads/{id}/messages", api.base))
        .json(&corpo);
    if let Some(c) = cookie {
        rb = rb.header("Cookie", c);
    }
    rb.send().await.unwrap()
}

async fn clicar_sse(api: &Api, id: &str, acao: &str) -> reqwest::Response {
    api.http
        .post(format!("{}/v1/painel/chat/actions/{id}/{acao}", api.base))
        .header("Accept", "text/event-stream")
        .send()
        .await
        .unwrap()
}

// ================================================================ conversas
#[tokio::test]
async fn conversas_criar_listar_e_ver() {
    let api = iniciar().await;
    let s = sufixo();
    let p = format!("proj-{s}");
    api.projeto(&p).await;
    let base = format!("{}/v1/painel/chat/threads", api.base);

    let id = nova_conversa(&api, json!({ "title": "Planejar a semana", "project": p })).await;
    let sem_corpo = api.http.post(&base).send().await.unwrap();
    let (st, b) = comum_corpo(sem_corpo).await;
    assert_eq!(
        st,
        StatusCode::CREATED,
        "corpo vazio também cria uma conversa: {b}"
    );
    assert!(b["title"].is_null());

    let (_, lista) = comum_corpo(
        api.http
            .get(format!("{base}?limit=200"))
            .send()
            .await
            .unwrap(),
    )
    .await;
    let item = lista
        .as_array()
        .unwrap()
        .iter()
        .find(|t| t["id"] == id.to_string())
        .expect("conversa na lista");
    assert_eq!(item["title"], "Planejar a semana");
    assert_eq!(item["project"], p.as_str());
    assert_eq!(item["messages"], 0);

    let v = ver_conversa(&api, id).await;
    assert_eq!(v["id"], id.to_string());
    assert_eq!(v["messages"], json!([]));
    assert_eq!(v["pending_actions"], json!([]));
    assert_eq!(v["spent_usd"], 0);

    let r = api
        .http
        .get(format!("{base}/{}", Uuid::new_v4()))
        .send()
        .await
        .unwrap();
    assert_eq!(r.status(), StatusCode::NOT_FOUND);
    let r = api
        .http
        .get(format!("{base}/nao-e-uuid"))
        .send()
        .await
        .unwrap();
    assert_eq!(r.status(), StatusCode::NOT_FOUND);
    let r = api
        .http
        .post(&base)
        .json(&json!({ "project": format!("nao-existe-{s}") }))
        .send()
        .await
        .unwrap();
    assert_eq!(r.status(), StatusCode::NOT_FOUND);
}

// ================================================================ mensagens
#[tokio::test]
async fn mensagem_repassa_o_sse_em_fluxo_e_grava_a_conversa() {
    let (api, agente) = api_com_agente().await;
    let id = nova_conversa(&api, json!({})).await;

    // Custo já registrado nesta conversa: vai ao agente como `thread_spent_usd`.
    let (st, _) = api
        .post("usage", json!({ "thread_id": id, "layer": "manager", "model": "claude-opus-5-5", "input_tokens": 1, "output_tokens": 1, "cost_usd": 0.25, "request_id": format!("msg_{}", sufixo()) }), None)
        .await;
    assert_eq!(st, StatusCode::CREATED);

    let cookie = "painel_session=token-de-teste-abc";
    let resp = enviar(&api, id, json!({ "text": "oi, tudo bem?" }), Some(cookie)).await;
    let ev = ler_sse(resp).await;
    assert_eq!(
        nomes(&ev),
        [
            "layer",
            "layer",
            "text_delta",
            "text_delta",
            "usage",
            "done"
        ]
    );
    assert_eq!(ev[2].1["text"], "Olá, ");
    // O agente falso espaça os eventos em 40 ms: se o repasse fosse em bloco, tudo chegaria junto no fim.
    let atrasos: Vec<u128> = ev
        .windows(2)
        .map(|w| w[1].2.duration_since(w[0].2).as_millis())
        .collect();
    assert!(
        ev[5].2.duration_since(ev[0].2) >= Duration::from_millis(100),
        "o repasse não é em fluxo: atrasos entre eventos (ms) {atrasos:?}"
    );

    // O que o agente recebeu
    let c = agente.chamadas.lock().unwrap()[0].clone();
    assert_eq!(
        c.bearer.as_deref(),
        Some(api.key.as_str()),
        "a chave interna autentica a chamada ao agente"
    );
    assert_eq!(
        c.sessao,
        Some(hex::encode(Sha256::digest(b"token-de-teste-abc"))),
        "sessão = hash do cookie (id em panel_sessions)"
    );
    assert_eq!(c.corpo["thread_id"], id.to_string());
    assert_eq!(
        c.corpo["message"],
        json!({ "kind": "user_text", "text": "oi, tudo bem?" })
    );
    assert_eq!(c.corpo["mode"], "chat");
    assert_eq!(c.corpo["history"], json!([]));
    assert!((c.corpo["thread_spent_usd"].as_f64().unwrap() - 0.25).abs() < 1e-9);

    // A conversa guarda o texto do usuário e a resposta visível do manager (sem o texto da camada delegada).
    let v = esperar_mensagens(&api, id, 2).await;
    let m = v["messages"].as_array().unwrap();
    assert_eq!(
        (m[0]["role"].as_str(), m[1]["role"].as_str()),
        (Some("user"), Some("assistant"))
    );
    assert_eq!(
        m[0]["content"],
        json!([{ "type": "text", "text": "oi, tudo bem?" }])
    );
    assert_eq!(
        m[1]["content"],
        json!([{ "type": "text", "text": "Olá, tudo bem?" }])
    );
    assert_eq!(m[1]["layer"], "manager");
    assert_eq!(m[1]["model"], "claude-opus-5-5");
    assert_eq!(
        v["title"], "oi, tudo bem?",
        "a primeira mensagem dá o título"
    );

    // Segunda mensagem: o histórico visível vai junto, em ordem, e o modo `plan` é repassado.
    let ev = ler_sse(
        enviar(
            &api,
            id,
            json!({ "text": "e agora?", "mode": "plan" }),
            None,
        )
        .await,
    )
    .await;
    assert_eq!(nomes(&ev).last(), Some(&"done"));
    let c = agente.chamadas.lock().unwrap()[1].clone();
    assert_eq!(
        c.corpo["history"],
        json!([{ "role": "user", "text": "oi, tudo bem?" }, { "role": "assistant", "text": "Olá, tudo bem?" }])
    );
    assert_eq!(c.corpo["mode"], "plan");
    assert_eq!(
        c.sessao.as_deref(),
        Some("painel-sem-sessao"),
        "sem cookie, id fixo (segurança do painel é prioridade baixa)"
    );
    esperar_mensagens(&api, id, 4).await;

    // Validações
    for ruim in [
        json!({ "text": "" }),
        json!({ "text": "x", "mode": "gritar" }),
        json!({ "sem_texto": 1 }),
    ] {
        let r = enviar(&api, id, ruim, None).await;
        assert_eq!(r.status(), StatusCode::UNPROCESSABLE_ENTITY);
    }
    assert_eq!(
        enviar(&api, Uuid::new_v4(), json!({ "text": "oi" }), None)
            .await
            .status(),
        StatusCode::NOT_FOUND
    );
    assert_eq!(
        agente.chamadas.lock().unwrap().len(),
        2,
        "pedido inválido não chega ao agente"
    );
}

#[tokio::test]
async fn conversa_ocupada_no_agente_devolve_409_sem_gravar_a_mensagem() {
    let (api, _agente) = api_com_agente().await;
    let id = nova_conversa(&api, json!({})).await;
    let (st, b) =
        comum_corpo(enviar(&api, id, json!({ "text": "conversa ocupada" }), None).await).await;
    assert_eq!(st, StatusCode::CONFLICT);
    assert_eq!(b["error"]["code"], "conflict");
    assert_eq!(ver_conversa(&api, id).await["messages"], json!([]));
}

#[tokio::test]
async fn sem_agente_configurado_o_chat_diz_e_a_decisao_ainda_vale() {
    let api = iniciar().await; // sem AGENTE_URL
    let s = sufixo();
    let id = nova_conversa(&api, json!({})).await;
    let (st, b) = comum_corpo(enviar(&api, id, json!({ "text": "oi" }), None).await).await;
    assert_eq!(st, StatusCode::BAD_GATEWAY);
    assert_eq!(b["error"]["code"], "upstream_failed");
    assert!(b["error"]["message"]
        .as_str()
        .unwrap()
        .contains("AGENTE_URL"));
    assert_eq!(ver_conversa(&api, id).await["messages"], json!([]));

    // A decisão do usuário não depende do agente estar de pé.
    let p = format!("proj-{s}");
    api.projeto(&p).await;
    let acao = api
        .pendente(
            id,
            "arquivar_projeto",
            json!({ "project": p, "reason": "x" }),
        )
        .await;
    let (st, b) = api.clicar(&acao, "approve").await;
    assert_eq!(st, StatusCode::OK, "{b}");
    assert_eq!(b["status"], "executed");
    assert_eq!(b["agent_notified"], false);
}

// ================================================================ clique do usuário + agente
#[tokio::test]
async fn confirmacao_de_ponta_a_ponta_com_o_agente() {
    let (api, agente) = api_com_agente().await;
    let s = sufixo();
    let p = format!("proj-{s}");
    api.projeto(&p).await;
    let grok = format!("grok-{s}");
    api.agente(&grok, "grok_bot").await;
    let codigo = api.rascunho(&p, "claude_code").await;
    let id = nova_conversa(&api, json!({ "project": p })).await;

    // 1) O usuário pede; o agente cria a confirmação e o turno termina esperando o botão.
    let ev = ler_sse(
        enviar(
            &api,
            id,
            json!({ "text": format!("despachar:{codigo}:{grok}") }),
            None,
        )
        .await,
    )
    .await;
    assert_eq!(nomes(&ev), ["layer", "confirmation_request", "done"]);
    let acao = ev[1].1["action_id"].as_str().unwrap().to_string();
    assert_eq!(ev[2].1["stop_reason"], "awaiting_confirmation");
    assert!(ev[1].1["expires_at"].is_string());
    assert_eq!(api.status_da_acao(&acao).await, "pending");
    assert!(
        api.comandos_da_thread(id).await.is_empty(),
        "nenhum comando antes do clique"
    );
    let v = ver_conversa(&api, id).await;
    assert_eq!(
        v["pending_actions"][0]["id"],
        acao.as_str(),
        "a conversa mostra o botão pendente"
    );

    // 2) O clique (com SSE): resultado da ação e, em seguida, a continuação do agente.
    let ev = ler_sse(clicar_sse(&api, &acao, "approve").await).await;
    assert_eq!(nomes(&ev), ["action", "layer", "text_delta", "done"]);
    assert_eq!(ev[0].1["status"], "executed");
    let cmd = Uuid::parse_str(ev[0].1["result"]["command_id"].as_str().unwrap()).unwrap();
    let doc = comando_valido(&api, cmd).await;
    assert_eq!(doc["kind"], "start_task");
    assert_eq!(doc["payload"], json!({ "packet_code": codigo }));
    assert_eq!(doc["target"]["agent"], grok.as_str());

    // O agente recebeu `action_result` com a decisão e conferiu o estado real na painel-api.
    let c = agente.chamadas.lock().unwrap().last().unwrap().clone();
    assert_eq!(c.bearer.as_deref(), Some(api.key.as_str()));
    assert_eq!(c.corpo["thread_id"], id.to_string());
    assert_eq!(c.corpo["message"]["kind"], "action_result");
    assert_eq!(c.corpo["message"]["action_id"], acao.as_str());
    assert_eq!(c.corpo["message"]["decision"], "approved");
    assert!(c.corpo["message"]["detail"]
        .as_str()
        .unwrap()
        .contains("start_task"));
    let fala = ev[2].1["text"].as_str().unwrap();
    assert!(
        fala.contains("approved") && fala.contains("painel: executed"),
        "{fala}"
    );
    // E a continuação ficou gravada na conversa.
    let v = esperar_mensagens(&api, id, 2).await;
    assert!(v["messages"][1]["content"][0]["text"]
        .as_str()
        .unwrap()
        .contains("painel: executed"));
    assert_eq!(v["pending_actions"], json!([]));

    // 3) Recusa (sem SSE): a continuação roda em segundo plano e é gravada.
    let codigo2 = api.rascunho(&p, "claude_code").await;
    let ev = ler_sse(
        enviar(
            &api,
            id,
            json!({ "text": format!("despachar:{codigo2}") }),
            None,
        )
        .await,
    )
    .await;
    let acao2 = ev[1].1["action_id"].as_str().unwrap().to_string();
    let (st, b) = api.clicar(&acao2, "reject").await;
    assert_eq!(st, StatusCode::OK, "{b}");
    assert_eq!(b["status"], "rejected");
    assert_eq!(b["agent_notified"], true);
    let c = agente
        .chamadas
        .lock()
        .unwrap()
        .iter()
        .rev()
        .find(|c| c.corpo["message"]["decision"] == "rejected")
        .cloned()
        .expect("agente avisado da recusa");
    assert_eq!(c.corpo["message"]["action_id"], acao2.as_str());
    assert!(c.corpo["message"].get("detail").is_none());
    let v = esperar_mensagens(&api, id, 4).await;
    assert!(v["messages"]
        .as_array()
        .unwrap()
        .iter()
        .any(|m| m["content"][0]["text"]
            .as_str()
            .is_some_and(|t| t.contains("rejected"))));
    let n: i64 = sqlx::query_scalar(
        "SELECT count(*) FROM painel.packets WHERE code = $1 AND status = 'draft'",
    )
    .bind(&codigo2)
    .fetch_one(&api.pool)
    .await
    .unwrap();
    assert_eq!(n, 1, "recusar não despacha");
}

#[tokio::test]
async fn expirada_ou_falha_tambem_avisam_o_agente() {
    let (api, agente) = api_com_agente().await;
    let s = sufixo();
    let p = format!("proj-{s}");
    api.projeto(&p).await;
    let id = nova_conversa(&api, json!({})).await;
    let decisoes = || -> Vec<(String, String)> {
        agente
            .chamadas
            .lock()
            .unwrap()
            .iter()
            .filter(|c| c.corpo["message"]["kind"] == "action_result")
            .map(|c| {
                (
                    c.corpo["message"]["decision"].as_str().unwrap().to_string(),
                    c.corpo["message"]["detail"]
                        .as_str()
                        .unwrap_or("")
                        .to_string(),
                )
            })
            .collect()
    };

    // Vencida: 409 e o agente fica sabendo que expirou.
    let vencida = api
        .pendente(
            id,
            "arquivar_projeto",
            json!({ "project": p, "reason": "x" }),
        )
        .await;
    sqlx::query("UPDATE painel.pending_actions SET created_at = now() - interval '40 minutes' WHERE id = $1::uuid").bind(&vencida).execute(&api.pool).await.unwrap();
    let (st, b) = api.clicar(&vencida, "approve").await;
    assert_eq!(st, StatusCode::CONFLICT, "{b}");
    assert_eq!(decisoes()[0].0, "expired");

    // Execução falhou (packet que não existe): 404, ação `failed`, o agente recebe a razão.
    let inexistente = "PKT-19990101-998";
    let falha = api
        .pendente(
            id,
            "despachar_packet",
            json!({ "packet_code": inexistente }),
        )
        .await;
    let (st, b) = api.clicar(&falha, "approve").await;
    assert_eq!(st, StatusCode::NOT_FOUND, "{b}");
    assert_eq!(api.status_da_acao(&falha).await, "failed");
    let d = decisoes();
    assert_eq!(d[1].0, "failed");
    assert!(d[1].1.contains(inexistente), "{:?}", d[1]);

    // Em SSE a falha vem no evento `action` (o HTTP já é 200 por ser um fluxo).
    let falha2 = api
        .pendente(
            id,
            "despachar_packet",
            json!({ "packet_code": inexistente }),
        )
        .await;
    let ev = ler_sse(clicar_sse(&api, &falha2, "approve").await).await;
    assert_eq!(ev[0].0, "action");
    assert_eq!(ev[0].1["status"], "failed");
    assert_eq!(ev[0].1["error"]["code"], "not_found");

    // Ação inexistente ou já decidida: erro normal, o agente não é chamado.
    let antes = agente.chamadas.lock().unwrap().len();
    assert_eq!(
        api.clicar(&Uuid::new_v4().to_string(), "approve").await.0,
        StatusCode::NOT_FOUND
    );
    assert_eq!(api.clicar(&falha, "approve").await.0, StatusCode::CONFLICT);
    assert_eq!(agente.chamadas.lock().unwrap().len(), antes);
}

#[tokio::test]
async fn sugestoes_vem_dos_acontecimentos_e_dos_pedidos_repetidos() {
    let api = iniciar().await;
    let s = sufixo();
    let p = format!("proj-{s}");
    let pid = api.projeto(&p).await;
    sqlx::query("INSERT INTO painel.tasks (project_id, title, status) VALUES ($1, 'Corrigir o login', 'blocked')")
        .bind(pid)
        .execute(&api.pool)
        .await
        .unwrap();
    for _ in 0..2 {
        let t = nova_conversa(&api, json!({ "project": p })).await;
        sqlx::query("INSERT INTO painel.chat_messages (thread_id, role, content) VALUES ($1, 'user', $2)")
            .bind(t)
            .bind(json!([{ "type": "text", "text": "[Contexto do painel] Conversa do projeto.\n\nRode os testes de integração e me diga o que quebrou" }]))
            .execute(&api.pool)
            .await
            .unwrap();
    }
    let pegar = |q: String| {
        let http = api.http.clone();
        let url = format!("{}/v1/painel/chat/suggestions{q}", api.base);
        async move { comum_corpo(http.get(url).send().await.unwrap()).await }
    };
    let (st, b) = pegar(format!("?project={p}")).await;
    assert_eq!(st, StatusCode::OK, "{b}");
    assert_eq!(b["acontecimentos"][0]["titulo"], "Destravar 1 tarefa", "{b}");
    assert!(b["acontecimentos"][0]["prompt"].as_str().unwrap().contains("Corrigir o login"));
    assert_eq!(b["fluxos"][0]["prompt"], "Rode os testes de integração e me diga o que quebrou", "{b}");
    assert_eq!(b["fluxos"][0]["motivo"], "você pediu isso 2 vezes");

    let (st, b) = pegar(String::new()).await;
    assert_eq!(st, StatusCode::OK, "{b}");
    assert!(b["acontecimentos"].is_array() && b["fluxos"].is_array());
}
