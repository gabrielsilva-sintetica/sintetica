//! Quem está usando o painel: identifica o usuário de cada chamada pelo cookie `painel_session`, marca a sessão como
//! vista (usuários ativos), grava cada ação em `user_activity` com uma frase legível (auditoria do Gabriel) e aplica o
//! teto de gasto do Vega por usuário (`panel_users.vega_limit_*`).
//!
//! A camada `registrar` fica em volta de `/v1/painel/*`. Leituras (GET) só atualizam o "visto por último"; escritas
//! (POST, PATCH, PUT, DELETE) viram uma linha de auditoria, com o corpo resumido e sem segredo.
use axum::{
    body::{to_bytes, Body},
    extract::{Request, State},
    http::{header, HeaderMap, Method},
    middleware::Next,
    response::{IntoResponse, Response},
};
use serde_json::{json, Map, Value};
use sqlx::{PgPool, Row};
use std::time::Instant;
use uuid::Uuid;

use crate::{
    auth::{hash_token_sha256, COOKIE_SESSION_NAME},
    erro::AppError,
    sugestoes::texto_do_pedido,
    AppState,
};

/// Usuário da chamada (posto nas extensões da requisição pela camada `registrar`).
#[derive(Clone, Debug)]
pub struct UsuarioDaSessao {
    pub id: Uuid,
    pub username: String,
    pub role: String,
    /// Foco do usuário no painel (`crm` = o Bruno: CRM e comercial). Sem foco, o painel inteiro.
    pub focus: Option<String>,
}

impl UsuarioDaSessao {
    pub fn admin(&self) -> bool {
        self.role == "admin"
    }

    /// Linha de contexto que vai ao Vega antes do pedido de quem tem foco.
    pub fn foco_para_o_vega(&self) -> Option<String> {
        match self.focus.as_deref() {
            Some("crm") => Some(format!(
                "Quem escreve é {}, sócio da Sintetica, com foco em CRM e comercial: priorize clientes, prospects, a esteira do CRM,                  propostas e próximos passos de venda. Responda direto e sem jargão técnico.",
                self.username
            )),
            _ => None,
        }
    }
}

/// Valor do cookie `painel_session` (o BFF repassa só ele à API).
pub fn token_do_cookie(h: &HeaderMap) -> Option<String> {
    h.get(header::COOKIE)
        .and_then(|v| v.to_str().ok())
        .and_then(|c| {
            c.split(';')
                .map(str::trim)
                .find_map(|p| p.strip_prefix(&format!("{COOKIE_SESSION_NAME}=")))
        })
        .filter(|t| !t.is_empty())
        .map(String::from)
}

pub(crate) async fn usuario_da_sessao(pool: &PgPool, sessao: &str) -> Option<UsuarioDaSessao> {
    let r = sqlx::query(
        r#"
        SELECT u.id, u.username, u.role, u.focus FROM painel.panel_sessions s
          JOIN painel.panel_users u ON u.id = s.user_id
         WHERE s.id = $1 AND s.expires_at > now()
        "#,
    )
    .bind(sessao)
    .fetch_optional(pool)
    .await
    .ok()??;
    Some(UsuarioDaSessao {
        id: r.get("id"),
        username: r.get("username"),
        role: r.get("role"),
        focus: r.get("focus"),
    })
}

const CORPO_MAXIMO: usize = 2 * 1024 * 1024;

