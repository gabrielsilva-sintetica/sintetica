//! Testes de integração da porta interna `/v1/interno/*` (contrato 06) e do mapeamento ferramenta → comando.
//! Banco: Postgres 16 com as migrations reais de `supabase/migrations/` (ver `PAINEL_DATABASE_URL`).
//! Cada teste cria os próprios projetos/agentes com sufixo único; só o agente `grok-bot-1` (destinatário padrão) é comum.
use chrono::{DateTime, Utc};
use reqwest::StatusCode;
use serde_json::{json, Value};
use sqlx::{postgres::PgPoolOptions, PgPool, Row};
use std::net::SocketAddr;
use std::time::Duration;
use uuid::Uuid;

use a2a_core::validar_json_comando;
use painel_api::{config::Config, criar_app, AppState};

/// Todo teste segura a leitura; o teste do `state` (que depende de listas curtas e globais) pede a escrita e roda sozinho.
static GLOBAL: tokio::sync::RwLock<()> = tokio::sync::RwLock::const_new(());

enum Trava {
    #[allow(dead_code)]
    Leitura(tokio::sync::RwLockReadGuard<'static, ()>),
    #[allow(dead_code)]
    Exclusiva(tokio::sync::RwLockWriteGuard<'static, ()>),
}

struct Api {
    base: String,
    key: String,
    pool: PgPool,
    http: reqwest::Client,
    _trava: Trava,
}

async fn iniciar() -> Api {
    montar(Trava::Leitura(GLOBAL.read().await)).await
}

async fn iniciar_exclusivo() -> Api {
    montar(Trava::Exclusiva(GLOBAL.write().await)).await
}

async fn montar(trava: Trava) -> Api {
    let mut config = Config::carregar();
    config.internal_key = format!("k-{}", Uuid::new_v4().simple());
    let pool = PgPoolOptions::new()
        .max_connections(4)
        .acquire_timeout(Duration::from_secs(10))
        .connect(&config.database_url)
        .await
        .expect("Falha ao conectar no Postgres do teste (PAINEL_DATABASE_URL)");
    sqlx::query("INSERT INTO painel.agents (slug, kind, display_name) VALUES ('grok-bot-1', 'grok_bot', 'Grok Bot') ON CONFLICT (slug) DO NOTHING")
        .execute(&pool)
        .await
        .unwrap();
    let key = config.internal_key.clone();
    let app = criar_app(AppState::new(pool.clone(), config));
    let listener = tokio::net::TcpListener::bind("127.0.0.1:0").await.unwrap();
    let addr = listener.local_addr().unwrap();
    tokio::spawn(async move {
        axum::serve(listener, app.into_make_service_with_connect_info::<SocketAddr>()).await.unwrap();
    });
    Api { base: format!("http://{addr}"), key, pool, http: reqwest::Client::new(), _trava: trava }
}

async fn corpo(r: reqwest::Response) -> (StatusCode, Value) {
    let st = r.status();
    let txt = r.text().await.unwrap_or_default();
    (st, serde_json::from_str(&txt).unwrap_or(Value::Null))
}

impl Api {
    fn interno(&self, m: reqwest::Method, rota: &str) -> reqwest::RequestBuilder {
        self.http
            .request(m, format!("{}/v1/interno/{rota}", self.base))
            .bearer_auth(&self.key)
            .header("X-Painel-Session", "sessao-de-teste-0001")
    }

    async fn get(&self, rota: &str) -> (StatusCode, Value) {
        corpo(self.interno(reqwest::Method::GET, rota).send().await.unwrap()).await
    }

    async fn post(&self, rota: &str, body: Value, idem: Option<&str>) -> (StatusCode, Value) {
        let mut rb = self.interno(reqwest::Method::POST, rota).json(&body);
        if let Some(k) = idem {
            rb = rb.header("Idempotency-Key", k);
        }
        corpo(rb.send().await.unwrap()).await
    }

    /// Clique do usuário no navegador (`approve` ou `reject`).
    async fn clicar(&self, id: &str, acao: &str) -> (StatusCode, Value) {
        let r = self.http.post(format!("{}/v1/painel/chat/actions/{id}/{acao}", self.base)).send().await.unwrap();
        corpo(r).await
    }

    async fn projeto(&self, slug: &str) -> Uuid {
        sqlx::query_scalar("INSERT INTO painel.projects (slug, name, kind) VALUES ($1, $1, 'internal') RETURNING id")
            .bind(slug)
            .fetch_one(&self.pool)
            .await
            .unwrap()
    }

    async fn agente(&self, slug: &str, kind: &str) -> Uuid {
        sqlx::query_scalar("INSERT INTO painel.agents (slug, kind, display_name) VALUES ($1, $2, $1) RETURNING id")
            .bind(slug)
            .bind(kind)
            .fetch_one(&self.pool)
            .await
            .unwrap()
    }

    async fn thread(&self) -> Uuid {
        sqlx::query_scalar("INSERT INTO painel.chat_threads (title) VALUES ('Conversa de teste') RETURNING id")
            .fetch_one(&self.pool)
            .await
            .unwrap()
    }

    /// Evento pela mesma função SQL que o Grok usa (`painel.ingest_event`).
    async fn evento(&self, ev: Value) -> Value {
        sqlx::query_scalar("SELECT painel.ingest_event($1::jsonb)").bind(ev).fetch_one(&self.pool).await.unwrap()
    }

    /// Abre uma execução (`run_started`) do agente observado. Devolve o id da execução.
    async fn run_ativa(&self, agente: &str, projeto: &str, tool: &str, task: Option<Uuid>) -> Uuid {
        let run = Uuid::new_v4();
        let mut ev = json!({
            "schema": "a2a.event.v1", "idempotency_key": format!("run-{run}"), "type": "run_started", "severity": "info",
            "summary": "Execução de teste iniciada", "agent": agente, "project": projeto, "run_id": run,
            "reporter": { "agent": "grok-bot-1", "host": "teste" }, "data": { "tool": tool, "branch": "feat/teste" }
        });
        if let Some(t) = task {
            ev["task_id"] = json!(t);
        }
        self.evento(ev).await;
        run
    }

    async fn run_encerrada(&self, agente: &str, projeto: &str, tool: &str) -> Uuid {
        let run = self.run_ativa(agente, projeto, tool, None).await;
        self.evento(json!({
            "schema": "a2a.event.v1", "idempotency_key": format!("fim-{run}"), "type": "run_ended", "severity": "info",
            "summary": "Execução de teste encerrada", "agent": agente, "project": projeto, "run_id": run,
            "reporter": { "agent": "grok-bot-1" }
        }))
        .await;
        run
    }

    /// Cria um rascunho de packet pela porta interna e devolve o código.
    async fn rascunho(&self, projeto: &str, tool: &str) -> String {
        let (st, b) = self.post("packets", json!({ "schema": "a2a.packet.v1", "status": "draft", "packet": packet(projeto, tool) }), None).await;
        assert_eq!(st, StatusCode::CREATED, "rascunho: {b}");
        b["code"].as_str().unwrap().to_string()
    }

    /// Cria uma `pending_action` e devolve o id.
    async fn pendente(&self, thread: Uuid, tool: &str, args: Value) -> String {
        let (st, b) = self.post("pending-actions", json!({ "thread_id": thread, "tool": tool, "args": args, "summary": "Confirmar teste" }), None).await;
        assert_eq!(st, StatusCode::CREATED, "pending: {b}");
        b["id"].as_str().unwrap().to_string()
    }

    async fn status_da_acao(&self, id: &str) -> String {
        let (_, b) = self.get(&format!("pending-actions/{id}")).await;
        b["status"].as_str().unwrap_or("?").to_string()
    }

    async fn comandos_da_thread(&self, thread: Uuid) -> Vec<Uuid> {
        sqlx::query_scalar("SELECT id FROM painel.commands WHERE thread_id = $1 ORDER BY seq")
            .bind(thread)
            .fetch_all(&self.pool)
            .await
            .unwrap()
    }
}

fn sufixo() -> String {
    Uuid::new_v4().simple().to_string()[..10].to_string()
}

fn packet(projeto: &str, tool: &str) -> Value {
    json!({
        "project": projeto, "title": "Packet de teste da porta interna",
        "assignee": { "tool": tool, "reason": "teste" },
        "repo": "gabrielsilva-sintetica/sintetica", "branch": "feat/teste-porta-interna", "ref_commit": "a105a12",
        "objective_md": "Provar que o rascunho vira packet válido.",
        "read": ["CLAUDE.md"], "touch": ["services/painel-api/**"], "do_not_touch": ["supabase/**"],
        "invariants": ["Nada de segredo em log"],
        "acceptance": [{ "id": "T-1", "check": "os testes passam", "verify": "command", "command": "cargo test" }],
        "budget_hint": { "layer": "worker", "max_minutes": 30 }
    })
}

/// Monta o comando como o Grok o recebe (`a2a.command.v1`) a partir da linha gravada e valida no schema do contrato 03.
async fn comando_valido(api: &Api, id: Uuid) -> Value {
    let r = sqlx::query(
        r#"
        SELECT c.id, c.seq, c.created_at, c.expires_at, a.slug, c.target_run_id, c.target_tool, c.kind, c.payload, c.created_by
          FROM painel.commands c JOIN painel.agents a ON a.id = c.target_agent_id WHERE c.id = $1
        "#,
    )
    .bind(id)
    .fetch_one(&api.pool)
    .await
    .unwrap();
    let mut alvo = json!({ "agent": r.get::<String, _>("slug") });
    if let Some(run) = r.get::<Option<Uuid>, _>("target_run_id") {
        alvo["run_id"] = json!(run);
    }
    if let Some(t) = r.get::<Option<String>, _>("target_tool") {
        alvo["tool"] = json!(t);
    }
    let doc = json!({
        "schema": "a2a.command.v1", "id": id, "seq": r.get::<i64, _>("seq"),
        "created_at": r.get::<DateTime<Utc>, _>("created_at").to_rfc3339(),
        "target": alvo, "kind": r.get::<String, _>("kind"), "payload": r.get::<Value, _>("payload"),
        "created_by": r.get::<String, _>("created_by"),
    });
    validar_json_comando(&doc).unwrap_or_else(|e| panic!("o comando gerado não valida no schema 03: {e}\n{doc}"));
    doc
}

fn id_do_comando(b: &Value) -> Uuid {
    Uuid::parse_str(b["result"]["command_id"].as_str().unwrap_or_else(|| panic!("sem command_id em {b}"))).unwrap()
}

// ================================================================ credencial
#[tokio::test]
async fn credencial_exigida_e_rotas_antigas_removidas() {
    let api = iniciar().await;
    let url = format!("{}/v1/interno/state", api.base);

    let (st, b) = corpo(api.http.get(&url).send().await.unwrap()).await;
    assert_eq!(st, StatusCode::UNAUTHORIZED);
    assert_eq!(b["error"]["code"], "unauthorized");

    let (st, _) = corpo(api.http.get(&url).bearer_auth("chave-errada").header("X-Painel-Session", "s").send().await.unwrap()).await;
    assert_eq!(st, StatusCode::UNAUTHORIZED, "chave errada");

    let (st, _) = corpo(api.http.get(&url).bearer_auth(&api.key).send().await.unwrap()).await;
    assert_eq!(st, StatusCode::UNAUTHORIZED, "sem X-Painel-Session");

    let (st, b) = api.get("state").await;
    assert_eq!(st, StatusCode::OK);
    assert!(b["now"].is_string());

    // O cabeçalho antigo não vale mais como credencial.
    let r = api.http.get(&url).header("X-Painel-Internal-Key", &api.key).header("X-Painel-Session", "s").send().await.unwrap();
    assert_eq!(r.status(), StatusCode::UNAUTHORIZED);

    // Os nomes antigos (/projetos, /llm-usage...) não existem mais: o contrato 06 é a verdade.
    for antiga in ["projetos", "tarefas", "execucoes", "custos"] {
        assert_eq!(api.get(antiga).await.0, StatusCode::NOT_FOUND, "{antiga}");
    }
}

// ================================================================ leituras
#[tokio::test]
async fn leituras_do_contrato_06() {
    let api = iniciar().await;
    let s = sufixo();
    let (p, outro) = (format!("proj-{s}"), format!("outro-{s}"));
    api.projeto(&p).await;
    api.projeto(&outro).await;
    let ag = format!("cc-{s}");
    api.agente(&ag, "claude_code").await;

    // Dados pelas escritas internas e pelas funções SQL do Grok.
    let (st, org) = api
        .post(
            "organize",
            json!({ "reason": "montar dados de teste", "operations": [
                { "op": "create_demand", "project": p, "title": "Demanda A", "description": "texto" },
                { "op": "create_task", "project": p, "title": "Tarefa um", "tags": ["alfa"], "assignee": ag },
                { "op": "create_task", "project": p, "title": "Tarefa dois busca-especial", "tags": ["beta"] },
                { "op": "create_task", "project": p, "title": "Tarefa tres" },
            ] }),
            None,
        )
        .await;
    assert_eq!(st, StatusCode::OK, "{org}");
    let demanda = org["results"][0]["id"].as_str().unwrap().to_string();
    let t1 = org["results"][1]["id"].as_str().unwrap().to_string();
    api.post("organize", json!({ "operations": [{ "op": "link_item", "item_kind": "task", "item_id": t1, "demand_id": demanda }] }), None).await;
    let run = api.run_ativa(&ag, &p, "claude_code", Some(Uuid::parse_str(&t1).unwrap())).await;
    api.evento(json!({
        "schema": "a2a.event.v1", "idempotency_key": format!("prog-{s}"), "type": "progress", "severity": "info",
        "summary": "Avanço de teste", "agent": ag, "project": p, "run_id": run, "task_id": t1,
        "reporter": { "agent": "grok-bot-1" }, "data": { "percent": 40 }
    }))
    .await;
    let conta = format!("conta-{s}");
    sqlx::query("INSERT INTO painel.ai_accounts (provider, label, tier) VALUES ('claude', $1, 'max')").bind(&conta).execute(&api.pool).await.unwrap();
    sqlx::query("SELECT painel.ingest_continuity($1::jsonb)")
        .bind(json!({ "schema": "a2a.continuity.v1", "saved_by": "grok-bot-1", "project": p, "repo": "gabrielsilva-sintetica/sintetica",
            "path": format!("docs/diario/{s}.md"), "kind": "execution_md", "commit_sha": "a105a12", "content_hash": format!("h-{s}"),
            "content_md": format!("# Diário\nTexto com a palavra rara zeta-{s} no meio.") }))
        .execute(&api.pool)
        .await
        .unwrap();

    // projects
    let (st, b) = api.get(&format!("projects?status=active&slug={p}")).await;
    assert_eq!(st, StatusCode::OK);
    assert_eq!(b.as_array().unwrap().len(), 1);
    assert_eq!(b[0]["slug"], p.as_str());
    assert_eq!(b[0]["open_tasks"], 3);
    assert_eq!(api.get(&format!("projects?status=archived&slug={p}")).await.1, json!([]));

    // demands
    let (_, b) = api.get(&format!("demands?project={p}")).await;
    assert_eq!(b.as_array().unwrap().len(), 1);
    assert_eq!(b[0]["title"], "Demanda A");
    assert_eq!(b[0]["tasks"], 1);
    assert_eq!(api.get(&format!("demands?project={outro}")).await.1, json!([]));

    // tasks: filtros
    let (_, b) = api.get(&format!("tasks?project={p}")).await;
    assert_eq!(b.as_array().unwrap().len(), 3);
    assert_eq!(api.get(&format!("tasks?project={p}&assignee={ag}")).await.1.as_array().unwrap().len(), 1);
    assert_eq!(api.get(&format!("tasks?project={p}&tag=beta")).await.1.as_array().unwrap().len(), 1);
    assert_eq!(api.get(&format!("tasks?project={p}&q=BUSCA-especial")).await.1.as_array().unwrap().len(), 1);
    assert_eq!(api.get(&format!("tasks?project={p}&demand={demanda}")).await.1.as_array().unwrap().len(), 1);
    // O evento de progresso do Grok (contrato 01b) move a tarefa t1 de ready para running.
    assert_eq!(api.get(&format!("tasks?project={p}&status=running")).await.1.as_array().unwrap().len(), 1);
    assert_eq!(api.get(&format!("tasks?project={p}&status=done")).await.1, json!([]));
    assert_eq!(api.get(&format!("tasks?project={p}&demand=nao-e-uuid")).await.0, StatusCode::UNPROCESSABLE_ENTITY);
    // tasks: paginação por cursor
    let (_, p1) = api.get(&format!("tasks?project={p}&limit=2")).await;
    assert_eq!(p1.as_array().unwrap().len(), 2);
    let ultimo = p1[1]["id"].as_str().unwrap();
    let (_, p2) = api.get(&format!("tasks?project={p}&limit=2&after_id={ultimo}")).await;
    assert_eq!(p2.as_array().unwrap().len(), 1);
    assert!(p1.as_array().unwrap().iter().all(|x| x["id"] != p2[0]["id"]));

    // tasks/{id}
    let (st, b) = api.get(&format!("tasks/{t1}")).await;
    assert_eq!(st, StatusCode::OK);
    assert_eq!(b["title"], "Tarefa um");
    assert_eq!(b["assignee"], ag);
    assert_eq!(b["demand"]["title"], "Demanda A");
    assert_eq!(b["recent_events"].as_array().unwrap().len(), 2, "run_started e progress");
    assert_eq!(api.get(&format!("tasks/{}", Uuid::new_v4())).await.0, StatusCode::NOT_FOUND);
    assert_eq!(api.get("tasks/nao-e-uuid").await.0, StatusCode::NOT_FOUND);

    // agents: execução atual
    let (_, b) = api.get(&format!("agents?slug={ag}")).await;
    assert_eq!(b.as_array().unwrap().len(), 1);
    assert_eq!(b[0]["current_run"]["id"], run.to_string());
    assert_eq!(b[0]["current_run"]["project"], p);

    // accounts: rótulo e estado, nunca credencial
    let (_, b) = api.get("accounts").await;
    let c = b.as_array().unwrap().iter().find(|x| x["label"] == conta).expect("conta");
    assert_eq!(c["state"], "active");
    assert!(c.as_object().unwrap().keys().all(|k| !k.contains("secret") && !k.contains("key") && !k.contains("token")));

    // runs
    let (_, b) = api.get(&format!("runs?project={p}")).await;
    assert_eq!(b.as_array().unwrap().len(), 1);
    assert_eq!(b[0]["live"], true);
    assert_eq!(b[0]["agent"], ag);

    // events: sem cursor = os mais recentes, do mais velho ao mais novo; com cursor = a partir dele
    let (_, b) = api.get(&format!("events?project={p}")).await;
    let seqs: Vec<i64> = b.as_array().unwrap().iter().map(|e| e["seq"].as_i64().unwrap()).collect();
    assert_eq!(seqs.len(), 2);
    assert!(seqs[0] < seqs[1]);
    let (_, b) = api.get(&format!("events?project={p}&after_seq={}", seqs[0])).await;
    assert_eq!(b.as_array().unwrap().len(), 1);
    assert_eq!(b[0]["seq"], seqs[1]);
    assert_eq!(b[0]["type"], "progress");
    let (_, b) = api.get(&format!("events?run_id={run}&limit=1")).await;
    assert_eq!(b.as_array().unwrap().len(), 1);

    // continuity
    let (_, b) = api.get(&format!("continuity?project={p}&q=zeta-{s}")).await;
    assert_eq!(b.as_array().unwrap().len(), 1);
    assert!(b[0]["excerpt"].as_str().unwrap().contains(&format!("zeta-{s}")));
    assert_eq!(api.get(&format!("continuity?project={p}&q=inexistente-{s}")).await.1, json!([]));

    // repo-md: lista de repositórios, caminho e espelho
    let repo = "gabrielsilva-sintetica/sintetica";
    let (st, b) = api.get(&format!("repo-md?repo={repo}&path=docs/diario/{s}.md")).await;
    assert_eq!(st, StatusCode::OK);
    assert!(b["content"].as_str().unwrap().contains("# Diário"));
    assert_eq!(api.get(&format!("repo-md?path=docs/diario/{s}.md")).await.0, StatusCode::OK, "repo padrão");
    assert_eq!(api.get("repo-md?repo=outro/repo&path=README.md").await.0, StatusCode::FORBIDDEN);
    assert_eq!(api.get(&format!("repo-md?repo={repo}&path=../segredo.md")).await.0, StatusCode::UNPROCESSABLE_ENTITY);
    assert_eq!(api.get(&format!("repo-md?repo={repo}&path=docs/codigo.txt")).await.0, StatusCode::UNPROCESSABLE_ENTITY);
    assert_eq!(api.get(&format!("repo-md?repo={repo}&path=docs/nao-existe-{s}.md")).await.0, StatusCode::NOT_FOUND);
}

#[tokio::test]
async fn state_mostra_projetos_execucoes_e_confirmacoes() {
    let api = iniciar_exclusivo().await;
    let s = sufixo();
    let p = format!("proj-{s}");
    api.projeto(&p).await;
    let ag = format!("cc-{s}");
    api.agente(&ag, "claude_code").await;
    api.run_ativa(&ag, &p, "claude_code", None).await;
    api.run_encerrada(&ag, &p, "claude_code").await;
    let thread = api.thread().await;
    let acao = api.pendente(thread, "arquivar_projeto", json!({ "project": p, "reason": "teste", "summary": "Arquivar" })).await;

    let (st, b) = api.get("state").await;
    assert_eq!(st, StatusCode::OK);
    assert!(b["active_projects"].as_array().unwrap().iter().any(|x| x["slug"] == p));
    let vivas: Vec<&Value> = b["live_runs"].as_array().unwrap().iter().filter(|r| r["project"] == p).collect();
    assert_eq!(vivas.len(), 1, "só a execução não finalizada aparece");
    assert_eq!(vivas[0]["agent"], ag);
    assert_eq!(vivas[0]["tool"], "claude_code");
    assert_eq!(vivas[0]["state"], "started");
    let pend = b["pending"].as_array().unwrap().iter().find(|a| a["id"] == acao).expect("confirmação pendente");
    assert_eq!(pend["tool"], "arquivar_projeto");
    assert!(b["active_projects"].as_array().unwrap().iter().any(|x| x["slug"] == p && x["open_tasks"] == 0));
    assert!(b["agents_online"].is_number());
    // O agente corta o estado em 1500 caracteres: o que importa tem de caber.
    assert!(b.to_string().len() < 1500, "estado grande demais: {} caracteres", b.to_string().len());
}

// ================================================================ usage
#[tokio::test]
async fn usage_idempotente_por_request_id_e_grava_purpose() {
    let api = iniciar().await;
    let s = sufixo();
    let thread = api.thread().await;
    let req = format!("msg_{s}");
    let corpo_uso = json!({
        "thread_id": thread, "layer": "manager", "model": "claude-opus-5-5",
        "input_tokens": 1200, "output_tokens": 340, "cache_creation_input_tokens": 26000, "cache_read_input_tokens": 500,
        "cost_usd": 0.131234, "request_id": req, "purpose": "chat"
    });
    let (st, b) = api.post("usage", corpo_uso.clone(), Some(&format!("usage:{req}"))).await;
    assert_eq!(st, StatusCode::CREATED, "{b}");
    assert_eq!(b["status"], "recorded");
    let (st, b2) = api.post("usage", corpo_uso.clone(), Some(&format!("usage:{req}"))).await;
    assert_eq!(st, StatusCode::OK);
    assert_eq!(b2["status"], "duplicated");
    assert_eq!(b2["id"], b["id"]);

    let r = sqlx::query(
        "SELECT count(*) OVER () AS n, thread_id, layer, input_tokens, output_tokens, cache_write_tokens, cache_read_tokens, cost_usd::float8 AS custo, purpose FROM painel.llm_usage WHERE request_id = $1",
    )
    .bind(&req)
    .fetch_one(&api.pool)
    .await
    .unwrap();
    assert_eq!(r.get::<i64, _>("n"), 1, "uma linha só");
    assert_eq!(r.get::<Option<Uuid>, _>("thread_id"), Some(thread));
    assert_eq!(r.get::<String, _>("layer"), "manager");
    assert_eq!(r.get::<i32, _>("input_tokens"), 1200);
    assert_eq!(r.get::<i32, _>("output_tokens"), 340);
    assert_eq!(r.get::<i32, _>("cache_write_tokens"), 26000);
    assert_eq!(r.get::<i32, _>("cache_read_tokens"), 500);
    assert!((r.get::<f64, _>("custo") - 0.131234).abs() < 1e-9);
    assert_eq!(r.get::<Option<String>, _>("purpose").as_deref(), Some("chat"));

    // Conversa que não existe não perde o custo; delegação grava o propósito.
    let req2 = format!("msg_{s}_b");
    let (st, _) = api
        .post(
            "usage",
            json!({ "thread_id": Uuid::new_v4(), "layer": "scout", "model": "claude-haiku-5-5", "input_tokens": 10, "output_tokens": 5,
                "cache_creation_input_tokens": 0, "cache_read_input_tokens": 0, "cost_usd": 0.0001, "request_id": req2, "purpose": "delegation" }),
            None,
        )
        .await;
    assert_eq!(st, StatusCode::CREATED);
    let r = sqlx::query("SELECT thread_id, purpose FROM painel.llm_usage WHERE request_id = $1").bind(&req2).fetch_one(&api.pool).await.unwrap();
    assert_eq!(r.get::<Option<Uuid>, _>("thread_id"), None);
    assert_eq!(r.get::<Option<String>, _>("purpose").as_deref(), Some("delegation"));

    // Validação
    let ruim = |extra: Value| {
        let mut c = corpo_uso.clone();
        c["request_id"] = json!(format!("msg_{s}_x"));
        for (k, v) in extra.as_object().unwrap() {
            c[k] = v.clone();
        }
        c
    };
    assert_eq!(api.post("usage", ruim(json!({ "layer": "gigante" })), None).await.0, StatusCode::UNPROCESSABLE_ENTITY);
    assert_eq!(api.post("usage", ruim(json!({ "cost_usd": -1 })), None).await.0, StatusCode::UNPROCESSABLE_ENTITY);
    assert_eq!(api.post("usage", ruim(json!({ "input_tokens": -5 })), None).await.0, StatusCode::UNPROCESSABLE_ENTITY);
    assert_eq!(api.post("usage", ruim(json!({ "request_id": "" })), None).await.0, StatusCode::UNPROCESSABLE_ENTITY);

    // A leitura agrega por camada.
    let (st, b) = api.get("usage?group=layer").await;
    assert_eq!(st, StatusCode::OK);
    assert!(b["total"]["calls"].as_i64().unwrap() >= 2);
    assert!(b["groups"].as_array().unwrap().iter().any(|g| g["key"] == "manager"));
    assert_eq!(api.get("usage?group=cor").await.0, StatusCode::UNPROCESSABLE_ENTITY);
    assert_eq!(api.get("usage?from=ontem").await.0, StatusCode::UNPROCESSABLE_ENTITY);
    assert_eq!(api.get("usage?from=2020-01-01&to=2020-01-02").await.1["total"]["calls"], 0);
}

// ================================================================ pending_actions
#[tokio::test]
async fn pending_action_devolve_id_e_validade_de_30_minutos() {
    let api = iniciar().await;
    let s = sufixo();
    let thread = api.thread().await;
    let args = json!({ "project": format!("p-{s}"), "reason": "teste", "summary": "Arquivar o projeto de teste" });
    let corpo_pa = json!({ "thread_id": thread, "tool": "arquivar_projeto", "args": args, "summary": "Arquivar o projeto de teste" });
    let chave = format!("{thread}:toolu_{s}");

    let (st, b) = api.post("pending-actions", corpo_pa.clone(), Some(&chave)).await;
    assert_eq!(st, StatusCode::CREATED, "{b}");
    let id = b["id"].as_str().unwrap().to_string();
    let expira = DateTime::parse_from_rfc3339(b["expires_at"].as_str().unwrap()).unwrap();
    let criada = DateTime::parse_from_rfc3339(b["created_at"].as_str().unwrap()).unwrap();
    assert_eq!((expira - criada).num_minutes(), 30);

    // Mesma chave de idempotência: mesma ação, nenhuma linha nova.
    let (st, b2) = api.post("pending-actions", corpo_pa.clone(), Some(&chave)).await;
    assert_eq!(st, StatusCode::OK);
    assert_eq!(b2["id"], id.as_str());
    let n: i64 = sqlx::query_scalar("SELECT count(*) FROM painel.pending_actions WHERE thread_id = $1").bind(thread).fetch_one(&api.pool).await.unwrap();
    assert_eq!(n, 1);

    // GET devolve {id, status}
    let (st, g) = api.get(&format!("pending-actions/{id}")).await;
    assert_eq!(st, StatusCode::OK);
    assert_eq!(g["id"], id.as_str());
    assert_eq!(g["status"], "pending");
    // O banco guarda `tool` em `tool_name`.
    let tool: String = sqlx::query_scalar("SELECT tool_name FROM painel.pending_actions WHERE id = $1::uuid").bind(&id).fetch_one(&api.pool).await.unwrap();
    assert_eq!(tool, "arquivar_projeto");

    // O apelido `tool_name` também vale.
    let (st, _) = api.post("pending-actions", json!({ "thread_id": thread, "tool_name": "arquivar_projeto", "args": args, "summary": "Outra" }), None).await;
    assert_eq!(st, StatusCode::CREATED);

    // Recusas
    let ruim = |tool: &str, a: Value| json!({ "thread_id": thread, "tool": tool, "args": a, "summary": "x" });
    assert_eq!(api.post("pending-actions", ruim("listar_projetos", json!({})), None).await.0, StatusCode::UNPROCESSABLE_ENTITY, "ferramenta de leitura");
    assert_eq!(api.post("pending-actions", ruim("enviar_comando_agente", json!({ "agent_slug": "a", "action": "send_message" })), None).await.0, StatusCode::UNPROCESSABLE_ENTITY, "send_message sem texto");
    assert_eq!(api.post("pending-actions", ruim("enviar_comando_agente", json!({ "agent_slug": "a", "action": "explodir" })), None).await.0, StatusCode::UNPROCESSABLE_ENTITY);
    assert_eq!(api.post("pending-actions", ruim("despachar_packet", json!({})), None).await.0, StatusCode::UNPROCESSABLE_ENTITY, "sem packet_code");
    let colab = |script: &str| json!({ "project": "p", "session_name": "job-1", "script": script });
    assert_eq!(api.post("pending-actions", ruim("iniciar_job_colab", colab("../fora.py")), None).await.0, StatusCode::UNPROCESSABLE_ENTITY);
    assert_eq!(api.post("pending-actions", ruim("iniciar_job_colab", colab("python -c 'import os'")), None).await.0, StatusCode::UNPROCESSABLE_ENTITY, "código inline");
    assert_eq!(api.post("pending-actions", json!({ "thread_id": Uuid::new_v4(), "tool": "arquivar_projeto", "args": args, "summary": "x" }), None).await.0, StatusCode::NOT_FOUND, "conversa inexistente");
    assert_eq!(api.post("pending-actions", json!({ "thread_id": "nao-e-uuid", "tool": "arquivar_projeto", "args": args, "summary": "x" }), None).await.0, StatusCode::UNPROCESSABLE_ENTITY);
    assert_eq!(api.get("pending-actions/nao-e-uuid").await.0, StatusCode::NOT_FOUND);
    assert_eq!(api.get(&format!("pending-actions/{}", Uuid::new_v4())).await.0, StatusCode::NOT_FOUND);
}

#[tokio::test]
async fn pending_action_vencida_vira_expired_e_nao_pode_ser_aprovada() {
    let api = iniciar().await;
    let s = sufixo();
    let p = format!("proj-{s}");
    api.projeto(&p).await;
    let thread = api.thread().await;
    let id = api.pendente(thread, "arquivar_projeto", json!({ "project": p, "reason": "x" })).await;
    sqlx::query("UPDATE painel.pending_actions SET created_at = now() - interval '31 minutes' WHERE id = $1::uuid").bind(&id).execute(&api.pool).await.unwrap();

    assert_eq!(api.status_da_acao(&id).await, "expired");
    let (st, b) = api.clicar(&id, "approve").await;
    assert_eq!(st, StatusCode::CONFLICT, "{b}");
    let status_proj: String = sqlx::query_scalar("SELECT status FROM painel.projects WHERE slug = $1").bind(&p).fetch_one(&api.pool).await.unwrap();
    assert_eq!(status_proj, "active", "nada foi executado");

    // Vencida sem ninguém olhar antes: o clique tardio marca `expired` e recusa.
    let id2 = api.pendente(thread, "arquivar_projeto", json!({ "project": p, "reason": "x" })).await;
    sqlx::query("UPDATE painel.pending_actions SET created_at = now() - interval '45 minutes' WHERE id = $1::uuid").bind(&id2).execute(&api.pool).await.unwrap();
    assert_eq!(api.clicar(&id2, "approve").await.0, StatusCode::CONFLICT);
    let st2: String = sqlx::query_scalar("SELECT status FROM painel.pending_actions WHERE id = $1::uuid").bind(&id2).fetch_one(&api.pool).await.unwrap();
    assert_eq!(st2, "expired");
}

// ================================================================ organize
#[tokio::test]
async fn organize_cria_atualiza_liga_e_e_idempotente() {
    let api = iniciar().await;
    let s = sufixo();
    let p = format!("proj-{s}");
    let pid = api.projeto(&p).await;
    let ag = format!("cc-{s}");
    api.agente(&ag, "claude_code").await;
    let chave = format!("t:{s}");

    let (st, b) = api
        .post(
            "organize",
            json!({ "reason": "teste", "operations": [
                { "op": "create_demand", "project": p, "title": format!("Demanda {s}"), "description": "d" },
                { "op": "create_task", "project": p, "title": "Tarefa organizada", "tags": ["a"], "assignee": ag },
            ] }),
            Some(&chave),
        )
        .await;
    assert_eq!(st, StatusCode::OK, "{b}");
    assert_eq!(b["applied"], 2);
    let (demanda, tarefa) = (b["results"][0]["id"].as_str().unwrap().to_string(), b["results"][1]["id"].as_str().unwrap().to_string());

    // Reenvio com a mesma chave: mesma resposta, nada duplicado.
    let (st, b2) = api
        .post("organize", json!({ "operations": [{ "op": "create_demand", "project": p, "title": "outra coisa" }] }), Some(&chave))
        .await;
    assert_eq!(st, StatusCode::OK);
    assert_eq!(b2, b);
    let n: i64 = sqlx::query_scalar("SELECT count(*) FROM painel.demands WHERE project_id = $1").bind(pid).fetch_one(&api.pool).await.unwrap();
    assert_eq!(n, 1);

    // Evento para ligar (pelo seq e pelo id).
    api.evento(json!({ "schema": "a2a.event.v1", "idempotency_key": format!("ev-{s}"), "type": "note", "severity": "info",
        "summary": "Nota solta", "reporter": { "agent": "grok-bot-1" } })).await;
    let (ev_id, ev_seq): (Uuid, i64) = {
        let r = sqlx::query("SELECT id, seq FROM painel.events WHERE idempotency_key = $1").bind(format!("ev-{s}")).fetch_one(&api.pool).await.unwrap();
        (r.get("id"), r.get("seq"))
    };

    let (st, b) = api
        .post(
            "organize",
            json!({ "operations": [
                { "op": "link_item", "item_kind": "task", "item_id": tarefa, "demand_id": demanda, "concept": "infra", "tags": ["b", "a"] },
                { "op": "update_task", "task_id": tarefa, "title": "Tarefa renomeada", "description": "novo texto", "status": "ready" },
                { "op": "link_item", "item_kind": "event", "item_id": ev_seq.to_string(), "project": p, "concept": "infra", "tags": ["t"] },
                { "op": "link_item", "item_kind": "event", "item_id": ev_id.to_string(), "demand_id": demanda },
            ] }),
            None,
        )
        .await;
    assert_eq!(st, StatusCode::OK, "{b}");

    let t = sqlx::query("SELECT title, description_md, status, demand_id, tags, source FROM painel.tasks WHERE id = $1::uuid").bind(&tarefa).fetch_one(&api.pool).await.unwrap();
    assert_eq!(t.get::<String, _>("title"), "Tarefa renomeada");
    assert_eq!(t.get::<Option<String>, _>("description_md").as_deref(), Some("novo texto"));
    assert_eq!(t.get::<String, _>("status"), "ready");
    assert_eq!(t.get::<Option<Uuid>, _>("demand_id").map(|u| u.to_string()), Some(demanda.clone()));
    assert_eq!(t.get::<Vec<String>, _>("tags"), vec!["a".to_string(), "b".to_string()]);
    assert_eq!(t.get::<String, _>("source"), "chat");
    let conceito: Option<String> = sqlx::query_scalar("SELECT concept FROM painel.demands WHERE id = $1::uuid").bind(&demanda).fetch_one(&api.pool).await.unwrap();
    assert_eq!(conceito.as_deref(), Some("infra"));
    let e = sqlx::query("SELECT project_id, data FROM painel.events WHERE id = $1").bind(ev_id).fetch_one(&api.pool).await.unwrap();
    assert_eq!(e.get::<Option<Uuid>, _>("project_id"), Some(pid));
    assert_eq!(e.get::<Value, _>("data")["organized"]["demand_id"], demanda.as_str());
    assert_eq!(e.get::<Value, _>("data")["organized"]["concept"], "infra", "o segundo vínculo soma ao primeiro");

    // Tudo ou nada: a segunda operação falha e a primeira não fica.
    let titulo = format!("Não pode ficar {s}");
    let (st, b) = api
        .post(
            "organize",
            json!({ "operations": [
                { "op": "create_demand", "project": p, "title": titulo },
                { "op": "create_task", "project": format!("nao-existe-{s}"), "title": "x" },
            ] }),
            None,
        )
        .await;
    assert_eq!(st, StatusCode::UNPROCESSABLE_ENTITY, "{b}");
    assert!(b["error"]["message"].as_str().unwrap().contains("Operação 1"));
    let n: i64 = sqlx::query_scalar("SELECT count(*) FROM painel.demands WHERE title = $1").bind(&titulo).fetch_one(&api.pool).await.unwrap();
    assert_eq!(n, 0);

    // Cancelar não passa por aqui (exige confirmação); estado inválido, op desconhecida e limites.
    let um = |op: Value| json!({ "operations": [op] });
    assert_eq!(api.post("organize", um(json!({ "op": "update_task", "task_id": tarefa, "status": "canceled" })), None).await.0, StatusCode::UNPROCESSABLE_ENTITY);
    assert_eq!(api.post("organize", um(json!({ "op": "update_task", "task_id": tarefa, "status": "inventado" })), None).await.0, StatusCode::UNPROCESSABLE_ENTITY);
    assert_eq!(api.post("organize", um(json!({ "op": "update_task", "task_id": tarefa, "status": "done" })), None).await.0, StatusCode::UNPROCESSABLE_ENTITY, "ready -> done não é transição válida");
    assert_eq!(api.post("organize", um(json!({ "op": "apagar_tudo" })), None).await.0, StatusCode::UNPROCESSABLE_ENTITY);
    assert_eq!(api.post("organize", json!({ "operations": [] }), None).await.0, StatusCode::UNPROCESSABLE_ENTITY);
    let muitas: Vec<Value> = (0..21).map(|i| json!({ "op": "create_demand", "project": p, "title": format!("d{i}") })).collect();
    assert_eq!(api.post("organize", json!({ "operations": muitas }), None).await.0, StatusCode::UNPROCESSABLE_ENTITY);
    let exatas: Vec<Value> = (0..20).map(|i| json!({ "op": "create_demand", "project": p, "title": format!("lote {i}") })).collect();
    assert_eq!(api.post("organize", json!({ "operations": exatas }), None).await.0, StatusCode::OK, "20 operações é o máximo permitido");
}

// ================================================================ packets
#[tokio::test]
async fn rascunhar_packet_atribui_codigo_valida_e_e_idempotente() {
    let api = iniciar().await;
    let s = sufixo();
    let p = format!("proj-{s}");
    api.projeto(&p).await;
    let envio = |pk: Value| json!({ "schema": "a2a.packet.v1", "status": "draft", "packet": pk });
    let chave = format!("t:{s}");

    let (st, b) = api.post("packets", envio(packet(&p, "claude_code")), Some(&chave)).await;
    assert_eq!(st, StatusCode::CREATED, "{b}");
    let code = b["code"].as_str().unwrap().to_string();
    assert_eq!(code.len(), 16);
    assert!(code.starts_with("PKT-") && code[4..12].chars().all(|c| c.is_ascii_digit()) && code[13..].chars().all(|c| c.is_ascii_digit()), "{code}");
    assert_eq!(b["status"], "draft");

    let r = sqlx::query("SELECT status, body, task_id FROM painel.packets WHERE code = $1").bind(&code).fetch_one(&api.pool).await.unwrap();
    assert_eq!(r.get::<String, _>("status"), "draft");
    let body = r.get::<Value, _>("body");
    assert_eq!(body["code"], code.as_str());
    assert_eq!(body["schema"], "a2a.packet.v1");
    assert_eq!(body["assignee"]["tool"], "claude_code");
    let tarefa = sqlx::query("SELECT title, branch, ref_commit, jsonb_array_length(acceptance) AS n FROM painel.tasks WHERE id = $1").bind(r.get::<Uuid, _>("task_id")).fetch_one(&api.pool).await.unwrap();
    assert_eq!(tarefa.get::<String, _>("title"), "Packet de teste da porta interna");
    assert_eq!(tarefa.get::<i32, _>("n"), 1);

    // Reenvio com a mesma chave: mesmo código, nenhum packet novo.
    let (st, b2) = api.post("packets", envio(packet(&p, "claude_code")), Some(&chave)).await;
    assert_eq!(st, StatusCode::OK);
    assert_eq!(b2["code"], code.as_str());
    let n: i64 = sqlx::query_scalar("SELECT count(*) FROM painel.packets pk JOIN painel.tasks t ON t.id = pk.task_id JOIN painel.projects pr ON pr.id = t.project_id WHERE pr.slug = $1").bind(&p).fetch_one(&api.pool).await.unwrap();
    assert_eq!(n, 1);

    // Outro packet: código diferente, e o `code` mandado pelo agente é ignorado.
    let mut com_codigo = packet(&p, "antigravity");
    com_codigo["code"] = json!("PKT-19990101-001");
    let (st, b3) = api.post("packets", envio(com_codigo), None).await;
    assert_eq!(st, StatusCode::CREATED, "{b3}");
    assert_ne!(b3["code"], code.as_str());
    assert_ne!(b3["code"], "PKT-19990101-001");
    assert_eq!(b3["code"].as_str().unwrap()[..12], code[..12], "mesmo dia");

    // Recusas: sem aceite verificável, projeto inexistente, campo estranho, estado que não é draft.
    let mut sem_aceite = packet(&p, "claude_code");
    sem_aceite["acceptance"] = json!([]);
    assert_eq!(api.post("packets", envio(sem_aceite), None).await.0, StatusCode::UNPROCESSABLE_ENTITY);
    let mut command_sem_comando = packet(&p, "claude_code");
    command_sem_comando["acceptance"] = json!([{ "id": "X", "check": "roda", "verify": "command" }]);
    assert_eq!(api.post("packets", envio(command_sem_comando), None).await.0, StatusCode::UNPROCESSABLE_ENTITY);
    assert_eq!(api.post("packets", envio(packet(&format!("nao-existe-{s}"), "claude_code")), None).await.0, StatusCode::NOT_FOUND);
    let mut estranho = packet(&p, "claude_code");
    estranho["campo_inventado"] = json!(1);
    assert_eq!(api.post("packets", envio(estranho), None).await.0, StatusCode::UNPROCESSABLE_ENTITY);
    assert_eq!(api.post("packets", json!({ "schema": "a2a.packet.v1", "status": "dispatched", "packet": packet(&p, "claude_code") }), None).await.0, StatusCode::UNPROCESSABLE_ENTITY);
    assert_eq!(api.post("packets", json!({ "packet": "texto" }), None).await.0, StatusCode::UNPROCESSABLE_ENTITY);
}

// ================================================================ ferramenta confirm -> comando
#[tokio::test]
async fn despachar_packet_cria_start_task_so_no_approve() {
    let api = iniciar().await;
    let s = sufixo();
    let p = format!("proj-{s}");
    api.projeto(&p).await;
    // Destinatário exclusivo deste teste (um Grok Bot), para poder puxar os comandos pela função real do Grok.
    let grok = format!("grok-{s}");
    api.agente(&grok, "grok_bot").await;
    let thread = api.thread().await;
    let code = api.rascunho(&p, "claude_code").await;

    let id = api.pendente(thread, "despachar_packet", json!({ "packet_code": code, "agent_slug": grok, "summary": "Despachar" })).await;
    assert!(api.comandos_da_thread(thread).await.is_empty(), "nenhum comando antes do clique");
    let antes: String = sqlx::query_scalar("SELECT status FROM painel.packets WHERE code = $1").bind(&code).fetch_one(&api.pool).await.unwrap();
    assert_eq!(antes, "draft");

    let (st, b) = api.clicar(&id, "approve").await;
    assert_eq!(st, StatusCode::OK, "{b}");
    assert_eq!(b["status"], "executed");
    let cmd = id_do_comando(&b);
    let doc = comando_valido(&api, cmd).await;
    assert_eq!(doc["kind"], "start_task");
    assert_eq!(doc["payload"], json!({ "packet_code": code }));
    assert_eq!(doc["target"], json!({ "agent": grok, "tool": "claude_code" }));
    assert_eq!(doc["created_by"], "panel_agent");

    let c = sqlx::query("SELECT status, requires_confirmation, confirmed_at IS NOT NULL AS confirmado, thread_id FROM painel.commands WHERE id = $1").bind(cmd).fetch_one(&api.pool).await.unwrap();
    assert_eq!(c.get::<String, _>("status"), "pending");
    assert!(c.get::<bool, _>("confirmado"));
    assert_eq!(c.get::<Option<Uuid>, _>("thread_id"), Some(thread));
    let pk = sqlx::query("SELECT status, dispatched_at IS NOT NULL AS despachado FROM painel.packets WHERE code = $1").bind(&code).fetch_one(&api.pool).await.unwrap();
    assert_eq!(pk.get::<String, _>("status"), "dispatched");
    assert!(pk.get::<bool, _>("despachado"));
    let tk: String = sqlx::query_scalar("SELECT t.status FROM painel.tasks t JOIN painel.packets pk ON pk.task_id = t.id WHERE pk.code = $1").bind(&code).fetch_one(&api.pool).await.unwrap();
    assert_eq!(tk, "ready");
    assert_eq!(api.status_da_acao(&id).await, "executed");

    // O Grok recebe o comando pela função real (contrato 01b) e o JSON valida no schema 03.
    let puxados: Value = sqlx::query_scalar("SELECT painel.pull_commands($1, 0, 10)").bind(&grok).fetch_one(&api.pool).await.unwrap();
    assert_eq!(puxados.as_array().unwrap().len(), 1);
    validar_json_comando(&puxados[0]).expect("saída de pull_commands valida no schema 03");
    assert_eq!(puxados[0]["kind"], "start_task");

    // Segundo clique e segundo despacho do mesmo packet são recusados.
    assert_eq!(api.clicar(&id, "approve").await.0, StatusCode::CONFLICT);
    let id2 = api.pendente(thread, "despachar_packet", json!({ "packet_code": code })).await;
    let (st, _) = api.clicar(&id2, "approve").await;
    assert_eq!(st, StatusCode::CONFLICT, "packet já despachado");
    assert_eq!(api.status_da_acao(&id2).await, "failed");
    assert_eq!(api.comandos_da_thread(thread).await.len(), 1, "só um comando no total");
}

#[tokio::test]
async fn despachar_packet_cursor_vira_delegate_cursor_e_colab_e_recusado() {
    let api = iniciar().await;
    let s = sufixo();
    let p = format!("proj-{s}");
    api.projeto(&p).await;
    let thread = api.thread().await;

    let cursor = api.rascunho(&p, "cursor_cloud").await;
    let id = api.pendente(thread, "despachar_packet", json!({ "packet_code": cursor })).await;
    let (st, b) = api.clicar(&id, "approve").await;
    assert_eq!(st, StatusCode::OK, "{b}");
    let doc = comando_valido(&api, id_do_comando(&b)).await;
    assert_eq!(doc["kind"], "delegate_cursor");
    assert_eq!(doc["payload"], json!({ "packet_code": cursor }));
    assert_eq!(doc["target"], json!({ "agent": "grok-bot-1", "tool": "cursor_cloud" }));

    // assignee.tool = colab: recusa, nada muda, a ação fica `failed` e o erro aponta a ferramenta certa.
    let colab = api.rascunho(&p, "colab").await;
    let id = api.pendente(thread, "despachar_packet", json!({ "packet_code": colab })).await;
    let (st, b) = api.clicar(&id, "approve").await;
    assert_eq!(st, StatusCode::UNPROCESSABLE_ENTITY, "{b}");
    assert!(b["error"]["message"].as_str().unwrap().contains("iniciar_job_colab"));
    assert_eq!(api.status_da_acao(&id).await, "failed");
    let pk: String = sqlx::query_scalar("SELECT status FROM painel.packets WHERE code = $1").bind(&colab).fetch_one(&api.pool).await.unwrap();
    assert_eq!(pk, "draft");
    assert_eq!(api.comandos_da_thread(thread).await.len(), 1, "o colab não gerou comando");

    // Packet inexistente
    let id = api.pendente(thread, "despachar_packet", json!({ "packet_code": "PKT-19990101-999" })).await;
    assert_eq!(api.clicar(&id, "approve").await.0, StatusCode::NOT_FOUND);
}

#[tokio::test]
async fn enviar_comando_agente_resolve_a_execucao_ativa() {
    let api = iniciar().await;
    let s = sufixo();
    let p = format!("proj-{s}");
    api.projeto(&p).await;
    let ag = format!("cc-{s}");
    api.agente(&ag, "claude_code").await;
    let thread = api.thread().await;

    // Sem execução ativa: o comando vai sem run_id, com a ferramenta pelo tipo do agente.
    let id = api.pendente(thread, "enviar_comando_agente", json!({ "agent_slug": ag, "action": "pause" })).await;
    let (st, b) = api.clicar(&id, "approve").await;
    assert_eq!(st, StatusCode::OK, "{b}");
    let doc = comando_valido(&api, id_do_comando(&b)).await;
    assert_eq!(doc["kind"], "pause");
    assert_eq!(doc["payload"], json!({}));
    assert_eq!(doc["target"], json!({ "agent": "grok-bot-1", "tool": "claude_code" }));

    // Com uma execução encerrada e outra ativa: vale a ativa.
    api.run_encerrada(&ag, &p, "claude_code").await;
    let ativa = api.run_ativa(&ag, &p, "antigravity", None).await;
    for (acao, extra) in [("send_message", Some("Pode seguir com o próximo tópico.")), ("resume", None), ("stop", None)] {
        let mut args = json!({ "agent_slug": ag, "action": acao });
        if let Some(m) = extra {
            args["message"] = json!(m);
        }
        let id = api.pendente(thread, "enviar_comando_agente", args).await;
        let (st, b) = api.clicar(&id, "approve").await;
        assert_eq!(st, StatusCode::OK, "{acao}: {b}");
        let doc = comando_valido(&api, id_do_comando(&b)).await;
        assert_eq!(doc["kind"], acao);
        assert_eq!(doc["target"], json!({ "agent": "grok-bot-1", "run_id": ativa.to_string(), "tool": "antigravity" }), "{acao}");
        match extra {
            Some(m) => assert_eq!(doc["payload"], json!({ "text": m })),
            None => assert_eq!(doc["payload"], json!({})),
        }
    }

    // Agente inexistente
    let id = api.pendente(thread, "enviar_comando_agente", json!({ "agent_slug": format!("fantasma-{s}"), "action": "stop" })).await;
    assert_eq!(api.clicar(&id, "approve").await.0, StatusCode::NOT_FOUND);
    assert_eq!(api.status_da_acao(&id).await, "failed");
}

#[tokio::test]
async fn trocar_conta_vira_switch_account() {
    let api = iniciar().await;
    let s = sufixo();
    let p = format!("proj-{s}");
    api.projeto(&p).await;
    let ag = format!("cc-{s}");
    api.agente(&ag, "claude_code").await;
    let run = api.run_ativa(&ag, &p, "claude_code", None).await;
    let conta = format!("conta-{s}");
    sqlx::query("INSERT INTO painel.ai_accounts (provider, label) VALUES ('claude', $1)").bind(&conta).execute(&api.pool).await.unwrap();
    let thread = api.thread().await;

    let id = api.pendente(thread, "trocar_conta", json!({ "agent_slug": ag, "account_label": conta })).await;
    let (st, b) = api.clicar(&id, "approve").await;
    assert_eq!(st, StatusCode::OK, "{b}");
    let doc = comando_valido(&api, id_do_comando(&b)).await;
    assert_eq!(doc["kind"], "switch_account");
    assert_eq!(doc["payload"], json!({ "to_account": conta }));
    assert_eq!(doc["target"], json!({ "agent": "grok-bot-1", "run_id": run.to_string(), "tool": "claude_code" }));

    let id = api.pendente(thread, "trocar_conta", json!({ "agent_slug": ag, "account_label": format!("sem-{s}") })).await;
    assert_eq!(api.clicar(&id, "approve").await.0, StatusCode::NOT_FOUND);
    assert_eq!(api.comandos_da_thread(thread).await.len(), 1);
}

#[tokio::test]
async fn iniciar_job_colab_vira_run_colab_job_com_o_payload_do_contrato_03() {
    let api = iniciar().await;
    let s = sufixo();
    let p = format!("proj-{s}");
    api.projeto(&p).await;
    let thread = api.thread().await;

    let completo = json!({
        "project": p, "session_name": "render-lote-01", "script": "scripts/renderizar.py", "repo": "gabrielsilva-sintetica/sintetica",
        "ref": "feat/render", "runtime": "gpu-t4", "inputs": ["entrada/a.mp4", "entrada/b.mp4"], "log_path": "docs/logs/render-01.md",
        "agent_slug": "grok-bot-1", "summary": "Renderizar o lote 01 na GPU T4"
    });
    let id = api.pendente(thread, "iniciar_job_colab", completo).await;
    let (st, b) = api.clicar(&id, "approve").await;
    assert_eq!(st, StatusCode::OK, "{b}");
    let doc = comando_valido(&api, id_do_comando(&b)).await;
    assert_eq!(doc["kind"], "run_colab_job");
    // Só os campos do payload do contrato 03: `project`, `agent_slug` e `summary` não entram.
    assert_eq!(
        doc["payload"],
        json!({ "session_name": "render-lote-01", "script": "scripts/renderizar.py", "repo": "gabrielsilva-sintetica/sintetica",
            "ref": "feat/render", "runtime": "gpu-t4", "inputs": ["entrada/a.mp4", "entrada/b.mp4"], "log_path": "docs/logs/render-01.md" })
    );
    assert_eq!(doc["target"], json!({ "agent": "grok-bot-1", "tool": "colab" }));

    // Só o mínimo
    let id = api.pendente(thread, "iniciar_job_colab", json!({ "project": p, "session_name": "job-minimo", "script": "scripts/x.py" })).await;
    let (st, b) = api.clicar(&id, "approve").await;
    assert_eq!(st, StatusCode::OK, "{b}");
    let doc = comando_valido(&api, id_do_comando(&b)).await;
    assert_eq!(doc["payload"], json!({ "session_name": "job-minimo", "script": "scripts/x.py" }));

    // Projeto inexistente
    let id = api.pendente(thread, "iniciar_job_colab", json!({ "project": format!("sem-{s}"), "session_name": "job-x", "script": "s.py" })).await;
    assert_eq!(api.clicar(&id, "approve").await.0, StatusCode::NOT_FOUND);
}

#[tokio::test]
async fn delegar_cursor_vira_delegate_cursor_e_despacha_o_rascunho() {
    let api = iniciar().await;
    let s = sufixo();
    let p = format!("proj-{s}");
    api.projeto(&p).await;
    let thread = api.thread().await;
    let code = api.rascunho(&p, "claude_code").await;

    // Packet de outro projeto: recusa, nada muda.
    let id = api.pendente(thread, "delegar_cursor", json!({ "project": format!("outro-{s}"), "packet_code": code })).await;
    assert_eq!(api.clicar(&id, "approve").await.0, StatusCode::UNPROCESSABLE_ENTITY);
    let st: String = sqlx::query_scalar("SELECT status FROM painel.packets WHERE code = $1").bind(&code).fetch_one(&api.pool).await.unwrap();
    assert_eq!(st, "draft");

    let id = api.pendente(thread, "delegar_cursor", json!({ "project": p, "packet_code": code })).await;
    let (status, b) = api.clicar(&id, "approve").await;
    assert_eq!(status, StatusCode::OK, "{b}");
    let doc = comando_valido(&api, id_do_comando(&b)).await;
    assert_eq!(doc["kind"], "delegate_cursor");
    assert_eq!(doc["payload"], json!({ "packet_code": code }));
    assert_eq!(doc["target"], json!({ "agent": "grok-bot-1", "tool": "cursor_cloud" }));
    let st: String = sqlx::query_scalar("SELECT status FROM painel.packets WHERE code = $1").bind(&code).fetch_one(&api.pool).await.unwrap();
    assert_eq!(st, "dispatched", "o Grok só reivindica um packet despachado");
}

#[tokio::test]
async fn cancelar_tarefa_cancela_e_para_a_execucao_ativa() {
    let api = iniciar().await;
    let s = sufixo();
    let p = format!("proj-{s}");
    api.projeto(&p).await;
    let ag = format!("cc-{s}");
    api.agente(&ag, "claude_code").await;
    let thread = api.thread().await;

    // Tarefa com packet em rascunho e execução ativa.
    let code = api.rascunho(&p, "claude_code").await;
    let task: Uuid = sqlx::query_scalar("SELECT task_id FROM painel.packets WHERE code = $1").bind(&code).fetch_one(&api.pool).await.unwrap();
    let run = api.run_ativa(&ag, &p, "claude_code", Some(task)).await;
    let id = api.pendente(thread, "cancelar_tarefa", json!({ "task_id": task, "reason": "Mudou a prioridade" })).await;
    let (st, b) = api.clicar(&id, "approve").await;
    assert_eq!(st, StatusCode::OK, "{b}");
    let ts: String = sqlx::query_scalar("SELECT status FROM painel.tasks WHERE id = $1").bind(task).fetch_one(&api.pool).await.unwrap();
    assert_eq!(ts, "canceled");
    let pk: String = sqlx::query_scalar("SELECT status FROM painel.packets WHERE code = $1").bind(&code).fetch_one(&api.pool).await.unwrap();
    assert_eq!(pk, "canceled", "o packet não reivindicado deixa de poder ser pego");
    let stop = Uuid::parse_str(b["result"]["stop"]["command_id"].as_str().expect("comando stop")).unwrap();
    let doc = comando_valido(&api, stop).await;
    assert_eq!(doc["kind"], "stop");
    assert_eq!(doc["payload"], json!({ "reason": "Mudou a prioridade" }));
    assert_eq!(doc["target"], json!({ "agent": "grok-bot-1", "run_id": run.to_string(), "tool": "claude_code" }));

    // Cancelar de novo, tarefa concluída e tarefa inexistente
    let id = api.pendente(thread, "cancelar_tarefa", json!({ "task_id": task, "reason": "de novo" })).await;
    assert_eq!(api.clicar(&id, "approve").await.0, StatusCode::CONFLICT);
    let pronta: Uuid = sqlx::query_scalar("INSERT INTO painel.tasks (project_id, title, status) SELECT id, 'Pronta', 'done' FROM painel.projects WHERE slug = $1 RETURNING id").bind(&p).fetch_one(&api.pool).await.unwrap();
    let id = api.pendente(thread, "cancelar_tarefa", json!({ "task_id": pronta, "reason": "x" })).await;
    assert_eq!(api.clicar(&id, "approve").await.0, StatusCode::UNPROCESSABLE_ENTITY, "done -> canceled não é transição válida");
    let id = api.pendente(thread, "cancelar_tarefa", json!({ "task_id": Uuid::new_v4(), "reason": "x" })).await;
    assert_eq!(api.clicar(&id, "approve").await.0, StatusCode::NOT_FOUND);

    // Sem execução ativa: só muda o estado, sem comando.
    let solta: Uuid = sqlx::query_scalar("INSERT INTO painel.tasks (project_id, title) SELECT id, 'Solta' FROM painel.projects WHERE slug = $1 RETURNING id").bind(&p).fetch_one(&api.pool).await.unwrap();
    let id = api.pendente(thread, "cancelar_tarefa", json!({ "task_id": solta, "reason": "x" })).await;
    let (st, b) = api.clicar(&id, "approve").await;
    assert_eq!(st, StatusCode::OK, "{b}");
    assert!(b["result"].get("stop").is_none());
    assert_eq!(api.comandos_da_thread(thread).await.len(), 1);
}

#[tokio::test]
async fn arquivar_projeto_muda_o_estado_e_recusa_repetir() {
    let api = iniciar().await;
    let s = sufixo();
    let p = format!("proj-{s}");
    api.projeto(&p).await;
    let thread = api.thread().await;

    let id = api.pendente(thread, "arquivar_projeto", json!({ "project": p, "reason": "Encerrado" })).await;
    let ativo: String = sqlx::query_scalar("SELECT status FROM painel.projects WHERE slug = $1").bind(&p).fetch_one(&api.pool).await.unwrap();
    assert_eq!(ativo, "active", "nada muda antes do clique");
    let (st, b) = api.clicar(&id, "approve").await;
    assert_eq!(st, StatusCode::OK, "{b}");
    let arq: String = sqlx::query_scalar("SELECT status FROM painel.projects WHERE slug = $1").bind(&p).fetch_one(&api.pool).await.unwrap();
    assert_eq!(arq, "archived");

    let id = api.pendente(thread, "arquivar_projeto", json!({ "project": p, "reason": "de novo" })).await;
    assert_eq!(api.clicar(&id, "approve").await.0, StatusCode::CONFLICT);
    let id = api.pendente(thread, "arquivar_projeto", json!({ "project": format!("sem-{s}"), "reason": "x" })).await;
    assert_eq!(api.clicar(&id, "approve").await.0, StatusCode::NOT_FOUND);
    assert!(api.comandos_da_thread(thread).await.is_empty(), "arquivar não cria comando");
}

#[tokio::test]
async fn reject_nao_executa_nada_e_decisao_so_vale_uma_vez() {
    let api = iniciar().await;
    let s = sufixo();
    let p = format!("proj-{s}");
    api.projeto(&p).await;
    let thread = api.thread().await;

    let id = api.pendente(thread, "arquivar_projeto", json!({ "project": p, "reason": "x" })).await;
    let (st, b) = api.clicar(&id, "reject").await;
    assert_eq!(st, StatusCode::OK, "{b}");
    assert_eq!(b["status"], "rejected");
    assert_eq!(api.status_da_acao(&id).await, "rejected");
    assert_eq!(api.clicar(&id, "approve").await.0, StatusCode::CONFLICT, "depois de recusada não aprova");
    assert_eq!(api.clicar(&id, "reject").await.0, StatusCode::CONFLICT);
    let ativo: String = sqlx::query_scalar("SELECT status FROM painel.projects WHERE slug = $1").bind(&p).fetch_one(&api.pool).await.unwrap();
    assert_eq!(ativo, "active");
    assert_eq!(api.clicar(&Uuid::new_v4().to_string(), "approve").await.0, StatusCode::NOT_FOUND);
    assert_eq!(api.clicar("nao-e-uuid", "approve").await.0, StatusCode::NOT_FOUND);
}

#[tokio::test]
async fn despacho_pela_interface_gera_comando_valido_no_schema_03() {
    let api = iniciar().await;
    let s = sufixo();
    let p = format!("proj-{s}");
    api.projeto(&p).await;
    let code = api.rascunho(&p, "antigravity").await;

    let r = api.http.post(format!("{}/v1/painel/packets/{code}/dispatch", api.base)).send().await.unwrap();
    let (st, b) = corpo(r).await;
    assert_eq!(st, StatusCode::OK, "{b}");
    let cmd = Uuid::parse_str(b["command_id"].as_str().unwrap()).unwrap();
    let doc = comando_valido(&api, cmd).await;
    assert_eq!(doc["kind"], "start_task");
    assert_eq!(doc["payload"], json!({ "packet_code": code }), "o corpo do packet não vai dentro do comando");
    assert_eq!(doc["target"], json!({ "agent": "grok-bot-1", "tool": "antigravity" }));
    assert_eq!(doc["created_by"], "human");
    let req: bool = sqlx::query_scalar("SELECT requires_confirmation FROM painel.commands WHERE id = $1").bind(cmd).fetch_one(&api.pool).await.unwrap();
    assert!(!req, "o clique do usuário na interface já é a confirmação");

    let r = api.http.post(format!("{}/v1/painel/packets/{code}/dispatch", api.base)).send().await.unwrap();
    assert_eq!(r.status(), StatusCode::CONFLICT, "só despacha rascunho");
}

#[test]
fn o_schema_03_recusa_comando_fora_do_contrato() {
    // Prova de que `validar_json_comando` não é vacuoso: payload com campo a mais e ferramenta inventada falham.
    let base = json!({ "schema": "a2a.command.v1", "id": Uuid::new_v4(), "seq": 1, "created_at": Utc::now().to_rfc3339(),
        "target": { "agent": "grok-bot-1", "tool": "colab" }, "kind": "run_colab_job",
        "payload": { "session_name": "job-1", "script": "scripts/x.py" }, "created_by": "panel_agent" });
    assert!(validar_json_comando(&base).is_ok());
    let mut extra = base.clone();
    extra["payload"]["project"] = json!("painel-a2a");
    assert!(validar_json_comando(&extra).is_err(), "project não pertence ao payload de run_colab_job");
    let mut ferramenta = base.clone();
    ferramenta["target"]["tool"] = json!("grok_bot");
    assert!(validar_json_comando(&ferramenta).is_err());
    let mut vazio = base;
    vazio["kind"] = json!("send_message");
    vazio["payload"] = json!({});
    assert!(validar_json_comando(&vazio).is_err(), "send_message exige text");
}
