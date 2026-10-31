//! PARTE 4 (F3): formatos que as telas da F2 esperam de `/v1/painel/*`: custo agrupado, conexões com o resultado da
//! última verificação, continuidade com `project_slug`, jobs do Colab com `requested_by` e `repo_log_path`, tarefas com
//! `assignee_slug`/`tags`/`acceptance`, comandos pendentes e o `move` com piloto automático.
mod comum;

use reqwest::StatusCode as Status;
use serde_json::{json, Value};
use uuid::Uuid;

async fn painel_get(api: &comum::Api, rota: &str) -> (Status, Value) {
    comum::corpo(
        api.http
            .get(format!("{}/v1/painel/{rota}", api.base))
            .send()
            .await
            .unwrap(),
    )
    .await
}

async fn painel_post(api: &comum::Api, rota: &str, corpo: Value) -> (Status, Value) {
    comum::corpo(
        api.http
            .post(format!("{}/v1/painel/{rota}", api.base))
            .json(&corpo)
            .send()
            .await
            .unwrap(),
    )
    .await
}

fn numero(v: &Value) -> f64 {
    v.as_f64()
        .or_else(|| v.as_str().and_then(|s| s.parse().ok()))
        .unwrap_or_else(|| panic!("não é número: {v}"))
}

// ---------------------------------------------------------------- 1) custo agrupado
#[tokio::test]
async fn usage_devolve_total_e_grupos_por_camada_modelo_e_dia() {
    let api = comum::iniciar().await;
    let modelo = format!("modelo-teste-{}", comum::sufixo());
    for (camada, entrada, saida, cache, custo) in [
        ("worker", 100, 10, 50, 0.25),
        ("worker", 200, 20, 0, 0.5),
        ("manager", 300, 30, 100, 1.0),
    ] {
        sqlx::query("INSERT INTO painel.llm_usage (layer, model, input_tokens, output_tokens, cache_read_tokens, cost_usd, request_id) VALUES ($1, $2, $3, $4, $5, $6::numeric, $7)")
            .bind(camada)
            .bind(&modelo)
            .bind(entrada)
            .bind(saida)
            .bind(cache)
            .bind(custo)
            .bind(format!("req-{}", Uuid::new_v4()))
            .execute(&api.pool)
            .await
            .unwrap();
    }

    // por modelo: exatamente os 3 registros
    let (st, v) = painel_get(&api, "usage?group=model&period=all").await;
    assert_eq!(st, Status::OK, "{v}");
    let g = v["groups"]
        .as_array()
        .unwrap()
        .iter()
        .find(|g| g["key"] == modelo.as_str())
        .expect("grupo do modelo");
    assert_eq!(g["calls"], 3);
    assert!((numero(&g["cost_usd"]) - 1.75).abs() < 1e-9, "{g}");
    assert_eq!(g["input_tokens"], 600);
    assert_eq!(g["output_tokens"], 60);
    assert_eq!(g["cache_read_tokens"], 150);
    // o total cobre pelo menos esses registros e traz os campos da tela
    assert!(v["total"]["calls"].as_i64().unwrap() >= 3);
    assert!(numero(&v["total"]["cost_usd"]) >= 1.75);
    // campos antigos continuam na raiz
    for campo in [
        "total_cost_usd",
        "input_tokens",
        "output_tokens",
        "cache_read_tokens",
    ] {
        assert!(!v[campo].is_null(), "{campo} continua na raiz: {v}");
    }

    // por camada: as duas camadas aparecem, com chamadas somadas
    let (_, v) = painel_get(&api, "usage?group=layer").await;
    let chaves: Vec<&str> = v["groups"]
        .as_array()
        .unwrap()
        .iter()
        .map(|g| g["key"].as_str().unwrap())
        .collect();
    assert!(
        chaves.contains(&"worker") && chaves.contains(&"manager"),
        "{chaves:?}"
    );
    let worker = v["groups"]
        .as_array()
        .unwrap()
        .iter()
        .find(|g| g["key"] == "worker")
        .unwrap();
    assert!(worker["calls"].as_i64().unwrap() >= 2);

    // por dia (São Paulo): o dia de hoje tem pelo menos os 3
    let hoje = (chrono::Utc::now() - chrono::Duration::hours(3))
        .format("%Y-%m-%d")
        .to_string();
    let (_, v) = painel_get(&api, "usage?group=day&period=7d").await;
    let dia = v["groups"]
        .as_array()
        .unwrap()
        .iter()
        .find(|g| g["key"] == hoje.as_str())
        .unwrap_or_else(|| panic!("dia {hoje} em {v}"));
    assert!(dia["calls"].as_i64().unwrap() >= 3);

    // sem group: total e `groups` vazio
    let (st, v) = painel_get(&api, "usage").await;
    assert_eq!(st, Status::OK);
    assert_eq!(v["groups"], json!([]));
    assert!(v["total"]["calls"].as_i64().unwrap() >= 3);

    // períodos fora do intervalo e formatos inválidos
    let (_, v) = painel_get(&api, "usage?group=model&period=2020-01-01..2020-01-02").await;
    assert_eq!(v["groups"], json!([]));
    assert_eq!(v["total"]["calls"], 0);
    assert_eq!(
        painel_get(&api, "usage?group=cor").await.0,
        Status::UNPROCESSABLE_ENTITY
    );
    assert_eq!(
        painel_get(&api, "usage?period=ontem").await.0,
        Status::UNPROCESSABLE_ENTITY
    );
    assert_eq!(
        painel_get(&api, "usage?from=amanha").await.0,
        Status::UNPROCESSABLE_ENTITY
    );
}

