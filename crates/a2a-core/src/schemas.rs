use crate::erro::DominioError;
use jsonschema::Validator;
use serde_json::Value;
use std::sync::OnceLock;

pub const SCHEMA_EVENTO_RAW: &str = include_str!("../../../painel/contratos/02_evento.schema.json");
pub const SCHEMA_COMANDO_RAW: &str =
    include_str!("../../../painel/contratos/03_comando.schema.json");
pub const SCHEMA_TASK_PACKET_RAW: &str =
    include_str!("../../../painel/contratos/04_task_packet.schema.json");
pub const SCHEMA_CONTINUIDADE_RAW: &str =
    include_str!("../../../painel/contratos/05_continuidade.schema.json");

static VALIDATOR_EVENTO: OnceLock<Validator> = OnceLock::new();
static VALIDATOR_COMANDO: OnceLock<Validator> = OnceLock::new();
static VALIDATOR_TASK_PACKET: OnceLock<Validator> = OnceLock::new();
static VALIDATOR_CONTINUIDADE: OnceLock<Validator> = OnceLock::new();

fn compilar_validador(raw: &str) -> Validator {
    let value: Value =
        serde_json::from_str(raw).expect("Schema JSON canônico com sintaxe inválida");
    Validator::new(&value).expect("Falha ao compilar validador JSON Schema canônico")
}

pub fn validador_evento() -> &'static Validator {
    VALIDATOR_EVENTO.get_or_init(|| compilar_validador(SCHEMA_EVENTO_RAW))
}

pub fn validador_comando() -> &'static Validator {
    VALIDATOR_COMANDO.get_or_init(|| compilar_validador(SCHEMA_COMANDO_RAW))
}

pub fn validador_task_packet() -> &'static Validator {
    VALIDATOR_TASK_PACKET.get_or_init(|| compilar_validador(SCHEMA_TASK_PACKET_RAW))
}

pub fn validador_continuidade() -> &'static Validator {
    VALIDATOR_CONTINUIDADE.get_or_init(|| compilar_validador(SCHEMA_CONTINUIDADE_RAW))
}

pub fn validar_json_evento(valor: &Value) -> Result<(), DominioError> {
    let validador = validador_evento();
    if let Err(err) = validador.validate(valor) {
        return Err(DominioError::SchemaInvalido(err.to_string()));
    }
    Ok(())
}

pub fn validar_json_comando(valor: &Value) -> Result<(), DominioError> {
    let validador = validador_comando();
    if let Err(err) = validador.validate(valor) {
        return Err(DominioError::SchemaInvalido(err.to_string()));
    }
    Ok(())
}

pub fn validar_json_task_packet(valor: &Value) -> Result<(), DominioError> {
    let validador = validador_task_packet();
    if let Err(err) = validador.validate(valor) {
        return Err(DominioError::SchemaInvalido(err.to_string()));
    }
    Ok(())
}

pub fn validar_json_continuidade(valor: &Value) -> Result<(), DominioError> {
    let validador = validador_continuidade();
    if let Err(err) = validador.validate(valor) {
        return Err(DominioError::SchemaInvalido(err.to_string()));
    }
    Ok(())
}
