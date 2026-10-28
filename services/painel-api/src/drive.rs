//! Google Drive na `painel-api`: as operações que o agente do chat usa (listar, buscar, ler texto, salvar texto, criar
//! pasta), em cima de `crates/conector-drive`. Sem trava de pasta raiz: o Drive inteiro da conta é acessível;
//! `GOOGLE_DRIVE_ROOT_FOLDER_ID` é só a pasta padrão onde criar coisas. Sem credencial no ambiente, tudo responde 503.
//! Usado pelas rotas `/v1/interno/drive/*` (`rotas/interno_drive.rs`) e pelos executores de `acoes.rs`.
use conector_drive::{seguranca::validate_drive_id, DriveClient, DriveError, DriveFile};
use serde_json::{json, Value};

use crate::{erro::AppError, AppState};

/// Texto devolvido por leitura (200 KB), igual ao do repositório.
pub const LIMITE_LEITURA: usize = conector_drive::LIMITE_TEXTO_PADRAO;
/// Texto aceito num envio (cabe no limite de corpo da API, 2 MB).
pub const LIMITE_ENVIO: usize = 1_000_000;

/// Cliente do Drive ou 503 com a lista (só nomes) do que falta no ambiente.
pub fn cliente(state: &AppState) -> Result<&DriveClient, AppError> {
    state.drive.as_ref().ok_or_else(|| {
        AppError::Unavailable(format!(
            "Drive indisponível: o painel ainda não tem as credenciais do Google Drive (faltam: {}).",
            state.config.drive.faltando().join(", ")
        ))
    })
}

fn curto(t: &str, n: usize) -> String {
    t.chars().take(n).collect()
}

/// Erro do conector → erro do envelope do contrato 06.
pub fn mapear(e: DriveError) -> AppError {
    match e {
        DriveError::Config(m) => AppError::Unavailable(format!("Drive indisponível: {m}")),
        DriveError::Auth(m) => AppError::Unavailable(format!(
            "Drive indisponível: o Google recusou a renovação do token do painel ({})",
            curto(&m, 200)
        )),
        DriveError::TokenExpired => {
            AppError::Unavailable("Drive indisponível: token de acesso expirado".to_string())
        }
        DriveError::InvalidId(id) => AppError::ValidationFailed(format!(
            "ID do Drive inválido: '{id}' (só letras, números, '_' e '-')"
        )),
        DriveError::NotFound(m) => AppError::NotFound(format!(
            "O Drive não encontrou esse item ({})",
            curto(&m, 200)
        )),
        DriveError::RateLimited { retry_after_secs } => AppError::RateLimited {
            message: "O Drive limitou as chamadas; tente de novo em instantes".to_string(),
            retry_after_secs: retry_after_secs.unwrap_or(5),
        },
        DriveError::Api {
            status: 400,
            message,
            ..
        } => AppError::ValidationFailed(format!(
            "O Drive não aceitou o pedido: {}",
            curto(&message, 300)
        )),
        DriveError::Api {
            status,
            code,
            message,
        } => AppError::UpstreamFailed(format!(
            "O Drive respondeu HTTP {status} ({code}): {}",
            curto(&message, 300)
        )),
        DriveError::Http(_) => {
            AppError::UpstreamFailed("Não foi possível falar com o Drive agora".to_string())
        }
        outro => AppError::UpstreamFailed(format!(
            "Falha no Drive: {}",
            curto(&outro.to_string(), 300)
        )),
    }
}

/// ID do Drive em formato válido (ele entra em URL e em consulta).
pub fn validar_id(id: &str) -> Result<(), AppError> {
    validate_drive_id(id).map_err(mapear)
}

/// Nome de arquivo ou pasta: 1 a 200 caracteres, sem caractere de controle.
pub fn validar_nome(nome: &str) -> Result<(), AppError> {
    if nome.trim().is_empty() || nome.chars().count() > 200 || nome.chars().any(|c| c.is_control())
    {
        return Err(AppError::ValidationFailed(
            "'name' deve ter de 1 a 200 caracteres, sem quebra de linha nem caractere de controle"
                .to_string(),
        ));
    }
    Ok(())
}

/// Tipo (MIME) padrão pelo nome do arquivo.
pub fn mime_padrao(nome: &str) -> &'static str {
    match nome
        .rsplit_once('.')
        .map(|(_, e)| e.to_ascii_lowercase())
        .as_deref()
    {
        Some("md" | "markdown") => "text/markdown",
        Some("json") => "application/json",
        Some("csv") => "text/csv",
        Some("html" | "htm") => "text/html",
        Some("xml") => "text/xml",
        _ => "text/plain",
    }
}

/// Confere os argumentos de um envio de texto (usada nas rotas e na criação da `pending_action`).
pub fn validar_texto_novo(
    nome: &str,
    folder_id: Option<&str>,
    conteudo: &str,
    mime: Option<&str>,
) -> Result<(), AppError> {
    validar_nome(nome)?;
    if let Some(f) = folder_id {
        validar_id(f)?;
    }
    if conteudo.is_empty() || conteudo.len() > LIMITE_ENVIO {
        return Err(AppError::ValidationFailed(format!(
            "'content' deve ter de 1 a {LIMITE_ENVIO} bytes de texto"
        )));
    }
    if let Some(m) = mime {
        let ok = !m.is_empty()
            && m.len() <= 100
            && m.split_once('/')
                .is_some_and(|(a, b)| !a.is_empty() && !b.is_empty())
            && m.chars().all(|c| {
                c.is_ascii_alphanumeric() || matches!(c, '/' | '.' | '+' | '-' | ';' | '=' | ' ')
            });
        if !ok {
            return Err(AppError::ValidationFailed(
                "'mime' deve ser um tipo como text/markdown".to_string(),
            ));
        }
    }
    Ok(())
}

