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
    assert!(
        md_content.contains("| Arquivo | Tipo | Tamanho | Modificado em | ID no Drive | Link |")
    );
    assert!(md_content.contains("r05-captura-desktop.png"));
    assert!(md_content.contains("5.00 MB"));
    assert!(md_content.contains("video-demonstracao.mp4"));
    assert!(md_content.contains("25.00 MB"));
    assert!(md_content.contains("capturas"));
    assert!(md_content.contains("Pasta"));
    assert!(md_content.contains("[Abrir Arquivo](https://drive.google.com/file/d/file-1/view)"));
    assert!(
        md_content.contains("[Abrir Pasta](https://drive.google.com/drive/folders/subfolder-1)")
    );

    let _ = fs::remove_file(temp_out).await;
}

#[tokio::test]
async fn test_streaming_download_com_pasta_padrao() {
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

// Sem trava de pasta raiz (decisão do Gabriel, 2026-10-28): a raiz configurada é só a pasta padrão onde criar coisas.
fn config_do_mock(addr: std::net::SocketAddr) -> DriveConfig {
    DriveConfig::new("test_client", "test_secret", "test_refresh").with_custom_urls(
        format!("http://{}/oauth/token", addr),
        format!("http://{}/drive/v3", addr),
        format!("http://{}/upload/drive/v3", addr),
    )
}

#[tokio::test]
async fn test_sem_pasta_raiz_configurada_tudo_funciona() {
    let state = MockDriveState::default();
    let (addr, _server) = start_mock_server(state.clone()).await;
    let client = DriveClient::new(config_do_mock(addr));
    assert_eq!(
        client.default_folder(),
        "root",
        "sem GOOGLE_DRIVE_ROOT_FOLDER_ID a pasta padrão é a raiz do Meu Drive"
    );

    let dest = std::env::temp_dir().join(format!("sem_raiz_{}.bin", uuid::Uuid::new_v4()));
    let resumo = client
        .download_file_to_path("any-file-id", &dest)
        .await
        .expect("download sem raiz configurada");
    assert!(resumo.total_bytes > 0);
    let _ = fs::remove_file(dest).await;

    client
        .list_files("any-folder-id", None, None)
        .await
        .expect("listagem sem raiz configurada");
    client
        .search_files("termo", None, None)
        .await
        .expect("busca no Drive inteiro sem raiz configurada");
    let pasta = client
        .create_folder("nova", None)
        .await
        .expect("criar pasta sem raiz configurada");
    assert_eq!(
        pasta.parents.as_deref(),
        Some(&["root".to_string()][..]),
        "vai para a raiz do Meu Drive"
    );
}

#[tokio::test]
async fn test_acessa_itens_de_fora_da_pasta_padrao() {
    let state = MockDriveState::default();
    {
        let mut files = state.files.write().await;
        // Pertencem a outra árvore (nada a ver com a pasta padrão): antes eram recusados, agora são acessíveis.
        files.insert(
            "pasta-outra".to_string(),
            json!({"id": "pasta-outra", "name": "Outra pasta", "mimeType": "application/vnd.google-apps.folder", "parents": ["root"]}),
        );
        files.insert(
            "arquivo-outro".to_string(),
            json!({"id": "arquivo-outro", "name": "relatorio.pdf", "mimeType": "application/pdf", "parents": ["pasta-outra"]}),
        );
    }
    let (addr, _server) = start_mock_server(state.clone()).await;
    let client = DriveClient::new(config_do_mock(addr).with_root_folder_id("pasta-padrao"));

    let dest = std::env::temp_dir().join(format!("fora_{}.pdf", uuid::Uuid::new_v4()));
    client
        .download_file_to_path("arquivo-outro", &dest)
        .await
        .expect("download fora da pasta padrão");
    assert!(dest.exists());
    let _ = fs::remove_file(dest).await;

    client
        .list_files("pasta-outra", None, None)
        .await
        .expect("listar fora da pasta padrão");
    client
        .search_files("relatorio", Some("pasta-outra"), None)
        .await
        .expect("buscar fora da pasta padrão");
    let meta = client
        .get_metadata("arquivo-outro")
        .await
        .expect("metadados fora da pasta padrão");
    assert_eq!(meta.name, "relatorio.pdf");
    // E a pasta nova vai para onde o chamador mandar (não para a padrão).
    let nova = client
        .create_folder("filha", Some("pasta-outra"))
        .await
        .expect("criar dentro de outra pasta");
    assert_eq!(
        nova.parents.as_deref(),
        Some(&["pasta-outra".to_string()][..])
    );
}

#[tokio::test]
async fn test_subpasta_aninhada_baixa_normalmente() {
    let state = MockDriveState::default();
    {
        let mut files = state.files.write().await;
        files.insert(
            "arquivo-profundo".to_string(),
            json!({"id": "arquivo-profundo", "name": "video_aninhado.mp4", "mimeType": "video/mp4", "parents": ["subfolder-b"]}),
        );
    }
    let (addr, _server) = start_mock_server(state.clone()).await;
    let client = DriveClient::new(config_do_mock(addr).with_root_folder_id("root-permitido"));

    let dest = std::env::temp_dir().join(format!("aninhado_{}.bin", uuid::Uuid::new_v4()));
    let summary = client
        .download_file_to_path("arquivo-profundo", &dest)
        .await
        .expect("download de arquivo aninhado");
    assert!(summary.total_bytes > 0);
    let _ = fs::remove_file(dest).await;
}

#[tokio::test]
async fn test_id_com_formato_invalido_ainda_e_recusado_antes_da_rede() {
    // Correção, não trava: o ID entra em URL e consulta; "a/b?x" mudaria o endereço chamado.
    let state = MockDriveState::default();
    let (addr, _server) = start_mock_server(state).await;
    let client = DriveClient::new(config_do_mock(addr));
    assert!(matches!(
        client
            .list_files("a/b?fields=x", None, None)
            .await
            .unwrap_err(),
        DriveError::InvalidId(_)
    ));
    assert!(matches!(
        client.get_metadata("../x").await.unwrap_err(),
        DriveError::InvalidId(_)
    ));
}
