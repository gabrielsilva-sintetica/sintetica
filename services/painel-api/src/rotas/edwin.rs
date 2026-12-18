//! Edwin, o agente de captura (pedido do Gabriel, 2026-10-30). A regra mora nas funções SQL da migration
//! 20261030291000 (`edwin_*`); aqui ficam o Storage, a frota e o Vega.
//! - Gravação longa: o navegador grava em partes de ~20 s e sobe cada uma direto no Storage (`anexos-vega`,
//!   `edwin/<pedido>/…`) pela URL assinada de `POST /edwin/{id}/partes`; depois confirma em `/partes/ok`.
//! - Envio (`POST /edwin/{id}/enviar`): abre a conversa "Edwin: <título>" e manda ao Diretor (Task Giver, `create_bot`) o
//!   pedido com o contexto e as partes; o Diretor transcreve com Workers e entrega pela função `edwin_deliver` (RPC).
//!   Pedido só de texto pula o Diretor.
//! - Volta (`acordar`, a cada minuto pelo agendador das rotinas): pedido "transcrito" vira conversa "Edwin: plano <título>",
//!   em que o Vega, na pele do Edwin, grava os blocos de ação (`/v1/interno/edwin/blocos`).
//! - Execução (`POST /edwin/{id}/executar`): tarefa, demanda, CRM, cliente e nota o painel faz na hora; proposta, Drive,
//!   chat e Diretor viram conversa do Vega, que delega aos Diretores (efeito dominó). Sem confirmação nenhuma.
use axum::{
    extract::{Path, Query, State},
    routing::{get, patch, post},
    Extension, Json, Router,
};
use serde_json::{json, Map, Value};
use std::collections::HashMap;
use uuid::Uuid;

use super::chat::BUCKET_DE_ANEXOS;
use super::interno::Sessao;
use super::interno_colecoes::chamar;
use crate::{
    erro::AppError,
    rotinas,
    usuarios::{self, UsuarioDaSessao},
    AppState,
};

type Filtros = Query<HashMap<String, String>>;

/// Diretor que recebe as gravações: o Task Giver cria o bot da transcrição e abre os Workers.
pub const DIRETOR_DO_EDWIN: &str = "task_giver";
/// Transcrição maior que isto não vai inteira na mensagem do planejamento (cada volta de ferramenta relê a mensagem):
/// vai o resumo por tópicos com minutos, o link e o tamanho, e o Edwin lê trechos com `edwin_ver_pedido` (de/ate).
pub const LIMITE_DA_TRANSCRICAO: usize = 40_000;
/// Sem resumo, a mensagem leva só o começo da transcrição longa.
pub const COMECO_SEM_RESUMO: usize = 6_000;
/// O Edwin lê no máximo isto de uma vez (padrão e teto de um trecho).
pub const TRECHO_MAXIMO: usize = 30_000;
pub const TRECHO_PADRAO: usize = 12_000;
/// Conversas de bloco só delegam aos Diretores: esforço médio corta o pensamento e não invalida o cache da BASE.
pub fn opcoes_do_bloco() -> Value {
    json!({ "esforco": "medium" })
}
/// Com mais de um bloco para o Vega, o primeiro abre agora e aquece o cache da BASE; os outros esperam isto (com o cache
/// frio, abrir todos juntos regrava a BASE uma vez por bloco).
pub const ESPERA_ENTRE_BLOCOS: std::time::Duration = std::time::Duration::from_secs(15);

/// Trecho da transcrição em caracteres, `[de, ate)`, com o teto de `TRECHO_MAXIMO`; devolve o texto e o total.
pub fn trecho_da_transcricao(t: &str, de: Option<usize>, ate: Option<usize>) -> (String, usize) {
    let total = t.chars().count();
    let (de, ate) = match (de, ate) {
        (None, None) => (0, TRECHO_PADRAO),
        (d, a) => {
            let d = d.unwrap_or(0);
            (d, a.unwrap_or(d + TRECHO_PADRAO))
        }
    };
    let ate = ate.min(de + TRECHO_MAXIMO).min(total);
    let de = de.min(ate);
    (t.chars().skip(de).take(ate - de).collect(), total)
}

/// A transcrição como vai na mensagem do planejamento: inteira se couber, senão resumo + link + como ler os trechos.
pub fn transcricao_na_mensagem(pedido: &Value) -> String {
    let t = texto(pedido, "transcript_md");
    if t.is_empty() {
        return "(sem áudio: use o texto e os anexos)".to_string();
    }
    let total = t.chars().count();
    if total <= LIMITE_DA_TRANSCRICAO {
        return t.to_string();
    }
    let base = format!(
        "(transcrição longa: {total} caracteres, não vai inteira aqui. Leia trechos com `edwin_ver_pedido` passando `de` e `ate` \
         (em caracteres, até {TRECHO_MAXIMO} por vez) só quando precisar de um detalhe; o link acima abre o Doc inteiro.)\n"
    );
    let resumo = texto(pedido, "summary_md");
    if !resumo.is_empty() {
        format!("{base}RESUMO POR TÓPICOS (do Diretor):\n{resumo}")
    } else {
        let comeco: String = t.chars().take(COMECO_SEM_RESUMO).collect();
        format!("{base}COMEÇO (sem resumo do Diretor):\n{comeco}")
    }
}

