use crate::erro::DominioError;
use crate::schemas::validar_json_task_packet;
use regex::Regex;
use serde::{Deserialize, Serialize};
use serde_json::Value;
use std::sync::OnceLock;

static REGEX_BRANCH: OnceLock<Regex> = OnceLock::new();
static REGEX_REF_COMMIT: OnceLock<Regex> = OnceLock::new();
static REGEX_PACKET_CODE: OnceLock<Regex> = OnceLock::new();

fn regex_branch() -> &'static Regex {
    REGEX_BRANCH
        .get_or_init(|| Regex::new(r"^(feat|fix|chore|assets|polish)/[a-z0-9._-]+$").unwrap())
}

fn regex_ref_commit() -> &'static Regex {
    REGEX_REF_COMMIT.get_or_init(|| Regex::new(r"^[0-9a-f]{7,40}$").unwrap())
}

fn regex_packet_code() -> &'static Regex {
    REGEX_PACKET_CODE.get_or_init(|| Regex::new(r"^PKT-[0-9]{8}-[0-9]{3}$").unwrap())
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct TaskPacket {
    pub schema: String,
    pub code: String,
    pub project: String,
    pub title: String,
    pub assignee: PacketAssignee,
    pub repo: String,
    pub branch: String,
    pub ref_commit: String,
    pub objective_md: String,
    /// Opcional (decisão do Gabriel, 2026-10-28): ausente ou vazio vale.
    #[serde(default)]
    pub read: Vec<String>,
    /// Opcional: ausente ou vazio vale.
    #[serde(default)]
    pub touch: Vec<String>,
    /// Opcional: ausente ou vazio vale.
    #[serde(default)]
    pub do_not_touch: Vec<String>,
    #[serde(default)]
    pub invariants: Vec<String>,
    /// Opcional e só DADO: texto livre ou lista (qualquer forma). Ausente ou vazio vale; nada confere nem exige aceite.
    #[serde(default = "aceite_vazio")]
    pub acceptance: Value,
    pub budget_hint: BudgetHint,
    #[serde(default)]
    pub delegation: Option<Value>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct PacketAssignee {
    pub tool: String,
    #[serde(default)]
    pub preferred_account: Option<String>,
    #[serde(default)]
    pub reason: Option<String>,
}

/// Valor padrão de `acceptance` quando o packet não traz o campo (ou traz `null`): lista vazia.
fn aceite_vazio() -> Value {
    Value::Array(Vec::new())
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct BudgetHint {
    pub layer: String,
    #[serde(default)]
    pub max_minutes: Option<u32>,
    #[serde(default)]
    pub max_usd: Option<f64>,
}

impl TaskPacket {
    /// Validação completa: valida contra o schema JSON canônico E contra as invariantes de domínio.
    pub fn validar_valor_json(val: &Value) -> Result<Self, DominioError> {
        validar_json_task_packet(val)?;
        let packet: Self = serde_json::from_value(val.clone())
            .map_err(|e| DominioError::PacketInvalido(format!("Falha na desserialização: {e}")))?;
        packet.validar_invariantes()?;
        Ok(packet)
    }

    /// Valida só o formato técnico além do schema (código, branch, commit e números do orçamento).
    /// Não há regra de aceite, de escopo (`touch`/`do_not_touch`) nem de lista de leitura: tudo isso é opcional.
    pub fn validar_invariantes(&self) -> Result<(), DominioError> {
        // 1. Código do packet
        if !regex_packet_code().is_match(&self.code) {
            return Err(DominioError::PacketInvalido(format!(
                "Código '{}' inválido. Esperado formato PKT-YYYYMMDD-NNN",
                self.code
            )));
        }

        // 2. Branch e ref_commit
        if !regex_branch().is_match(&self.branch) {
            return Err(DominioError::PacketInvalido(format!(
                "Branch '{}' não segue o padrão (feat|fix|chore|assets|polish)/[a-z0-9._-]+",
                self.branch
            )));
        }

        if !regex_ref_commit().is_match(&self.ref_commit) {
            return Err(DominioError::PacketInvalido(format!(
                "ref_commit '{}' não é um commit git hexadecimal válido (7 a 40 chars)",
                self.ref_commit
            )));
        }

        // 3. Camada de orçamento (budget_hint): formato técnico (o schema já confere a camada; aqui os números)
        if !matches!(
            self.budget_hint.layer.as_str(),
            "scout" | "worker" | "manager"
        ) {
            return Err(DominioError::PacketInvalido(format!(
                "Camada de orçamento inválida: '{}'. Esperado scout, worker ou manager",
                self.budget_hint.layer
            )));
        }

        if let Some(min) = self.budget_hint.max_minutes {
            if min < 1 {
                return Err(DominioError::PacketInvalido(
                    "budget_hint.max_minutes deve ser pelo menos 1 minuto".to_string(),
                ));
            }
        }

        if let Some(usd) = self.budget_hint.max_usd {
            if usd < 0.0 {
                return Err(DominioError::PacketInvalido(
                    "budget_hint.max_usd não pode ser negativo".to_string(),
                ));
            }
        }

        Ok(())
    }
}
