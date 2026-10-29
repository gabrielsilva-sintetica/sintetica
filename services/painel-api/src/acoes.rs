//! Ações do agente do chat que esperam o botão do usuário (contrato 06, tabela "Ferramenta confirm → o que a API
//! faz ao aprovar"). O agente só grava uma `pending_action`; quem cria o comando é esta camada, no clique de
//! `approve`. Todo comando gerado é validado contra o JSON Schema do contrato 03 antes de ir ao banco.
use chrono::Utc;
use serde::{de::DeserializeOwned, Deserialize};
use serde_json::{json, Value};
use sqlx::{Postgres, Row, Transaction};
use std::str::FromStr;
use uuid::Uuid;

use a2a_core::{validar_json_comando, PacketStatus, TaskStatus};

use crate::{erro::AppError, AppState};

/// Agente que opera a máquina do agente-alvo (Grok Bot). Recebe os comandos quando nada diz o contrário.
pub const DESTINATARIO_PADRAO: &str = "grok-bot-1";
/// Validade de uma confirmação (contrato 07). Não há coluna: `expires_at` = `created_at` + 30 min.
pub const EXPIRA_EM_MINUTOS: i64 = 30;

pub const FERRAMENTAS_CONFIRM: [&str; 10] = [
    "despachar_packet",
    "enviar_comando_agente",
    "trocar_conta",
    "iniciar_job_colab",
    "delegar_cursor",
    "cancelar_tarefa",
    "arquivar_projeto",
    "apagar_registro",
    "salvar_texto_no_drive",
    "criar_pasta_drive",
];

/// Ferramentas aceitas em `target.tool` pelo contrato 03.
const TOOLS_DO_COMANDO: [&str; 6] = [
    "claude_code",
    "antigravity",
    "gpt",
    "cursor_cloud",
    "colab",
    "shell",
];

// ---------------------------------------------------------------- argumentos de cada ferramenta
#[derive(Debug, Deserialize)]
pub struct DespacharPacket {
    pub packet_code: String,
    pub agent_slug: Option<String>,
}

#[derive(Debug, Deserialize)]
pub struct EnviarComandoAgente {
    pub agent_slug: String,
    pub action: String,
    pub message: Option<String>,
}

#[derive(Debug, Deserialize)]
pub struct TrocarConta {
    pub agent_slug: String,
    pub account_label: String,
}

#[derive(Debug, Deserialize)]
pub struct IniciarJobColab {
    pub project: String,
    pub session_name: String,
    pub script: String,
    pub repo: Option<String>,
    pub r#ref: Option<String>,
    pub runtime: Option<String>,
    pub inputs: Option<Vec<String>>,
    pub log_path: Option<String>,
    pub agent_slug: Option<String>,
}

#[derive(Debug, Deserialize)]
pub struct DelegarCursor {
    pub project: String,
    pub packet_code: String,
}

#[derive(Debug, Deserialize)]
pub struct CancelarTarefa {
    pub task_id: String,
    pub reason: String,
}

#[derive(Debug, Deserialize)]
pub struct ArquivarProjeto {
    pub project: String,
    pub reason: Option<String>,
}

/// Apaga um registro de uma coleção do painel (`painel.delete_record`: baixa lógica, o registro continua no banco).
#[derive(Debug, Deserialize)]
pub struct ApagarRegistro {
    pub collection: String,
    pub key: String,
    pub reason: Option<String>,
}

/// Salva um arquivo de texto no Drive (arquivo novo; nunca sobrescreve). Sem `folder_id`, vai para a pasta padrão.
#[derive(Debug, Deserialize)]
pub struct SalvarTextoNoDrive {
    pub name: String,
    pub folder_id: Option<String>,
    pub content: String,
    pub mime: Option<String>,
}

/// Cria uma pasta no Drive. Sem `parent_id`, dentro da pasta padrão.
#[derive(Debug, Deserialize)]
pub struct CriarPastaDrive {
    pub name: String,
    pub parent_id: Option<String>,
}

#[derive(Debug)]
pub enum Acao {
    DespacharPacket(DespacharPacket),
    EnviarComandoAgente(EnviarComandoAgente),
    TrocarConta(TrocarConta),
    IniciarJobColab(IniciarJobColab),
    DelegarCursor(DelegarCursor),
    CancelarTarefa(CancelarTarefa),
    ArquivarProjeto(ArquivarProjeto),
    ApagarRegistro(ApagarRegistro),
    SalvarTextoNoDrive(SalvarTextoNoDrive),
    CriarPastaDrive(CriarPastaDrive),
}

