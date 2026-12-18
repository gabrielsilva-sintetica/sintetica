//! Edwin: pedido com contexto, partes do áudio, envio ao Diretor (Task Giver), entrega da transcrição, conversa de
//! planejamento (agente falso em SSE), blocos gravados pelo Vega e executados pela tela.
mod comum;

use axum::{body::Body, response::Response, routing::post, Json, Router};
use reqwest::{Method, StatusCode as Status};
use serde_json::{json, Value};
use std::time::Duration;

async fn tela(api: &comum::Api, m: Method, rota: &str, corpo: Option<Value>) -> (Status, Value) {
    let mut r = api
        .http
        .request(m, format!("{}/v1/painel/{rota}", api.base));
    if let Some(c) = corpo {
        r = r.json(&c);
    }
    comum::corpo(r.send().await.unwrap()).await
}

async fn turno_falso(Json(_corpo): Json<Value>) -> Response {
    let corpo = "event: text_delta\ndata: {\"text\":\"Blocos gravados.\"}\n\nevent: done\ndata: {\"stop_reason\":\"end_turn\",\"turn_cost_usd\":0.01,\"thread_spent_usd\":0.01,\"tool_rounds\":0}\n\n";
    Response::builder()
        .status(200)
        .header("Content-Type", "text/event-stream")
        .body(Body::from(corpo))
        .unwrap()
}

async fn agente_falso() -> String {
    let listener = tokio::net::TcpListener::bind("127.0.0.1:0").await.unwrap();
    let url = format!("http://{}", listener.local_addr().unwrap());
    tokio::spawn(async move {
        axum::serve(
            listener,
            Router::new().route("/v1/chat/turn", post(turno_falso)),
        )
        .await
        .unwrap();
    });
    url
}

/// O planejamento do Edwin roda como Claude Code na VPS: espera o pedido entrar na fila (nunca uma conversa do Vega).
/// Devolve o pedido do Edwin e o título do pedido na fila.
async fn esperar_plano(api: &comum::Api, id: &str) -> (Value, String) {
    for _ in 0..60 {
        let titulo: Option<String> =
            sqlx::query_scalar("SELECT titulo FROM painel.vps_pedidos WHERE ref->>'edwin_request' = $1 ORDER BY criado_em DESC LIMIT 1")
                .bind(id)
                .fetch_optional(&api.pool)
                .await
                .unwrap();
        if let Some(t) = titulo {
            let (_, p) = tela(api, Method::GET, &format!("edwin/{id}"), None).await;
            return (p, t);
        }
        tokio::time::sleep(Duration::from_millis(100)).await;
    }
    panic!("o Edwin não pôs o planejamento na fila da VPS");
}

#[test]
fn pedidos_ao_diretor_e_ao_edwin_levam_o_contexto() {
    use painel_api::rotas::edwin::{extensao_do_audio, pedido_ao_diretor, pedido_de_planejamento};
    let pedido = json!({
        "id": "abc12345-0000", "title": "Reunião FAENOL", "origin": "cliente", "text_md": "falar da proposta",
        "audio_ms": 1_800_000,
        "audio_parts": [{ "n": 0, "url": "https://s/0.webm" }, { "n": 1, "url": "https://s/1.webm" }],
        "clients": [{ "slug": "faenol", "name": "FAENOL", "drive_folder_id": "pasta1" }],
        "context": { "demands": [{ "title": "Painel de convênios", "project": "faenol" }] },
        "transcript_md": "o que foi dito",
    });
    let d = pedido_ao_diretor(&pedido, "thr-1");
    assert!(
        d.contains("edwin_deliver") && d.contains("a2a edwin entregar abc12345-0000"),
        "{d}"
    );
    assert!(d.contains("0000 https://s/0.webm") && d.contains("0001 https://s/1.webm"));
    assert!(
        d.contains("30.0 min") && d.contains("FAENOL (`faenol`)") && d.contains("folders/pasta1")
    );
    assert!(d.contains("--conversa thr-1") && d.contains("Painel de convênios (projeto `faenol`)"));
    let e = pedido_de_planejamento(&pedido);
    assert!(
        e.contains("EDWIN") && e.contains("edwin_gravar_blocos") && e.contains("o que foi dito")
    );
    assert_eq!(extensao_do_audio("audio/webm;codecs=opus"), "webm");
    assert_eq!(extensao_do_audio("audio/mp4"), "m4a");
}

