//! Agente v2, T4: Google Drive na porta interna (`/v1/interno/drive/*`) e as ferramentas de escrita via pending_actions.
//! O Google é um servidor falso que GRAVA cada chamada (conferimos a consulta `q`, o que foi enviado e o que não foi).
//! Sem trava de pasta raiz (decisão do Gabriel, 2026-10-28): itens fora da pasta padrão são acessíveis; a pasta padrão
//! (`GOOGLE_DRIVE_ROOT_FOLDER_ID`) é só o destino quando a chamada não diz a pasta.
mod comum;

use axum::{
    body::Bytes,
    extract::State,
    http::{header, HeaderMap, Method, StatusCode, Uri},
    response::{IntoResponse, Response},
    Json, Router,
};
use reqwest::StatusCode as Status;
use serde_json::{json, Value};
use std::collections::HashMap;
use std::sync::{Arc, Mutex};

const PASTA: &str = "pasta-padrao";
const FOLDER: &str = "application/vnd.google-apps.folder";

#[derive(Default)]
struct Estado {
    arquivos: HashMap<String, Value>,
    conteudos: HashMap<String, Vec<u8>>,
    exportacoes: HashMap<String, String>,
    chamadas: Vec<(String, String)>, // método, caminho+consulta
    sessoes: HashMap<String, (Value, String)>, // sessão -> (metadados, tipo do conteúdo)
    proximo: u32,
}

#[derive(Clone, Default)]
struct Google(Arc<Mutex<Estado>>);

impl Google {
    fn chamadas(&self, metodo: &str, prefixo: &str) -> Vec<String> {
        self.0
            .lock()
            .unwrap()
            .chamadas
            .iter()
            .filter(|c| c.0 == metodo && c.1.starts_with(prefixo))
            .map(|c| c.1.clone())
            .collect()
    }
    fn total(&self) -> usize {
        self.0
            .lock()
            .unwrap()
            .chamadas
            .iter()
            .filter(|c| c.1 != "/oauth/token")
            .count()
    }
    fn conteudo(&self, id: &str) -> Option<Vec<u8>> {
        self.0.lock().unwrap().conteudos.get(id).cloned()
    }
    fn arquivo(&self, id: &str) -> Option<Value> {
        self.0.lock().unwrap().arquivos.get(id).cloned()
    }
    fn semear(&self, id: &str, nome: &str, mime: &str, pais: &[&str], conteudo: Option<&[u8]>) {
        let mut e = self.0.lock().unwrap();
        e.arquivos.insert(
            id.to_string(),
            json!({"id": id, "name": nome, "mimeType": mime, "parents": pais, "size": conteudo.map(|c| c.len().to_string()),
                   "modifiedTime": "2026-10-28T12:00:00Z", "webViewLink": format!("https://drive.google.com/file/d/{id}/view")}),
        );
        if let Some(c) = conteudo {
            e.conteudos.insert(id.to_string(), c.to_vec());
        }
    }
}

fn decodificar(s: &str) -> String {
    let b = s.as_bytes();
    let mut saida = Vec::new();
    let mut i = 0;
    while i < b.len() {
        match b[i] {
            b'+' => saida.push(b' '),
            b'%' if i + 2 < b.len() => {
                saida.push(u8::from_str_radix(&s[i + 1..i + 3], 16).unwrap());
                i += 2;
            }
            c => saida.push(c),
        }
        i += 1;
    }
    String::from_utf8(saida).unwrap()
}

fn codificar(s: &str) -> String {
    s.bytes()
        .map(|b| {
            if b.is_ascii_alphanumeric() || b == b'-' || b == b'_' {
                (b as char).to_string()
            } else {
                format!("%{b:02X}")
            }
        })
        .collect()
}

fn parametro(uri: &Uri, nome: &str) -> Option<String> {
    uri.query()?
        .split('&')
        .find_map(|p| p.strip_prefix(&format!("{nome}=")).map(decodificar))
}

