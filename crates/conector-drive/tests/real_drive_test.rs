use conector_drive::client::DriveClient;
use conector_drive::config::DriveConfig;

use sha2::{Digest, Sha256};
use tokio::fs;

#[tokio::test]
#[ignore]
async fn test_real_drive_b6_3_e_acesso_sem_trava() {
    println!("\n=== INICIANDO TESTE REAL B6-3 NO GOOGLE DRIVE ===");

    // 1. Carrega configuração real do .env.local
    let config = DriveConfig::from_env()
        .expect("Variáveis de ambiente do Drive não encontradas em .env.local");
    assert!(
        config.root_folder_id.is_some(),
        "GOOGLE_DRIVE_ROOT_FOLDER_ID é obrigatório para o teste!"
    );
    let root_id = config.root_folder_id.clone().unwrap();

    let client = DriveClient::new(config);

    // Valida token
    let token = client
        .auth()
        .get_access_token()
        .await
        .expect("Falha ao obter token OAuth real");
    assert!(!token.is_empty(), "Token OAuth não pode ser vazio");
    println!("1. Autenticação OAuth 2.0 real: SUCESSO");

    // 2. Gera arquivo de teste > 20 MB localmente (22 MiB = 23.068.672 bytes)
    let size_bytes: usize = 22 * 1024 * 1024;
    let temp_dir = std::env::temp_dir();
    let local_file_path =
        temp_dir.join(format!("sintetica_b6_3_local_{}.bin", uuid::Uuid::new_v4()));
    let download_file_path =
        temp_dir.join(format!("sintetica_b6_3_down_{}.bin", uuid::Uuid::new_v4()));

    println!(
        "2. Gerando arquivo de teste de 22 MiB ({} bytes)...",
        size_bytes
    );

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

    fs::write(&local_file_path, &data)
        .await
        .expect("Falha ao gravar arquivo local de teste");
    assert_eq!(
        fs::metadata(&local_file_path).await.unwrap().len(),
        size_bytes as u64
    );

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
    println!(
        "   Tamanho retornado pelo Drive: {} bytes",
        uploaded.size.unwrap_or(0)
    );
    assert_eq!(uploaded.size, Some(size_bytes as u64));

    // 4. Download em fluxo contínuo a partir do Drive
    println!("4. Baixando arquivo do Drive em fluxo contínuo...");
    let download_summary = client
        .download_file_to_path(&uploaded.id, &download_file_path)
        .await
        .expect("Download do Google Drive falhou");

    println!("   Download concluído com sucesso!");
    println!("   Bytes recebidos: {}", download_summary.total_bytes);
    println!(
        "   SHA-256 do arquivo baixado:  {}",
        download_summary.sha256_hex
    );

    // 5. Verificação de integridade dos hashes (Aceite B6-3)
    assert_eq!(
        download_summary.total_bytes, size_bytes as u64,
        "Tamanho baixado diverge!"
    );
    assert_eq!(
        download_summary.sha256_hex, original_hash,
        "Hash SHA-256 diverge!"
    );
    println!("5. Verificação de hash: HASHES EXATAMENTE IGUAIS NOS DOIS LADOS!");

    // 6. Sem trava de pasta raiz: o Drive inteiro da conta é acessível (a raiz configurada é só a pasta padrão)
    println!("6. Conferindo acesso ao Drive inteiro (sem trava de raiz)...");
    let achados = client
        .search_files("termo-que-nao-existe-zzz", None, None)
        .await
        .expect("busca no Drive inteiro");
    println!(
        "   6a. busca no Drive inteiro: OK ({} resultados)",
        achados.files.len()
    );
    let raiz_do_meu_drive = client
        .get_metadata("root")
        .await
        .expect("metadados da raiz do Meu Drive");
    println!(
        "   6b. metadados da raiz do Meu Drive: OK ({})",
        raiz_do_meu_drive.mime_type
    );

    // 7. Limpeza: remove arquivo de teste do Google Drive e do disco local
    println!("7. Removendo arquivo de teste do Google Drive e do disco local...");
    // O arquivo é do próprio teste: apagar de vez (o `delete_file` comum só manda para a lixeira).
    client
        .delete_file_permanently(&uploaded.id)
        .await
        .expect("Falha ao deletar arquivo de teste no Drive");
    println!("   Arquivo {} removido do Drive com sucesso!", uploaded.id);

    let _ = fs::remove_file(&local_file_path).await;
    let _ = fs::remove_file(&download_file_path).await;
    println!("   Arquivos temporários locais removidos com sucesso!");

    println!("\n=== TESTE REAL B6-3 CONCLUÍDO COM SUCESSO TOTAL ===\n");
}