fn tamanho(f: &DriveFile) -> Value {
    f.size.map(|n| json!(n)).unwrap_or(Value::Null)
}

/// Item no formato que o modelo lê.
pub fn item(f: &DriveFile) -> Value {
    json!({
        "id": f.id,
        "name": f.name,
        "type": if f.is_folder() { "folder" } else { "file" },
        "mime_type": f.mime_type,
        "size": tamanho(f),
        "modified_at": f.modified_time,
        "link": f.drive_link(),
        "parents": f.parents,
    })
}

pub async fn listar(
    state: &AppState,
    folder_id: Option<&str>,
    limite: u32,
    page_token: Option<&str>,
) -> Result<Value, AppError> {
    let drive = cliente(state)?;
    let pasta = folder_id.unwrap_or_else(|| drive.default_folder());
    let lista = drive
        .list_files(pasta, Some(limite), page_token)
        .await
        .map_err(mapear)?;
    Ok(json!({
        "folder_id": pasta,
        "default_folder": folder_id.is_none(),
        "count": lista.files.len(),
        "items": lista.files.iter().map(item).collect::<Vec<_>>(),
        "next_page_token": lista.next_page_token.filter(|t| !t.is_empty()),
    }))
}

pub async fn buscar(
    state: &AppState,
    q: &str,
    folder_id: Option<&str>,
    limite: u32,
) -> Result<Value, AppError> {
    let drive = cliente(state)?;
    let lista = drive
        .search_files(q, folder_id, Some(limite))
        .await
        .map_err(mapear)?;
    let mais = lista
        .next_page_token
        .as_deref()
        .is_some_and(|t| !t.is_empty());
    Ok(json!({
        "q": q,
        "scope": if folder_id.is_some() { "folder" } else { "drive" },
        "folder_id": folder_id,
        "count": lista.files.len(),
        "truncated": mais,
        "items": lista.files.iter().map(item).collect::<Vec<_>>(),
        "nota": "O termo casa com o NOME do item (não com o conteúdo). Sem folder_id a busca cobre o Drive inteiro da conta.",
    }))
}

pub async fn arquivo(state: &AppState, id: &str) -> Result<Value, AppError> {
    let drive = cliente(state)?;
    let l = drive.read_text(id, LIMITE_LEITURA).await.map_err(mapear)?;
    let mut v = item(&l.arquivo);
    v["kind"] = json!(if l.conteudo.is_some() {
        "text"
    } else {
        "metadata"
    });
    v["content"] = json!(l.conteudo);
    v["truncated"] = json!(l.truncado);
    v["bytes"] = json!(l.bytes);
    v["limit_bytes"] = json!(LIMITE_LEITURA);
    v["note"] = json!(l.observacao);
    Ok(v)
}

/// Cria um arquivo de texto novo (nunca sobrescreve: o Drive aceita nomes repetidos).
pub async fn salvar_texto(
    state: &AppState,
    nome: &str,
    folder_id: Option<&str>,
    conteudo: &str,
    mime: Option<&str>,
) -> Result<Value, AppError> {
    validar_texto_novo(nome, folder_id, conteudo, mime)?;
    let drive = cliente(state)?;
    let pasta = folder_id
        .unwrap_or_else(|| drive.default_folder())
        .to_string();
    let mime = mime.unwrap_or_else(|| mime_padrao(nome));
    let f = drive
        .upload_bytes(nome, conteudo.as_bytes(), Some(mime), Some(&pasta))
        .await
        .map_err(mapear)?;
    let mut v = item(&f);
    v["folder_id"] = json!(pasta);
    v["created"] = json!(true);
    Ok(v)
}

pub async fn criar_pasta(
    state: &AppState,
    nome: &str,
    parent_id: Option<&str>,
) -> Result<Value, AppError> {
    validar_nome(nome)?;
    if let Some(p) = parent_id {
        validar_id(p)?;
    }
    let drive = cliente(state)?;
    let pai = parent_id
        .unwrap_or_else(|| drive.default_folder())
        .to_string();
    let f = drive
        .create_folder(nome, Some(&pai))
        .await
        .map_err(mapear)?;
    let mut v = item(&f);
    v["parent_id"] = json!(pai);
    v["created"] = json!(true);
    Ok(v)
}

#[cfg(test)]
mod testes {
    use super::*;

    #[test]
    fn mime_pelo_nome() {
        assert_eq!(mime_padrao("nota.md"), "text/markdown");
        assert_eq!(mime_padrao("dados.JSON"), "application/json");
        assert_eq!(mime_padrao("tabela.csv"), "text/csv");
        assert_eq!(mime_padrao("sem-extensao"), "text/plain");
    }

    #[test]
    fn validacao_do_envio() {
        assert!(validar_texto_novo("a.md", None, "oi", None).is_ok());
        assert!(validar_texto_novo("", None, "oi", None).is_err());
        assert!(validar_texto_novo("a\nb", None, "oi", None).is_err());
        assert!(validar_texto_novo("a.md", Some("a/b"), "oi", None).is_err());
        assert!(validar_texto_novo("a.md", None, "", None).is_err());
        assert!(validar_texto_novo("a.md", None, "oi", Some("lixo")).is_err());
        assert!(
            validar_texto_novo("a.md", None, "oi", Some("text/markdown; charset=utf-8")).is_ok()
        );
    }
}
