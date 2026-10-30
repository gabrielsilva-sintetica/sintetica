//! Rádio da galáxia (2026-10-30): ao chegar muito perto de um corpo, o painel pede `GET /v1/painel/radio/{slug}` e toca
//! o resumo executivo dos últimos minutos, em estilo de rádio de operação espacial, com as falas dos personagens reais.
//!
//! Fluxo: cache de 5 min por slug (`painel.radio_transmissions`) → contexto real do banco (`painel.radio_contexto`) →
//! sem novidade, a última transmissão volta com `novidade = false` → texto pelo Gemini gratuito (JSON com `resumo` e
//! `falas`, só com os participantes reais) → voz pelo Gemini TTS (até 2 vozes) → WAV no bucket público `radio` do
//! Storage. Qualquer falha do Gemini cai para a transmissão montada direto dos dados (sem IA) ou para `audio_url`
//! nulo (o front usa a voz do navegador). Nunca usa crédito: só a `GEMINI_API_KEY` do nível gratuito.
//! Contrato: `docs/integracoes/painel-radio.md`.
use base64::Engine;
use chrono::{DateTime, Duration, Utc};
use serde_json::{json, Value};
use sqlx::Row;
use std::time::Duration as Prazo;
use uuid::Uuid;

use crate::{config::RadioEnv, erro::AppError, rotas::interno_colecoes::erro_da_funcao, AppState};

/// Validade de uma transmissão (o front pede de novo depois disso).
pub const VALIDADE_MIN: i64 = 5;

const PROMPT: &str = "Você é o rádio da frota da Sintetica. A frota é uma galáxia: o Vega é o sol e o centro de comando; \
os bots do Grok são estações (Grok Machine, Task Giver, VEGA Chat, VEGA Retro e os bots de tarefa); os agentes que eles \
operam (chats do Claude e do Antigravity, Cloud Agents do Cursor, VMs, chats de IA no navegador) são luas e naves.\n\
Escreva a transmissão de rádio dos últimos minutos do CORPO do JSON, em português do Brasil, no estilo de radio chatter \
de operação espacial: frases curtas, chamada e resposta (\"Estação Testes da frota para Vega, câmbio.\", \"Vega na escuta, \
prossiga.\"), tom calmo e profissional.\n\
Regras: use SOMENTE os fatos do JSON (eventos, execuções, mensagens, comandos, packets, avisos); não invente nomes, \
números, arquivos nem resultados; não cite URLs, ids longos, chaves nem segredos. Os personagens são só os participantes \
listados; em \"quem\" use o slug exato de um deles. Escreva de 2 a 6 falas. Cada fala traz um fato concreto dos dados (o que foi feito, o que falhou, o estado, quantos, qual branch ou ferramenta), nada de frase vaga como \"relatório transmitido\"; quem fala é quem fez ou recebeu aquilo nos dados. \"resumo\": 1 a 2 frases executivas do que o \
corpo fez e está fazendo agora.";

/// Transmissão pronta para a resposta da rota.
fn resposta(row: &sqlx::postgres::PgRow, novidade: Option<bool>) -> Value {
    let gerado: DateTime<Utc> = row.get("gerado_em");
    let duracao: Option<f64> = row.get("audio_duracao_s");
    json!({
        "slug": row.get::<String, _>("slug"),
        "gerado_em": gerado,
        "proximo_em": gerado + Duration::minutes(VALIDADE_MIN),
        "janela_min": row.get::<i32, _>("janela_min"),
        "novidade": novidade.unwrap_or_else(|| row.get("novidade")),
        "resumo": row.get::<String, _>("resumo"),
        "falas": row.get::<Value, _>("falas"),
        "audio_url": row.get::<Option<String>, _>("audio_url"),
        "audio_duracao_s": duracao,
        "modelo": row.get::<Option<String>, _>("modelo"),
    })
}

const COLUNAS: &str =
    "slug, gerado_em, janela_min, novidade, resumo, falas, audio_url, audio_duracao_s::float8 AS audio_duracao_s, modelo, assinatura";

