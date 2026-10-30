//! Rádio da galáxia (2026-10-30): `GET /v1/painel/radio/{slug}` monta a transmissão dos últimos minutos com os
//! participantes reais, gera texto e voz pelo Gemini (aqui, falso), grava o WAV no Storage (falso), guarda 5 min de
//! cache, devolve a última transmissão quando não há novidade e funciona sem IA quando não há chave.
mod comum;

use axum::{body::Bytes, extract::State, http::Uri, response::IntoResponse, Json, Router};
use base64::Engine;
use painel_api::config::RadioEnv;
use reqwest::StatusCode;
use serde_json::{json, Value};
use std::sync::{Arc, Mutex};

#[derive(Default)]
struct Falso {
    texto: Mutex<u32>,
    voz: Mutex<u32>,
    upload: Mutex<Vec<(String, usize)>>,
    bot: Mutex<String>,
}

async fn google(State(f): State<Arc<Falso>>, uri: Uri, corpo: Bytes) -> impl IntoResponse {
    let caminho = uri.path().to_string();
    if caminho.starts_with("/storage/v1/object/radio/") {
        f.upload.lock().unwrap().push((caminho, corpo.len()));
        return Json(json!({ "Key": "ok" })).into_response();
    }
    let pedido: Value = serde_json::from_slice(&corpo).unwrap_or(Value::Null);
    if caminho.contains("tts") {
        *f.voz.lock().unwrap() += 1;
        assert!(
            pedido["generationConfig"]["speechConfig"].is_object(),
            "{pedido}"
        );
        let pcm = base64::engine::general_purpose::STANDARD.encode(vec![0u8; 4800]);
        return Json(
            json!({ "candidates": [{ "content": { "parts": [{ "inlineData": {
            "mimeType": "audio/L16;codec=pcm;rate=24000", "data": pcm } }] } }] }),
        )
        .into_response();
    }
    *f.texto.lock().unwrap() += 1;
    let bot = f.bot.lock().unwrap().clone();
    // o modelo só pode citar participantes reais: o esquema traz os slugs em enum
    let enum_ = &pedido["generationConfig"]["responseSchema"]["properties"]["falas"]["items"]
        ["properties"]["quem"]["enum"];
    assert!(
        enum_.as_array().unwrap().iter().any(|s| s == bot.as_str()),
        "{enum_}"
    );
    let saida = json!({ "resumo": "Testes da frota registrou a VM e respondeu ao Vega.",
        "falas": [ { "quem": bot, "texto": "Estação Testes da frota para Vega, VM registrada, câmbio." },
                   { "quem": "vega", "texto": "Vega na escuta, recebido." } ] });
    Json(json!({ "candidates": [{ "content": { "parts": [{ "text": saida.to_string() }] } }] }))
        .into_response()
}

async fn falso() -> (String, Arc<Falso>) {
    let f = Arc::new(Falso::default());
    let app = Router::new().fallback(google).with_state(f.clone());
    let listener = tokio::net::TcpListener::bind("127.0.0.1:0").await.unwrap();
    let addr = listener.local_addr().unwrap();
    tokio::spawn(async move { axum::serve(listener, app).await.unwrap() });
    (format!("http://{addr}"), f)
}

async fn ouvir(api: &comum::Api, slug: &str, q: &str) -> (StatusCode, Value) {
    comum::corpo(
        api.http
            .get(format!("{}/v1/painel/radio/{slug}{q}", api.base))
            .send()
            .await
            .unwrap(),
    )
    .await
}

async fn bot_com_trafego(api: &comum::Api, s: &str) -> String {
    let bot = format!("bot-radio-{s}");
    sqlx::query_scalar::<_, Value>("SELECT painel.register_grok_bot($1::jsonb)")
        .bind(json!({ "slug": bot, "name": "Testes da frota", "parent": "grok-task-giver" }))
        .fetch_one(&api.pool)
        .await
        .unwrap();
    sqlx::query_scalar::<_, Value>("SELECT painel.post_agent_message($1::jsonb)")
        .bind(json!({ "bot": bot, "text": "VM registrada com 8 vCPU e 15 GiB." }))
        .fetch_one(&api.pool)
        .await
        .unwrap();
    bot
}

