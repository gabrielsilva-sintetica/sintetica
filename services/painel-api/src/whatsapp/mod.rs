//! WhatsApp dos sócios no comercial (C3). A regra de dados mora nas funções SQL da migration 20261030220000
//! (`whatsapp_ingest`, `whatsapp_list_chats`, `whatsapp_get_chat`, `whatsapp_metrics`…); aqui ficam o que o SQL não faz:
//! - `parser`: lê o "Exportar conversa" (Android e iPhone, `.txt` e `.zip`);
//! - `provedores`: traduz o webhook da Periskope e o formato genérico (agentes do Zombee, webhook) para o `whatsapp_ingest`;
//! - `importar` e `resumir`: importação com resumo curto (Gemini **gratuito**, com reserva sem IA) gravado na memória
//!   vetorial (`memoria_gravar`, fonte `whatsapp`) e como atividade do cliente, para o Vega ter contexto.
//!
//! Contrato: `docs/integracoes/painel-whatsapp.md`.
pub mod parser;
pub mod provedores;

use serde_json::{json, Value};
use std::{collections::HashSet, time::Duration};
use uuid::Uuid;

use crate::{erro::AppError, rotas::interno_colecoes::chamar, AppState};
use parser::{Conversa, Tipo};

/// Pedido de importação já lido do corpo (JSON ou multipart).
#[derive(Default, Debug)]
pub struct Importacao {
    pub client: Option<String>,
    pub project: Option<String>,
    pub filename: Option<String>,
    pub texto: Option<String>,
    pub bytes: Option<Vec<u8>>,
    pub media_files: Vec<String>,
    pub owner: Option<String>,
    pub our_authors: Vec<String>,
    pub title: Option<String>,
    pub timezone: Option<String>,
    pub summarize: bool,
    pub criado_por: String,
}

/// Sem acento e em minúsculas (para comparar nomes).
fn normalizar(s: &str) -> String {
    s.chars()
        .map(|c| match c {
            'á' | 'à' | 'â' | 'ã' | 'ä' | 'Á' | 'À' | 'Â' | 'Ã' => 'a',
            'é' | 'ê' | 'è' | 'É' | 'Ê' => 'e',
            'í' | 'Í' => 'i',
            'ó' | 'ô' | 'õ' | 'Ó' | 'Ô' | 'Õ' => 'o',
            'ú' | 'ü' | 'Ú' => 'u',
            'ç' | 'Ç' => 'c',
            c => c.to_ascii_lowercase(),
        })
        .collect()
}

/// Quem é "nós": a lista dada (se houver) ou, sem ela, o primeiro nome do sócio dono do celular, "Gabriel", "Bruno",
/// "Você"/"You" e quem tem "Sintetica" no nome.
pub fn eh_nosso(autor: &str, nossos: &[String], owner: Option<&str>) -> bool {
    let a = normalizar(autor.trim());
    if !nossos.is_empty() {
        return nossos.iter().any(|n| normalizar(n.trim()) == a);
    }
    let primeiro = a.split_whitespace().next().unwrap_or_default();
    let socios: Vec<String> = match owner.map(normalizar).filter(|o| !o.is_empty()) {
        Some(o) => vec![o
            .split(['-', ' ', '.'])
            .next()
            .unwrap_or_default()
            .to_string()],
        None => vec!["gabriel".into(), "bruno".into()],
    };
    socios.iter().any(|s| s == primeiro) || a.contains("sintetica") || a == "voce" || a == "you"
}

/// Lê o arquivo (texto ou zip) e devolve a conversa, o nome do arquivo de texto e os anexos do zip.
fn ler_arquivo(imp: &Importacao) -> Result<(Conversa, HashSet<String>), AppError> {
    let mut anexos: HashSet<String> = imp.media_files.iter().cloned().collect();
    let texto =
        match (&imp.texto, &imp.bytes) {
            (Some(t), _) => t.clone(),
            (None, Some(b)) if b.starts_with(b"PK\x03\x04") => {
                let (t, _, nomes) = parser::ler_zip(b).map_err(AppError::ValidationFailed)?;
                anexos.extend(nomes);
                t
            }
            (None, Some(b)) => String::from_utf8_lossy(b).into_owned(),
            (None, None) => return Err(AppError::ValidationFailed(
                "Mande o arquivo (file), o texto (text) ou o conteúdo em base64 (content_base64)"
                    .into(),
            )),
        };
    let c = parser::ler_txt(&texto, &anexos).map_err(AppError::ValidationFailed)?;
    Ok((c, anexos))
}

