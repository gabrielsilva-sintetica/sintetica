//! Spider (MET): o Especialista que vigia a teia dos agentes, conserta o estado preso por código e chama IA só no que o código
//! não resolve. O trabalho de verdade mora em SQL (`painel.spider_ciclo`, `saude_varredura`, `saude_consertar`,
//! `ritual_*`, `despachar_sugestao`, `lotacao`; migrations `...300000`, `...300500` e `...320000`); aqui ficam:
//! - o **agendador**: a cada 15 min roda `spider_ciclo` (consertos por código, casos, histórico) e, quando há caso que
//!   repetiu e pede IA, abre UMA conversa "Spider: ..." do Vega (Sonnet, esforço médio, mesma BASE: o Spider é o Vega
//!   vestido, a persona vai na mensagem e nunca no system). `PAINEL_SPIDER=off` desliga o agendador;
//! - as **rotas** da tela em `/v1/painel/spider/*` (orientações do Gabriel, saúde, casos, relatório, consertar, ciclo, rituais, lotação, despachar).
use std::{collections::HashMap, time::Duration};

use axum::{
    extract::{Query, State},
    routing::{get, post},
    Json, Router,
};
use serde_json::{json, Value};

use crate::{erro::AppError, rotas::interno_colecoes::chamar, AppState};

/// Intervalo do ciclo.
const CICLO: Duration = Duration::from_secs(15 * 60);
/// Entre dois ciclos acordados por mudança (erro ou execução nova) passa pelo menos isto.
const MINIMO_ENTRE_CICLOS: Duration = Duration::from_secs(5 * 60);

/// Acorda o agendador fora do relógio: erro registrado ou execução nova (decisão do Gabriel, 03/11: o Spider roda em todo
/// processo, só enquanto há tarefa rodando, e volta quando há tarefa nova ou erro).
static ACORDAR: tokio::sync::Notify = tokio::sync::Notify::const_new();

pub fn acordar_spider() {
    ACORDAR.notify_one();
}

/// Há tarefa rodando? Registro permanente em andamento, execução aberta ou pedido da fila da VPS rodando ou na fila.
pub async fn ha_tarefa_rodando(pool: &sqlx::PgPool) -> bool {
    sqlx::query_scalar::<_, bool>(
        r#"
        SELECT EXISTS (SELECT 1 FROM painel.registro_tarefas WHERE estado = 'em_andamento')
            OR EXISTS (SELECT 1 FROM painel.runs WHERE ended_at IS NULL AND state <> 'finished'
                         AND last_event_at > now() - interval '6 hours')
            OR EXISTS (SELECT 1 FROM painel.vps_pedidos WHERE estado IN ('fila', 'rodando'))
        "#,
    )
    .fetch_one(pool)
    .await
    // sem resposta do banco, é mais seguro rodar o ciclo do que ficar parado
    .unwrap_or(true)
}

pub fn iniciar_agendador(state: AppState) {
    let desligado = std::env::var("PAINEL_SPIDER")
        .map(|v| v.eq_ignore_ascii_case("off"))
        .unwrap_or(false);
    if desligado {
        tracing::info!("agendador do Spider desligado (PAINEL_SPIDER=off)");
        return;
    }
    tokio::spawn(async move {
        // dá tempo de a API e o agente subirem; depois, um ciclo a cada 15 min enquanto há tarefa rodando
        tokio::time::sleep(Duration::from_secs(120)).await;
        let mut relogio = tokio::time::interval(CICLO);
        let mut ultimo = tokio::time::Instant::now() - MINIMO_ENTRE_CICLOS;
        loop {
            let por_mudanca = tokio::select! {
                _ = relogio.tick() => false,
                _ = ACORDAR.notified() => true,
            };
            if por_mudanca && ultimo.elapsed() < MINIMO_ENTRE_CICLOS {
                continue;
            }
            if !por_mudanca && !ha_tarefa_rodando(&state.pool).await {
                tracing::debug!("Spider em repouso: nenhuma tarefa rodando");
                continue;
            }
            ultimo = tokio::time::Instant::now();
            if let Err(e) = rodar_ciclo(&state).await {
                tracing::warn!("ciclo do Spider: {e}");
            }
        }
    });
    tracing::info!("agendador do Spider ligado (15 min enquanto há tarefa rodando; acorda com erro ou execução nova)");
}