fn de<T: DeserializeOwned>(tool: &str, args: &Value) -> Result<T, AppError> {
    serde_json::from_value(args.clone())
        .map_err(|e| AppError::ValidationFailed(format!("Argumentos inválidos para '{tool}': {e}")))
}

fn nao_vazio(campo: &str, valor: &str) -> Result<(), AppError> {
    if valor.trim().is_empty() {
        return Err(AppError::ValidationFailed(format!(
            "O campo '{campo}' não pode ficar vazio"
        )));
    }
    Ok(())
}

/// Lê e confere os argumentos de uma ferramenta `confirm`. Usada na criação da `pending_action` (falha cedo) e no clique.
pub fn interpretar(tool: &str, args: &Value) -> Result<Acao, AppError> {
    let acao = match tool {
        "despachar_packet" => Acao::DespacharPacket(de(tool, args)?),
        "enviar_comando_agente" => Acao::EnviarComandoAgente(de(tool, args)?),
        "trocar_conta" => Acao::TrocarConta(de(tool, args)?),
        "iniciar_job_colab" => Acao::IniciarJobColab(de(tool, args)?),
        "delegar_cursor" => Acao::DelegarCursor(de(tool, args)?),
        "cancelar_tarefa" => Acao::CancelarTarefa(de(tool, args)?),
        "arquivar_projeto" => Acao::ArquivarProjeto(de(tool, args)?),
        "apagar_registro" => Acao::ApagarRegistro(de(tool, args)?),
        "salvar_texto_no_drive" => Acao::SalvarTextoNoDrive(de(tool, args)?),
        "criar_pasta_drive" => Acao::CriarPastaDrive(de(tool, args)?),
        outra => {
            return Err(AppError::ValidationFailed(format!(
                "A ferramenta '{outra}' não é uma ação com confirmação"
            )))
        }
    };
    match &acao {
        Acao::DespacharPacket(a) => nao_vazio("packet_code", &a.packet_code)?,
        Acao::EnviarComandoAgente(a) => {
            nao_vazio("agent_slug", &a.agent_slug)?;
            match a.action.as_str() {
                "send_message" => {
                    let m = a.message.as_deref().unwrap_or("");
                    if m.trim().is_empty() || m.chars().count() > 8000 {
                        return Err(AppError::ValidationFailed(
                            "send_message exige 'message' com 1 a 8000 caracteres".to_string(),
                        ));
                    }
                }
                "pause" | "resume" | "stop" => {}
                outra => {
                    return Err(AppError::ValidationFailed(format!(
                        "Ação '{outra}' inválida: use send_message, pause, resume ou stop"
                    )))
                }
            }
        }
        Acao::TrocarConta(a) => {
            nao_vazio("agent_slug", &a.agent_slug)?;
            nao_vazio("account_label", &a.account_label)?;
        }
        Acao::IniciarJobColab(a) => {
            nao_vazio("project", &a.project)?;
            nao_vazio("session_name", &a.session_name)?;
            nao_vazio("script", &a.script)?;
        }
        Acao::DelegarCursor(a) => {
            nao_vazio("project", &a.project)?;
            nao_vazio("packet_code", &a.packet_code)?;
        }
        Acao::CancelarTarefa(a) => {
            nao_vazio("task_id", &a.task_id)?;
            nao_vazio("reason", &a.reason)?;
        }
        Acao::ArquivarProjeto(a) => nao_vazio("project", &a.project)?,
        Acao::ApagarRegistro(a) => {
            nao_vazio("collection", &a.collection)?;
            nao_vazio("key", &a.key)?;
        }
        Acao::SalvarTextoNoDrive(a) => crate::drive::validar_texto_novo(
            &a.name,
            a.folder_id.as_deref(),
            &a.content,
            a.mime.as_deref(),
        )?,
        Acao::CriarPastaDrive(a) => {
            crate::drive::validar_nome(&a.name)?;
            if let Some(p) = &a.parent_id {
                crate::drive::validar_id(p)?;
            }
        }
    }
    Ok(acao)
}

// ---------------------------------------------------------------- comando (contrato 03)
/// Quem cria o comando e se ele já nasce confirmado.
#[derive(Clone, Copy)]
pub struct Origem {
    /// `human` (interface) ou `panel_agent` (agente do chat, confirmado pelo clique).
    pub created_by: &'static str,
    pub thread_id: Option<Uuid>,
}

/// Para onde o comando vai: o agente que o recebe e, se houver, a execução e a ferramenta que ele mira.
struct Destino {
    agente_id: Uuid,
    agente_slug: String,
    run_id: Option<Uuid>,
    tool: Option<String>,
}

