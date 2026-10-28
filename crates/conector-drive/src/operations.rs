use crate::client::DriveClient;
use crate::error::{DriveError, Result};
use crate::files::{DriveFile, FileList, FOLDER_MIME_TYPE};
use crate::seguranca::validate_drive_id;
use reqwest::Method;
use serde_json::json;
use tracing::info;

pub const DEFAULT_FIELDS: &str = "id,name,mimeType,size,modifiedTime,webViewLink,parents";
pub const LIST_FIELDS: &str =
    "nextPageToken,files(id,name,mimeType,size,modifiedTime,webViewLink,parents)";

// Sem trava de pasta raiz: qualquer ID da conta é acessível. `GOOGLE_DRIVE_ROOT_FOLDER_ID` é só a pasta padrão onde
// criar coisas (`default_folder`). O que continua é correção, não trava: o ID entra em URL e em consulta, então só o
// formato do Drive passa (`validate_drive_id`); o termo de busca é escapado; "apagar" manda para a lixeira.
impl DriveClient {
    /// Cria uma nova pasta no Google Drive (dentro de `parent_id` ou, sem ele, da pasta padrão).
    pub async fn create_folder(&self, name: &str, parent_id: Option<&str>) -> Result<DriveFile> {
        let parent = parent_id.unwrap_or_else(|| self.default_folder());
        validate_drive_id(parent)?;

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

    /// Obtém os metadados de um arquivo ou pasta pelo ID.
    pub async fn get_metadata(&self, file_id: &str) -> Result<DriveFile> {
        validate_drive_id(file_id)?;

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

    /// Lista os itens de uma pasta (fora da lixeira).
    pub async fn list_files(
        &self,
        folder_id: &str,
        page_size: Option<u32>,
        page_token: Option<&str>,
    ) -> Result<FileList> {
        validate_drive_id(folder_id)?;

        let query = format!("'{}' in parents and trashed = false", folder_id);
        let size = page_size.unwrap_or(100).min(1000);

        let res = self
            .execute_request(|http, base_url, token| {
                let mut req = http
                    .request(Method::GET, format!("{}/files", base_url))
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

    /// Busca por termo no nome. Com `folder_id`, procura entre os itens dessa pasta; sem ele, procura no Drive inteiro
    /// da conta (qualquer profundidade, inclusive compartilhados). Nunca devolve itens da lixeira.
    pub async fn search_files(
        &self,
        name_contains: &str,
        folder_id: Option<&str>,
        page_size: Option<u32>,
    ) -> Result<FileList> {
        let escaped_name = crate::seguranca::escape_query_literal(name_contains);
        let query = match folder_id {
            Some(folder) => {
                validate_drive_id(folder)?;
                format!(
                    "'{}' in parents and name contains '{}' and trashed = false",
                    folder, escaped_name
                )
            }
            None => format!("name contains '{}' and trashed = false", escaped_name),
        };

        let size = page_size.unwrap_or(100).min(1000);

        let res = self
            .execute_request(|http, base_url, token| {
                http.request(Method::GET, format!("{}/files", base_url))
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

    /// Renomeia um arquivo ou pasta.
    pub async fn rename_file(&self, file_id: &str, new_name: &str) -> Result<DriveFile> {
        validate_drive_id(file_id)?;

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

    /// Move um arquivo de uma pasta para outra.
    pub async fn move_file(&self, file_id: &str, new_parent_id: &str) -> Result<DriveFile> {
        validate_drive_id(file_id)?;
        validate_drive_id(new_parent_id)?;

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

    /// Manda um arquivo ou pasta para a **lixeira** do Drive (recuperável). É o que "apagar" significa por padrão.
    pub async fn delete_file(&self, file_id: &str) -> Result<()> {
        validate_drive_id(file_id)?;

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
    /// (por exemplo, o arquivo de um teste). O padrão de "apagar" continua sendo a lixeira (`delete_file`).
    pub async fn delete_file_permanently(&self, file_id: &str) -> Result<()> {
        validate_drive_id(file_id)?;

        info!("Apagando {} do Drive de forma permanente", file_id);

        self.execute_request(|http, base_url, token| {
            let url = format!("{}/files/{}", base_url, file_id);
            http.request(Method::DELETE, &url).bearer_auth(token)
        })
        .await?;

        Ok(())
    }
}
