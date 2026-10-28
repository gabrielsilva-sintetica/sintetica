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
    pub read: Vec<String>,
    pub touch: Vec<String>,
    #[serde(default)]
    pub do_not_touch: Vec<String>,
    #[serde(default)]
    pub invariants: Vec<String>,
    pub acceptance: Vec<AcceptanceItem>,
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

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct AcceptanceItem {
    pub id: String,
    pub check: String,
    pub verify: String,
    #[serde(default)]
    pub command: Option<String>,
    #[serde(default)]
    pub expected: Option<String>,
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

    /// Valida invariantes além do schema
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

        // 3. Touch e do_not_touch não podem ter interseção
        Self::validar_sem_intersecao_touch(&self.touch, &self.do_not_touch)?;

        // 4. Acceptance não vazio e com campos válidos
        if self.acceptance.is_empty() {
            return Err(DominioError::PacketInvalido(
                "Acceptance não pode ser vazio. Mínimo 1 item verificável".to_string(),
            ));
        }

        for item in &self.acceptance {
            if item.id.trim().is_empty() {
                return Err(DominioError::PacketInvalido(
                    "Item de aceite com id vazio".to_string(),
                ));
            }
            if item.check.trim().is_empty() {
                return Err(DominioError::PacketInvalido(format!(
                    "Item de aceite '{}' com verificação vazia",
                    item.id
                )));
            }
            if !matches!(
                item.verify.as_str(),
                "command" | "manual" | "file_exists" | "grep"
            ) {
                return Err(DominioError::PacketInvalido(format!(
                    "Item de aceite '{}' com tipo de verificação inválido: '{}'",
                    item.id, item.verify
                )));
            }
            if item.verify == "command"
                && item.command.as_ref().map_or(true, |c| c.trim().is_empty())
            {
                return Err(DominioError::PacketInvalido(format!(
                    "Item de aceite '{}' com verify='command' exige comando não vazio",
                    item.id
                )));
            }
        }

        // 5. Camada de orçamento (budget_hint)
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

        // 6. Lista de leitura
        if self.read.is_empty() {
            return Err(DominioError::PacketInvalido(
                "Lista de leitura (read) obrigatória e não pode ser vazia".to_string(),
            ));
        }

        Ok(())
    }

    /// Verifica que nenhuma regra de touch intersecta com do_not_touch
    pub fn validar_sem_intersecao_touch(
        touch: &[String],
        do_not_touch: &[String],
    ) -> Result<(), DominioError> {
        let normalizar = |p: &str| -> String {
            p.trim()
                .trim_end_matches("/**")
                .trim_end_matches("/*")
                .trim_end_matches('/')
                .to_lowercase()
        };

        for t in touch {
            let t_norm = normalizar(t);
            for d in do_not_touch {
                let d_norm = normalizar(d);
                if t_norm == d_norm {
                    return Err(DominioError::PacketInvalido(format!(
                        "Conflito de caminhos: '{}' está simultaneamente em touch e do_not_touch",
                        t
                    )));
                }

                // Subpasta ou prefixo mútuo
                if (t_norm.starts_with(&format!("{}/", d_norm)))
                    || (d_norm.starts_with(&format!("{}/", t_norm)))
                {
                    return Err(DominioError::PacketInvalido(format!(
                        "Conflito de escopo: touch '{}' intersecta com do_not_touch '{}'",
                        t, d
                    )));
                }
            }
        }
        Ok(())
    }
}