/// Tipos de bloco que o painel executa na hora (os outros viram conversa do Vega).
pub const BLOCOS_DO_PAINEL: [&str; 5] = ["tarefa", "demanda", "crm", "cliente", "nota"];

pub fn rotas() -> Router<AppState> {
    Router::new()
        .route("/edwin", get(listar).post(criar))
        .route("/edwin/{id}", get(ver).patch(atualizar))
        .route("/edwin/{id}/partes", post(assinar_parte))
        .route("/edwin/{id}/partes/ok", post(confirmar_parte))
        .route("/edwin/{id}/enviar", post(enviar))
        .route("/edwin/{id}/planejar", post(planejar_agora))
        .route("/edwin/{id}/executar", post(executar))
        .route("/edwin/{id}/cancelar", post(cancelar))
        .route("/edwin/blocos/{id}", patch(atualizar_bloco))
}

pub fn rotas_internas() -> Router<AppState> {
    Router::new()
        .route("/edwin/{id}", get(vega_ver))
        .route("/edwin/blocos", post(vega_gravar_blocos))
        .route("/edwin/etapa", post(vega_etapa))
}

fn objeto(corpo: Value) -> Result<Map<String, Value>, AppError> {
    match corpo {
        Value::Object(m) => Ok(m),
        _ => Err(AppError::ValidationFailed(
            "O corpo deve ser um objeto JSON".to_string(),
        )),
    }
}

fn texto<'a>(v: &'a Value, campo: &str) -> &'a str {
    v.get(campo).and_then(Value::as_str).unwrap_or_default()
}

fn uuid_de(id: &str) -> Result<Uuid, AppError> {
    id.parse()
        .map_err(|_| AppError::NotFound(format!("Pedido '{id}' não encontrado")))
}

// ---------------------------------------------------------------- tela: pedidos
async fn listar(State(state): State<AppState>, Query(q): Filtros) -> Result<Json<Value>, AppError> {
    let mut p = Map::new();
    if let Some(s) = q.get("status").filter(|s| !s.is_empty()) {
        p.insert("status".into(), json!(s));
    }
    Ok(Json(chamar(&state, "edwin_list", Value::Object(p)).await?))
}

async fn criar(
    State(state): State<AppState>,
    u: Option<Extension<UsuarioDaSessao>>,
    Json(corpo): Json<Value>,
) -> Result<Json<Value>, AppError> {
    let mut p = objeto(corpo)?;
    p.remove("id");
    p.retain(|k, _| ["title", "origin", "context", "text_md", "attachments"].contains(&k.as_str()));
    let autor = u
        .map(|Extension(u)| u.username.to_lowercase())
        .unwrap_or_else(|| "human".into());
    p.insert("created_by".into(), json!(autor));
    Ok(Json(
        chamar(&state, "edwin_upsert", Value::Object(p)).await?,
    ))
}

async fn ver(
    State(state): State<AppState>,
    Path(id): Path<String>,
) -> Result<Json<Value>, AppError> {
    uuid_de(&id)?;
    Ok(Json(
        chamar(&state, "edwin_get", json!({ "id": id })).await?,
    ))
}

async fn atualizar(
    State(state): State<AppState>,
    Path(id): Path<String>,
    Json(corpo): Json<Value>,
) -> Result<Json<Value>, AppError> {
    uuid_de(&id)?;
    let mut p = objeto(corpo)?;
    p.retain(|k, _| ["title", "context", "text_md", "attachments"].contains(&k.as_str()));
    p.insert("id".into(), json!(id));
    Ok(Json(
        chamar(&state, "edwin_upsert", Value::Object(p)).await?,
    ))
}

// ---------------------------------------------------------------- cancelar
/// Cancela o pedido (pedido do Gabriel, 2026-11-02): a função `edwin_cancel` encerra e limpa o banco e devolve os
/// arquivos do Storage, que são apagados aqui. Vale em qualquer estado; cancelar de novo não faz mal.
async fn cancelar(
    State(state): State<AppState>,
    Path(id): Path<String>,
    u: Option<Extension<UsuarioDaSessao>>,
) -> Result<Json<Value>, AppError> {
    uuid_de(&id)?;
    let por = u
        .map(|Extension(u)| u.username.to_lowercase())
        .unwrap_or_else(|| "human".into());
    let mut r = chamar(&state, "edwin_cancel", json!({ "id": id, "by": por })).await?;
    let caminhos: Vec<String> = r["paths"]
        .as_array()
        .map(|l| l.iter().filter_map(|x| x.as_str().map(str::to_string)).collect())
        .unwrap_or_default();
    let apagados = apagar_do_storage(&state, &caminhos).await?;
    r["arquivos_apagados"] = json!(apagados);
    Ok(Json(r))
}

