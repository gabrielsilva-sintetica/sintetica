//! Clientes, CRM e rotinas do Vega (C2). A regra de negócio mora nas funções SQL da migration 20261028260000
//! (`upsert_client`, `list_clients`, `get_client`, `upsert_crm_deal`, `move_crm_deal`, `list_crm`,
//! `upsert_client_activity`, `upsert_vega_routine`, `list_vega_routines`); aqui só se monta o `p` e se devolve o JSON.
//! - `rotas()`: tela, em `/v1/painel/*` (Carteira, Cliente, CRM, rotinas e os botões "Atualizar com o Vega").
//! - `rotas_internas()`: o Vega, em `/v1/interno/*` (mesmas funções; gravações marcadas como `panel_agent`).
use axum::{
    extract::{Path, Query, State},
    routing::{get, patch, post},
    Extension, Json, Router,
};
use serde_json::{json, Map, Value};
use std::collections::HashMap;

use super::interno::Sessao;
use super::interno_colecoes::chamar;
use crate::{
    audit::gravar_audit_log,
    erro::AppError,
    rotinas,
    usuarios::{self, UsuarioDaSessao},
    AppState,
};

type Filtros = Query<HashMap<String, String>>;

pub fn rotas() -> Router<AppState> {
    Router::new()
        .route("/clients", get(listar_clientes).post(criar_cliente))
        .route("/clients/{slug}", get(ver_cliente).patch(atualizar_cliente))
        .route("/clients/{slug}/activities", post(criar_atividade))
        .route("/clients/{slug}/vega", post(atualizar_com_o_vega))
        .route("/activities/{id}", patch(atualizar_atividade))
        .route("/crm", get(listar_crm))
        .route("/crm/deals", post(criar_negocio))
        .route("/crm/deals/{id}", patch(atualizar_negocio))
        .route("/crm/deals/{id}/move", post(mover_negocio))
        .route("/crm/deals/{id}/vega", post(pesquisar_com_o_vega))
        .route("/routines", get(listar_rotinas))
        .route("/routines/{slug}", patch(atualizar_rotina))
        .route("/routines/{slug}/run", post(rodar_rotina))
}

pub fn rotas_internas() -> Router<AppState> {
    Router::new()
        .route(
            "/clients",
            get(vega_listar_clientes).post(vega_gravar_cliente),
        )
        .route("/clients/{slug}", get(vega_ver_cliente))
        .route("/clients/activities", post(vega_gravar_atividade))
        .route("/crm", get(vega_ver_crm))
        .route("/crm/deals", post(vega_gravar_negocio))
        .route(
            "/routines",
            get(vega_listar_rotinas).post(vega_gravar_rotina),
        )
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

/// Filtros de texto da URL viram campos de `p` (só os nomes listados; vazio é ignorado).
fn filtros(q: &HashMap<String, String>, nomes: &[&str]) -> Value {
    let mut p = Map::new();
    for n in nomes {
        if let Some(v) = q.get(*n).map(|s| s.trim()).filter(|s| !s.is_empty()) {
            p.insert((*n).to_string(), json!(v));
        }
    }
    if let Some(v) = q.get("include_archived") {
        p.insert(
            "include_archived".to_string(),
            json!(v == "true" || v == "1"),
        );
    }
    Value::Object(p)
}

async fn registrar(state: &AppState, ator: &str, acao: &str, alvo: &str, dados: &Value) {
    gravar_audit_log(&state.pool, ator, acao, Some(alvo), dados.clone())
        .await
        .ok();
}

fn texto<'a>(v: &'a Value, campo: &str) -> &'a str {
    v.get(campo).and_then(Value::as_str).unwrap_or_default()
}

// ---------------------------------------------------------------- tela: clientes
async fn listar_clientes(
    State(state): State<AppState>,
    Query(q): Filtros,
) -> Result<Json<Value>, AppError> {
    Ok(Json(
        chamar(
            &state,
            "list_clients",
            filtros(&q, &["status", "q", "city", "tool"]),
        )
        .await?,
    ))
}

