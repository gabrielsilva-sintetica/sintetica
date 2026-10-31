//! C2: Clientes, CRM e rotinas do Vega. Rotas da tela (`/v1/painel/clients`, `/crm`, `/routines`), porta interna do
//! Vega (`/v1/interno/clients`, `/crm`, `/clients/activities`) e o disparo de rotina contra um agente falso que
//! responde em SSE (a conversa nasce com nome e descrição, o pedido e a resposta ficam gravados, a rotina fica `ok`).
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

/// Uma pessoa logada (cookie da sessão): só ela abre conversa do Vega pela tela.
async fn logado(api: &comum::Api) -> String {
    let nome = format!("pessoa-{}", comum::sufixo());
    sqlx::query("INSERT INTO painel.panel_users (username, password_hash, role) VALUES ($1, $2, 'admin')")
        .bind(&nome)
        .bind(painel_api::auth::hash_senha("senha-de-teste-123").unwrap())
        .execute(&api.pool)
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
    let token = r
        .headers()
        .get_all("set-cookie")
        .iter()
        .filter_map(|v| v.to_str().ok())
        .find_map(|v| v.strip_prefix("painel_session=").map(|r| r.split(';').next().unwrap().to_string()))
        .expect("cookie da sessão");
    format!("painel_session={token}")
}

async fn tela_como(api: &comum::Api, cookie: &str, m: Method, rota: &str) -> (Status, Value) {
    let r = api.http.request(m, format!("{}/v1/painel/{rota}", api.base)).header("cookie", cookie);
    comum::corpo(r.send().await.unwrap()).await
}

#[tokio::test]
async fn carteira_crm_e_atividades_pela_tela() {
    let api = comum::iniciar().await;
    let s = comum::sufixo();
    let projeto = format!("proj-cli-{s}");
    api.projeto(&projeto).await;

    // cliente ativo ligado ao projeto; tarefa do projeto aparece no cartão
    let (st, c) = tela(&api, Method::POST, "clients", Some(json!({
        "slug": format!("cli-{s}"), "name": "Cliente Teste", "status": "active", "projects": [projeto],
        "drive_folder_id": "pasta-x", "repos": ["org/repo"]
    }))).await;
    assert_eq!(st, Status::OK, "{c}");
    assert_eq!(c["action"], "created");
    sqlx::query("INSERT INTO painel.tasks (project_id, title, status, progress) SELECT id, 'T', 'running', 40 FROM painel.projects WHERE slug = $1")
        .bind(&projeto)
        .execute(&api.pool)
        .await
        .unwrap();
    let (st, lista) = tela(
        &api,
        Method::GET,
        &format!("clients?q=Cliente%20Teste&status=active"),
        None,
    )
    .await;
    assert_eq!(st, Status::OK);
    let item = lista["items"]
        .as_array()
        .unwrap()
        .iter()
        .find(|i| i["slug"] == format!("cli-{s}"))
        .cloned()
        .unwrap();
    assert_eq!(item["tasks"]["running"], 1);
    assert_eq!(item["projects"][0]["slug"], projeto.as_str());

    // PATCH muda só o enviado
    let (st, _) = tela(
        &api,
        Method::PATCH,
        &format!("clients/cli-{s}"),
        Some(json!({ "summary": "resumo novo" })),
    )
    .await;
    assert_eq!(st, Status::OK);
    let (_, det) = tela(&api, Method::GET, &format!("clients/cli-{s}"), None).await;
    assert_eq!(det["summary"], "resumo novo");
    assert_eq!(det["drive_folder_id"], "pasta-x");
    assert_eq!(det["task_list"].as_array().unwrap().len(), 1);

    // CRM: cria, move, fecha
    let (st, d) = tela(&api, Method::POST, "crm/deals", Some(json!({
        "client": format!("cli-{s}"), "title": "Agente", "temperature": "hot", "ticket_cents": 900000
    }))).await;
    assert_eq!(st, Status::OK, "{d}");
    let deal = d["id"].as_str().unwrap().to_string();
    let (st, m) = tela(
        &api,
        Method::POST,
        &format!("crm/deals/{deal}/move"),
        Some(json!({ "stage": "proposal", "index": 0 })),
    )
    .await;
    assert_eq!(st, Status::OK, "{m}");
    assert_eq!(m["stage"], "proposal");
    let (st, crm) = tela(&api, Method::GET, &format!("crm?client=cli-{s}"), None).await;
    assert_eq!(st, Status::OK);
    assert_eq!(crm["deals"][0]["client"]["name"], "Cliente Teste");
    assert_eq!(crm["deals"][0]["temperature"], "hot");
    let (st, e) = tela(
        &api,
        Method::PATCH,
        &format!("crm/deals/{deal}"),
        Some(json!({ "temperature": "fervendo" })),
    )
    .await;
    assert_eq!(st, Status::UNPROCESSABLE_ENTITY, "{e}");

    // atividade: tarefa com prazo, feita
    let (st, a) = tela(&api, Method::POST, &format!("clients/cli-{s}/activities"), Some(json!({
        "kind": "task", "title": "Mandar proposta", "due_at": "2026-11-03T10:00:00-03:00", "deal_id": deal
    }))).await;
    assert_eq!(st, Status::OK, "{a}");
    let atividade = a["id"].as_str().unwrap().to_string();
    let (st, _) = tela(
        &api,
        Method::PATCH,
        &format!("activities/{atividade}"),
        Some(json!({ "done": true })),
    )
    .await;
    assert_eq!(st, Status::OK);
    let (_, det) = tela(&api, Method::GET, &format!("clients/cli-{s}"), None).await;
    assert!(det["activities"][0]["done_at"].is_string());

    // cliente que não existe
    let (st, _) = tela(&api, Method::GET, &format!("clients/nao-existe-{s}"), None).await;
    assert_eq!(st, Status::NOT_FOUND);
}

