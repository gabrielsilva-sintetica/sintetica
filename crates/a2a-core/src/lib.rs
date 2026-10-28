pub mod erro;
pub mod estados;
pub mod idempotencia;
pub mod packet;
pub mod schemas;

pub use erro::DominioError;
pub use estados::{CommandStatus, PacketStatus, PendingActionStatus, RunState, TaskStatus};
pub use idempotencia::{calcular_sha256, chave_continuidade, validar_chave_idempotencia};
pub use packet::{BudgetHint, PacketAssignee, TaskPacket};
pub use schemas::{
    validador_comando, validador_continuidade, validador_evento, validador_task_packet,
    validar_json_comando, validar_json_continuidade, validar_json_evento, validar_json_task_packet,
    SCHEMA_COMANDO_RAW, SCHEMA_CONTINUIDADE_RAW, SCHEMA_EVENTO_RAW, SCHEMA_TASK_PACKET_RAW,
};

#[cfg(test)]
mod tests {
    use super::*;
    use serde_json::json;

    #[test]
    fn test_task_status_transitions() {
        let status = TaskStatus::Backlog;
        assert!(status.can_transition_to(TaskStatus::Ready));
        assert!(status.can_transition_to(TaskStatus::Canceled));
        assert!(!status.can_transition_to(TaskStatus::Running));

        let running = TaskStatus::Running;
        assert!(running.can_transition_to(TaskStatus::Review));
        assert!(running.can_transition_to(TaskStatus::Blocked));
        assert!(running.can_transition_to(TaskStatus::Failed));
        assert!(running.can_transition_to(TaskStatus::Done));
        assert!(!running.can_transition_to(TaskStatus::Backlog));

        assert!(running.transition_to(TaskStatus::Review).is_ok());
        assert!(running.transition_to(TaskStatus::Backlog).is_err());
    }

    #[test]
    fn test_packet_status_transitions() {
        let draft = PacketStatus::Draft;
        assert!(draft.can_transition_to(PacketStatus::Dispatched));
        assert!(draft.can_transition_to(PacketStatus::Canceled));
        assert!(!draft.can_transition_to(PacketStatus::Claimed));

        let dispatched = PacketStatus::Dispatched;
        assert!(dispatched.can_transition_to(PacketStatus::Claimed));
        assert!(dispatched.can_transition_to(PacketStatus::Canceled));
        assert!(!dispatched.can_transition_to(PacketStatus::Completed));

        let claimed = PacketStatus::Claimed;
        assert!(claimed.can_transition_to(PacketStatus::Completed));
        assert!(claimed.can_transition_to(PacketStatus::Failed));

        let completed = PacketStatus::Completed;
        assert!(!completed.can_transition_to(PacketStatus::Claimed));
    }

    #[test]
    fn test_command_status_transitions() {
        let awaiting = CommandStatus::AwaitingConfirmation;
        assert!(awaiting.can_transition_to(CommandStatus::Pending));
        assert!(awaiting.can_transition_to(CommandStatus::Failed));
        assert!(awaiting.can_transition_to(CommandStatus::Expired));
        assert!(!awaiting.can_transition_to(CommandStatus::Delivered));

        let pending = CommandStatus::Pending;
        assert!(pending.can_transition_to(CommandStatus::Delivered));
        assert!(pending.can_transition_to(CommandStatus::Failed));

        let delivered = CommandStatus::Delivered;
        assert!(delivered.can_transition_to(CommandStatus::Acked));
        assert!(delivered.can_transition_to(CommandStatus::Done));
    }

    #[test]
    fn test_run_state_transitions() {
        let started = RunState::Started;
        assert!(started.can_transition_to(RunState::Working));
        assert!(started.can_transition_to(RunState::Waiting));
        assert!(started.can_transition_to(RunState::Blocked));
        assert!(started.can_transition_to(RunState::Finished));

        let finished = RunState::Finished;
        assert!(!finished.can_transition_to(RunState::Working));
    }

    #[test]
    fn test_pending_action_transitions() {
        let pending = PendingActionStatus::Pending;
        assert!(pending.can_transition_to(PendingActionStatus::Approved));
        assert!(pending.can_transition_to(PendingActionStatus::Rejected));
        assert!(pending.can_transition_to(PendingActionStatus::Expired));

        let approved = PendingActionStatus::Approved;
        assert!(approved.can_transition_to(PendingActionStatus::Executed));
        assert!(approved.can_transition_to(PendingActionStatus::Failed));
        assert!(!approved.can_transition_to(PendingActionStatus::Pending));
    }

    #[test]
    fn test_schemas_embedded_and_valid() {
        assert!(!SCHEMA_EVENTO_RAW.is_empty());
        assert!(!SCHEMA_COMANDO_RAW.is_empty());
        assert!(!SCHEMA_TASK_PACKET_RAW.is_empty());
        assert!(!SCHEMA_CONTINUIDADE_RAW.is_empty());

        assert!(validador_evento().validate(&json!({})).is_err());
        assert!(validador_comando().validate(&json!({})).is_err());
        assert!(validador_task_packet().validate(&json!({})).is_err());
        assert!(validador_continuidade().validate(&json!({})).is_err());
    }

