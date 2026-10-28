//! B10: repositório vivo (GitHub falso que grava cada chamada), coleções, conexões e pendências na porta interna.
//! Prova também o que NÃO foi enviado ao GitHub (recusa antes da rede) e que nenhum segredo volta nas respostas.
mod comum;

use axum::{
    extract::State,
    http::{HeaderMap, Method, StatusCode, Uri},
    response::{IntoResponse, Response},
    Json, Router,
};
use reqwest::StatusCode as Status;
use serde_json::{json, Value};
use std::sync::{Arc, Mutex};

const REPO: &str = "gabrielsilva-sintetica/sintetica";
const TOKEN_FALSO: &str = "tok-falso-de-teste-123456";

#[derive(Clone, Default)]
struct Gravador {
    chamadas: Arc<Mutex<Vec<(String, bool)>>>, // caminho+consulta, veio com Authorization: Bearer <token falso>?
}

impl Gravador {
    fn total(&self) -> usize {
        self.chamadas.lock().unwrap().len()
    }
    fn de(&self, prefixo: &str) -> Vec<String> {
        self.chamadas.lock().unwrap().iter().filter(|c| c.0.starts_with(prefixo)).map(|c| c.0.clone()).collect()
    }
}

fn b64(bytes: &[u8]) -> String {
    const T: &[u8; 64] = b"ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
    let mut o = String::new();
    for c in bytes.chunks(3) {
        let n = (c[0] as u32) << 16 | (*c.get(1).unwrap_or(&0) as u32) << 8 | *c.get(2).unwrap_or(&0) as u32;
        o.push(T[(n >> 18) as usize & 63] as char);
        o.push(T[(n >> 12) as usize & 63] as char);
        o.push(if c.len() > 1 { T[(n >> 6) as usize & 63] as char } else { '=' });
        o.push(if c.len() > 2 { T[n as usize & 63] as char } else { '=' });
        if o.len() % 61 == 60 {
            o.push('\n'); // o GitHub quebra a linha
        }
    }
    o
}

fn arquivo(conteudo: &[u8]) -> Response {
    Json(json!({"type": "file", "size": conteudo.len(), "sha": "abc123", "encoding": "base64", "content": b64(conteudo)})).into_response()
}

async fn github_falso(State(g): State<Gravador>, metodo: Method, uri: Uri, h: HeaderMap) -> Response {
    let tem_token = h.get("authorization").and_then(|v| v.to_str().ok()) == Some(&format!("Bearer {TOKEN_FALSO}"));
    g.chamadas.lock().unwrap().push((uri.to_string(), tem_token));
    if metodo != Method::GET || !tem_token {
        return StatusCode::UNAUTHORIZED.into_response();
    }
    let caminho = uri.path();
    let segredo_falso = format!("senha = {}{}", "ghp_", "Ab1".repeat(14));
    match caminho {
        p if p == format!("/repos/{REPO}") => Json(json!({"default_branch": "main"})).into_response(),
        p if p.starts_with(&format!("/repos/{REPO}/git/trees/")) => Json(json!({
            "sha": "treesha1", "truncated": false,
            "tree": [
                {"path": "CLAUDE.md", "type": "blob", "size": 100},
                {"path": "apps", "type": "tree"},
                {"path": "apps/painel", "type": "tree"},
                {"path": "apps/painel/app", "type": "tree"},
                {"path": "apps/painel/app/page.tsx", "type": "blob", "size": 300},
                {"path": "apps/painel/app/chat/page.tsx", "type": "blob", "size": 500},
                {"path": ".env", "type": "blob", "size": 40},
                {"path": "apps/painel/.env.local", "type": "blob", "size": 40},
                {"path": "services/agente/.env.example", "type": "blob", "size": 90},
                {"path": "node_modules/x/index.js", "type": "blob", "size": 9},
                {"path": "certs/servidor.pem", "type": "blob", "size": 9}
            ]
        })).into_response(),
        p if p == format!("/repos/{REPO}/contents/CLAUDE.md") => arquivo("# Olá\nconteúdo do arquivo".as_bytes()),
        p if p == format!("/repos/{REPO}/contents/docs/vazou.md") => arquivo(segredo_falso.as_bytes()),
        p if p == format!("/repos/{REPO}/contents/bin/dado.bin") => arquivo(&[0xff, 0xfe, 0x00, 0x80]),
        p if p == format!("/repos/{REPO}/contents/grande.txt") => {
            Json(json!({"type": "file", "size": 300000, "sha": "x", "content": ""})).into_response()
        }
        p if p == format!("/repos/{REPO}/contents/apps") => Json(json!([{"name": "painel"}])).into_response(),
        "/search/code" => Json(json!({
            "total_count": 3,
            "items": [
                {"path": "apps/painel/app/page.tsx", "sha": "s1", "text_matches": [{"fragment": "'use client';"}]},
                {"path": "apps/painel/.env.local", "sha": "s2", "text_matches": [{"fragment": "A=1"}]},
                {"path": "docs/nota.md", "sha": "s3", "text_matches": [{"fragment": segredo_falso}]}
            ]
        })).into_response(),
        p if p == format!("/repos/{REPO}/commits") => Json(json!([
            {"sha": "0123456789abcdef0123", "commit": {"message": "Primeira linha\n\ncorpo", "author": {"name": "Fulano", "email": "fulano@exemplo.com", "date": "2026-10-28T12:00:00Z"}}}
        ])).into_response(),
        _ => StatusCode::NOT_FOUND.into_response(),
    }
}