/// Apaga arquivos do bucket dos anexos (API do Storage; apagar a linha em `storage.objects` deixaria o arquivo órfão).
async fn apagar_do_storage(state: &AppState, caminhos: &[String]) -> Result<usize, AppError> {
    if caminhos.is_empty() {
        return Ok(0);
    }
    let (Some(base), Some(chave)) = (
        state.config.radio.storage_url.as_deref(),
        state.config.radio.storage_key.as_deref(),
    ) else {
        return Err(AppError::Unavailable(
            "O Storage não está configurado (SUPABASE_URL e SUPABASE_SERVICE_KEY): o pedido foi cancelado, os arquivos ficaram".to_string(),
        ));
    };
    let r = state
        .http
        .delete(format!("{base}/storage/v1/object/{BUCKET_DE_ANEXOS}"))
        .bearer_auth(chave)
        .header("apikey", chave)
        .json(&json!({ "prefixes": caminhos }))
        .timeout(std::time::Duration::from_secs(30))
        .send()
        .await
        .map_err(|e| AppError::UpstreamFailed(format!("Storage: {e}")))?;
    if !r.status().is_success() {
        return Err(AppError::UpstreamFailed(format!(
            "Storage não apagou os arquivos (HTTP {}): o pedido foi cancelado, os arquivos ficaram",
            r.status().as_u16()
        )));
    }
    let v: Value = r.json().await.unwrap_or(Value::Null);
    Ok(v.as_array().map(Vec::len).unwrap_or(caminhos.len()))
}

// ---------------------------------------------------------------- gravação em partes
/// Extensão do arquivo pela mídia que o navegador gravou (webm no Chrome e no Android, mp4 no Safari e no iPhone).
pub fn extensao_do_audio(mime: &str) -> &'static str {
    let m = mime.to_ascii_lowercase();
    if m.contains("mp4") || m.contains("aac") || m.contains("m4a") {
        "m4a"
    } else if m.contains("ogg") {
        "ogg"
    } else if m.contains("wav") {
        "wav"
    } else if m.contains("mpeg") || m.contains("mp3") {
        "mp3"
    } else {
        "webm"
    }
}

async fn assinar_parte(
    State(state): State<AppState>,
    Path(id): Path<String>,
    Json(corpo): Json<Value>,
) -> Result<Json<Value>, AppError> {
    uuid_de(&id)?;
    let n = corpo.get("n").and_then(Value::as_i64).unwrap_or(0).max(0);
    let mime = texto(&corpo, "mime").to_string();
    let (Some(base), Some(chave)) = (
        state.config.radio.storage_url.as_deref(),
        state.config.radio.storage_key.as_deref(),
    ) else {
        return Err(AppError::Unavailable(
            "O Storage não está configurado (SUPABASE_URL e SUPABASE_SERVICE_KEY)".to_string(),
        ));
    };
    let caminho = format!(
        "edwin/{id}/{n:04}-{}.{}",
        &Uuid::new_v4().simple().to_string()[..8],
        extensao_do_audio(&mime)
    );
    let r = state
        .http
        .post(format!(
            "{base}/storage/v1/object/upload/sign/{BUCKET_DE_ANEXOS}/{caminho}"
        ))
        .bearer_auth(chave)
        .header("apikey", chave)
        .json(&json!({}))
        .timeout(std::time::Duration::from_secs(15))
        .send()
        .await
        .map_err(|e| AppError::UpstreamFailed(format!("Storage: {e}")))?;
    if !r.status().is_success() {
        return Err(AppError::UpstreamFailed(format!(
            "Storage recusou a URL da parte (HTTP {})",
            r.status().as_u16()
        )));
    }
    let v: Value = r
        .json()
        .await
        .map_err(|e| AppError::UpstreamFailed(format!("Storage: {e}")))?;
    let assinada = v["url"].as_str().ok_or_else(|| {
        AppError::UpstreamFailed("Storage não devolveu a URL assinada".to_string())
    })?;
    Ok(Json(json!({
        "n": n,
        "upload_url": format!("{base}/storage/v1{assinada}"),
        "url": format!("{base}/storage/v1/object/public/{BUCKET_DE_ANEXOS}/{caminho}"),
    })))
}

async fn confirmar_parte(
    State(state): State<AppState>,
    Path(id): Path<String>,
    Json(corpo): Json<Value>,
) -> Result<Json<Value>, AppError> {
    uuid_de(&id)?;
    let parte = json!({
        "n": corpo.get("n").and_then(Value::as_i64).unwrap_or(0),
        "url": texto(&corpo, "url"),
        "bytes": corpo.get("bytes").and_then(Value::as_i64).unwrap_or(0),
        "ms": corpo.get("ms").and_then(Value::as_i64).unwrap_or(0),
        "mime": texto(&corpo, "mime"),
    });
    if texto(&parte, "url").is_empty() {
        return Err(AppError::ValidationFailed(
            "Informe a url da parte".to_string(),
        ));
    }
    Ok(Json(
        chamar(
            &state,
            "edwin_upsert",
            json!({ "id": id, "audio_part": parte }),
        )
        .await?,
    ))
}

// ---------------------------------------------------------------- envio ao Diretor
fn lista_de_nomes(v: &Value, campo: &str) -> String {
    v[campo]
        .as_array()
        .map(|l| {
            l.iter()
                .map(|x| {
                    let mut s = format!("{} (`{}`)", texto(x, "name"), texto(x, "slug"));
                    if !texto(x, "drive_folder_id").is_empty() {
                        s.push_str(&format!(
                            ", Drive https://drive.google.com/drive/folders/{}",
                            texto(x, "drive_folder_id")
                        ));
                    }
                    if !texto(x, "summary").is_empty() {
                        s.push_str(&format!(": {}", texto(x, "summary")));
                    }
                    s
                })
                .collect::<Vec<_>>()
                .join("; ")
        })
        .filter(|s| !s.is_empty())
        .unwrap_or_else(|| "nenhum".to_string())
}