pub async fn importar(state: &AppState, imp: Importacao) -> Result<Value, AppError> {
    if imp.client.is_none() && imp.project.is_none() {
        return Err(AppError::ValidationFailed(
            "Informe o destino: client (slug do cliente) e/ou project (slug do projeto)".into(),
        ));
    }
    let (conversa, _) = ler_arquivo(&imp)?;
    let owner = imp
        .owner
        .as_deref()
        .map(normalizar)
        .filter(|o| !o.is_empty());

    // participantes e lado de cada um
    let mut contagem: Vec<(String, u64, bool)> = Vec::new();
    for m in conversa
        .mensagens
        .iter()
        .filter(|m| m.tipo != Tipo::Sistema)
    {
        let Some(a) = &m.autor else { continue };
        match contagem.iter_mut().find(|(n, _, _)| n == a) {
            Some(c) => c.1 += 1,
            None => contagem.push((
                a.clone(),
                1,
                eh_nosso(a, &imp.our_authors, owner.as_deref()),
            )),
        }
    }
    contagem.sort_by_key(|c| std::cmp::Reverse(c.1));
    let nossos: HashSet<&str> = contagem
        .iter()
        .filter(|c| c.2)
        .map(|c| c.0.as_str())
        .collect();
    let deles: Vec<&(String, u64, bool)> = contagem.iter().filter(|c| !c.2).collect();
    let is_group = deles.len() > 1
        || conversa.mensagens.iter().any(|m| {
            m.tipo == Tipo::Sistema
                && m.texto.as_deref().is_some_and(|t| {
                    let t = normalizar(t);
                    t.contains("criou o grupo")
                        || t.contains("created group")
                        || t.contains("adicionou")
                })
        });
    let mut avisos = Vec::new();
    if nossos.is_empty() {
        avisos.push("Nenhum autor foi reconhecido como sócio: informe our_authors (PATCH na conversa) para as métricas de resposta".to_string());
    } else if deles.is_empty() {
        avisos.push("Todos os autores foram marcados como sócios: confira our_authors".to_string());
    }
    if conversa.ignoradas > 0 {
        avisos.push(format!(
            "{} linha(s) antes da primeira mensagem foram ignoradas",
            conversa.ignoradas
        ));
    }

    let titulo = imp
        .title
        .clone()
        .filter(|t| !t.trim().is_empty())
        .or_else(|| imp.filename.as_deref().and_then(parser::titulo_do_arquivo))
        .or_else(|| {
            (!is_group)
                .then(|| deles.first().map(|d| d.0.clone()))
                .flatten()
        })
        .unwrap_or_else(|| "Conversa importada".to_string());
    let contato = (!is_group)
        .then(|| deles.first().map(|d| d.0.clone()))
        .flatten();
    // mesma conversa = mesmo sócio + mesmo destino + mesmo título (reimportar só acrescenta o que é novo)
    let destino = match (&imp.client, &imp.project) {
        (_, Some(p)) => format!("p:{p}"),
        (Some(c), None) => format!("c:{c}"),
        (None, None) => "-".into(),
    };
    let chave = format!(
        "import:{}:{destino}:{}",
        owner.clone().unwrap_or_else(|| "-".into()),
        normalizar(titulo.trim())
    );

    let mensagens: Vec<Value> = conversa
        .mensagens
        .iter()
        .map(|m| {
            json!({
                "local_at": m.quando.format("%Y-%m-%dT%H:%M:%S").to_string(),
                "author_name": m.autor,
                "from_us": m.autor.as_deref().is_some_and(|a| nossos.contains(a)),
                "kind": m.tipo.nome(),
                "body": m.texto,
                "edited": m.editada,
                "media": m.midia.as_ref().map(|md| json!({ "filename": md.arquivo, "type": md.tipo, "in_file": md.no_arquivo })),
            })
        })
        .collect();

    let r = chamar(
        state,
        "whatsapp_ingest",
        json!({
            "source": "import",
            "owner": owner,
            "timezone": imp.timezone.clone().unwrap_or_else(|| "America/Sao_Paulo".into()),
            "chat": {
                "external_id": chave, "title": titulo, "is_group": is_group, "contact_name": contato,
                "client": imp.client, "project": imp.project,
                "our_authors": nossos.iter().collect::<Vec<_>>(),
            },
            "import": { "filename": imp.filename, "format": conversa.formato.nome(), "created_by": imp.criado_por },
            "messages": mensagens,
        }),
    )
    .await?;
    let chat_id = r["chat_id"].as_str().unwrap_or_default().to_string();

    let periodo: Value = sqlx::query_scalar(
        "SELECT jsonb_build_object('from', min(sent_at), 'to', max(sent_at)) FROM painel.whatsapp_messages WHERE chat_id = $1::uuid AND kind <> 'system'",
    )
    .bind(&chat_id)
    .fetch_one(&state.pool)
    .await?;

    let resumo = if imp.summarize {
        Some(resumir(state, &chat_id).await?)
    } else {
        None
    };

    let n = |t: Tipo| conversa.mensagens.iter().filter(|m| m.tipo == t).count();
    Ok(json!({
        "chat_id": chat_id,
        "import_id": r["import_id"],
        "title": titulo,
        "format": conversa.formato.nome(),
        "is_group": is_group,
        "client": r["client"],
        "project": r["project"],
        "messages": {
            "parsed": conversa.mensagens.len(),
            "inserted": r["inserted"],
            "duplicates": r["duplicates"],
            "system": n(Tipo::Sistema),
            "media": n(Tipo::Midia),
        },
        "participants": contagem.iter().map(|(nome, q, nos)| json!({ "name": nome, "messages": q, "from_us": nos })).collect::<Vec<_>>(),
        "period": periodo,
        "summary": resumo.as_ref().map(|v| v["summary"].clone()),
        "summary_source": resumo.as_ref().map(|v| v["summary_source"].clone()),
        "memory": resumo.as_ref().map(|v| v["memory"].clone()),
        "warnings": avisos,
    }))
}

