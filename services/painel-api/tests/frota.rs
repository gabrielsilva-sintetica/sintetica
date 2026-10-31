//! D1: frota do Grok. O Vega fala com um bot central pelo papel, o Task Giver cria um bot de tarefa ligado à conversa
//! de onde o pedido saiu, o bot registra o chat do Claude que opera, o Gabriel fala com esse chat pela tela (o comando vai
//! ao bot com o pré-prompt e o foco), a resposta volta para a conversa, e o VEGA Retro avisa o painel inteiro.
mod comum;

use reqwest::{Method, StatusCode};
use serde_json::{json, Value};
use uuid::Uuid;

async fn tela(
    api: &comum::Api,
    m: Method,
    rota: &str,
    corpo: Option<Value>,
) -> (StatusCode, Value) {
    let mut r = api
        .http
        .request(m, format!("{}/v1/painel/{rota}", api.base));
    if let Some(c) = corpo {
        r = r.json(&c);
    }
    comum::corpo(r.send().await.unwrap()).await
}

/// O Grok chama as funções por RPC; aqui, pelo mesmo SQL.
async fn rpc(api: &comum::Api, funcao: &str, p: Value) -> Value {
    sqlx::query_scalar::<_, Value>(&format!("SELECT painel.{funcao}($1::jsonb)"))
        .bind(p)
        .fetch_one(&api.pool)
        .await
        .unwrap_or_else(|e| panic!("{funcao}: {e}"))
}