async fn agente_por_slug(
    tx: &mut Transaction<'_, Postgres>,
    slug: &str,
) -> Result<(Uuid, String), AppError> {
    let row = sqlx::query("SELECT id, kind FROM painel.agents WHERE slug = $1")
        .bind(slug)
        .fetch_optional(&mut **tx)
        .await?;
    match row {
        Some(r) => Ok((r.get("id"), r.get("kind"))),
        None => Err(AppError::NotFound(format!(
            "Agente '{slug}' não encontrado"
        ))),
    }
}

/// Bot que leva o comando, pela frota do Grok (migration `painel_frota_grok`): com agente nomeado, o Grok Bot que o
/// hospeda (`painel._host_bot`: ele mesmo, o pai ou o Task Giver); sem agente, o Task Giver (`painel._central_bot`).
/// As duas funções caem no `grok-bot-1` enquanto o bot central não se registrou.
async fn bot_da_frota(
    tx: &mut Transaction<'_, Postgres>,
    observado: Option<Uuid>,
) -> Result<Option<(Uuid, String)>, AppError> {
    let row = sqlx::query(
        r#"SELECT a.id, a.slug FROM painel.agents a
            WHERE a.id = CASE WHEN $1::uuid IS NULL THEN painel._central_bot('task_giver') ELSE painel._host_bot($1) END"#,
    )
    .bind(observado)
    .fetch_optional(&mut **tx)
    .await?;
    Ok(row.map(|r| (r.get("id"), r.get("slug"))))
}

/// Resolve o destinatário e, quando `com_execucao`, a execução ativa (runs não finalizadas) do agente observado.
/// O destinatário é o Grok Bot da frota que hospeda o agente (ou o Task Giver); sem frota, o `grok-bot-1`.
async fn resolver_destino(
    tx: &mut Transaction<'_, Postgres>,
    observado: Option<&str>,
    com_execucao: bool,
) -> Result<Destino, AppError> {
    let obs = match observado {
        Some(slug) => {
            let (id, kind) = agente_por_slug(tx, slug).await?;
            Some((slug.to_string(), id, kind))
        }
        None => None,
    };
    let da_frota = bot_da_frota(tx, obs.as_ref().map(|(_, id, _)| *id)).await?;
    let (agente_id, agente_slug) = match (&obs, da_frota) {
        (Some((slug, id, kind)), _) if kind == "grok_bot" => (*id, slug.clone()),
        (_, Some(bot)) => bot,
        _ => {
            let (id, _) = agente_por_slug(tx, DESTINATARIO_PADRAO)
                .await
                .map_err(|e| match e {
                    AppError::NotFound(_) => AppError::NotFound(format!(
                    "O agente destinatário '{DESTINATARIO_PADRAO}' não está registrado no painel"
                )),
                    outro => outro,
                })?;
            (id, DESTINATARIO_PADRAO.to_string())
        }
    };
    let mut destino = Destino {
        agente_id,
        agente_slug,
        run_id: None,
        tool: None,
    };
    if let (true, Some((_, id, kind))) = (com_execucao, obs) {
        let run = sqlx::query(
            r#"
            SELECT id, tool FROM painel.runs
            WHERE agent_id = $1 AND ended_at IS NULL AND state <> 'finished'
            ORDER BY last_event_at DESC NULLS LAST, started_at DESC
            LIMIT 1
            "#,
        )
        .bind(id)
        .fetch_optional(&mut **tx)
        .await?;
        let run_tool = run.map(|r| {
            destino.run_id = Some(r.get("id"));
            r.get::<String, _>("tool")
        });
        destino.tool = [run_tool, Some(kind)]
            .into_iter()
            .flatten()
            .find(|t| TOOLS_DO_COMANDO.contains(&t.as_str()));
    }
    Ok(destino)
}

/// Monta o comando no formato do contrato 03, valida no schema e grava. Devolve `(id, seq)`.
async fn criar_comando(
    tx: &mut Transaction<'_, Postgres>,
    origem: Origem,
    destino: &Destino,
    kind: &str,
    payload: Value,
) -> Result<(Uuid, i64), AppError> {
    let mut alvo = json!({ "agent": destino.agente_slug });
    if let Some(r) = destino.run_id {
        alvo["run_id"] = json!(r);
    }
    if let Some(t) = &destino.tool {
        alvo["tool"] = json!(t);
    }
    let candidato = json!({
        "schema": "a2a.command.v1",
        "id": Uuid::new_v4(),
        "seq": 1,
        "created_at": Utc::now().to_rfc3339(),
        "target": alvo,
        "kind": kind,
        "payload": payload,
        "created_by": origem.created_by,
    });
    validar_json_comando(&candidato)?;

    let confirmado = origem.created_by == "panel_agent";
    let row = sqlx::query(
        r#"
        INSERT INTO painel.commands
          (target_agent_id, target_run_id, target_tool, kind, payload, status,
           requires_confirmation, confirmed_at, created_by, thread_id)
        VALUES ($1, $2, $3, $4, $5, 'pending', $6, now(), $7, $8)
        RETURNING id, seq
        "#,
    )
    .bind(destino.agente_id)
    .bind(destino.run_id)
    .bind(&destino.tool)
    .bind(kind)
    .bind(&payload)
    .bind(confirmado)
    .bind(origem.created_by)
    .bind(origem.thread_id)
    .fetch_one(&mut **tx)
    .await?;
    Ok((row.get("id"), row.get("seq")))
}