/// Um ciclo: SQL faz o trabalho; se houver caso para IA e o agente estiver configurado, abre a conversa. Devolve o resumo.
pub async fn rodar_ciclo(state: &AppState) -> Result<Value, AppError> {
    // orientações do Gabriel: lê as respostas, varre os detectores e pergunta o que venceu (os desvios entram na varredura abaixo)
    if let Err(e) = chamar(state, "orientacoes_ciclo", json!({})).await {
        tracing::warn!("orientações do Gabriel: {e}");
    }
    let r = chamar(state, "spider_ciclo", json!({})).await?;
    let casos = r["casos_para_ia"].as_array().cloned().unwrap_or_default();
    // Caso que o código não resolve vai para a fila da VPS (Claude Code na assinatura, custo 0), nunca para o chat do
    // Vega na API (Gabriel, 31/10: conversa do Vega para coisa de máquina gasta crédito à toa).
    let mut pedido_id = Value::Null;
    if !casos.is_empty() {
        let titulo = titulo_da_conversa(&casos);
        let chaves: Vec<&str> = casos.iter().filter_map(|c| c["chave"].as_str()).collect();
        let pedido = json!({
            "agente": "spider", "titulo": titulo, "prompt": montar_pedido(&casos), "repo": "sintetica",
            "pedido_por": "spider", "ref": { "tipo": "plano", "frente": "spider:casos", "chaves": chaves },
        });
        match crate::rotas::vps::enfileirar(state, pedido).await {
            Ok(v) => {
                chamar(state, "spider_caso_abrir", json!({ "chaves": chaves, "thread_id": "" })).await?;
                pedido_id = v["id"].clone();
                tracing::info!("Spider pôs {} caso(s) na fila da VPS (pedido {})", casos.len(), pedido_id);
            }
            Err(e) => tracing::warn!("Spider não conseguiu pôr os casos na fila da VPS: {e}"),
        }
    }
    Ok(json!({
        "resumo": r["resumo"], "consertos": r["consertos"], "casos_abertos": r["casos_abertos"],
        "casos_para_ia": casos.len(), "pedido_vps": pedido_id,
    }))
}

/// "Spider: <primeiro achado>" (e quantos mais), curto: o título é o que o Gabriel lê (R12).
pub fn titulo_da_conversa(casos: &[Value]) -> String {
    let primeiro = casos
        .first()
        .map(|c| {
            let nome = c["check"].as_str().unwrap_or("achado").replace('_', " ");
            match c["alvo"].as_str().filter(|a| !a.is_empty()) {
                Some(a) => format!("{nome} ({a})"),
                None => nome,
            }
        })
        .unwrap_or_else(|| "achado".into());
    let curto: String = primeiro.chars().take(60).collect();
    if casos.len() > 1 {
        format!("Spider: {curto} e mais {}", casos.len() - 1)
    } else {
        format!("Spider: {curto}")
    }
}

/// A mensagem da conversa (`agentes/spider/prompts/pedido-de-conserto.md`): persona, os casos e como trabalhar.
pub fn montar_pedido(casos: &[Value]) -> String {
    let mut linhas = String::new();
    for c in casos {
        linhas.push_str(&format!(
            "- {} ({}) em {}: {}. Apareceu em {} varreduras seguidas desde {}. Conserto indicado: {}.\n",
            c["check"].as_str().unwrap_or("?"),
            c["gravidade"].as_str().unwrap_or("?"),
            c["alvo"].as_str().unwrap_or("-"),
            c["detalhe"].as_str().unwrap_or(""),
            c["repeticoes"].as_i64().unwrap_or(0),
            c["primeira_vez"].as_str().unwrap_or("?"),
            c["conserto"].as_str().unwrap_or("?"),
        ));
    }
    format!(
        "Você é o SPIDER, o especialista em debugging, eficiência e rituais de sessão da frota da Sintetica. A varredura de código \
já rodou, aplicou os consertos por código que existem e não resolveu sozinha os achados abaixo. Seu trabalho: achar a causa, \
consertar o que for possível e deixar escrito.\n\nACHADOS\n{linhas}\nCOMO TRABALHAR\n\
1. Você roda no Claude Code da VPS. Comece pelo que o banco mostra (`node agentes/grokbot/cli/bin/a2a.js spider casos`, \
`a2a frota`, `a2a metricas`, ou `psql` com `~/.sintetica/vps-db-direta.env`), pelos logs (`journalctl --user -u <serviço>`) e \
pelo playbook `agentes/spider/TREINAMENTO.md`; só depois leia o repositório.\n\
2. Estado preso se conserta por código; o que pede decisão, diga em uma linha a quem decidir.\n\
3. Para escolher quem executa um conserto, use o Manual de Bordo. Toda conta aceita muitas sessões: agente novo = chat novo na \
mesma conta, com worktree e branch próprias quando for código, uma por frente, todas ao mesmo tempo.\n\
4. Se não conseguir executar algo, avise o Gabriel na hora com o código, onde rodar e para que serve.\n\
5. Termine com: causa, o que foi feito, o que ficou, e UMA linha para acrescentar em `agentes/spider/TREINAMENTO.md` \
(sintoma, causa, checagem, conserto)."
    )
}