// ---------------------------------------------------------------- 2) conexões (lista e check) com o resultado
#[tokio::test]
async fn conexoes_listam_e_o_check_devolvem_o_ultimo_resultado() {
    let api = comum::iniciar().await;
    let slug = format!("tela-{}", comum::sufixo());
    sqlx::query("INSERT INTO painel.connections (slug, kind, name, base_url) VALUES ($1, 'mcp', 'Conexão da tela', 'mcp://local')").bind(&slug).execute(&api.pool).await.unwrap();

    let (st, r) = painel_post(&api, &format!("connections/{slug}/check"), json!({})).await;
    assert_eq!(st, Status::OK, "{r}");
    assert_eq!(r["status"], "unknown");
    assert!(r["last_check_at"].is_string());
    assert_eq!(r["last_check_result"]["checked_by"], "painel-api");
    assert!(r["last_check_result"]["message"]
        .as_str()
        .unwrap()
        .contains("MCP"));

    let (_, lista) = painel_get(&api, "connections").await;
    let c = lista
        .as_array()
        .unwrap()
        .iter()
        .find(|c| c["slug"] == slug.as_str())
        .unwrap();
    assert_eq!(c["status"], "unknown");
    assert!(c["last_check_at"].is_string());
    assert_eq!(c["last_check_result"]["probe"], "nenhuma");
}

// ---------------------------------------------------------------- 3) continuidade
#[tokio::test]
async fn continuidade_traz_project_slug_na_lista_e_content_md_no_detalhe() {
    let api = comum::iniciar().await;
    let slug = format!("cont-{}", comum::sufixo());
    let projeto = api.projeto(&slug).await;
    let sfx = comum::sufixo();
    let com_projeto: Uuid = sqlx::query_scalar(
        "INSERT INTO painel.continuity_docs (project_id, repo, path, kind, content_hash, content_md) VALUES ($1, 'gabrielsilva-sintetica/sintetica', $2, 'execution_md', $3, '# Execução de teste\nTexto.') RETURNING id",
    )
    .bind(projeto)
    .bind(format!("docs/{sfx}.md"))
    .bind(format!("hash-{sfx}"))
    .fetch_one(&api.pool)
    .await
    .unwrap();
    let sem_projeto: Uuid = sqlx::query_scalar(
        "INSERT INTO painel.continuity_docs (repo, path, kind, content_hash, content_md) VALUES ('gabrielsilva-sintetica/sintetica', $1, 'log', $2, 'solto') RETURNING id",
    )
    .bind(format!("docs/solto-{sfx}.md"))
    .bind(format!("hash-solto-{sfx}"))
    .fetch_one(&api.pool)
    .await
    .unwrap();

    let (st, lista) = painel_get(&api, "continuity").await;
    assert_eq!(st, Status::OK);
    let a = lista
        .as_array()
        .unwrap()
        .iter()
        .find(|d| d["id"] == com_projeto.to_string())
        .expect("documento na lista");
    assert_eq!(a["project_slug"], slug.as_str());
    let b = lista
        .as_array()
        .unwrap()
        .iter()
        .find(|d| d["id"] == sem_projeto.to_string())
        .expect("documento solto na lista");
    assert!(b["project_slug"].is_null());

    let (st, d) = painel_get(&api, &format!("continuity/{com_projeto}")).await;
    assert_eq!(st, Status::OK);
    assert_eq!(d["content_md"], "# Execução de teste\nTexto.");
    assert_eq!(d["project_slug"], slug.as_str());
}