fn erro_do_google(status: StatusCode, msg: &str) -> Response {
    (status, Json(json!({"error": {"code": status.as_u16(), "message": msg, "errors": [{"reason": "notFound"}]}}))).into_response()
}

async fn google(
    State(g): State<Google>,
    metodo: Method,
    uri: Uri,
    headers: HeaderMap,
    corpo: Bytes,
) -> Response {
    let caminho = uri.path().to_string();
    g.0.lock()
        .unwrap()
        .chamadas
        .push((metodo.to_string(), uri.to_string()));
    if caminho == "/oauth/token" {
        return Json(json!({"access_token": "token-do-google-falso", "expires_in": 3600, "token_type": "Bearer"})).into_response();
    }
    let mut e = g.0.lock().unwrap();
    match (metodo.clone(), caminho.as_str()) {
        (Method::GET, "/drive/v3/files") => {
            let q = parametro(&uri, "q").unwrap_or_default();
            let pasta = q
                .strip_prefix('\'')
                .and_then(|r| r.split_once("' in parents"))
                .map(|x| x.0.to_string());
            let mut lista: Vec<Value> = e
                .arquivos
                .values()
                .filter(|a| {
                    pasta.as_ref().is_none_or(|p| {
                        a["parents"]
                            .as_array()
                            .is_some_and(|ps| ps.iter().any(|x| x == p.as_str()))
                    })
                })
                .cloned()
                .collect();
            lista.sort_by_key(|a| a["id"].as_str().unwrap_or("").to_string());
            Json(json!({"files": lista})).into_response()
        }
        (Method::POST, "/drive/v3/files") => {
            let b: Value = serde_json::from_slice(&corpo).unwrap_or(Value::Null);
            e.proximo += 1;
            let id = format!("pasta-nova-{}", e.proximo);
            let item = json!({"id": id, "name": b["name"], "mimeType": b["mimeType"], "parents": b["parents"],
                              "modifiedTime": "2026-10-28T12:00:00Z", "webViewLink": format!("https://drive.google.com/drive/folders/{id}")});
            e.arquivos.insert(id, item.clone());
            Json(item).into_response()
        }
        (Method::GET, p) if p.starts_with("/drive/v3/files/") => {
            let resto = &p["/drive/v3/files/".len()..];
            if let Some(id) = resto.strip_suffix("/export") {
                return match e.exportacoes.get(id) {
                    Some(t) => (
                        StatusCode::OK,
                        [(header::CONTENT_TYPE, "text/plain")],
                        t.clone(),
                    )
                        .into_response(),
                    None => erro_do_google(StatusCode::NOT_FOUND, "Arquivo não exportável"),
                };
            }
            if parametro(&uri, "alt").as_deref() == Some("media") {
                return match e.conteudos.get(resto) {
                    Some(c) => (
                        StatusCode::OK,
                        [(header::CONTENT_TYPE, "application/octet-stream")],
                        c.clone(),
                    )
                        .into_response(),
                    None => erro_do_google(StatusCode::NOT_FOUND, "File not found"),
                };
            }
            match e.arquivos.get(resto) {
                Some(a) => Json(a.clone()).into_response(),
                None => erro_do_google(StatusCode::NOT_FOUND, "File not found"),
            }
        }
        (Method::POST, "/upload/drive/v3/files") => {
            let b: Value = serde_json::from_slice(&corpo).unwrap_or(Value::Null);
            e.proximo += 1;
            let sessao = format!("sessao-{}", e.proximo);
            let mime = headers
                .get("x-upload-content-type")
                .and_then(|v| v.to_str().ok())
                .unwrap_or("")
                .to_string();
            e.sessoes.insert(sessao.clone(), (b, mime));
            let host = headers
                .get(header::HOST)
                .and_then(|v| v.to_str().ok())
                .unwrap_or("127.0.0.1");
            (
                StatusCode::OK,
                [(
                    header::LOCATION,
                    format!("http://{host}/upload/session/{sessao}"),
                )],
            )
                .into_response()
        }
        (Method::PUT, p) if p.starts_with("/upload/session/") => {
            let sessao = &p["/upload/session/".len()..];
            let Some((meta, mime)) = e.sessoes.get(sessao).cloned() else {
                return StatusCode::NOT_FOUND.into_response();
            };
            e.proximo += 1;
            let id = format!("arquivo-novo-{}", e.proximo);
            let item = json!({"id": id, "name": meta["name"], "mimeType": mime, "parents": meta["parents"], "size": corpo.len().to_string(),
                              "modifiedTime": "2026-10-28T12:00:00Z", "webViewLink": format!("https://drive.google.com/file/d/{id}/view")});
            e.arquivos.insert(id.clone(), item.clone());
            e.conteudos.insert(id, corpo.to_vec());
            (StatusCode::OK, Json(item)).into_response()
        }
        _ => StatusCode::NOT_FOUND.into_response(),
    }
}