#[tokio::test]
async fn frota_do_grok_de_ponta_a_ponta() {
    let api = comum::iniciar().await;
    let s = comum::sufixo();
    let projeto = format!("proj-frota-{s}");
    api.projeto(&projeto).await;
    let conversa = api.thread().await;

    // 1. O Vega pede ao Task Giver um bot para a tarefa (sem o central registrado, o Grok antigo faz o papel)
    let (st, ida) = api
        .post(
            "agents/talk",
            json!({ "role": "task_giver", "intent": "create_bot", "text": "Crie o bot da tarefa de pagamentos",
                    "thread_id": conversa, "context": { "project": projeto, "repos": ["org/repo"] } }),
            None,
        )
        .await;
    assert_eq!(st, StatusCode::OK, "{ida}");
    assert_eq!(ida["intent"], "create_bot");
    let cmd = Uuid::parse_str(ida["command_id"].as_str().unwrap()).unwrap();
    let doc = comum::comando_valido(&api, cmd).await;
    let texto = doc["payload"]["text"].as_str().unwrap();
    assert!(
        texto.contains("Crie o bot da tarefa de pagamentos"),
        "{texto}"
    );
    assert!(
        texto.contains(&format!("--comando {cmd}")),
        "o pré-prompt leva o id do comando: {texto}"
    );
    assert_eq!(
        doc["payload"]["reply_to"]["thread_id"],
        conversa.to_string()
    );
    assert_eq!(doc["payload"]["context"]["project"], projeto.as_str());

    // 2. O Task Giver cria o bot da tarefa: a conversa do Vega passa a falar com ele
    let bot = format!("bot-pagamentos-{s}");
    let r = rpc(&api, "register_grok_bot", json!({ "slug": bot, "name": "Pagamentos · API", "parent": "grok-task-giver",
        "project": projeto, "section": "Projeto teste", "origin_thread_id": conversa, "external_ref": "https://grok.com/bot/x" })).await;
    assert_eq!(r["role"], "task_bot");
    let (st, t) = tela(&api, Method::GET, &format!("chat/threads/{conversa}"), None).await;
    assert_eq!(st, StatusCode::OK, "{t}");
    assert_eq!(t["focus_agent"]["slug"], bot.as_str());
    assert_eq!(t["focus_agent"]["parent"]["slug"], "grok-task-giver");

    // 3. O bot registra o chat do Claude que abriu
    let r = rpc(
        &api,
        "upsert_hosted_agent",
        json!({ "bot": bot, "kind": "claude_code", "name": "Claude Code · pagamentos",
        "project": projeto, "external_ref": "tmux:pag-1", "account_label": "claude-max-1" }),
    )
    .await;
    let claude = r["slug"].as_str().unwrap().to_string();
    assert!(
        claude.starts_with(&format!("{bot}--claude-code--")),
        "{claude}"
    );

    // 4. A frota por projeto mostra o bot e o chat dele, com nomes e superfície
    let (st, f) = tela(&api, Method::GET, &format!("fleet?project={projeto}"), None).await;
    assert_eq!(st, StatusCode::OK, "{f}");
    let itens = f["items"].as_array().unwrap();
    let b = itens
        .iter()
        .find(|i| i["slug"] == bot.as_str())
        .expect("bot na frota");
    assert_eq!(b["children"], 1);
    assert_eq!(b["grok_section"], "Projeto teste");
    let c = itens
        .iter()
        .find(|i| i["slug"] == claude.as_str())
        .expect("chat na frota");
    assert_eq!(c["parent"]["slug"], bot.as_str());
    assert_eq!(c["surface"], "cli");
    assert_eq!(c["provider"], "anthropic");
    assert!(f["projects"]
        .as_array()
        .unwrap()
        .iter()
        .any(|p| p["slug"] == projeto.as_str()));

    // 5. O Gabriel fala com o chat do Claude pela tela: o comando vai ao bot, com o foco e o ref
    let (st, ida) = tela(
        &api,
        Method::POST,
        &format!("agents/{claude}/talk"),
        Some(json!({ "text": "Rode a suíte de pagamentos", "thread_id": conversa })),
    )
    .await;
    assert_eq!(st, StatusCode::OK, "{ida}");
    assert_eq!(ida["bot"], bot.as_str());
    let cmd = Uuid::parse_str(ida["command_id"].as_str().unwrap()).unwrap();
    let doc = comum::comando_valido(&api, cmd).await;
    assert_eq!(doc["target"]["agent"], bot.as_str());
    assert_eq!(doc["target"]["tool"], "claude_code");
    assert_eq!(doc["payload"]["focus"]["external_ref"], "tmux:pag-1");
    assert!(doc["payload"]["text"]
        .as_str()
        .unwrap()
        .contains("Leve esta mensagem ao agente em foco"));

    // 6. O bot responde; a conversa com o chat do Claude mostra a ida e a volta
    rpc(
        &api,
        "post_agent_message",
        json!({ "bot": bot, "command": cmd, "text": "Suíte passou: 42 testes" }),
    )
    .await;
    let (st, m) = tela(
        &api,
        Method::GET,
        &format!("agents/{claude}/messages?thread_id={conversa}"),
        None,
    )
    .await;
    assert_eq!(st, StatusCode::OK, "{m}");
    let m = m["items"].as_array().unwrap();
    assert_eq!(m.len(), 2, "{m:?}");
    assert_eq!(m[0]["direction"], "to_agent");
    assert_eq!(m[0]["author"], "gabriel");
    assert_eq!(m[1]["direction"], "from_agent");
    assert_eq!(m[1]["text"], "Suíte passou: 42 testes");
    let (_, todas) = api
        .get(&format!("agent-messages?thread_id={conversa}"))
        .await;
    assert_eq!(
        todas["items"].as_array().unwrap().len(),
        4,
        "pedido ao Task Giver, bot criado, ida e volta: {todas}"
    );

    // 7. Solta o foco da conversa
    let (st, _) = tela(
        &api,
        Method::POST,
        &format!("chat-threads/{conversa}/focus"),
        Some(json!({ "agent": null })),
    )
    .await;
    assert_eq!(st, StatusCode::OK);
    let (_, t) = tela(&api, Method::GET, &format!("chat/threads/{conversa}"), None).await;
    assert!(t["focus_agent"].is_null(), "{t}");

    // 8. Conversa nova já focada num agente
    let (st, nova) = tela(
        &api,
        Method::POST,
        "chat/threads",
        Some(json!({ "title": "Agente: Claude", "focus_agent": claude })),
    )
    .await;
    assert_eq!(st, StatusCode::CREATED, "{nova}");
    assert_eq!(nova["focus_agent"], claude.as_str());

    // 9. Pedido inválido não grava nada
    let (st, e) = api
        .post(
            "agents/talk",
            json!({ "role": "faxineiro", "text": "oi" }),
            None,
        )
        .await;
    assert_eq!(st, StatusCode::UNPROCESSABLE_ENTITY, "{e}");
    let (st, _) = api
        .post(
            "agents/talk",
            json!({ "agent": format!("nao-existe-{s}"), "text": "oi" }),
            None,
        )
        .await;
    assert_eq!(st, StatusCode::NOT_FOUND);
}

