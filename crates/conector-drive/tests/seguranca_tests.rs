//! Testes de correção do conector: escape da consulta, lixeira por padrão e IDs com formato perigoso (sem trava de pasta raiz).
//! Usa um servidor falso que GRAVA cada chamada recebida, para provar também o que **não** foi enviado ao Drive.

use axum::{
    body::Bytes,
    extract::State,
    http::{Method, StatusCode, Uri},
    response::{IntoResponse, Response},
    Json, Router,
};
use conector_drive::{DriveClient, DriveConfig, DriveError};
use serde_json::{json, Value};
use std::sync::{Arc, Mutex};

const RAIZ: &str = "pasta-raiz";

#[derive(Clone, Default)]
struct Gravador {
    chamadas: Arc<Mutex<Vec<(String, String, String)>>>, // método, caminho+consulta, corpo
}

impl Gravador {
    fn de(&self, metodo: &str) -> Vec<(String, String)> {
        self.chamadas
            .lock()
            .unwrap()
            .iter()
            .filter(|c| c.0 == metodo)
            .map(|c| (c.1.clone(), c.2.clone()))
            .collect()
    }
    fn arquivos_tocados(&self) -> usize {
        self.chamadas
            .lock()
            .unwrap()
            .iter()
            .filter(|c| c.1.starts_with("/drive/v3/files/"))
            .count()
    }
}

async fn tratar(State(g): State<Gravador>, metodo: Method, uri: Uri, corpo: Bytes) -> Response {
    let caminho = uri.path().to_string();
    g.chamadas.lock().unwrap().push((
        metodo.to_string(),
        uri.to_string(),
        String::from_utf8_lossy(&corpo).to_string(),
    ));
    if caminho == "/oauth/token" {
        return Json(json!({"access_token": "t", "expires_in": 3600, "token_type": "Bearer"}))
            .into_response();
    }
    if caminho == "/drive/v3/files" {
        return Json(json!({"files": []})).into_response();
    }
    if let Some(id) = caminho.strip_prefix("/drive/v3/files/") {
        return match metodo {
            Method::GET => {
                // pasta-raiz > arquivo-dentro ; pasta-cliente > arquivo-fora (a pasta do cliente não leva à raiz)
                let pais: Vec<&str> = match id {
                    "arquivo-dentro" => vec![RAIZ],
                    "arquivo-fora" => vec!["pasta-cliente"],
                    _ => vec![],
                };
                Json(json!({"id": id, "name": id, "parents": pais})).into_response()
            }
            Method::DELETE => StatusCode::NO_CONTENT.into_response(),
            _ => Json(json!({"id": id, "name": "x", "trashed": true})).into_response(),
        };
    }
    StatusCode::NOT_FOUND.into_response()
}

async fn montar() -> (DriveClient, Gravador) {
    let g = Gravador::default();
    let app = Router::new().fallback(tratar).with_state(g.clone());
    let listener = tokio::net::TcpListener::bind("127.0.0.1:0").await.unwrap();
    let addr = listener.local_addr().unwrap();
    tokio::spawn(async move { axum::serve(listener, app).await.unwrap() });
    let config = DriveConfig::new("c", "s", "r")
        .with_custom_urls(
            format!("http://{addr}/oauth/token"),
            format!("http://{addr}/drive/v3"),
            format!("http://{addr}/upload/drive/v3"),
        )
        .with_root_folder_id(RAIZ);
    (DriveClient::new(config), g)
}

/// Decodifica `%XX` e `+` de uma consulta (o suficiente para conferir o valor de `q`).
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

fn valor_de_q(uri: &str) -> String {
    let consulta = uri.split_once('?').map(|x| x.1).unwrap_or("");
    let q = consulta
        .split('&')
        .find_map(|p| p.strip_prefix("q="))
        .expect("consulta sem q");
    decodificar(q)
}