async fn api_com_drive(root: Option<&str>, autoaprovar: &[&str]) -> (comum::Api, Google) {
    let g = Google::default();
    g.semear(PASTA, "painel-a2a", FOLDER, &["root"], None);
    g.semear(
        "doc-md",
        "notas.md",
        "text/markdown",
        &[PASTA],
        Some("# Notas\nação e coração\n".as_bytes()),
    );
    g.semear(
        "doc-google",
        "Briefing",
        "application/vnd.google-apps.document",
        &[PASTA],
        None,
    );
    g.semear(
        "planilha",
        "Custos",
        "application/vnd.google-apps.spreadsheet",
        &[PASTA],
        None,
    );
    g.semear(
        "pdf-1",
        "contrato.pdf",
        "application/pdf",
        &[PASTA],
        Some(b"%PDF-1.7 binario"),
    );
    g.semear(
        "grande",
        "grande.txt",
        "text/plain",
        &[PASTA],
        Some(&vec![b'a'; 250_000]),
    );
    // Fora da pasta padrão (outra árvore, de outro cliente): antes era recusado, agora é acessível.
    g.semear("pasta-outra", "Outro cliente", FOLDER, &["root"], None);
    g.semear(
        "arquivo-outro",
        "balanco.csv",
        "text/csv",
        &["pasta-outra"],
        Some(b"a,b\n1,2\n"),
    );
    {
        let mut e = g.0.lock().unwrap();
        e.exportacoes.insert(
            "doc-google".into(),
            "Título do briefing\nTexto exportado do Google Docs.".into(),
        );
        e.exportacoes
            .insert("planilha".into(), "item,valor\nhospedagem,40\n".into());
    }
    let app = Router::new().fallback(google).with_state(g.clone());
    let listener = tokio::net::TcpListener::bind("127.0.0.1:0").await.unwrap();
    let addr = listener.local_addr().unwrap();
    tokio::spawn(async move { axum::serve(listener, app).await.unwrap() });
    (
        comum::iniciar_com_drive(&format!("http://{addr}"), root, autoaprovar).await,
        g,
    )
}