/// Camada de `/v1/painel/*`: identifica, marca como visto e registra as escritas.
pub async fn registrar(State(state): State<AppState>, mut req: Request, next: Next) -> Response {
    let inicio = Instant::now();
    let metodo = req.method().clone();
    let caminho = req
        .uri()
        .path()
        .trim_start_matches("/v1/painel")
        .to_string();
    let sessao = token_do_cookie(req.headers()).map(|t| hash_token_sha256(&t));
    let usuario = match &sessao {
        Some(s) => usuario_da_sessao(&state.pool, s).await,
        None => None,
    };
    if let (Some(u), Some(s)) = (&usuario, &sessao) {
        req.extensions_mut().insert(u.clone());
        // Uma escrita por sessão a cada 30 s basta para "online agora".
        sqlx::query("UPDATE painel.panel_sessions SET last_seen_at = now() WHERE id = $1 AND (last_seen_at IS NULL OR last_seen_at < now() - interval '30 seconds')")
            .bind(s)
            .execute(&state.pool)
            .await
            .ok();
    }
    let escrita = matches!(metodo, Method::POST | Method::PATCH | Method::PUT | Method::DELETE);
    if !escrita {
        return next.run(req).await;
    }
    let (partes, corpo) = req.into_parts();
    let bytes = match to_bytes(corpo, CORPO_MAXIMO).await {
        Ok(b) => b,
        Err(_) => {
            return AppError::ValidationFailed("Corpo grande demais".into()).into_response();
        }
    };
    let json_do_corpo: Value = if bytes.len() <= 64 * 1024 {
        serde_json::from_slice(&bytes).unwrap_or(Value::Null)
    } else {
        Value::Null
    };
    let resposta = next.run(Request::from_parts(partes, Body::from(bytes))).await;
    let status = resposta.status().as_u16();
    let (kind, summary) = resumo_da_acao(metodo.as_str(), &caminho, &json_do_corpo, status);
    let username = usuario
        .as_ref()
        .map(|u| u.username.clone())
        .or_else(|| json_do_corpo.get("username").and_then(Value::as_str).map(String::from));
    let user_id = usuario.as_ref().map(|u| u.id);
    let dados = dados_sem_segredo(&caminho, &json_do_corpo);
    let duracao = inicio.elapsed().as_millis().min(i32::MAX as u128) as i32;
    let pool = state.pool.clone();
    tokio::spawn(async move {
        sqlx::query(
            r#"
            INSERT INTO painel.user_activity (user_id, username, kind, summary, method, path, status, duration_ms, data)
            VALUES (coalesce($1, (SELECT id FROM painel.panel_users WHERE username = $2)), $2, $3, $4, $5, $6, $7, $8, $9)
            "#,
        )
        .bind(user_id)
        .bind(username)
        .bind(kind)
        .bind(summary)
        .bind(metodo.as_str())
        .bind(&caminho)
        .bind(status as i16)
        .bind(duracao)
        .bind(dados)
        .execute(&pool)
        .await
        .ok();
    });
    resposta
}

/// Corpo que vai para a auditoria: sem senha, chave ou token; textos cortados; no login só o usuário.
pub fn dados_sem_segredo(caminho: &str, corpo: &Value) -> Value {
    fn limpar(v: &Value, fundo: usize) -> Value {
        match v {
            Value::Object(m) => {
                let mut out = Map::new();
                for (k, x) in m.iter().take(30) {
                    let chave = k.to_lowercase();
                    let segredo = ["password", "senha", "token", "secret", "segredo", "key", "chave", "credential"]
                        .iter()
                        .any(|s| chave.contains(s));
                    out.insert(k.clone(), if segredo { json!("•••") } else if fundo >= 3 { json!("…") } else { limpar(x, fundo + 1) });
                }
                Value::Object(out)
            }
            Value::Array(a) => Value::Array(a.iter().take(10).map(|x| limpar(x, fundo + 1)).collect()),
            Value::String(s) if s.chars().count() > 400 => json!(format!("{}…", s.chars().take(400).collect::<String>())),
            outro => outro.clone(),
        }
    }
    if caminho.starts_with("/auth/") {
        return json!({ "username": corpo.get("username").cloned().unwrap_or(Value::Null) });
    }
    match corpo {
        Value::Object(_) => limpar(corpo, 0),
        Value::Null => json!({}),
        outro => json!({ "corpo": limpar(outro, 1) }),
    }
}

fn texto_curto(v: &Value, campo: &str, max: usize) -> Option<String> {
    let t = v.get(campo)?.as_str()?.trim();
    if t.is_empty() {
        return None;
    }
    let t: String = t.chars().take(max).collect();
    Some(t)
}

fn etapa(e: &str) -> &str {
    match e {
        "inbound" => "Entrada",
        "contacted" => "Em contato",
        "follow_up" => "Follow-up",
        "proposal" => "Em proposta",
        "closed" => "Fechado",
        "backlog" => "Backlog",
        "ready" => "Pronta",
        "running" => "Em execução",
        "blocked" => "Bloqueada",
        "review" => "Em revisão",
        "done" => "Concluída",
        "failed" => "Falhou",
        "canceled" => "Cancelada",
        outra => outra,
    }
}