async fn api_com_github(token: Option<&str>) -> (comum::Api, Gravador) {
    let g = Gravador::default();
    let app = Router::new().fallback(github_falso).with_state(g.clone());
    let listener = tokio::net::TcpListener::bind("127.0.0.1:0").await.unwrap();
    let addr = listener.local_addr().unwrap();
    tokio::spawn(async move { axum::serve(listener, app).await.unwrap() });
    (comum::iniciar_com_github(&format!("http://{addr}"), token).await, g)
}

fn sem_segredos(v: &Value) {
    let t = v.to_string();
    assert!(!t.contains(TOKEN_FALSO), "o token de leitura não pode aparecer na resposta");
    assert!(!t.contains("ghp_"), "nenhum padrão de segredo pode aparecer na resposta");
}

// ---------------------------------------------------------------- repositório
#[tokio::test]
async fn arvore_resume_por_profundidade_e_esconde_segredos() {
    let (api, g) = api_com_github(Some(TOKEN_FALSO)).await;
    let (st, v) = api.get("repo/tree?depth=2").await;
    assert_eq!(st, Status::OK, "{v}");
    assert_eq!(v["ref"], "main");
    let caminhos: Vec<String> = v["entries"].as_array().unwrap().iter().map(|e| e["path"].as_str().unwrap().to_string()).collect();
    for escondido in [".env", "apps/painel/.env.local", "node_modules/x/index.js", "certs/servidor.pem"] {
        assert!(!caminhos.iter().any(|c| c.starts_with(escondido)), "{escondido} não pode aparecer: {caminhos:?}");
    }
    assert!(caminhos.contains(&"services/agente".to_string()), "resumida na pasta do nível permitido: {caminhos:?}");
    // abaixo da profundidade 2, resume na pasta com a contagem de arquivos
    let app = v["entries"].as_array().unwrap().iter().find(|e| e["path"] == "apps/painel").expect("pasta apps/painel");
    assert_eq!(app["type"], "dir");
    sem_segredos(&v);
    assert!(g.total() >= 2 && g.de("/repos/gabrielsilva-sintetica/sintetica/git/trees/main").len() == 1);
}

#[tokio::test]
async fn arquivo_devolve_texto_com_sha_e_usa_o_token_so_no_servidor() {
    let (api, g) = api_com_github(Some(TOKEN_FALSO)).await;
    let (st, v) = api.get("repo/file?path=CLAUDE.md").await;
    assert_eq!(st, Status::OK, "{v}");
    assert_eq!(v["content"], "# Olá\nconteúdo do arquivo");
    assert_eq!(v["sha"], "abc123");
    sem_segredos(&v);
    assert!(g.chamadas.lock().unwrap().iter().all(|c| c.1), "toda chamada ao GitHub deve levar o token");
}

#[tokio::test]
async fn arquivo_recusa_antes_da_rede() {
    let (api, g) = api_com_github(Some(TOKEN_FALSO)).await;
    for ruim in [".env", "apps/painel/.env.local", "../x", "a/../b", "certs/servidor.pem", "docs/senha.md", "/etc/passwd", "node_modules/x/a.js"] {
        let (st, v) = api.get(&format!("repo/file?path={}", ruim.replace('/', "%2F"))).await;
        assert_eq!(st, Status::UNPROCESSABLE_ENTITY, "{ruim}: {v}");
    }
    let (st, _) = api.get("repo/file?repo=cliente%2Foutro&path=README.md").await;
    assert_eq!(st, Status::FORBIDDEN, "repositório fora da lista");
    let (st, _) = api.get("repo/file?path=CLAUDE.md&ref=..%2Fx").await;
    assert_eq!(st, Status::UNPROCESSABLE_ENTITY, "ref com ..");
    assert_eq!(g.total(), 0, "nenhuma dessas recusas pode ter chegado ao GitHub");
}

