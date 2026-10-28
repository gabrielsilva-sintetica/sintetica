use crate::erro::DominioError;
use sha2::{Digest, Sha256};

/// Valida se uma chave de idempotência é válida (não vazia, até 255 chars, sem quebra de linha)
pub fn validar_chave_idempotencia(chave: &str) -> Result<(), DominioError> {
    let trim = chave.trim();
    if trim.is_empty() {
        return Err(DominioError::IdempotenciaInvalida(
            "Chave de idempotência não pode ser vazia".to_string(),
        ));
    }
    if trim.len() > 255 {
        return Err(DominioError::IdempotenciaInvalida(
            "Chave de idempotência excede o tamanho máximo de 255 caracteres".to_string(),
        ));
    }
    if trim.chars().any(|c| c.is_control()) {
        return Err(DominioError::IdempotenciaInvalida(
            "Chave de idempotência contém caracteres de controle".to_string(),
        ));
    }
    Ok(())
}

/// Gera hash SHA-256 para conteúdo de continuidade ou payload idempotente
pub fn calcular_sha256(conteudo: &[u8]) -> String {
    let mut hasher = Sha256::new();
    hasher.update(conteudo);
    hex::encode(hasher.finalize())
}

/// Gera chave determinística para documento de continuidade a partir de (repo, path, content_hash)
pub fn chave_continuidade(repo: &str, path: &str, content_hash: &str) -> String {
    format!("{}:{}:{}", repo.trim(), path.trim(), content_hash.trim())
}