/// Tipo e frase legível de uma escrita no painel (exportada para teste). `caminho` é relativo a `/v1/painel`.
pub fn resumo_da_acao(metodo: &str, caminho: &str, corpo: &Value, status: u16) -> (&'static str, String) {
    let s: Vec<&str> = caminho.trim_matches('/').split('/').collect();
    let falhou = status >= 400;
    let (kind, frase): (&'static str, String) = match (metodo, s.as_slice()) {
        ("POST", ["auth", "login"]) if status == 401 => ("acesso", "Tentou entrar e errou a senha".into()),
        ("POST", ["auth", "login"]) => ("acesso", "Entrou no painel".into()),
        ("POST", ["auth", "logout"]) => ("acesso", "Saiu do painel".into()),
        ("POST", ["me", "visit"]) => (
            "telas",
            format!("Abriu {}", texto_curto(corpo, "tela", 80).or_else(|| texto_curto(corpo, "path", 120)).unwrap_or_else(|| "uma tela".into())),
        ),
        ("POST", ["chat", "threads"]) => (
            "vega",
            match texto_curto(corpo, "project", 60) {
                Some(p) => format!("Abriu uma conversa com o Vega sobre {p}"),
                None => "Abriu uma conversa com o Vega".into(),
            },
        ),
        ("POST", ["chat", "threads", _, "messages"]) => {
            let pedido = corpo
                .get("text")
                .and_then(texto_do_pedido)
                .map(|t| t.chars().take(160).collect::<String>())
                .unwrap_or_default();
            let bloqueado = if status == 429 { " (barrado pelo limite do Vega)" } else { "" };
            ("vega", format!("Escreveu ao Vega: “{pedido}”{bloqueado}"))
        }
        ("POST", ["chat", "actions", _, "approve"]) => ("vega", "Aprovou uma ação do Vega".into()),
        ("POST", ["chat", "actions", _, "reject"]) => ("vega", "Recusou uma ação do Vega".into()),
        ("POST", ["tasks"]) => ("tarefas", format!("Criou a tarefa “{}”", texto_curto(corpo, "title", 120).unwrap_or_default())),
        ("PATCH", ["tasks", _]) => ("tarefas", "Editou uma tarefa".into()),
        ("POST", ["tasks", _, "move"]) => (
            "tarefas",
            format!("Moveu uma tarefa para {}", etapa(corpo.get("status").and_then(Value::as_str).unwrap_or("outra coluna"))),
        ),
        ("POST", ["projects"]) => ("tarefas", format!("Criou o projeto “{}”", texto_curto(corpo, "name", 120).unwrap_or_default())),
        ("PATCH", ["projects", p]) => ("tarefas", format!("Editou o projeto {p}")),
        ("POST", ["demands"]) => ("tarefas", format!("Criou a demanda “{}”", texto_curto(corpo, "title", 120).unwrap_or_default())),
        ("PATCH", ["demands", _]) => ("tarefas", "Editou uma demanda".into()),
        ("POST", ["packets"]) => ("agentes", "Criou um packet".into()),
        ("POST", ["packets", c, "dispatch"]) => ("agentes", format!("Despachou o packet {c}")),
        ("POST", ["packets", c, "send"]) => (
            "agentes",
            format!(
                "Mandou o packet {c} para o {}",
                match corpo.get("to").and_then(Value::as_str) {
                    Some("colab") => "Colab",
                    _ => "Cursor",
                }
            ),
        ),
        ("POST", ["commands"]) => (
            "agentes",
            format!(
                "Mandou um comando ({}) para {}",
                corpo.get("kind").and_then(Value::as_str).unwrap_or("?"),
                corpo.get("target_agent_slug").and_then(Value::as_str).unwrap_or("um agente")
            ),
        ),
        ("POST", ["commands", _, "confirm"]) => ("agentes", "Confirmou um comando".into()),
        ("POST", ["commands", _, "cancel"]) => ("agentes", "Cancelou um comando".into()),
        ("PATCH", ["accounts", l]) => ("agentes", format!("Editou a conta {l}")),
        ("POST", ["connections"]) => ("conexoes", format!("Criou a conexão {}", texto_curto(corpo, "slug", 60).unwrap_or_default())),
        ("PATCH", ["connections", c]) => ("conexoes", format!("Editou a conexão {c}")),
        ("POST", ["connections", c, "check"]) => ("conexoes", format!("Verificou a conexão {c}")),
        ("POST", ["clients"]) => ("clientes", format!("Criou o cliente “{}”", texto_curto(corpo, "name", 120).unwrap_or_default())),
        ("PATCH", ["clients", c]) => ("clientes", format!("Editou o cliente {c}")),
        ("POST", ["clients", c, "activities"]) => ("clientes", format!("Registrou uma atividade em {c}")),
        ("POST", ["clients", c, "vega"]) => ("vega", format!("Pediu ao Vega para atualizar {c}")),
        ("PATCH", ["activities", _]) => ("clientes", "Editou uma atividade de cliente".into()),
        ("POST", ["crm", "deals"]) => ("crm", format!("Criou o negócio “{}”", texto_curto(corpo, "title", 120).unwrap_or_default())),
        ("PATCH", ["crm", "deals", _]) => ("crm", "Editou um negócio do CRM".into()),
        ("POST", ["crm", "deals", _, "move"]) => (
            "crm",
            format!("Moveu um negócio para {}", etapa(corpo.get("stage").and_then(Value::as_str).unwrap_or("outra etapa"))),
        ),
        ("POST", ["crm", "deals", _, "vega"]) => ("vega", "Pediu ao Vega para pesquisar um negócio".into()),
        ("PATCH", ["routines", r]) => ("vega", format!("Ajustou a rotina {r}")),
        ("POST", ["routines", r, "run"]) => ("vega", format!("Rodou a rotina {r} agora")),
        ("PATCH", ["admin", "users", _]) => ("acesso", "Mudou o limite do Vega de um usuário".into()),
        _ => ("outros", format!("{metodo} {caminho}")),
    };
    if falhou && status != 401 && status != 429 {
        (kind, format!("{frase} (falhou: {status})"))
    } else {
        (kind, frase)
    }
}

