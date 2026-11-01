//! Aviso do método do Gabriel (processo/08): o texto vivo no banco (`painel.aviso_do_metodo()`) acompanha toda resposta
//! JSON da porta interna `/v1/interno/*`. Objeto ganha a chave `aviso_do_metodo`; qualquer resposta ganha o cabeçalho
//! `X-Metodo-Do-Leitor` com o ponteiro. Aditivo: quem não lê o campo não quebra; falha ao buscar o texto devolve a
//! resposta como estava. O texto muda num lugar só (`painel.aviso_gravar`).
use axum::{
    body::{to_bytes, Body},
    extract::{Request, State},
    http::{header, HeaderValue},
    middleware::Next,
    response::Response,
};
use serde_json::{json, Value};

use crate::AppState;

const PONTEIRO: &str = "processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md; texto vivo: GET /v1/interno/metodo";
const CORPO_MAXIMO: usize = 16 * 1024 * 1024;

pub async fn acrescentar(State(state): State<AppState>, req: Request, next: Next) -> Response {
    // O agente do chat corta `/state` em 1500 caracteres: ali só o cabeçalho segue (o método está na BASE dele).
    let sem_corpo = req.uri().path().ends_with("/interno/state");
    let resposta = next.run(req).await;
    let (mut partes, corpo) = resposta.into_parts();
    partes
        .headers
        .insert("x-metodo-do-leitor", HeaderValue::from_static(PONTEIRO));
    let json_puro = partes
        .headers
        .get(header::CONTENT_TYPE)
        .and_then(|v| v.to_str().ok())
        .map(|t| t.starts_with("application/json"))
        .unwrap_or(false);
    if !json_puro || sem_corpo {
        return Response::from_parts(partes, corpo);
    }
    let bytes = match to_bytes(corpo, CORPO_MAXIMO).await {
        Ok(b) => b,
        Err(_) => return Response::from_parts(partes, Body::empty()),
    };
    if let Ok(Value::Object(mut obj)) = serde_json::from_slice::<Value>(&bytes) {
        let texto: Option<String> = sqlx::query_scalar(
            "SELECT texto FROM painel.avisos_do_metodo WHERE ativo LIMIT 1",
        )
        .fetch_optional(&state.pool)
        .await
        .ok()
        .flatten();
        if let Some(t) = texto {
            obj.insert("aviso_do_metodo".to_string(), json!(t));
            if let Ok(novo) = serde_json::to_vec(&Value::Object(obj)) {
                partes.headers.remove(header::CONTENT_LENGTH);
                return Response::from_parts(partes, Body::from(novo));
            }
        }
    }
    Response::from_parts(partes, Body::from(bytes))
}