fn resumo_do_comando(id: Uuid, seq: i64, kind: &str, destino: &Destino) -> Value {
    json!({
        "command_id": id,
        "command_seq": seq,
        "kind": kind,
        "target": { "agent": destino.agente_slug, "run_id": destino.run_id, "tool": destino.tool },
    })
}

// ---------------------------------------------------------------- packets
struct PacketTravado {
    id: Uuid,
    task_id: Uuid,
    status: String,
    body: Value,
}

async fn packet_travado(
    tx: &mut Transaction<'_, Postgres>,
    code: &str,
) -> Result<PacketTravado, AppError> {
    let row = sqlx::query(
        "SELECT id, task_id, status, body FROM painel.packets WHERE code = $1 FOR UPDATE",
    )
    .bind(code)
    .fetch_optional(&mut **tx)
    .await?;
    match row {
        Some(r) => Ok(PacketTravado {
            id: r.get("id"),
            task_id: r.get("task_id"),
            status: r.get("status"),
            body: r.get("body"),
        }),
        None => Err(AppError::NotFound(format!(
            "Packet '{code}' não encontrado"
        ))),
    }
}

/// `draft` → `dispatched` (e a tarefa de `backlog` para `ready`). Só sai de `draft` uma vez.
async fn marcar_despachado(
    tx: &mut Transaction<'_, Postgres>,
    p: &PacketTravado,
    code: &str,
    assignee: Option<Uuid>,
) -> Result<(), AppError> {
    let atual = PacketStatus::from_str(&p.status).map_err(|_| {
        AppError::Conflict(format!(
            "Packet '{code}' está em um estado desconhecido: '{}'",
            p.status
        ))
    })?;
    if atual != PacketStatus::Draft {
        return Err(AppError::Conflict(format!(
            "Packet '{code}' não está em rascunho (estado: {}); só um rascunho pode ser despachado",
            p.status
        )));
    }
    atual.transition_to(PacketStatus::Dispatched)?;
    sqlx::query(
        "UPDATE painel.packets SET status = 'dispatched', dispatched_at = now(), assignee_agent_id = coalesce($2, assignee_agent_id) WHERE id = $1",
    )
    .bind(p.id)
    .bind(assignee)
    .execute(&mut **tx)
    .await?;
    sqlx::query("UPDATE painel.tasks SET status = 'ready' WHERE id = $1 AND status = 'backlog'")
        .bind(p.task_id)
        .execute(&mut **tx)
        .await?;
    Ok(())
}

fn tool_do_packet(body: &Value) -> Result<String, AppError> {
    body.pointer("/assignee/tool")
        .and_then(Value::as_str)
        .map(String::from)
        .ok_or_else(|| AppError::ValidationFailed("O packet não tem assignee.tool".to_string()))
}

/// Instrução que acompanha o `start_task` de um packet de Colab (campo `note` do contrato 03, até 600 caracteres).
/// O Colab nunca é conectado direto à API: quem o opera é o Grok, que depois reporta as execuções com `a2a colab job upsert`.
pub const NOTA_PACKET_COLAB: &str = "Packet de Colab: rode na VM do Colab pelo runner de agentes/colab (a2a-colab.sh), com o packet como roteiro. Você (Grok) opera o Colab: acompanhe a execução e a cada ciclo envie o estado com `a2a colab job upsert` (session_name, state, runtime, started_at, ended_at, artifacts).";

/// Instrução do `start_task` do botão "Mandar para o Claude Code" (o caminho de código quando o Cursor não está no box).
pub const NOTA_PACKET_CLAUDE: &str = "Packet para o Claude Code: reivindique o packet, abra a worktree da branch dele e rode o Claude Code (conta da Aurea Custodia) com o packet como roteiro. Acompanhe e emita os eventos de progresso até o PR.";