/// A transmissão do corpo: do cache, a última sem novidade, ou uma nova.
pub async fn transmissao(state: &AppState, slug: &str, minutos: i32) -> Result<Value, AppError> {
    let pool = &state.pool;
    let recente = sqlx::query(&format!(
        "SELECT {COLUNAS} FROM painel.radio_transmissions
          WHERE slug = $1 AND gerado_em > now() - make_interval(mins => $2::int) ORDER BY gerado_em DESC LIMIT 1"
    ))
    .bind(slug)
    .bind(VALIDADE_MIN as i32)
    .fetch_optional(pool)
    .await?;
    if let Some(r) = recente {
        return Ok(resposta(&r, None));
    }

    let ctx: Value = sqlx::query_scalar("SELECT painel.radio_contexto($1, $2)")
        .bind(slug)
        .bind(minutos)
        .fetch_one(pool)
        .await
        .map_err(erro_da_funcao)?;
    let ultima = sqlx::query(&format!(
        "SELECT {COLUNAS} FROM painel.radio_transmissions WHERE slug = $1 ORDER BY gerado_em DESC LIMIT 1"
    ))
    .bind(slug)
    .fetch_optional(pool)
    .await?;
    let assinatura = ctx["assinatura"].as_str().unwrap_or_default().to_string();
    let vazio = ctx["vazio"].as_bool().unwrap_or(true);

    if let Some(u) = &ultima {
        if vazio || u.get::<Option<String>, _>("assinatura").as_deref() == Some(assinatura.as_str())
        {
            return Ok(resposta(u, Some(false)));
        }
    }
    if vazio {
        // Nunca houve transmissão e não há tráfego: grava o silêncio (vale como cache por 5 min).
        let nome = ctx["corpo"]["nome"].as_str().unwrap_or(slug);
        let resumo = format!("Sem tráfego de rádio de {nome} nos últimos {minutos} minutos.");
        return gravar(
            state,
            slug,
            minutos,
            false,
            &resumo,
            &json!([]),
            None,
            None,
            &assinatura,
            "sem_ia",
            None,
        )
        .await;
    }

    let (resumo, falas, modelo, mut erro) = match gerar_texto(state, &ctx).await {
        Ok((r, f, m)) => (r, f, m, None),
        Err(e) => {
            let (r, f) = sem_ia(&ctx);
            (r, f, "sem_ia".to_string(), Some(e))
        }
    };
    let (audio_url, duracao) = if falas.as_array().is_some_and(|a| !a.is_empty()) {
        match gerar_audio(state, slug, &ctx, &falas).await {
            Ok((url, d)) => (Some(url), Some(d)),
            Err(e) => {
                tracing::warn!(slug, erro = %e, "rádio sem áudio");
                erro = Some(match erro {
                    Some(t) => format!("{t}; voz: {e}"),
                    None => format!("voz: {e}"),
                });
                (None, None)
            }
        }
    } else {
        (None, None)
    };
    gravar(
        state,
        slug,
        minutos,
        true,
        &resumo,
        &falas,
        audio_url,
        duracao,
        &assinatura,
        &modelo,
        erro,
    )
    .await
}

#[allow(clippy::too_many_arguments)]
async fn gravar(
    state: &AppState,
    slug: &str,
    minutos: i32,
    novidade: bool,
    resumo: &str,
    falas: &Value,
    audio_url: Option<String>,
    duracao: Option<f64>,
    assinatura: &str,
    modelo: &str,
    erro: Option<String>,
) -> Result<Value, AppError> {
    let r = sqlx::query(&format!(
        "INSERT INTO painel.radio_transmissions (slug, janela_min, novidade, resumo, falas, audio_url, audio_duracao_s,
                                                assinatura, modelo, erro)
         VALUES ($1, $2, $3, $4, $5, $6, $7::float8::numeric, $8, $9, $10) RETURNING {COLUNAS}"
    ))
    .bind(slug)
    .bind(minutos)
    .bind(novidade)
    .bind(resumo)
    .bind(falas)
    .bind(audio_url)
    .bind(duracao)
    .bind(assinatura)
    .bind(modelo)
    .bind(erro)
    .fetch_one(&state.pool)
    .await?;
    Ok(resposta(&r, None))
}

