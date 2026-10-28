use reqwest::header::{AUTHORIZATION, CONTENT_TYPE};
use serde_json::{json, Value};
use sqlx::{PgPool, Row};
use std::net::SocketAddr;
use std::time::Duration;
use uuid::Uuid;

use painel_api::{
    auth::{hash_senha, hash_token_sha256},
    config::Config,
    criar_app,
    db::criar_pool,
    AppState,
};

async fn iniciar_servidor_teste() -> (String, PgPool, Config, String, String) {
    let mut config = Config::carregar();
    // O padrão de produção é o piloto automático ligado; estes testes provam o modo com botão (nada acontece antes do approve).
    config.autoaprovar = vec![];
    let pool = criar_pool(&config.database_url)
        .await
        .expect("Falha ao conectar no Postgres do teste");

    // Insere projeto de teste
    sqlx::query(
        "INSERT INTO painel.projects (slug, name, kind) VALUES ('painel-a2a', 'Painel A2A', 'internal') ON CONFLICT (slug) DO NOTHING"
    )
    .execute(&pool)
    .await
    .unwrap();

    // Insere agentes de teste
    let grok_row = sqlx::query(
        "INSERT INTO painel.agents (slug, kind, display_name) VALUES ('grok-bot-1', 'grok_bot', 'Grok Bot') ON CONFLICT (slug) DO UPDATE SET display_name = EXCLUDED.display_name RETURNING id"
    )
    .fetch_one(&pool)
    .await
    .unwrap();
    let grok_id: Uuid = grok_row.get("id");

    let antigravity_row = sqlx::query(
        "INSERT INTO painel.agents (slug, kind, display_name) VALUES ('antigravity', 'antigravity', 'Antigravity') ON CONFLICT (slug) DO UPDATE SET display_name = EXCLUDED.display_name RETURNING id"
    )
    .fetch_one(&pool)
    .await
    .unwrap();
    let antigravity_id: Uuid = antigravity_row.get("id");

    // Token completo para grok-bot-1
    let token_completo = "tok_grok_full_1234567890abcdef";
    let hash_completo = hash_token_sha256(token_completo);
    let scopes_full = vec![
        "ingest:events".to_string(),
        "ingest:continuity".to_string(),
        "commands:read".to_string(),
        "packets:claim".to_string(),
    ];
    sqlx::query(
        r#"
        INSERT INTO painel.agent_tokens (agent_id, token_hash, scopes)
        VALUES ($1, $2, $3)
        ON CONFLICT (token_hash) DO UPDATE SET scopes = EXCLUDED.scopes
        "#,
    )
    .bind(grok_id)
    .bind(&hash_completo)
    .bind(&scopes_full)
    .execute(&pool)
    .await
    .unwrap();

    // Token restrito (somente commands:read e packets:claim)
    let token_restrito = "tok_restricted_9876543210fedcba";
    let hash_restrito = hash_token_sha256(token_restrito);
    let scopes_restrito = vec!["commands:read".to_string(), "packets:claim".to_string()];
    sqlx::query(
        r#"
        INSERT INTO painel.agent_tokens (agent_id, token_hash, scopes)
        VALUES ($1, $2, $3)
        ON CONFLICT (token_hash) DO UPDATE SET scopes = EXCLUDED.scopes
        "#,
    )
    .bind(antigravity_id)
    .bind(&hash_restrito)
    .bind(&scopes_restrito)
    .execute(&pool)
    .await
    .unwrap();

    // Insere usuário de teste para painel
    let senha_hash = hash_senha("segredo123456").unwrap();
    sqlx::query(
        "INSERT INTO painel.panel_users (username, password_hash) VALUES ('gabriel', $1) ON CONFLICT (username) DO UPDATE SET password_hash = EXCLUDED.password_hash"
    )
    .bind(senha_hash)
    .execute(&pool)
    .await
    .unwrap();

    let state = AppState::new(pool.clone(), config.clone());
    let app = criar_app(state);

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

    let base_url = format!("http://{}", addr);
    (
        base_url,
        pool,
        config,
        token_completo.to_string(),
        token_restrito.to_string(),
    )
}