// ---------------------------------------------------------------- rotas da tela
pub fn rotas() -> Router<AppState> {
    Router::new()
        .route("/spider/saude", get(saude))
        .route("/spider/casos", get(casos))
        .route("/spider/execucoes", get(execucoes))
        .route("/spider/reorganizado", get(reorganizado))
        .route("/spider/relatorio", get(relatorio))
        .route("/spider/consertar", post(consertar))
        .route("/spider/ciclo", post(ciclo))
        .route("/spider/rituais", get(rituais))
        .route("/spider/lotacao", get(lotacao))
        .route("/spider/despachar", post(despachar))
        .route("/spider/orientacoes", get(orientacoes).post(gravar_orientacao))
        .route("/spider/orientacoes/candidatas", get(orientacoes_candidatas))
}

fn inteiro(q: &HashMap<String, String>, chave: &str, padrao: i32, min: i32, max: i32) -> Result<i32, AppError> {
    match q.get(chave).map(|s| s.trim()).filter(|s| !s.is_empty()) {
        None => Ok(padrao),
        Some(v) => v.parse::<i32>().ok().filter(|n| (min..=max).contains(n)).ok_or_else(|| {
            AppError::ValidationFailed(format!("'{chave}' deve ser um inteiro de {min} a {max}"))
        }),
    }
}

async fn saude(State(state): State<AppState>) -> Result<Json<Value>, AppError> {
    let v: Value = sqlx::query_scalar("SELECT painel.saude_varredura()").fetch_one(&state.pool).await?;
    Ok(Json(v))
}

async fn casos(State(state): State<AppState>, Query(q): Query<HashMap<String, String>>) -> Result<Json<Value>, AppError> {
    let mut p = serde_json::Map::new();
    if let Some(e) = q.get("estado").filter(|e| ["aberto", "em_ia", "resolvido"].contains(&e.as_str())) {
        p.insert("estado".into(), json!(e));
    }
    Ok(Json(chamar(&state, "spider_casos", Value::Object(p)).await?))
}

/// As últimas execuções do Spider (`painel.spider_execucoes`: caça, conserto, revisão, gerenciado): o log que a aranha mostra.
/// `?limite=40` (1 a 200); o detalhe sai cortado em 400 caracteres.
async fn execucoes(State(state): State<AppState>, Query(q): Query<HashMap<String, String>>) -> Result<Json<Value>, AppError> {
    let limite = inteiro(&q, "limite", 40, 1, 200)?;
    let v: Value = sqlx::query_scalar(
        "SELECT coalesce(jsonb_agg(to_jsonb(x) ORDER BY x.inicio DESC), '[]'::jsonb) FROM (           SELECT id, tipo, achado, alvo, branch, inicio, duracao_ms, modelo, resultado, left(detalhe, 400) AS detalhe, sessao            FROM painel.spider_execucoes ORDER BY inicio DESC LIMIT $1) x",
    )
    .bind(limite as i64)
    .fetch_one(&state.pool)
    .await?;
    Ok(Json(v))
}

/// O que foi reorganizado (troca de contas, registro de tarefas, custo por conta), só leitura, para as visualizações (galáxia,
/// Universo, mapa do Spider): `contas` = `painel.contas_ativas` (quem está ativo em cada camada/provider e por quê),
/// `tarefas` = as tarefas abertas do `painel.registro_tarefas` (até 100) e `custos` = `painel.llm_usage` por conta nos
/// últimos 7 dias (chamadas, US$ e a última chamada). Tudo vem direto das tabelas; nada é calculado aqui.
async fn reorganizado(State(state): State<AppState>) -> Result<Json<Value>, AppError> {
    let v: Value = sqlx::query_scalar(
        "SELECT jsonb_build_object(           'contas', coalesce((SELECT jsonb_agg(to_jsonb(c) ORDER BY c.camada, c.provider) FROM painel.contas_ativas c), '[]'::jsonb),           'tarefas', coalesce((SELECT jsonb_agg(to_jsonb(t)) FROM (SELECT id, projeto, titulo, estado, camada, agente_slug, maquina, conta_label, grupo, left(ultimo_ponto, 240) AS ultimo_ponto, atualizado_em FROM painel.registro_tarefas WHERE finalizada_em IS NULL ORDER BY atualizado_em DESC LIMIT 100) t), '[]'::jsonb),           'custos', coalesce((SELECT jsonb_agg(to_jsonb(u)) FROM (SELECT coalesce(conta, 'sem conta') AS conta, count(*)::int AS chamadas, round(sum(cost_usd)::numeric, 4) AS custo_usd, max(created_at) AS ultima FROM painel.llm_usage WHERE created_at > now() - interval '7 days' GROUP BY 1 ORDER BY 3 DESC) u), '[]'::jsonb))",
    )
    .fetch_one(&state.pool)
    .await?;
    Ok(Json(v))
}

