use crate::client::DriveClient;
use crate::error::{DriveError, Result};
use crate::files::{DriveFile, FileList, FOLDER_MIME_TYPE};
use reqwest::Method;
use serde_json::json;
use tracing::info;

pub const DEFAULT_FIELDS: &str = "id,name,mimeType,size,modifiedTime,webViewLink,parents";
pub const LIST_FIELDS: &str = "nextPageToken,files(id,name,mimeType,size,modifiedTime,webViewLink,parents)";

impl DriveClient {
    /// Cria uma nova pasta no Google Drive dentro da pasta raiz permitida.
    pub async fn create_folder(&self, name: &str, parent_id: Option<&str>) -> Result<DriveFile> {
        let parent = parent_id
            .or(self.config.root_folder_id.as_deref())
            .ok_or(DriveError::RootFolderNotConfigured)?;

        self.assert_within_root(parent).await?;

        info!("Criando pasta '{}' no Drive (parent: {})", name, parent);

        let body = json!({
            "name": name,
            "mimeType": FOLDER_MIME_TYPE,
            "parents": [parent],
        });

        let res = self
            .execute_request(|http, base_url, token| {
                let url = format!("{}/files?fields={}", base_url, DEFAULT_FIELDS);
                http.request(Method::POST, &url)
                    .bearer_auth(token)
                    .json(&body)
            })
            .await?;

        let bytes = res.bytes().await.map_err(DriveError::Http)?;
        let file: DriveFile = serde_json::from_slice(&bytes)?;
        Ok(file)
    }

    /// Obtém os metadados de um arquivo ou pasta pelo ID (com validação de fronteira).
    pub async fn get_metadata(&self, file_id: &str) -> Result<DriveFile> {
        self.assert_within_root(file_id).await?;

        let res = self
            .execute_request(|http, base_url, token| {
                let url = format!("{}/files/{}?fields={}", base_url, file_id, DEFAULT_FIELDS);
                http.request(Method::GET, &url).bearer_auth(token)
            })
            .await?;

        let bytes = res.bytes().await.map_err(DriveError::Http)?;
        let file: DriveFile = serde_json::from_slice(&bytes)?;
        Ok(file)
    }

    /// Lista arquivos dentro de uma pasta específica (somente se estiver dentro da raiz permitida).
    pub async fn list_files(
        &self,
        folder_id: &str,
        page_size: Option<u32>,
        page_token: Option<&str>,
    ) -> Result<FileList> {
        self.assert_within_root(folder_id).await?;

        let query = format!("'{}' in parents and trashed = false", folder_id);
        let size = page_size.unwrap_or(100).min(1000);

        let res = self
            .execute_request(|http, base_url, token| {
                let mut req = http
                    .request(Method::GET, &format!("{}/files", base_url))
                    .bearer_auth(token)
                    .query(&[
                        ("q", query.as_str()),
                        ("fields", LIST_FIELDS),
                        ("pageSize", &size.to_string()),
                        ("orderBy", "folder,name"),
                    ]);

                if let Some(token_val) = page_token {
                    req = req.query(&[("pageToken", token_val)]);
                }

                req
            })
            .await?;

        let bytes = res.bytes().await.map_err(DriveError::Http)?;
        let list: FileList = serde_json::from_slice(&bytes)?;
        Ok(list)
    }

    /// Busca arquivos por termo no nome restrito obrigatoriamente à pasta raiz permitida
    /// ou a uma subpasta validada dentro dela.
    pub async fn search_files(
        &self,
        name_contains: &str,
        folder_id: Option<&str>,
        page_size: Option<u32>,
    ) -> Result<FileList> {
        let target_folder = folder_id
            .or(self.config.root_folder_id.as_deref())
            .ok_or(DriveError::RootFolderNotConfigured)?;

        self.assert_within_root(target_folder).await?;

        let escaped_name = crate::seguranca::escape_query_literal(name_contains);
        let query = format!("'{}' in parents and name contains '{}' and trashed = false", target_folder, escaped_name);

        let size = page_size.unwrap_or(100).min(1000);

        let res = self
            .execute_request(|http, base_url, token| {
                http.request(Method::GET, &format!("{}/files", base_url))
                    .bearer_auth(token)
                    .query(&[
                        ("q", query.as_str()),
                        ("fields", LIST_FIELDS),
                        ("pageSize", &size.to_string()),
                        ("orderBy", "folder,name"),
                    ])
            })
            .await?;

        let bytes = res.bytes().await.map_err(DriveError::Http)?;
        let list: FileList = serde_json::from_slice(&bytes)?;
        Ok(list)
    }

