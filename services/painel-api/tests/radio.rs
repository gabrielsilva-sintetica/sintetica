//! Rádio da galáxia, versão 2 (2026-10-30): o Grok grava diálogos curtos em pt-BR e inglês (`painel.radio_gravar`), o
//! painel lê o boletim do corpo (`GET radio/{slug}`) e o diálogo da nave do projeto (`GET radio/rota/{projeto}`), e a
//! voz é gerada uma vez pelo Gemini TTS (aqui, falso) e guardada no Storage (falso). `radio_pendentes` diz ao Grok o
//! que tem tráfego novo.
mod comum;

use axum::{body::Bytes, extract::State, http::Uri, response::IntoResponse, Json, Router};
use base64::Engine;
use painel_api::config::RadioEnv;
use reqwest::StatusCode;
use serde_json::{json, Value};
use std::sync::{Arc, Mutex};

#[derive(Default)]
struct Falso {
    voz: Mutex<u32>,
    upload: Mutex<Vec<(String, usize)>>,
}

async fn google(State(f): State<Arc<Falso>>, uri: Uri, corpo: Bytes) -> impl IntoResponse {
    let caminho = uri.path().to_string();
    if caminho.starts_with("/storage/v1/object/radio/") {
        f.upload.lock().unwrap().push((caminho, corpo.len()));
        return Json(json!({ "Key": "ok" })).into_response();
    }
    *f.voz.lock().unwrap() += 1;
    let pedido: Value = serde_json::from_slice(&corpo).unwrap_or(Value::Null);
    assert!(
        pedido["generationConfig"]["speechConfig"].is_object(),
        "{pedido}"
    );
    let pcm = base64::engine::general_purpose::STANDARD.encode(vec![0u8; 4800]);
    Json(
        json!({ "candidates": [{ "content": { "parts": [{ "inlineData": {
        "mimeType": "audio/L16;codec=pcm;rate=24000", "data": pcm } }] } }] }),
    )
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

async fn ouvir(api: &comum::Api, rota: &str) -> (StatusCode, Value) {
    comum::corpo(
        api.http
            .get(format!("{}/v1/painel/radio/{rota}", api.base))
            .send()
            .await
            .unwrap(),
    )
    .await
}

async fn sql(api: &comum::Api, f: &str, p: Value) -> Result<Value, sqlx::Error> {
    sqlx::query_scalar::<_, Value>(&format!("SELECT painel.{f}($1::jsonb)"))
        .bind(p)
        .fetch_one(&api.pool)
        .await
}

#[tokio::test]
async fn boletim_e_rota_com_voz_guardada() {
    let (url, f) = falso().await;
    let api = comum::iniciar_com(comum::Opcoes {
        radio: Some(RadioEnv {
            gemini_api_key: Some("chave-de-teste".into()),
            gemini_api_url: url.clone(),
            modelos_texto: vec![],
            modelo_voz: "modelo-tts".into(),
            storage_url: Some(url.clone()),
            storage_key: Some("chave-storage".into()),
        }),
        ..Default::default()
    })
    .await;
    let s = comum::sufixo();
    let projeto = format!("proj-radio-{s}");
    api.projeto(&projeto).await;
    let bot = format!("bot-radio-{s}");
    sql(
        &api,
        "register_grok_bot",
        json!({ "slug": bot, "name": format!("{projeto} · Telas do login"),
        "parent": "grok-task-giver", "project": projeto }),
    )
    .await
    .unwrap();

    // o Grok grava o boletim do corpo: fala comprida, com link, markdown e id, sai enxuta
    let longa = format!("**Vega**, aqui é a estação Telas do login. Terminei as telas, veja https://x.y/z e o bc-cd7ebcf1-6f95-4267-b4cf-71c78ae360dd, mando agora mesmo para revisão {}", "x".repeat(80));
    sql(&api, "radio_gravar", json!({ "de": bot, "autor": "grok-vega-chat", "resumo": "Telas do login prontas.",
        "falas": [ { "quem": bot, "texto": longa, "texto_en": "Vega, login screens are done, sending now." },
                   { "quem": "vega", "texto": "Recebido, pode mandar.", "texto_en": "Copy that, send it over." } ] }))
    .await
    .unwrap();
    let (st, v) = ouvir(&api, &bot).await;
    assert_eq!(st, StatusCode::OK, "{v}");
    assert_eq!(v["novidade"], true);
    let falas = v["falas"].as_array().unwrap();
    let t = falas[0]["texto"].as_str().unwrap();
    assert!(t.chars().count() <= 110, "{t}");
    assert!(
        !t.contains("http") && !t.contains("**") && !t.contains("bc-cd7"),
        "{t}"
    );
    assert_eq!(
        falas[0]["quem"]["nome"], "Telas do login",
        "nome curto, sem o projeto"
    );
    assert_eq!(falas[1]["texto_en"], "Copy that, send it over.");
    let audio = v["audio_url"].as_str().unwrap();
    assert!(
        audio.starts_with(&format!("{url}/storage/v1/object/public/radio/{bot}/")),
        "{audio}"
    );
    assert_eq!(v["audio_duracao_s"].as_f64(), Some(0.1));
    // a voz fica guardada: a segunda leitura não chama o Gemini
    let (_, v2) = ouvir(&api, &bot).await;
    assert_eq!(v2["audio_url"], v["audio_url"]);
    assert_eq!(*f.voz.lock().unwrap(), 1);

    // a nave do projeto: diálogo entre o Vega e o bot
    sql(&api, "radio_gravar", json!({ "de": "vega", "para": bot, "projeto": projeto, "autor": "grok-vega-chat",
        "falas": [ { "quem": "vega", "texto": "Telas do login, como estão as telas?", "texto_en": "Login screens, how are they?" },
                   { "quem": bot, "texto": "Prontas, mando agora.", "texto_en": "Done, sending now." } ] }))
    .await
    .unwrap();
    let (st, r) = ouvir(&api, &format!("rota/{projeto}")).await;
    assert_eq!(st, StatusCode::OK, "{r}");
    assert_eq!(r["de"]["slug"], "vega");
    assert_eq!(r["para"]["slug"], bot.as_str());
    assert_eq!(r["falas"].as_array().unwrap().len(), 2);
    assert!(r["audio_url"]
        .as_str()
        .unwrap()
        .contains(&format!("/radio/rota-{projeto}/")));
    assert_eq!(f.upload.lock().unwrap().len(), 2);
}

#[tokio::test]
async fn pendentes_silencio_e_erros() {
    let api = comum::iniciar().await;
    let s = comum::sufixo();
    let bot = format!("bot-pend-{s}");
    sql(
        &api,
        "register_grok_bot",
        json!({ "slug": bot, "name": "Pendente", "parent": "grok-task-giver" }),
    )
    .await
    .unwrap();

    // sem diálogo gravado: 200 com falas vazias
    let (st, v) = ouvir(&api, &bot).await;
    assert_eq!(st, StatusCode::OK, "{v}");
    assert_eq!(v["novidade"], false);
    assert_eq!(v["falas"], json!([]));

    // tráfego novo: o corpo aparece em pendentes, com o contexto real; depois de gravado, sai
    sql(
        &api,
        "post_agent_message",
        json!({ "bot": bot, "text": "Terminei a primeira tela." }),
    )
    .await
    .unwrap();
    let p = sql(&api, "radio_pendentes", json!({ "minutos": 5 }))
        .await
        .unwrap();
    let meu = |p: &Value| {
        p["corpos"]
            .as_array()
            .unwrap()
            .iter()
            .any(|c| c["slug"] == bot.as_str())
    };
    assert!(meu(&p), "{p}");
    assert!(p["regras"].as_str().unwrap().contains("texto_en"));
    sql(&api, "radio_gravar", json!({ "de": bot, "falas": [ { "quem": bot, "texto": "Primeira tela pronta.", "texto_en": "First screen done." } ] }))
        .await
        .unwrap();
    let p = sql(&api, "radio_pendentes", json!({ "minutos": 5 }))
        .await
        .unwrap();
    assert!(!meu(&p), "já gravado não fica pendente");

    // sem chave: o boletim volta sem voz, e o front usa a do navegador
    let (_, v) = ouvir(&api, &bot).await;
    assert!(v["audio_url"].is_null());
    assert_eq!(v["falas"][0]["texto_en"], "First screen done.");

    // fala sem inglês é recusada; erros de rota
    assert!(sql(
        &api,
        "radio_gravar",
        json!({ "de": bot, "falas": [ { "quem": bot, "texto": "só português" } ] })
    )
    .await
    .is_err());
    let (st, _) = ouvir(&api, &format!("ninguem-{s}")).await;
    assert_eq!(st, StatusCode::NOT_FOUND);
    let (st, _) = ouvir(&api, &format!("rota/sem-projeto-{s}")).await;
    assert_eq!(st, StatusCode::NOT_FOUND);
    let (st, _) = ouvir(&api, &format!("{bot}?minutes=0")).await;
    assert_eq!(st, StatusCode::UNPROCESSABLE_ENTITY);
    let (st, _) = ouvir(&api, "vega").await;
    assert_eq!(st, StatusCode::OK);
    let (st, vi) = api.get(&format!("radio/{bot}")).await;
    assert_eq!(st, StatusCode::OK, "{vi}");
}
