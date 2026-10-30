//! Área "Proposta" do negócio do CRM (C4). Regra de negócio nas funções SQL da migration 20261030261000
//! (`get_crm_proposal`, `upsert_crm_proposal`, `start_crm_proposal_version`, `update_crm_proposal_version`,
//! `get_crm_proposal_version`); aqui se monta o `p`, se abre a conversa do Vega e se gravam os arquivos no Drive.
//! - `rotas()`: tela, em `/v1/painel/crm/deals/{id}/proposal*` (ler, salvar campos e entradas, gerar).
//! - `rotas_internas()`: o Vega, em `/v1/interno/crm/proposals/{id}*` (ler a versão com o contexto; entregar o .docx,
//!   que vira .docx e Google Doc na pasta "02 Contratos e propostas" do cliente; marcar erro).
//!
//! Nada é enviado ao cliente: os arquivos ficam no Drive como rascunho e a atividade "proposal" fica no painel.
use axum::{
    extract::{Path, State},
    routing::{get, post},
    Extension, Json, Router,
};
use base64::Engine;
use serde_json::{json, Map, Value};
use uuid::Uuid;

use super::interno::Sessao;
use super::interno_colecoes::chamar;
use crate::{
    audit::gravar_audit_log,
    drive,
    erro::AppError,
    usuarios::{self, UsuarioDaSessao},
    AppState,
};

const MIME_DOCX: &str = "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
const MIME_GDOC: &str = "application/vnd.google-apps.document";
/// .docx aceito na entrega (o corpo inteiro da API é limitado a 2 MB; o modelo com fontes embutidas tem ~400 KB).
const LIMITE_DOCX: usize = 1_400_000;

pub fn rotas() -> Router<AppState> {
    Router::new()
        .route(
            "/crm/deals/{id}/proposal",
            get(ver_proposta).patch(salvar_proposta),
        )
        .route("/crm/deals/{id}/proposal/generate", post(gerar_proposta))
}

pub fn rotas_internas() -> Router<AppState> {
    Router::new()
        .route("/crm/proposals/{id}", get(vega_ver_versao))
        .route(
            "/crm/proposals/{id}/document",
            post(vega_entregar_documento),
        )
        .route("/crm/proposals/{id}/fail", post(vega_marcar_erro))
}

// ---------------------------------------------------------------- auxiliares
fn objeto(corpo: Value) -> Result<Map<String, Value>, AppError> {
    match corpo {
        Value::Object(m) => Ok(m),
        _ => Err(AppError::ValidationFailed(
            "O corpo deve ser um objeto JSON".to_string(),
        )),
    }
}

fn uuid_valido(id: &str) -> Result<(), AppError> {
    Uuid::parse_str(id)
        .map(|_| ())
        .map_err(|_| AppError::ValidationFailed(format!("'{id}' não é um id válido")))
}

/// Anexos (documentos) da proposta no formato da mensagem do chat: o agente baixa e entrega ao Claude.
pub fn anexos_das_entradas(entradas: &Value) -> Vec<Value> {
    entradas
        .as_array()
        .map(|l| {
            l.iter()
                .filter(|e| e["kind"] == "document" && e["url"].as_str().is_some_and(|u| !u.is_empty()))
                .take(20)
                .map(|e| {
                    json!({
                        "url": e["url"], "nome": e["nome"].as_str().unwrap_or("documento"),
                        "tipo": e["tipo"].as_str().unwrap_or_default(), "tamanho": e["tamanho"].as_i64().unwrap_or(0),
                    })
                })
                .collect()
        })
        .unwrap_or_default()
}

