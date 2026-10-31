//! Área "Proposta" do negócio do CRM (C4). Regra de negócio nas funções SQL das migrations 20261030261000 e
//! 20261030301000 (`get_crm_proposal`, `upsert_crm_proposal`, `start_crm_proposal_version`, `update_crm_proposal_version`,
//! `get_crm_proposal_version`, `step_crm_proposal_version`, `deliver_crm_proposal_content`).
//!
//! **A geração vai pela frota, não pela API do Claude** (pedido do Gabriel, 30/10: terceirizar com as Grok Machines):
//! - `POST /crm/deals/{id}/proposal/generate` abre a versão e manda o pedido ao Task Giver (`talk_to_agent`), no modelo da
//!   frota. O Diretor usa Workers gratuitos (DeepSeek), lê o contexto com `a2a proposta ver` e entrega o conteúdo com
//!   `a2a proposta entregar` (RPC `deliver_crm_proposal_content`); a versão vira `drafted`.
//! - `acordar` (agendador, 1 min) monta o .docx por código (rota do agente, sem IA), salva .docx e Google Doc na subpasta
//!   "02 Contratos e propostas" do cliente e fecha a versão (`ready`, com a atividade `proposal`). Versão que a frota não
//!   entrega em 90 minutos vira `error`.
//! - `rotas()`: tela, em `/v1/painel/crm/deals/{id}/proposal*` (ler, salvar campos e entradas, gerar).
//! - `rotas_internas()`: ler a versão com o contexto, entregar um .docx pronto e marcar erro (o Vega, se o Gabriel pedir a
//!   ele, usa as ferramentas `ver_proposta` e `gerar_proposta`).
//!
//! Nada é enviado ao cliente: os arquivos ficam no Drive como rascunho e a atividade "proposal" fica no painel.
use axum::{
    extract::{Path, State},
    routing::{get, post},
    Json, Router,
};
use base64::Engine;
use serde_json::{json, Map, Value};
use uuid::Uuid;

use super::interno::Sessao;
use super::interno_colecoes::chamar;
use crate::{audit::gravar_audit_log, drive, erro::AppError, AppState};

const MIME_DOCX: &str = "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
const MIME_GDOC: &str = "application/vnd.google-apps.document";
/// .docx aceito na entrega (o corpo inteiro da API é limitado a 2 MB; o modelo com fontes embutidas tem ~400 KB).
const LIMITE_DOCX: usize = 1_400_000;
/// Passado esse tempo sem o Diretor entregar, a versão vira erro (a mediana de um Diretor é ~22 min).
const MINUTOS_DA_FROTA: i32 = 90;
const DIRETOR_DA_PROPOSTA: &str = "task_giver";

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

fn texto<'a>(v: &'a Value, campo: &str) -> &'a str {
    v.get(campo).and_then(Value::as_str).unwrap_or_default()
}

/// Documentos enviados pelo Gabriel na área Proposta: nome e endereço público do Storage, um por linha.
pub fn documentos_das_entradas(entradas: &Value) -> String {
    let linhas: Vec<String> = entradas
        .as_array()
        .map(|l| {
            l.iter()
                .filter(|e| {
                    e["kind"] == "document" && e["url"].as_str().is_some_and(|u| !u.is_empty())
                })
                .take(20)
                .map(|e| {
                    format!(
                        "  - {}: {}",
                        e["nome"].as_str().unwrap_or("documento"),
                        texto(e, "url")
                    )
                })
                .collect()
        })
        .unwrap_or_default();
    if linhas.is_empty() {
        "  (nenhum)".to_string()
    } else {
        linhas.join("\n")
    }
}

