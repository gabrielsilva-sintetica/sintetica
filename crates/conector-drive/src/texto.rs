//! Texto em memória: leitura de arquivos de texto (e exportação de Google Docs/Planilhas/Apresentações) com limite de
//! tamanho, e envio de texto sem passar por arquivo local. Feito para o agente do chat (via `painel-api`).
use crate::client::DriveClient;
use crate::error::{DriveError, Result};
use crate::files::{DriveFile, FOLDER_MIME_TYPE};
use crate::operations::DEFAULT_FIELDS;
use crate::seguranca::validate_drive_id;
use futures_util::StreamExt;
use reqwest::{header, Method, StatusCode};
use std::time::Duration;
use tokio::time::sleep;

/// Limite padrão de texto devolvido por leitura (200 KB).
pub const LIMITE_TEXTO_PADRAO: usize = 200_000;

pub const MIME_DOC: &str = "application/vnd.google-apps.document";
pub const MIME_SHEET: &str = "application/vnd.google-apps.spreadsheet";
pub const MIME_SLIDES: &str = "application/vnd.google-apps.presentation";

/// Como um arquivo vira texto.
#[derive(Debug, Clone, PartialEq, Eq)]
pub enum ModoDeLeitura {
    /// Google Docs/Sheets/Slides: `files.export` para o tipo indicado.
    Exportar(&'static str),
    /// Arquivo de texto: `alt=media`.
    Baixar,
    /// Pasta, binário ou tipo do Google sem exportação de texto: só metadados.
    SoMetadados(&'static str),
}

const MIMES_DE_TEXTO: [&str; 14] = [
    "application/json",
    "application/xml",
    "application/x-yaml",
    "application/yaml",
    "application/javascript",
    "application/x-javascript",
    "application/typescript",
    "application/csv",
    "application/toml",
    "application/sql",
    "application/x-sh",
    "application/x-ndjson",
    "application/x-httpd-php",
    "image/svg+xml",
];

const EXTENSOES_DE_TEXTO: [&str; 27] = [
    "md", "markdown", "txt", "json", "csv", "tsv", "yaml", "yml", "xml", "html", "htm", "css",
    "js", "ts", "tsx", "jsx", "rs", "toml", "sql", "log", "ini", "env", "sh", "py", "ps1",
    "ndjson", "svg",
];

/// Decide como ler um arquivo a partir do tipo (MIME) e do nome.
pub fn modo_de_leitura(mime: &str, nome: &str) -> ModoDeLeitura {
    match mime {
        FOLDER_MIME_TYPE => ModoDeLeitura::SoMetadados("é uma pasta: liste o conteúdo dela"),
        MIME_DOC => ModoDeLeitura::Exportar("text/plain"),
        MIME_SHEET => ModoDeLeitura::Exportar("text/csv"),
        MIME_SLIDES => ModoDeLeitura::Exportar("text/plain"),
        m if m.starts_with("application/vnd.google-apps.") => {
            ModoDeLeitura::SoMetadados("tipo do Google sem exportação de texto")
        }
        m if m.starts_with("text/") || MIMES_DE_TEXTO.contains(&m) => ModoDeLeitura::Baixar,
        m if m.is_empty() || m == "application/octet-stream" => {
            let ext = nome.rsplit_once('.').map(|(_, e)| e.to_ascii_lowercase());
            match ext {
                Some(e) if EXTENSOES_DE_TEXTO.contains(&e.as_str()) => ModoDeLeitura::Baixar,
                _ => ModoDeLeitura::SoMetadados("arquivo binário: só os metadados"),
            }
        }
        _ => ModoDeLeitura::SoMetadados("arquivo binário: só os metadados"),
    }
}

/// Texto lido de um arquivo do Drive.
#[derive(Debug, Clone)]
pub struct LeituraDeTexto {
    pub arquivo: DriveFile,
    /// `None` quando só há metadados (pasta, binário, tipo sem exportação).
    pub conteudo: Option<String>,
    /// O texto foi cortado no limite.
    pub truncado: bool,
    /// Bytes de texto devolvidos.
    pub bytes: usize,
    /// Explicação curta (o que foi exportado, por que não há texto...).
    pub observacao: Option<String>,
}

/// Corta `buf` em uma fronteira UTF-8 válida. `Err(())` = os bytes não são texto UTF-8.
fn para_texto(mut buf: Vec<u8>, truncado: bool) -> std::result::Result<String, ()> {
    if buf.contains(&0) {
        return Err(());
    }
    match std::str::from_utf8(&buf) {
        Ok(_) => {}
        Err(e) if truncado && e.error_len().is_none() => buf.truncate(e.valid_up_to()),
        Err(_) => return Err(()),
    }
    let t = String::from_utf8(buf).map_err(|_| ())?;
    Ok(t.strip_prefix('\u{feff}').map(String::from).unwrap_or(t))
}

impl DriveClient {
    /// Lê um arquivo como texto, até `limite` bytes. Google Docs e Apresentações saem como texto simples, Planilhas como
    /// CSV (primeira aba); arquivos de texto são lidos direto; binários devolvem só os metadados.
    pub async fn read_text(&self, file_id: &str, limite: usize) -> Result<LeituraDeTexto> {
        validate_drive_id(file_id)?;

        let res = self
            .execute_request(|http, base_url, token| {
                let url = format!("{}/files/{}?fields={}", base_url, file_id, DEFAULT_FIELDS);
                http.request(Method::GET, &url).bearer_auth(token)
            })
            .await?;
        let bytes = res.bytes().await.map_err(DriveError::Http)?;
        let arquivo: DriveFile = serde_json::from_slice(&bytes)?;

        let modo = modo_de_leitura(&arquivo.mime_type, &arquivo.name);
        let (res, observacao) = match modo {
            ModoDeLeitura::SoMetadados(motivo) => {
                return Ok(LeituraDeTexto {
                    arquivo,
                    conteudo: None,
                    truncado: false,
                    bytes: 0,
                    observacao: Some(motivo.to_string()),
                });
            }
            ModoDeLeitura::Exportar(mime) => {
                let res = self
                    .execute_request(|http, base_url, token| {
                        http.request(
                            Method::GET,
                            format!("{}/files/{}/export", base_url, file_id),
                        )
                        .bearer_auth(token)
                        .query(&[("mimeType", mime)])
                    })
                    .await?;
                let nota = match arquivo.mime_type.as_str() {
                    MIME_SHEET => "Planilha exportada como CSV (só a primeira aba)",
                    MIME_SLIDES => "Apresentação exportada como texto simples",
                    _ => "Documento exportado como texto simples",
                };
                (res, Some(nota.to_string()))
            }
            ModoDeLeitura::Baixar => {
                let res = self
                    .execute_request(|http, base_url, token| {
                        http.request(
                            Method::GET,
                            format!("{}/files/{}?alt=media", base_url, file_id),
                        )
                        .bearer_auth(token)
                    })
                    .await?;
                (res, None)
            }
        };

        let mut buf: Vec<u8> = Vec::new();
        let mut truncado = false;
        let mut fluxo = res.bytes_stream();
        while let Some(pedaco) = fluxo.next().await {
            let pedaco = pedaco.map_err(DriveError::Http)?;
            if buf.len() + pedaco.len() > limite {
                buf.extend_from_slice(&pedaco[..limite - buf.len()]);
                truncado = true;
                break;
            }
            buf.extend_from_slice(&pedaco);
        }

        match para_texto(buf, truncado) {
            Ok(texto) => {
                let n = texto.len();
                Ok(LeituraDeTexto {
                    arquivo,
                    conteudo: Some(texto),
                    truncado,
                    bytes: n,
                    observacao,
                })
            }
            Err(()) => Ok(LeituraDeTexto {
                arquivo,
                conteudo: None,
                truncado: false,
                bytes: 0,
                observacao: Some(
                    "o conteúdo não é texto UTF-8 (parece binário): só os metadados".to_string(),
                ),
            }),
        }
    }

    /// Cria um arquivo de texto novo a partir de bytes em memória (upload retomável de uma só rodada).
    /// Sem `parent_id`, vai para a pasta padrão (`GOOGLE_DRIVE_ROOT_FOLDER_ID` ou o Meu Drive).
    pub async fn upload_bytes(
        &self,
        name: &str,
        conteudo: &[u8],
        mime_type: Option<&str>,
        parent_id: Option<&str>,
    ) -> Result<DriveFile> {
        self.upload_bytes_as(name, conteudo, mime_type, parent_id, None)
            .await
    }

    /// Igual a `upload_bytes`, com conversão: `target_mime` = `application/vnd.google-apps.document` grava um `.docx`
    /// como Google Doc.
    pub async fn upload_bytes_as(
        &self,
        name: &str,
        conteudo: &[u8],
        mime_type: Option<&str>,
        parent_id: Option<&str>,
        target_mime: Option<&str>,
    ) -> Result<DriveFile> {
        let total = conteudo.len() as u64;
        let sessao = self
            .initiate_resumable_upload_as(name, total, mime_type, parent_id, target_mime)
            .await?;

        let mut tentativa = 0u32;
        loop {
            let mut req = self
                .http
                .put(&sessao)
                .header(header::CONTENT_LENGTH, total.to_string())
                .body(conteudo.to_vec());
            if total > 0 {
                req = req.header("Content-Range", format!("bytes 0-{}/{}", total - 1, total));
            }
            let res = match req.send().await {
                Ok(r) => r,
                Err(e) => {
                    tentativa += 1;
                    if tentativa > 3 {
                        return Err(DriveError::Http(e));
                    }
                    sleep(Duration::from_millis(300 * tentativa as u64)).await;
                    continue;
                }
            };
            let status = res.status();
            if status == StatusCode::OK || status == StatusCode::CREATED {
                let b = res.bytes().await.map_err(DriveError::Http)?;
                return Ok(serde_json::from_slice(&b)?);
            }
            if (status == StatusCode::TOO_MANY_REQUESTS || status.is_server_error())
                && tentativa < 3
            {
                tentativa += 1;
                sleep(self.calculate_backoff(tentativa, None)).await;
                continue;
            }
            return self.parse_error_response(res).await;
        }
    }

    /// Atalho: texto (`&str`) para um arquivo novo.
    pub async fn upload_text(
        &self,
        name: &str,
        texto: &str,
        mime_type: Option<&str>,
        parent_id: Option<&str>,
    ) -> Result<DriveFile> {
        self.upload_bytes(
            name,
            texto.as_bytes(),
            Some(mime_type.unwrap_or("text/plain")),
            parent_id,
        )
        .await
    }
}

#[cfg(test)]
mod testes {
    use super::*;

    #[test]
    fn modo_por_tipo_e_extensao() {
        assert_eq!(
            modo_de_leitura(MIME_DOC, "x"),
            ModoDeLeitura::Exportar("text/plain")
        );
        assert_eq!(
            modo_de_leitura(MIME_SHEET, "x"),
            ModoDeLeitura::Exportar("text/csv")
        );
        assert_eq!(
            modo_de_leitura(MIME_SLIDES, "x"),
            ModoDeLeitura::Exportar("text/plain")
        );
        assert_eq!(
            modo_de_leitura("text/markdown", "a.md"),
            ModoDeLeitura::Baixar
        );
        assert_eq!(
            modo_de_leitura("application/json", "a.json"),
            ModoDeLeitura::Baixar
        );
        assert_eq!(
            modo_de_leitura("application/octet-stream", "notas.MD"),
            ModoDeLeitura::Baixar
        );
        assert!(matches!(
            modo_de_leitura("application/pdf", "a.pdf"),
            ModoDeLeitura::SoMetadados(_)
        ));
        assert!(matches!(
            modo_de_leitura("video/mp4", "a.mp4"),
            ModoDeLeitura::SoMetadados(_)
        ));
        assert!(matches!(
            modo_de_leitura(FOLDER_MIME_TYPE, "pasta"),
            ModoDeLeitura::SoMetadados(_)
        ));
        assert!(matches!(
            modo_de_leitura("application/vnd.google-apps.form", "f"),
            ModoDeLeitura::SoMetadados(_)
        ));
        assert!(matches!(
            modo_de_leitura("application/octet-stream", "video.mp4"),
            ModoDeLeitura::SoMetadados(_)
        ));
    }

    #[test]
    fn corte_respeita_utf8() {
        let t = "ação".as_bytes().to_vec(); // 'ç' e 'ã' têm 2 bytes
        assert_eq!(para_texto(t.clone(), false).unwrap(), "ação");
        assert_eq!(para_texto(t[..2].to_vec(), true).unwrap(), "a"); // cortou no meio do 'ç'
        assert!(para_texto(t[..2].to_vec(), false).is_err());
        assert!(para_texto(vec![b'a', 0, b'b'], false).is_err());
        assert_eq!(
            para_texto("\u{feff}oi".as_bytes().to_vec(), false).unwrap(),
            "oi"
        );
    }
}
