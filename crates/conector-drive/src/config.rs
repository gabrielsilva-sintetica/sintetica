use crate::error::{DriveError, Result};
use std::env;

pub const DEFAULT_TOKEN_URL: &str = "https://oauth2.googleapis.com/token";
pub const DEFAULT_API_BASE_URL: &str = "https://www.googleapis.com/drive/v3";
pub const DEFAULT_UPLOAD_BASE_URL: &str = "https://www.googleapis.com/upload/drive/v3";

#[derive(Clone, Debug)]
pub struct DriveConfig {
    pub client_id: String,
    pub client_secret: String,
    pub refresh_token: String,
    pub token_url: String,
    pub api_base_url: String,
    pub upload_base_url: String,
    /// Pasta padrão onde o conector cria coisas (`GOOGLE_DRIVE_ROOT_FOLDER_ID`). Opcional e **não limita** o acesso:
    /// qualquer ID da conta pode ser lido e escrito. Sem ela, o padrão é a raiz do Meu Drive (`root`).
    pub root_folder_id: Option<String>,
}

impl DriveConfig {
    pub fn new(
        client_id: impl Into<String>,
        client_secret: impl Into<String>,
        refresh_token: impl Into<String>,
    ) -> Self {
        Self {
            client_id: client_id.into(),
            client_secret: client_secret.into(),
            refresh_token: refresh_token.into(),
            token_url: DEFAULT_TOKEN_URL.to_string(),
            api_base_url: DEFAULT_API_BASE_URL.to_string(),
            upload_base_url: DEFAULT_UPLOAD_BASE_URL.to_string(),
            root_folder_id: None,
        }
    }

    pub fn with_custom_urls(
        mut self,
        token_url: impl Into<String>,
        api_base_url: impl Into<String>,
        upload_base_url: impl Into<String>,
    ) -> Self {
        self.token_url = token_url.into();
        self.api_base_url = api_base_url.into();
        self.upload_base_url = upload_base_url.into();
        self
    }

    pub fn with_root_folder_id(mut self, root_folder_id: impl Into<String>) -> Self {
        self.root_folder_id = Some(root_folder_id.into());
        self
    }

    pub fn from_env() -> Result<Self> {
        let _ = dotenvy::from_filename_override(".env.local");
        let _ = dotenvy::from_filename(".env.local");
        let _ = dotenvy::from_path("C:/dev/Sintetica-wt/painel-drive/.env.local");
        let _ = dotenvy::dotenv();

        let client_id = env::var("GOOGLE_DRIVE_CLIENT_ID").map_err(|_| {
            DriveError::Config(
                "Variável de ambiente GOOGLE_DRIVE_CLIENT_ID não definida".to_string(),
            )
        })?;

        let client_secret = env::var("GOOGLE_DRIVE_CLIENT_SECRET").map_err(|_| {
            DriveError::Config(
                "Variável de ambiente GOOGLE_DRIVE_CLIENT_SECRET não definida".to_string(),
            )
        })?;

        let refresh_token = env::var("GOOGLE_DRIVE_REFRESH_TOKEN").map_err(|_| {
            DriveError::Config(
                "Variável de ambiente GOOGLE_DRIVE_REFRESH_TOKEN não definida".to_string(),
            )
        })?;

        let token_url =
            env::var("GOOGLE_DRIVE_TOKEN_URL").unwrap_or_else(|_| DEFAULT_TOKEN_URL.to_string());
        let api_base_url = env::var("GOOGLE_DRIVE_API_BASE_URL")
            .unwrap_or_else(|_| DEFAULT_API_BASE_URL.to_string());
        let upload_base_url = env::var("GOOGLE_DRIVE_UPLOAD_BASE_URL")
            .unwrap_or_else(|_| DEFAULT_UPLOAD_BASE_URL.to_string());
        let root_folder_id = env::var("GOOGLE_DRIVE_ROOT_FOLDER_ID").ok();

        Ok(Self {
            client_id,
            client_secret,
            refresh_token,
            token_url,
            api_base_url,
            upload_base_url,
            root_folder_id,
        })
    }
}