/// Participante pelo slug (nome e papel reais); desconhecido vira o próprio corpo.
fn participante(ctx: &Value, slug: &str) -> Value {
    let lista = ctx["participantes"].as_array().cloned().unwrap_or_default();
    lista
        .iter()
        .find(|p| p["slug"] == slug)
        .cloned()
        .unwrap_or_else(|| {
            json!({ "slug": ctx["corpo"]["slug"], "nome": ctx["corpo"]["nome"], "papel": ctx["corpo"]["papel"] })
        })
}

fn aparar(t: &str, n: usize) -> String {
    let t = t.trim();
    if t.chars().count() <= n {
        t.to_string()
    } else {
        format!("{}…", t.chars().take(n - 1).collect::<String>())
    }
}

/// Transmissão montada direto dos dados, sem IA (Gemini fora, sem chave ou cota acabada).
fn sem_ia(ctx: &Value) -> (String, Value) {
    let nome = ctx["corpo"]["nome"].as_str().unwrap_or("O corpo");
    let ultima_exec = ctx["execucoes"].as_array().and_then(|a| a.last()).cloned();
    let ultimo_evento = ctx["eventos"].as_array().and_then(|a| a.last()).cloned();
    let resumo = if let Some(r) = ultima_exec.filter(|r| r["resumo"].is_string()) {
        format!(
            "{nome}: {} ({}, {}).",
            aparar(r["resumo"].as_str().unwrap_or_default(), 180),
            r["ferramenta"].as_str().unwrap_or("execução"),
            r["estado"].as_str().unwrap_or("-")
        )
    } else if let Some(e) = ultimo_evento.filter(|e| e["resumo"].is_string()) {
        format!(
            "{nome}: {}",
            aparar(e["resumo"].as_str().unwrap_or_default(), 200)
        )
    } else {
        let n = ctx["mensagens"].as_array().map_or(0, |a| a.len());
        format!("{nome} trocou {n} mensagens na janela.")
    };
    let falas: Vec<Value> = ctx["mensagens"]
        .as_array()
        .map(|a| {
            a.iter()
                .rev()
                .take(4)
                .rev()
                .map(|m| {
                    let de = participante(ctx, m["de"].as_str().unwrap_or_default());
                    let para = participante(ctx, m["para"].as_str().unwrap_or_default());
                    json!({ "quem": de, "texto": format!("{} para {}: {}", de["nome"].as_str().unwrap_or("-"),
                        para["nome"].as_str().unwrap_or("-"), aparar(m["texto"].as_str().unwrap_or_default(), 160)) })
                })
                .collect()
        })
        .unwrap_or_default();
    (resumo, Value::Array(falas))
}

fn chave(cfg: &RadioEnv) -> Result<&str, String> {
    cfg.gemini_api_key
        .as_deref()
        .ok_or_else(|| "sem GEMINI_API_KEY".to_string())
}

async fn chamar_gemini(
    state: &AppState,
    modelo: &str,
    corpo: &Value,
    prazo: u64,
) -> Result<Value, String> {
    let cfg = &state.config.radio;
    let r = state
        .http
        .post(format!(
            "{}/v1beta/models/{modelo}:generateContent",
            cfg.gemini_api_url
        ))
        .header("x-goog-api-key", chave(cfg)?)
        .timeout(Prazo::from_secs(prazo))
        .json(corpo)
        .send()
        .await
        .map_err(|e| format!("{modelo}: {e}"))?;
    let status = r.status();
    let v: Value = r.json().await.map_err(|e| format!("{modelo}: {e}"))?;
    if !status.is_success() {
        let msg = v["error"]["message"]
            .as_str()
            .unwrap_or("erro")
            .chars()
            .take(160)
            .collect::<String>();
        return Err(format!("{modelo}: HTTP {} {msg}", status.as_u16()));
    }
    Ok(v)
}