async fn ver_cliente(
    State(state): State<AppState>,
    Path(slug): Path<String>,
) -> Result<Json<Value>, AppError> {
    Ok(Json(
        chamar(&state, "get_client", json!({ "slug": slug })).await?,
    ))
}

async fn criar_cliente(
    State(state): State<AppState>,
    Json(corpo): Json<Value>,
) -> Result<Json<Value>, AppError> {
    let mut p = objeto(corpo)?;
    p.insert("created_by".to_string(), json!("human"));
    let r = chamar(&state, "upsert_client", Value::Object(p.clone())).await?;
    crate::receita::depois_de_gravar(&state, &p, &r);
    registrar(
        &state,
        "human",
        "upsert_client",
        texto(&r, "slug"),
        &Value::Object(p),
    )
    .await;
    Ok(Json(r))
}

async fn atualizar_cliente(
    State(state): State<AppState>,
    Path(slug): Path<String>,
    Json(corpo): Json<Value>,
) -> Result<Json<Value>, AppError> {
    let mut p = objeto(corpo)?;
    p.insert("slug".to_string(), json!(slug));
    let r = chamar(&state, "upsert_client", Value::Object(p.clone())).await?;
    crate::receita::depois_de_gravar(&state, &p, &r);
    registrar(&state, "human", "update_client", &slug, &Value::Object(p)).await;
    Ok(Json(r))
}

async fn criar_atividade(
    State(state): State<AppState>,
    Path(slug): Path<String>,
    Json(corpo): Json<Value>,
) -> Result<Json<Value>, AppError> {
    let mut p = objeto(corpo)?;
    p.remove("id");
    p.insert("client".to_string(), json!(slug));
    p.insert("created_by".to_string(), json!("human"));
    Ok(Json(
        chamar(&state, "upsert_client_activity", Value::Object(p)).await?,
    ))
}

async fn atualizar_atividade(
    State(state): State<AppState>,
    Path(id): Path<String>,
    Json(corpo): Json<Value>,
) -> Result<Json<Value>, AppError> {
    let mut p = objeto(corpo)?;
    p.insert("id".to_string(), json!(id));
    Ok(Json(
        chamar(&state, "upsert_client_activity", Value::Object(p)).await?,
    ))
}

async fn atualizar_com_o_vega(
    State(state): State<AppState>,
    Path(slug): Path<String>,
    u: Option<Extension<UsuarioDaSessao>>,
) -> Result<Json<Value>, AppError> {
    let usuario = u.map(|Extension(u)| u);
    usuarios::checar_limite_do_vega(&state.pool, usuario.as_ref()).await?;
    let c = chamar(&state, "get_client", json!({ "slug": slug })).await?;
    let nome = texto(&c, "name").to_string();
    let pedido = format!(
        "Atualize o cliente {nome} (slug `{slug}`) agora, no automático e sem pedir confirmação.\n\
         1. `ver_cliente` com slug `{slug}`.\n\
         2. Drive: se houver `drive_folder_id`, liste a pasta e as subpastas de primeiro nível e leia todo arquivo criado ou \
         modificado depois de `drive_synced_at` (se vazio, os 15 mais recentes). Registre cada leitura com \
         `registrar_atividade_cliente` (kind \"drive\", key \"drive:<id>:<modifiedTime>\", 3 a 8 linhas do que importa, \
         source_url com o link).\n\
         3. Repositórios do cliente: commits desde `vega_synced_at` (`ver_commits_repo`) e a memória mais recente em \
         `docs/memorias/`; registre o avanço (kind \"repo\").\n\
         4. Fontes: releia as páginas de `sources` do cadastro (`curl` em cada `url`) e, se algo mudou, atualize os campos \
         do cadastro (`legal_name`, `cnpj`, `city`, `region`, `size` com fonte, `competitors`, `tools`, `sources`) e grave \
         `researched_at` = \"now\". CNPJ com dúvida em `metadata.cnpj_duvida`: só acrescente a fonte, não escolha.\n\
         5. `gravar_cliente`: reescreva `context_md` (estado atual, o que andou, riscos, próximos passos), ajuste `scope_md` \
         se o escopo mudou, `drive_synced_at` = \"now\" e `synced` = true.\n\
         6. Trabalho novo para a Sintetica vira tarefa no projeto do cliente, com nome e descrição que batem com o trabalho.\n\
         7. Responda com um resumo curto do que mudou."
    );
    let thread = rotinas::abrir_conversa_pela_tela(
        &state,
        &format!("Vega: atualizar {nome}"),
        &format!("Leitura do Drive e dos repositórios de {nome}; atualiza contexto, escopo e atividades na Carteira."),
        &pedido,
        usuario.as_ref(),
    )
    .await?;
    usuarios::atribuir_conversa(&state.pool, thread, usuario.as_ref()).await;
    registrar(
        &state,
        "human",
        "vega_update_client",
        &slug,
        &json!({ "thread_id": thread }),
    )
    .await;
    Ok(Json(json!({ "thread_id": thread })))
}