// ---------------------------------------------------------------- resumo e memória
const PEDIDO_DO_RESUMO: &str = "Você resume conversas de WhatsApp do comercial da Sintetica (empresa de software e IA). \
As linhas marcadas [nós] são dos sócios da Sintetica (Gabriel ou Bruno); as outras são do contato. \
Escreva em português do Brasil, no máximo 8 linhas curtas, sem markdown pesado: quem é o contato e a empresa, \
o assunto, o que foi combinado (valores, prazos, entregas), o que está pendente e de quem, o tom da relação, \
e o próximo passo provável. Só o que está nas mensagens: nada inventado. Comece direto, sem título.";

/// Resume a conversa, grava no chat, na memória vetorial e como atividade do cliente. Nunca falha por causa da IA:
/// sem chave ou com erro do Gemini, o resumo sai dos dados (contagens, participantes e últimas mensagens).
pub async fn resumir(state: &AppState, chat_id: &str) -> Result<Value, AppError> {
    let det = chamar(
        state,
        "whatsapp_get_chat",
        json!({ "id": chat_id, "limit": 600 }),
    )
    .await?;
    let chat = &det["chat"];
    let titulo = chat["title"].as_str().unwrap_or("Conversa").to_string();
    let linhas: Vec<String> = det["messages"]
        .as_array()
        .map(|l| {
            l.iter()
                .filter(|m| m["kind"] != "system")
                .map(|m| {
                    let quando = m["sent_at"]
                        .as_str()
                        .and_then(|s| chrono::DateTime::parse_from_rfc3339(s).ok())
                        .map(|d| {
                            (d - chrono::Duration::hours(3))
                                .format("%d/%m/%y %H:%M")
                                .to_string()
                        })
                        .unwrap_or_default();
                    let lado = if m["from_us"] == true { "[nós] " } else { "" };
                    let corpo = m["body"]
                        .as_str()
                        .map(|s| s.to_string())
                        .unwrap_or_else(|| {
                            format!(
                                "({})",
                                m["media"]["type"]
                                    .as_str()
                                    .unwrap_or(m["kind"].as_str().unwrap_or("?"))
                            )
                        });
                    format!(
                        "{quando} {lado}{}: {}",
                        m["author"].as_str().unwrap_or("?"),
                        corpo.replace('\n', " / ")
                    )
                })
                .collect()
        })
        .unwrap_or_default();
    // as mais recentes primeiro na conta do tamanho (o fim da conversa importa mais)
    let mut trecho: Vec<&String> = Vec::new();
    let mut tamanho = 0;
    for l in linhas.iter().rev() {
        tamanho += l.len() + 1;
        if tamanho > 30_000 {
            break;
        }
        trecho.push(l);
    }
    trecho.reverse();
    let transcricao = trecho
        .iter()
        .map(|s| s.as_str())
        .collect::<Vec<_>>()
        .join("\n");

    let participantes = chat["participants"]
        .as_array()
        .map(|l| {
            l.iter()
                .map(|p| {
                    format!(
                        "{}{} ({})",
                        p["name"].as_str().unwrap_or("?"),
                        if p["from_us"] == true { " [nós]" } else { "" },
                        p["messages"]
                    )
                })
                .collect::<Vec<_>>()
                .join(", ")
        })
        .unwrap_or_default();
    let periodo = format!(
        "{} a {}",
        chat["first_message_at"]
            .as_str()
            .map(|s| &s[..10.min(s.len())])
            .unwrap_or("?"),
        chat["last_message_at"]
            .as_str()
            .map(|s| &s[..10.min(s.len())])
            .unwrap_or("?")
    );

    let (resumo, fonte) = match resumo_gemini(state, &titulo, &transcricao).await {
        Ok(t) => (t, "gemini"),
        Err(e) => {
            tracing::warn!(erro = %e, "resumo do WhatsApp sem IA");
            let ultimas = linhas
                .iter()
                .rev()
                .take(6)
                .rev()
                .cloned()
                .collect::<Vec<_>>()
                .join("\n");
            (
                format!(
                    "Conversa \"{titulo}\": {} mensagens de {periodo}. Participantes: {participantes}.\nÚltimas mensagens:\n{ultimas}",
                    chat["message_count"]
                ),
                "dados",
            )
        }
    };

    let client = chat["client"]["slug"].as_str().map(String::from);
    let project = chat["project"]["slug"].as_str().map(String::from);
    let projeto_memoria = project
        .clone()
        .or(client.clone())
        .unwrap_or_else(|| "geral".into());
    let chave = format!("whatsapp:{chat_id}");
    sqlx::query("UPDATE painel.whatsapp_chats SET summary = $2, summary_source = $3, summary_at = now() WHERE id = $1::uuid")
        .bind(chat_id)
        .bind(&resumo)
        .bind(fonte)
        .execute(&state.pool)
        .await?;

    let texto = format!("{resumo}\n\nConversa de WhatsApp \"{titulo}\" ({periodo}). Participantes: {participantes}.");
    let mut item = json!({
        "projeto": projeto_memoria, "agente": "ambos", "fonte": "whatsapp", "chave": chave,
        "titulo": format!("WhatsApp: {titulo}"), "resumo": resumo, "texto": texto,
        "caminho": format!("/v1/painel/whatsapp/chats/{chat_id}"),
        "meta": { "chat_id": chat_id, "client": client, "project": project, "owner": chat["owner"],
                  "messages": chat["message_count"], "period": periodo },
    });
    if let Ok(v) = embedding(state, &format!("WhatsApp: {titulo}\n{texto}")).await {
        item["embedding"] = json!(v);
    }
    sqlx::query("SELECT painel.memoria_gravar($1::jsonb)")
        .bind(json!([item]))
        .execute(&state.pool)
        .await?;

    if let Some(c) = &client {
        chamar(
            state,
            "upsert_client_activity",
            json!({
                "client": c, "key": chave, "kind": "note",
                "title": format!("WhatsApp: {titulo} ({} mensagens)", chat["message_count"]),
                "body_md": format!("{resumo}\n\n_{periodo} · resumo {fonte}_"),
                "created_by": "whatsapp",
            }),
        )
        .await
        .ok();
    }
    Ok(
        json!({ "summary": resumo, "summary_source": fonte, "memory": { "projeto": projeto_memoria, "chave": chave } }),
    )
}