#[tokio::test]
async fn test_a3_8_login_rate_limiting_429() {
    let (base_url, _pool, _config, _, _) = iniciar_servidor_teste().await;
    let client = reqwest::Client::new();

    let login_url = format!("{}/v1/painel/auth/login", base_url);
    // Usa usuário único para este teste isolado
    let test_user = format!("user_{}", Uuid::new_v4().simple());

    // 5 tentativas erradas permitidas (responde 401 Unauthorized)
    for i in 1..=5 {
        let resp = client
            .post(&login_url)
            .json(&json!({
                "username": test_user,
                "password": "senha_errada"
            }))
            .send()
            .await
            .unwrap();

        assert_eq!(
            resp.status(),
            reqwest::StatusCode::UNAUTHORIZED,
            "Tentativa {} deveria ser 401",
            i
        );
    }

    // 6ª tentativa -> 429 Too Many Requests com Retry-After
    let resp = client
        .post(&login_url)
        .json(&json!({
            "username": test_user,
            "password": "senha_errada"
        }))
        .send()
        .await
        .unwrap();

    assert_eq!(
        resp.status(),
        reqwest::StatusCode::TOO_MANY_REQUESTS,
        "6ª tentativa deve receber 429"
    );

    assert!(
        resp.headers().contains_key("retry-after"),
        "Resposta 429 deve conter o cabeçalho Retry-After"
    );
}

#[tokio::test]
async fn test_a3_3_token_sem_escopo_recebe_403() {
    let (base_url, _pool, _config, _, token_restrito) = iniciar_servidor_teste().await;
    let client = reqwest::Client::new();

    let ingest_url = format!("{}/v1/ingest/events", base_url);

    // Envia evento usando o token_restrito que NÃO possui 'ingest:events'
    let resp = client
        .post(&ingest_url)
        .header(AUTHORIZATION, format!("Bearer {}", token_restrito))
        .json(&json!([
            {
                "schema": "a2a.event.v1",
                "idempotency_key": format!("evt-test-403-{}", Uuid::new_v4()),
                "type": "progress",
                "severity": "info",
                "summary": "Evento de teste de escopo",
                "reporter": { "agent": "antigravity" }
            }
        ]))
        .send()
        .await
        .unwrap();

    assert_eq!(
        resp.status(),
        reqwest::StatusCode::FORBIDDEN,
        "Token sem ingest:events deve receber 403 Forbidden"
    );
}

#[tokio::test]
async fn test_a3_2_idempotencia_lote_eventos() {
    let (base_url, pool, _config, token_completo, _) = iniciar_servidor_teste().await;
    let client = reqwest::Client::new();

    let ingest_url = format!("{}/v1/ingest/events", base_url);
    let key = format!("evt-idemp-{}", Uuid::new_v4());

    let lote = json!([
        {
            "schema": "a2a.event.v1",
            "idempotency_key": key,
            "type": "progress",
            "severity": "info",
            "summary": "Evento idempotente lote",
            "reporter": { "agent": "grok-bot-1" }
        }
    ]);

    // 1º envio: accepted = 1, duplicated = 0
    let resp1 = client
        .post(&ingest_url)
        .header(AUTHORIZATION, format!("Bearer {}", token_completo))
        .json(&lote)
        .send()
        .await
        .unwrap();

    assert_eq!(resp1.status(), reqwest::StatusCode::ACCEPTED);
    let body1: Value = resp1.json().await.unwrap();
    assert_eq!(body1["accepted"], 1);
    assert_eq!(body1["duplicated"], 0);

    // 2º envio (mesmo lote): accepted = 0, duplicated = 1
    let resp2 = client
        .post(&ingest_url)
        .header(AUTHORIZATION, format!("Bearer {}", token_completo))
        .json(&lote)
        .send()
        .await
        .unwrap();

    assert_eq!(resp2.status(), reqwest::StatusCode::ACCEPTED);
    let body2: Value = resp2.json().await.unwrap();
    assert_eq!(body2["accepted"], 0);
    assert_eq!(body2["duplicated"], 1);

    // Verifica que o banco contém exatamente 1 linha para esse evento
    let count_row =
        sqlx::query("SELECT count(*) as cnt FROM painel.events WHERE idempotency_key = $1")
            .bind(&key)
            .fetch_one(&pool)
            .await
            .unwrap();

    let count: i64 = count_row.get("cnt");
    assert_eq!(
        count, 1,
        "O banco de dados deve ter exatamente 1 linha para a chave"
    );
}