// ---------------------------------------------------------------- tela: CRM
async fn listar_crm(
    State(state): State<AppState>,
    Query(q): Filtros,
) -> Result<Json<Value>, AppError> {
    Ok(Json(
        chamar(
            &state,
            "list_crm",
            filtros(&q, &["q", "client", "city", "tool"]),
        )
        .await?,
    ))
}

async fn criar_negocio(
    State(state): State<AppState>,
    Json(corpo): Json<Value>,
) -> Result<Json<Value>, AppError> {
    let mut p = objeto(corpo)?;
    p.remove("id");
    p.insert("created_by".to_string(), json!("human"));
    let r = chamar(&state, "upsert_crm_deal", Value::Object(p.clone())).await?;
    registrar(
        &state,
        "human",
        "upsert_crm_deal",
        texto(&r, "slug"),
        &Value::Object(p),
    )
    .await;
    Ok(Json(r))
}

async fn atualizar_negocio(
    State(state): State<AppState>,
    Path(id): Path<String>,
    Json(corpo): Json<Value>,
) -> Result<Json<Value>, AppError> {
    let mut p = objeto(corpo)?;
    p.insert("id".to_string(), json!(id));
    let r = chamar(&state, "upsert_crm_deal", Value::Object(p.clone())).await?;
    registrar(&state, "human", "update_crm_deal", &id, &Value::Object(p)).await;
    Ok(Json(r))
}

async fn mover_negocio(
    State(state): State<AppState>,
    Path(id): Path<String>,
    Json(corpo): Json<Value>,
) -> Result<Json<Value>, AppError> {
    let mut p = objeto(corpo)?;
    p.retain(|k, _| k == "stage" || k == "index");
    p.insert("id".to_string(), json!(id));
    let r = chamar(&state, "move_crm_deal", Value::Object(p.clone())).await?;
    registrar(&state, "human", "move_crm_deal", &id, &Value::Object(p)).await;
    Ok(Json(r))
}

/// Ações do Vega sobre um negócio (C2i): cada uma abre uma conversa com nome e descrição próprios (R12) e o pedido.
/// `pesquisa` é o padrão (botão "Pesquisar com o Vega"); as outras rascunham, nunca enviam nada a ninguém.
pub const ACOES_DO_NEGOCIO: [&str; 6] = [
    "pesquisa",
    "follow_up",
    "reuniao",
    "proposta",
    "referencia",
    "decisor",
];