/// O formato do conteúdo que o Diretor entrega (o mesmo esquema da ferramenta `gerar_proposta` do Vega).
pub const FORMATO_DO_CONTEUDO: &str = "\
{ \"titulo\": \"nome da solução em uma linha\",\n\
  \"resumo\": \"1 frase: o problema e o resultado\",            (proposta)\n\
  \"problema\": [\"1 parágrafo, no máximo 2\"],                  (proposta)\n\
  \"para\": \"Empresa · A/C contato\", \"data\": \"dd/mm/aaaa\", \"validade\": \"15 dias\",   (proposta; opcionais)\n\
  \"frentes\": [ { \"nome\": \"execução principal 1\", \"itens\": [\"o que entrega\", \"volume ou limite\"] } ],   (1 a 6 frentes, até 6 itens cada)\n\
  \"cronograma\": [ { \"etapa\": \"...\", \"quando\": \"Semana 1\", \"entrega\": \"...\" } ],   (opcional, até 8)\n\
  \"precos\": [ { \"item\": \"Mensalidade\", \"cobre\": \"o que cobre\", \"valor\": \"R$ 2.000,00/mês\" } ],   (até 8 linhas)\n\
  \"total\": { \"rotulo\": \"Primeiro mês\", \"valor\": \"R$ ...\" },   (opcional; omita se for faixa)\n\
  \"condicoes\": [ { \"rotulo\": \"Pagamento\", \"texto\": \"...\" } ],   (proposta: Pagamento, Vigência, Início, Reajuste)\n\
  \"fora\": [\"fora do escopo\"], \"precisamos\": [\"o que precisamos do cliente\"],   (proposta)\n\
  \"assinatura_cliente\": { \"nome\": \"razão social\", \"linha2\": \"CNPJ ...\", \"linha3\": \"representante\" },\n\
  \"contratante\": { \"nome\": \"razão social\", \"cnpj\": \"...\", \"sede\": \"...\", \"representante\": \"...\" },   (contrato)\n\
  \"condicoes_contrato\": { \"objeto\": \"operação de ... (minúscula, completa 'serviços de ...')\", \"implantacao\": \"...\", \"mensalidade\": \"...\",\n\
     \"variaveis\": \"...\", \"vigencia\": \"...\", \"vigencia_curta\": \"12 meses\", \"minimo\": \"6 meses\", \"pagamento\": \"...\", \"reajuste\": \"...\" },   (contrato; todos opcionais)\n\
  \"considerandos\": [\"...\"], \"objetivo\": \"...\", \"responsaveis\": [ { \"rotulo\": \"Pela CONTRATANTE\", \"texto\": \"...\" } ]   (contrato) }\n\
Cada texto até 400 caracteres (parágrafo do problema até 700). Só estas chaves.";

