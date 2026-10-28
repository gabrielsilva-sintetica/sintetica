mod mock_drive_server;

use conector_drive::client::DriveClient;
use conector_drive::config::DriveConfig;
use conector_drive::error::DriveError;
use mock_drive_server::{start_mock_server, MockDriveState};
use reqwest::Method;
use serde_json::json;
use std::sync::atomic::Ordering;
use tokio::fs;

#[tokio::test]
async fn test_b6_1_token_renewal_on_expiration() {
    let state = MockDriveState::default();
    let (addr, _server) = start_mock_server(state.clone()).await;

    let token_url = format!("http://{}/oauth/token", addr);
    let api_url = format!("http://{}/drive/v3", addr);
    let upload_url = format!("http://{}/upload/drive/v3", addr);

    let config = DriveConfig::new("test_client", "test_secret", "test_refresh")
        .with_custom_urls(token_url, api_url, upload_url);

    let client = DriveClient::new(config);

    // 1. Primeira chamada obtém token
    let token1 = client.auth().get_access_token().await.unwrap();
    assert_eq!(token1, "mock-access-token-1");
    assert_eq!(state.token_refresh_count.load(Ordering::SeqCst), 1);

    // 2. Chamada subsequente reutiliza cache
    let token_cached = client.auth().get_access_token().await.unwrap();
    assert_eq!(token_cached, "mock-access-token-1");
    assert_eq!(state.token_refresh_count.load(Ordering::SeqCst), 1);

    // 3. Forçar invalidação (simulando expiração ou 401)
    client.auth().invalidate_cache().await;
    let token2 = client.auth().get_access_token().await.unwrap();
    assert_eq!(token2, "mock-access-token-2");
    assert_eq!(state.token_refresh_count.load(Ordering::SeqCst), 2);
}

#[tokio::test]
async fn test_b6_1_rate_limiting_with_exponential_backoff() {
    let state = MockDriveState::default();
    let (addr, _server) = start_mock_server(state.clone()).await;

    let token_url = format!("http://{}/oauth/token", addr);
    let api_url = format!("http://{}/drive/v3", addr);
    let upload_url = format!("http://{}/upload/drive/v3", addr);

    let config = DriveConfig::new("test_client", "test_secret", "test_refresh")
        .with_custom_urls(token_url, api_url, upload_url);

    let client = DriveClient::new(config).with_backoff_params(5, 50);

    // O endpoint /test-rate-limit retorna 429 nas 2 primeiras tentativas e 200 na 3ª
    let res = client
        .execute_request(|http, base_url, token| {
            let url = format!("{}/test-rate-limit", base_url);
            http.request(Method::GET, &url).bearer_auth(token)
        })
        .await
        .expect("Deveria se recuperar com backoff após receber 429");

    assert!(res.status().is_success());
    assert!(state.rate_limit_hit_count.load(Ordering::SeqCst) >= 3);
}

#[tokio::test]
async fn test_b6_1_resumable_upload_recovery_after_chunk_failure() {
    let state = MockDriveState::default();
    state.chunk_failure_count.store(1, Ordering::SeqCst);

    let (addr, _server) = start_mock_server(state.clone()).await;

    let token_url = format!("http://{}/oauth/token", addr);
    let api_url = format!("http://{}/drive/v3", addr);
    let upload_url = format!("http://{}/upload/drive/v3", addr);

    let config = DriveConfig::new("test_client", "test_secret", "test_refresh")
        .with_custom_urls(token_url, api_url, upload_url)
        .with_root_folder_id("pasta-destino-1");

    let client = DriveClient::new(config).with_backoff_params(5, 50);

    let temp_dir = std::env::temp_dir();
    let temp_file_path = temp_dir.join(format!("test_upload_{}.bin", uuid::Uuid::new_v4()));

    let chunk_size = 256 * 1024;
    let total_bytes = chunk_size * 3;
    let data = vec![0x42u8; total_bytes];
    fs::write(&temp_file_path, &data).await.unwrap();

    let uploaded = client
        .upload_file(
            &temp_file_path,
            Some("arquivo-upload-teste.bin"),
            Some("pasta-destino-1"),
            Some("application/octet-stream"),
            Some(chunk_size),
        )
        .await
        .expect("Upload retomável deve suceder mesmo após falha simulada de chunk");

    assert_eq!(uploaded.name, "arquivo-upload-teste.bin");
    assert_eq!(uploaded.size, Some(total_bytes as u64));

    let _ = fs::remove_file(temp_file_path).await;
}