#[tokio::test]
async fn pedido_so_de_texto_vai_direto_ao_edwin_e_blocos_executam() {
    let api = comum::iniciar_com_agente(&agente_falso().await).await;
    let s = comum::sufixo();
    let projeto = format!("edw-{s}");
    api.projeto(&projeto).await;
    let cliente = format!("edwc-{s}");
    let (st, _) = tela(
        &api,
        Method::POST,
        "clients",
        Some(json!({ "slug": cliente, "name": "Cliente do Edwin" })),
    )
    .await;
    assert_eq!(st, Status::OK);

    let (st, c) = tela(&api, Method::POST, "edwin", Some(json!({
        "title": "Ideias do dia", "origin": "pagina", "text_md": "criar a tarefa X e falar com o cliente",
        "context": { "projects": [projeto], "clients": [cliente] },
    }))).await;
    assert_eq!(st, Status::OK, "{c}");
    let id = c["id"].as_str().unwrap().to_string();
    let (st, e) = tela(&api, Method::POST, &format!("edwin/{id}/enviar"), None).await;
    assert_eq!(st, Status::OK, "{e}");
    assert_eq!(e["status"], "transcrito");
    let (p, titulo) = esperar_plano(&api, &id).await;
    assert_eq!(p["status"], "planejando");
    assert!(p["plan_thread_id"].is_null(), "o planejamento não abre conversa do Vega: {p}");
    assert!(titulo.starts_with("Edwin: plano Ideias do dia"), "{titulo}");

    // o Vega (Edwin) grava os blocos pela porta interna
    let (st, b) = api.post("edwin/blocos", json!({
        "request": id, "replace": true, "summary_md": "resumo",
        "blocks": [
            { "kind": "tarefa", "title": "Tarefa X", "body_md": "passos", "payload": { "priority": 2 } },
            { "kind": "nota", "title": "Falar com o cliente", "body_md": "ligar amanhã" },
            { "kind": "demanda", "title": "Demanda Y", "payload": { "project": projeto, "concept": "conceito" } },
            { "kind": "chat", "title": "Pesquisar concorrentes", "body_md": "delegar ao DeepSeek" },
            { "kind": "crm", "title": "Sem cliente vira erro", "payload": { "client": "nao-existe", "deal": { "title": "x" } } },
        ],
    }), None).await;
    assert_eq!(st, Status::OK, "{b}");
    let (_, p) = tela(&api, Method::GET, &format!("edwin/{id}"), None).await;
    assert_eq!(p["status"], "pronto");
    let ids: Vec<String> = p["blocks"]
        .as_array()
        .unwrap()
        .iter()
        .map(|b| b["id"].as_str().unwrap().to_string())
        .collect();
    assert_eq!(ids.len(), 5);

    let (st, r) = tela(
        &api,
        Method::POST,
        &format!("edwin/{id}/executar"),
        Some(json!({ "blocks": ids })),
    )
    .await;
    assert_eq!(st, Status::OK, "{r}");
    let por_titulo = |t: &str| {
        p["blocks"]
            .as_array()
            .unwrap()
            .iter()
            .find(|b| b["title"] == t)
            .unwrap()["id"]
            .as_str()
            .unwrap()
            .to_string()
    };
    let estado = |bid: String| {
        r["items"]
            .as_array()
            .unwrap()
            .iter()
            .find(|x| x["id"] == bid.as_str())
            .unwrap()["status"]
            .as_str()
            .unwrap()
            .to_string()
    };
    assert_eq!(estado(por_titulo("Tarefa X")), "feito");
    assert_eq!(estado(por_titulo("Falar com o cliente")), "feito");
    assert_eq!(estado(por_titulo("Demanda Y")), "feito");
    assert_eq!(estado(por_titulo("Pesquisar concorrentes")), "executando");
    assert_eq!(estado(por_titulo("Sem cliente vira erro")), "erro");
    let tarefas: i64 = sqlx::query_scalar(
        "SELECT count(*) FROM painel.tasks t JOIN painel.projects p ON p.id = t.project_id WHERE p.slug = $1 AND t.title = 'Tarefa X'",
    )
    .bind(&projeto)
    .fetch_one(&api.pool)
    .await
    .unwrap();
    assert_eq!(tarefas, 1, "a tarefa caiu no projeto do contexto");
    let notas: i64 = sqlx::query_scalar(
        "SELECT count(*) FROM painel.client_activities a JOIN painel.clients c ON c.id = a.client_id WHERE c.slug = $1 AND a.title = 'Falar com o cliente'",
    )
    .bind(&cliente)
    .fetch_one(&api.pool)
    .await
    .unwrap();
    assert_eq!(notas, 1);
    let (_, p) = tela(&api, Method::GET, &format!("edwin/{id}"), None).await;
    let chat = p["blocks"]
        .as_array()
        .unwrap()
        .iter()
        .find(|b| b["title"] == "Pesquisar concorrentes")
        .unwrap()
        .clone();
    // bloco de chat vai para a fila da VPS, nunca para uma conversa do Vega
    assert!(chat["result"]["pedido_vps"].is_string() && chat["thread_id"].is_null(), "{chat}");

    // o Vega marca o bloco como feito
    let (st, _) = api
        .post(
            "edwin/etapa",
            json!({ "block": chat["id"], "status": "feito", "result": { "link": "https://x" } }),
            None,
        )
        .await;
    assert_eq!(st, Status::OK);
}