/// O pedido ao Vega: montar a versão `v` (número, tipo) do negócio, com todo o contexto, e entregar pelo `gerar_proposta`.
pub fn pedido_ao_vega(
    v: &Value,
    cliente: &str,
    nome: &str,
    negocio: &str,
    n_anexos: usize,
) -> String {
    let id = v["id"].as_str().unwrap_or_default();
    let numero = v["number"].as_str().unwrap_or_default();
    let versao = v["version"].as_i64().unwrap_or(1);
    let tipo = if v["kind"] == "contrato" {
        "contrato de prestação de serviços"
    } else {
        "proposta facilitada"
    };
    let anexos = if n_anexos > 0 {
        format!("\n   Os {n_anexos} documento(s) enviados na área Proposta estão anexados a esta mensagem: leia todos.")
    } else {
        String::new()
    };
    format!(
        "Monte a {tipo} {numero} (versão {versao}) de {nome} (cliente `{cliente}`, negócio \"{negocio}\"), no automático e sem \
         pedir confirmação. Siga o método de propostas e contratos do seu guia (seção \"Propostas e contratos\").\n\
         1. `ver_proposta` com version_id `{id}`: campos preenchidos na área Proposta (inclusive as execuções principais do \
         escopo), entradas extras (texto e áudio já transcrito), o negócio (dores, oferta, ticket, quem decide) e o cliente \
         (contexto, pesquisa, escopo, razão social, CNPJ, contatos, pasta do Drive) e as versões anteriores.{anexos}\n\
         2. Drive do cliente: leia o Doc \"00 Contexto\" e as propostas e contratos da subpasta \"02 Contratos e propostas\" \
         (`listar_pasta_drive`, `ler_arquivo_drive`). Use só a pasta deste cliente.\n\
         3. Monte o conteúdo no formato do `gerar_proposta`. As execuções principais viram as frentes do escopo (nome, o que \
         entrega, fase ou prazo no cronograma, valor separado na tabela de preço quando houver), completadas com o contexto \
         do cliente. Valor que não foi combinado vai como estimativa (~~texto~~); o que falta preencher vai como [[campo]]. \
         Nunca invente valor combinado, CNPJ, nome de pessoa ou data.\n\
         4. `gerar_proposta` com version_id `{id}` e o conteúdo: ele gera o .docx no modelo da SINTETICA, salva .docx e \
         Google Doc na pasta \"02 Contratos e propostas\" do cliente e registra a atividade. Se não der para montar, chame \
         `gerar_proposta` com `erro` explicando o que faltou.\n\
         5. Responda com 3 a 5 linhas: o que entrou, o que ficou como estimativa ou campo a preencher e o link do Google Doc. \
         Nada é enviado ao cliente.\n\
         Economia (cada rodada de ferramenta custa crédito da API): no máximo 6 chamadas de ferramenta no total, em paralelo \
         quando der; leia no Drive no máximo 2 arquivos (o \"00 Contexto\" e a proposta ou contrato mais parecido); não \
         pesquise na web nem use o terminal."
    )
}

// ---------------------------------------------------------------- tela
async fn ver_proposta(
    State(state): State<AppState>,
    Path(id): Path<String>,
) -> Result<Json<Value>, AppError> {
    uuid_valido(&id)?;
    Ok(Json(
        chamar(&state, "get_crm_proposal", json!({ "deal_id": id })).await?,
    ))
}

async fn salvar_proposta(
    State(state): State<AppState>,
    Path(id): Path<String>,
    Json(corpo): Json<Value>,
) -> Result<Json<Value>, AppError> {
    uuid_valido(&id)?;
    let mut p = objeto(corpo)?;
    p.retain(|k, _| {
        matches!(
            k.as_str(),
            "kind" | "fields" | "inputs" | "add_input" | "remove_input"
        )
    });
    p.insert("deal_id".to_string(), json!(id));
    p.insert("created_by".to_string(), json!("human"));
    let r = chamar(&state, "upsert_crm_proposal", Value::Object(p.clone())).await?;
    gravar_audit_log(
        &state.pool,
        "human",
        "upsert_crm_proposal",
        Some(&id),
        Value::Object(p),
    )
    .await
    .ok();
    Ok(Json(r))
}