/// Despacha um packet: `start_task` (ou `delegate_cursor` se `assignee.tool = cursor_cloud`). O packet de Colab
/// também vira `start_task` para o Grok (`target.tool = colab`), com a instrução de rodar na VM do Colab em `note`.
/// Usada pelo clique de `despachar_packet` e pela rota `POST /v1/painel/packets/{code}/dispatch`.
pub async fn despachar_packet(
    tx: &mut Transaction<'_, Postgres>,
    origem: Origem,
    packet_code: &str,
    agent_slug: Option<&str>,
) -> Result<Value, AppError> {
    let p = packet_travado(tx, packet_code).await?;
    let tool = tool_do_packet(&p.body)?;
    let mut destino = resolver_destino(tx, agent_slug, false).await?;
    destino.tool = Some(tool.clone());
    // O agente nomeado só vira responsável do packet se não for o próprio Grok que recebe o comando.
    let assignee = match agent_slug {
        Some(s) if s != destino.agente_slug => Some(agente_por_slug(tx, s).await?.0),
        _ => None,
    };
    marcar_despachado(tx, &p, packet_code, assignee).await?;
    let kind = if tool == "cursor_cloud" {
        "delegate_cursor"
    } else {
        "start_task"
    };
    let payload = if tool == "colab" {
        json!({ "packet_code": packet_code, "note": NOTA_PACKET_COLAB })
    } else {
        json!({ "packet_code": packet_code })
    };
    let (id, seq) = criar_comando(tx, origem, &destino, kind, payload).await?;
    let mut r = resumo_do_comando(id, seq, kind, &destino);
    r["packet_code"] = json!(packet_code);
    Ok(r)
}

async fn delegar_cursor(
    tx: &mut Transaction<'_, Postgres>,
    origem: Origem,
    a: &DelegarCursor,
) -> Result<Value, AppError> {
    let p = packet_travado(tx, &a.packet_code).await?;
    if p.body.get("project").and_then(Value::as_str) != Some(a.project.as_str()) {
        return Err(AppError::ValidationFailed(format!(
            "O packet '{}' não pertence ao projeto '{}'",
            a.packet_code, a.project
        )));
    }
    // O Grok só consegue reivindicar (`claim_packet`) um packet despachado; se já está despachado, segue.
    if p.status == "draft" {
        marcar_despachado(tx, &p, &a.packet_code, None).await?;
    } else if p.status != "dispatched" {
        return Err(AppError::Conflict(format!(
            "Packet '{}' não pode ser delegado (estado: {})",
            a.packet_code, p.status
        )));
    }
    let mut destino = resolver_destino(tx, None, false).await?;
    destino.tool = Some("cursor_cloud".to_string());
    let (id, seq) = criar_comando(
        tx,
        origem,
        &destino,
        "delegate_cursor",
        json!({ "packet_code": a.packet_code }),
    )
    .await?;
    Ok(resumo_do_comando(id, seq, "delegate_cursor", &destino))
}

/// Botões "Mandar para o Cursor" e "Rodar no Colab" da interface (`POST /v1/painel/packets/{code}/send`).
/// Vale para rascunho (vira despachado) e para packet já despachado que ainda não foi pego; o destino escolhido no
/// clique manda, não o `assignee.tool` do packet. Cursor: `delegate_cursor`; Colab e Claude Code: `start_task` com a
/// nota de cada um.
pub async fn mandar_packet(
    tx: &mut Transaction<'_, Postgres>,
    origem: Origem,
    packet_code: &str,
    para: &str,
) -> Result<Value, AppError> {
    let (tool, kind) = match para {
        "cursor" => ("cursor_cloud", "delegate_cursor"),
        "colab" => ("colab", "start_task"),
        "claude" => ("claude_code", "start_task"),
        outro => {
            return Err(AppError::ValidationFailed(format!(
                "Destino '{outro}' inválido: use cursor, colab ou claude"
            )))
        }
    };
    let p = packet_travado(tx, packet_code).await?;
    if p.status == "draft" {
        marcar_despachado(tx, &p, packet_code, None).await?;
    } else if p.status != "dispatched" {
        return Err(AppError::Conflict(format!(
            "Packet '{packet_code}' não pode ser enviado (estado: {})",
            p.status
        )));
    }
    let mut destino = resolver_destino(tx, None, false).await?;
    destino.tool = Some(tool.to_string());
    let payload = match tool {
        "colab" => json!({ "packet_code": packet_code, "note": NOTA_PACKET_COLAB }),
        "claude_code" => json!({ "packet_code": packet_code, "note": NOTA_PACKET_CLAUDE }),
        _ => json!({ "packet_code": packet_code }),
    };
    let (id, seq) = criar_comando(tx, origem, &destino, kind, payload).await?;
    let mut r = resumo_do_comando(id, seq, kind, &destino);
    r["packet_code"] = json!(packet_code);
    Ok(r)
}

