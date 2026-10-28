use crate::config::DriveConfig;
use crate::error::{DriveError, Result};
use reqwest::Client;
use serde::Deserialize;
use std::sync::Arc;
use std::time::{Duration, Instant};
use tokio::sync::RwLock;
use tracing::{debug, info};

#[derive(Debug, Clone)]
struct CachedToken {
    access_token: String,
    expires_at: Instant,
}

#[derive(Deserialize, Debug)]
#[allow(dead_code)]
struct TokenResponse {
    access_token: String,
    expires_in: u64,
    #[serde(default)]
    token_type: Option<String>,
}

#[derive(Deserialize, Debug)]
struct OAuthErrorResponse {
    error: Option<String>,
    error_description: Option<String>,
}

#[derive(Clone, Debug)]
pub struct OAuthManager {
    config: DriveConfig,
    http_client: Client,
    cache: Arc<RwLock<Option<CachedToken>>>,
}

impl OAuthManager {
    pub fn new(config: DriveConfig, http_client: Client) -> Self {
        Self {
            config,
            http_client,
            cache: Arc::new(RwLock::new(None)),
        }
    }

    /// Retorna o token de acesso válido, renovando-o automaticamente via refresh token se necessário.
    pub async fn get_access_token(&self) -> Result<String> {
        // 1. Tenta ler do cache (com margem de segurança de 60 segundos)
        {
            let guard = self.cache.read().await;
            if let Some(ref cached) = *guard {
                if Instant::now() + Duration::from_secs(60) < cached.expires_at {
                    debug!("Reutilizando access token em cache");
                    return Ok(cached.access_token.clone());
                }
            }
        }

        // 2. Cache expirado ou inexistente; adquire write lock para renovar
        let mut guard = self.cache.write().await;
        // Dupla checagem sob o lock de escrita
        if let Some(ref cached) = *guard {
            if Instant::now() + Duration::from_secs(60) < cached.expires_at {
                return Ok(cached.access_token.clone());
            }
        }

        info!("Renovando access token do Google Drive via refresh token...");

        let params = [
            ("client_id", self.config.client_id.as_str()),
            ("client_secret", self.config.client_secret.as_str()),
            ("refresh_token", self.config.refresh_token.as_str()),
            ("grant_type", "refresh_token"),
        ];

        let response = self
            .http_client
            .post(&self.config.token_url)
            .form(&params)
            .send()
            .await
            .map_err(DriveError::Http)?;

        let status = response.status();
        let bytes = response.bytes().await.map_err(DriveError::Http)?;

        if !status.is_success() {
            let err_msg = match serde_json::from_slice::<OAuthErrorResponse>(&bytes) {
                Ok(err_resp) => {
                    format!(
                        "{}: {}",
                        err_resp
                            .error
                            .unwrap_or_else(|| "erro_desconhecido".to_string()),
                        err_resp.error_description.unwrap_or_default()
                    )
                }
                Err(_) => String::from_utf8_lossy(&bytes).to_string(),
            };
            return Err(DriveError::Auth(format!(
                "Falha ao renovar token (HTTP {}): {}",
                status, err_msg
            )));
        }

        let token_resp: TokenResponse = serde_json::from_slice(&bytes).map_err(|e| {
            DriveError::Auth(format!(
                "Resposta inválida do endpoint de token: {} (corpo: {})",
                e,
                String::from_utf8_lossy(&bytes)
            ))
        })?;

        let expires_in_secs = token_resp.expires_in.max(120);
        let expires_at = Instant::now() + Duration::from_secs(expires_in_secs);

        *guard = Some(CachedToken {
            access_token: token_resp.access_token.clone(),
            expires_at,
        });

        info!(
            "Access token renovado com sucesso! Válido por {} segundos.",
            token_resp.expires_in
        );

        Ok(token_resp.access_token)
    }

    /// Invalida o token em cache (forçando renovação na próxima requisição).
    pub async fn invalidate_cache(&self) {
        let mut guard = self.cache.write().await;
        *guard = None;
    }
}