// ---------------------------------------------------------------- 4) Colab
#[tokio::test]
async fn colab_jobs_trazem_requested_by_e_repo_log_path() {
    let api = comum::iniciar().await;
    let sfx = comum::sufixo();
    let agente = format!("agente-colab-{sfx}");
    let agente_id = api.agente(&agente, "claude_code").await;
    let com: Uuid = sqlx::query_scalar(
        "INSERT INTO painel.colab_jobs (requested_by_agent, session_name, runtime, repo_log_path) VALUES ($1, $2, 'gpu-t4', $3) RETURNING id",
    )
    .bind(agente_id)
    .bind(format!("job-{sfx}"))
    .bind(format!("docs/logs/{sfx}.md"))
    .fetch_one(&api.pool)
    .await
    .unwrap();
    let sem: Uuid =
        sqlx::query_scalar("INSERT INTO painel.colab_jobs (session_name) VALUES ($1) RETURNING id")
            .bind(format!("job-solto-{sfx}"))
            .fetch_one(&api.pool)
            .await
            .unwrap();

    let (st, lista) = painel_get(&api, "colab/jobs").await;
    assert_eq!(st, Status::OK);
    let a = lista
        .as_array()
        .unwrap()
        .iter()
        .find(|j| j["id"] == com.to_string())
        .expect("job na lista");
    assert_eq!(a["requested_by"], agente.as_str());
    assert_eq!(a["repo_log_path"], format!("docs/logs/{sfx}.md"));
    assert_eq!(a["runtime"], "gpu-t4");
    let b = lista
        .as_array()
        .unwrap()
        .iter()
        .find(|j| j["id"] == sem.to_string())
        .unwrap();
    assert!(b["requested_by"].is_null() && b["repo_log_path"].is_null());

    let (_, d) = painel_get(&api, &format!("colab/jobs/{com}")).await;
    assert_eq!(d["requested_by"], agente.as_str());
    assert_eq!(d["repo_log_path"], format!("docs/logs/{sfx}.md"));
}

// ---------------------------------------------------------------- 5) tarefas
#[tokio::test]
async fn tarefas_trazem_assignee_slug_tags_e_acceptance() {
    let api = comum::iniciar().await;
    let sfx = comum::sufixo();
    let proj = format!("tar-{sfx}");
    let projeto = api.projeto(&proj).await;
    let agente = format!("dono-{sfx}");
    let agente_id = api.agente(&agente, "claude_code").await;
    let acceptance = json!([{ "id": "A-1", "check": "testes passam", "verify": "command", "command": "cargo test" }]);
    let id: Uuid = sqlx::query_scalar(
        "INSERT INTO painel.tasks (project_id, title, assignee_agent_id, tags, acceptance) VALUES ($1, 'Tarefa da tela', $2, ARRAY['backend','urgente'], $3) RETURNING id",
    )
    .bind(projeto)
    .bind(agente_id)
    .bind(&acceptance)
    .fetch_one(&api.pool)
    .await
    .unwrap();
    let sem_dono: Uuid = sqlx::query_scalar(
        "INSERT INTO painel.tasks (project_id, title) VALUES ($1, 'Sem dono') RETURNING id",
    )
    .bind(projeto)
    .fetch_one(&api.pool)
    .await
    .unwrap();

    let (st, lista) = painel_get(&api, &format!("tasks?project={proj}")).await;
    assert_eq!(st, Status::OK);
    let t = lista
        .as_array()
        .unwrap()
        .iter()
        .find(|t| t["id"] == id.to_string())
        .unwrap();
    assert_eq!(t["assignee_slug"], agente.as_str());
    assert_eq!(t["tags"], json!(["backend", "urgente"]));
    assert_eq!(t["acceptance"], acceptance);
    assert_eq!(
        t["project_slug"],
        proj.as_str(),
        "campos que já existiam continuam"
    );
    let s = lista
        .as_array()
        .unwrap()
        .iter()
        .find(|t| t["id"] == sem_dono.to_string())
        .unwrap();
    assert!(s["assignee_slug"].is_null());
    assert_eq!(s["tags"], json!([]));
    assert_eq!(s["acceptance"], json!([]));

    let (_, d) = painel_get(&api, &format!("tasks/{id}")).await;
    assert_eq!(d["assignee_slug"], agente.as_str());
    assert_eq!(d["tags"], json!(["backend", "urgente"]));
}