#[tokio::test]
async fn aviso_de_atualizacao_do_vega_retro() {
    let api = comum::iniciar().await;
    let (st, r) = api
        .post(
            "notices",
            json!({ "kind": "update_started", "body": "Botão novo no CRM" }),
            None,
        )
        .await;
    assert_eq!(st, StatusCode::OK, "{r}");
    let id = r["id"].as_str().unwrap().to_string();
    let (st, l) = tela(&api, Method::GET, "notices", None).await;
    assert_eq!(st, StatusCode::OK);
    let aviso = l["items"]
        .as_array()
        .unwrap()
        .iter()
        .find(|n| n["id"] == id.as_str())
        .cloned()
        .expect("aviso listado");
    assert_eq!(aviso["kind"], "update_started");
    assert_eq!(aviso["requires_reload"], false);

    // deploy virou: pede para recarregar e encerra o aviso de "em andamento"
    let (_, r) = api
        .post("notices", json!({ "kind": "update_done" }), None)
        .await;
    let pronto = r["id"].as_str().unwrap().to_string();
    let (_, l) = tela(&api, Method::GET, "notices", None).await;
    let itens = l["items"].as_array().unwrap();
    assert_eq!(
        itens.iter().find(|n| n["id"] == pronto.as_str()).unwrap()["requires_reload"],
        true
    );
    assert_eq!(
        itens.iter().find(|n| n["id"] == id.as_str()).unwrap()["active"],
        false
    );

    let (st, _) = api.post("notices", json!({ "kind": "festa" }), None).await;
    assert_eq!(st, StatusCode::UNPROCESSABLE_ENTITY);
}

/// Testes da frota (2026-10-30): o nome guardado é o nome real. Hífen dentro do nome (hostname da VM) não é separador,
/// e nome sem prefixo de ferramenta fica exatamente como veio; o prefixo "Cursor · " sai.
#[tokio::test]
async fn nomes_da_frota_sem_cortar_hifen() {
    let api = comum::iniciar().await;
    let s = comum::sufixo();
    let projeto = format!("proj-nomes-{s}");
    api.projeto(&projeto).await;
    let bot = format!("bot-nomes-{s}");
    rpc(
        &api,
        "register_grok_bot",
        json!({ "slug": bot, "name": "Testes da frota", "parent": "grok-task-giver",
        "project": projeto }),
    )
    .await;

    let vm = rpc(&api, "upsert_hosted_agent", json!({ "bot": bot, "kind": "cloud_vm",
        "name": "grok-bot-vm-418548245", "project": projeto, "external_ref": "grok-bot-vm-418548245" })).await;
    let cursor = rpc(&api, "upsert_hosted_agent", json!({ "bot": bot, "kind": "cursor_cloud",
        "name": "Cursor · Readme repository overview", "project": projeto, "external_ref": "bc-teste" })).await;

    let (st, f) = tela(&api, Method::GET, &format!("fleet?project={projeto}"), None).await;
    assert_eq!(st, StatusCode::OK, "{f}");
    let nome = |slug: &str| {
        f["items"]
            .as_array()
            .unwrap()
            .iter()
            .find(|i| i["slug"] == slug)
            .map(|i| i["name"].clone())
            .unwrap()
    };
    assert_eq!(nome(vm["slug"].as_str().unwrap()), "grok-bot-vm-418548245");
    assert_eq!(
        nome(cursor["slug"].as_str().unwrap()),
        "Readme repository overview"
    );
}