#[tokio::test]
async fn vega_le_e_grava_pela_porta_interna() {
    let api = comum::iniciar().await;
    let s = comum::sufixo();
    // sem credencial: 401
    let r = api
        .http
        .get(format!("{}/v1/interno/clients", api.base))
        .send()
        .await
        .unwrap();
    assert_eq!(r.status(), Status::UNAUTHORIZED);

    let (st, c) = api
        .post(
            "clients",
            json!({ "name": format!("Lead {s}"), "research_md": "pesquisa" }),
            None,
        )
        .await;
    assert_eq!(st, Status::OK, "{c}");
    let slug = c["slug"].as_str().unwrap().to_string();
    let (st, d) = api
        .post(
            "crm/deals",
            json!({ "client": slug, "title": "Painel de execuções", "pains_md": "dor" }),
            None,
        )
        .await;
    assert_eq!(st, Status::OK, "{d}");
    let (st, a) = api.post("clients/activities", json!({
        "client": slug, "kind": "drive", "key": "drive:abc:1", "title": "Ata lida", "source_url": "https://drive"
    }), None).await;
    assert_eq!(st, Status::OK, "{a}");
    let (st, a2) = api
        .post(
            "clients/activities",
            json!({ "client": slug, "key": "drive:abc:1", "title": "Ata relida" }),
            None,
        )
        .await;
    assert_eq!(st, Status::OK);
    assert_eq!(a2["action"], "updated");

    let (st, det) = api.get(&format!("clients/{slug}")).await;
    assert_eq!(st, Status::OK);
    assert_eq!(det["status"], "prospect");
    assert_eq!(det["research_md"], "pesquisa");
    assert_eq!(det["activities"][0]["created_by"], "panel_agent");
    assert_eq!(det["deals"][0]["created_by"], "panel_agent");
    let (st, crm) = api.get(&format!("crm?client={slug}")).await;
    assert_eq!(st, Status::OK);
    assert_eq!(crm["deals"][0]["stage"], "inbound");
    let (st, rot) = api.get("routines").await;
    assert_eq!(st, Status::OK);
    assert!(rot["items"]
        .as_array()
        .unwrap()
        .iter()
        .any(|r| r["slug"] == "clientes-diario"));
}