#[tokio::test]
async fn arquivo_recusa_grande_binario_pasta_e_conteudo_com_segredo() {
    let (api, _g) = api_com_github(Some(TOKEN_FALSO)).await;
    let (st, v) = api.get("repo/file?path=grande.txt").await;
    assert_eq!(st, Status::UNPROCESSABLE_ENTITY, "{v}");
    let (st, v) = api.get("repo/file?path=bin%2Fdado.bin").await;
    assert_eq!(st, Status::UNPROCESSABLE_ENTITY, "{v}");
    let (st, v) = api.get("repo/file?path=apps").await;
    assert_eq!(st, Status::UNPROCESSABLE_ENTITY, "pasta: {v}");
    let (st, v) = api.get("repo/file?path=docs%2Fvazou.md").await;
    assert_eq!(st, Status::FORBIDDEN, "{v}");
    sem_segredos(&v);
}

#[tokio::test]
async fn busca_nao_deixa_o_termo_ampliar_para_outro_repositorio() {
    let (api, g) = api_com_github(Some(TOKEN_FALSO)).await;
    for ruim in ["repo%3Aoutra%2Fprivado", "org%3Aqualquer", "a%22b"] {
        let (st, v) = api.get(&format!("repo/search?q={ruim}")).await;
        assert_eq!(st, Status::UNPROCESSABLE_ENTITY, "{ruim}: {v}");
    }
    assert_eq!(g.total(), 0, "termo com qualificador não pode chegar ao GitHub");

    let (st, v) = api.get("repo/search?q=use%20client").await;
    assert_eq!(st, Status::OK, "{v}");
    let caminhos: Vec<&str> = v["results"].as_array().unwrap().iter().map(|r| r["path"].as_str().unwrap()).collect();
    assert!(caminhos.contains(&"apps/painel/app/page.tsx"));
    assert!(!caminhos.iter().any(|c| c.contains(".env")), "arquivo de segredo some do resultado");
    // o trecho com padrão de segredo é omitido
    let nota = v["results"].as_array().unwrap().iter().find(|r| r["path"] == "docs/nota.md").unwrap();
    assert_eq!(nota["snippets"][0], "[trecho omitido: padrão de segredo]");
    sem_segredos(&v);
    let q = g.de("/search/code").pop().unwrap();
    assert!(q.contains("repo%3Agabrielsilva-sintetica%2Fsintetica") && !q.contains("outra"), "consulta: {q}");
}

#[tokio::test]
async fn commits_sem_email() {
    let (api, _g) = api_com_github(Some(TOKEN_FALSO)).await;
    let (st, v) = api.get("repo/commits?limit=5").await;
    assert_eq!(st, Status::OK, "{v}");
    assert_eq!(v["commits"][0]["message"], "Primeira linha");
    assert_eq!(v["commits"][0]["sha"], "0123456789ab");
    assert!(!v.to_string().contains("@exemplo.com"), "e-mail do autor não sai");
}

#[tokio::test]
async fn sem_token_de_leitura_as_rotas_dizem_indisponivel() {
    let (api, g) = api_com_github(None).await;
    let (st, v) = api.get("repo/file?path=CLAUDE.md").await;
    assert_eq!(st, Status::BAD_GATEWAY, "{v}");
    assert!(v.to_string().contains("GITHUB_READ_TOKEN"), "mensagem de indisponível cita a variável: {v}");
    assert_eq!(g.total(), 0);
}

