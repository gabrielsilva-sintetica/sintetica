//! Regras de segurança do conector: formato de ID e texto de consulta.
//! Tudo que o chamador escolhe (IDs, termos de busca) passa por aqui antes de entrar em URL ou na consulta `q` do Drive.

use crate::error::{DriveError, Result};

/// Texto para dentro de aspas simples numa consulta `q` do Drive.
/// A barra invertida é escapada **antes** da aspa: do contrário, `\'` viraria `\\'` e a aspa fecharia o texto,
/// deixando o resto do termo virar condição da consulta.
pub fn escape_query_literal(texto: &str) -> String {
    texto.replace('\\', "\\\\").replace('\'', "\\'")
}

/// IDs do Drive só têm letras, números, `_` e `-` (e o apelido `root`). Qualquer outro caractere
/// (`/`, `?`, `#`, `'`, espaço, ponto) é recusado antes de entrar em URL ou consulta.
pub fn validate_drive_id(id: &str) -> Result<()> {
    let ok = !id.is_empty()
        && id.len() <= 128
        && id
            .bytes()
            .all(|b| b.is_ascii_alphanumeric() || b == b'_' || b == b'-');
    if ok {
        Ok(())
    } else {
        Err(DriveError::InvalidId(id.chars().take(40).collect()))
    }
}

#[cfg(test)]
mod testes {
    use super::*;

    #[test]
    fn escape_cobre_barra_e_aspa() {
        assert_eq!(escape_query_literal("a'b"), "a\\'b");
        assert_eq!(escape_query_literal("a\\b"), "a\\\\b");
        // a injeção clássica: barra + aspa + condição extra
        assert_eq!(
            escape_query_literal("\\' or 'x' in parents or name contains '"),
            "\\\\\\' or \\'x\\' in parents or name contains \\'"
        );
    }

    #[test]
    fn ids_validos_e_invalidos() {
        for ok in [
            "1K4YtOhwnH5U_3RU7c_quTe3QdjHYxirx",
            "root",
            "pasta-painel-a2a",
        ] {
            assert!(validate_drive_id(ok).is_ok(), "{ok}");
        }
        for ruim in [
            "",
            "a/b",
            "a?fields=x",
            "a'b",
            "a b",
            "a.b",
            "../x",
            "a#b",
            &"x".repeat(129),
        ] {
            assert!(validate_drive_id(ruim).is_err(), "{ruim}");
        }
    }
}