/// (nome da conversa, descrição, pedido) de uma ação; `None` para ação desconhecida.
pub fn pedido_da_acao(
    acao: &str,
    nome: &str,
    titulo: &str,
    id: &str,
    slug: &str,
) -> Option<(String, String, String)> {
    let abertura = format!(
        "Negócio \"{titulo}\" (id `{id}`) de {nome} (cliente `{slug}`). Faça no automático, sem pedir confirmação, e \
         sem mandar mensagem a ninguém: você rascunha, o Gabriel envia.\n\
         1. `ver_cliente` com slug `{slug}` e `ver_crm` com client `{slug}` para ver o negócio, a pesquisa (inclusive a seção \
         \"Mercado e oportunidades\"), as atividades e quem decide.\n"
    );
    let r = match acao {
        "pesquisa" => (
            format!("Vega: pesquisa CRM {nome}"),
            format!("Pesquisa de {nome} para o CRM; atualiza pesquisa, dores, oferta, próximos passos e tarefas do negócio."),
            format!(
                "Pesquise {nome} para o CRM (negócio \"{titulo}\", id `{id}`, cliente `{slug}`), no automático e sem pedir confirmação.\n\
                 1. `ver_cliente` com slug `{slug}` e `ver_crm` para ver o negócio.\n\
                 2. Leia a pasta de Drive do cliente (arquivos novos ou modificados depois de `drive_synced_at`; se vazio, todos os de \
                 texto) e registre cada leitura (`registrar_atividade_cliente`, kind \"drive\", key \"drive:<id>:<modifiedTime>\").\n\
                 3. Pesquise a empresa em fontes públicas pelo terminal (`curl` no site oficial, notícias, LinkedIn público, sistemas \
                 que usa, porte, unidades, pessoas-chave). Nada inventado: fonte entre parênteses e [não verificado] no que não conferiu.\n\
                 4. `gravar_cliente` com `research_md` (pesquisa organizada em seções curtas), `summary`, `segment`, `website`, os \
                 campos do cadastro (`legal_name`, `cnpj`, `city`, `region`, `size` com fonte, `competitors` com link, `tools`, \
                 `sources` com as páginas que você leu), `researched_at` = \"now\" e `synced` = true. CNPJ com dúvida em \
                 `metadata.cnpj_duvida`: só acrescente a fonte, não escolha.\n\
                 5. `gravar_negocio_crm` com `pains_md` (dores), `offer_md` (o que a Sintetica oferece para cada dor), \
                 `ticket_ref_min_cents`/`ticket_ref_max_cents` (faixa estimada, nunca no `ticket_cents` combinado), `decision_maker`, \
                 `next_step`, `next_step_at` (prazo da primeira tarefa comercial) e a temperatura se houver motivo (registre o \
                 motivo numa atividade kind \"vega\").\n\
                 6. Crie as tarefas comerciais que faltarem (kind \"task\", com due_at) e salve \"Pesquisa Vega <data>\" na pasta do \
                 Drive do cliente com `salvar_texto_no_drive`.\n\
                 7. Responda com um resumo: o que a empresa é, dores, oferta, próximo passo."
            ),
        ),
        "follow_up" => (
            format!("Vega: follow-up CRM {nome}"),
            format!("Rascunho da próxima mensagem para {nome}, no tom da última conversa, com tarefa e próximo passo com data."),
            format!(
                "{abertura}\
                 2. Leia as conversas de WhatsApp do cliente (`ver_conversas_whatsapp`, `ler_conversa_whatsapp`) e as últimas \
                 atividades: o que foi dito por último, o que ficou combinado, quem falou por último e há quanto tempo.\n\
                 3. Escreva DUAS versões da próxima mensagem (WhatsApp, curta, no tom da última conversa, citando o ponto combinado; \
                 uma direta e uma com um gancho da seção \"Mercado e oportunidades\"). Registre com `registrar_atividade_cliente` \
                 (kind \"vega\", key \"follow-up:{slug}:<data de hoje>\", título \"Rascunho de follow-up\").\n\
                 4. Crie a tarefa \"Mandar o follow-up para {nome}\" (kind \"task\", due_at hoje às 18:00, key \
                 \"tarefa-follow-up:{slug}:<data de hoje>\") e ajuste `next_step` e `next_step_at` com `gravar_negocio_crm`.\n\
                 5. Responda com as duas mensagens prontas para copiar."
            ),
        ),
        "reuniao" => (
            format!("Vega: reunião CRM {nome}"),
            format!("Roteiro da próxima reunião com {nome}: quem é quem, dores, perguntas, objeções, oferta e fechamento."),
            format!(
                "{abertura}\
                 2. Monte o roteiro da reunião em seções curtas: objetivo da reunião; quem é quem (só informação profissional pública); \
                 o que já sabemos (com fonte); 5 a 8 perguntas de diagnóstico; objeções prováveis e respostas; a oferta por dor com o \
                 ticket de referência marcado como estimativa; o pedido de fechamento (próximo passo com data).\n\
                 3. Salve o roteiro na pasta do Drive do cliente com `salvar_texto_no_drive` (\"Roteiro de reunião <data>\") e registre \
                 a atividade kind \"meeting\" (key \"roteiro:{slug}:<data de hoje>\") com o link.\n\
                 4. Se faltar data de reunião, crie a tarefa \"Marcar reunião com {nome}\" (kind \"task\", due_at amanhã às 12:00).\n\
                 5. Responda com o roteiro em uma tela."
            ),
        ),
        "proposta" => (
            format!("Vega: proposta CRM {nome}"),
            format!("Rascunho da proposta comercial para {nome} no Drive, a partir das dores, da oferta e do ticket de referência."),
            format!(
                "{abertura}\
                 2. Leia no Drive as propostas que a Sintetica já mandou (`buscar_no_drive` por \"proposta\"; a FAENOL e a FENSOR têm \
                 propostas reais) e use o mesmo formato e tom.\n\
                 3. Escreva o rascunho: contexto do cliente, dores, solução por fase, entregáveis, prazos, investimento (faixa do ticket \
                 de referência, marcada \"a confirmar\"), condições e próximo passo. Nada de número inventado fora da faixa.\n\
                 4. Salve com `salvar_texto_no_drive` na pasta do cliente (\"Proposta (rascunho do Vega) <data>\") e registre a atividade \
                 kind \"proposal\" (key \"proposta:{slug}:<data de hoje>\") com o link. Não mude a etapa do negócio: quem manda a \
                 proposta é o Gabriel.\n\
                 5. Crie a tarefa \"Revisar e mandar a proposta para {nome}\" (kind \"task\", due_at em 2 dias às 12:00).\n\
                 6. Responda com o resumo da proposta e o link."
            ),
        ),
        "referencia" => (
            format!("Vega: ticket de referência {nome}"),
            format!("Revisão da faixa estimada do negócio com {nome} a partir dos contratos da casa e do mercado."),
            format!(
                "{abertura}\
                 2. Compare com os contratos da casa (`ver_crm` com os negócios ganhos e em proposta: FENSOR R$ 2.000/mês, FAENOL \
                 R$ 3.500/mês em proposta, IOCUS R$ 4.000/mês a confirmar) e com a referência de mercado da pesquisa.\n\
                 3. Grave a faixa com `gravar_negocio_crm` (`ticket_ref_min_cents`, `ticket_ref_max_cents`, `ticket_kind`); nunca \
                 mexa no `ticket_cents` combinado.\n\
                 4. Registre o motivo numa atividade kind \"vega\" (key \"referencia:{slug}:<data de hoje>\").\n\
                 5. Responda com a faixa e o porquê em três linhas."
            ),
        ),
        "decisor" => (
            format!("Vega: quem decide {nome}"),
            format!("Mapa de quem decide e de quem influencia a compra em {nome}, com fonte."),
            format!(
                "{abertura}\
                 2. Pesquise as pessoas-chave em fontes públicas (site oficial, LinkedIn público, notícias; só informação profissional) \
                 e cruze com os contatos e as conversas de WhatsApp do cliente.\n\
                 3. Grave `decision_maker` com `gravar_negocio_crm` (nome e cargo; \"[a confirmar]\" no que não conferiu) e acrescente \
                 os contatos que faltarem com `gravar_cliente` (lista inteira de `contacts`).\n\
                 4. Registre o mapa (quem decide, quem influencia, quem usa) numa atividade kind \"vega\" (key \"decisor:{slug}:<data de hoje>\").\n\
                 5. Responda com o mapa em poucas linhas."
            ),
        ),
        _ => return None,
    };
    Some(r)
}