#[tokio::test]
async fn test_b6_2_indexar_generates_correct_markdown() {
    let state = MockDriveState::default();

    {
        let mut files = state.files.write().await;
        files.insert(
            "file-1".to_string(),
            json!({
                "id": "file-1",
                "name": "r05-captura-desktop.png",
                "mimeType": "image/png",
                "size": "5242880",
                "modifiedTime": "2026-10-28T14:30:00Z",
                "webViewLink": "https://drive.google.com/file/d/file-1/view",
                "parents": ["pasta-teste-1"]
            }),
        );
        files.insert(
            "file-2".to_string(),
            json!({
                "id": "file-2",
                "name": "video-demonstracao.mp4",
                "mimeType": "video/mp4",
                "size": "26214400",
                "modifiedTime": "2026-10-28T15:00:00Z",
                "webViewLink": "https://drive.google.com/file/d/file-2/view",
                "parents": ["pasta-teste-1"]
            }),
        );
        files.insert(
            "subfolder-1".to_string(),
            json!({
                "id": "subfolder-1",
                "name": "capturas",
                "mimeType": "application/vnd.google-apps.folder",
                "modifiedTime": "2026-10-28T10:00:00Z",
                "webViewLink": "https://drive.google.com/drive/folders/subfolder-1",
                "parents": ["pasta-teste-1"]
            }),
        );
        files.insert(
            "pasta-teste-1".to_string(),
            json!({
                "id": "pasta-teste-1",
                "name": "Sintetica Mídia Teste",
                "mimeType": "application/vnd.google-apps.folder",
                "webViewLink": "https://drive.google.com/drive/folders/pasta-teste-1",
                "parents": ["root"]
            }),
        );
    }

    let (addr, _server) = start_mock_server(state.clone()).await;

    let token_url = format!("http://{}/oauth/token", addr);
    let api_url = format!("http://{}/drive/v3", addr);
    let upload_url = format!("http://{}/upload/drive/v3", addr);

    let config = DriveConfig::new("test_client", "test_secret", "test_refresh")
        .with_custom_urls(token_url, api_url, upload_url)
        .with_root_folder_id("pasta-teste-1");

    let client = DriveClient::new(config);

    let temp_out = std::env::temp_dir().join(format!("INDICE_TEST_{}.md", uuid::Uuid::new_v4()));

    let md_content = client
        .update_folder_index("pasta-teste-1", &temp_out)
        .await
        .expect("Deveria gerar o INDICE.md com sucesso");

    assert!(md_content.contains("# Índice de Arquivos — Sintetica Mídia Teste"));
    assert!(md_content.contains("`pasta-teste-1`"));
    assert!(md_content.contains("| Arquivo | Tipo | Tamanho | Modificado em | ID no Drive | Link |"));
    assert!(md_content.contains("r05-captura-desktop.png"));
    assert!(md_content.contains("5.00 MB"));
    assert!(md_content.contains("video-demonstracao.mp4"));
    assert!(md_content.contains("25.00 MB"));
    assert!(md_content.contains("capturas"));
    assert!(md_content.contains("Pasta"));
    assert!(md_content.contains("[Abrir Arquivo](https://drive.google.com/file/d/file-1/view)"));
    assert!(md_content.contains("[Abrir Pasta](https://drive.google.com/drive/folders/subfolder-1)"));

    let _ = fs::remove_file(temp_out).await;
}

