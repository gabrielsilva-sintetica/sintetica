use a2a_core::DominioError;
use axum::{
    http::{header, HeaderValue, StatusCode},
    response::{IntoResponse, Response},
    Json,
};
use serde::{Deserialize, Serialize};
use serde_json::Value;
use thiserror::Error;
use uuid::Uuid;

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ErrorEnvelope {
    pub error: ErrorBody,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ErrorBody {
    pub code: String,
    pub message: String,
    pub details: Vec<Value>,
    pub request_id: String,
}

#[derive(Debug, Error)]
pub enum AppError {
    #[error("Não autorizado: {0}")]
    Unauthorized(String),

    #[error("Acesso proibido: {0}")]
    Forbidden(String),

    #[error("Recurso não encontrado: {0}")]
    NotFound(String),

    #[error("Falha de validação: {0}")]
    ValidationFailed(String),

    #[error("Conflito: {0}")]
    Conflict(String),

    #[error("Limite de requisições excedido: {message}")]
    RateLimited {
        message: String,
        retry_after_secs: u64,
    },

    #[error("Replay idempotente: {message}")]
    IdempotentReplay { message: String, data: Value },

    #[error("Serviço indisponível: {0}")]
    Unavailable(String),

    #[error("Falha em serviço upstream: {0}")]
    UpstreamFailed(String),

    #[error("Erro interno do servidor: {0}")]
    Internal(String),

    #[error("Erro de domínio: {0}")]
    Dominio(#[from] DominioError),

    #[error("Erro de banco de dados: {0}")]
    Database(#[from] sqlx::Error),
}

impl AppError {
    pub fn code(&self) -> &'static str {
        match self {
            Self::Unauthorized(_) => "unauthorized",
            Self::Forbidden(_) => "forbidden",
            Self::NotFound(_) => "not_found",
            Self::ValidationFailed(_) | Self::Dominio(_) => "validation_failed",
            Self::Conflict(_) => "conflict",
            Self::RateLimited { .. } => "rate_limited",
            Self::IdempotentReplay { .. } => "idempotent_replay",
            Self::Unavailable(_) => "service_unavailable",
            Self::UpstreamFailed(_) => "upstream_failed",
            Self::Internal(_) | Self::Database(_) => "internal",
        }
    }

    pub fn status_code(&self) -> StatusCode {
        match self {
            Self::Unauthorized(_) => StatusCode::UNAUTHORIZED,
            Self::Forbidden(_) => StatusCode::FORBIDDEN,
            Self::NotFound(_) => StatusCode::NOT_FOUND,
            Self::ValidationFailed(_) | Self::Dominio(_) => StatusCode::UNPROCESSABLE_ENTITY,
            Self::Conflict(_) => StatusCode::CONFLICT,
            Self::RateLimited { .. } => StatusCode::TOO_MANY_REQUESTS,
            Self::IdempotentReplay { .. } => StatusCode::OK,
            Self::Unavailable(_) => StatusCode::SERVICE_UNAVAILABLE,
            Self::UpstreamFailed(_) => StatusCode::BAD_GATEWAY,
            Self::Internal(_) | Self::Database(_) => StatusCode::INTERNAL_SERVER_ERROR,
        }
    }

    pub fn message(&self) -> String {
        match self {
            Self::Unauthorized(msg) => msg.clone(),
            Self::Forbidden(msg) => msg.clone(),
            Self::NotFound(msg) => msg.clone(),
            Self::ValidationFailed(msg) => msg.clone(),
            Self::Conflict(msg) => msg.clone(),
            Self::RateLimited { message, .. } => message.clone(),
            Self::IdempotentReplay { message, .. } => message.clone(),
            Self::Unavailable(msg) => msg.clone(),
            Self::UpstreamFailed(msg) => msg.clone(),
            Self::Internal(_) => "Ocorreu um erro interno ao processar a requisição".to_string(),
            Self::Dominio(e) => e.to_string(),
            Self::Database(e) => {
                tracing::error!("Erro de banco sqlx: {e}");
                let s = e.to_string();
                if s.contains("packet_indisponivel")
                    || s.contains("packet_nao_reivindicado_por_este_agente")
                {
                    return "Packet indisponível ou já reivindicado por outro agente".to_string();
                }
                if s.contains("agente_desconhecido") {
                    return "Agente não encontrado ou não registrado".to_string();
                }
                "Erro interno ao consultar banco de dados".to_string()
            }
        }
    }
}

impl IntoResponse for AppError {
    fn into_response(self) -> Response {
        let status = self.status_code();
        let code = self.code().to_string();
        let message = self.message();
        let request_id = Uuid::new_v4().to_string();

        let mut retry_after: Option<u64> = None;
        if let Self::RateLimited {
            retry_after_secs, ..
        } = self
        {
            retry_after = Some(retry_after_secs);
        }

        let body = ErrorEnvelope {
            error: ErrorBody {
                code,
                message,
                details: Vec::new(),
                request_id,
            },
        };

        let mut res = (status, Json(body)).into_response();
        if let Some(secs) = retry_after {
            if let Ok(hval) = HeaderValue::from_str(&secs.to_string()) {
                res.headers_mut().insert(header::RETRY_AFTER, hval);
            }
        }
        res
    }
}