// ---------------------------------------------------------------- teto do Vega

/// Gasto do Vega de um usuário hoje e no mês (fuso de Brasília): turnos que começaram por um pedido dele, e as conversas
/// sem mensagem da pessoa que são dele (a do Atlas, que ganha o dono pela rota interna `threads/{id}/dono`).
pub async fn gasto_do_vega(pool: &PgPool, user_id: Uuid) -> Result<(f64, f64), AppError> {
    let r = sqlx::query(
        r#"
        WITH inicio AS (
          SELECT (date_trunc('day', now() AT TIME ZONE 'America/Sao_Paulo') AT TIME ZONE 'America/Sao_Paulo') AS dia,
                 (date_trunc('month', now() AT TIME ZONE 'America/Sao_Paulo') AT TIME ZONE 'America/Sao_Paulo') AS mes
        )
        SELECT coalesce(sum(u.cost_usd) FILTER (WHERE u.created_at >= (SELECT dia FROM inicio)), 0)::float8 AS dia,
               coalesce(sum(u.cost_usd), 0)::float8 AS mes
          FROM painel.llm_usage u
          JOIN painel.chat_threads th ON th.id = u.thread_id
          LEFT JOIN LATERAL (
            SELECT m.user_id FROM painel.chat_messages m
             WHERE m.thread_id = u.thread_id AND m.role = 'user' AND m.created_at <= u.created_at
             ORDER BY m.created_at DESC LIMIT 1
          ) quem ON true
         -- conversa sem mensagem da pessoa (a do Atlas, aberta por um agente gerenciado) conta para o dono da conversa
         WHERE coalesce(quem.user_id, th.user_id) = $1 AND u.created_at >= (SELECT mes FROM inicio)
        "#,
    )
    .bind(user_id)
    .fetch_one(pool)
    .await?;
    Ok((r.get("dia"), r.get("mes")))
}