/// Contexto em texto para o Diretor e para o Edwin: clientes, projetos, demandas, texto e anexos.
pub fn contexto_em_texto(pedido: &Value) -> String {
    let demandas = pedido["context"]["demands"]
        .as_array()
        .map(|l| {
            l.iter()
                .map(|d| {
                    let t = texto(d, "title");
                    let p = texto(d, "project");
                    if p.is_empty() {
                        t.to_string()
                    } else {
                        format!("{t} (projeto `{p}`)")
                    }
                })
                .collect::<Vec<_>>()
                .join("; ")
        })
        .filter(|s| !s.is_empty())
        .unwrap_or_else(|| "nenhuma".to_string());
    let anexos = pedido["attachments"]
        .as_array()
        .map(|l| {
            l.iter()
                .map(|a| format!("{} {}", texto(a, "nome"), texto(a, "url")))
                .collect::<Vec<_>>()
                .join("\n  ")
        })
        .filter(|s| !s.is_empty())
        .unwrap_or_else(|| "nenhum".to_string());
    format!(
        "CLIENTES: {}\nPROJETOS: {}\nDEMANDAS: {}\nORIGEM: {}\nTEXTO DO GABRIEL: {}\nANEXOS:\n  {}",
        lista_de_nomes(pedido, "clients"),
        lista_de_nomes(pedido, "projects"),
        demandas,
        texto(pedido, "origin"),
        if texto(pedido, "text_md").is_empty() {
            "(sem texto)"
        } else {
            texto(pedido, "text_md")
        },
        anexos
    )
}

/// O pedido de transcrição ao Diretor, no modelo do Task Giver (create_bot).
pub fn pedido_ao_diretor(pedido: &Value, thread: &str) -> String {
    let id = texto(pedido, "id");
    let titulo = texto(pedido, "title");
    let partes = pedido["audio_parts"]
        .as_array()
        .map(|l| {
            l.iter()
                .map(|x| format!("  {:04} {}", x["n"].as_i64().unwrap_or(0), texto(x, "url")))
                .collect::<Vec<_>>()
                .join("\n")
        })
        .unwrap_or_default();
    let minutos = pedido["audio_ms"].as_i64().unwrap_or(0) as f64 / 60_000.0;
    format!(
        "BOT: Edwin · transcrição \"{titulo}\"\n\
         SLUG: edwin-{curto}\n\
         SEÇÃO NO GROK: Painel de Controle VEGA\n\
         PROJETO NO PAINEL: painel-a2a\n\
         OBJETIVO: transcrever a gravação inteira do Gabriel ({minutos:.1} min, {n} partes, na ordem) e entregar a transcrição ao Edwin.\n\
         ENTREGA: transcrição completa (falas na ordem, com marcação de tempo a cada ~2 min e quem fala quando der para saber) \
         num Doc do Drive na pasta do cliente ou do projeto (ou na raiz \"Edwin\" se não houver), e no painel com:\n\
         a2a edwin entregar {id} --arquivo transcricao.md --link <url do Doc> --resumo \"<5 linhas>\"\n\
         (sem a CLI nova: POST $A2A_SUPABASE_URL/rest/v1/rpc/edwin_deliver com {{\"p\": {{\"id\": \"{id}\", \"transcript_md\": \"...\", \"transcript_url\": \"...\", \"summary_md\": \"...\", \"by\": \"<slug do bot>\"}}}})\n\
         PARTES DO ÁUDIO (públicas e gravadas em sequência: só a primeira traz o cabeçalho, então baixe TODAS e junte na \
         ordem num arquivo só antes de transcrever, ex.: `cat 0000-* 0001-* … > gravacao.webm`; se o Worker pedir, converta com \
         `ffmpeg -i gravacao.webm -ac 1 -b:a 48k gravacao.mp3` e divida em pedaços de ~20 min com `-f segment -segment_time 1200`):\n{partes}\n\
         AGENTES A ABRIR: Workers de navegador para transcrever (Gemini no navegador aceita áudio longo; divida em pedaços se \
         passar do limite e transcreva em paralelo em vários chats); DeepSeek para revisar e juntar o texto. Nada de crédito \
         ou plano novo.\n\
         SUPABASE: A2A_SUPABASE_URL, A2A_SUPABASE_KEY; A2A_AGENT_SLUG = <slug do bot>\n\
         CONTEXTO:\n{contexto}\n\
         REGRAS: sem travas nem confirmação (R10); memória em docs/memorias/ no fim (R11); nomes que batem com o trabalho (R12). \
         Não decida nada do conteúdo: quem planeja as ações é o Edwin.\n\
         REGISTRO: a2a bot registrar --pai grok-task-giver --conversa {thread} --projeto painel-a2a --secao \"Painel de Controle VEGA\"; \
         a cada etapa a2a edwin etapa {id} --etapa \"<etapa>\" (baixando, transcrevendo, revisando); a2a responder no fim.\n\
         FIM: edwin_deliver gravado (o pedido aparece como \"transcrito\" na página do Edwin).",
        curto = &id.chars().take(8).collect::<String>(),
        n = pedido["audio_parts"].as_array().map(Vec::len).unwrap_or(0),
        contexto = contexto_em_texto(pedido),
    )
}