#[tokio::test]
async fn campos_do_cadastro_e_filtros_por_cidade_e_ferramenta() {
    let api = comum::iniciar().await;
    let s = comum::sufixo();
    let cidade = format!("Cidade {s}");
    let ferramenta = format!("Sistema {s}");

    // tela: cadastro com os campos novos; listas em texto solto são aceitas e normalizadas
    let (st, c) = tela(&api, Method::POST, "clients", Some(json!({
        "slug": format!("cad-{s}"), "name": "Cadastro Teste", "legal_name": "Cadastro Teste Ltda",
        "cnpj": "12.345.678/0001-90 ou 98.765.432/0001-10", "city": cidade, "region": "Vila da Serra",
        "size": { "employees": { "value": "cerca de 40", "source": "https://exemplo.com/sobre" }, "units": "3 lojas" },
        "competitors": ["Rival", { "name": "Outro", "url": "https://outro.com" }],
        "tools": [ferramenta, "Dito"], "sources": ["https://exemplo.com"], "researched_at": "now",
        "metadata": { "cnpj_duvida": "dois CNPJs com nome parecido" }
    }))).await;
    assert_eq!(st, Status::OK, "{c}");
    let (_, det) = tela(&api, Method::GET, &format!("clients/cad-{s}"), None).await;
    assert_eq!(det["legal_name"], "Cadastro Teste Ltda");
    assert_eq!(det["size"]["units"]["value"], "3 lojas");
    assert_eq!(
        det["size"]["employees"]["source"],
        "https://exemplo.com/sobre"
    );
    assert_eq!(det["competitors"][0]["name"], "Rival");
    assert_eq!(det["competitors"][1]["url"], "https://outro.com");
    assert_eq!(det["sources"][0]["url"], "https://exemplo.com");
    assert_eq!(
        det["metadata"]["cnpj_duvida"],
        "dois CNPJs com nome parecido"
    );
    assert!(det["researched_at"].is_string());

    // PATCH muda só o enviado
    let (st, _) = tela(
        &api,
        Method::PATCH,
        &format!("clients/cad-{s}"),
        Some(json!({ "region": "Centro" })),
    )
    .await;
    assert_eq!(st, Status::OK);
    let (_, det) = tela(&api, Method::GET, &format!("clients/cad-{s}"), None).await;
    assert_eq!(det["region"], "Centro");
    assert_eq!(det["city"], cidade.as_str());

    // negócio com ticket de referência e quem decide
    let (st, d) = tela(&api, Method::POST, "crm/deals", Some(json!({
        "client": format!("cad-{s}"), "title": "Agente", "ticket_ref_min_cents": 200000, "ticket_ref_max_cents": 450000,
        "decision_maker": "Fulana (sócia)", "next_step_at": "2026-11-03T10:00:00-03:00"
    }))).await;
    assert_eq!(st, Status::OK, "{d}");

    // filtros por cidade e ferramenta (sem diferenciar maiúsculas), na tela e na porta do Vega
    let q = |t: &str| t.replace(' ', "%20").to_lowercase();
    let (st, l) = tela(
        &api,
        Method::GET,
        &format!("clients?city={}", q(&cidade)),
        None,
    )
    .await;
    assert_eq!(st, Status::OK);
    assert_eq!(l["items"].as_array().unwrap().len(), 1, "{l}");
    assert_eq!(l["items"][0]["deal"]["decision_maker"], "Fulana (sócia)");
    let (_, l) = tela(
        &api,
        Method::GET,
        &format!("clients?tool={}", q(&ferramenta)),
        None,
    )
    .await;
    assert_eq!(l["items"].as_array().unwrap().len(), 1, "{l}");
    let (_, crm) = tela(&api, Method::GET, &format!("crm?city={}", q(&cidade)), None).await;
    assert_eq!(crm["deals"].as_array().unwrap().len(), 1, "{crm}");
    assert_eq!(crm["deals"][0]["ticket_ref_max_cents"], 450000);
    assert_eq!(crm["deals"][0]["client"]["city"], cidade.as_str());
    assert!(
        crm["stages"]["inbound"]["ticket_ref_max_cents"]
            .as_i64()
            .unwrap()
            >= 450000
    );
    let (st, crm) = api.get(&format!("crm?tool={}", q(&ferramenta))).await;
    assert_eq!(st, Status::OK);
    assert_eq!(crm["deals"].as_array().unwrap().len(), 1, "{crm}");

    // Vega grava os campos pela porta interna
    let (st, _) = api
        .post(
            "clients",
            json!({ "slug": format!("cad-{s}"), "tools": "Omnibees", "researched_at": "now" }),
            None,
        )
        .await;
    assert_eq!(st, Status::OK);
    let (_, det) = api.get(&format!("clients/cad-{s}")).await;
    assert_eq!(det["tools"], json!(["Omnibees"]));
    let (st, l) = api.get(&format!("clients?tool={}", q(&ferramenta))).await;
    assert_eq!(st, Status::OK);
    assert_eq!(l["items"].as_array().unwrap().len(), 0, "{l}");
}