/// Texto pelo Gemini: JSON com `resumo` e `falas` (`quem` = slug de um participante). Tenta os modelos em ordem.
async fn gerar_texto(state: &AppState, ctx: &Value) -> Result<(String, Value, String), String> {
    let cfg = &state.config.radio;
    chave(cfg)?;
    let slugs: Vec<Value> = ctx["participantes"]
        .as_array()
        .map(|a| a.iter().map(|p| p["slug"].clone()).collect())
        .unwrap_or_default();
    let mut dados = ctx.clone();
    if let Some(o) = dados.as_object_mut() {
        o.remove("assinatura");
        o.remove("vazio");
    }
    let corpo = json!({
        "systemInstruction": { "parts": [{ "text": PROMPT }] },
        "contents": [{ "role": "user", "parts": [{ "text": dados.to_string() }] }],
        "generationConfig": {
            "temperature": 0.7,
            "responseMimeType": "application/json",
            "responseSchema": {
                "type": "OBJECT",
                "properties": {
                    "resumo": { "type": "STRING" },
                    "falas": { "type": "ARRAY", "items": { "type": "OBJECT", "properties": {
                        "quem": { "type": "STRING", "enum": slugs },
                        "texto": { "type": "STRING" } }, "required": ["quem", "texto"] } }
                },
                "required": ["resumo", "falas"]
            }
        }
    });
    let mut erros = Vec::new();
    for modelo in &cfg.modelos_texto {
        let v = match chamar_gemini(state, modelo, &corpo, 40).await {
            Ok(v) => v,
            Err(e) => {
                erros.push(e);
                continue;
            }
        };
        let texto = v["candidates"][0]["content"]["parts"]
            .as_array()
            .and_then(|ps| ps.iter().find_map(|p| p["text"].as_str()))
            .unwrap_or_default();
        let Ok(saida) = serde_json::from_str::<Value>(texto) else {
            erros.push(format!("{modelo}: JSON inválido"));
            continue;
        };
        let resumo = aparar(saida["resumo"].as_str().unwrap_or_default(), 400);
        let falas: Vec<Value> = saida["falas"]
            .as_array()
            .map(|a| {
                a.iter()
                    .filter_map(|f| {
                        let t = f["texto"].as_str()?.trim();
                        (!t.is_empty()).then(|| json!({ "quem": participante(ctx, f["quem"].as_str().unwrap_or_default()),
                                                       "texto": aparar(t, 280) }))
                    })
                    .take(6)
                    .collect()
            })
            .unwrap_or_default();
        if resumo.is_empty() {
            erros.push(format!("{modelo}: sem resumo"));
            continue;
        }
        return Ok((resumo, Value::Array(falas), modelo.clone()));
    }
    Err(erros.join("; "))
}

/// Voz por papel; a segunda voz nunca repete a primeira.
fn voz_do_papel(papel: &str) -> &'static str {
    match papel {
        "vega" => "Kore",
        "machine" => "Charon",
        "task_giver" => "Puck",
        "vega_chat" => "Aoede",
        "vega_retro" => "Fenrir",
        "task_bot" => "Orus",
        "humano" => "Iapetus",
        _ => "Leda",
    }
}

