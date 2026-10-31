//! Rotinas do Vega (C2). A cada minuto o agendador procura em `painel.vega_routines` a rotina vencida, marca como
//! rodando, calcula a próxima execução (`painel._next_run`, horário de Brasília) e abre a conversa da rotina: uma
//! conversa nova no Chat com nome e descrição que batem com o trabalho (regra R12) e o pedido como mensagem do Gabriel.
//! O turno roda até o fim em segundo plano; o texto da resposta fica na conversa e o estado volta para a rotina.
//! A máquina do Fly fica sempre ligada; `FOR UPDATE SKIP LOCKED` evita rodar duas vezes se houver mais de uma.
//! `PAINEL_ROTINAS=off` desliga o agendador (os botões "rodar agora" continuam funcionando).
//! Método de eficiência (MET): rotina com `precheck` passa antes por `painel.rotina_precheck` (SQL, sem IA); se não há o que
//! fazer, a conversa nem abre (`ultimo_precheck` guarda o motivo e o estado volta a `ok`). Rotina com `sensor = 'drive'`
//! atualiza antes o índice do Drive (`sensor.rs`). Erro no sensor ou na pré-checagem: a rotina roda do jeito antigo.
use std::time::Duration;

use sqlx::Row;
use uuid::Uuid;

use crate::{erro::AppError, rotas::chat, AppState};

/// Uma rotina marcada como `running` há mais que isso é considerada perdida (reinício da máquina) e pode rodar de novo.
const RUNNING_PERDIDA_HORAS: i32 = 2;

/// Prazo total do sensor do Drive numa volta do agendador.
const SENSOR_PRAZO: Duration = Duration::from_secs(240);

pub fn iniciar_agendador(state: AppState) {
    let desligado = std::env::var("PAINEL_ROTINAS")
        .map(|v| v.eq_ignore_ascii_case("off"))
        .unwrap_or(false);
    if desligado || state.config.agente_url.is_none() {
        tracing::info!(
            "agendador de rotinas do Vega desligado (PAINEL_ROTINAS=off ou sem AGENTE_URL)"
        );
        return;
    }
    tokio::spawn(async move {
        // dá tempo de a API e o agente subirem antes da primeira volta
        tokio::time::sleep(Duration::from_secs(45)).await;
        let mut relogio = tokio::time::interval(Duration::from_secs(60));
        let mut voltas: u64 = 0;
        loop {
            relogio.tick().await;
            if let Err(e) = rodar_vencidas(&state).await {
                tracing::warn!("agendador de rotinas: {e}");
            }
            // Edwin: pedido transcrito pelo Diretor vira conversa de planejamento
            if let Err(e) = crate::rotas::edwin::acordar(&state).await {
                tracing::warn!("agendador do Edwin: {e}");
            }
            // Propostas: conteúdo entregue pela frota vira .docx e Google Doc no Drive (sem IA)
            if let Err(e) = crate::rotas::propostas::acordar(&state).await {
                tracing::warn!("agendador das propostas: {e}");
            }
            // Receita (CNPJ) dos clientes: a cada 10 minutos, em segundo plano (até 20 consultas espaçadas); a consulta
            // só roda para quem nunca foi consultado ou passou de 7 dias, então quase sempre não há nada a fazer
            voltas += 1;
            if voltas % 10 == 1 {
                let st = state.clone();
                tokio::spawn(async move {
                    match crate::receita::atualizar_vencidos(&st).await {
                        Ok(n) if n > 0 => tracing::info!("receita: {n} cliente(s) atualizado(s)"),
                        Ok(_) => {}
                        Err(e) => tracing::warn!("receita dos clientes: {e}"),
                    }
                });
            }
        }
    });
    tracing::info!("agendador de rotinas do Vega ligado (uma volta por minuto)");
}

async fn rodar_vencidas(state: &AppState) -> Result<(), AppError> {
    loop {
        let linha = sqlx::query(
            r#"
            UPDATE painel.vega_routines r
               SET last_status = 'running', last_run_at = now(), last_error = NULL,
                   next_run_at = painel._next_run(r.cadence, r.at_time, r.weekday, now())
             WHERE r.id = (
                   SELECT id FROM painel.vega_routines
                    WHERE enabled AND next_run_at <= now()
                      AND (last_status IS DISTINCT FROM 'running'
                           OR last_run_at < now() - make_interval(hours => $1))
                    ORDER BY next_run_at LIMIT 1
                    FOR UPDATE SKIP LOCKED)
            RETURNING r.slug, r.title, r.description, r.prompt
            "#,
        )
        .bind(RUNNING_PERDIDA_HORAS)
        .fetch_optional(&state.pool)
        .await?;
        let Some(r) = linha else { return Ok(()) };
        let slug: String = r.get("slug");
        tracing::info!("rotina do Vega vencida: {slug}");
        if r.get::<bool, _>("precheck") {
            let sensor: Option<String> = r.get("sensor");
            if !vale_abrir_a_conversa(state, &slug, sensor.as_deref()).await {
                sqlx::query(
                    "UPDATE painel.vega_routines SET last_status = 'ok', last_error = NULL WHERE slug = $1",
                )
                .bind(&slug)
                .execute(&state.pool)
                .await
                .ok();
                tracing::info!("rotina do Vega {slug}: nada a fazer, conversa não aberta");
                continue;
            }
        }
        // erro de uma rotina não impede as outras; o estado de erro fica gravado na própria rotina
        disparar_conversa(
            state,
            &r.get::<String, _>("title"),
            &r.get::<String, _>("description"),
            &r.get::<String, _>("prompt"),
            Some(&slug),
        )
        .await
        .ok();
    }
}