// ---------------------------------------------------------------- 6) comandos pendentes
#[tokio::test]
async fn comandos_pendentes_listam_so_os_que_aguardam_confirmacao() {
    let api = comum::iniciar().await;
    let sfx = comum::sufixo();
    let agente = format!("alvo-{sfx}");
    let agente_id = api.agente(&agente, "grok_bot").await;
    let inserir = |status: &'static str| {
        let pool = api.pool.clone();
        async move {
            sqlx::query_scalar::<_, Uuid>(
                "INSERT INTO painel.commands (target_agent_id, kind, payload, status, created_by) VALUES ($1, 'send_message', '{\"text\":\"oi\"}'::jsonb, $2, 'panel_agent') RETURNING id",
            )
            .bind(agente_id)
            .bind(status)
            .fetch_one(&pool)
            .await
            .unwrap()
        }
    };
    let aguardando = inserir("awaiting_confirmation").await;
    let andamento = inserir("pending").await;

    let (st, lista) = painel_get(&api, "commands/pending").await;
    assert_eq!(st, Status::OK, "{lista}");
    let ids: Vec<&str> = lista
        .as_array()
        .unwrap()
        .iter()
        .map(|c| c["id"].as_str().unwrap())
        .collect();
    assert!(ids.contains(&aguardando.to_string().as_str()));
    assert!(
        !ids.contains(&andamento.to_string().as_str()),
        "só awaiting_confirmation"
    );
    let c = lista
        .as_array()
        .unwrap()
        .iter()
        .find(|c| c["id"] == aguardando.to_string())
        .unwrap();
    assert_eq!(c["status"], "awaiting_confirmation");
    assert_eq!(c["target_agent_slug"], agente.as_str());
    assert_eq!(c["kind"], "send_message");
    // as orientações do Gabriel vão anexadas ao texto de todo comando (trg_commands_orientacoes)
    assert!(c["payload"]["text"].as_str().unwrap().starts_with("oi

ORIENTAÇÕES DO GABRIEL"), "{c}");
    assert_eq!(c["created_by"], "panel_agent");

    // depois de confirmado, sai da lista; a lista geral continua existindo
    let (st, _) = painel_post(&api, &format!("commands/{aguardando}/confirm"), json!({})).await;
    assert_eq!(st, Status::OK);
    let (_, lista) = painel_get(&api, "commands/pending").await;
    assert!(!lista
        .as_array()
        .unwrap()
        .iter()
        .any(|c| c["id"] == aguardando.to_string()));
    let (st, geral) = painel_get(&api, "commands").await;
    assert_eq!(st, Status::OK);
    assert!(geral.is_array());
}

// ---------------------------------------------------------------- 7) mover tarefa
async fn tarefa_em_backlog(api: &comum::Api) -> Uuid {
    let projeto = api.projeto(&format!("mov-{}", comum::sufixo())).await;
    sqlx::query_scalar(
        "INSERT INTO painel.tasks (project_id, title) VALUES ($1, 'Mover') RETURNING id",
    )
    .bind(projeto)
    .fetch_one(&api.pool)
    .await
    .unwrap()
}

async fn estado_da_tarefa(api: &comum::Api, id: Uuid) -> String {
    sqlx::query_scalar("SELECT status FROM painel.tasks WHERE id = $1")
        .bind(id)
        .fetch_one(&api.pool)
        .await
        .unwrap()
}

#[tokio::test]
async fn mover_tarefa_aplica_direto_com_o_piloto_automatico() {
    let api = comum::iniciar_com_autoaprovar(&["*"]).await;
    let id = tarefa_em_backlog(&api).await;
    let (st, r) = painel_post(
        &api,
        &format!("tasks/{id}/move"),
        json!({ "status": "ready" }),
    )
    .await;
    assert_eq!(st, Status::OK, "{r}");
    assert_eq!(r["status"], "ready");
    assert!(r["pending_confirmation"].is_null());
    assert_eq!(estado_da_tarefa(&api, id).await, "ready");
}

#[tokio::test]
async fn mover_tarefa_so_pede_confirmacao_com_autoaprovar_nenhum() {
    // as APIs de teste partem do modo botão (equivale a PAINEL_AUTOAPROVAR=nenhum)
    let api = comum::iniciar().await;
    let id = tarefa_em_backlog(&api).await;

    let (st, r) = painel_post(
        &api,
        &format!("tasks/{id}/move"),
        json!({ "status": "ready" }),
    )
    .await;
    assert_eq!(st, Status::ACCEPTED, "{r}");
    assert_eq!(r["pending_confirmation"], true);
    assert_eq!(r["confirmation"]["from"], "backlog");
    assert_eq!(r["confirmation"]["to"], "ready");
    assert_eq!(
        estado_da_tarefa(&api, id).await,
        "backlog",
        "nada muda antes da confirmação"
    );

    // transição inválida continua sendo erro normal, mesmo antes de pedir confirmação
    let (st, _) = painel_post(
        &api,
        &format!("tasks/{id}/move"),
        json!({ "status": "done" }),
    )
    .await;
    assert_eq!(st, Status::UNPROCESSABLE_ENTITY);

    // o clique da interface reenvia com confirmed=true
    let (st, r) = painel_post(
        &api,
        &format!("tasks/{id}/move"),
        json!({ "status": "ready", "confirmed": true }),
    )
    .await;
    assert_eq!(st, Status::OK, "{r}");
    assert_eq!(r["status"], "ready");
    assert_eq!(estado_da_tarefa(&api, id).await, "ready");
}