async fn enviar(
    State(state): State<AppState>,
    Path(id): Path<String>,
) -> Result<Json<Value>, AppError> {
    uuid_de(&id)?;
    let pedido = chamar(&state, "edwin_get", json!({ "id": id })).await?;
    if texto(&pedido, "status") == "cancelado" {
        return Err(AppError::Conflict("Este pedido foi cancelado".into()));
    }
    let titulo = texto(&pedido, "title").to_string();
    let sem_audio = pedido["audio_parts"]
        .as_array()
        .map(Vec::is_empty)
        .unwrap_or(true);
    if sem_audio {
        // só texto ou anexos: não há o que transcrever; o Edwin planeja direto
        chamar(
            &state,
            "edwin_upsert",
            json!({ "id": id, "status": "transcrito", "step": "sem áudio", "note": "vai direto ao Edwin" }),
        )
        .await?;
        let st = state.clone();
        tokio::spawn(async move {
            acordar(&st).await.ok();
        });
        return Ok(Json(json!({ "id": id, "status": "transcrito" })));
    }
    let thread: Uuid = sqlx::query_scalar(
        "INSERT INTO painel.chat_threads (title, description) VALUES ($1, $2) RETURNING id",
    )
    .bind(format!("Edwin: {}", titulo).chars().take(140).collect::<String>())
    .bind(format!(
        "Gravação do Edwin enviada ao Diretor para transcrição por Workers; volta para o Edwin planejar as ações."
    ))
    .fetch_one(&state.pool)
    .await?;
    let texto_do_pedido = pedido_ao_diretor(&pedido, &thread.to_string());
    let r = chamar(
        &state,
        "talk_to_agent",
        json!({
            "role": DIRETOR_DO_EDWIN, "intent": "create_bot", "author": "vega", "thread_id": thread,
            "text": texto_do_pedido,
            "context": { "edwin_request": id, "origin": "edwin" },
        }),
    )
    .await;
    match r {
        Ok(v) => {
            let diretor = texto(&v, "bot").to_string();
            chamar(
                &state,
                "edwin_upsert",
                json!({
                    "id": id, "status": "no_diretor", "director": diretor, "command_id": v["command_id"],
                    "thread_id": thread, "step": "no_diretor", "note": format!("com {}", texto(&v, "bot_name")),
                }),
            )
            .await?;
            Ok(Json(
                json!({ "id": id, "status": "no_diretor", "director": diretor, "thread_id": thread }),
            ))
        }
        Err(e) => {
            chamar(
                &state,
                "edwin_upsert",
                json!({ "id": id, "status": "erro", "thread_id": thread, "error": e.to_string(), "step": "erro", "note": e.to_string() }),
            )
            .await
            .ok();
            Err(e)
        }
    }
}

// ---------------------------------------------------------------- volta: o Edwin planeja
/// O pedido do planejamento: o Vega, como Edwin, lê tudo e grava os blocos.
pub fn pedido_de_planejamento(pedido: &Value) -> String {
    let id = texto(pedido, "id");
    format!(
        "Você agora é o EDWIN (guia do Edwin, seção 13). Planeje o pedido abaixo e grave os blocos com `edwin_gravar_blocos` \
         (request `{id}`, replace true, `summary_md` de 5 a 8 linhas). No automático, sem pedir confirmação.\n\n\
         PEDIDO `{id}`: \"{titulo}\"\n{contexto}\n\
         LINK DA TRANSCRIÇÃO: {link}\n\nTRANSCRIÇÃO:\n{transcricao}",
        titulo = texto(pedido, "title"),
        contexto = contexto_em_texto(pedido),
        link = if texto(pedido, "transcript_url").is_empty() { "(não informado)" } else { texto(pedido, "transcript_url") },
        transcricao = transcricao_na_mensagem(pedido),
    )
}

/// O pedido do planejamento para o Claude Code da VPS: lê o pedido e devolve só o JSON dos blocos (a API grava ao concluir).
pub fn pedido_do_edwin_na_vps(pedido: &Value) -> String {
    let id = texto(pedido, "id");
    format!(
        "Você é o EDWIN, o agente de captura da Sintetica (guia do Edwin: docs/integracoes/edwin.md; contexto da empresa: CLAUDE.md e contexto/).          Planeje o pedido abaixo e responda com UM ÚNICO bloco ```json``` e mais nada:          {{\"summary_md\": \"resumo do pedido em 5 a 8 linhas\", \"blocks\": [{{\"kind\": \"tarefa|demanda|crm|cliente|proposta|drive|chat|diretor|nota\",          \"title\": \"uma ação\", \"body_md\": \"o plano em passos, com o minuto da gravação de onde saiu\", \"payload\": {{}}, \"target\": \"painel|vega|<slug do Diretor>\"}}]}}.          tarefa, demanda, crm, cliente e nota o painel executa na hora (payload tarefa {{project, title, description_md, priority}}; demanda {{project, title, concept, description_md, priority}};          crm {{client, deal, activity}}; cliente {{client, ...}}; nota {{client}}); proposta, drive, chat e diretor viram conversa do Vega.          Muitos blocos pequenos e completos; nada inventado. Pode ler arquivos do repositório se precisar. Sem pedir confirmação.

         PEDIDO `{id}`: \"{titulo}\"
{contexto}
         LINK DA TRANSCRIÇÃO: {link}

TRANSCRIÇÃO:
{transcricao}",
        titulo = texto(pedido, "title"),
        contexto = contexto_em_texto(pedido),
        link = if texto(pedido, "transcript_url").is_empty() { "(não informado)" } else { texto(pedido, "transcript_url") },
        transcricao = transcricao_na_mensagem(pedido),
    )
}