#[tokio::test]
async fn test_streaming_download_within_root() {
    let state = MockDriveState::default();

    {
        let mut files = state.files.write().await;
        files.insert(
            "file-download-test".to_string(),
            json!({
                "id": "file-download-test",
                "name": "download.bin",
                "mimeType": "application/octet-stream",
                "parents": ["root-folder-1"]
            }),
        );
    }

    let (addr, _server) = start_mock_server(state.clone()).await;

    let token_url = format!("http://{}/oauth/token", addr);
    let api_url = format!("http://{}/drive/v3", addr);
    let upload_url = format!("http://{}/upload/drive/v3", addr);

    let config = DriveConfig::new("test_client", "test_secret", "test_refresh")
        .with_custom_urls(token_url, api_url, upload_url)
        .with_root_folder_id("root-folder-1");

    let client = DriveClient::new(config);

    let temp_dest = std::env::temp_dir().join(format!("download_{}.bin", uuid::Uuid::new_v4()));

    let summary = client
        .download_file_to_path("file-download-test", &temp_dest)
        .await
        .expect("Download streaming deve completar com sucesso dentro da raiz");

    assert!(summary.total_bytes > 0);
    assert!(!summary.sha256_hex.is_empty());

    let file_bytes = fs::read(&temp_dest).await.unwrap();
    assert_eq!(file_bytes.len() as u64, summary.total_bytes);

    let _ = fs::remove_file(temp_dest).await;
}

#[tokio::test]
async fn test_refusal_when_root_folder_not_configured() {
    let state = MockDriveState::default();
    let (addr, _server) = start_mock_server(state.clone()).await;

    let token_url = format!("http://{}/oauth/token", addr);
    let api_url = format!("http://{}/drive/v3", addr);
    let upload_url = format!("http://{}/upload/drive/v3", addr);

    // Sem configurar root_folder_id
    let config = DriveConfig::new("test_client", "test_secret", "test_refresh")
        .with_custom_urls(token_url, api_url, upload_url);

    let client = DriveClient::new(config);

    // Download deve ser recusado
    let dest = std::env::temp_dir().join("should_not_exist.bin");
    let err = client.download_file_to_path("any-file-id", &dest).await.unwrap_err();
    match err {
        DriveError::RootFolderNotConfigured => {}
        other => panic!("Esperava RootFolderNotConfigured, recebeu: {:?}", other),
    }

    // Listagem deve ser recusada
    let err = client.list_files("any-folder-id", None, None).await.unwrap_err();
    match err {
        DriveError::RootFolderNotConfigured => {}
        other => panic!("Esperava RootFolderNotConfigured, recebeu: {:?}", other),
    }

    // Busca sem pasta alvo deve ser recusada
    let err = client.search_files("termo", None, None).await.unwrap_err();
    match err {
        DriveError::RootFolderNotConfigured => {}
        other => panic!("Esperava RootFolderNotConfigured, recebeu: {:?}", other),
    }
}