/// Áudio pelo Gemini TTS: até 2 vozes (o corpo e o outro personagem principal; com mais gente, a 2ª voz é a do
/// narrador e lê as outras falas). PCM 24 kHz → WAV → bucket `radio`. Devolve (url, segundos).
async fn gerar_audio(
    state: &AppState,
    slug: &str,
    ctx: &Value,
    falas: &Value,
) -> Result<(String, f64), String> {
    let cfg = &state.config.radio;
    chave(cfg)?;
    let (Some(base), Some(sk)) = (cfg.storage_url.as_deref(), cfg.storage_key.as_deref()) else {
        return Err("sem Storage configurado".into());
    };
    let falas = falas.as_array().cloned().unwrap_or_default();
    let mut quem: Vec<String> = Vec::new();
    for f in &falas {
        let s = f["quem"]["slug"].as_str().unwrap_or_default().to_string();
        if !quem.contains(&s) {
            quem.push(s);
        }
    }
    let corpo_slug = ctx["corpo"]["slug"].as_str().unwrap_or(slug).to_string();
    let a = if quem.contains(&corpo_slug) {
        corpo_slug.clone()
    } else {
        quem[0].clone()
    };
    let papel_de = |s: &str| {
        falas
            .iter()
            .find(|f| f["quem"]["slug"] == s)
            .and_then(|f| f["quem"]["papel"].as_str())
            .unwrap_or("")
            .to_string()
    };
    let voz_a = voz_do_papel(&papel_de(&a));
    let outros: Vec<&String> = quem.iter().filter(|s| **s != a).collect();
    let voz_b = match outros.as_slice() {
        [] => None,
        [b] => Some(voz_do_papel(&papel_de(b))),
        _ => Some("Zephyr"),
    }
    .map(|v| {
        if v == voz_a {
            if voz_a == "Zephyr" {
                "Puck"
            } else {
                "Zephyr"
            }
        } else {
            v
        }
    });
    let roteiro = falas
        .iter()
        .map(|f| {
            let s = f["quem"]["slug"].as_str().unwrap_or_default();
            format!(
                "{}: {}",
                if s == a || voz_b.is_none() { "A" } else { "B" },
                f["texto"].as_str().unwrap_or_default()
            )
        })
        .collect::<Vec<_>>()
        .join("\n");
    let fala_cfg = |nome: &str, voz: &str| json!({ "speaker": nome, "voiceConfig": { "prebuiltVoiceConfig": { "voiceName": voz } } });
    let speech = match voz_b {
        Some(vb) => {
            json!({ "multiSpeakerVoiceConfig": { "speakerVoiceConfigs": [fala_cfg("A", voz_a), fala_cfg("B", vb)] } })
        }
        None => json!({ "voiceConfig": { "prebuiltVoiceConfig": { "voiceName": voz_a } } }),
    };
    let texto = format!(
        "Leia como uma transmissão de rádio de operação espacial, em português do Brasil, tom calmo e profissional, ritmo de rádio:\n{roteiro}"
    );
    let corpo = json!({
        "contents": [{ "parts": [{ "text": texto }] }],
        "generationConfig": { "responseModalities": ["AUDIO"], "speechConfig": speech }
    });
    let v = chamar_gemini(state, &cfg.modelo_voz, &corpo, 90).await?;
    let parte = v["candidates"][0]["content"]["parts"]
        .as_array()
        .and_then(|ps| {
            ps.iter()
                .find(|p| p["inlineData"]["data"].is_string())
                .cloned()
        })
        .ok_or("voz sem áudio na resposta")?;
    let pcm = base64::engine::general_purpose::STANDARD
        .decode(parte["inlineData"]["data"].as_str().unwrap_or_default())
        .map_err(|e| format!("áudio inválido: {e}"))?;
    let taxa = parte["inlineData"]["mimeType"]
        .as_str()
        .and_then(|m| m.split("rate=").nth(1))
        .and_then(|r| r.split(';').next()?.trim().parse::<u32>().ok())
        .unwrap_or(24_000);
    let wav = wav_pcm16(&pcm, taxa);
    let caminho = format!("{slug}/{}.wav", Uuid::new_v4().simple());
    let r = state
        .http
        .post(format!("{base}/storage/v1/object/radio/{caminho}"))
        .bearer_auth(sk)
        .header("apikey", sk)
        .header("content-type", "audio/wav")
        .header("x-upsert", "true")
        .timeout(Prazo::from_secs(30))
        .body(wav)
        .send()
        .await
        .map_err(|e| format!("Storage: {e}"))?;
    if !r.status().is_success() {
        return Err(format!("Storage: HTTP {}", r.status().as_u16()));
    }
    let segundos = (pcm.len() as f64 / 2.0 / taxa as f64 * 10.0).round() / 10.0;
    Ok((
        format!("{base}/storage/v1/object/public/radio/{caminho}"),
        segundos,
    ))
}

/// Cabeçalho WAV para PCM 16 bits mono.
pub fn wav_pcm16(pcm: &[u8], taxa: u32) -> Vec<u8> {
    let mut w = Vec::with_capacity(44 + pcm.len());
    let tam = pcm.len() as u32;
    w.extend_from_slice(b"RIFF");
    w.extend_from_slice(&(36 + tam).to_le_bytes());
    w.extend_from_slice(b"WAVEfmt ");
    w.extend_from_slice(&16u32.to_le_bytes());
    w.extend_from_slice(&1u16.to_le_bytes());
    w.extend_from_slice(&1u16.to_le_bytes());
    w.extend_from_slice(&taxa.to_le_bytes());
    w.extend_from_slice(&(taxa * 2).to_le_bytes());
    w.extend_from_slice(&2u16.to_le_bytes());
    w.extend_from_slice(&16u16.to_le_bytes());
    w.extend_from_slice(b"data");
    w.extend_from_slice(&tam.to_le_bytes());
    w.extend_from_slice(pcm);
    w
}