async fn gemini_post(
    state: &AppState,
    caminho: &str,
    corpo: &Value,
    prazo: u64,
) -> Result<Value, String> {
    let cfg = &state.config.radio;
    let chave = cfg.gemini_api_key.as_deref().ok_or("sem GEMINI_API_KEY")?;
    let r = state
        .http
        .post(format!("{}/v1beta/models/{caminho}", cfg.gemini_api_url))
        .header("x-goog-api-key", chave)
        .timeout(Duration::from_secs(prazo))
        .json(corpo)
        .send()
        .await
        .map_err(|e| format!("{caminho}: {e}"))?;
    let status = r.status();
    let v: Value = r.json().await.map_err(|e| format!("{caminho}: {e}"))?;
    if !status.is_success() {
        return Err(format!(
            "{caminho}: HTTP {} {}",
            status.as_u16(),
            v["error"]["message"].as_str().unwrap_or("erro")
        ));
    }
    Ok(v)
}

/// Resumo pelo Gemini gratuito (mesmos modelos do rádio, em ordem). Nunca usa crédito.
async fn resumo_gemini(
    state: &AppState,
    titulo: &str,
    transcricao: &str,
) -> Result<String, String> {
    if transcricao.trim().is_empty() {
        return Err("conversa sem texto".into());
    }
    let corpo = json!({
        "systemInstruction": { "parts": [{ "text": PEDIDO_DO_RESUMO }] },
        "contents": [{ "role": "user", "parts": [{ "text": format!("Conversa: {titulo}\n\n{transcricao}") }] }],
        "generationConfig": { "temperature": 0.2, "maxOutputTokens": 700 },
    });
    let mut ultimo = "sem modelo de texto".to_string();
    for modelo in &state.config.radio.modelos_texto {
        match gemini_post(state, &format!("{modelo}:generateContent"), &corpo, 25).await {
            Ok(v) => {
                let t: String = v["candidates"][0]["content"]["parts"]
                    .as_array()
                    .map(|p| {
                        p.iter()
                            .filter_map(|x| x["text"].as_str())
                            .collect::<Vec<_>>()
                            .join("")
                    })
                    .unwrap_or_default();
                if !t.trim().is_empty() {
                    return Ok(t.trim().to_string());
                }
                ultimo = format!("{modelo}: resposta vazia");
            }
            Err(e) => ultimo = e,
        }
    }
    Err(ultimo)
}