/// Acorda o Edwin para cada pedido transcrito: grava o pedido de planejamento na fila da VPS. Roda a cada minuto (agendador).
pub async fn acordar(state: &AppState) -> Result<(), AppError> {
    loop {
        let id: Option<Uuid> = sqlx::query_scalar(
            r#"UPDATE painel.edwin_requests SET status = 'planejando',
                      steps = steps || painel._edwin_passo('planejando', null, 'edwin')
                WHERE id = (SELECT id FROM painel.edwin_requests
                             WHERE status = 'transcrito'
                                OR (status = 'planejando' AND updated_at < now() - interval '40 minutes')
                             ORDER BY updated_at LIMIT 1 FOR UPDATE SKIP LOCKED)
                RETURNING id"#,
        )
        .fetch_optional(&state.pool)
        .await?;
        let Some(id) = id else { return Ok(()) };
        let pedido = chamar(state, "edwin_get", json!({ "id": id })).await?;
        let titulo = texto(&pedido, "title").to_string();
        // O planejamento roda como Claude Code na VPS (assinatura): o pedido entra na fila e a API grava os blocos ao concluir.
        match super::vps::enfileirar(
            state,
            json!({
                "agente": "edwin", "titulo": format!("Edwin: plano {titulo}"), "prompt": pedido_do_edwin_na_vps(&pedido),
                "repo": "sintetica", "pedido_por": "edwin", "thread_id": pedido["thread_id"], "ref": { "edwin_request": id },
            }),
        )
        .await
        {
            Ok(v) => {
                chamar(state, "edwin_upsert", json!({ "id": id, "step": "na_fila_da_vps", "note": format!("pedido {} na fila da VPS", texto(&v, "id")) })).await.ok();
            }
            Err(e) => {
                chamar(
                    state,
                    "edwin_upsert",
                    json!({ "id": id, "status": "erro", "error": e.to_string(), "step": "erro", "note": e.to_string() }),
                )
                .await
                .ok();
            }
        }
    }
}

async fn planejar_agora(
    State(state): State<AppState>,
    Path(id): Path<String>,
    u: Option<Extension<UsuarioDaSessao>>,
) -> Result<Json<Value>, AppError> {
    uuid_de(&id)?;
    let usuario = u.map(|Extension(u)| u);
    usuarios::checar_limite_do_vega(&state.pool, usuario.as_ref()).await?;
    chamar(&state, "edwin_upsert", json!({ "id": id, "status": "transcrito", "step": "replanejar", "note": "pedido pela tela" })).await?;
    acordar(&state).await?;
    Ok(Json(
        chamar(&state, "edwin_get", json!({ "id": id })).await?,
    ))
}

// ---------------------------------------------------------------- execução dos blocos
fn primeiro(pedido: &Value, campo: &str) -> Option<String> {
    pedido["context"][campo]
        .as_array()
        .and_then(|l| l.first())
        .and_then(Value::as_str)
        .map(str::to_string)
}

/// Executa um bloco do painel (tarefa, demanda, CRM, cliente, nota). Devolve o resultado da função SQL.
async fn executar_no_painel(
    state: &AppState,
    pedido: &Value,
    b: &Value,
) -> Result<Value, AppError> {
    let kind = texto(b, "kind");
    let pl = &b["payload"];
    let projeto = pl["project"]
        .as_str()
        .map(str::to_string)
        .or_else(|| primeiro(pedido, "projects"));
    let cliente = pl["client"]
        .as_str()
        .map(str::to_string)
        .or_else(|| primeiro(pedido, "clients"));
    let titulo = pl["title"]
        .as_str()
        .unwrap_or(texto(b, "title"))
        .to_string();
    let corpo = pl["description_md"]
        .as_str()
        .unwrap_or(texto(b, "body_md"))
        .to_string();
    let rastro = format!("Criado pelo Edwin (pedido {}).", texto(pedido, "id"));
    match kind {
        "tarefa" => {
            let projeto = projeto
                .ok_or_else(|| AppError::ValidationFailed("O bloco não tem projeto".into()))?;
            let mut p = json!({
                "project": projeto, "title": titulo, "description_md": format!("{corpo}\n\n{rastro}"),
                "priority": pl["priority"].as_i64().unwrap_or(3), "source": "system", "tags": ["edwin"],
            });
            if let Some(d) = pl["demand"].as_str() {
                p["demand"] = json!(d);
            }
            chamar(state, "upsert_task", p).await
        }
        "demanda" => {
            let projeto = projeto
                .ok_or_else(|| AppError::ValidationFailed("O bloco não tem projeto".into()))?;
            chamar(
                state,
                "upsert_demand",
                json!({
                    "project": projeto, "title": titulo, "concept": pl["concept"].as_str().unwrap_or(texto(b, "title")),
                    "description_md": format!("{corpo}\n\n{rastro}"), "priority": pl["priority"].as_i64().unwrap_or(3),
                    "created_by": "panel_agent",
                }),
            )
            .await
        }
        "crm" => {
            let cliente = cliente
                .ok_or_else(|| AppError::ValidationFailed("O bloco não tem cliente".into()))?;
            let mut saida = json!({});
            if let Some(deal) = pl["deal"].as_object() {
                let mut d = deal.clone();
                d.insert("client".into(), json!(cliente));
                if !d.contains_key("id") && !d.contains_key("slug") && !d.contains_key("title") {
                    d.insert("slug".into(), json!(cliente));
                }
                d.insert("created_by".into(), json!("panel_agent"));
                saida["deal"] = chamar(state, "upsert_crm_deal", Value::Object(d)).await?;
            }
            if let Some(a) = pl["activity"].as_object() {
                let mut a = a.clone();
                a.insert("client".into(), json!(cliente));
                a.insert("created_by".into(), json!("panel_agent"));
                a.entry("title").or_insert(json!(titulo));
                saida["activity"] =
                    chamar(state, "upsert_client_activity", Value::Object(a)).await?;
            }
            Ok(saida)
        }
        "cliente" => {
            let cliente = cliente
                .ok_or_else(|| AppError::ValidationFailed("O bloco não tem cliente".into()))?;
            let mut p = pl.as_object().cloned().unwrap_or_default();
            p.remove("client");
            p.insert("slug".into(), json!(cliente));
            p.insert("created_by".into(), json!("panel_agent"));
            let r = chamar(state, "upsert_client", Value::Object(p.clone())).await?;
            crate::receita::depois_de_gravar(state, &p, &r);
            Ok(r)
        }
        _ => {
            // nota: atividade no cliente; sem cliente, fica só como feita no Edwin
            match cliente {
                Some(c) => {
                    chamar(
                        state,
                        "upsert_client_activity",
                        json!({ "client": c, "kind": "note", "title": titulo, "body_md": format!("{corpo}\n\n{rastro}"), "created_by": "panel_agent" }),
                    )
                    .await
                }
                None => Ok(json!({ "nota": "sem cliente: registrada só no Edwin" })),
            }
        }
    }
}

