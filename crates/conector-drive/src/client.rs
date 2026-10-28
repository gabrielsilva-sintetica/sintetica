use crate::auth::OAuthManager;
use crate::config::DriveConfig;
use crate::error::{DriveError, Result};
use rand::Rng;
use reqwest::{Client, RequestBuilder, Response, StatusCode};
use serde::Deserialize;

use std::sync::Arc;
use std::time::{Duration, Instant};
use tokio::sync::Mutex;
use tokio::time::sleep;
use tracing::warn;

#[derive(Debug)]
struct TokenBucket {
    tokens: f64,
    max_tokens: f64,
    refill_rate: f64, // tokens por segundo
    last_refill: Instant,
}

impl TokenBucket {
    fn new(max_tokens: f64, refill_rate: f64) -> Self {
        Self {
            tokens: max_tokens,
            max_tokens,
            refill_rate,
            last_refill: Instant::now(),
        }
    }

    async fn acquire(&mut self) {
        loop {
            let now = Instant::now();
            let elapsed = now.duration_since(self.last_refill).as_secs_f64();
            self.tokens = (self.tokens + elapsed * self.refill_rate).min(self.max_tokens);
            self.last_refill = now;

            if self.tokens >= 1.0 {
                self.tokens -= 1.0;
                return;
            }

            let wait_secs = (1.0 - self.tokens) / self.refill_rate;
            let wait_duration = Duration::from_secs_f64(wait_secs.max(0.01));
            sleep(wait_duration).await;
        }
    }
}

#[derive(Deserialize, Debug)]
struct GoogleApiErrorEnvelope {
    error: Option<GoogleApiErrorDetail>,
}

#[derive(Deserialize, Debug)]
struct GoogleApiErrorDetail {
    code: Option<u16>,
    message: Option<String>,
    #[serde(default)]
    errors: Vec<GoogleApiSubError>,
}

#[derive(Deserialize, Debug)]
#[allow(dead_code)]
struct GoogleApiSubError {
    reason: Option<String>,
    message: Option<String>,
}

#[derive(Clone, Debug)]
pub struct DriveClient {
    pub(crate) config: DriveConfig,
    pub(crate) http: Client,
    pub(crate) auth: OAuthManager,
    rate_limiter: Arc<Mutex<TokenBucket>>,
    max_retries: u32,
    base_backoff_ms: u64,
}

impl DriveClient {
    pub fn new(config: DriveConfig) -> Self {
        let http = Client::builder()
            .timeout(Duration::from_secs(60))
            .build()
            .unwrap_or_else(|_| Client::new());

        let auth = OAuthManager::new(config.clone(), http.clone());
        let rate_limiter = Arc::new(Mutex::new(TokenBucket::new(10.0, 10.0)));

        Self {
            config,
            http,
            auth,
            rate_limiter,
            max_retries: 5,
            base_backoff_ms: 500,
        }
    }

    pub fn with_client(config: DriveConfig, http: Client) -> Self {
        let auth = OAuthManager::new(config.clone(), http.clone());
        let rate_limiter = Arc::new(Mutex::new(TokenBucket::new(10.0, 10.0)));

        Self {
            config,
            http,
            auth,
            rate_limiter,
            max_retries: 5,
            base_backoff_ms: 500,
        }
    }

    pub fn with_backoff_params(mut self, max_retries: u32, base_backoff_ms: u64) -> Self {
        self.max_retries = max_retries;
        self.base_backoff_ms = base_backoff_ms;
        self
    }

    pub fn config(&self) -> &DriveConfig {
        &self.config
    }

    pub fn auth(&self) -> &OAuthManager {
        &self.auth
    }