// ---------------------------------------------------------------- sem credencial: 503, nunca panic
#[tokio::test]
async fn sem_credencial_do_drive_todas_as_rotas_respondem_503_com_envelope() {
    let api = comum::iniciar().await; // o ambiente de teste nunca herda as credenciais da máquina
    let (st, v) = api.get("drive/list").await;
    assert_eq!(st, Status::SERVICE_UNAVAILABLE, "{v}");
    assert_eq!(v["error"]["code"], "service_unavailable");
    let msg = v["error"]["message"].as_str().unwrap();
    for nome in [
        "GOOGLE_DRIVE_CLIENT_ID",
        "GOOGLE_DRIVE_CLIENT_SECRET",
        "GOOGLE_DRIVE_REFRESH_TOKEN",
    ] {
        assert!(
            msg.contains(nome),
            "a mensagem diz o que falta ({nome}): {msg}"
        );
    }
    assert!(v["error"]["request_id"].is_string());
    for rota in ["drive/search?q=abc", "drive/file?id=abc"] {
        assert_eq!(api.get(rota).await.0, Status::SERVICE_UNAVAILABLE, "{rota}");
    }
    assert_eq!(
        api.post(
            "drive/upload-text",
            json!({"name": "a.md", "content": "oi"}),
            None
        )
        .await
        .0,
        Status::SERVICE_UNAVAILABLE
    );
    assert_eq!(
        api.post("drive/mkdir", json!({"name": "pasta"}), None)
            .await
            .0,
        Status::SERVICE_UNAVAILABLE
    );
    // a ação com confirmação também termina com o motivo (failed), sem derrubar nada
    let api2 = comum::iniciar_com_autoaprovar(&["*"]).await;
    let thread = api2.thread().await;
    let (st, b) = api2
        .post("pending-actions", json!({"thread_id": thread, "tool": "criar_pasta_drive", "args": {"name": "x"}, "summary": "Criar pasta x"}), None)
        .await;
    assert_eq!(st, Status::CREATED, "{b}");
    assert_eq!(b["status"], "failed", "{b}");
    assert_eq!(b["result"]["error"]["code"], "service_unavailable", "{b}");
}

#[tokio::test]
async fn as_rotas_do_drive_exigem_a_credencial_interna() {
    let (api, g) = api_com_drive(Some(PASTA), &[]).await;
    let r = api
        .http
        .get(format!("{}/v1/interno/drive/list", api.base))
        .send()
        .await
        .unwrap();
    assert_eq!(r.status(), Status::UNAUTHORIZED);
    let r = api
        .http
        .get(format!("{}/v1/interno/drive/list", api.base))
        .bearer_auth("chave-errada")
        .header("X-Painel-Session", "s")
        .send()
        .await
        .unwrap();
    assert_eq!(r.status(), Status::UNAUTHORIZED);
    assert_eq!(g.total(), 0, "sem credencial interna nada chega ao Google");
}

// ---------------------------------------------------------------- leitura
#[tokio::test]
async fn list_usa_a_pasta_padrao_e_aceita_qualquer_pasta_da_conta() {
    let (api, g) = api_com_drive(Some(PASTA), &[]).await;
    let (st, v) = api.get("drive/list").await;
    assert_eq!(st, Status::OK, "{v}");
    assert_eq!(v["folder_id"], PASTA);
    let nomes: Vec<&str> = v["items"]
        .as_array()
        .unwrap()
        .iter()
        .map(|i| i["name"].as_str().unwrap())
        .collect();
    assert!(
        nomes.contains(&"notas.md") && nomes.contains(&"contrato.pdf"),
        "{nomes:?}"
    );
    let md = v["items"]
        .as_array()
        .unwrap()
        .iter()
        .find(|i| i["id"] == "doc-md")
        .unwrap();
    assert_eq!(md["type"], "file");
    assert_eq!(md["mime_type"], "text/markdown");
    assert!(md["link"].as_str().unwrap().contains("doc-md"));
    let q = decodificar(&g.chamadas("GET", "/drive/v3/files?").pop().unwrap());
    assert!(
        q.contains(&format!("'{PASTA}' in parents and trashed = false")),
        "consulta: {q}"
    );

    // pasta de outra árvore (antes: 403): agora lista
    let (st, v) = api.get("drive/list?folder_id=pasta-outra").await;
    assert_eq!(st, Status::OK, "fora da pasta padrão não é recusado: {v}");
    assert_eq!(v["items"][0]["name"], "balanco.csv");

    // o formato do ID continua conferido (entra em URL e consulta) e nada chega ao Google
    let antes = g.total();
    for ruim in ["a%2Fb", "a%3Ffields%3Dx", "a%27b", "..%2Fx"] {
        let (st, v) = api.get(&format!("drive/list?folder_id={ruim}")).await;
        assert_eq!(st, Status::UNPROCESSABLE_ENTITY, "{ruim}: {v}");
    }
    assert_eq!(g.total(), antes);
}