/// Testes da frota (2026-10-30): dois agentes com o mesmo nome e refs diferentes viram dois; o mesmo ref atualiza o mesmo.
#[tokio::test]
async fn mesmo_nome_com_outro_ref_nao_sobrescreve() {
    let api = comum::iniciar().await;
    let s = comum::sufixo();
    let bot = format!("bot-slug-{s}");
    rpc(
        &api,
        "register_grok_bot",
        json!({ "slug": bot, "name": "Testes da frota", "parent": "grok-task-giver" }),
    )
    .await;
    let novo = |r: &str| json!({ "bot": bot, "kind": "cursor_cloud", "name": "Listagem arquivos processo", "external_ref": r });

    let a = rpc(&api, "upsert_hosted_agent", novo("bc-api")).await;
    let b = rpc(&api, "upsert_hosted_agent", novo("bc-navegador")).await;
    assert_ne!(
        a["slug"], b["slug"],
        "o segundo não pode sobrescrever o primeiro"
    );
    let a2 = rpc(&api, "upsert_hosted_agent", novo("bc-api")).await;
    assert_eq!(a["slug"], a2["slug"], "o mesmo ref atualiza o mesmo agente");
    let refs: Vec<String> = sqlx::query_scalar(
        "SELECT external_ref FROM painel.agents WHERE parent_agent_id = (SELECT id FROM painel.agents WHERE slug = $1) ORDER BY external_ref",
    )
    .bind(&bot)
    .fetch_all(&api.pool)
    .await
    .unwrap();
    assert_eq!(refs, vec!["bc-api".to_string(), "bc-navegador".to_string()]);
}

/// VMs e Workers (2026-10-30): `GET compute` separa máquinas (com máquina, GPU, repositório e última execução) de chats
/// em guias de navegador (com navegador, host e URL da guia), a partir do que o bot gravou em `metadata`.
#[tokio::test]
async fn vms_e_workers_da_frota() {
    let api = comum::iniciar().await;
    let s = comum::sufixo();
    let projeto = format!("proj-comp-{s}");
    api.projeto(&projeto).await;
    let bot = format!("bot-comp-{s}");
    rpc(
        &api,
        "register_grok_bot",
        json!({ "slug": bot, "name": "Testes da frota", "parent": "grok-task-giver",
                "project": projeto, "host": "grok-bot-vm-418548245" }),
    )
    .await;
    rpc(
        &api,
        "upsert_hosted_agent",
        json!({ "bot": bot, "kind": "cloud_vm", "name": "grok-bot-vm-418548245", "project": projeto,
                "external_ref": "grok-bot-vm-418548245", "metadata": { "machine": "Debian 13, 8 vCPU, 15 GiB" } }),
    )
    .await;
    rpc(
        &api,
        "upsert_hosted_agent",
        json!({ "bot": bot, "kind": "cursor_cloud", "surface": "browser", "name": "Pastas da raiz", "project": projeto,
                "external_ref": "https://cursor.com/agents/bc-origin", "status": "busy",
                "metadata": { "via": "origin", "repo": "sintetica/sintetica" } }),
    )
    .await;
    rpc(
        &api,
        "upsert_hosted_agent",
        json!({ "bot": bot, "kind": "gemini_web", "name": "Imagens do site", "project": projeto,
                "external_ref": "https://gemini.google.com/app/abc", "account_label": "google-sintetica" }),
    )
    .await;

    let (st, v) = tela(
        &api,
        Method::GET,
        &format!("compute?project={projeto}"),
        None,
    )
    .await;
    assert_eq!(st, StatusCode::OK, "{v}");
    let vms = v["vms"].as_array().unwrap();
    assert_eq!(vms.len(), 2, "{v}");
    let vm = vms.iter().find(|x| x["kind"] == "cloud_vm").unwrap();
    assert_eq!(vm["machine"], "Debian 13, 8 vCPU, 15 GiB");
    assert_eq!(vm["via"], "grok");
    let origin = vms.iter().find(|x| x["kind"] == "cursor_cloud").unwrap();
    assert_eq!(origin["via"], "origin");
    assert_eq!(origin["repo"], "sintetica/sintetica");
    assert_eq!(origin["link"], "https://cursor.com/agents/bc-origin");
    let workers = v["workers"].as_array().unwrap();
    assert_eq!(workers.len(), 1, "o chat do Origin é VM, não worker: {v}");
    assert_eq!(workers[0]["tab_url"], "https://gemini.google.com/app/abc");
    assert_eq!(workers[0]["browser"], "navegador do Grok");
    assert_eq!(workers[0]["host"], "grok-bot-vm-418548245");
    assert_eq!(workers[0]["parent"]["slug"], bot.as_str());

    let (st, so) = tela(
        &api,
        Method::GET,
        &format!("compute?kind=workers&project={projeto}"),
        None,
    )
    .await;
    assert_eq!(st, StatusCode::OK, "{so}");
    assert_eq!(so["vms"].as_array().unwrap().len(), 0);
    let (st, _) = tela(&api, Method::GET, "compute?kind=planetas", None).await;
    assert_eq!(st, StatusCode::UNPROCESSABLE_ENTITY);
    let (st, vi) = api.get(&format!("compute?project={projeto}")).await;
    assert_eq!(st, StatusCode::OK, "{vi}");
}