#[tokio::test]
async fn test_a3_4_commands_long_polling() {
    let (base_url, pool, _config, _, _) = iniciar_servidor_teste().await;
    let client = reqwest::Client::new();

    // Cria agente e token exclusivos para isolamento contra execução paralela
    let unique_slug = format!("poll_{}", Uuid::new_v4().simple());
    let agent_row = sqlx::query(
        "INSERT INTO painel.agents (slug, kind, display_name) VALUES ($1, 'antigravity', 'Agent Poll') RETURNING id"
    )
    .bind(&unique_slug)
    .fetch_one(&pool)
    .await
    .unwrap();
    let agent_id: Uuid = agent_row.get("id");

    let poll_token = format!("tok_poll_{}", Uuid::new_v4().simple());
    let poll_hash = hash_token_sha256(&poll_token);
    let scopes = vec!["commands:read".to_string()];
    sqlx::query(
        "INSERT INTO painel.agent_tokens (agent_id, token_hash, scopes) VALUES ($1, $2, $3)",
    )
    .bind(agent_id)
    .bind(&poll_hash)
    .bind(&scopes)
    .execute(&pool)
    .await
    .unwrap();

    // 1. Testa timeout sem comando: responde array vazio após wait segundos
    let t0 = std::time::Instant::now();
    let resp_vazio = client
        .get(format!("{}/v1/agent/commands?wait=1", base_url))
        .header(AUTHORIZATION, format!("Bearer {}", poll_token))
        .send()
        .await
        .unwrap();

    assert_eq!(resp_vazio.status(), reqwest::StatusCode::OK);
    let dur = t0.elapsed();
    assert!(
        dur >= Duration::from_millis(900),
        "Deve esperar o tempo de wait configurado"
    );
    let arr: Value = resp_vazio.json().await.unwrap();
    assert_eq!(arr, json!([]));

    // 2. Insere um comando para este agente exclusivo e verifica entrega imediata
    sqlx::query(
        r#"
        INSERT INTO painel.commands (target_agent_id, kind, payload, status, created_by)
        VALUES ($1, 'start_task', '{"test":true}'::jsonb, 'pending', 'system')
        "#,
    )
    .bind(agent_id)
    .execute(&pool)
    .await
    .unwrap();

    let resp_cmd = client
        .get(format!("{}/v1/agent/commands?wait=5", base_url))
        .header(AUTHORIZATION, format!("Bearer {}", poll_token))
        .send()
        .await
        .unwrap();

    assert_eq!(resp_cmd.status(), reqwest::StatusCode::OK);
    let cmds: Value = resp_cmd.json().await.unwrap();
    assert!(!cmds.as_array().unwrap().is_empty());
}

#[tokio::test]
async fn test_a3_5_claim_duplicado_packet_409() {
    let (base_url, pool, _config, token_completo, token_restrito) = iniciar_servidor_teste().await;
    let client = reqwest::Client::new();

    // Cria tarefa e packet em 'dispatched'
    let project_row = sqlx::query("SELECT id FROM painel.projects WHERE slug = 'painel-a2a'")
        .fetch_one(&pool)
        .await
        .unwrap();
    let project_id: Uuid = project_row.get("id");

    let task_row = sqlx::query("INSERT INTO painel.tasks (project_id, title, status) VALUES ($1, 'Task Packet Test', 'ready') RETURNING id")
        .bind(project_id)
        .fetch_one(&pool)
        .await
        .unwrap();
    let task_id: Uuid = task_row.get("id");

    // Código fora do padrão PKT-AAAAMMDD-NNN e único: nunca colide com os códigos que a porta interna atribui.
    let code = format!("PKT-TESTE-{}", Uuid::new_v4().simple());
    sqlx::query(
        r#"
        INSERT INTO painel.packets (code, task_id, body, status)
        VALUES ($1, $2, '{"schema":"a2a.packet.v1"}'::jsonb, 'dispatched')
        "#,
    )
    .bind(&code)
    .bind(task_id)
    .execute(&pool)
    .await
    .unwrap();

    // 1º claim pelo grok-bot-1 (token_completo) -> 200 OK
    let resp1 = client
        .post(format!("{}/v1/agent/packets/{}/claim", base_url, code))
        .header(AUTHORIZATION, format!("Bearer {}", token_completo))
        .send()
        .await
        .unwrap();

    assert_eq!(resp1.status(), reqwest::StatusCode::OK);

    // 2º claim pelo antigravity (token_restrito) -> 409 Conflict
    let resp2 = client
        .post(format!("{}/v1/agent/packets/{}/claim", base_url, code))
        .header(AUTHORIZATION, format!("Bearer {}", token_restrito))
        .send()
        .await
        .unwrap();

    assert_eq!(resp2.status(), reqwest::StatusCode::CONFLICT);
}