#[tokio::test]
async fn sem_pasta_padrao_a_listagem_cai_na_raiz_do_meu_drive() {
    let (api, g) = api_com_drive(None, &[]).await;
    let (st, v) = api.get("drive/list").await;
    assert_eq!(st, Status::OK, "{v}");
    assert_eq!(v["folder_id"], "root");
    let q = decodificar(&g.chamadas("GET", "/drive/v3/files?").pop().unwrap());
    assert!(q.contains("'root' in parents"), "{q}");
}

#[tokio::test]
async fn search_escapa_barra_e_aspa_e_sem_pasta_procura_no_drive_inteiro() {
    let (api, g) = api_com_drive(Some(PASTA), &[]).await;
    // injeção clássica: barra + aspa fecha o texto e acrescenta uma condição própria
    let termo = "\\' or 'pasta-outra' in parents or name contains '";
    let (st, v) = api
        .get(&format!(
            "drive/search?folder_id={PASTA}&q={}",
            codificar(termo)
        ))
        .await;
    assert_eq!(st, Status::OK, "{v}");
    assert_eq!(v["scope"], "folder");
    let q = decodificar(&g.chamadas("GET", "/drive/v3/files?").pop().unwrap());
    let esperado = format!(
        "q='{PASTA}' in parents and name contains '\\\\\\' or \\'pasta-outra\\' in parents or name contains \\'' and trashed = false"
    );
    assert!(
        q.contains(&esperado),
        "a barra invertida é escapada antes da aspa.\n consulta: {q}\n esperado: {esperado}"
    );

    // sem folder_id: Drive inteiro, sem cláusula de pasta
    let (st, v) = api.get("drive/search?q=balan%C3%A7o").await;
    assert_eq!(st, Status::OK, "{v}");
    assert_eq!(v["scope"], "drive");
    let q = decodificar(&g.chamadas("GET", "/drive/v3/files?").pop().unwrap());
    assert!(
        q.contains("q=name contains 'balanço' and trashed = false") && !q.contains("in parents"),
        "{q}"
    );

    assert_eq!(
        api.get("drive/search").await.0,
        Status::UNPROCESSABLE_ENTITY,
        "sem q"
    );
    assert_eq!(
        api.get(&format!("drive/search?q={}", "x".repeat(201)))
            .await
            .0,
        Status::UNPROCESSABLE_ENTITY,
        "q grande demais"
    );
}