async fn gerar_proposta(
    State(state): State<AppState>,
    Path(id): Path<String>,
    u: Option<Extension<UsuarioDaSessao>>,
) -> Result<Json<Value>, AppError> {
    uuid_valido(&id)?;
    let usuario = u.map(|Extension(u)| u);
    usuarios::checar_limite_do_vega(&state.pool, usuario.as_ref()).await?;
    let v = chamar(
        &state,
        "start_crm_proposal_version",
        json!({ "deal_id": id, "created_by": "human" }),
    )
    .await?;
    let versao = v["id"].as_str().unwrap_or_default().to_string();
    let pacote = chamar(&state, "get_crm_proposal", json!({ "deal_id": id })).await?;
    let nome = pacote["client"]["name"]
        .as_str()
        .unwrap_or("o cliente")
        .to_string();
    let slug = pacote["client"]["slug"]
        .as_str()
        .unwrap_or_default()
        .to_string();
    let negocio = pacote["deal"]["title"]
        .as_str()
        .unwrap_or_default()
        .to_string();
    let anexos = anexos_das_entradas(&v["inputs"]);
    let pedido = pedido_ao_vega(&v, &slug, &nome, &negocio, anexos.len());
    let numero = v["number"].as_str().unwrap_or_default().to_string();
    let titulo = format!("Vega: proposta {numero} v{} {nome}", v["version"]);
    let descricao = format!(
        "Monta a {} {numero} de {nome} com os campos da área Proposta, as entradas e o contexto do cliente; salva .docx e Google Doc na pasta 02 do Drive.",
        if v["kind"] == "contrato" { "minuta de contrato" } else { "proposta" }
    );

    let aberta = super::chat::abrir_conversa_do_vega_com_anexos(
        &state,
        &format!(
            "{titulo} ({})",
            chrono::Utc::now()
                .with_timezone(&chrono::FixedOffset::west_opt(3 * 3600).expect("fuso de Brasília"))
                .format("%d/%m %H:%M")
        ),
        &descricao,
        &pedido,
        None,
        &anexos,
    )
    .await;
    let (thread, turno) = match aberta {
        Ok(x) => x,
        Err(e) => {
            chamar(
                &state,
                "update_crm_proposal_version",
                json!({ "id": versao, "status": "error", "error": format!("O Vega não começou: {e}") }),
            )
            .await
            .ok();
            return Err(e);
        }
    };
    usuarios::atribuir_conversa(&state.pool, thread, usuario.as_ref()).await;
    chamar(
        &state,
        "update_crm_proposal_version",
        json!({ "id": versao, "thread_id": thread }),
    )
    .await?;
    // Se o turno do Vega terminar sem entregar o documento, a versão não fica "gerando" para sempre.
    let st = state.clone();
    let vid = versao.clone();
    tokio::spawn(async move {
        let ok = turno.await.unwrap_or(false);
        if let Ok(atual) = chamar(&st, "get_crm_proposal_version", json!({ "id": vid })).await {
            if atual["current"]["status"] == "generating" {
                let motivo = if ok {
                    "O Vega terminou a conversa sem entregar o documento (veja a conversa)."
                } else {
                    "A conversa do Vega terminou com erro (veja a conversa)."
                };
                chamar(
                    &st,
                    "update_crm_proposal_version",
                    json!({ "id": vid, "status": "error", "error": motivo }),
                )
                .await
                .ok();
            }
        }
    });
    gravar_audit_log(
        &state.pool,
        "human",
        "generate_crm_proposal",
        Some(&id),
        json!({ "version_id": versao, "number": numero, "thread_id": thread }),
    )
    .await
    .ok();
    Ok(Json(json!({
        "version_id": versao, "number": numero, "version": v["version"], "kind": v["kind"], "thread_id": thread,
    })))
}

// ---------------------------------------------------------------- Vega (porta interna)
async fn vega_ver_versao(
    State(state): State<AppState>,
    _s: Sessao,
    Path(id): Path<String>,
) -> Result<Json<Value>, AppError> {
    uuid_valido(&id)?;
    Ok(Json(
        chamar(&state, "get_crm_proposal_version", json!({ "id": id })).await?,
    ))
}