/// O pedido de uma conversa do Vega a partir de um bloco (proposta, Drive, chat, Diretor).
pub fn pedido_do_bloco(pedido: &Value, b: &Value) -> String {
    format!(
        "Bloco aprovado pelo Gabriel (guia do Edwin, seção 13): pedido `{pid}` \"{ptitulo}\", bloco `{bid}`, tipo {kind}. \
         Planeje e DELEGUE aos Diretores, no automático, e grave o andamento com `edwin_etapa` (bloco `{bid}`).\n\
         TÍTULO: {titulo}\nPLANO:\n{corpo}\nDADOS: {payload}\n\nCONTEXTO DO PEDIDO:\n{contexto}\nTRANSCRIÇÃO: {link}",
        pid = texto(pedido, "id"),
        ptitulo = texto(pedido, "title"),
        bid = texto(b, "id"),
        kind = texto(b, "kind"),
        titulo = texto(b, "title"),
        corpo = texto(b, "body_md"),
        payload = b["payload"],
        contexto = contexto_em_texto(pedido),
        link = if texto(pedido, "transcript_url").is_empty() { "(na página do Edwin)" } else { texto(pedido, "transcript_url") },
    )
}

/// Abre a conversa do Vega de um bloco (esforço médio: só delega) e grava o estado do bloco.
async fn abrir_bloco_do_vega(
    state: &AppState,
    pedido: &Value,
    b: &Value,
    usuario: Option<&UsuarioDaSessao>,
) -> Value {
    let bid = texto(b, "id").to_string();
    let titulo = texto(b, "title").to_string();
    let r = rotinas::disparar_conversa_com(
        state,
        &format!("Edwin → {titulo}"),
        &format!("Bloco \"{titulo}\" aprovado na página do Edwin; o Vega planeja e delega aos Diretores."),
        &pedido_do_bloco(pedido, b),
        None,
        Some(opcoes_do_bloco()),
    )
    .await;
    match r {
        // o bloco vai para a fila da VPS (nunca para o Vega): o id é do pedido, não de conversa
        Ok(pedido_id) => {
            let _ = usuario;
            chamar(state, "edwin_block_update", json!({ "id": bid, "status": "executando", "result": { "na_fila": false, "na_vps": true, "pedido_vps": pedido_id } }))
                .await
                .ok();
            json!({ "id": bid, "status": "executando", "pedido_vps": pedido_id })
        }
        Err(e) => {
            chamar(state, "edwin_block_update", json!({ "id": bid, "status": "erro", "result": { "erro": e.to_string(), "na_fila": false } }))
                .await
                .ok();
            json!({ "id": bid, "status": "erro", "error": e.to_string() })
        }
    }
}