/// Agente falso: responde ao turno com SSE (layer, texto e done).
async fn turno_falso(Json(_corpo): Json<Value>) -> Response {
    let eventos = [
        (
            "layer",
            json!({ "layer": "worker", "model": "claude-sonnet-5-5" }),
        ),
        ("text_delta", json!({ "text": "Rotina feita: " })),
        ("text_delta", json!({ "text": "sem novidades." })),
        (
            "done",
            json!({ "stop_reason": "end_turn", "turn_cost_usd": 0.01, "thread_spent_usd": 0.01, "tool_rounds": 0 }),
        ),
    ];
    let corpo: String = eventos
        .iter()
        .map(|(e, d)| format!("event: {e}\ndata: {d}\n\n"))
        .collect();
    Response::builder()
        .status(200)
        .header("Content-Type", "text/event-stream")
        .body(Body::from(corpo))
        .unwrap()
}

#[tokio::test]
async fn rodar_rotina_vai_para_a_fila_da_vps_e_nunca_abre_o_vega() {
    let api = comum::iniciar().await;
    let s = comum::sufixo();
    let slug = format!("rot-{s}");
    let (st, r) = tela(&api, Method::PATCH, &format!("routines/{slug}"), Some(json!({
        "title": "Rotina: teste", "description": "Teste de rotina", "prompt": "faça a rotina", "cadence": "daily", "at_time": "06:00"
    }))).await;
    assert_eq!(st, Status::OK, "{r}");
    assert!(r["next_run_at"].is_string());

    let antes: i64 = sqlx::query_scalar("SELECT count(*) FROM painel.chat_threads").fetch_one(&api.pool).await.unwrap();
    let (st, r) = tela(&api, Method::POST, &format!("routines/{slug}/run"), None).await;
    assert_eq!(st, Status::OK, "{r}");
    assert_eq!(r["fila"], "vps");
    let pedido: uuid::Uuid = r["pedido_vps"].as_str().unwrap().parse().unwrap();
    let (agente, prompt, pedido_por): (String, String, Option<String>) =
        sqlx::query_as("SELECT agente, prompt, pedido_por FROM painel.vps_pedidos WHERE id = $1")
            .bind(pedido)
            .fetch_one(&api.pool)
            .await
            .unwrap();
    assert_eq!(agente, "spider");
    assert!(prompt.contains("faça a rotina") && prompt.contains("Nunca abra conversa do Vega"), "{prompt}");
    assert_eq!(pedido_por.as_deref(), Some(format!("rotina:{slug}").as_str()));
    // nenhuma conversa do Vega foi aberta
    let depois: i64 = sqlx::query_scalar("SELECT count(*) FROM painel.chat_threads").fetch_one(&api.pool).await.unwrap();
    assert_eq!(antes, depois);
    let (status, ultimo): (Option<String>, Option<uuid::Uuid>) =
        sqlx::query_as("SELECT last_status, last_thread_id FROM painel.vega_routines WHERE slug = $1")
            .bind(&slug)
            .fetch_one(&api.pool)
            .await
            .unwrap();
    assert_eq!(status.as_deref(), Some("ok"));
    assert_eq!(ultimo, None);
    sqlx::query("DELETE FROM painel.vega_routines WHERE slug = $1")
        .bind(&slug)
        .execute(&api.pool)
        .await
        .ok();
}

#[test]
fn acoes_do_negocio_tem_conversa_com_nome_e_nao_mandam_nada() {
    use painel_api::rotas::clientes::{pedido_da_acao, ACOES_DO_NEGOCIO};
    for acao in ACOES_DO_NEGOCIO {
        let (conversa, descricao, pedido) =
            pedido_da_acao(acao, "FAENOL", "Gestão financeira", "d1", "faenol").unwrap();
        assert!(
            conversa.starts_with("Vega: ") && conversa.ends_with("FAENOL"),
            "{conversa}"
        );
        assert!(!descricao.is_empty());
        assert!(pedido.contains("`faenol`"), "{acao}: {pedido}");
        if acao != "pesquisa" {
            assert!(pedido.contains("sem mandar mensagem a ninguém"), "{acao}");
        }
    }
    assert!(pedido_da_acao("vender", "X", "Y", "d", "x").is_none());
}