/// Workers (2026-10-30): chat de IA numa guia de navegador comandado por qualquer agente. Uma sessão do Claude Code se
/// apresenta junto com o primeiro worker; mesmo título em outra guia vira outro worker; o navegador sai do comandante.
#[tokio::test]
async fn workers_comandados_por_qualquer_agente() {
    let api = comum::iniciar().await;
    let s = comum::sufixo();
    let sessao = format!("claude-code-sessao-{s}");
    let w = |nome: &str, url: &str| {
        json!({ "commander": sessao, "commander_kind": "claude_code", "commander_name": "Testes da frota: Cursor, Origin e VMs",
                "host": "pc-do-gabriel", "kind": "grok_web", "name": nome, "tab_url": url })
    };
    let a = rpc(
        &api,
        "upsert_worker",
        w("Task Giver", "https://grok.com/bot/tg"),
    )
    .await;
    assert_eq!(a["commander_kind"], "claude_code");
    let b = rpc(
        &api,
        "upsert_worker",
        w("Task Giver", "https://grok.com/bot/outro"),
    )
    .await;
    assert_ne!(
        a["slug"], b["slug"],
        "mesmo título em outra guia não sobrescreve"
    );

    let (st, v) = tela(&api, Method::GET, "compute?kind=workers", None).await;
    assert_eq!(st, StatusCode::OK, "{v}");
    let meu = v["workers"]
        .as_array()
        .unwrap()
        .iter()
        .find(|x| x["slug"] == a["slug"])
        .expect("worker na lista");
    assert_eq!(meu["browser"], "navegador do Claude");
    assert_eq!(meu["host"], "pc-do-gabriel");
    assert_eq!(meu["tab_url"], "https://grok.com/bot/tg");
    assert_eq!(meu["parent"]["slug"], sessao.as_str());

    // comandante que não existe e sem commander_kind: recusado
    let erro = sqlx::query_scalar::<_, Value>("SELECT painel.upsert_worker($1::jsonb)")
        .bind(json!({ "commander": format!("ninguem-{s}"), "kind": "chatgpt_web", "name": "x" }))
        .fetch_one(&api.pool)
        .await;
    assert!(erro.is_err());
}

/// DeepSeek no fluxo de Workers (2026-10-30): `deepseek_web` entra como worker, com provedor `deepseek` e nome limpo.
#[tokio::test]
async fn deepseek_e_worker() {
    let api = comum::iniciar().await;
    let s = comum::sufixo();
    let bot = format!("bot-deepseek-{s}");
    rpc(
        &api,
        "register_grok_bot",
        json!({ "slug": bot, "name": "Pesquisa", "parent": "grok-task-giver" }),
    )
    .await;
    let w = rpc(
        &api,
        "upsert_worker",
        json!({ "commander": bot, "kind": "deepseek_web", "name": "DeepSeek · Pesquisa de concorrentes",
                "tab_url": "https://chat.deepseek.com/a/chat/s/teste", "browser": "Chrome do Grok" }),
    )
    .await;
    let (st, v) = tela(&api, Method::GET, "compute?kind=workers", None).await;
    assert_eq!(st, StatusCode::OK, "{v}");
    let meu = v["workers"]
        .as_array()
        .unwrap()
        .iter()
        .find(|x| x["slug"] == w["slug"])
        .expect("worker do DeepSeek na lista");
    assert_eq!(meu["kind"], "deepseek_web");
    assert_eq!(meu["provider"], "deepseek");
    assert_eq!(meu["name"], "Pesquisa de concorrentes");
}