/// Antes de cada turno do Vega pedido por um usuário com teto: passou do teto do dia ou do mês, recusa com 429.
pub async fn checar_limite_do_vega(pool: &PgPool, usuario: Option<&UsuarioDaSessao>) -> Result<(), AppError> {
    let Some(u) = usuario else { return Ok(()) };
    let limites = sqlx::query(
        "SELECT vega_limit_day_usd::float8 AS dia, vega_limit_month_usd::float8 AS mes FROM painel.panel_users WHERE id = $1",
    )
    .bind(u.id)
    .fetch_optional(pool)
    .await?;
    let Some(l) = limites else { return Ok(()) };
    let (teto_dia, teto_mes): (Option<f64>, Option<f64>) = (l.get("dia"), l.get("mes"));
    if teto_dia.is_none() && teto_mes.is_none() {
        return Ok(());
    }
    let (dia, mes) = gasto_do_vega(pool, u.id).await?;
    if let Some(t) = teto_dia.filter(|t| dia >= *t) {
        return Err(AppError::RateLimited {
            message: format!(
                "Limite diário do Vega atingido: US$ {dia:.2} de US$ {t:.2} hoje. Volta amanhã, ou o Gabriel aumenta o limite em Auditoria."
            ),
            retry_after_secs: 3600,
        });
    }
    if let Some(t) = teto_mes.filter(|t| mes >= *t) {
        return Err(AppError::RateLimited {
            message: format!(
                "Limite mensal do Vega atingido: US$ {mes:.2} de US$ {t:.2} neste mês. O Gabriel pode aumentar o limite em Auditoria."
            ),
            retry_after_secs: 86_400,
        });
    }
    Ok(())
}

/// Marca uma conversa aberta por um botão (Atualizar com o Vega, rodar rotina) como do usuário que clicou.
pub async fn atribuir_conversa(pool: &PgPool, thread_id: Uuid, usuario: Option<&UsuarioDaSessao>) {
    let Some(u) = usuario else { return };
    sqlx::query("UPDATE painel.chat_threads SET user_id = $2 WHERE id = $1")
        .bind(thread_id)
        .bind(u.id)
        .execute(pool)
        .await
        .ok();
    sqlx::query("UPDATE painel.chat_messages SET user_id = $2 WHERE thread_id = $1 AND role = 'user' AND user_id IS NULL")
        .bind(thread_id)
        .bind(u.id)
        .execute(pool)
        .await
        .ok();
}

#[cfg(test)]
mod testes {
    use super::*;

    #[test]
    fn frases_da_auditoria() {
        assert_eq!(resumo_da_acao("POST", "/auth/login", &json!({}), 200), ("acesso", "Entrou no painel".into()));
        assert_eq!(resumo_da_acao("POST", "/auth/login", &json!({}), 401).1, "Tentou entrar e errou a senha");
        let msg = json!({ "text": "[Contexto do painel] Tela: CRM.\n\nRevise a FAENOL" });
        assert_eq!(resumo_da_acao("POST", "/chat/threads/abc/messages", &msg, 200), ("vega", "Escreveu ao Vega: “Revise a FAENOL”".into()));
        assert!(resumo_da_acao("POST", "/chat/threads/abc/messages", &msg, 429).1.ends_with("(barrado pelo limite do Vega)"));
        assert_eq!(resumo_da_acao("POST", "/crm/deals/x/move", &json!({ "stage": "proposal" }), 200).1, "Moveu um negócio para Em proposta");
        assert_eq!(resumo_da_acao("POST", "/packets/PKT-1/send", &json!({ "to": "colab" }), 200).1, "Mandou o packet PKT-1 para o Colab");
        assert_eq!(resumo_da_acao("POST", "/me/visit", &json!({ "tela": "CRM" }), 204), ("telas", "Abriu CRM".into()));
        assert_eq!(resumo_da_acao("PATCH", "/tasks/1", &json!({}), 500).1, "Editou uma tarefa (falhou: 500)");
        assert_eq!(resumo_da_acao("DELETE", "/x/y", &json!({}), 200), ("outros", "DELETE /x/y".into()));
    }

    #[test]
    fn auditoria_nunca_guarda_segredo() {
        let d = dados_sem_segredo("/connections", &json!({ "slug": "github", "token": "ghp_x", "config": { "api_key": "k" } }));
        assert_eq!(d["token"], "•••");
        assert_eq!(d["config"]["api_key"], "•••");
        assert_eq!(d["slug"], "github");
        let l = dados_sem_segredo("/auth/login", &json!({ "username": "gabriel", "password": "x" }));
        assert_eq!(l, json!({ "username": "gabriel" }));
    }

    #[test]
    fn le_o_cookie_da_sessao() {
        let mut h = HeaderMap::new();
        h.insert(header::COOKIE, "a=1; painel_session=abc; b=2".parse().unwrap());
        assert_eq!(token_do_cookie(&h).as_deref(), Some("abc"));
    }
}
