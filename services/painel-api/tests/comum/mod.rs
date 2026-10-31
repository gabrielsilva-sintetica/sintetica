//! Apoio comum dos testes da porta interna e do chat: servidor da API em porta livre, fixtures com sufixo único,
//! cliente das rotas `/v1/interno/*` e a validação de comando no schema do contrato 03.
//! Banco: Postgres 16 com as migrations reais de `supabase/migrations/` (ver `PAINEL_DATABASE_URL`).
#![allow(dead_code)]
use chrono::{DateTime, Utc};
use reqwest::StatusCode;
use serde_json::{json, Value};
use sqlx::{postgres::PgPoolOptions, PgPool, Row};
use std::net::SocketAddr;
use std::time::Duration;
use uuid::Uuid;

use a2a_core::validar_json_comando;
use painel_api::{
    config::{Config, DriveEnv},
    criar_app, AppState,
};

/// Todo teste segura a leitura; o teste do `state` (que depende de listas curtas e globais) pede a escrita e roda sozinho.
static GLOBAL: tokio::sync::RwLock<()> = tokio::sync::RwLock::const_new(());

enum Trava {
    #[allow(dead_code)]
    Leitura(tokio::sync::RwLockReadGuard<'static, ()>),
    #[allow(dead_code)]
    Exclusiva(tokio::sync::RwLockWriteGuard<'static, ()>),
}

pub struct Api {
    pub base: String,
    pub key: String,
    pub pool: PgPool,
    /// O estado da API em teste (para chamar o que o agendador chama, como `rotas::propostas::acordar`).
    pub state: AppState,
    pub http: reqwest::Client,
    _trava: Trava,
}

pub async fn iniciar() -> Api {
    montar(Trava::Leitura(GLOBAL.read().await), Opcoes::default()).await
}

pub async fn iniciar_exclusivo() -> Api {
    montar(Trava::Exclusiva(GLOBAL.write().await), Opcoes::default()).await
}

/// Ajustes de uma API de teste. O que não for dito segue o padrão de produção, exceto o piloto automático (desligado:
/// os testes partem do botão e ligam o piloto só quando pedem) e o Drive (sem credencial: nunca lê o ambiente da máquina).
#[derive(Default)]
pub struct Opcoes {
    pub agente_url: Option<String>,
    /// (endereço do GitHub falso, token de leitura)
    pub github: Option<(String, Option<String>)>,
    pub autoaprovar: Option<Vec<String>>,
    /// `PAINEL_REPOS_PERMITIDOS`; sem isso vale o padrão (`*`).
    pub repos: Option<Vec<String>>,
    pub drive: Option<DriveEnv>,
    /// Rádio: Gemini e Storage falsos. Sem isso o rádio roda sem IA e sem áudio.
    pub radio: Option<painel_api::config::RadioEnv>,
}

/// API com o serviço do agente (falso) em `agente_url`.
pub async fn iniciar_com_agente(agente_url: &str) -> Api {
    iniciar_com(Opcoes {
        agente_url: Some(agente_url.to_string()),
        ..Default::default()
    })
    .await
}

/// API com um GitHub falso em `github_url` (e, se `token` for `Some`, o token de leitura configurado).
pub async fn iniciar_com_github(github_url: &str, token: Option<&str>) -> Api {
    iniciar_com(Opcoes {
        github: Some((github_url.to_string(), token.map(String::from))),
        ..Default::default()
    })
    .await
}

/// API com o piloto automático ligado para as ferramentas de `autoaprovar` (`*` = todas).
pub async fn iniciar_com_autoaprovar(autoaprovar: &[&str]) -> Api {
    iniciar_com(Opcoes {
        autoaprovar: Some(autoaprovar.iter().map(|s| s.to_string()).collect()),
        ..Default::default()
    })
    .await
}

/// API com um Google Drive falso (credenciais de mentira, endereços do servidor falso). `root`: pasta padrão.
pub async fn iniciar_com_drive(drive_url: &str, root: Option<&str>, autoaprovar: &[&str]) -> Api {
    let drive = DriveEnv {
        client_id: Some("client-de-teste".into()),
        client_secret: Some("segredo-de-teste".into()),
        refresh_token: Some("refresh-de-teste".into()),
        root_folder_id: root.map(String::from),
        token_url: Some(format!("{drive_url}/oauth/token")),
        api_base_url: Some(format!("{drive_url}/drive/v3")),
        upload_base_url: Some(format!("{drive_url}/upload/drive/v3")),
    };
    iniciar_com(Opcoes {
        drive: Some(drive),
        autoaprovar: Some(autoaprovar.iter().map(|s| s.to_string()).collect()),
        ..Default::default()
    })
    .await
}

pub async fn iniciar_com(o: Opcoes) -> Api {
    montar(Trava::Leitura(GLOBAL.read().await), o).await
}

async fn montar(trava: Trava, o: Opcoes) -> Api {
    let mut config = Config::carregar();
    // O padrão de produção é o piloto automático ligado; os testes partem do botão e ligam o piloto só quando pedem.
    config.autoaprovar = o.autoaprovar.unwrap_or_default();
    config.internal_key = format!("k-{}", Uuid::new_v4().simple());
    config.agente_url = o.agente_url;
    if let Some((url, token)) = o.github {
        config.github_api_url = url;
        config.github_read_token = token;
    }
    if let Some(r) = o.repos {
        config.repos_permitidos = r;
    }
    config.drive = o.drive.unwrap_or_default();
    config.radio = o.radio.unwrap_or_default();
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
    let state = AppState::new(pool.clone(), config);
    let app = criar_app(state.clone());
    let listener = tokio::net::TcpListener::bind("127.0.0.1:0").await.unwrap();
    let addr = listener.local_addr().unwrap();
    tokio::spawn(async move {
        axum::serve(
            listener,
            app.into_make_service_with_connect_info::<SocketAddr>(),
        )
        .await
        .unwrap();
    });
    Api {
        base: format!("http://{addr}"),
        key,
        pool,
        state,
        http: reqwest::Client::new(),
        _trava: trava,
    }
}

pub async fn corpo(r: reqwest::Response) -> (StatusCode, Value) {
    let st = r.status();
    let txt = r.text().await.unwrap_or_default();
    (st, serde_json::from_str(&txt).unwrap_or(Value::Null))
}

impl Api {
    pub fn interno(&self, m: reqwest::Method, rota: &str) -> reqwest::RequestBuilder {
        self.http
            .request(m, format!("{}/v1/interno/{rota}", self.base))
            .bearer_auth(&self.key)
            .header("X-Painel-Session", "sessao-de-teste-0001")
    }

    pub async fn get(&self, rota: &str) -> (StatusCode, Value) {
        corpo(
            self.interno(reqwest::Method::GET, rota)
                .send()
                .await
                .unwrap(),
        )
        .await
    }

    pub async fn post(&self, rota: &str, body: Value, idem: Option<&str>) -> (StatusCode, Value) {
        let mut rb = self.interno(reqwest::Method::POST, rota).json(&body);
        if let Some(k) = idem {
            rb = rb.header("Idempotency-Key", k);
        }
        corpo(rb.send().await.unwrap()).await
    }

    /// Clique do usuário no navegador (`approve` ou `reject`).
    pub async fn clicar(&self, id: &str, acao: &str) -> (StatusCode, Value) {
        let r = self
            .http
            .post(format!("{}/v1/painel/chat/actions/{id}/{acao}", self.base))
            .send()
            .await
            .unwrap();
        corpo(r).await
    }

    pub async fn projeto(&self, slug: &str) -> Uuid {
        sqlx::query_scalar("INSERT INTO painel.projects (slug, name, kind) VALUES ($1, $1, 'internal') RETURNING id")
            .bind(slug)
            .fetch_one(&self.pool)
            .await
            .unwrap()
    }

    pub async fn agente(&self, slug: &str, kind: &str) -> Uuid {
        sqlx::query_scalar(
            "INSERT INTO painel.agents (slug, kind, display_name) VALUES ($1, $2, $1) RETURNING id",
        )
        .bind(slug)
        .bind(kind)
        .fetch_one(&self.pool)
        .await
        .unwrap()
    }

    pub async fn thread(&self) -> Uuid {
        sqlx::query_scalar(
            "INSERT INTO painel.chat_threads (title) VALUES ('Conversa de teste') RETURNING id",
        )
        .fetch_one(&self.pool)
        .await
        .unwrap()
    }

    /// Evento pela mesma função SQL que o Grok usa (`painel.ingest_event`).
    pub async fn evento(&self, ev: Value) -> Value {
        sqlx::query_scalar("SELECT painel.ingest_event($1::jsonb)")
            .bind(ev)
            .fetch_one(&self.pool)
            .await
            .unwrap()
    }

    /// Abre uma execução (`run_started`) do agente observado. Devolve o id da execução.
    pub async fn run_ativa(
        &self,
        agente: &str,
        projeto: &str,
        tool: &str,
        task: Option<Uuid>,
    ) -> Uuid {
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

    pub async fn run_encerrada(&self, agente: &str, projeto: &str, tool: &str) -> Uuid {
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
    pub async fn rascunho(&self, projeto: &str, tool: &str) -> String {
        let (st, b) = self.post("packets", json!({ "schema": "a2a.packet.v1", "status": "draft", "packet": packet(projeto, tool) }), None).await;
        assert_eq!(st, StatusCode::CREATED, "rascunho: {b}");
        b["code"].as_str().unwrap().to_string()
    }

    /// Cria uma `pending_action` e devolve o id.
    pub async fn pendente(&self, thread: Uuid, tool: &str, args: Value) -> String {
        let (st, b) = self.post("pending-actions", json!({ "thread_id": thread, "tool": tool, "args": args, "summary": "Confirmar teste" }), None).await;
        assert_eq!(st, StatusCode::CREATED, "pending: {b}");
        b["id"].as_str().unwrap().to_string()
    }

    pub async fn status_da_acao(&self, id: &str) -> String {
        let (_, b) = self.get(&format!("pending-actions/{id}")).await;
        b["status"].as_str().unwrap_or("?").to_string()
    }

    pub async fn comandos_da_thread(&self, thread: Uuid) -> Vec<Uuid> {
        sqlx::query_scalar("SELECT id FROM painel.commands WHERE thread_id = $1 ORDER BY seq")
            .bind(thread)
            .fetch_all(&self.pool)
            .await
            .unwrap()
    }
}

pub fn sufixo() -> String {
    Uuid::new_v4().simple().to_string()[..10].to_string()
}

pub fn packet(projeto: &str, tool: &str) -> Value {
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
pub async fn comando_valido(api: &Api, id: Uuid) -> Value {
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
    validar_json_comando(&doc)
        .unwrap_or_else(|e| panic!("o comando gerado não valida no schema 03: {e}\n{doc}"));
    doc
}

pub fn id_do_comando(b: &Value) -> Uuid {
    Uuid::parse_str(
        b["result"]["command_id"]
            .as_str()
            .unwrap_or_else(|| panic!("sem command_id em {b}")),
    )
    .unwrap()
}