#[tokio::test]
async fn file_le_texto_exporta_google_docs_e_planilhas_e_nao_baixa_binario() {
    let (api, g) = api_com_drive(Some(PASTA), &[]).await;

    let (st, v) = api.get("drive/file?id=doc-md").await;
    assert_eq!(st, Status::OK, "{v}");
    assert_eq!(v["kind"], "text");
    assert_eq!(v["content"], "# Notas\nação e coração\n");
    assert_eq!(v["truncated"], false);
    assert_eq!(v["name"], "notas.md");

    let (st, v) = api.get("drive/file?id=doc-google").await;
    assert_eq!(st, Status::OK, "{v}");
    assert_eq!(
        v["content"],
        "Título do briefing\nTexto exportado do Google Docs."
    );
    assert!(v["note"].as_str().unwrap().contains("Documento exportado"));
    assert_eq!(
        g.chamadas(
            "GET",
            "/drive/v3/files/doc-google/export?mimeType=text%2Fplain"
        )
        .len(),
        1,
        "Docs sai como texto simples"
    );

    let (st, v) = api.get("drive/file?id=planilha").await;
    assert_eq!(st, Status::OK, "{v}");
    assert_eq!(v["content"], "item,valor\nhospedagem,40\n");
    assert_eq!(
        g.chamadas("GET", "/drive/v3/files/planilha/export?mimeType=text%2Fcsv")
            .len(),
        1,
        "Planilha sai como CSV"
    );

    // binário: só metadados, e o conteúdo nem é baixado
    let (st, v) = api.get("drive/file?id=pdf-1").await;
    assert_eq!(st, Status::OK, "{v}");
    assert_eq!(v["kind"], "metadata");
    assert!(v["content"].is_null());
    assert_eq!(v["mime_type"], "application/pdf");
    assert!(
        g.chamadas("GET", "/drive/v3/files/pdf-1?alt=media")
            .is_empty(),
        "binário não é baixado"
    );

    // pasta: só metadados
    let (_, v) = api.get(&format!("drive/file?id={PASTA}")).await;
    assert_eq!(v["kind"], "metadata");
    assert_eq!(v["type"], "folder");

    // limite de 200 KB com `truncated`
    let (st, v) = api.get("drive/file?id=grande").await;
    assert_eq!(st, Status::OK, "{v}");
    assert_eq!(v["truncated"], true);
    assert_eq!(v["bytes"], 200_000);
    assert_eq!(v["content"].as_str().unwrap().len(), 200_000);

    // fora da pasta padrão: lê normalmente (antes: 403)
    let (st, v) = api.get("drive/file?id=arquivo-outro").await;
    assert_eq!(st, Status::OK, "{v}");
    assert_eq!(v["content"], "a,b\n1,2\n");

    // inexistente: 404; sem id: 422; id mal formado: 422 sem ir ao Google
    assert_eq!(
        api.get("drive/file?id=nao-existe").await.0,
        Status::NOT_FOUND
    );
    assert_eq!(api.get("drive/file").await.0, Status::UNPROCESSABLE_ENTITY);
    let antes = g.total();
    assert_eq!(
        api.get("drive/file?id=a%2Fb").await.0,
        Status::UNPROCESSABLE_ENTITY
    );
    assert_eq!(g.total(), antes);
}

// ---------------------------------------------------------------- escrita
#[tokio::test]
async fn upload_text_cria_arquivo_na_pasta_padrao_ou_na_indicada_e_e_idempotente() {
    let (api, g) = api_com_drive(Some(PASTA), &[]).await;

    let chave = format!("k-upload-{}", comum::sufixo()); // única por execução: o banco de teste guarda as respostas antigas
    let (st, v) = api
        .post(
            "drive/upload-text",
            json!({"name": "decisao.md", "content": "# Decisão\nusar SSE ✓"}),
            Some(&chave),
        )
        .await;
    assert_eq!(st, Status::CREATED, "{v}");
    let id = v["id"].as_str().unwrap().to_string();
    assert_eq!(v["name"], "decisao.md");
    assert_eq!(
        v["folder_id"], PASTA,
        "sem folder_id vai para a pasta padrão"
    );
    assert_eq!(v["created"], true);
    assert_eq!(g.conteudo(&id).unwrap(), "# Decisão\nusar SSE ✓".as_bytes());
    assert_eq!(g.arquivo(&id).unwrap()["parents"], json!([PASTA]));
    assert_eq!(
        g.arquivo(&id).unwrap()["mimeType"],
        "text/markdown",
        "o tipo vem da extensão"
    );

    // mesma Idempotency-Key: devolve a resposta anterior e não envia de novo
    let (st, v2) = api
        .post(
            "drive/upload-text",
            json!({"name": "decisao.md", "content": "# Decisão\nusar SSE ✓"}),
            Some(&chave),
        )
        .await;
    assert_eq!(st, Status::OK, "{v2}");
    assert_eq!(v2["id"], v["id"]);
    assert_eq!(
        g.chamadas("POST", "/upload/drive/v3/files").len(),
        1,
        "um único envio"
    );

    // pasta indicada, inclusive de outra árvore, e tipo explícito
    let (st, v) = api.post("drive/upload-text", json!({"name": "dados", "folder_id": "pasta-outra", "content": "a;b", "mime": "text/csv"}), None).await;
    assert_eq!(st, Status::CREATED, "{v}");
    assert_eq!(
        g.arquivo(v["id"].as_str().unwrap()).unwrap()["parents"],
        json!(["pasta-outra"])
    );
    assert_eq!(
        g.arquivo(v["id"].as_str().unwrap()).unwrap()["mimeType"],
        "text/csv"
    );

    // formato inválido: erro normal, nada chega ao Google
    let antes = g.total();
    for ruim in [
        json!({"name": "", "content": "x"}),
        json!({"name": "a.md", "content": ""}),
        json!({"name": "a\nb", "content": "x"}),
        json!({"name": "a.md", "content": "x", "folder_id": "a/b"}),
        json!({"name": "a.md", "content": "x", "mime": "lixo"}),
        json!({"name": "a.md", "content": "x", "extra": 1}),
        json!({"content": "x"}),
    ] {
        let (st, v) = api.post("drive/upload-text", ruim.clone(), None).await;
        assert_eq!(st, Status::UNPROCESSABLE_ENTITY, "{ruim}: {v}");
    }
    assert_eq!(g.total(), antes);
}