/// Camadas e Manual de Bordo (2026-10-30): cada agente tem a camada do tipo; o chat do Origin é Worker, o Cursor Cloud é
/// Indústria; aposentado fica offline; o Manual de Bordo lista as camadas e os itens.
#[tokio::test]
async fn camadas_origin_e_manual_de_bordo() {
    let api = comum::iniciar().await;
    let s = comum::sufixo();
    let bot = format!("bot-camadas-{s}");
    rpc(
        &api,
        "register_grok_bot",
        json!({ "slug": bot, "name": "Camadas", "parent": "grok-task-giver" }),
    )
    .await;
    let origin = rpc(
        &api,
        "upsert_worker",
        json!({ "commander": bot, "kind": "origin_web", "name": "Pastas raiz do repositório",
                "tab_url": "https://cursor.com/agents/bc-teste", "retired": true, "status": "online" }),
    )
    .await;
    let fabrica = rpc(
        &api,
        "upsert_hosted_agent",
        json!({ "bot": bot, "kind": "cursor_cloud", "name": "Teste da fábrica", "external_ref": "bc-fab" }),
    )
    .await;
    let (st, v) = tela(&api, Method::GET, "compute?include_retired=true", None).await;
    assert_eq!(st, StatusCode::OK, "{v}");
    let w = v["workers"]
        .as_array()
        .unwrap()
        .iter()
        .find(|x| x["slug"] == origin["slug"])
        .expect("Origin entre os Workers");
    assert_eq!(w["camada"], "worker");
    assert_eq!(w["provider"], "cursor");
    assert_eq!(w["status"], "offline", "aposentado fica offline");
    let f = v["vms"]
        .as_array()
        .unwrap()
        .iter()
        .find(|x| x["slug"] == fabrica["slug"])
        .expect("Cursor Cloud entre as Indústrias");
    assert_eq!(f["camada"], "fabrica");
    let (st, b) = tela(&api, Method::GET, &format!("fleet?bot={bot}"), None).await;
    assert_eq!(st, StatusCode::OK);
    assert!(b["items"]
        .as_array()
        .unwrap()
        .iter()
        .any(|x| x["slug"] == bot.as_str() && x["camada"] == "diretor"));

    let (st, m) = tela(&api, Method::GET, "manual-de-bordo", None).await;
    assert_eq!(st, StatusCode::OK, "{m}");
    assert!(m["principios"][0]
        .as_str()
        .unwrap()
        .starts_with("Sempre o máximo de segmentação"));
    let camadas = m["camadas"].as_array().unwrap();
    assert_eq!(camadas.len(), 6);
    assert!(camadas
        .iter()
        .any(|c| c["camada"] == "fabrica" && c["nome"] == "Indústrias"));
    assert!(camadas.iter().any(|c| c["camada"] == "agente"
        && c["nome"] == "Especialistas"
        && c["fora_da_hierarquia"] == true
        && c["ligado_a"] == "sol"));
    let itens = m["itens"].as_array().unwrap();
    assert!(itens
        .iter()
        .any(|i| i["slug"] == "origin" && i["camada"] == "worker"));
    assert!(itens
        .iter()
        .any(|i| i["slug"] == "cursor-cloud" && i["camada"] == "fabrica"));
    let (st, w) = tela(
        &api,
        Method::GET,
        "manual-de-bordo?camada=worker&status=homologado",
        None,
    )
    .await;
    assert_eq!(st, StatusCode::OK);
    assert!(w["itens"]
        .as_array()
        .unwrap()
        .iter()
        .all(|i| i["camada"] == "worker" && i["status"] == "homologado"));
    let (st, _) = api.get("manual-de-bordo").await;
    assert_eq!(st, StatusCode::OK);
}