#[tokio::test]
async fn test_refusal_on_download_and_list_outside_root() {
    let state = MockDriveState::default();

    {
        let mut files = state.files.write().await;
        // Arquivo e pasta que pertencem a um cliente (fora da raiz permitida)
        files.insert(
            "pasta-cliente-privada".to_string(),
            json!({
                "id": "pasta-cliente-privada",
                "name": "Cliente Confidencial",
                "mimeType": "application/vnd.google-apps.folder",
                "parents": ["root"]
            }),
        );
        files.insert(
            "arquivo-cliente-secreto".to_string(),
            json!({
                "id": "arquivo-cliente-secreto",
                "name": "balanco_financeiro.pdf",
                "mimeType": "application/pdf",
                "parents": ["pasta-cliente-privada"]
            }),
        );
    }

    let (addr, _server) = start_mock_server(state.clone()).await;

    let token_url = format!("http://{}/oauth/token", addr);
    let api_url = format!("http://{}/drive/v3", addr);
    let upload_url = format!("http://{}/upload/drive/v3", addr);

    // A raiz permitida é estritamente "pasta-painel-a2a"
    let config = DriveConfig::new("test_client", "test_secret", "test_refresh")
        .with_custom_urls(token_url, api_url, upload_url)
        .with_root_folder_id("pasta-painel-a2a");

    let client = DriveClient::new(config);

    // 1. Teste de recusa em download de arquivo fora da raiz
    let dest = std::env::temp_dir().join("arquivo_ilegal.pdf");
    let err = client
        .download_file_to_path("arquivo-cliente-secreto", &dest)
        .await
        .unwrap_err();

    match err {
        DriveError::AccessDenied { target_id, root_folder_id, .. } => {
            assert_eq!(target_id, "arquivo-cliente-secreto");
            assert_eq!(root_folder_id, "pasta-painel-a2a");
        }
        other => panic!("Esperava AccessDenied, recebeu: {:?}", other),
    }
    assert!(!dest.exists(), "Nenhum byte deve ter sido gravado!");

    // 2. Teste de recusa em listar pasta de cliente fora da raiz
    let err = client
        .list_files("pasta-cliente-privada", None, None)
        .await
        .unwrap_err();

    match err {
        DriveError::AccessDenied { target_id, root_folder_id, .. } => {
            assert_eq!(target_id, "pasta-cliente-privada");
            assert_eq!(root_folder_id, "pasta-painel-a2a");
        }
        other => panic!("Esperava AccessDenied, recebeu: {:?}", other),
    }

    // 3. Teste de recusa em buscar dentro de pasta fora da raiz
    let err = client
        .search_files("balanco", Some("pasta-cliente-privada"), None)
        .await
        .unwrap_err();

    match err {
        DriveError::AccessDenied { target_id, root_folder_id, .. } => {
            assert_eq!(target_id, "pasta-cliente-privada");
            assert_eq!(root_folder_id, "pasta-painel-a2a");
        }
        other => panic!("Esperava AccessDenied, recebeu: {:?}", other),
    }

    // 4. Teste de recusa em obter metadados fora da raiz
    let err = client
        .get_metadata("arquivo-cliente-secreto")
        .await
        .unwrap_err();

    match err {
        DriveError::AccessDenied { target_id, root_folder_id, .. } => {
            assert_eq!(target_id, "arquivo-cliente-secreto");
            assert_eq!(root_folder_id, "pasta-painel-a2a");
        }
        other => panic!("Esperava AccessDenied, recebeu: {:?}", other),
    }
}

#[tokio::test]
async fn test_nested_subfolder_allowed_within_root() {
    let state = MockDriveState::default();

    {
        let mut files = state.files.write().await;
        // Árvore aninhada: root-permitido -> subfolder-a -> subfolder-b -> arquivo-profundo
        files.insert(
            "subfolder-a".to_string(),
            json!({
                "id": "subfolder-a",
                "name": "Sub A",
                "mimeType": "application/vnd.google-apps.folder",
                "parents": ["root-permitido"]
            }),
        );
        files.insert(
            "subfolder-b".to_string(),
            json!({
                "id": "subfolder-b",
                "name": "Sub B",
                "mimeType": "application/vnd.google-apps.folder",
                "parents": ["subfolder-a"]
            }),
        );
        files.insert(
            "arquivo-profundo".to_string(),
            json!({
                "id": "arquivo-profundo",
                "name": "video_aninhado.mp4",
                "mimeType": "video/mp4",
                "parents": ["subfolder-b"]
            }),
        );
    }

    let (addr, _server) = start_mock_server(state.clone()).await;

    let token_url = format!("http://{}/oauth/token", addr);
    let api_url = format!("http://{}/drive/v3", addr);
    let upload_url = format!("http://{}/upload/drive/v3", addr);

    let config = DriveConfig::new("test_client", "test_secret", "test_refresh")
        .with_custom_urls(token_url, api_url, upload_url)
        .with_root_folder_id("root-permitido");

    let client = DriveClient::new(config);

    // Deve autorizar arquivo-profundo porque sua linhagem de ancestrais leva a root-permitido
    let dest = std::env::temp_dir().join("arquivo_aninhado_baixado.bin");
    let summary = client
        .download_file_to_path("arquivo-profundo", &dest)
        .await
        .expect("Deveria permitir download de arquivo em subpasta profunda dentro da raiz");

    assert!(summary.total_bytes > 0);
    let _ = fs::remove_file(dest).await;
}