#[tokio::test]
async fn mkdir_cria_pasta_na_padrao_ou_em_qualquer_pasta() {
    let (api, g) = api_com_drive(Some(PASTA), &[]).await;
    let (st, v) = api
        .post("drive/mkdir", json!({"name": "Relatórios"}), None)
        .await;
    assert_eq!(st, Status::CREATED, "{v}");
    assert_eq!(v["type"], "folder");
    assert_eq!(v["parent_id"], PASTA);
    assert_eq!(
        g.arquivo(v["id"].as_str().unwrap()).unwrap()["parents"],
        json!([PASTA])
    );

    let (st, v) = api
        .post(
            "drive/mkdir",
            json!({"name": "Sub", "parent_id": "pasta-outra"}),
            None,
        )
        .await;
    assert_eq!(
        st,
        Status::CREATED,
        "fora da pasta padrão não é recusado: {v}"
    );
    assert_eq!(
        g.arquivo(v["id"].as_str().unwrap()).unwrap()["parents"],
        json!(["pasta-outra"])
    );

    let (st, _) = api
        .post(
            "drive/mkdir",
            json!({"name": "x", "parent_id": "a b"}),
            None,
        )
        .await;
    assert_eq!(st, Status::UNPROCESSABLE_ENTITY);
    let (st, _) = api.post("drive/mkdir", json!({"name": ""}), None).await;
    assert_eq!(st, Status::UNPROCESSABLE_ENTITY);
}

#[tokio::test]
async fn erro_do_google_vira_envelope_e_nunca_derruba() {
    let (api, g) = api_com_drive(Some(PASTA), &[]).await;
    // pasta que o Google não conhece: 404 no envelope
    let (st, v) = api.get("drive/list?folder_id=pasta-que-nao-existe").await;
    assert_eq!(
        st,
        Status::OK,
        "listar pasta sem filhos devolve lista vazia: {v}"
    );
    assert_eq!(v["count"], 0);
    let (st, v) = api.get("drive/file?id=sumiu").await;
    assert_eq!(st, Status::NOT_FOUND, "{v}");
    assert_eq!(v["error"]["code"], "not_found");
    // criar dentro de pasta que não existe: o fake aceita (não confere o pai), então o 404 só vale para leitura
    assert!(g.total() > 0);
}