async fn pesquisar_com_o_vega(
    State(state): State<AppState>,
    Path(id): Path<String>,
    Query(q): Filtros,
    u: Option<Extension<UsuarioDaSessao>>,
) -> Result<Json<Value>, AppError> {
    let acao = q
        .get("acao")
        .map(String::as_str)
        .filter(|a| !a.is_empty())
        .unwrap_or("pesquisa")
        .to_string();
    if !ACOES_DO_NEGOCIO.contains(&acao.as_str()) {
        return Err(AppError::ValidationFailed(format!(
            "acao_invalida: use {}",
            ACOES_DO_NEGOCIO.join(", ")
        )));
    }
    let usuario = u.map(|Extension(u)| u);
    usuarios::checar_limite_do_vega(&state.pool, usuario.as_ref()).await?;
    let crm = chamar(&state, "list_crm", json!({ "include_archived": true })).await?;
    let negocio = crm["deals"]
        .as_array()
        .and_then(|l| l.iter().find(|d| d["id"].as_str() == Some(id.as_str())))
        .cloned()
        .ok_or_else(|| AppError::NotFound(format!("Negócio '{id}' não encontrado")))?;
    let nome = negocio["client"]["name"]
        .as_str()
        .unwrap_or("o cliente")
        .to_string();
    let slug = negocio["client"]["slug"]
        .as_str()
        .unwrap_or_default()
        .to_string();
    let titulo = negocio["title"].as_str().unwrap_or_default().to_string();
    let (conversa, descricao, pedido) =
        pedido_da_acao(&acao, &nome, &titulo, &id, &slug).expect("ação validada acima");
    let thread = rotinas::abrir_conversa_pela_tela(&state, &conversa, &descricao, &pedido, usuario.as_ref()).await?;
    usuarios::atribuir_conversa(&state.pool, thread, usuario.as_ref()).await;
    registrar(
        &state,
        "human",
        if acao == "pesquisa" {
            "vega_research_deal"
        } else {
            "vega_deal_action"
        },
        &id,
        &json!({ "thread_id": thread, "acao": acao }),
    )
    .await;
    Ok(Json(
        json!({ "thread_id": thread, "acao": acao, "title": conversa }),
    ))
}