    /// Envia uma requisição HTTP com:
    /// 1. Token OAuth2 obtido ou renovado automaticamente
    /// 2. Rate limiting (~8-10 req/s)
    /// 3. Tratamento de 401 com invalidação e renovação de token
    /// 4. Recuo exponencial com jitter em 429 e 5xx
    pub async fn execute_request<F>(&self, build_request: F) -> Result<Response>
    where
        F: Fn(&Client, &str, &str) -> RequestBuilder,
    {
        let mut attempt = 0;
        let mut refreshed_after_401 = false;

        loop {
            // Rate limiting
            {
                let mut limiter = self.rate_limiter.lock().await;
                limiter.acquire().await;
            }

            let token = self.auth.get_access_token().await?;
            let req = build_request(&self.http, &self.config.api_base_url, &token);

            let res = match req.send().await {
                Ok(r) => r,
                Err(err) => {
                    attempt += 1;
                    if attempt > self.max_retries {
                        return Err(DriveError::Http(err));
                    }
                    let backoff = self.calculate_backoff(attempt, None);
                    warn!(
                        "Erro de rede ao chamar API do Drive ({}), tentativa {}/{}. Aguardando {}ms...",
                        err, attempt, self.max_retries, backoff.as_millis()
                    );
                    sleep(backoff).await;
                    continue;
                }
            };

            let status = res.status();

            if status.is_success() {
                return Ok(res);
            }

            // Tratamento de 401 Unauthorized
            if status == StatusCode::UNAUTHORIZED && !refreshed_after_401 {
                warn!("HTTP 401 Unauthorized recebido da API do Drive. Invalidando cache de token e tentando novamente...");
                self.auth.invalidate_cache().await;
                refreshed_after_401 = true;
                continue;
            }

            // Tratamento de 429 Too Many Requests ou erros transitórios 5xx
            let is_rate_limited = status == StatusCode::TOO_MANY_REQUESTS;
            let is_server_error = status.is_server_error();

            if (is_rate_limited || is_server_error) && attempt < self.max_retries {
                attempt += 1;
                let retry_after_secs = parse_retry_after(&res);
                let backoff = self.calculate_backoff(attempt, retry_after_secs);

                warn!(
                    "Resposta HTTP {} da API do Drive na tentativa {}/{}. Aguardando {}ms (recuo exponencial com jitter)...",
                    status,
                    attempt,
                    self.max_retries,
                    backoff.as_millis()
                );
                sleep(backoff).await;
                continue;
            }

            // Falha permanente ou esgotou tentativas
            return self.parse_error_response(res).await;
        }
    }

    /// Pasta onde o conector cria coisas quando o chamador não diz a pasta: `GOOGLE_DRIVE_ROOT_FOLDER_ID`
    /// se existir; senão a raiz do Meu Drive (`root`). Não limita nada: qualquer ID da conta é acessível.
    pub fn default_folder(&self) -> &str {
        self.config.root_folder_id.as_deref().unwrap_or("root")
    }

    pub(crate) fn calculate_backoff(
        &self,
        attempt: u32,
        retry_after_secs: Option<u64>,
    ) -> Duration {
        if let Some(secs) = retry_after_secs {
            return Duration::from_secs(secs);
        }

        let exponential = self
            .base_backoff_ms
            .saturating_mul(1 << (attempt.min(6) - 1));
        let mut rng = rand::thread_rng();
        let jitter = rng.gen_range(0..200);
        Duration::from_millis(exponential + jitter)
    }

    pub(crate) async fn parse_error_response<T>(&self, res: Response) -> Result<T> {
        let status = res.status().as_u16();
        let bytes = res.bytes().await.map_err(DriveError::Http)?;

        if status == 429 {
            return Err(DriveError::RateLimited {
                retry_after_secs: None,
            });
        }

        if let Ok(envelope) = serde_json::from_slice::<GoogleApiErrorEnvelope>(&bytes) {
            if let Some(err) = envelope.error {
                let code = err
                    .errors
                    .first()
                    .and_then(|e| e.reason.clone())
                    .unwrap_or_else(|| {
                        err.code
                            .map(|c| c.to_string())
                            .unwrap_or_else(|| "api_error".to_string())
                    });
                let message = err
                    .message
                    .unwrap_or_else(|| "Erro desconhecido da API".to_string());

                if status == 404 {
                    return Err(DriveError::NotFound(message));
                }

                return Err(DriveError::Api {
                    status,
                    code,
                    message,
                });
            }
        }

        let body_str = String::from_utf8_lossy(&bytes).to_string();
        if status == 404 {
            return Err(DriveError::NotFound(body_str));
        }

        Err(DriveError::Api {
            status,
            code: format!("http_{status}"),
            message: body_str,
        })
    }
}

fn parse_retry_after(res: &Response) -> Option<u64> {
    res.headers()
        .get(reqwest::header::RETRY_AFTER)
        .and_then(|v| v.to_str().ok())
        .and_then(|s| s.parse::<u64>().ok())
}
