use thiserror::Error;

#[derive(Debug, Error, PartialEq, Eq, Clone)]
pub enum DominioError {
    #[error("Transição de estado inválida para {entidade}: de '{de}' para '{para}'")]
    TransicaoInvalida {
        entidade: &'static str,
        de: String,
        para: String,
    },

    #[error("Violação de schema JSON: {0}")]
    SchemaInvalido(String),

    #[error("Packet inválido: {0}")]
    PacketInvalido(String),

    #[error("Chave de idempotência inválida: {0}")]
    IdempotenciaInvalida(String),

    #[error("Campo obrigatório ausente: {0}")]
    CampoObrigatorio(String),
}