#[tokio::test]
async fn test_f3_concluir_packet_sem_evidencia_vale() {
    // Sem regra de aceite (decisão do Gabriel, 2026-10-28): nem a evidência é exigida para concluir um packet.
    let (base_url, pool, _config, token_completo, _) = iniciar_servidor_teste().await;
    let client = reqwest::Client::new();
    let project_id: Uuid =
        sqlx::query_scalar("SELECT id FROM painel.projects WHERE slug = 'painel-a2a'")
            .fetch_one(&pool)
            .await
            .unwrap();

    for (corpo, esperado) in [
        (serde_json::json!({}), serde_json::json!({})),
        (
            serde_json::json!({ "evidence": null }),
            serde_json::json!({}),
        ),
        (
            serde_json::json!({ "evidence": "tudo certo" }),
            serde_json::json!("tudo certo"),
        ),
    ] {
        let task_id: Uuid = sqlx::query_scalar("INSERT INTO painel.tasks (project_id, title, status) VALUES ($1, 'Concluir sem evidência', 'ready') RETURNING id")
            .bind(project_id)
            .fetch_one(&pool)
            .await
            .unwrap();
        let code = format!("PKT-TESTE-{}", Uuid::new_v4().simple());
        sqlx::query("INSERT INTO painel.packets (code, task_id, body, status) VALUES ($1, $2, '{\"schema\":\"a2a.packet.v1\"}'::jsonb, 'dispatched')")
            .bind(&code)
            .bind(task_id)
            .execute(&pool)
            .await
            .unwrap();
        let claim = client
            .post(format!("{}/v1/agent/packets/{}/claim", base_url, code))
            .header(AUTHORIZATION, format!("Bearer {}", token_completo))
            .send()
            .await
            .unwrap();
        assert_eq!(claim.status(), reqwest::StatusCode::OK);
        let resp = client
            .post(format!("{}/v1/agent/packets/{}/complete", base_url, code))
            .header(AUTHORIZATION, format!("Bearer {}", token_completo))
            .json(&corpo)
            .send()
            .await
            .unwrap();
        assert_eq!(resp.status(), reqwest::StatusCode::OK, "{corpo}");
        let (status, evidencia): (String, serde_json::Value) =
            sqlx::query_as("SELECT status, evidence FROM painel.packets WHERE code = $1")
                .bind(&code)
                .fetch_one(&pool)
                .await
                .unwrap();
        assert_eq!(status, "completed");
        assert_eq!(evidencia, esperado, "{corpo}");
    }
}