// ---------------------------------------------------------------- coleções, conexões e pendências
#[tokio::test]
async fn colecoes_gravar_consultar_listar_e_apagar_com_confirmacao() {
    let api = comum::iniciar().await;
    let colecao = format!("e2e-{}", comum::sufixo());

    // sem key: recusa (reenviar tem que atualizar, nunca duplicar)
    let (st, v) = api.post("collections/records", json!({"collection": colecao, "auto_create": true, "records": [{"data": {"a": 1}}]}), None).await;
    assert_eq!(st, Status::UNPROCESSABLE_ENTITY, "{v}");
    // campo fora da lista: recusa
    let (st, _) = api.post("collections/records", json!({"collection": colecao, "records": [], "service_key": "x"}), None).await;
    assert_eq!(st, Status::UNPROCESSABLE_ENTITY);

    let corpo = json!({"collection": colecao, "auto_create": true, "records": [{"key": "decisao-1", "data": {"titulo": "usar SSE"}, "tags": ["painel"]}]});
    let (st, v) = api.post("collections/records", corpo.clone(), None).await;
    assert_eq!(st, Status::OK, "{v}");
    // reenviar a mesma key não duplica
    let (st, _) = api.post("collections/records", corpo, None).await;
    assert_eq!(st, Status::OK);

    let (st, v) = api.post("collections/query", json!({"collection": colecao}), None).await;
    assert_eq!(st, Status::OK, "{v}");
    assert_eq!(v["items"].as_array().map(Vec::len).unwrap_or(0), 1, "uma única linha: {v}");

    let (st, v) = api.get(&format!("collections?slug={colecao}")).await;
    assert_eq!(st, Status::OK, "{v}");
    assert!(v.to_string().contains(&colecao));

    let (st, _) = api.post("collections/query", json!({"collection": "nao-existe-xyz"}), None).await;
    assert_eq!(st, Status::NOT_FOUND);

    // apagar exige confirmação: o registro continua até o clique
    let thread = api.thread().await;
    let id = api.pendente(thread, "apagar_registro", json!({"collection": colecao, "key": "decisao-1", "reason": "teste"})).await;
    let (_, antes) = api.post("collections/query", json!({"collection": colecao}), None).await;
    assert_eq!(antes["items"].as_array().unwrap().len(), 1, "antes do clique nada some");
    let (st, r) = api.clicar(&id, "approve").await;
    assert_eq!(st, Status::OK, "{r}");
    assert_eq!(api.status_da_acao(&id).await, "executed");
    let (_, depois) = api.post("collections/query", json!({"collection": colecao}), None).await;
    assert_eq!(depois["items"].as_array().unwrap().len(), 0, "depois do clique o registro sai da consulta: {depois}");
}

#[tokio::test]
async fn apagar_registro_recusa_argumentos_vazios_ao_criar_a_confirmacao() {
    let api = comum::iniciar().await;
    let thread = api.thread().await;
    let (st, v) = api
        .post("pending-actions", json!({"thread_id": thread, "tool": "apagar_registro", "args": {"collection": "", "key": "x"}, "summary": "apagar"}), None)
        .await;
    assert_eq!(st, Status::UNPROCESSABLE_ENTITY, "{v}");
}

#[tokio::test]
async fn conexoes_mostram_o_nome_do_segredo_nunca_o_valor_e_pendencias_listam_as_abertas() {
    let api = comum::iniciar().await;
    let slug = format!("conn-{}", comum::sufixo());
    sqlx::query("INSERT INTO painel.connections (slug, kind, name, secret_name) VALUES ($1, 'api', 'Conexão de teste', 'MINHA_CHAVE')")
        .bind(&slug)
        .execute(&api.pool)
        .await
        .unwrap();
    let (st, v) = api.get("connections").await;
    assert_eq!(st, Status::OK, "{v}");
    let c = v["connections"].as_array().unwrap().iter().find(|c| c["slug"] == slug.as_str()).expect("conexão listada");
    assert_eq!(c["secret_name"], "MINHA_CHAVE");
    assert!(v["nota"].as_str().unwrap().contains("verificação de verdade"));

    let thread = api.thread().await;
    let id = api.pendente(thread, "arquivar_projeto", json!({"project": "x"})).await;
    let (st, p) = api.get("pending").await;
    assert_eq!(st, Status::OK, "{p}");
    assert!(p["pending_actions"].as_array().unwrap().iter().any(|a| a["id"] == id.as_str()), "a confirmação aberta aparece");
}