#[tokio::test]
async fn gravacao_vai_ao_diretor_e_a_entrega_acorda_o_edwin() {
    let api = comum::iniciar_com_agente(&agente_falso().await).await;
    let (st, c) = tela(
        &api,
        Method::POST,
        "edwin",
        Some(json!({ "title": "Reunião longa", "origin": "crm" })),
    )
    .await;
    assert_eq!(st, Status::OK, "{c}");
    let id = c["id"].as_str().unwrap().to_string();
    for n in [1, 0] {
        let (st, r) = tela(&api, Method::POST, &format!("edwin/{id}/partes/ok"), Some(json!({
            "n": n, "url": format!("https://storage/edwin/{id}/{n:04}.webm"), "bytes": 300000, "ms": 20000, "mime": "audio/webm",
        }))).await;
        assert_eq!(st, Status::OK, "{r}");
    }
    let (st, e) = tela(&api, Method::POST, &format!("edwin/{id}/enviar"), None).await;
    assert_eq!(st, Status::OK, "{e}");
    assert_eq!(e["status"], "no_diretor", "{e}");
    let thread = e["thread_id"].as_str().unwrap().to_string();
    let ida: String = sqlx::query_scalar(
        "SELECT text FROM painel.agent_messages WHERE thread_id = $1::uuid AND direction = 'to_agent' ORDER BY seq DESC LIMIT 1",
    )
    .bind(&thread)
    .fetch_one(&api.pool)
    .await
    .unwrap();
    assert!(
        ida.contains("edwin_deliver")
            && ida.contains(&format!("0000 https://storage/edwin/{id}/0000.webm")),
        "{ida}"
    );
    let (_, p) = tela(&api, Method::GET, &format!("edwin/{id}"), None).await;
    assert_eq!(p["audio_ms"], 40000);
    assert!(p["director"].is_string());

    // o Diretor entrega por RPC; o botão "planejar agora" acorda o Edwin na hora (o agendador faz isso a cada minuto)
    sqlx::query("SELECT painel.edwin_deliver(jsonb_build_object('id', $1::text, 'transcript_md', 'fala inteira', 'transcript_url', 'https://docs/x', 'by', 'grok-bot-1'))")
        .bind(&id)
        .execute(&api.pool)
        .await
        .unwrap();
    let (st, p) = tela(&api, Method::POST, &format!("edwin/{id}/planejar"), None).await;
    assert_eq!(st, Status::OK, "{p}");
    let (p, _) = esperar_plano(&api, &id).await;
    assert_eq!(p["transcript_url"], "https://docs/x");
    let steps: Vec<String> = p["steps"]
        .as_array()
        .unwrap()
        .iter()
        .map(|s| s["step"].as_str().unwrap().to_string())
        .collect();
    assert!(
        steps.contains(&"no_diretor".to_string()) && steps.contains(&"transcrito".to_string()),
        "{steps:?}"
    );
    let (st, _) = tela(&api, Method::GET, "edwin", None).await;
    assert_eq!(st, Status::OK);
}