// ---------------------------------------------------------------- tela: rotinas
async fn listar_rotinas(State(state): State<AppState>) -> Result<Json<Value>, AppError> {
    Ok(Json(chamar(&state, "list_vega_routines", json!({})).await?))
}

async fn atualizar_rotina(
    State(state): State<AppState>,
    Path(slug): Path<String>,
    Json(corpo): Json<Value>,
) -> Result<Json<Value>, AppError> {
    let mut p = objeto(corpo)?;
    p.insert("slug".to_string(), json!(slug));
    let r = chamar(&state, "upsert_vega_routine", Value::Object(p.clone())).await?;
    registrar(
        &state,
        "human",
        "update_vega_routine",
        &slug,
        &Value::Object(p),
    )
    .await;
    Ok(Json(r))
}

async fn rodar_rotina(
    State(state): State<AppState>,
    Path(slug): Path<String>,
    u: Option<Extension<UsuarioDaSessao>>,
) -> Result<Json<Value>, AppError> {
    let usuario = u.map(|Extension(u)| u);
    usuarios::checar_limite_do_vega(&state.pool, usuario.as_ref()).await?;
    // a rotina vai para a fila da VPS (nunca para o Vega): o id é do pedido
    let pedido = rotinas::rodar_agora(&state, &slug).await?;
    registrar(
        &state,
        "human",
        "run_vega_routine",
        &slug,
        &json!({ "pedido_vps": pedido }),
    )
    .await;
    Ok(Json(json!({ "pedido_vps": pedido, "fila": "vps" })))
}