#[tokio::test]
async fn radio_com_gemini_cache_e_sem_novidade() {
    let (url, f) = falso().await;
    let api = comum::iniciar_com(comum::Opcoes {
        radio: Some(RadioEnv {
            gemini_api_key: Some("chave-de-teste".into()),
            gemini_api_url: url.clone(),
            modelos_texto: vec!["modelo-texto".into()],
            modelo_voz: "modelo-tts".into(),
            storage_url: Some(url.clone()),
            storage_key: Some("chave-storage".into()),
        }),
        ..Default::default()
    })
    .await;
    let s = comum::sufixo();
    let bot = bot_com_trafego(&api, &s).await;
    *f.bot.lock().unwrap() = bot.clone();

    let (st, v) = ouvir(&api, &bot, "?minutes=5").await;
    assert_eq!(st, StatusCode::OK, "{v}");
    assert_eq!(v["novidade"], true);
    assert_eq!(v["modelo"], "modelo-texto");
    assert_eq!(
        v["resumo"],
        "Testes da frota registrou a VM e respondeu ao Vega."
    );
    let falas = v["falas"].as_array().unwrap();
    assert_eq!(falas.len(), 2);
    assert_eq!(falas[0]["quem"]["nome"], "Testes da frota");
    assert_eq!(falas[0]["quem"]["papel"], "task_bot");
    assert_eq!(falas[1]["quem"]["slug"], "vega");
    let audio = v["audio_url"].as_str().unwrap();
    assert!(
        audio.starts_with(&format!("{url}/storage/v1/object/public/radio/{bot}/")),
        "{audio}"
    );
    assert_eq!(v["audio_duracao_s"].as_f64(), Some(0.1));
    let up = f.upload.lock().unwrap().clone();
    assert_eq!(up.len(), 1);
    assert_eq!(up[0].1, 44 + 4800, "WAV = cabeçalho + PCM");

    // cache de 5 min: a mesma transmissão, sem chamar o Gemini de novo
    let (_, v2) = ouvir(&api, &bot, "").await;
    assert_eq!(v2["gerado_em"], v["gerado_em"]);
    assert_eq!(*f.texto.lock().unwrap(), 1);
    assert_eq!(*f.voz.lock().unwrap(), 1);

    // sem novidade (cache vencido, mesmo conteúdo): a última volta com novidade false, sem gerar
    sqlx::query("UPDATE painel.radio_transmissions SET gerado_em = now() - interval '6 minutes' WHERE slug = $1")
        .bind(&bot)
        .execute(&api.pool)
        .await
        .unwrap();
    let (_, v3) = ouvir(&api, &bot, "").await;
    assert_eq!(v3["novidade"], false);
    assert_eq!(v3["resumo"], v["resumo"]);
    assert_eq!(*f.texto.lock().unwrap(), 1);
}

#[tokio::test]
async fn radio_sem_ia_silencio_vega_e_erros() {
    let api = comum::iniciar().await;
    let s = comum::sufixo();
    let bot = bot_com_trafego(&api, &s).await;

    // sem chave: montada direto dos dados, sem áudio
    let (st, v) = ouvir(&api, &bot, "").await;
    assert_eq!(st, StatusCode::OK, "{v}");
    assert_eq!(v["modelo"], "sem_ia");
    assert!(v["audio_url"].is_null());
    let fala = v["falas"][0]["texto"].as_str().unwrap();
    assert!(fala.contains("VM registrada"), "{fala}");

    // corpo sem tráfego: silêncio, novidade false
    let quieto = format!("bot-quieto-{s}");
    sqlx::query("INSERT INTO painel.agents (slug, kind, display_name, role) VALUES ($1, 'grok_bot', 'Quieto', 'task_bot')")
        .bind(&quieto)
        .execute(&api.pool)
        .await
        .unwrap();
    let (st, q) = ouvir(&api, &quieto, "").await;
    assert_eq!(st, StatusCode::OK, "{q}");
    assert_eq!(q["novidade"], false);
    assert!(
        q["resumo"].as_str().unwrap().starts_with("Sem tráfego"),
        "{q}"
    );

    // a estação do Vega responde; slug desconhecido = 404; janela fora de 1..60 = 422; porta interna igual
    let (st, _) = ouvir(&api, "vega", "?minutes=30").await;
    assert_eq!(st, StatusCode::OK);
    let (st, _) = ouvir(&api, &format!("ninguem-{s}"), "").await;
    assert_eq!(st, StatusCode::NOT_FOUND);
    let (st, _) = ouvir(&api, &bot, "?minutes=0").await;
    assert_eq!(st, StatusCode::UNPROCESSABLE_ENTITY);
    let (st, vi) = api.get(&format!("radio/{bot}")).await;
    assert_eq!(st, StatusCode::OK, "{vi}");
}
