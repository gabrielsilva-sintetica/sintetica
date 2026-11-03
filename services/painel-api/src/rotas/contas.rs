//! Seção Contas do painel em `/v1/painel/contas*` (só admin ou quem tem `panel_users.acesso_creditos`, como os Créditos):
//! lista as contas por tipo, o catálogo do assistente "Adicionar conta" e a execução do assistente.
//! - `GET /contas`: `painel.contas_resumo()` (estado, quem usa, crédito, gasto, vagas pendentes; nunca segredo);
//! - `GET /contas/catalogo`: os serviços que o assistente oferece (`painel.contas_catalogo`);
//! - `POST /contas/adicionar {servico, nome, campos?, segredo?, ativar?, simulado?}`: o segredo colado vai direto ao cofre
//!   (`painel.acesso_gravar`, Vault) e NUNCA segue para o Atlas; o Atlas (`/rotinas/contas/adicionar`, código sem modelo) lê o
//!   cofre, prova a conta com uma chamada real e barata, registra e audita; a resposta traz os passos;
//! - `POST /contas/{label}/testar {simulado?}`: o Atlas prova de novo uma conta que já existe;
//! - `POST /contas/{label}/estado {estado}`: marca "login feito" (active), desativa (disabled) ou volta a pendente.
//! Nenhuma rota aqui cria conta em serviço, compra ou paga nada: só guarda o que o Gabriel colou e prova que funciona.
use std::time::Duration;

use axum::{
    extract::{Path, State},
    routing::{get, post},
    Extension, Json, Router,
};
use serde::Deserialize;
use serde_json::{json, Map, Value};

use crate::{conexoes::origem, erro::AppError, usuarios::UsuarioDaSessao, AppState};

pub fn rotas() -> Router<AppState> {
    Router::new()
        .route("/contas", get(resumo))
        .route("/contas/catalogo", get(catalogo))
        .route("/contas/adicionar", post(adicionar))
        .route("/contas/{label}/testar", post(testar))
        .route("/contas/{label}/estado", post(estado))
}

/// Prazo da chamada ao Atlas: a máquina do Fly acorda (alguns segundos) e o teste da conta tem até 15 s.
const PRAZO_DO_ATLAS: Duration = Duration::from_secs(70);

/// Erro de função do banco (`raise exception 'codigo: texto'`) vira mensagem para a tela; o resto segue como erro interno.
pub fn erro_da_funcao(e: sqlx::Error) -> AppError {
    if let sqlx::Error::Database(d) = &e {
        let msg = d.message();
        let erro_de_regra = matches!(d.code().as_deref(), Some("22023") | Some("PT404"));
        if erro_de_regra {
            let texto = msg.split_once(": ").map(|(_, t)| t).unwrap_or(msg);
            return if d.code().as_deref() == Some("PT404") {
                AppError::NotFound(texto.to_string())
            } else {
                AppError::ValidationFailed(texto.to_string())
            };
        }
    }
    AppError::Database(e)
}

async fn funcao(state: &AppState, nome: &str, p: Value) -> Result<Value, AppError> {
    // `nome` é sempre uma constante deste arquivo (nunca vem do pedido)
    sqlx::query_scalar::<_, Value>(&format!("SELECT painel.{nome}($1::jsonb)"))
        .bind(p)
        .fetch_one(&state.pool)
        .await
        .map_err(erro_da_funcao)
}

async fn resumo(State(state): State<AppState>, u: Option<Extension<UsuarioDaSessao>>) -> Result<Json<Value>, AppError> {
    super::creditos::autorizar(&state, u).await?;
    Ok(Json(funcao(&state, "contas_resumo", json!({})).await?))
}

async fn catalogo(State(state): State<AppState>, u: Option<Extension<UsuarioDaSessao>>) -> Result<Json<Value>, AppError> {
    super::creditos::autorizar(&state, u).await?;
    Ok(Json(json!({ "servicos": funcao(&state, "contas_catalogo_listar", json!({})).await? })))
}

#[derive(Deserialize)]
struct Adicionar {
    servico: String,
    nome: String,
    #[serde(default)]
    campos: Map<String, Value>,
    segredo: Option<String>,
    ativar: Option<bool>,
    simulado: Option<bool>,
    notas: Option<String>,
}

#[derive(Deserialize)]
struct Testar {
    simulado: Option<bool>,
}

#[derive(Deserialize)]
struct Estado {
    estado: String,
}