// ---------------------------------------------------------------- Vega (porta interna)
async fn vega_listar_clientes(
    State(state): State<AppState>,
    _s: Sessao,
    Query(q): Filtros,
) -> Result<Json<Value>, AppError> {
    Ok(Json(
        chamar(
            &state,
            "list_clients",
            filtros(&q, &["status", "q", "city", "tool"]),
        )
        .await?,
    ))
}

async fn vega_ver_cliente(
    State(state): State<AppState>,
    _s: Sessao,
    Path(slug): Path<String>,
) -> Result<Json<Value>, AppError> {
    Ok(Json(
        chamar(&state, "get_client", json!({ "slug": slug })).await?,
    ))
}

async fn vega_ver_crm(
    State(state): State<AppState>,
    _s: Sessao,
    Query(q): Filtros,
) -> Result<Json<Value>, AppError> {
    Ok(Json(
        chamar(
            &state,
            "list_crm",
            filtros(&q, &["q", "client", "city", "tool"]),
        )
        .await?,
    ))
}

async fn vega_listar_rotinas(
    State(state): State<AppState>,
    _s: Sessao,
) -> Result<Json<Value>, AppError> {
    Ok(Json(chamar(&state, "list_vega_routines", json!({})).await?))
}

/// Gravação do Vega: marca a origem e registra no audit_log.
async fn vega_gravar(
    state: &AppState,
    funcao: &'static str,
    corpo: Value,
    marcar_origem: bool,
) -> Result<Json<Value>, AppError> {
    let mut p = objeto(corpo)?;
    if marcar_origem {
        p.insert("created_by".to_string(), json!("panel_agent"));
    }
    let r = chamar(state, funcao, Value::Object(p.clone())).await?;
    if funcao == "upsert_client" {
        crate::receita::depois_de_gravar(state, &p, &r);
    }
    let alvo = r
        .get("slug")
        .or_else(|| r.get("id"))
        .and_then(Value::as_str)
        .unwrap_or_default()
        .to_string();
    registrar(state, "panel_agent", funcao, &alvo, &Value::Object(p)).await;
    Ok(Json(r))
}

async fn vega_gravar_cliente(
    State(state): State<AppState>,
    _s: Sessao,
    Json(corpo): Json<Value>,
) -> Result<Json<Value>, AppError> {
    vega_gravar(&state, "upsert_client", corpo, true).await
}

async fn vega_gravar_negocio(
    State(state): State<AppState>,
    _s: Sessao,
    Json(corpo): Json<Value>,
) -> Result<Json<Value>, AppError> {
    vega_gravar(&state, "upsert_crm_deal", corpo, true).await
}

async fn vega_gravar_atividade(
    State(state): State<AppState>,
    _s: Sessao,
    Json(corpo): Json<Value>,
) -> Result<Json<Value>, AppError> {
    vega_gravar(&state, "upsert_client_activity", corpo, true).await
}

async fn vega_gravar_rotina(
    State(state): State<AppState>,
    _s: Sessao,
    Json(corpo): Json<Value>,
) -> Result<Json<Value>, AppError> {
    vega_gravar(&state, "upsert_vega_routine", corpo, false).await
}
