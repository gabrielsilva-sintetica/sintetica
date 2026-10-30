use crate::client::DriveClient;
use crate::error::{DriveError, Result};
use crate::files::DriveFile;
use crate::operations::DEFAULT_FIELDS;
use reqwest::{header, Method, StatusCode};
use serde_json::json;
use std::path::Path;
use std::time::Duration;
use tokio::fs::File;
use tokio::io::{AsyncReadExt, AsyncSeekExt, SeekFrom};
use tokio::time::sleep;
use tracing::{debug, info, warn};

/// Tamanho padrão do chunk de upload: 2 MiB (múltiplo de 256 KiB = 8 * 256 KiB)
pub const DEFAULT_CHUNK_SIZE: usize = 2 * 1024 * 1024;
pub const MIN_CHUNK_SIZE: usize = 256 * 1024;

impl DriveClient {
    /// Inicia uma sessão de upload retomável no Google Drive.
    pub async fn initiate_resumable_upload(
        &self,
        name: &str,
        total_size: u64,
        mime_type: Option<&str>,
        parent_id: Option<&str>,
    ) -> Result<String> {
        self.initiate_resumable_upload_as(name, total_size, mime_type, parent_id, None)
            .await
    }

    /// Igual a `initiate_resumable_upload`, com `target_mime`: o Drive converte o arquivo enviado nesse tipo
    /// (ex.: `.docx` com `application/vnd.google-apps.document` vira Google Doc).
    pub async fn initiate_resumable_upload_as(
        &self,
        name: &str,
        total_size: u64,
        mime_type: Option<&str>,
        parent_id: Option<&str>,
        target_mime: Option<&str>,
    ) -> Result<String> {
        let mime = mime_type.unwrap_or("application/octet-stream");

        let parent = parent_id.unwrap_or_else(|| self.default_folder());
        crate::seguranca::validate_drive_id(parent)?;

        let mut metadata = json!({
            "name": name,
            "parents": [parent],
        });
        if let Some(alvo) = target_mime {
            metadata["mimeType"] = json!(alvo);
        }

        let res = self
            .execute_request(|http, _, token| {
                let url = format!(
                    "{}/files?uploadType=resumable&fields={}",
                    self.config.upload_base_url, DEFAULT_FIELDS
                );

                http.request(Method::POST, &url)
                    .bearer_auth(token)
                    .header("X-Upload-Content-Type", mime)
                    .header("X-Upload-Content-Length", total_size.to_string())
                    .json(&metadata)
            })
            .await?;

        let session_uri = res
            .headers()
            .get(header::LOCATION)
            .and_then(|h| h.to_str().ok())
            .ok_or_else(|| {
                DriveError::Upload("Cabeçalho Location não retornado ao iniciar upload".to_string())
            })?
            .to_string();

        debug!("Sessão de upload iniciada: {}", session_uri);
        Ok(session_uri)
    }

    /// Envia um arquivo local de forma retomável em blocos, sem carregar o arquivo todo em memória.
    pub async fn upload_file(
        &self,
        local_path: impl AsRef<Path>,
        drive_name: Option<&str>,
        parent_id: Option<&str>,
        mime_type: Option<&str>,
        chunk_size_opt: Option<usize>,
    ) -> Result<DriveFile> {
        let path = local_path.as_ref();
        let mut file = File::open(path).await.map_err(DriveError::Io)?;
        let metadata = file.metadata().await.map_err(DriveError::Io)?;
        let total_size = metadata.len();

        let filename = drive_name.unwrap_or_else(|| {
            path.file_name()
                .and_then(|n| n.to_str())
                .unwrap_or("arquivo")
        });

        info!(
            "Iniciando upload de '{}' ({} bytes) para o Drive (parent: {:?})",
            filename, total_size, parent_id
        );

        let chunk_size = chunk_size_opt
            .unwrap_or(DEFAULT_CHUNK_SIZE)
            .max(MIN_CHUNK_SIZE);
        // Garante que o chunk_size é múltiplo exato de 256 KiB
        let chunk_size = (chunk_size / MIN_CHUNK_SIZE) * MIN_CHUNK_SIZE;

        let session_uri = self
            .initiate_resumable_upload(filename, total_size, mime_type, parent_id)
            .await?;

        self.resume_upload(&session_uri, &mut file, total_size, chunk_size)
            .await
    }