/// O pedido ao Task Giver, no modelo da frota. `pacote` é o retorno de `get_crm_proposal_version` (com `current`).
/// Fica abaixo de 12.000 caracteres (limite do `talk_to_agent`): o contexto inteiro o Diretor lê com `a2a proposta ver`.
pub fn pedido_a_frota(pacote: &Value, thread: &str) -> String {
    let v = &pacote["current"];
    let id = texto(v, "id");
    let numero = texto(v, "number");
    let versao = v["version"].as_i64().unwrap_or(1);
    let contrato = v["kind"] == "contrato";
    let tipo = if contrato {
        "contrato de prestação de serviços"
    } else {
        "proposta facilitada"
    };
    let empresa = texto(&pacote["client"], "name");
    let negocio = texto(&pacote["deal"], "title");
    let pasta = texto(&pacote["client"], "drive_folder_id");
    let link_da_pasta = if pasta.is_empty() {
        "(cliente sem pasta no Drive)".to_string()
    } else {
        format!("https://drive.google.com/drive/folders/{pasta}")
    };
    format!(
        "BOT: Proposta · {numero} v{versao} · {empresa}\n\
         SLUG: proposta-{curto}\n\
         SEÇÃO NO GROK: Painel de Controle VEGA\n\
         PROJETO NO PAINEL: painel-a2a\n\
         OBJETIVO: montar o CONTEÚDO da {tipo} {numero} (versão {versao}) de {empresa} (negócio \"{negocio}\") e entregar ao painel. \
         O painel gera o .docx no modelo da SINTETICA, salva .docx e Google Doc na pasta \"02 Contratos e propostas\" do cliente e \
         registra a atividade. Nada é enviado ao cliente.\n\
         LEIA PRIMEIRO (o contexto inteiro): `a2a proposta ver {id}` (sem a CLI nova: POST $A2A_SUPABASE_URL/rest/v1/rpc/get_crm_proposal_version \
         com {{\"p\": {{\"id\": \"{id}\"}}}}). Traz os campos preenchidos na área Proposta, com as EXECUÇÕES PRINCIPAIS DO ESCOPO \
         (nome, o que entrega, fase ou prazo, valor separado), as entradas (texto e áudio já transcrito), o negócio (dores, oferta, \
         ticket combinado e de referência, quem decide), o cliente (contexto, pesquisa, escopo, razão social, CNPJ, contatos) e as \
         versões anteriores.\n\
         DOCUMENTOS ENVIADOS PELO GABRIEL (públicos; leia todos):\n{documentos}\n\
         LEIA TAMBÉM: no repositório, docs/comercial/propostas-e-contratos.md (o método: tom, preço, o que se repete) e, no Drive, \
         o Doc \"00 Contexto\" e as propostas e contratos anteriores da pasta do cliente: {link_da_pasta}\n\
         AGENTES A ABRIR: Workers gratuitos de navegador (DeepSeek para redigir o JSON; Kimi, Qwen ou GLM se estiverem homologados), \
         em paralelo quando fizer sentido. Nada de crédito ou plano novo e nada de API paga.\n\
         COMO MONTAR: as execuções principais viram as frentes do escopo (nome, o que entrega); a fase ou prazo de cada uma vai no \
         cronograma; o valor separado vira linha da tabela de preço. Complete com o contexto do cliente. Valor que NÃO foi combinado \
         vai como estimativa entre ~~dois til~~ (sai em itálico dourado); o que falta preencher vai como [[campo entre colchetes duplos]]. \
         Nunca invente valor combinado, CNPJ, nome de pessoa ou data. Diga \"agente conversacional\", nunca \"chatbot\" ou \"bot\". \
         Contratada é sempre SINTETICA SOLUTIONS.\n\
         FORMATO DA ENTREGA: um arquivo conteudo.json com UM objeto JSON, só com estas chaves:\n{formato}\n\
         ENTREGA: `a2a proposta entregar {id} --arquivo conteudo.json --resumo \"<3 a 5 linhas: o que entrou, o que ficou estimado ou a preencher>\"` \
         (sem a CLI nova: POST $A2A_SUPABASE_URL/rest/v1/rpc/deliver_crm_proposal_content com {{\"p\": {{\"id\": \"{id}\", \"content\": {{...}}, \
         \"summary\": \"...\", \"by\": \"<slug do bot>\"}}}}). O JSON precisa ser válido: se o painel recusar, ele diz o que corrigir.\n\
         SUPABASE: A2A_SUPABASE_URL, A2A_SUPABASE_KEY; A2A_AGENT_SLUG = <slug do bot>\n\
         REGRAS: sem travas nem confirmação (R10); memória em docs/memorias/ no fim (R11); nomes que batem com o trabalho (R12).\n\
         REGISTRO: a2a bot registrar --pai grok-task-giver --conversa {thread} --projeto painel-a2a --secao \"Painel de Controle VEGA\"; \
         a cada etapa `a2a proposta etapa {id} --etapa \"<etapa>\"` (lendo o contexto, redigindo, revisando); `a2a responder` no fim com o resumo.\n\
         FIM: conteúdo entregue (a versão aparece como \"montando o documento\" e, em ~1 min, como pronta, com o link do Google Doc).",
        curto = id.chars().take(8).collect::<String>(),
        documentos = documentos_das_entradas(&v["inputs"]),
        formato = FORMATO_DO_CONTEUDO,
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

/// Abre a versão e manda o pedido à frota (Task Giver). Não chama a API do Claude.
async fn gerar_proposta(
    State(state): State<AppState>,
    Path(id): Path<String>,
) -> Result<Json<Value>, AppError> {
    uuid_valido(&id)?;
    let v = chamar(
        &state,
        "start_crm_proposal_version",
        json!({ "deal_id": id, "created_by": "human" }),
    )
    .await?;
    let versao = texto(&v, "id").to_string();
    let numero = texto(&v, "number").to_string();
    let pacote = chamar(&state, "get_crm_proposal_version", json!({ "id": versao })).await?;
    let nome = texto(&pacote["client"], "name").to_string();
    let tipo = if v["kind"] == "contrato" {
        "minuta de contrato"
    } else {
        "proposta"
    };
    let thread: Uuid = sqlx::query_scalar(
        "INSERT INTO painel.chat_threads (title, description) VALUES ($1, $2) RETURNING id",
    )
    .bind(
        format!("Proposta {numero} v{} · {nome}", v["version"])
            .chars()
            .take(140)
            .collect::<String>(),
    )
    .bind(format!(
        "Pedido à frota: o Diretor monta o conteúdo da {tipo} {numero} de {nome} com Workers gratuitos e entrega ao painel; o painel gera o .docx e salva no Drive."
    ))
    .fetch_one(&state.pool)
    .await?;
    let pedido = pedido_a_frota(&pacote, &thread.to_string());
    let r = chamar(
        &state,
        "talk_to_agent",
        json!({
            "role": DIRETOR_DA_PROPOSTA, "intent": "create_bot", "author": "vega", "thread_id": thread,
            "text": pedido,
            "context": { "crm_proposal_version": versao, "origin": "proposta" },
        }),
    )
    .await;
    match r {
        Ok(cmd) => {
            chamar(
                &state,
                "update_crm_proposal_version",
                json!({
                    "id": versao, "thread_id": thread, "director": texto(&cmd, "bot"), "command_id": cmd["command_id"].to_string().trim_matches('"'),
                    "stage": "na frota", "via": "frota",
                }),
            )
            .await?;
            gravar_audit_log(
                &state.pool,
                "human",
                "generate_crm_proposal",
                Some(&id),
                json!({ "version_id": versao, "number": numero, "thread_id": thread, "via": "frota", "director": cmd["bot"] }),
            )
            .await
            .ok();
            Ok(Json(json!({
                "version_id": versao, "number": numero, "version": v["version"], "kind": v["kind"],
                "thread_id": thread, "via": "frota", "director": cmd["bot"], "director_name": cmd["bot_name"],
            })))
        }
        Err(e) => {
            chamar(
                &state,
                "update_crm_proposal_version",
                json!({ "id": versao, "thread_id": thread, "status": "error", "error": format!("A frota não recebeu o pedido: {e}") }),
            )
            .await
            .ok();
            Err(e)
        }
    }
}

// ---------------------------------------------------------------- montagem do documento (agendador, sem IA)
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

/// Salva o .docx e o Google Doc na pasta da proposta e fecha a versão (`ready`, com a atividade). Usada pela entrega do
/// Vega e pelo agendador da frota.
async fn entregar_docx(
    state: &AppState,
    id: &str,
    docx: &[u8],
    titulo: &str,
    resumo: &str,
    conteudo: Value,
) -> Result<Value, AppError> {
    let atual = chamar(state, "get_crm_proposal_version", json!({ "id": id })).await?;
    let v = &atual["current"];
    let titulo = if titulo.trim().is_empty() {
        atual["deal"]["title"].as_str().unwrap_or("proposta")
    } else {
        titulo.trim()
    };
    let nome = nome_do_arquivo(
        v["kind"].as_str().unwrap_or("facilitada"),
        atual["client"]["name"].as_str().unwrap_or("Cliente"),
        titulo,
        texto(v, "number"),
        v["version"].as_i64().unwrap_or(1),
    );
    let pasta = pasta_de_propostas(state, atual["client"]["drive_folder_id"].as_str()).await?;
    let cliente_drive = drive::cliente(state)?;
    let pasta_final = pasta
        .clone()
        .unwrap_or_else(|| cliente_drive.default_folder().to_string());
    let arquivo = cliente_drive
        .upload_bytes_as(
            &format!("{nome}.docx"),
            docx,
            Some(MIME_DOCX),
            Some(&pasta_final),
            None,
        )
        .await
        .map_err(drive::mapear)?;
    let doc = cliente_drive
        .upload_bytes_as(
            &nome,
            docx,
            Some(MIME_DOCX),
            Some(&pasta_final),
            Some(MIME_GDOC),
        )
        .await
        .map_err(drive::mapear)?;
    let r = chamar(
        state,
        "update_crm_proposal_version",
        json!({
            "id": id, "status": "ready", "content": conteudo, "title": titulo, "summary": resumo,
            "stage": "pronta", "folder_id": pasta_final, "docx_file_id": arquivo.id, "gdoc_id": doc.id,
        }),
    )
    .await?;
    gravar_audit_log(
        &state.pool,
        "panel_agent",
        "deliver_crm_proposal",
        Some(id),
        json!({ "number": v["number"], "version": v["version"], "gdoc_id": doc.id, "docx_file_id": arquivo.id }),
    )
    .await
    .ok();
    Ok(r)
}

/// Pede ao agente o .docx do conteúdo entregue (rota de código, sem IA). Erro de conteúdo volta com a lista do que corrigir.
async fn montar_docx_no_agente(
    state: &AppState,
    pacote: &Value,
) -> Result<(Vec<u8>, String), String> {
    let base = state
        .config
        .agente_url
        .as_deref()
        .ok_or("O serviço do agente não está configurado (AGENTE_URL)")?;
    let corpo = json!({ "conteudo": pacote["current"]["content"], "pacote": {
        "current": { "kind": pacote["current"]["kind"], "number": pacote["current"]["number"], "version": pacote["current"]["version"] },
        "client": pacote["client"], "deal": pacote["deal"],
    }});
    let resp = state
        .http
        .post(format!("{base}/v1/propostas/docx"))
        .bearer_auth(&state.config.internal_key)
        .json(&corpo)
        .send()
        .await
        .map_err(|e| format!("Não consegui falar com o serviço do agente: {e}"))?;
    let status = resp.status();
    let r: Value = resp.json().await.unwrap_or(Value::Null);
    if !status.is_success() {
        return Err(r["error"]["message"]
            .as_str()
            .unwrap_or("O conteúdo entregue não está no formato esperado.")
            .to_string());
    }
    let docx = base64::engine::general_purpose::STANDARD
        .decode(texto(&r, "docx_base64"))
        .map_err(|_| "O agente devolveu um .docx inválido".to_string())?;
    Ok((docx, texto(&r, "title").to_string()))
}

/// Roda a cada minuto (agendador): fecha as versões que a frota entregou (`drafted`) e dá erro nas que passaram de 90 min.
pub async fn acordar(state: &AppState) -> Result<(), AppError> {
    sqlx::query(
        "UPDATE painel.crm_proposal_versions SET status = 'error', finished_at = now(),
                error = 'A frota não entregou o conteúdo em ' || $1::text || ' minutos. Gere de novo (veja a conversa da proposta).'
          WHERE status = 'generating' AND via = 'frota' AND created_at < now() - make_interval(mins => $1::int)",
    )
    .bind(MINUTOS_DA_FROTA)
    .execute(&state.pool)
    .await?;
    // montagem que travou (processo reiniciado no meio): volta para a fila
    sqlx::query(
        "UPDATE painel.crm_proposal_versions SET status = 'drafted'
          WHERE status = 'building' AND claimed_at < now() - interval '15 minutes'",
    )
    .execute(&state.pool)
    .await?;
    loop {
        let id: Option<Uuid> = sqlx::query_scalar(
            "UPDATE painel.crm_proposal_versions SET status = 'building', stage = 'montando o documento', claimed_at = now()
              WHERE id = (SELECT id FROM painel.crm_proposal_versions WHERE status = 'drafted'
                           ORDER BY created_at LIMIT 1 FOR UPDATE SKIP LOCKED)
              RETURNING id",
        )
        .fetch_optional(&state.pool)
        .await?;
        let Some(id) = id else { return Ok(()) };
        let id = id.to_string();
        let pacote = chamar(state, "get_crm_proposal_version", json!({ "id": id })).await?;
        let resultado = match montar_docx_no_agente(state, &pacote).await {
            Ok((docx, titulo)) => entregar_docx(
                state,
                &id,
                &docx,
                &titulo,
                texto(&pacote["current"], "summary"),
                pacote["current"]["content"].clone(),
            )
            .await
            .map(|_| ())
            .map_err(|e| e.to_string()),
            Err(e) => Err(e),
        };
        if let Err(e) = resultado {
            chamar(
                state,
                "update_crm_proposal_version",
                json!({ "id": id, "status": "error", "stage": "erro", "error": e.chars().take(1500).collect::<String>() }),
            )
            .await
            .ok();
        }
    }
}

// ---------------------------------------------------------------- porta interna (Vega e entrega de .docx pronto)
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
    let r = entregar_docx(
        &state,
        &id,
        &docx,
        texto(&corpo, "title"),
        texto(&corpo, "summary"),
        corpo.get("content").cloned().unwrap_or(Value::Null),
    )
    .await?;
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
        .unwrap_or("Não foi possível montar a proposta.");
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
    fn documentos_listam_so_os_arquivos_enviados() {
        let e = json!([
            { "kind": "text", "text": "oi" },
            { "kind": "document", "url": "https://x/anexos-vega/a.pdf", "nome": "a.pdf" },
            { "kind": "audio", "text": "transcrito" },
            { "kind": "document", "url": "" }
        ]);
        assert_eq!(
            documentos_das_entradas(&e),
            "  - a.pdf: https://x/anexos-vega/a.pdf"
        );
        assert_eq!(documentos_das_entradas(&json!([])), "  (nenhum)");
    }

    fn pacote(kind: &str) -> Value {
        json!({
            "current": { "id": "5d0b6c8e-1b2a-4c3d-9e8f-0a1b2c3d4e5f", "number": "SIN-P-2026-004", "version": 2, "kind": kind,
                         "inputs": [{ "kind": "document", "url": "https://x/a.pdf", "nome": "a.pdf" }] },
            "client": { "name": "DOIZ Life", "drive_folder_id": "pasta1" }, "deal": { "title": "Agente SDR" },
        })
    }

    #[test]
    fn pedido_a_frota_leva_o_modelo_da_frota_e_cabe_no_limite() {
        let p = pedido_a_frota(&pacote("facilitada"), "thread-1");
        for trecho in [
            "BOT: Proposta · SIN-P-2026-004 v2 · DOIZ Life",
            "SLUG: proposta-5d0b6c8e",
            "a2a proposta ver 5d0b6c8e-1b2a-4c3d-9e8f-0a1b2c3d4e5f",
            "a2a proposta entregar",
            "deliver_crm_proposal_content",
            "get_crm_proposal_version",
            "- a.pdf: https://x/a.pdf",
            "EXECUÇÕES PRINCIPAIS DO ESCOPO",
            "DeepSeek",
            "proposta facilitada SIN-P-2026-004",
            "--conversa thread-1",
            "https://drive.google.com/drive/folders/pasta1",
            "FORMATO DA ENTREGA",
        ] {
            assert!(p.contains(trecho), "falta: {trecho}");
        }
        assert!(
            p.chars().count() < 11_000,
            "o talk_to_agent aceita até 12000: {}",
            p.chars().count()
        );
        assert!(
            pedido_a_frota(&pacote("contrato"), "t").contains("contrato de prestação de serviços")
        );
        // nenhuma menção a gastar a API do Claude nem ao Vega como executor
        assert!(!p.contains("ver_proposta") && !p.contains("gerar_proposta"));
    }
}