    #[test]
    fn test_packet_validation_invariants() {
        let valid_json = json!({
            "schema": "a2a.packet.v1",
            "code": "PKT-20261028-001",
            "project": "painel-a2a",
            "title": "Implementar API em Rust",
            "assignee": {
                "tool": "antigravity",
                "reason": "Escrita de API e estrutura em Rust"
            },
            "repo": "gabrielsilva-sintetica/sintetica",
            "branch": "feat/painel-api-rust",
            "ref_commit": "a105a12",
            "objective_md": "Implementar o painel-api exatamente como o contrato 06 descreve.",
            "read": ["CLAUDE.md", "painel/branches/_REGRAS_COMUNS.md"],
            "touch": ["services/painel-api/**", "crates/a2a-core/**"],
            "do_not_touch": ["supabase/**", "apps/**"],
            "invariants": ["Zero segredos em logs"],
            "acceptance": [
                {
                    "id": "A3-1",
                    "check": "cargo test -p a2a-core passa",
                    "verify": "command",
                    "command": "cargo test -p a2a-core"
                }
            ],
            "budget_hint": {
                "layer": "worker",
                "max_minutes": 60,
                "max_usd": 0.0
            }
        });

        let packet =
            TaskPacket::validar_valor_json(&valid_json).expect("Packet válido deve passar");
        assert_eq!(packet.code, "PKT-20261028-001");

        // Sem regra de aceite nem de escopo (decisão do Gabriel, 2026-10-28): tudo isto vale
        let mut overlap = valid_json.clone();
        overlap["do_not_touch"] = json!(["services/painel-api/**"]);
        assert!(
            TaskPacket::validar_valor_json(&overlap).is_ok(),
            "touch e do_not_touch iguais não são recusados"
        );

        let mut empty_acc = valid_json.clone();
        empty_acc["acceptance"] = json!([]);
        assert!(
            TaskPacket::validar_valor_json(&empty_acc).is_ok(),
            "acceptance vazio vale"
        );

        let mut sem_listas = valid_json.clone();
        for campo in ["acceptance", "read", "touch", "do_not_touch"] {
            sem_listas.as_object_mut().unwrap().remove(campo);
        }
        let p = TaskPacket::validar_valor_json(&sem_listas)
            .expect("packet sem acceptance, read, touch e do_not_touch vale");
        assert!(
            p.acceptance == json!([])
                && p.read.is_empty()
                && p.touch.is_empty()
                && p.do_not_touch.is_empty()
        );

        // acceptance é só dado: texto livre ou lista de qualquer forma valem
        let mut texto = valid_json.clone();
        texto["acceptance"] = json!("Fica pronto quando o Gabriel gostar.");
        assert!(
            TaskPacket::validar_valor_json(&texto).is_ok(),
            "acceptance em texto livre vale"
        );
        let mut livre = valid_json.clone();
        livre["acceptance"] = json!([{ "id": "A-1", "check": "x", "verify": "adivinhar" }, "outra coisa", { "so": "dado" }]);
        assert!(
            TaskPacket::validar_valor_json(&livre).is_ok(),
            "lista de qualquer forma vale"
        );

        let mut read_vazio = valid_json.clone();
        read_vazio["read"] = json!([]);
        read_vazio["touch"] = json!([]);
        assert!(TaskPacket::validar_valor_json(&read_vazio).is_ok());

        // Formato quebrado continua erro: acceptance com tipo errado (número, objeto)
        let mut tipo_errado = valid_json.clone();
        tipo_errado["acceptance"] = json!(42);
        assert!(TaskPacket::validar_valor_json(&tipo_errado).is_err());
        let mut objeto = valid_json.clone();
        objeto["acceptance"] = json!({ "id": "A-1" });
        assert!(TaskPacket::validar_valor_json(&objeto).is_err());

        // Teste de branch inválida
        let mut invalid_branch = valid_json.clone();
        invalid_branch["branch"] = json!("invalid_branch_name");
        assert!(TaskPacket::validar_valor_json(&invalid_branch).is_err());

        // Teste de ref_commit inválido
        let mut invalid_commit = valid_json.clone();
        invalid_commit["ref_commit"] = json!("zzzzNOTHEX");
        assert!(TaskPacket::validar_valor_json(&invalid_commit).is_err());

        // Teste de budget_hint camada inválida
        let mut invalid_budget = valid_json.clone();
        invalid_budget["budget_hint"]["layer"] = json!("ultra_instinct");
        assert!(TaskPacket::validar_valor_json(&invalid_budget).is_err());
    }

    #[test]
    fn test_idempotencia() {
        assert!(validar_chave_idempotencia("evt-12345-abcde").is_ok());
        assert!(validar_chave_idempotencia("   ").is_err());
        assert!(validar_chave_idempotencia(&"a".repeat(300)).is_err());

        let sha = calcular_sha256(b"hello world");
        assert_eq!(
            sha,
            "b94d27b9934d3e08a52e52d7da7dabfac484efe37a5380ee9088f7ace2efcde9"
        );

        let key_cont = chave_continuidade(
            "gabrielsilva-sintetica/sintetica",
            "docs/diario/execucoes/A3.md",
            "hash123",
        );
        assert_eq!(
            key_cont,
            "gabrielsilva-sintetica/sintetica:docs/diario/execucoes/A3.md:hash123"
        );
    }
}