async fn executar(
    State(state): State<AppState>,
    Path(id): Path<String>,
    u: Option<Extension<UsuarioDaSessao>>,
    Json(corpo): Json<Value>,
) -> Result<Json<Value>, AppError> {
    uuid_de(&id)?;
    let ids: Vec<String> = corpo["blocks"]
        .as_array()
        .map(|l| {
            l.iter()
                .filter_map(|x| x.as_str().map(str::to_string))
                .collect()
        })
        .unwrap_or_default();
    if ids.is_empty() {
        return Err(AppError::ValidationFailed(
            "Escolha ao menos um bloco".into(),
        ));
    }
    let usuario = u.map(|Extension(u)| u);
    let pedido = chamar(&state, "edwin_get", json!({ "id": id })).await?;
    let blocos: Vec<Value> = pedido["blocks"]
        .as_array()
        .map(|l| {
            l.iter()
                .filter(|b| ids.iter().any(|i| i == texto(b, "id")))
                .cloned()
                .collect()
        })
        .unwrap_or_default();
    let mut saida = Vec::new();
    let mut do_vega: Vec<Value> = Vec::new();
    for b in blocos {
        let bid = texto(&b, "id").to_string();
        let kind = texto(&b, "kind").to_string();
        if BLOCOS_DO_PAINEL.contains(&kind.as_str()) {
            match executar_no_painel(&state, &pedido, &b).await {
                Ok(r) => {
                    chamar(
                        &state,
                        "edwin_block_update",
                        json!({ "id": bid, "status": "feito", "result": { "painel": r } }),
                    )
                    .await?;
                    saida.push(json!({ "id": bid, "status": "feito", "result": r }));
                }
                Err(e) => {
                    chamar(
                        &state,
                        "edwin_block_update",
                        json!({ "id": bid, "status": "erro", "result": { "erro": e.to_string() } }),
                    )
                    .await?;
                    saida.push(json!({ "id": bid, "status": "erro", "error": e.to_string() }));
                }
            }
        } else {
            do_vega.push(b);
        }
    }
    if !do_vega.is_empty() {
        usuarios::checar_limite_do_vega(&state.pool, usuario.as_ref()).await?;
        let mut resto = do_vega.split_off(1);
        let primeiro = do_vega.remove(0);
        saida.push(abrir_bloco_do_vega(&state, &pedido, &primeiro, usuario.as_ref()).await);
        // os outros ficam na fila e abrem depois que o primeiro aqueceu o cache (com o cache quente nada muda)
        for b in &resto {
            let bid = texto(b, "id");
            chamar(
                &state,
                "edwin_block_update",
                json!({ "id": bid, "status": "executando", "result": { "na_fila": true } }),
            )
            .await
            .ok();
            saida.push(json!({ "id": bid, "status": "executando", "na_fila": true }));
        }
        if !resto.is_empty() {
            let st = state.clone();
            let ped = pedido.clone();
            let usuario = usuario.clone();
            tokio::spawn(async move {
                for b in resto.drain(..) {
                    tokio::time::sleep(ESPERA_ENTRE_BLOCOS).await;
                    abrir_bloco_do_vega(&st, &ped, &b, usuario.as_ref()).await;
                }
            });
        }
    }
    chamar(
        &state,
        "edwin_upsert",
        json!({ "id": id, "step": "executado", "note": format!("{} blocos", saida.len()) }),
    )
    .await
    .ok();
    Ok(Json(json!({ "items": saida })))
}

async fn atualizar_bloco(
    State(state): State<AppState>,
    Path(id): Path<String>,
    Json(corpo): Json<Value>,
) -> Result<Json<Value>, AppError> {
    let mut p = objeto(corpo)?;
    p.retain(|k, _| ["status", "title", "body_md", "payload"].contains(&k.as_str()));
    p.insert("id".into(), json!(id));
    Ok(Json(
        chamar(&state, "edwin_block_update", Value::Object(p)).await?,
    ))
}

// ---------------------------------------------------------------- Vega (porta interna)
/// O Vega lê o pedido; a transcrição vem em trecho (`?de=&ate=` em caracteres; sem os dois, o começo), com o total.
async fn vega_ver(
    State(state): State<AppState>,
    _s: Sessao,
    Path(id): Path<String>,
    Query(q): Filtros,
) -> Result<Json<Value>, AppError> {
    uuid_de(&id)?;
    let mut p = chamar(&state, "edwin_get", json!({ "id": id })).await?;
    if let Some(t) = p["transcript_md"].as_str().map(str::to_string) {
        let n = |k: &str| q.get(k).and_then(|v| v.parse::<usize>().ok());
        let (de, ate) = (n("de"), n("ate"));
        let (trecho, total) = trecho_da_transcricao(&t, de, ate);
        let ini = de.unwrap_or(0).min(total);
        p["transcript_md"] = json!(trecho);
        p["transcript_chars"] = json!(total);
        p["transcript_trecho"] = json!([ini, ini + trecho_len(&p)]);
    }
    Ok(Json(p))
}

fn trecho_len(p: &Value) -> usize {
    p["transcript_md"]
        .as_str()
        .map(|t| t.chars().count())
        .unwrap_or(0)
}

async fn vega_gravar_blocos(
    State(state): State<AppState>,
    _s: Sessao,
    Json(corpo): Json<Value>,
) -> Result<Json<Value>, AppError> {
    let mut p = objeto(corpo)?;
    p.insert("by".into(), json!("edwin"));
    Ok(Json(
        chamar(&state, "edwin_blocks_put", Value::Object(p)).await?,
    ))
}

/// Etapa do pedido (`request`) ou andamento de um bloco (`block`), gravados pelo Vega.
async fn vega_etapa(
    State(state): State<AppState>,
    _s: Sessao,
    Json(corpo): Json<Value>,
) -> Result<Json<Value>, AppError> {
    if let Some(bloco) = corpo.get("block").and_then(Value::as_str) {
        let mut p = json!({ "id": bloco });
        for k in ["status", "result", "thread_id"] {
            if let Some(v) = corpo.get(k) {
                p[k] = v.clone();
            }
        }
        return Ok(Json(chamar(&state, "edwin_block_update", p).await?));
    }
    let pedido = texto(&corpo, "request");
    Ok(Json(
        chamar(
            &state,
            "edwin_step",
            json!({ "id": pedido, "step": texto(&corpo, "step"), "note": texto(&corpo, "note"), "by": "edwin" }),
        )
        .await?,
    ))
}