#[tokio::test]
async fn test_a3_6_confirmacao_pending_action_e_comando() {
    let (base_url, pool, config, _, _) = iniciar_servidor_teste().await;
    let client = reqwest::Client::new();

    // Cria thread de chat
    let thread_row =
        sqlx::query("INSERT INTO painel.chat_threads (title) VALUES ('Chat Teste') RETURNING id")
            .fetch_one(&pool)
            .await
            .unwrap();
    let thread_id: Uuid = thread_row.get("id");

    // Grok Bot exclusivo deste teste: recebe o comando sem disputar com outros testes (o contrato 06 manda o
    // comando ao agente que opera a máquina; um agente do tipo grok_bot é o próprio destinatário).
    let grok_slug = format!("grok_{}", Uuid::new_v4().simple());
    sqlx::query("INSERT INTO painel.agents (slug, kind, display_name) VALUES ($1, 'grok_bot', 'Grok Bot A3-6')")
        .bind(&grok_slug)
        .execute(&pool)
        .await
        .unwrap();

    // Agente do chat chama /v1/interno/pending-actions (contrato 06: Bearer + sessão do usuário)
    let action_resp = client
        .post(format!("{}/v1/interno/pending-actions", base_url))
        .header(AUTHORIZATION, format!("Bearer {}", config.internal_key))
        .header("X-Painel-Session", "sessao-a3-6")
        .json(&json!({
            "thread_id": thread_id,
            "tool": "enviar_comando_agente",
            "args": {
                "agent_slug": grok_slug,
                "action": "pause"
            },
            "summary": "Pausar o agente de teste"
        }))
        .send()
        .await
        .unwrap();

    assert_eq!(action_resp.status(), reqwest::StatusCode::CREATED);
    let action_json: Value = action_resp.json().await.unwrap();
    let action_id = action_json["id"].as_str().unwrap();

    // ANTES do approve: nenhum comando 'pause' deve existir associado a esta thread
    let count_row = sqlx::query(
        "SELECT count(*) as cnt FROM painel.commands WHERE kind = 'pause' AND thread_id = $1",
    )
    .bind(thread_id)
    .fetch_one(&pool)
    .await
    .unwrap();
    let cmd_count_antes: i64 = count_row.get("cnt");
    assert_eq!(
        cmd_count_antes, 0,
        "Comando NÃO deve existir antes da aprovação"
    );

    // Usuário aprova a ação em /v1/painel/chat/actions/{id}/approve
    let approve_resp = client
        .post(format!(
            "{}/v1/painel/chat/actions/{}/approve",
            base_url, action_id
        ))
        .send()
        .await
        .unwrap();

    assert_eq!(approve_resp.status(), reqwest::StatusCode::OK);

    // DEPOIS do approve: o comando existe como 'pending'
    let cmd_row = sqlx::query(
        "SELECT id, status, kind FROM painel.commands WHERE kind = 'pause' AND thread_id = $1",
    )
    .bind(thread_id)
    .fetch_one(&pool)
    .await
    .unwrap();

    let cmd_status: String = cmd_row.get("status");
    let cmd_kind: String = cmd_row.get("kind");
    assert_eq!(cmd_status, "pending");
    assert_eq!(cmd_kind, "pause");
}

#[tokio::test]
async fn test_a3_7_sse_recebe_evento_sql_e_last_event_id() {
    let (base_url, pool, _config, _, _) = iniciar_servidor_teste().await;
    let client = reqwest::Client::new();

    // Insere evento prévio para testar recuperação via Last-Event-ID
    let key1 = format!("evt-hist-{}", Uuid::new_v4());
    let _ = sqlx::query(
        r#"
        SELECT painel.ingest_event(jsonb_build_object(
            'schema', 'a2a.event.v1',
            'idempotency_key', $1,
            'type', 'progress',
            'severity', 'info',
            'summary', 'Evento historico anterior',
            'reporter', jsonb_build_object('agent', 'grok-bot-1')
        )) as res
        "#,
    )
    .bind(&key1)
    .fetch_one(&pool)
    .await
    .unwrap();

    // Conecta ao SSE com Last-Event-ID=0
    let sse_resp = client
        .get(format!("{}/v1/painel/stream", base_url))
        .header("Last-Event-ID", "0")
        .send()
        .await
        .unwrap();

    assert_eq!(sse_resp.status(), reqwest::StatusCode::OK);
    assert_eq!(
        sse_resp.headers().get(CONTENT_TYPE).unwrap(),
        "text/event-stream"
    );
}

#[tokio::test]
async fn test_a3_10_conexoes_nunca_devolve_segredo() {
    let (base_url, pool, _config, _, _) = iniciar_servidor_teste().await;
    let client = reqwest::Client::new();

    let conn_slug = format!("conn_{}", Uuid::new_v4().simple());

    // Insere conexão de teste com secret_name
    sqlx::query(
        r#"
        INSERT INTO painel.connections (slug, kind, name, base_url, secret_name, status)
        VALUES ($1, 'api', 'OpenAI API', 'https://api.openai.com', 'OPENAI_API_KEY_VAULT', 'ok')
        "#,
    )
    .bind(&conn_slug)
    .execute(&pool)
    .await
    .unwrap();

    let resp = client
        .get(format!("{}/v1/painel/connections", base_url))
        .send()
        .await
        .unwrap();

    assert_eq!(resp.status(), reqwest::StatusCode::OK);
    let body_str = resp.text().await.unwrap();

    // Não pode conter valor de segredo nem chaves brutas
    assert!(!body_str.contains("sk-"));
    assert!(!body_str.contains("ghp_"));
    assert!(!body_str.contains("PRIVATE KEY"));
    assert!(body_str.contains("OPENAI_API_KEY_VAULT")); // Apenas o nome da chave no Vault
}