    /// Renomeia um arquivo ou pasta dentro da raiz permitida.
    pub async fn rename_file(&self, file_id: &str, new_name: &str) -> Result<DriveFile> {
        self.assert_within_root(file_id).await?;
        self.assert_not_root(file_id)?;

        info!("Renomeando arquivo {} para '{}'", file_id, new_name);

        let body = json!({
            "name": new_name
        });

        let res = self
            .execute_request(|http, base_url, token| {
                let url = format!("{}/files/{}?fields={}", base_url, file_id, DEFAULT_FIELDS);
                http.request(Method::PATCH, &url)
                    .bearer_auth(token)
                    .json(&body)
            })
            .await?;

        let bytes = res.bytes().await.map_err(DriveError::Http)?;
        let file: DriveFile = serde_json::from_slice(&bytes)?;
        Ok(file)
    }

    /// Move um arquivo de uma pasta para outra (ambas devem estar dentro da raiz permitida).
    pub async fn move_file(&self, file_id: &str, new_parent_id: &str) -> Result<DriveFile> {
        self.assert_within_root(file_id).await?;
        self.assert_not_root(file_id)?;
        self.assert_within_root(new_parent_id).await?;

        info!("Movendo arquivo {} para pasta {}", file_id, new_parent_id);

        let file = self.get_metadata(file_id).await?;
        let old_parents = file.parents.unwrap_or_default().join(",");

        let res = self
            .execute_request(|http, base_url, token| {
                let url = format!("{}/files/{}?fields={}", base_url, file_id, DEFAULT_FIELDS);
                http.request(Method::PATCH, &url)
                    .bearer_auth(token)
                    .query(&[
                        ("addParents", new_parent_id),
                        ("removeParents", &old_parents),
                    ])
                    .json(&json!({}))
            })
            .await?;

        let bytes = res.bytes().await.map_err(DriveError::Http)?;
        let updated: DriveFile = serde_json::from_slice(&bytes)?;
        Ok(updated)
    }

    /// Manda um arquivo ou pasta para a **lixeira** do Drive (recuperável), somente dentro da raiz permitida.
    /// É o que "apagar" significa por padrão; a pasta raiz nunca pode ser apagada.
    pub async fn delete_file(&self, file_id: &str) -> Result<()> {
        self.assert_within_root(file_id).await?;
        self.assert_not_root(file_id)?;

        info!("Movendo {} para a lixeira do Drive", file_id);

        self.execute_request(|http, base_url, token| {
            let url = format!("{}/files/{}?fields=id,trashed", base_url, file_id);
            http.request(Method::PATCH, &url)
                .bearer_auth(token)
                .json(&json!({ "trashed": true }))
        })
        .await?;

        Ok(())
    }

    /// Apaga de vez, sem passar pela lixeira. Só para limpar arquivos que o próprio chamador criou
    /// (por exemplo, o arquivo de um teste); a raiz do painel continua protegida.
    pub async fn delete_file_permanently(&self, file_id: &str) -> Result<()> {
        self.assert_within_root(file_id).await?;
        self.assert_not_root(file_id)?;

        info!("Apagando {} do Drive de forma permanente", file_id);

        self.execute_request(|http, base_url, token| {
            let url = format!("{}/files/{}", base_url, file_id);
            http.request(Method::DELETE, &url).bearer_auth(token)
        })
        .await?;

        Ok(())
    }
}
