use axum::{
    body::Bytes,
    extract::{Path, Query, State},
    http::{header, HeaderMap, StatusCode},
    response::{IntoResponse, Response},
    routing::{get, post, put},
    Json, Router,
};
use serde_json::json;
use std::collections::HashMap;
use std::net::SocketAddr;
use std::sync::atomic::{AtomicU32, Ordering};
use std::sync::Arc;
use tokio::sync::RwLock;

/// Pedaços recebidos no upload retomável: (faixa de bytes, conteúdo).
pub type PedacosRecebidos = Arc<RwLock<Vec<(String, Vec<u8>)>>>;

#[derive(Clone, Default)]
pub struct MockDriveState {
    pub token_refresh_count: Arc<AtomicU32>,
    pub rate_limit_hit_count: Arc<AtomicU32>,
    pub upload_initiate_count: Arc<AtomicU32>,
    pub chunk_failure_count: Arc<AtomicU32>,
    pub chunks_received: PedacosRecebidos,
    pub files: Arc<RwLock<HashMap<String, serde_json::Value>>>,
}

pub async fn start_mock_server(state: MockDriveState) -> (SocketAddr, tokio::task::JoinHandle<()>) {
    let app = Router::new()
        // OAuth token endpoint
        .route("/oauth/token", post(handle_token))
        // Drive v3 files endpoints
        .route(
            "/drive/v3/files",
            get(handle_list_files).post(handle_create_folder),
        )
        .route(
            "/drive/v3/files/{id}",
            get(handle_get_or_download_file)
                .patch(handle_patch_file)
                .delete(handle_delete_file),
        )
        // Drive v3 upload endpoints
        .route("/upload/drive/v3/files", post(handle_initiate_upload))
        .route("/upload/session/{id}", put(handle_upload_chunk))
        // Rate limited endpoint test
        .route("/drive/v3/test-rate-limit", get(handle_rate_limited))
        .with_state(state);

    let listener = tokio::net::TcpListener::bind("127.0.0.1:0")
        .await
        .expect("Falha ao ligar listener para mock server");
    let addr = listener.local_addr().unwrap();

    let handle = tokio::spawn(async move {
        axum::serve(listener, app).await.unwrap();
    });

    (addr, handle)
}

async fn handle_token(
    State(state): State<MockDriveState>,
    _headers: HeaderMap,
    _body: Bytes,
) -> impl IntoResponse {
    state.token_refresh_count.fetch_add(1, Ordering::SeqCst);
    Json(json!({
        "access_token": format!("mock-access-token-{}", state.token_refresh_count.load(Ordering::SeqCst)),
        "expires_in": 3600,
        "token_type": "Bearer"
    }))
}

async fn handle_list_files(
    State(state): State<MockDriveState>,
    Query(_params): Query<HashMap<String, String>>,
) -> impl IntoResponse {
    let files = state.files.read().await;
    let file_list: Vec<serde_json::Value> = files.values().cloned().collect();

    Json(json!({
        "files": file_list,
        "nextPageToken": null
    }))
}

async fn handle_create_folder(
    State(state): State<MockDriveState>,
    Json(payload): Json<serde_json::Value>,
) -> impl IntoResponse {
    let id = format!("folder-{}", uuid::Uuid::new_v4());
    let mut files = state.files.write().await;
    let name = payload
        .get("name")
        .and_then(|n| n.as_str())
        .unwrap_or("nova-pasta");
    let parents = payload.get("parents").cloned();

    let folder_obj = json!({
        "id": id,
        "name": name,
        "mimeType": "application/vnd.google-apps.folder",
        "parents": parents,
        "modifiedTime": "2026-10-28T12:00:00Z",
        "webViewLink": format!("https://drive.google.com/drive/folders/{}", id)
    });

    files.insert(id.clone(), folder_obj.clone());
    (StatusCode::OK, Json(folder_obj))
}

async fn handle_get_or_download_file(
    State(state): State<MockDriveState>,
    Path(id): Path<String>,
    Query(params): Query<HashMap<String, String>>,
) -> Response {
    if params.get("alt").map(|s| s.as_str()) == Some("media") {
        // Retorna bytes para download
        let content = b"conteudo de teste para download de alta velocidade e streaming continuo";
        return (
            StatusCode::OK,
            [(header::CONTENT_TYPE, "application/octet-stream")],
            content.as_slice(),
        )
            .into_response();
    }

    let files = state.files.read().await;
    if let Some(file) = files.get(&id) {
        return (StatusCode::OK, Json(file.clone())).into_response();
    }

    (
        StatusCode::NOT_FOUND,
        Json(json!({
            "error": {
                "code": 404,
                "message": format!("Arquivo {} não encontrado", id),
                "errors": [{"reason": "notFound"}]
            }
        })),
    )
        .into_response()
}

async fn handle_patch_file(
    State(state): State<MockDriveState>,
    Path(id): Path<String>,
    Query(params): Query<HashMap<String, String>>,
    Json(payload): Json<serde_json::Value>,
) -> impl IntoResponse {
    let mut files = state.files.write().await;
    if let Some(file) = files.get_mut(&id) {
        if let Some(name) = payload.get("name").and_then(|n| n.as_str()) {
            file["name"] = json!(name);
        }
        if let Some(add_parents) = params.get("addParents") {
            file["parents"] = json!([add_parents]);
        }
        return (StatusCode::OK, Json(file.clone())).into_response();
    }

    (StatusCode::NOT_FOUND, "Arquivo não encontrado").into_response()
}

