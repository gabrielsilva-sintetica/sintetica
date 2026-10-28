use thiserror::Error;

#[derive(Error, Debug)]
pub enum DriveError {
    #[error("Configuração inválida ou ausente: {0}")]
    Config(String),

    #[error("Falha de autenticação OAuth: {0}")]
    Auth(String),

    #[error("Token de acesso expirado")]
    TokenExpired,

    #[error("Erro de requisição HTTP: {0}")]
    Http(#[from] reqwest::Error),

    #[error("Erro da API Google Drive (HTTP {status}): [{code}] {message}")]
    Api {
        status: u16,
        code: String,
        message: String,
    },

    #[error("Limite de taxa excedido (429/Rate Limit). Recomenda-se aguardar {retry_after_secs:?} segundos")]
    RateLimited {
        retry_after_secs: Option<u64>,
    },

    #[error("Recurso não encontrado no Drive: {0}")]
    NotFound(String),

    #[error("Acesso negado: o recurso '{target_id}' está fora da pasta raiz permitida '{root_folder_id}'. Motivo: {reason}")]
    AccessDenied {
        target_id: String,
        root_folder_id: String,
        reason: String,
    },

    #[error("Pasta raiz GOOGLE_DRIVE_ROOT_FOLDER_ID não configurada. O conector exige uma pasta raiz permitida para isolamento e segurança.")]
    RootFolderNotConfigured,

    #[error("Identificador do Drive inválido (só letras, números, '_' e '-'): '{0}'")]
    InvalidId(String),

    #[error("Erro de E/S local: {0}")]
    Io(#[from] std::io::Error),

    #[error("Falha no upload: {0}")]
    Upload(String),

    #[error("Upload interrompido na posição {bytes_received} de {total_bytes}. URI de retomada: {resume_uri}")]
    UploadInterrupted {
        resume_uri: String,
        bytes_received: u64,
        total_bytes: u64,
    },

    #[error("Falha no download em fluxo: {0}")]
    Download(String),

    #[error("Erro de serialização/deserialização JSON: {0}")]
    Json(#[from] serde_json::Error),
}

pub type Result<T> = std::result::Result<T, DriveError>;