/// Campos do formulário só como texto curto; o segredo nunca entra aqui.
pub fn campos_limpos(c: &Map<String, Value>) -> Result<Map<String, Value>, AppError> {
    let mut out = Map::new();
    for (k, v) in c.iter().take(20) {
        let t = match v {
            Value::String(s) => s.trim().to_string(),
            Value::Number(n) => n.to_string(),
            Value::Null => continue,
            _ => return Err(AppError::ValidationFailed(format!("O campo \"{k}\" tem de ser texto"))),
        };
        if t.is_empty() {
            continue;
        }
        if t.chars().count() > 500 {
            return Err(AppError::ValidationFailed(format!("O campo \"{k}\" tem no máximo 500 caracteres")));
        }
        if k.to_lowercase().contains("segredo") || k.to_lowercase().contains("senha") {
            return Err(AppError::ValidationFailed("O segredo vai no campo próprio, não entre os campos".into()));
        }
        out.insert(k.clone(), Value::String(t));
    }
    Ok(out)
}

/// O que se manda ao Atlas: nunca o segredo.
pub fn pedido_ao_atlas(servico: &str, nome: &str, campos: &Map<String, Value>, por: &str, ativar: bool, simulado: bool, notas: Option<&str>) -> Value {
    let mut p = json!({ "servico": servico, "nome": nome, "campos": campos, "por": por });
    if ativar {
        p["ativar"] = json!(true);
    }
    if simulado {
        p["simulado"] = json!(true);
    }
    if let Some(n) = notas.map(str::trim).filter(|n| !n.is_empty()) {
        p["notas"] = json!(n);
    }
    p
}

/// Chama o executor do Atlas (`POST {raiz}/rotinas/contas/adicionar`). Erro de rede ou configuração = `Err(motivo)`.
async fn chamar_o_atlas(state: &AppState, pedido: &Value) -> Result<Value, String> {
    let Some(url) = state.config.checagem.atlas_mcp_url.clone() else {
        return Err("A painel-api não sabe onde está o Atlas (falta ATLAS_MCP_URL no ambiente)".into());
    };
    let Some(raiz) = origem(&url) else {
        return Err("ATLAS_MCP_URL não é um endereço http".into());
    };
    let token = std::env::var("ATLAS_MCP_TOKEN").unwrap_or_default();
    if token.trim().is_empty() {
        return Err("A painel-api está sem ATLAS_MCP_TOKEN para falar com o Atlas".into());
    }
    let r = state
        .http
        .post(format!("{raiz}/rotinas/contas/adicionar"))
        .bearer_auth(token.trim())
        .timeout(PRAZO_DO_ATLAS)
        .json(pedido)
        .send()
        .await
        .map_err(|e| format!("O Atlas não respondeu ({})", if e.is_timeout() { "prazo" } else { "rede" }))?;
    let status = r.status();
    let corpo: Value = r.json().await.map_err(|_| format!("O Atlas respondeu HTTP {status} sem JSON"))?;
    if !status.is_success() {
        let m = corpo.get("erro").and_then(Value::as_str).unwrap_or("recusou o pedido");
        return Err(format!("O Atlas respondeu HTTP {status}: {m}"));
    }
    Ok(corpo)
}

fn sem_atlas(passos: Vec<Value>, motivo: String) -> Value {
    let mut p = passos;
    p.push(json!({ "passo": "atlas", "ok": false, "detalhe": motivo }));
    json!({ "ok": false, "simulado": false, "passos": p })
}

async fn adicionar(
    State(state): State<AppState>,
    u: Option<Extension<UsuarioDaSessao>>,
    Json(a): Json<Adicionar>,
) -> Result<Json<Value>, AppError> {
    let u = super::creditos::autorizar(&state, u).await?;
    let campos = campos_limpos(&a.campos)?;
    let simulado = a.simulado.unwrap_or(false);
    let segredo = a.segredo.as_deref().map(str::trim).filter(|s| !s.is_empty());
    if segredo.is_some_and(|s| s.len() > 4000) {
        return Err(AppError::ValidationFailed("O segredo passa de 4000 caracteres".into()));
    }
    // nomes do padrão (e validação do serviço e do nome) pela mesma função que o Atlas usa
    let nomes = funcao(&state, "conta_nomes", json!({ "servico": a.servico, "nome": a.nome })).await?;
    let rotulo = nomes["rotulo"].as_str().unwrap_or_default().to_string();
    let existe = nomes["existe"].as_bool().unwrap_or(false);
    if segredo.is_none() && nomes["segredo_obrigatorio"].as_bool().unwrap_or(false) && !existe && nomes["teste"].is_object() {
        return Err(AppError::ValidationFailed(format!(
            "Cole {} no formulário: ela vai para o cofre e o Atlas a prova",
            nomes["segredo_rotulo"].as_str().unwrap_or("a chave")
        )));
    }
    let mut passos: Vec<Value> = Vec::new();

    // o segredo vai do formulário ao cofre (Vault) e para por aí
    if let Some(s) = segredo {
        if simulado {
            passos.push(json!({ "passo": "cofre", "ok": true, "detalhe": "simulado: o segredo recebido não foi gravado" }));
        } else {
            let mut cofre = json!({
                "rotulo": rotulo,
                "servico": nomes["servico_nome"],
                "conta": campos.get("conta").cloned().unwrap_or_else(|| nomes["nome"].clone()),
                "usado_para": nomes["usado_para"],
                "tutorial": nomes["instrucoes"],
                "url": nomes["url_login"],
                "senha": s,
                "por": u.username,
            });
            if let Some(l) = campos.get("login") {
                cofre["login"] = l.clone();
            }
            funcao(&state, "acesso_gravar", cofre).await.map_err(|e| {
                tracing::error!("Contas: cofre recusou o acesso {rotulo}");
                e
            })?;
            passos.push(json!({ "passo": "cofre_do_painel", "ok": true, "detalhe": format!("segredo guardado no cofre ({rotulo}); não segue para o Atlas") }));
        }
    }

    let pedido = pedido_ao_atlas(&a.servico, &a.nome, &campos, &u.username, a.ativar.unwrap_or(false), simulado, a.notas.as_deref());
    match chamar_o_atlas(&state, &pedido).await {
        Ok(mut r) => {
            // junta os passos do painel aos do Atlas, na ordem em que aconteceram
            let do_atlas = r["passos"].as_array().cloned().unwrap_or_default();
            passos.extend(do_atlas);
            r["passos"] = Value::Array(passos);
            Ok(Json(r))
        }
        Err(motivo) => Ok(Json(sem_atlas(passos, motivo))),
    }
}