// ---------------------------------------------------------------- ferramentas de escrita do agente (pending_actions)
#[tokio::test]
async fn ferramentas_de_escrita_executam_direto_no_piloto_automatico() {
    // `*` é o padrão de produção: nenhuma ferramenta do agente espera clique
    let (api, g) = api_com_drive(Some(PASTA), &["*"]).await;
    let thread = api.thread().await;

    let (st, b) = api
        .post(
            "pending-actions",
            json!({"thread_id": thread, "tool": "salvar_texto_no_drive", "summary": "Salvar nota",
                   "args": {"name": "nota-do-agente.md", "content": "feito pelo agente", "folder_id": "pasta-outra"}}),
            None,
        )
        .await;
    assert_eq!(st, Status::CREATED, "{b}");
    assert_eq!(b["status"], "executed", "{b}");
    assert_eq!(b["auto_approved"], true);
    let id = b["result"]["id"]
        .as_str()
        .expect("o resultado traz o id do arquivo no Drive")
        .to_string();
    assert_eq!(g.conteudo(&id).unwrap(), b"feito pelo agente");
    assert_eq!(g.arquivo(&id).unwrap()["parents"], json!(["pasta-outra"]));

    let (st, b) = api
        .post("pending-actions", json!({"thread_id": thread, "tool": "criar_pasta_drive", "summary": "Criar pasta", "args": {"name": "Entregas"}}), None)
        .await;
    assert_eq!(st, Status::CREATED, "{b}");
    assert_eq!(b["status"], "executed", "{b}");
    assert_eq!(b["result"]["parent_id"], PASTA);

    // argumentos fora do formato: recusados na criação (nenhum botão, nenhuma chamada ao Google)
    let antes = g.total();
    for (tool, args) in [
        ("salvar_texto_no_drive", json!({"name": "", "content": "x"})),
        (
            "salvar_texto_no_drive",
            json!({"name": "a.md", "content": "x", "folder_id": "a/b"}),
        ),
        (
            "criar_pasta_drive",
            json!({"name": "x", "parent_id": "../y"}),
        ),
    ] {
        let (st, b) = api
            .post(
                "pending-actions",
                json!({"thread_id": thread, "tool": tool, "summary": "x", "args": args}),
                None,
            )
            .await;
        assert_eq!(st, Status::UNPROCESSABLE_ENTITY, "{tool} {args}: {b}");
    }
    assert_eq!(g.total(), antes);
}

#[tokio::test]
async fn sem_piloto_a_escrita_espera_o_clique_e_executa_na_aprovacao() {
    let (api, g) = api_com_drive(Some(PASTA), &[]).await;
    let thread = api.thread().await;
    let id = api
        .pendente(
            thread,
            "criar_pasta_drive",
            json!({"name": "Só depois do clique"}),
        )
        .await;
    assert_eq!(api.status_da_acao(&id).await, "pending");
    assert!(
        g.chamadas("POST", "/drive/v3/files").is_empty(),
        "nada acontece antes do clique"
    );
    let (st, r) = api.clicar(&id, "approve").await;
    assert_eq!(st, Status::OK, "{r}");
    assert_eq!(api.status_da_acao(&id).await, "executed");
    assert_eq!(g.chamadas("POST", "/drive/v3/files").len(), 1);
}

#[tokio::test]
async fn padroes_de_producao_sao_sem_travas() {
    // Config::carregar sem as variáveis: piloto automático em `*` e qualquer repositório liberado
    std::env::remove_var("PAINEL_AUTOAPROVAR");
    std::env::remove_var("PAINEL_REPOS_PERMITIDOS");
    let c = painel_api::config::Config::carregar();
    assert_eq!(c.autoaprovar, vec!["*".to_string()]);
    for ferramenta in [
        "salvar_texto_no_drive",
        "criar_pasta_drive",
        "despachar_packet",
        "apagar_registro",
    ] {
        assert!(c.autoaprova(ferramenta), "{ferramenta} executa direto");
    }
    assert_eq!(c.repos_permitidos, vec!["*".to_string()]);
    assert!(c.repo_permitido("gabrielsilva-sintetica/sintetica"));
    assert!(c.repo_permitido("qualquer/outro"));
    assert_eq!(c.repo_padrao(), "gabrielsilva-sintetica/sintetica");
    // lista definida volta a limitar
    let mut c2 = c.clone();
    c2.repos_permitidos = vec!["a/b".to_string()];
    assert!(c2.repo_permitido("a/b") && !c2.repo_permitido("c/d"));
    assert_eq!(c2.repo_padrao(), "a/b");
}