async fn handle_delete_file(
    State(state): State<MockDriveState>,
    Path(id): Path<String>,
) -> impl IntoResponse {
    let mut files = state.files.write().await;
    if files.remove(&id).is_some() {
        StatusCode::NO_CONTENT.into_response()
    } else {
        StatusCode::NOT_FOUND.into_response()
    }
}

async fn handle_initiate_upload(
    State(state): State<MockDriveState>,
    headers: HeaderMap,
    Json(payload): Json<serde_json::Value>,
) -> impl IntoResponse {
    state.upload_initiate_count.fetch_add(1, Ordering::SeqCst);
    let session_id = uuid::Uuid::new_v4().to_string();

    let host = headers
        .get(header::HOST)
        .and_then(|h| h.to_str().ok())
        .unwrap_or("127.0.0.1");

    let location = format!("http://{}/upload/session/{}", host, session_id);

    // Salva metadados prévios
    let name = payload
        .get("name")
        .and_then(|n| n.as_str())
        .unwrap_or("arquivo");
    let file_id = format!("file-{}", session_id);
    let mut files = state.files.write().await;
    files.insert(
        file_id.clone(),
        json!({
            "id": file_id,
            "name": name,
            "mimeType": "application/octet-stream",
            "size": "0",
            "modifiedTime": "2026-10-28T12:00:00Z",
            "webViewLink": format!("https://drive.google.com/file/d/{}/view", file_id)
        }),
    );

    (
        StatusCode::OK,
        [
            (header::LOCATION, location),
            (header::CONTENT_TYPE, "application/json".to_string()),
        ],
        Json(json!({"session": session_id})),
    )
}

async fn handle_upload_chunk(
    State(state): State<MockDriveState>,
    Path(session_id): Path<String>,
    headers: HeaderMap,
    body: Bytes,
) -> Response {
    let content_range = headers
        .get("Content-Range")
        .and_then(|h| h.to_str().ok())
        .unwrap_or("");

    // Se for consulta de status: Content-Range: bytes */total
    if content_range.starts_with("bytes */") {
        let chunks = state.chunks_received.read().await;
        let total_uploaded: usize = chunks.iter().map(|(_, c)| c.len()).sum();
        if total_uploaded == 0 {
            return (
                StatusCode::from_u16(308).unwrap(),
                [(header::CONTENT_TYPE, "text/plain")],
                "Resume Incomplete",
            )
                .into_response();
        }
        let range_header = format!("bytes=0-{}", total_uploaded - 1);
        return (
            StatusCode::from_u16(308).unwrap(),
            [("Range", range_header)],
            "Resume Incomplete",
        )
            .into_response();
    }

    // Simulação de 1 falha proposital para testar retomada se chunk_failure_count > 0
    if state.chunk_failure_count.load(Ordering::SeqCst) > 0 {
        state.chunk_failure_count.fetch_sub(1, Ordering::SeqCst);
        return (
            StatusCode::SERVICE_UNAVAILABLE,
            "Erro temporário de rede simulado",
        )
            .into_response();
    }

    // Parsing do Content-Range: bytes START-END/TOTAL
    let (start, end, total) = parse_content_range(content_range);

    {
        let mut chunks = state.chunks_received.write().await;
        chunks.push((format!("{}-{}", start, end), body.to_vec()));
    }

    let is_last_chunk = end + 1 >= total;

    if is_last_chunk {
        let file_id = format!("file-{}", session_id);
        let completed = json!({
            "id": file_id,
            "name": "arquivo-upload-teste.bin",
            "mimeType": "application/octet-stream",
            "size": total.to_string(),
            "modifiedTime": "2026-10-28T12:00:00Z",
            "webViewLink": format!("https://drive.google.com/file/d/{}/view", file_id)
        });
        (StatusCode::OK, Json(completed)).into_response()
    } else {
        let range_header = format!("bytes=0-{}", end);
        (
            StatusCode::from_u16(308).unwrap(),
            [("Range", range_header)],
            "Resume Incomplete",
        )
            .into_response()
    }
}

async fn handle_rate_limited(State(state): State<MockDriveState>) -> Response {
    let count = state.rate_limit_hit_count.fetch_add(1, Ordering::SeqCst);
    if count < 2 {
        // Retorna 429 nas 2 primeiras tentativas
        return (
            StatusCode::TOO_MANY_REQUESTS,
            [(header::RETRY_AFTER, "1")],
            Json(json!({
                "error": {
                    "code": 429,
                    "message": "User Rate Limit Exceeded",
                    "errors": [{"reason": "rateLimitExceeded"}]
                }
            })),
        )
            .into_response();
    }

    // Sucesso na 3ª tentativa
    (
        StatusCode::OK,
        Json(json!({ "status": "ok", "message": "Recuperado após rate limit!" })),
    )
        .into_response()
}

fn parse_content_range(header_str: &str) -> (u64, u64, u64) {
    // Ex: "bytes 0-524287/1048576"
    let parts = header_str.strip_prefix("bytes ").unwrap_or(header_str);
    let mut split_slash = parts.split('/');
    let range_part = split_slash.next().unwrap_or("0-0");
    let total_part = split_slash.next().unwrap_or("0");

    let total = total_part.parse::<u64>().unwrap_or(0);
    let mut range_split = range_part.split('-');
    let start = range_split
        .next()
        .and_then(|s| s.parse::<u64>().ok())
        .unwrap_or(0);
    let end = range_split
        .next()
        .and_then(|s| s.parse::<u64>().ok())
        .unwrap_or(0);

    (start, end, total)
}