async fn relatorio(State(state): State<AppState>, Query(q): Query<HashMap<String, String>>) -> Result<Json<Value>, AppError> {
    let dias = inteiro(&q, "dias", 7, 1, 90)?;
    let v: Value = sqlx::query_scalar("SELECT painel.eficiencia_relatorio($1)")
        .bind(dias)
        .fetch_one(&state.pool)
        .await?;
    Ok(Json(v))
}

async fn consertar(State(state): State<AppState>, Json(corpo): Json<Value>) -> Result<Json<Value>, AppError> {
    Ok(Json(chamar(&state, "saude_consertar", corpo).await?))
}

async fn ciclo(State(state): State<AppState>) -> Result<Json<Value>, AppError> {
    Ok(Json(rodar_ciclo(&state).await?))
}

async fn rituais(State(state): State<AppState>) -> Result<Json<Value>, AppError> {
    Ok(Json(chamar(&state, "ritual_lista", json!({})).await?))
}

async fn lotacao(State(state): State<AppState>) -> Result<Json<Value>, AppError> {
    Ok(Json(chamar(&state, "lotacao", json!({})).await?))
}

async fn despachar(State(state): State<AppState>, Json(corpo): Json<Value>) -> Result<Json<Value>, AppError> {
    Ok(Json(chamar(&state, "despachar_sugestao", corpo).await?))
}

async fn orientacoes(State(state): State<AppState>) -> Result<Json<Value>, AppError> {
    Ok(Json(chamar(&state, "orientacao_listar", json!({})).await?))
}

async fn gravar_orientacao(State(state): State<AppState>, Json(corpo): Json<Value>) -> Result<Json<Value>, AppError> {
    Ok(Json(chamar(&state, "orientacao_gravar", corpo).await?))
}

async fn orientacoes_candidatas(State(state): State<AppState>) -> Result<Json<Value>, AppError> {
    Ok(Json(chamar(&state, "orientacao_candidatas", json!({})).await?))
}

#[cfg(test)]
mod testes {
    use super::*;

    fn caso(check: &str, alvo: &str) -> Value {
        json!({"chave": format!("{check}|{alvo}"), "check": check, "gravidade": "aviso", "alvo": alvo,
               "detalhe": "sem sinal há 17h", "conserto": "ia", "repeticoes": 3, "primeira_vez": "2026-10-30T10:00:00Z"})
    }

    #[test]
    fn titulo_com_um_caso_e_com_varios() {
        assert_eq!(titulo_da_conversa(&[caso("agente_preso", "Galáxia")]), "Spider: agente preso (Galáxia)");
        assert_eq!(
            titulo_da_conversa(&[caso("agente_preso", "Galáxia"), caso("comando_parado", "x"), caso("custo_do_dia", "")]),
            "Spider: agente preso (Galáxia) e mais 2"
        );
    }

    #[test]
    fn titulo_corta_o_que_for_comprido() {
        let t = titulo_da_conversa(&[caso("ritual_sem_md_de_execucao", &"a".repeat(200))]);
        assert!(t.chars().count() <= "Spider: ".len() + 60);
    }

    #[test]
    fn pedido_lista_os_achados_e_explica_a_multiplicidade() {
        let p = montar_pedido(&[caso("agente_preso", "Galáxia"), caso("comando_parado", "Cobaia")]);
        assert!(p.contains("agente_preso (aviso) em Galáxia: sem sinal há 17h"));
        assert!(p.contains("comando_parado (aviso) em Cobaia"));
        assert!(p.contains("Apareceu em 3 varreduras seguidas"));
        assert!(p.contains("Toda conta aceita muitas sessões"));
        assert!(p.contains("worktree e branch próprias"));
    }

    #[test]
    fn janela_valida_os_limites() {
        let mut q = HashMap::new();
        assert_eq!(inteiro(&q, "dias", 7, 1, 90).unwrap(), 7);
        q.insert("dias".into(), "30".into());
        assert_eq!(inteiro(&q, "dias", 7, 1, 90).unwrap(), 30);
        q.insert("dias".into(), "0".into());
        assert!(inteiro(&q, "dias", 7, 1, 90).is_err());
    }
}