    /// Retoma um upload existente a partir de sua session_uri.
    pub async fn resume_upload(
        &self,
        session_uri: &str,
        file: &mut File,
        total_size: u64,
        chunk_size: usize,
    ) -> Result<DriveFile> {
        let mut uploaded_bytes = if total_size > 0 {
            self.query_upload_status(session_uri, total_size).await?
        } else {
            0
        };

        let mut buffer = vec![0u8; chunk_size];

        while uploaded_bytes < total_size || total_size == 0 {
            let chunk_start = uploaded_bytes;
            let remaining = total_size.saturating_sub(chunk_start) as usize;
            let current_chunk_len = if total_size == 0 {
                0
            } else {
                remaining.min(chunk_size)
            };

            file.seek(SeekFrom::Start(chunk_start))
                .await
                .map_err(DriveError::Io)?;

            if current_chunk_len > 0 {
                file.read_exact(&mut buffer[..current_chunk_len])
                    .await
                    .map_err(DriveError::Io)?;
            }

            let chunk_end = if total_size == 0 {
                0
            } else {
                chunk_start + current_chunk_len as u64 - 1
            };

            let range_header = if total_size == 0 {
                "bytes 0-0/0".to_string()
            } else {
                format!("bytes {}-{}/{}", chunk_start, chunk_end, total_size)
            };

            debug!("Enviando chunk: {}", range_header);

            let mut attempt = 0;
            let max_chunk_retries = 5;

            loop {
                let req = self
                    .http
                    .put(session_uri)
                    .header(header::CONTENT_LENGTH, current_chunk_len.to_string())
                    .header("Content-Range", &range_header)
                    .body(buffer[..current_chunk_len].to_vec());

                let res = match req.send().await {
                    Ok(r) => r,
                    Err(err) => {
                        attempt += 1;
                        if attempt > max_chunk_retries {
                            return Err(DriveError::UploadInterrupted {
                                resume_uri: session_uri.to_string(),
                                bytes_received: uploaded_bytes,
                                total_bytes: total_size,
                            });
                        }
                        warn!(
                            "Falha ao enviar chunk ({}), tentativa {}/{}. Consultando estado no Drive...",
                            err, attempt, max_chunk_retries
                        );
                        sleep(Duration::from_millis(500 * attempt as u64)).await;

                        match self.query_upload_status(session_uri, total_size).await {
                            Ok(received) => {
                                uploaded_bytes = received;
                                break;
                            }
                            Err(_) => continue,
                        }
                    }
                };

                let status = res.status();

                if status == StatusCode::OK || status == StatusCode::CREATED {
                    let bytes = res.bytes().await.map_err(DriveError::Http)?;
                    let completed_file: DriveFile = serde_json::from_slice(&bytes)?;
                    info!(
                        "Upload concluído com sucesso! ID: {}, Nome: {}",
                        completed_file.id, completed_file.name
                    );
                    return Ok(completed_file);
                }

                if status.as_u16() == 308 {
                    // 308 Resume Incomplete
                    if let Some(range) = res.headers().get("Range").and_then(|h| h.to_str().ok()) {
                        if let Some(last_byte_str) = range.strip_prefix("bytes=0-") {
                            if let Ok(last_byte) = last_byte_str.parse::<u64>() {
                                uploaded_bytes = last_byte + 1;
                            }
                        }
                    } else {
                        uploaded_bytes = chunk_end + 1;
                    }
                    break;
                }

                if (status == StatusCode::TOO_MANY_REQUESTS || status.is_server_error())
                    && attempt < max_chunk_retries
                {
                    attempt += 1;
                    let backoff = self.calculate_backoff(attempt, None);
                    warn!(
                        "Erro transitório HTTP {} ao enviar chunk. Aguardando {}ms...",
                        status,
                        backoff.as_millis()
                    );
                    sleep(backoff).await;
                    continue;
                }

                // Erro permanente
                return self.parse_error_response(res).await;
            }

            if total_size == 0 {
                break;
            }
        }

        Err(DriveError::Upload(
            "Fluxo de upload finalizou sem confirmação do Drive".to_string(),
        ))
    }

    /// Consulta o estado da sessão de upload no Google Drive (bytes já gravados).
    pub async fn query_upload_status(&self, session_uri: &str, total_size: u64) -> Result<u64> {
        let req = self
            .http
            .put(session_uri)
            .header(header::CONTENT_LENGTH, "0")
            .header("Content-Range", format!("bytes */{}", total_size));

        let res = req.send().await.map_err(DriveError::Http)?;
        let status = res.status();

        if status.as_u16() == 308 {
            if let Some(range) = res.headers().get("Range").and_then(|h| h.to_str().ok()) {
                if let Some(last_byte_str) = range.strip_prefix("bytes=0-") {
                    if let Ok(last_byte) = last_byte_str.parse::<u64>() {
                        return Ok(last_byte + 1);
                    }
                }
            }
            return Ok(0);
        }

        if status == StatusCode::OK || status == StatusCode::CREATED {
            return Ok(total_size);
        }

        Err(DriveError::Upload(format!(
            "Não foi possível consultar estado do upload (HTTP {})",
            status
        )))
    }
}