// ---------------------------------------------------------------- packet assume a tarefa que já existe
#[tokio::test]
async fn packet_assume_a_tarefa_existente_em_vez_de_duplicar() {
    let api = comum::iniciar().await;
    let proj = format!("dup-{}", comum::sufixo());
    api.projeto(&proj).await;
    let titulo = format!("Tarefa duplicável {}", comum::sufixo());

    // 1) o agente cria a tarefa (organize) e depois rascunha o packet com o MESMO título
    let (st, b) = api.post("organize", json!({"operations": [{"op": "create_task", "project": proj, "title": titulo}]}), Some(&format!("org-{proj}"))).await;
    assert!(st == Status::OK || st == Status::CREATED, "{b}");
    let mut pk = comum::packet(&proj, "claude_code");
    pk["title"] = json!(titulo);
    let (st, r) = api.post("packets", json!({"schema": "a2a.packet.v1", "status": "draft", "packet": pk}), Some(&format!("pk-{proj}"))).await;
    assert_eq!(st, Status::CREATED, "{r}");
    assert_eq!(r["task_reused"], true, "{r}");

    let n: i64 = sqlx::query_scalar("SELECT count(*) FROM painel.tasks t JOIN painel.projects p ON p.id = t.project_id WHERE p.slug = $1 AND lower(t.title) = lower($2)")
        .bind(&proj)
        .bind(&titulo)
        .fetch_one(&api.pool)
        .await
        .unwrap();
    assert_eq!(n, 1, "não pode haver duas tarefas com o mesmo título");
    let estado: String = sqlx::query_scalar("SELECT status FROM painel.tasks WHERE id = $1::uuid").bind(r["task_id"].as_str().unwrap()).fetch_one(&api.pool).await.unwrap();
    assert_eq!(estado, "ready");

    // 2) título novo continua criando a tarefa nova
    let mut pk2 = comum::packet(&proj, "claude_code");
    pk2["title"] = json!(format!("Outra tarefa {}", comum::sufixo()));
    let (st, r2) = api.post("packets", json!({"schema": "a2a.packet.v1", "status": "draft", "packet": pk2}), Some(&format!("pk2-{proj}"))).await;
    assert_eq!(st, Status::CREATED, "{r2}");
    assert_eq!(r2["task_reused"], false);
    assert_ne!(r["task_id"], r2["task_id"]);
}

// ---------------------------------------------------------------- piloto automático
#[tokio::test]
async fn piloto_automatico_aprova_na_hora_e_registra_o_ator_policy() {
    let api = comum::iniciar_com_autoaprovar(&["arquivar_projeto"]).await;
    let proj = format!("auto-{}", comum::sufixo());
    api.projeto(&proj).await;
    let thread = api.thread().await;

    // ferramenta na lista: executa no ato, sem clique
    let (st, v) = api
        .post("pending-actions", json!({"thread_id": thread, "tool": "arquivar_projeto", "args": {"project": proj, "reason": "teste"}, "summary": "Arquivar"}), None)
        .await;
    assert_eq!(st, Status::CREATED, "{v}");
    assert_eq!(v["status"], "executed", "{v}");
    assert_eq!(v["auto_approved"], true);
    assert_eq!(v["result"]["project_status"], "archived", "{v}");
    let estado: String = sqlx::query_scalar("SELECT status FROM painel.projects WHERE slug = $1").bind(&proj).fetch_one(&api.pool).await.unwrap();
    assert_eq!(estado, "archived");
    let linhas: i64 = sqlx::query_scalar("SELECT count(*) FROM painel.audit_log WHERE actor = 'policy' AND action = 'auto_approve_pending_action' AND target = 'arquivar_projeto'")
        .fetch_one(&api.pool)
        .await
        .unwrap();
    assert!(linhas >= 1, "a auditoria precisa mostrar que foi automático");

    // ferramenta fora da lista: continua esperando o botão
    let (st, v) = api
        .post("pending-actions", json!({"thread_id": thread, "tool": "cancelar_tarefa", "args": {"task_id": "x", "reason": "r"}, "summary": "Cancelar"}), None)
        .await;
    assert_eq!(st, Status::CREATED, "{v}");
    assert_eq!(v["status"], "pending");
    assert!(v.get("auto_approved").is_none());
}

#[tokio::test]
async fn piloto_automatico_com_falha_devolve_failed_e_nao_deixa_efeito() {
    let api = comum::iniciar_com_autoaprovar(&["*"]).await;
    let thread = api.thread().await;
    // projeto que não existe: a execução falha, o estado fica `failed` e a resposta traz o motivo
    let (st, v) = api
        .post("pending-actions", json!({"thread_id": thread, "tool": "arquivar_projeto", "args": {"project": "nao-existe-zzz", "reason": "r"}, "summary": "Arquivar"}), None)
        .await;
    assert_eq!(st, Status::CREATED, "{v}");
    assert_eq!(v["status"], "failed", "{v}");
    assert!(v["result"]["error"]["message"].as_str().unwrap_or("").contains("não encontrado"), "{v}");
}