#[tokio::test]
async fn acao_do_vega_no_negocio_abre_conversa_com_o_nome_da_acao() {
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
    let api = comum::iniciar_com_agente(&url).await;
    let s = comum::sufixo();
    let (st, _) = tela(
        &api,
        Method::POST,
        "clients",
        Some(json!({ "slug": format!("acao-{s}"), "name": "Ação Teste" })),
    )
    .await;
    assert_eq!(st, Status::OK);
    let (_, d) = tela(
        &api,
        Method::POST,
        "crm/deals",
        Some(json!({ "client": format!("acao-{s}"), "title": "Painel" })),
    )
    .await;
    let deal = d["id"].as_str().unwrap().to_string();

    let (st, e) = tela(
        &api,
        Method::POST,
        &format!("crm/deals/{deal}/vega?acao=vender"),
        None,
    )
    .await;
    assert_eq!(st, Status::UNPROCESSABLE_ENTITY, "{e}");
    // sem pessoa na sessão (agente, rotina, chave interna) o Vega não abre
    let (st, e) = tela(&api, Method::POST, &format!("crm/deals/{deal}/vega?acao=follow_up"), None).await;
    assert_eq!(st, Status::FORBIDDEN, "{e}");
    let cookie = logado(&api).await;
    let (st, r) = tela_como(&api, &cookie, Method::POST, &format!("crm/deals/{deal}/vega?acao=follow_up")).await;
    assert_eq!(st, Status::OK, "{r}");
    assert_eq!(r["acao"], "follow_up");
    let thread: uuid::Uuid = r["thread_id"].as_str().unwrap().parse().unwrap();
    let titulo: String = sqlx::query_scalar("SELECT title FROM painel.chat_threads WHERE id = $1")
        .bind(thread)
        .fetch_one(&api.pool)
        .await
        .unwrap();
    assert!(
        titulo.starts_with("Vega: follow-up CRM Ação Teste"),
        "{titulo}"
    );
    // sem ação = pesquisa, como o botão de antes
    let (st, r) = tela_como(&api, &cookie, Method::POST, &format!("crm/deals/{deal}/vega")).await;
    assert_eq!(st, Status::OK, "{r}");
    assert_eq!(r["acao"], "pesquisa");
}

#[tokio::test]
async fn as_seis_acoes_do_vega_abrem_conversa_com_nome_e_descricao_de_cada_uma() {
    use painel_api::rotas::clientes::{pedido_da_acao, ACOES_DO_NEGOCIO};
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
    let api = comum::iniciar_com_agente(&url).await;
    let s = comum::sufixo();
    let slug = format!("seis-{s}");
    let (st, _) = tela(
        &api,
        Method::POST,
        "clients",
        Some(json!({ "slug": slug, "name": "Seis Ações" })),
    )
    .await;
    assert_eq!(st, Status::OK);
    let (_, d) = tela(
        &api,
        Method::POST,
        "crm/deals",
        Some(json!({ "client": slug, "title": "Painel" })),
    )
    .await;
    let deal = d["id"].as_str().unwrap().to_string();

    let cookie = logado(&api).await;
    let mut nomes = std::collections::HashSet::new();
    for acao in ACOES_DO_NEGOCIO {
        let (nome_esperado, descricao_esperada, _) =
            pedido_da_acao(acao, "Seis Ações", "Painel", &deal, &slug).unwrap();
        let (st, r) = tela_como(&api, &cookie, Method::POST, &format!("crm/deals/{deal}/vega?acao={acao}")).await;
        assert_eq!(st, Status::OK, "{acao}: {r}");
        assert_eq!(r["acao"], acao);
        let thread: uuid::Uuid = r["thread_id"].as_str().unwrap().parse().unwrap();
        let (titulo, descricao): (String, String) =
            sqlx::query_as("SELECT title, description FROM painel.chat_threads WHERE id = $1")
                .bind(thread)
                .fetch_one(&api.pool)
                .await
                .unwrap();
        // a conversa leva " (dd/mm hh:mm)" depois do nome da ação
        assert!(
            titulo.starts_with(&format!("{nome_esperado} (")),
            "{acao}: {titulo}"
        );
        assert_eq!(descricao, descricao_esperada, "{acao}");
        assert!(nomes.insert(nome_esperado), "{acao}: nome repetido");
    }
    assert_eq!(nomes.len(), 6);
}