/// Pré-checagem sem IA. `false` só quando o SQL diz que não há o que fazer; qualquer falha (sensor, banco) devolve `true`.
async fn vale_abrir_a_conversa(state: &AppState, slug: &str, sensor: Option<&str>) -> bool {
    if sensor == Some("drive") {
        // Sem prazo, um sensor travado parava o agendador inteiro (rotinas, Edwin e propostas esperam a mesma volta).
        match tokio::time::timeout(SENSOR_PRAZO, crate::sensor::drive_dos_clientes(state)).await {
            Ok(Ok(r)) => tracing::info!("sensor do Drive: {r:?}"),
            Ok(Err(e)) => tracing::warn!("sensor do Drive falhou, a rotina roda mesmo assim: {e}"),
            Err(_) => tracing::warn!("sensor do Drive passou de {SENSOR_PRAZO:?}, a rotina roda mesmo assim"),
        }
    }
    let decisao = sqlx::query_scalar::<_, serde_json::Value>("SELECT painel.rotina_precheck($1)")
        .bind(slug)
        .fetch_one(&state.pool)
        .await;
    match decisao {
        Ok(v) => v["rodar"].as_bool().unwrap_or(true),
        Err(e) => {
            tracing::warn!("pré-checagem da rotina {slug} falhou, a rotina roda: {e}");
            true
        }
    }
}

/// Roda a rotina agora (botão da tela ou pedido do Vega), sem mexer na próxima execução agendada.
pub async fn rodar_agora(state: &AppState, slug: &str) -> Result<Uuid, AppError> {
    let r = sqlx::query(
        "UPDATE painel.vega_routines SET last_status = 'running', last_run_at = now(), last_error = NULL
          WHERE slug = $1 RETURNING title, description, prompt",
    )
    .bind(slug)
    .fetch_optional(&state.pool)
    .await?
    .ok_or_else(|| AppError::NotFound(format!("Rotina '{slug}' não encontrada")))?;
    disparar_conversa(
        state,
        &r.get::<String, _>("title"),
        &r.get::<String, _>("description"),
        &r.get::<String, _>("prompt"),
        Some(slug),
    )
    .await
}

/// Abre a conversa do Vega com o pedido e devolve o id dela assim que o agente aceita o turno. Com `rotina`, grava o
/// id da conversa e, quando o turno termina, `last_status` = ok | error.
pub async fn disparar_conversa(
    state: &AppState,
    titulo: &str,
    descricao: &str,
    pedido: &str,
    rotina: Option<&str>,
) -> Result<Uuid, AppError> {
    disparar_conversa_com(state, titulo, descricao, pedido, rotina, None).await
}

/// Igual a `disparar_conversa`, com as opções do turno (ex.: esforço médio nas conversas que só delegam).
pub async fn disparar_conversa_com(
    state: &AppState,
    titulo: &str,
    descricao: &str,
    pedido: &str,
    rotina: Option<&str>,
    options: Option<serde_json::Value>,
) -> Result<Uuid, AppError> {
    let titulo_do_dia = format!(
        "{titulo} ({})",
        chrono::Utc::now()
            .with_timezone(&chrono::FixedOffset::west_opt(3 * 3600).expect("fuso de Brasília"))
            .format("%d/%m %H:%M")
    );
    match chat::abrir_conversa_do_vega_com(state, &titulo_do_dia, descricao, pedido, options).await
    {
        Ok((thread_id, turno)) => {
            if let Some(slug) = rotina {
                sqlx::query(
                    "UPDATE painel.vega_routines SET last_thread_id = $2, ultima_ia_em = now() WHERE slug = $1",
                )
                    .bind(slug)
                    .bind(thread_id)
                    .execute(&state.pool)
                    .await
                    .ok();
                let pool = state.pool.clone();
                let slug = slug.to_string();
                tokio::spawn(async move {
                    let ok = turno.await.unwrap_or(false);
                    sqlx::query(
                        "UPDATE painel.vega_routines SET last_status = $2,
                                last_error = CASE WHEN $2 = 'error' THEN 'O turno do Vega terminou com erro (veja a conversa).' END
                          WHERE slug = $1",
                    )
                    .bind(&slug)
                    .bind(if ok { "ok" } else { "error" })
                    .execute(&pool)
                    .await
                    .ok();
                });
            }
            Ok(thread_id)
        }
        Err(e) => {
            if let Some(slug) = rotina {
                sqlx::query("UPDATE painel.vega_routines SET last_status = 'error', last_error = $2 WHERE slug = $1")
                    .bind(slug)
                    .bind(e.to_string())
                    .execute(&state.pool)
                    .await
                    .ok();
            }
            Err(e)
        }
    }
}