#[tokio::test]
async fn busca_escapa_barra_invertida_e_aspa() {
    let (cliente, g) = montar().await;
    // injeção clássica: barra + aspa fecha o texto e acrescenta condição própria
    let termo = "\\' or 'pasta-cliente' in parents or name contains '";
    cliente
        .search_files(termo, Some(RAIZ), None)
        .await
        .expect("busca na pasta deve passar");
    let listas = g.de("GET");
    let uri = &listas
        .iter()
        .find(|(u, _)| u.starts_with("/drive/v3/files?"))
        .expect("lista não chamada")
        .0;
    let q = valor_de_q(uri);
    let esperado = format!(
        "'{RAIZ}' in parents and name contains '\\\\\\' or \\'pasta-cliente\\' in parents or name contains \\'' and trashed = false"
    );
    assert_eq!(
        q, esperado,
        "a barra invertida precisa ser escapada antes da aspa"
    );
}

#[tokio::test]
async fn apagar_manda_para_a_lixeira_e_nao_apaga_de_vez() {
    let (cliente, g) = montar().await;
    cliente
        .delete_file("arquivo-dentro")
        .await
        .expect("lixeira");
    assert!(
        g.de("DELETE").is_empty(),
        "nenhum DELETE (apagar de vez) pode sair"
    );
    let patches = g.de("PATCH");
    assert_eq!(patches.len(), 1);
    assert!(patches[0].0.starts_with("/drive/v3/files/arquivo-dentro"));
    let corpo: Value = serde_json::from_str(&patches[0].1).unwrap();
    assert_eq!(corpo, json!({"trashed": true}));
}

#[tokio::test]
async fn apagar_de_vez_exige_o_metodo_explicito() {
    let (cliente, g) = montar().await;
    cliente
        .delete_file_permanently("arquivo-dentro")
        .await
        .expect("apagar de vez");
    assert_eq!(g.de("DELETE").len(), 1);
    assert!(g.de("PATCH").is_empty());
}

#[tokio::test]
async fn sem_trava_de_raiz_qualquer_id_pode_ser_renomeado_movido_e_apagado() {
    // Decisão do Gabriel (2026-10-28): a plataforma é interna e interconectada; a pasta raiz virou só a pasta padrão.
    let (cliente, g) = montar().await;
    cliente
        .rename_file(RAIZ, "outro")
        .await
        .expect("renomear a pasta padrão");
    cliente
        .rename_file("arquivo-fora", "x")
        .await
        .expect("renomear item de outra árvore");
    cliente
        .move_file("arquivo-fora", "arquivo-dentro")
        .await
        .expect("mover item de outra árvore");
    cliente
        .delete_file("arquivo-fora")
        .await
        .expect("apagar (lixeira) item de outra árvore");
    cliente
        .delete_file(RAIZ)
        .await
        .expect("apagar (lixeira) a pasta padrão");
    assert!(
        g.de("DELETE").is_empty(),
        "apagar continua indo para a lixeira, nunca DELETE"
    );
    assert!(g.de("PATCH").len() >= 4);
}

#[tokio::test]
async fn busca_sem_pasta_procura_no_drive_inteiro() {
    let (cliente, g) = montar().await;
    cliente
        .search_files("relatório", None, None)
        .await
        .expect("busca no Drive inteiro");
    let listas = g.de("GET");
    let uri = &listas
        .iter()
        .find(|(u, _)| u.starts_with("/drive/v3/files?"))
        .expect("lista não chamada")
        .0;
    assert_eq!(
        valor_de_q(uri),
        "name contains 'relatório' and trashed = false"
    );
}

#[tokio::test]
async fn ids_com_caracteres_perigosos_sao_recusados_antes_da_rede() {
    let (cliente, g) = montar().await;
    for ruim in ["a/b", "a?fields=x", "a'b", "../x", "a b", "a#b"] {
        assert!(
            matches!(
                cliente.list_files(ruim, None, None).await.unwrap_err(),
                DriveError::InvalidId(_)
            ),
            "list {ruim}"
        );
        assert!(
            matches!(
                cliente
                    .search_files("x", Some(ruim), None)
                    .await
                    .unwrap_err(),
                DriveError::InvalidId(_)
            ),
            "search {ruim}"
        );
        assert!(
            matches!(
                cliente.delete_file(ruim).await.unwrap_err(),
                DriveError::InvalidId(_)
            ),
            "delete {ruim}"
        );
    }
    assert_eq!(
        g.arquivos_tocados(),
        0,
        "nenhuma chamada a /files/{{id}} pode ter saído"
    );
}