// ---------------------------------------------------------------- demais ferramentas
async fn enviar_comando(
    tx: &mut Transaction<'_, Postgres>,
    origem: Origem,
    a: &EnviarComandoAgente,
) -> Result<Value, AppError> {
    let destino = resolver_destino(tx, Some(&a.agent_slug), true).await?;
    let payload = if a.action == "send_message" {
        json!({ "text": a.message.clone().unwrap_or_default() })
    } else {
        json!({})
    };
    let (id, seq) = criar_comando(tx, origem, &destino, &a.action, payload).await?;
    Ok(resumo_do_comando(id, seq, &a.action, &destino))
}

async fn trocar_conta(
    tx: &mut Transaction<'_, Postgres>,
    origem: Origem,
    a: &TrocarConta,
) -> Result<Value, AppError> {
    let existe = sqlx::query("SELECT 1 FROM painel.ai_accounts WHERE label = $1")
        .bind(&a.account_label)
        .fetch_optional(&mut **tx)
        .await?;
    if existe.is_none() {
        return Err(AppError::NotFound(format!(
            "Conta '{}' não encontrada",
            a.account_label
        )));
    }
    let destino = resolver_destino(tx, Some(&a.agent_slug), true).await?;
    let (id, seq) = criar_comando(
        tx,
        origem,
        &destino,
        "switch_account",
        json!({ "to_account": a.account_label }),
    )
    .await?;
    Ok(resumo_do_comando(id, seq, "switch_account", &destino))
}

