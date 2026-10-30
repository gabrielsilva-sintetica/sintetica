//! Rádio da galáxia, versão 2 (2026-10-30): falas curtas e humanas, em pt-BR e em inglês, escritas pelo Grok o tempo
//! todo (VEGA Chat, `a2a radio pendentes` → `a2a radio gravar`) em `painel.radio_falas`. O painel só lê do banco:
//! `GET /v1/painel/radio/{slug}` (boletim do corpo) e `GET /v1/painel/radio/rota/{projeto}` (o diálogo da nave do
//! projeto). A voz em pt-BR é gerada uma vez pelo Gemini TTS **gratuito** quando alguém pede, e fica guardada no bucket
//! público `radio`; sem chave, cota ou Storage, `audio_url` volta nulo e o front usa a voz do navegador (em inglês,
//! com `texto_en`). Nunca usa crédito. Contrato: `docs/integracoes/painel-radio.md`.
use base64::Engine;
use serde_json::{json, Value};
use std::time::Duration as Prazo;
use uuid::Uuid;

use crate::{config::RadioEnv, erro::AppError, rotas::interno_colecoes::erro_da_funcao, AppState};

/// De quem é o rádio: um corpo (agente, bot, `vega`) ou a rota de um projeto (a nave).
pub enum Alvo {
    Corpo(String),
    Rota(String),
}

/// O último diálogo da janela, com a voz gerada na primeira vez que alguém pede.
pub async fn ouvir(state: &AppState, alvo: &Alvo, minutos: i32) -> Result<Value, AppError> {
    let p = match alvo {
        Alvo::Corpo(s) => json!({ "slug": s, "minutos": minutos }),
        Alvo::Rota(pr) => json!({ "projeto": pr, "minutos": minutos }),
    };
    let mut v: Value = sqlx::query_scalar("SELECT painel.radio_ler($1::jsonb)")
        .bind(&p)
        .fetch_one(&state.pool)
        .await
        .map_err(erro_da_funcao)?;
    let falas_ok = v["falas"].as_array().is_some_and(|a| !a.is_empty());
    let Some(id) = v["id"].as_str().and_then(|s| Uuid::parse_str(s).ok()) else {
        return Ok(v);
    };
    if !falas_ok || !v["audio_url"].is_null() {
        return Ok(v);
    }
    // Voz ainda não tentada para este diálogo (uma tentativa só: erro fica gravado e não se repete).
    let ja_tentou: bool =
        sqlx::query_scalar("SELECT audio_erro IS NOT NULL FROM painel.radio_falas WHERE id = $1")
            .bind(id)
            .fetch_one(&state.pool)
            .await?;
    if ja_tentou || state.config.radio.gemini_api_key.is_none() {
        return Ok(v);
    }
    let pasta = match alvo {
        Alvo::Corpo(s) => s.clone(),
        Alvo::Rota(pr) => format!("rota-{pr}"),
    };
    let principal = v["de"]["slug"].as_str().unwrap_or_default().to_string();
    match gerar_audio(state, &pasta, &principal, &v["falas"]).await {
        Ok((url, segundos)) => {
            sqlx::query("UPDATE painel.radio_falas SET audio_url = $2, audio_duracao_s = $3::float8::numeric WHERE id = $1")
                .bind(id)
                .bind(&url)
                .bind(segundos)
                .execute(&state.pool)
                .await?;
            v["audio_url"] = json!(url);
            v["audio_duracao_s"] = json!(segundos);
        }
        Err(e) => {
            tracing::warn!(%id, erro = %e, "rádio sem voz");
            sqlx::query("UPDATE painel.radio_falas SET audio_erro = $2 WHERE id = $1")
                .bind(id)
                .bind(e.chars().take(300).collect::<String>())
                .execute(&state.pool)
                .await?;
        }
    }
    Ok(v)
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
    pasta: &str,
    principal: &str,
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
    let a = if quem.iter().any(|s| s == principal) {
        principal.to_string()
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
    let caminho = format!("{pasta}/{}.wav", Uuid::new_v4().simple());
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
