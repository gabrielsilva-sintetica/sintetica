use crate::client::DriveClient;
use crate::error::{DriveError, Result};
use crate::files::DriveFile;
use chrono::Utc;
use std::path::Path;
use tokio::fs;
use tracing::info;

pub fn generate_index_markdown(folder_name: &str, folder_id: &str, files: &[DriveFile]) -> String {
    let now = Utc::now().format("%Y-%m-%d %H:%M:%S UTC").to_string();
    let folder_link = format!("https://drive.google.com/drive/folders/{}", folder_id);

    let mut md = String::new();
    md.push_str(&format!("# Índice de Arquivos — {}\n\n", folder_name));
    md.push_str("> Gerado automaticamente por `conector-drive`. Arquivos pesados (> 5 MB, binários, capturas e vídeos) mantidos no Google Drive para manter o repositório Git leve.\n\n");
    md.push_str(&format!("- **ID da Pasta no Drive:** `{}`\n", folder_id));
    md.push_str(&format!(
        "- **Link da Pasta:** [{}]({})\n",
        folder_link, folder_link
    ));
    md.push_str(&format!("- **Última Atualização:** {}\n", now));
    md.push_str(&format!("- **Total de Itens:** {}\n\n", files.len()));

    md.push_str("| Arquivo | Tipo | Tamanho | Modificado em | ID no Drive | Link |\n");
    md.push_str("|---|---|---|---|---|---|\n");

    if files.is_empty() {
        md.push_str("| *(nenhum arquivo na pasta)* | — | — | — | — | — |\n");
    } else {
        for f in files {
            let tipo = if f.is_folder() { "Pasta" } else { "Arquivo" };
            let tamanho = f.formatted_size();
            let data = f.formatted_date();
            let link = f.drive_link();
            let link_label = if f.is_folder() {
                "Abrir Pasta"
            } else {
                "Abrir Arquivo"
            };

            md.push_str(&format!(
                "| {} | {} | {} | {} | `{}` | [{}]({}) |\n",
                escape_table_cell(&f.name),
                tipo,
                tamanho,
                data,
                f.id,
                link_label,
                link
            ));
        }
    }

    md.push('\n');
    md
}

fn escape_table_cell(text: &str) -> String {
    text.replace('|', "\\|").replace('\n', " ")
}

impl DriveClient {
    /// Atualiza ou cria o arquivo `INDICE.md` no caminho especificado a partir do conteúdo de uma pasta do Drive.
    pub async fn update_folder_index(
        &self,
        folder_id: &str,
        output_file_path: impl AsRef<Path>,
    ) -> Result<String> {
        crate::seguranca::validate_drive_id(folder_id)?;

        let path = output_file_path.as_ref();
        info!("Atualizando índice da pasta {} em {:?}", folder_id, path);

        let folder = self
            .get_metadata(folder_id)
            .await
            .unwrap_or_else(|_| DriveFile {
                id: folder_id.to_string(),
                name: "Pasta do Drive".to_string(),
                mime_type: crate::files::FOLDER_MIME_TYPE.to_string(),
                size: None,
                modified_time: None,
                web_view_link: None,
                parents: None,
            });

        let mut all_files = Vec::new();
        let mut page_token: Option<String> = None;

        loop {
            let list = self
                .list_files(folder_id, Some(100), page_token.as_deref())
                .await?;

            all_files.extend(list.files);

            if let Some(next_token) = list.next_page_token {
                if !next_token.is_empty() {
                    page_token = Some(next_token);
                    continue;
                }
            }
            break;
        }

        let markdown = generate_index_markdown(&folder.name, &folder.id, &all_files);

        if let Some(parent_dir) = path.parent() {
            if !parent_dir.as_os_str().is_empty() {
                fs::create_dir_all(parent_dir)
                    .await
                    .map_err(DriveError::Io)?;
            }
        }

        fs::write(path, &markdown).await.map_err(DriveError::Io)?;
        info!("Índice salvo com sucesso em {:?}", path);

        Ok(markdown)
    }
}