async fn iniciar_job_colab(
    tx: &mut Transaction<'_, Postgres>,
    origem: Origem,
    a: &IniciarJobColab,
) -> Result<Value, AppError> {
    projeto_existe(tx, &a.project).await?;
    let mut destino = resolver_destino(tx, a.agent_slug.as_deref(), false).await?;
    destino.tool = Some("colab".to_string());
    // Payload do contrato 03 (`run_colab_job`): só os campos do job; `project` e `agent_slug` não entram.
    let mut payload = json!({ "session_name": a.session_name, "script": a.script });
    for (chave, valor) in [
        ("repo", &a.repo),
        ("ref", &a.r#ref),
        ("runtime", &a.runtime),
        ("log_path", &a.log_path),
    ] {
        if let Some(v) = valor {
            payload[chave] = json!(v);
        }
    }
    if let Some(i) = &a.inputs {
        payload["inputs"] = json!(i);
    }
    let (id, seq) = criar_comando(tx, origem, &destino, "run_colab_job", payload).await?;
    Ok(resumo_do_comando(id, seq, "run_colab_job", &destino))
}

async fn projeto_existe(tx: &mut Transaction<'_, Postgres>, slug: &str) -> Result<Uuid, AppError> {
    let row = sqlx::query("SELECT id FROM painel.projects WHERE slug = $1")
        .bind(slug)
        .fetch_optional(&mut **tx)
        .await?;
    row.map(|r| r.get("id"))
        .ok_or_else(|| AppError::NotFound(format!("Projeto '{slug}' não encontrado")))
}

async fn cancelar_tarefa(
    tx: &mut Transaction<'_, Postgres>,
    origem: Origem,
    a: &CancelarTarefa,
) -> Result<Value, AppError> {
    let task_id = Uuid::parse_str(a.task_id.trim())
        .map_err(|_| AppError::NotFound(format!("Tarefa '{}' não encontrada", a.task_id)))?;
    let row = sqlx::query("SELECT status FROM painel.tasks WHERE id = $1 FOR UPDATE")
        .bind(task_id)
        .fetch_optional(&mut **tx)
        .await?;
    let status: String = row
        .map(|r| r.get("status"))
        .ok_or_else(|| AppError::NotFound(format!("Tarefa '{task_id}' não encontrada")))?;
    let atual = TaskStatus::from_str(&status)?;
    if atual == TaskStatus::Canceled {
        return Err(AppError::Conflict(format!(
            "A tarefa '{task_id}' já está cancelada"
        )));
    }
    atual.transition_to(TaskStatus::Canceled)?;
    sqlx::query("UPDATE painel.tasks SET status = 'canceled' WHERE id = $1")
        .bind(task_id)
        .execute(&mut **tx)
        .await?;
    // Packet ainda não reivindicado deixa de poder ser pego pelo Grok.
    sqlx::query("UPDATE painel.packets SET status = 'canceled' WHERE task_id = $1 AND status IN ('draft', 'dispatched')")
        .bind(task_id)
        .execute(&mut **tx)
        .await?;
    let run = sqlx::query(
        r#"
        SELECT id, tool FROM painel.runs
        WHERE task_id = $1 AND ended_at IS NULL AND state <> 'finished'
        ORDER BY last_event_at DESC NULLS LAST, started_at DESC
        LIMIT 1
        "#,
    )
    .bind(task_id)
    .fetch_optional(&mut **tx)
    .await?;
    let mut r = json!({ "task_id": task_id, "task_status": "canceled" });
    if let Some(run) = run {
        let mut destino = resolver_destino(tx, None, false).await?;
        destino.run_id = Some(run.get("id"));
        let run_tool: String = run.get("tool");
        destino.tool = TOOLS_DO_COMANDO
            .contains(&run_tool.as_str())
            .then_some(run_tool);
        let (id, seq) =
            criar_comando(tx, origem, &destino, "stop", json!({ "reason": a.reason })).await?;
        r["stop"] = resumo_do_comando(id, seq, "stop", &destino);
    }
    Ok(r)
}

async fn arquivar_projeto(
    tx: &mut Transaction<'_, Postgres>,
    a: &ArquivarProjeto,
) -> Result<Value, AppError> {
    let row = sqlx::query("SELECT id, status FROM painel.projects WHERE slug = $1 FOR UPDATE")
        .bind(&a.project)
        .fetch_optional(&mut **tx)
        .await?
        .ok_or_else(|| AppError::NotFound(format!("Projeto '{}' não encontrado", a.project)))?;
    let status: String = row.get("status");
    if status == "archived" {
        return Err(AppError::Conflict(format!(
            "O projeto '{}' já está arquivado",
            a.project
        )));
    }
    let id: Uuid = row.get("id");
    sqlx::query("UPDATE painel.projects SET status = 'archived' WHERE id = $1")
        .bind(id)
        .execute(&mut **tx)
        .await?;
    Ok(json!({ "project": a.project, "project_status": "archived" }))
}

async fn apagar_registro(
    tx: &mut Transaction<'_, Postgres>,
    a: &ApagarRegistro,
) -> Result<Value, AppError> {
    let r: Value = sqlx::query_scalar("SELECT painel.delete_record($1::jsonb)")
        .bind(json!({ "collection": a.collection, "key": a.key }))
        .fetch_one(&mut **tx)
        .await
        .map_err(|e| {
            // 22023 = pedido inválido; PT404 = coleção ou registro não existe (mensagens das funções do banco)
            if let sqlx::Error::Database(db) = &e {
                match db.code().as_deref() {
                    Some("22023") => return AppError::ValidationFailed(db.message().to_string()),
                    Some("PT404") => return AppError::NotFound(db.message().to_string()),
                    _ => {}
                }
            }
            AppError::Database(e)
        })?;
    Ok(json!({ "collection": a.collection, "key": a.key, "deleted": r }))
}

/// Executa a ação aprovada dentro da transação do clique. Devolve o resultado gravado em `pending_actions.result`.
pub async fn executar(
    state: &AppState,
    tx: &mut Transaction<'_, Postgres>,
    thread_id: Uuid,
    acao: &Acao,
) -> Result<Value, AppError> {
    let origem = Origem {
        created_by: "panel_agent",
        thread_id: Some(thread_id),
    };
    match acao {
        Acao::DespacharPacket(a) => {
            despachar_packet(tx, origem, &a.packet_code, a.agent_slug.as_deref()).await
        }
        Acao::EnviarComandoAgente(a) => enviar_comando(tx, origem, a).await,
        Acao::TrocarConta(a) => trocar_conta(tx, origem, a).await,
        Acao::IniciarJobColab(a) => iniciar_job_colab(tx, origem, a).await,
        Acao::DelegarCursor(a) => delegar_cursor(tx, origem, a).await,
        Acao::CancelarTarefa(a) => cancelar_tarefa(tx, origem, a).await,
        Acao::ArquivarProjeto(a) => arquivar_projeto(tx, a).await,
        Acao::ApagarRegistro(a) => apagar_registro(tx, a).await,
        // Drive: fala com o Google (fora do banco). Sem credencial, a ação termina `failed` com o motivo (503).
        Acao::SalvarTextoNoDrive(a) => {
            crate::drive::salvar_texto(
                state,
                &a.name,
                a.folder_id.as_deref(),
                &a.content,
                a.mime.as_deref(),
            )
            .await
        }
        Acao::CriarPastaDrive(a) => {
            crate::drive::criar_pasta(state, &a.name, a.parent_id.as_deref()).await
        }
    }
}

// ---------------------------------------------------------------- clique do usuário
#[derive(Debug)]
pub struct Decisao {
    pub id: Uuid,
    pub thread_id: Uuid,
    pub tool: String,
    /// `executed`, `rejected`, `failed` ou `expired`.
    pub status: &'static str,
    pub detalhe: Value,
    /// Preenchido quando a execução falhou (ação `failed`) ou a confirmação venceu (ação `expired`).
    pub erro: Option<AppError>,
}

async fn auditar(
    tx: &mut Transaction<'_, Postgres>,
    acao: &str,
    alvo: &str,
    dados: Value,
) -> Result<(), AppError> {
    sqlx::query(
        "INSERT INTO painel.audit_log (actor, action, target, data) VALUES ('human', $1, $2, $3)",
    )
    .bind(acao)
    .bind(alvo)
    .bind(dados)
    .execute(&mut **tx)
    .await?;
    Ok(())
}

/// Aprova (executa a ação e cria o comando) ou recusa uma `pending_action`. Tudo ou nada: se a execução falhar,
/// nada do que ela fez permanece e a ação fica `failed` com o motivo. Só retorna `Err` para ação inexistente
/// ou já decidida; confirmação vencida volta como `Decisao` `expired` com o erro dentro.
pub async fn decidir(state: &AppState, id: Uuid, aprovar: bool) -> Result<Decisao, AppError> {
    let mut tx = state.pool.begin().await?;
    let row = sqlx::query(
        r#"
        SELECT thread_id, tool_name, args, status,
               (created_at < now() - make_interval(mins => $2::int)) AS vencida
        FROM painel.pending_actions WHERE id = $1 FOR UPDATE
        "#,
    )
    .bind(id)
    .bind(EXPIRA_EM_MINUTOS as i32)
    .fetch_optional(&mut *tx)
    .await?
    .ok_or_else(|| AppError::NotFound(format!("Ação pendente '{id}' não encontrada")))?;
    let thread_id: Uuid = row.get("thread_id");
    let tool: String = row.get("tool_name");
    let args: Value = row.get("args");
    let status: String = row.get("status");
    let vencida: bool = row.get("vencida");

    if status != "pending" {
        return Err(AppError::Conflict(format!(
            "A ação não está pendente (estado atual: '{status}')"
        )));
    }
    if vencida {
        sqlx::query("UPDATE painel.pending_actions SET status = 'expired', decided_at = now() WHERE id = $1")
            .bind(id)
            .execute(&mut *tx)
            .await?;
        tx.commit().await?;
        let erro = AppError::Conflict(
            "A confirmação expirou (30 minutos). Peça de novo no chat.".to_string(),
        );
        let detalhe = json!({ "error": { "code": erro.code(), "message": erro.message() } });
        return Ok(Decisao {
            id,
            thread_id,
            tool,
            status: "expired",
            detalhe,
            erro: Some(erro),
        });
    }

    if !aprovar {
        sqlx::query("UPDATE painel.pending_actions SET status = 'rejected', decided_at = now() WHERE id = $1")
            .bind(id)
            .execute(&mut *tx)
            .await?;
        auditar(
            &mut tx,
            "reject_pending_action",
            &tool,
            json!({ "action_id": id }),
        )
        .await?;
        tx.commit().await?;
        return Ok(Decisao {
            id,
            thread_id,
            tool,
            status: "rejected",
            detalhe: json!({}),
            erro: None,
        });
    }

    let resultado = match interpretar(&tool, &args) {
        Ok(acao) => executar(state, &mut tx, thread_id, &acao).await,
        Err(e) => Err(e),
    };
    match resultado {
        Ok(detalhe) => {
            sqlx::query("UPDATE painel.pending_actions SET status = 'executed', decided_at = now(), result = $2 WHERE id = $1")
                .bind(id)
                .bind(&detalhe)
                .execute(&mut *tx)
                .await?;
            auditar(
                &mut tx,
                "approve_pending_action",
                &tool,
                json!({ "action_id": id, "result": detalhe }),
            )
            .await?;
            tx.commit().await?;
            Ok(Decisao {
                id,
                thread_id,
                tool,
                status: "executed",
                detalhe,
                erro: None,
            })
        }
        Err(e) => {
            tx.rollback().await?;
            let motivo = e.message();
            let detalhe = json!({ "error": { "code": e.code(), "message": motivo } });
            let mut tx = state.pool.begin().await?;
            sqlx::query("UPDATE painel.pending_actions SET status = 'failed', decided_at = now(), result = $2 WHERE id = $1 AND status = 'pending'")
                .bind(id)
                .bind(&detalhe)
                .execute(&mut *tx)
                .await?;
            auditar(
                &mut tx,
                "approve_pending_action_failed",
                &tool,
                json!({ "action_id": id, "error": detalhe }),
            )
            .await?;
            tx.commit().await?;
            Ok(Decisao {
                id,
                thread_id,
                tool,
                status: "failed",
                detalhe,
                erro: Some(e),
            })
        }
    }
}