async fn testar(
    State(state): State<AppState>,
    u: Option<Extension<UsuarioDaSessao>>,
    Path(label): Path<String>,
    Json(t): Json<Testar>,
) -> Result<Json<Value>, AppError> {
    let u = super::creditos::autorizar(&state, u).await?;
    funcao(&state, "conta_nomes", json!({ "label": label })).await?; // 404 se a conta não existe
    let mut pedido = json!({ "label": label, "por": u.username });
    if t.simulado.unwrap_or(false) {
        pedido["simulado"] = json!(true);
    }
    match chamar_o_atlas(&state, &pedido).await {
        Ok(r) => Ok(Json(r)),
        Err(motivo) => Ok(Json(sem_atlas(vec![], motivo))),
    }
}

async fn estado(
    State(state): State<AppState>,
    u: Option<Extension<UsuarioDaSessao>>,
    Path(label): Path<String>,
    Json(e): Json<Estado>,
) -> Result<Json<Value>, AppError> {
    let u = super::creditos::autorizar(&state, u).await?;
    Ok(Json(funcao(&state, "conta_estado", json!({ "label": label, "estado": e.estado, "por": u.username })).await?))
}

#[cfg(test)]
mod testes {
    use super::*;

    #[test]
    fn o_pedido_ao_atlas_nao_leva_segredo_e_so_leva_o_que_foi_pedido() {
        let mut c = Map::new();
        c.insert("conta".into(), json!("HermesAI"));
        let p = pedido_ao_atlas("claude-api", "hermes", &c, "gabriel", false, false, None);
        assert_eq!(p, json!({ "servico": "claude-api", "nome": "hermes", "campos": { "conta": "HermesAI" }, "por": "gabriel" }));
        let s = pedido_ao_atlas("claude-api", "hermes", &c, "gabriel", true, true, Some(" nota "));
        assert_eq!(s["ativar"], json!(true));
        assert_eq!(s["simulado"], json!(true));
        assert_eq!(s["notas"], json!("nota"));
        assert!(!s.to_string().contains("segredo"));
    }

    #[test]
    fn campos_so_texto_curto_e_o_segredo_nao_entra_por_aqui() {
        let mut c = Map::new();
        c.insert("conta".into(), json!("  Fernando "));
        c.insert("credito_usd".into(), json!(500));
        c.insert("vazio".into(), json!("  "));
        let l = campos_limpos(&c).unwrap();
        assert_eq!(l.get("conta"), Some(&json!("Fernando")));
        assert_eq!(l.get("credito_usd"), Some(&json!("500")));
        assert!(!l.contains_key("vazio"));
        let mut ruim = Map::new();
        ruim.insert("segredo".into(), json!("sk-ant-xxx"));
        assert!(campos_limpos(&ruim).is_err());
        let mut longo = Map::new();
        longo.insert("conta".into(), json!("x".repeat(501)));
        assert!(campos_limpos(&longo).is_err());
        let mut objeto = Map::new();
        objeto.insert("conta".into(), json!({ "a": 1 }));
        assert!(campos_limpos(&objeto).is_err());
    }

    #[test]
    fn sem_atlas_devolve_os_passos_ja_feitos_e_o_motivo() {
        let r = sem_atlas(vec![json!({ "passo": "cofre_do_painel", "ok": true })], "O Atlas não respondeu (rede)".into());
        assert_eq!(r["ok"], json!(false));
        assert_eq!(r["passos"].as_array().unwrap().len(), 2);
        assert_eq!(r["passos"][1]["passo"], json!("atlas"));
    }
}