#[test]
fn transcricao_longa_vai_em_resumo_e_trechos_e_blocos_usam_esforco_medio() {
    use painel_api::rotas::edwin::{
        opcoes_do_bloco, pedido_de_planejamento, transcricao_na_mensagem, trecho_da_transcricao,
        LIMITE_DA_TRANSCRICAO, TRECHO_MAXIMO,
    };
    // curta: inteira; longa com resumo: resumo + link + total, sem a transcrição inteira
    let curta = json!({ "id": "p1", "title": "T", "transcript_md": "fala curta" });
    assert_eq!(transcricao_na_mensagem(&curta), "fala curta");
    let longa = "ã".repeat(LIMITE_DA_TRANSCRICAO + 10);
    let com_resumo = json!({ "id": "p2", "title": "T", "transcript_md": longa, "summary_md": "00:00 abertura; 12:30 prazo", "transcript_url": "https://docs/x" });
    let m = transcricao_na_mensagem(&com_resumo);
    assert!(
        m.contains("40010 caracteres") && m.contains("00:00 abertura") && m.len() < 1500,
        "{}",
        m.len()
    );
    let msg = pedido_de_planejamento(&com_resumo);
    assert!(
        msg.contains("guia do Edwin, seção 13")
            && msg.contains("https://docs/x")
            && msg.len() < 2500,
        "{}",
        msg.len()
    );
    // sem resumo: só o começo
    let sem =
        json!({ "id": "p3", "title": "T", "transcript_md": "x".repeat(LIMITE_DA_TRANSCRICAO + 1) });
    assert!(transcricao_na_mensagem(&sem).len() < 7000);
    // trechos em caracteres (acentos contam como 1), com teto
    let t = "áé".repeat(20_000);
    let (a, total) = trecho_da_transcricao(&t, Some(10), Some(14));
    assert_eq!((a.as_str(), total), ("áéáé", 40_000));
    assert_eq!(
        trecho_da_transcricao(&t, None, None).0.chars().count(),
        12_000
    );
    assert_eq!(
        trecho_da_transcricao(&t, Some(0), Some(39_000))
            .0
            .chars()
            .count(),
        TRECHO_MAXIMO
    );
    assert_eq!(
        trecho_da_transcricao(&t, Some(39_990), Some(50_000))
            .0
            .chars()
            .count(),
        10
    );
    assert_eq!(trecho_da_transcricao(&t, Some(90_000), None).0, "");
    // as conversas de bloco só delegam: esforço médio
    assert_eq!(opcoes_do_bloco(), json!({ "esforco": "medium" }));
}

#[tokio::test]
async fn varios_blocos_o_primeiro_vai_a_vps_agora_e_os_outros_ficam_na_fila() {
    let api = comum::iniciar_com_agente(&agente_falso().await).await;
    let (st, c) = tela(
        &api,
        Method::POST,
        "edwin",
        Some(json!({ "title": "Fila de blocos", "text_md": "x" })),
    )
    .await;
    assert_eq!(st, Status::OK, "{c}");
    let id = c["id"].as_str().unwrap().to_string();
    let (st, _) = api
        .post(
            "edwin/blocos",
            json!({ "request": id, "blocks": [
                { "kind": "chat", "title": "Um" }, { "kind": "diretor", "title": "Dois" }, { "kind": "drive", "title": "Três" },
            ] }),
            None,
        )
        .await;
    assert_eq!(st, Status::OK);
    let (_, p) = tela(&api, Method::GET, &format!("edwin/{id}"), None).await;
    let ids: Vec<String> = p["blocks"]
        .as_array()
        .unwrap()
        .iter()
        .map(|b| b["id"].as_str().unwrap().to_string())
        .collect();
    let (st, r) = tela(
        &api,
        Method::POST,
        &format!("edwin/{id}/executar"),
        Some(json!({ "blocks": ids })),
    )
    .await;
    assert_eq!(st, Status::OK, "{r}");
    let itens = r["items"].as_array().unwrap();
    assert_eq!(itens.len(), 3);
    // o bloco vai para a fila da VPS, nunca para o Vega (nenhum agente usa o agente)
    assert!(
        itens[0]["pedido_vps"].is_string() && itens[0]["thread_id"].is_null(),
        "o primeiro foi para a fila da VPS na hora: {r}"
    );
    assert_eq!(
        itens.iter().filter(|x| x["na_fila"] == true).count(),
        2,
        "{r}"
    );
    let (_, p) = tela(&api, Method::GET, &format!("edwin/{id}"), None).await;
    let na_fila = p["blocks"]
        .as_array()
        .unwrap()
        .iter()
        .filter(|b| b["result"]["na_fila"] == true)
        .count();
    assert_eq!(na_fila, 2, "os outros dois esperam 15 s");
}