/// Embedding de 768 dimensões (gemini-embedding-001, nível gratuito), igual ao da memória do agente.
async fn embedding(state: &AppState, texto: &str) -> Result<Vec<f64>, String> {
    let corpo = json!({
        "model": "models/gemini-embedding-001",
        "content": { "parts": [{ "text": texto.chars().take(8000).collect::<String>() }] },
        "taskType": "RETRIEVAL_DOCUMENT",
        "outputDimensionality": 768,
    });
    let v = gemini_post(state, "gemini-embedding-001:embedContent", &corpo, 15).await?;
    let valores: Vec<f64> = v["embedding"]["values"]
        .as_array()
        .map(|l| l.iter().filter_map(Value::as_f64).collect())
        .unwrap_or_default();
    if valores.len() == 768 {
        Ok(valores)
    } else {
        Err(format!("embedding com {} dimensões", valores.len()))
    }
}

/// Id de conversa válido (as funções SQL também validam; aqui evita chamar o banco com lixo).
pub fn id_valido(id: &str) -> Result<String, AppError> {
    Uuid::parse_str(id)
        .map(|u| u.to_string())
        .map_err(|_| AppError::NotFound(format!("Conversa '{id}' não encontrada")))
}

#[cfg(test)]
mod testes {
    use super::*;

    #[test]
    fn quem_e_nos() {
        assert!(eh_nosso("Bruno Sabino", &[], Some("bruno")));
        assert!(!eh_nosso("Gabriel Costa", &[], Some("bruno")));
        assert!(eh_nosso("Gabriel Silva", &[], None));
        assert!(eh_nosso("Comercial Sintética", &[], None));
        assert!(!eh_nosso("Fulano", &[], None));
        assert!(eh_nosso("Fulano", &["fulano".into()], None));
        assert!(!eh_nosso("Bruno Sabino", &["Gabriel".into()], None));
    }
}
