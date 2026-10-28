use utoipa::OpenApi;

#[derive(OpenApi)]
#[openapi(
    info(
        title = "Sintetica Painel A2A API",
        version = "0.1.0",
        description = "API REST e SSE da arquitetura multiagente A2A da Sintetica (contrato 06)."
    ),
    servers(
        (url = "/v1", description = "Servidor Local / Produção")
    )
)]
pub struct ApiDoc;

pub fn gerar_openapi_json() -> String {
    let doc = ApiDoc::openapi();
    serde_json::to_string_pretty(&doc).expect("Falha ao serializar OpenAPI em JSON")
}