/// Nome do arquivo no Drive: `RASCUNHO — Proposta <Empresa> — <título> (<número> v<versão>)`.
pub fn nome_do_arquivo(
    kind: &str,
    empresa: &str,
    titulo: &str,
    numero: &str,
    versao: i64,
) -> String {
    let tipo = if kind == "contrato" {
        "Contrato"
    } else {
        "Proposta"
    };
    let limpo = |t: &str| -> String {
        t.chars()
            .filter(|c| !c.is_control() && !matches!(c, '/' | '\\'))
            .collect::<String>()
            .trim()
            .to_string()
    };
    let mut nome = format!("RASCUNHO — {tipo} {} — {}", limpo(empresa), limpo(titulo));
    let fim = format!(" ({numero} v{versao})");
    let max = 190 - fim.chars().count();
    if nome.chars().count() > max {
        nome = nome.chars().take(max - 1).collect::<String>() + "…";
    }
    nome + &fim
}

/// Subpasta "02 Contratos e propostas" da pasta do cliente; sem ela, a própria pasta do cliente; sem pasta, a padrão.
async fn pasta_de_propostas(
    state: &AppState,
    pasta_do_cliente: Option<&str>,
) -> Result<Option<String>, AppError> {
    let Some(pasta) = pasta_do_cliente.filter(|p| !p.is_empty()) else {
        return Ok(None);
    };
    let lista = drive::listar(state, Some(pasta), 200, None).await?;
    let sub = lista["items"].as_array().and_then(|l| {
        l.iter().find(|i| {
            i["type"] == "folder"
                && i["name"]
                    .as_str()
                    .is_some_and(|n| n.trim_start().starts_with("02"))
        })
    });
    Ok(Some(
        sub.and_then(|i| i["id"].as_str())
            .unwrap_or(pasta)
            .to_string(),
    ))
}

async fn vega_entregar_documento(
    State(state): State<AppState>,
    _s: Sessao,
    Path(id): Path<String>,
    Json(corpo): Json<Value>,
) -> Result<Json<Value>, AppError> {
    uuid_valido(&id)?;
    let b64 = corpo["docx_base64"].as_str().unwrap_or_default();
    let docx = base64::engine::general_purpose::STANDARD
        .decode(b64)
        .map_err(|_| AppError::ValidationFailed("'docx_base64' não é base64 válido".to_string()))?;
    if docx.len() < 4 || &docx[..2] != b"PK" || docx.len() > LIMITE_DOCX {
        return Err(AppError::ValidationFailed(
            "'docx_base64' deve ser um .docx (zip) de até 1,4 MB".to_string(),
        ));
    }
    let atual = chamar(&state, "get_crm_proposal_version", json!({ "id": id })).await?;
    let v = &atual["current"];
    let titulo = corpo["title"]
        .as_str()
        .unwrap_or_default()
        .trim()
        .to_string();
    let titulo = if titulo.is_empty() {
        atual["deal"]["title"]
            .as_str()
            .unwrap_or("proposta")
            .to_string()
    } else {
        titulo
    };
    let nome = nome_do_arquivo(
        v["kind"].as_str().unwrap_or("facilitada"),
        atual["client"]["name"].as_str().unwrap_or("Cliente"),
        &titulo,
        v["number"].as_str().unwrap_or_default(),
        v["version"].as_i64().unwrap_or(1),
    );
    let pasta = pasta_de_propostas(&state, atual["client"]["drive_folder_id"].as_str()).await?;
    let cliente_drive = drive::cliente(&state)?;
    let pasta_final = pasta
        .clone()
        .unwrap_or_else(|| cliente_drive.default_folder().to_string());
    let arquivo = cliente_drive
        .upload_bytes_as(
            &format!("{nome}.docx"),
            &docx,
            Some(MIME_DOCX),
            Some(&pasta_final),
            None,
        )
        .await
        .map_err(drive::mapear)?;
    let doc = cliente_drive
        .upload_bytes_as(
            &nome,
            &docx,
            Some(MIME_DOCX),
            Some(&pasta_final),
            Some(MIME_GDOC),
        )
        .await
        .map_err(drive::mapear)?;
    let r = chamar(
        &state,
        "update_crm_proposal_version",
        json!({
            "id": id, "status": "ready", "content": corpo.get("content").cloned().unwrap_or(Value::Null),
            "title": titulo, "summary": corpo["summary"].as_str().unwrap_or_default(),
            "folder_id": pasta_final, "docx_file_id": arquivo.id, "gdoc_id": doc.id,
        }),
    )
    .await?;
    gravar_audit_log(
        &state.pool,
        "panel_agent",
        "deliver_crm_proposal",
        Some(&id),
        json!({ "number": v["number"], "version": v["version"], "gdoc_id": doc.id, "docx_file_id": arquivo.id }),
    )
    .await
    .ok();
    Ok(Json(r))
}