#[tokio::test]
async fn cancelar_limpa_o_pedido_cancela_a_fila_e_fecha_o_envio() {
    let apagados: std::sync::Arc<std::sync::Mutex<Vec<Value>>> = Default::default();
    let url = storage_falso(apagados.clone()).await;
    let api = comum::iniciar_com(comum::Opcoes {
        agente_url: Some(agente_falso().await),
        radio: Some(painel_api::config::RadioEnv {
            gemini_api_key: None,
            gemini_api_url: url.clone(),
            modelos_texto: vec![],
            modelo_voz: String::new(),
            storage_url: Some(url),
            storage_key: Some("chave-storage".into()),
        }),
        ..Default::default()
    })
    .await;
    let (st, c) = tela(&api, Method::POST, "edwin", Some(json!({
        "title": "Gravação de teste", "origin": "crm", "text_md": "texto guardado",
    }))).await;
    assert_eq!(st, Status::OK, "{c}");
    let id = c["id"].as_str().unwrap().to_string();
    // a parte da gravação pausada (a URL só precisa apontar para a pasta do pedido)
    let (st, _) = tela(&api, Method::POST, &format!("edwin/{id}/partes/ok"), Some(json!({
        "n": 0, "url": format!("http://s/storage/v1/object/public/anexos-vega/edwin/{id}/0000-ab.webm"), "bytes": 10, "ms": 20000, "mime": "audio/webm",
    }))).await;
    assert_eq!(st, Status::OK);
    // um planejamento esperando na fila da VPS
    sqlx::query("INSERT INTO painel.vps_pedidos (agente, titulo, prompt, ref) VALUES ('edwin', 't', 'p', jsonb_build_object('edwin_request', $1::text))")
        .bind(&id).execute(&api.pool).await.unwrap();

    let (st, r) = tela(&api, Method::POST, &format!("edwin/{id}/cancelar"), None).await;
    assert_eq!(st, Status::OK, "{r}");
    assert_eq!(r["status"], "cancelado");
    assert_eq!(r["fila_cancelada"], 1, "{r}");
    assert_eq!(r["paths"][0], format!("edwin/{id}/0000-ab.webm"), "{r}");
    assert_eq!(r["arquivos_apagados"], 1, "{r}");
    let corpos = apagados.lock().unwrap().clone();
    assert_eq!(corpos.len(), 1, "{corpos:?}");
    assert_eq!(corpos[0]["prefixes"][0], format!("edwin/{id}/0000-ab.webm"));

    let (_, p) = tela(&api, Method::GET, &format!("edwin/{id}"), None).await;
    assert_eq!(p["status"], "cancelado");
    assert!(p["text_md"].is_null() && p["audio_count"] == 0, "{p}");
    let estado: String = sqlx::query_scalar("SELECT estado FROM painel.vps_pedidos WHERE ref->>'edwin_request' = $1")
        .bind(&id).fetch_one(&api.pool).await.unwrap();
    assert_eq!(estado, "erro");

    // cancelado não envia nem reabre
    let (st, _) = tela(&api, Method::POST, &format!("edwin/{id}/enviar"), None).await;
    assert_eq!(st, Status::CONFLICT);
    let (st, _) = tela(&api, Method::POST, "edwin/00000000-0000-0000-0000-000000000000/cancelar", None).await;
    assert_eq!(st, Status::NOT_FOUND);
}

/// Storage falso: guarda o corpo de cada pedido de apagar e responde com os nomes, como o do Supabase.
async fn storage_falso(apagados: std::sync::Arc<std::sync::Mutex<Vec<Value>>>) -> String {
    let listener = tokio::net::TcpListener::bind("127.0.0.1:0").await.unwrap();
    let url = format!("http://{}", listener.local_addr().unwrap());
    let app = Router::new().route(
        "/storage/v1/object/anexos-vega",
        axum::routing::delete(move |Json(c): Json<Value>| {
            let apagados = apagados.clone();
            async move {
                let nomes: Vec<Value> = c["prefixes"].as_array().cloned().unwrap_or_default().into_iter().map(|n| json!({ "name": n })).collect();
                apagados.lock().unwrap().push(c);
                Json(Value::Array(nomes))
            }
        }),
    );
    tokio::spawn(async move { axum::serve(listener, app).await.unwrap() });
    url
}
