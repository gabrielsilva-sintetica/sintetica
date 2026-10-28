use conector_drive::client::DriveClient;
use conector_drive::config::DriveConfig;
use conector_drive::error::DriveError;
use sha2::{Digest, Sha256};
use tokio::fs;

#[tokio::test]
#[ignore]
async fn test_real_drive_b6_3_and_boundary_refusal() {
    println!("\n=== INICIANDO TESTE REAL B6-3 NO GOOGLE DRIVE ===");

    // 1. Carrega configuração real do .env.local
    let config = DriveConfig::from_env().expect("Variáveis de ambiente do Drive não encontradas em .env.local");
    assert!(config.root_folder_id.is_some(), "GOOGLE_DRIVE_ROOT_FOLDER_ID é obrigatório para o teste!");
    let root_id = config.root_folder_id.clone().unwrap();

    let client = DriveClient::new(config);

    // Valida token
    let token = client.auth().get_access_token().await.expect("Falha ao obter token OAuth real");
    assert!(!token.is_empty(), "Token OAuth não pode ser vazio");
    println!("1. Autenticação OAuth 2.0 real: SUCESSO");

    // 2. Gera arquivo de teste > 20 MB localmente (22 MiB = 23.068.672 bytes)
    let size_bytes: usize = 22 * 1024 * 1024;
    let temp_dir = std::env::temp_dir();
    let local_file_path = temp_dir.join(format!("sintetica_b6_3_local_{}.bin", uuid::Uuid::new_v4()));
    let download_file_path = temp_dir.join(format!("sintetica_b6_3_down_{}.bin", uuid::Uuid::new_v4()));

    println!("2. Gerando arquivo de teste de 22 MiB ({} bytes)...", size_bytes);

    let mut hasher = Sha256::new();
    let pattern = b"Sintetica A2A Drive Connector Test Block 2026! ";
    let mut data = Vec::with_capacity(size_bytes);
    while data.len() < size_bytes {
        let take = pattern.len().min(size_bytes - data.len());
        data.extend_from_slice(&pattern[..take]);
    }
    hasher.update(&data);
    let original_hash = hex::encode(hasher.finalize());
    println!("   SHA-256 do arquivo original: {}", original_hash);

    fs::write(&local_file_path, &data).await.expect("Falha ao gravar arquivo local de teste");
    assert_eq!(fs::metadata(&local_file_path).await.unwrap().len(), size_bytes as u64);

    // 3. Upload retomável para dentro da pasta raiz permitida
    println!("3. Enviando arquivo para o Drive via upload retomável (dentro de GOOGLE_DRIVE_ROOT_FOLDER_ID)...");
    let filename = format!("b6_3_teste_{}.bin", uuid::Uuid::new_v4());
    let uploaded = client
        .upload_file(
            &local_file_path,
            Some(&filename),
            Some(&root_id),
            Some("application/octet-stream"),
            Some(2 * 1024 * 1024), // Chunks de 2 MiB
        )
        .await
        .expect("Upload no Google Drive falhou");

    println!("   Upload concluído com sucesso!");
    println!("   ID do arquivo no Drive: {}", uploaded.id);
    println!("   Tamanho retornado pelo Drive: {} bytes", uploaded.size.unwrap_or(0));
    assert_eq!(uploaded.size, Some(size_bytes as u64));

    // 4. Download em fluxo contínuo a partir do Drive
    println!("4. Baixando arquivo do Drive em fluxo contínuo...");
    let download_summary = client
        .download_file_to_path(&uploaded.id, &download_file_path)
        .await
        .expect("Download do Google Drive falhou");

    println!("   Download concluído com sucesso!");
    println!("   Bytes recebidos: {}", download_summary.total_bytes);
    println!("   SHA-256 do arquivo baixado:  {}", download_summary.sha256_hex);

    // 5. Verificação de integridade dos hashes (Aceite B6-3)
    assert_eq!(download_summary.total_bytes, size_bytes as u64, "Tamanho baixado diverge!");
    assert_eq!(download_summary.sha256_hex, original_hash, "Hash SHA-256 diverge!");
    println!("5. Verificação de hash: HASHES EXATAMENTE IGUAIS NOS DOIS LADOS!");

    // 6. Testes de recusa de fronteira contra a API real (busca, download, upload fora da raiz)
    println!("6. Testando recusa de fronteira contra IDs fora da árvore permitida...");

    // 6a. Recusa de busca fora da raiz
    println!("   6a. Testando recusa em search fora da raiz ('root')...");
    let search_err = client.search_files("termo", Some("root"), None).await.unwrap_err();
    match search_err {
        DriveError::AccessDenied { .. } => println!("       Recusado com sucesso (AccessDenied)!"),
        other => panic!("Esperava AccessDenied em search, recebeu: {:?}", other),
    }

    // 6b. Recusa de download fora da raiz (ID 'root')
    println!("   6b. Testando recusa em download fora da raiz ('root')...");
    let dummy_dest = temp_dir.join("should_not_exist.bin");
    let download_err = client.download_file_to_path("root", &dummy_dest).await.unwrap_err();
    match download_err {
        DriveError::AccessDenied { .. } => println!("       Recusado com sucesso (AccessDenied)!"),
        other => panic!("Esperava AccessDenied em download, recebeu: {:?}", other),
    }
    assert!(!dummy_dest.exists(), "Nenhum arquivo local deveria ter sido criado!");

    // 6c. Recusa de upload fora da raiz (parent 'root')
    println!("   6c. Testando recusa em upload fora da raiz ('root')...");
    let upload_err = client
        .upload_file(&local_file_path, Some("bloqueado.bin"), Some("root"), None, None)
        .await
        .unwrap_err();
    match upload_err {
        DriveError::AccessDenied { .. } => println!("       Recusado com sucesso (AccessDenied)!"),
        other => panic!("Esperava AccessDenied em upload, recebeu: {:?}", other),
    }

    // 7. Limpeza: remove arquivo de teste do Google Drive e do disco local
    println!("7. Removendo arquivo de teste do Google Drive e do disco local...");
    // O arquivo é do próprio teste: apagar de vez (o `delete_file` comum só manda para a lixeira).
    client.delete_file_permanently(&uploaded.id).await.expect("Falha ao deletar arquivo de teste no Drive");
    println!("   Arquivo {} removido do Drive com sucesso!", uploaded.id);

    let _ = fs::remove_file(&local_file_path).await;
    let _ = fs::remove_file(&download_file_path).await;
    println!("   Arquivos temporários locais removidos com sucesso!");

    println!("\n=== TESTE REAL B6-3 E RECUSAS DE FRONTEIRA CONCLUÍDOS COM SUCESSO TOTAL ===\n");
}