async fn vega_marcar_erro(
    State(state): State<AppState>,
    _s: Sessao,
    Path(id): Path<String>,
    Json(corpo): Json<Value>,
) -> Result<Json<Value>, AppError> {
    uuid_valido(&id)?;
    let motivo = corpo["error"]
        .as_str()
        .map(str::trim)
        .filter(|t| !t.is_empty())
        .unwrap_or("O Vega não conseguiu montar a proposta.");
    Ok(Json(
        chamar(
            &state,
            "update_crm_proposal_version",
            json!({ "id": id, "status": "error", "error": motivo.chars().take(2000).collect::<String>() }),
        )
        .await?,
    ))
}

#[cfg(test)]
mod testes {
    use super::*;

    #[test]
    fn nome_do_arquivo_tem_rascunho_numero_e_versao() {
        let n = nome_do_arquivo(
            "facilitada",
            "DOIZ Life",
            "Agente de WhatsApp",
            "SIN-P-2026-004",
            2,
        );
        assert_eq!(
            n,
            "RASCUNHO — Proposta DOIZ Life — Agente de WhatsApp (SIN-P-2026-004 v2)"
        );
        let c = nome_do_arquivo(
            "contrato",
            "FAENOL",
            "Gestão / painéis",
            "SIN-C-2026-002",
            1,
        );
        assert!(c.starts_with("RASCUNHO — Contrato FAENOL — Gestão  painéis"));
        let longo = nome_do_arquivo("facilitada", "X", &"a".repeat(400), "SIN-P-2026-005", 1);
        assert!(longo.chars().count() <= 190);
        assert!(longo.ends_with("(SIN-P-2026-005 v1)"));
    }

    #[test]
    fn so_documentos_viram_anexos() {
        let e = json!([
            { "kind": "text", "text": "oi" },
            { "kind": "document", "url": "https://x/anexos-vega/a.pdf", "nome": "a.pdf", "tipo": "application/pdf" },
            { "kind": "audio", "text": "transcrito" },
            { "kind": "document", "url": "" }
        ]);
        let a = anexos_das_entradas(&e);
        assert_eq!(a.len(), 1);
        assert_eq!(a[0]["nome"], "a.pdf");
    }

    #[test]
    fn pedido_cita_versao_ferramentas_e_anexos() {
        let v =
            json!({ "id": "abc", "number": "SIN-P-2026-004", "version": 1, "kind": "facilitada" });
        let p = pedido_ao_vega(&v, "doiz", "DOIZ Life", "Agente SDR", 2);
        assert!(p.contains("ver_proposta") && p.contains("gerar_proposta") && p.contains("`abc`"));
        assert!(p.contains("Os 2 documento(s)"));
        assert!(p.contains("proposta facilitada SIN-P-2026-004"));
        assert!(
            p.contains("no máximo 6 chamadas de ferramenta"),
            "limita as rodadas (custo)"
        );
    }
}
