use crate::client::DriveClient;
use crate::error::{DriveError, Result};
use futures_util::StreamExt;
use reqwest::Method;
use sha2::{Digest, Sha256};
use std::path::Path;
use tokio::fs::File;
use tokio::io::AsyncWriteExt;
use tracing::info;

#[derive(Debug, Clone)]
pub struct DownloadSummary {
    pub total_bytes: u64,
    pub sha256_hex: String,
}

impl DriveClient {
    /// Faz o download do arquivo em fluxo contínuo (streaming) gravando diretamente no disco.
    /// Nenhum arquivo completo é mantido em memória.
    pub async fn download_file_to_path(
        &self,
        file_id: &str,
        dest_path: impl AsRef<Path>,
    ) -> Result<DownloadSummary> {
        crate::seguranca::validate_drive_id(file_id)?;

        let path = dest_path.as_ref();
        info!("Iniciando download do arquivo {} para {:?}", file_id, path);

        let res = self
            .execute_request(|http, base_url, token| {
                let url = format!("{}/files/{}?alt=media", base_url, file_id);
                http.request(Method::GET, &url).bearer_auth(token)
            })
            .await?;

        let mut file = File::create(path).await.map_err(DriveError::Io)?;
        let mut stream = res.bytes_stream();

        let mut hasher = Sha256::new();
        let mut total_bytes: u64 = 0;

        while let Some(chunk_res) = stream.next().await {
            let chunk = chunk_res.map_err(DriveError::Http)?;
            total_bytes += chunk.len() as u64;
            hasher.update(&chunk);
            file.write_all(&chunk).await.map_err(DriveError::Io)?;
        }

        file.flush().await.map_err(DriveError::Io)?;

        let hash_result = hasher.finalize();
        let sha256_hex = hex::encode(hash_result);

        info!(
            "Download concluído com sucesso! Total: {} bytes, SHA-256: {}",
            total_bytes, sha256_hex
        );

        Ok(DownloadSummary {
            total_bytes,
            sha256_hex,
        })
    }
}
