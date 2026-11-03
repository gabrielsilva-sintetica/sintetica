//! Verificação de verdade de uma conexão (`POST /v1/painel/connections/{slug}/check`, B9 T6b).
//! Antes a rota só marcava `ok`; agora cada conexão passa por uma checagem real, escolhida pelo tipo de serviço:
//! - serviço conhecido **com credencial no ambiente**: uma chamada barata que prova o token (GitHub `GET /user`,
//!   Supabase `GET /rest/v1/`, Anthropic `GET /v1/models`, Vercel `GET /v2/user`, Fly `POST /graphql` `{viewer}`);
//! - Google Drive: o conector tenta listar a pasta padrão;
//! - Colab: nunca é conectado direto. O estado vem dos DADOS que o Grok mandou (`colab_jobs` e eventos `colab_job`);
//! - qualquer outra com endereço HTTP (ou serviço conhecido sem credencial): `GET` na `base_url`, prazo de 5 s;
//! - Atlas (`atlas`): `GET /healthz` e `tools/list` do `/mcp` com o bearer, medindo o tempo de cada um;
//! - Claude Platform (`claude-platform`): lista os agentes gerenciados pela chave da conta nova, confere que VEGA, Edwin, Spider
//!   e Distilla existem na versão do `estado.json`, que as skills apontam para `latest` e que a credencial do Atlas está ativa no cofre;
//! - Grok Bot (`grok-bot`): além da credencial do Supabase, olha o último ack dos bots centrais do grupo ativo e os comandos parados;
//! - MCP, CLI ou sem endereço HTTP: `unknown`, com o motivo.
//!
//! Estados: `ok` (respondeu bem e em até 2 s), `degraded` (respondeu, mas lento ou com erro 4xx que não é de
//! credencial), `down` (erro de rede, 5xx, credencial recusada 401/403), `unknown` (não há como checar).
//! O resultado grava texto curto e números (HTTP, latência); o token só é lido do ambiente, nunca vai para o banco.
//! Os endereços vêm da `base_url` da própria conexão (origem), ou dos padrões em `Config.checagem` (servidor falso nos testes).
use chrono::{DateTime, NaiveDate, NaiveDateTime, Utc};
use serde_json::{json, Value};
use std::time::{Duration, Instant};

use crate::AppState;

/// Prazo de cada chamada de checagem.
pub const PRAZO: Duration = Duration::from_secs(5);
/// Acima disso o serviço responde, mas conta como `degraded`.
pub const LENTO_MS: u64 = 2_000;

/// Linha de `painel.connections` que importa para a checagem.
#[derive(Debug, Clone)]
pub struct Conexao {
    pub slug: String,
    pub kind: String,
    pub base_url: Option<String>,
    pub secret_name: Option<String>,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum Servico {
    Github,
    Supabase,
    Anthropic,
    Fly,
    Vercel,
    Drive,
    Colab,
    Cursor,
    Atlas,
    ClaudePlatform,
    GrokBot,
    Generico,
}

impl Servico {
    pub fn nome(self) -> &'static str {
        match self {
            Self::Github => "github",
            Self::Supabase => "supabase",
            Self::Anthropic => "anthropic",
            Self::Fly => "fly",
            Self::Vercel => "vercel",
            Self::Drive => "drive",
            Self::Colab => "colab",
            Self::Cursor => "cursor",
            Self::Atlas => "atlas",
            Self::ClaudePlatform => "claude-platform",
            Self::GrokBot => "grok-bot",
            Self::Generico => "generico",
        }
    }
}

#[derive(Debug, Clone)]
pub struct Resultado {
    pub status: &'static str,
    pub message: String,
    pub status_code: Option<u16>,
    pub latency_ms: Option<u64>,
    pub service: &'static str,
    /// `token` (prova a credencial), `http` (alcançabilidade), `drive` (conector) ou `nenhuma`.
    pub probe: &'static str,
    /// Vencimento da credencial descoberto na checagem: `None` = não sei (não mexe na coluna `expires_at`);
    /// `Some(None)` = o serviço disse que não expira (grava null); `Some(Some(data))` = grava a data.
    pub expira_em: Option<Option<DateTime<Utc>>>,
}

impl Resultado {
    fn novo(
        status: &'static str,
        message: impl Into<String>,
        servico: Servico,
        probe: &'static str,
    ) -> Self {
        Self {
            status,
            message: message.into(),
            status_code: None,
            latency_ms: None,
            service: servico.nome(),
            probe,
            expira_em: None,
        }
    }
    fn com(mut self, http: Option<u16>, ms: Option<u64>) -> Self {
        self.status_code = http;
        self.latency_ms = ms;
        self
    }

    /// Valor gravado em `last_check_result` (mesmos campos do tipo `ConnectionCheckResult` da interface).
    pub fn json(&self, quando: DateTime<Utc>) -> Value {
        json!({
            "status_code": self.status_code,
            "latency_ms": self.latency_ms,
            "message": self.message,
            "checked_by": "painel-api",
            "timestamp": quando,
            "service": self.service,
            "probe": self.probe,
        })
    }
}

// ---------------------------------------------------------------- escolha do serviço (funções puras, testadas)
fn palavras(t: &str) -> Vec<String> {
    t.to_lowercase()
        .split(|c: char| !c.is_ascii_alphanumeric())
        .filter(|p| !p.is_empty())
        .map(String::from)
        .collect()
}

/// Qual serviço é, olhando o apelido (slug), o endereço e o nome do segredo.
pub fn detectar(c: &Conexao) -> Servico {
    let mut p = palavras(&c.slug);
    p.extend(palavras(c.base_url.as_deref().unwrap_or("")));
    p.extend(palavras(c.secret_name.as_deref().unwrap_or("")));
    let tem = |nomes: &[&str]| p.iter().any(|w| nomes.contains(&w.as_str()));
    if tem(&["github", "gh"]) {
        Servico::Github
    } else if tem(&["supabase"]) {
        Servico::Supabase
    } else if tem(&["anthropic", "claude"]) {
        Servico::Anthropic
    } else if tem(&["vercel"]) {
        Servico::Vercel
    } else if tem(&["drive"]) {
        Servico::Drive
    } else if tem(&["colab"]) {
        Servico::Colab
    } else if tem(&["cursor"]) {
        Servico::Cursor
    } else if palavras(&c.slug)
        .iter()
        .chain(palavras(c.secret_name.as_deref().unwrap_or("")).iter())
        .any(|w| w == "fly" || w == "flyio")
        || matches!(
            host_de(c.base_url.as_deref().unwrap_or("")),
            "api.fly.io" | "api.machines.dev" | "fly.io"
        )
    {
        // Só o apelido, o segredo ou os endereços da própria API do Fly contam: um app em `*.fly.dev` é um endereço qualquer.
        Servico::Fly
    } else {
        Servico::Generico
    }
}

/// `scheme://host[:porta]` de uma URL http(s); `None` para `mcp://`, `cli://` e textos soltos.
pub fn origem(url: &str) -> Option<String> {
    let url = url.trim();
    let (esquema, resto) = url.split_once("://")?;
    if esquema != "http" && esquema != "https" {
        return None;
    }
    let host = resto
        .split(['/', '?', '#'])
        .next()
        .filter(|h| !h.is_empty())?;
    Some(format!("{esquema}://{host}"))
}

fn host_de(origem: &str) -> &str {
    origem.split_once("://").map(|x| x.1).unwrap_or(origem)
}

/// Estado a partir do código HTTP e da latência. `autenticada`: a chamada levou credencial (401/403 = recusada).
/// `tolera_405`: webhook costuma recusar `GET`, mas responder 405 prova que o endereço está vivo.
pub fn classificar(
    http: u16,
    ms: u64,
    autenticada: bool,
    tolera_405: bool,
) -> (&'static str, String) {
    let lento = ms > LENTO_MS;
    match http {
        200..=399 | 405 if http != 405 || tolera_405 => {
            if lento {
                (
                    "degraded",
                    format!("Responde (HTTP {http}), mas devagar: {ms} ms (limite {LENTO_MS} ms)"),
                )
            } else {
                ("ok", format!("Responde (HTTP {http}) em {ms} ms"))
            }
        }
        401 | 403 => {
            if autenticada {
                ("down", format!("Credencial recusada (HTTP {http})"))
            } else {
                (
                    "down",
                    format!("Exige credencial e recusou o acesso (HTTP {http})"),
                )
            }
        }
        400..=499 => (
            "degraded",
            format!("Responde, mas com erro HTTP {http} em {ms} ms"),
        ),
        500..=599 => ("down", format!("Erro do servidor (HTTP {http})")),
        outro => ("degraded", format!("Resposta inesperada (HTTP {outro})")),
    }
}

// ---------------------------------------------------------------- chamadas
struct Resposta {
    http: u16,
    ms: u64,
    corpo: String,
    /// Cabeçalho `github-authentication-token-expiration` (ex.: `2026-11-27 15:01:06 UTC`), se veio.
    expiracao: Option<String>,
}

/// Lê uma data de vencimento: RFC 3339 (`2026-11-27T15:01:06Z`), o formato do GitHub (`2026-11-27 15:01:06 UTC`), o do Postgres
/// (`2026-11-27 15:01:06+00`) ou só a data (`2026-11-27`, meia-noite UTC).
pub fn parse_expiracao(texto: &str) -> Option<DateTime<Utc>> {
    let t = texto.trim();
    if t.is_empty() {
        return None;
    }
    if let Ok(d) = DateTime::parse_from_rfc3339(t) {
        return Some(d.with_timezone(&Utc));
    }
    for formato in ["%Y-%m-%d %H:%M:%S%#z", "%Y-%m-%d %H:%M:%S %z"] {
        if let Ok(d) = DateTime::parse_from_str(t, formato) {
            return Some(d.with_timezone(&Utc));
        }
    }
    let sem_utc = t.strip_suffix("UTC").unwrap_or(t).trim();
    for formato in ["%Y-%m-%d %H:%M:%S", "%Y-%m-%dT%H:%M:%S", "%Y-%m-%d %H:%M"] {
        if let Ok(n) = NaiveDateTime::parse_from_str(sem_utc, formato) {
            return Some(n.and_utc());
        }
    }
    NaiveDate::parse_from_str(t, "%Y-%m-%d")
        .ok()
        .and_then(|d| d.and_hms_opt(0, 0, 0))
        .map(|n| n.and_utc())
}

fn erro_de_rede(e: &reqwest::Error, prazo: Duration) -> String {
    if e.is_timeout() {
        format!("Sem resposta em {} s", prazo.as_secs())
    } else if e.is_connect() {
        "Não foi possível conectar".to_string()
    } else {
        "Erro de rede".to_string()
    }
}

async fn chamar(req: reqwest::RequestBuilder, ler_corpo: bool) -> Result<Resposta, String> {
    chamar_com_prazo(req, ler_corpo, PRAZO).await
}

async fn chamar_com_prazo(
    req: reqwest::RequestBuilder,
    ler_corpo: bool,
    prazo: Duration,
) -> Result<Resposta, String> {
    let inicio = Instant::now();
    let r = req
        .timeout(prazo)
        .send()
        .await
        .map_err(|e| erro_de_rede(&e, prazo))?;
    let http = r.status().as_u16();
    let expiracao = r
        .headers()
        .get("github-authentication-token-expiration")
        .and_then(|v| v.to_str().ok())
        .map(String::from);
    // Quem não precisa do corpo não o lê (o OpenAPI do Supabase, por exemplo, é grande).
    let corpo = if ler_corpo {
        r.text().await.unwrap_or_default()
    } else {
        String::new()
    };
    Ok(Resposta {
        http,
        ms: inicio.elapsed().as_millis() as u64,
        corpo,
        expiracao,
    })
}

/// Primeira variável de ambiente que existir e não estiver vazia: o nome do segredo da conexão, depois os nomes comuns.
/// Devolve o **nome** (para a mensagem) e o valor (para a chamada).
fn credencial(c: &Conexao, comuns: &[&str]) -> Option<(String, String)> {
    let mut nomes: Vec<&str> = Vec::new();
    if let Some(s) = c.secret_name.as_deref() {
        nomes.push(s);
    }
    nomes.extend(comuns.iter().copied());
    for n in nomes {
        if let Ok(v) = std::env::var(n) {
            if !v.trim().is_empty() {
                return Some((n.to_string(), v.trim().to_string()));
            }
        }
    }
    None
}

/// Segredo guardado no cofre (`painel.acessos`, Vault) para a conexão: pelo rótulo que a conta registrada em Contas aponta
/// (`ai_accounts.acesso_rotulo`) ou, sem conta, pelo apelido da conexão. `None` se não há acesso ou ele não tem segredo.
async fn segredo_do_cofre(state: &AppState, slug: &str) -> Option<String> {
    let v: Option<String> = sqlx::query_scalar(
        "SELECT painel.acesso_ler(jsonb_build_object('rotulo', coalesce((SELECT acesso_rotulo FROM painel.ai_accounts WHERE label = $1), $1)))->'itens'->0->>'senha'",
    )
    .bind(slug)
    .fetch_one(&state.pool)
    .await
    .ok()
    .flatten();
    v.map(|t| t.trim().to_string()).filter(|t| !t.is_empty())
}

/// A conexão é de uma conta registrada em Contas (`ai_accounts` com variável própria)?
async fn conta_registrada(state: &AppState, slug: &str) -> bool {
    sqlx::query_scalar::<_, bool>("SELECT EXISTS (SELECT 1 FROM painel.ai_accounts WHERE label = $1 AND env_var IS NOT NULL)")
        .bind(slug)
        .fetch_one(&state.pool)
        .await
        .unwrap_or(false)
}

fn nomes_comuns(s: Servico) -> &'static [&'static str] {
    match s {
        Servico::Github => &["GITHUB_READ_TOKEN", "GH_TOKEN", "GITHUB_TOKEN"],
        Servico::Supabase => &[
            "A2A_SUPABASE_KEY",
            "SUPABASE_SERVICE_ROLE_KEY",
            "SUPABASE_ANON_KEY",
        ],
        Servico::Anthropic => &["ANTHROPIC_API_KEY"],
        Servico::Vercel => &["VERCEL_TOKEN"],
        Servico::Fly => &["FLY_API_TOKEN"],
        Servico::Cursor => &["CURSOR_API_KEY"],
        _ => &[],
    }
}

/// Base do serviço para a chamada do token: a origem da `base_url` da conexão, ou o padrão da configuração.
fn base_do_servico(state: &AppState, c: &Conexao, s: Servico) -> Option<String> {
    let da_conexao = c.base_url.as_deref().and_then(origem);
    let cfg = &state.config;
    match s {
        // `https://github.com/dono/repo` é a página web; a API fica em outro endereço.
        Servico::Github => match da_conexao {
            Some(o) if !matches!(host_de(&o), "github.com" | "www.github.com") => Some(o),
            _ => Some(cfg.github_api_url.clone()),
        },
        Servico::Anthropic => da_conexao.or_else(|| Some(cfg.checagem.anthropic_api_url.clone())),
        Servico::Vercel => da_conexao.or_else(|| Some(cfg.checagem.vercel_api_url.clone())),
        Servico::Fly => da_conexao.or_else(|| Some(cfg.checagem.fly_api_url.clone())),
        Servico::Supabase => da_conexao.or_else(|| cfg.checagem.supabase_url.clone()),
        Servico::Cursor => da_conexao.or_else(|| Some(cfg.checagem.cursor_api_url.clone())),
        _ => None,
    }
}

/// Chamada barata que prova o token. `Err` = nem chegou (rede/prazo).
async fn provar_token(
    state: &AppState,
    s: Servico,
    base: &str,
    token: &str,
) -> Result<Resposta, String> {
    let http = &state.http;
    match s {
        Servico::Github => {
            chamar(
                http.get(format!("{base}/user"))
                    .bearer_auth(token)
                    .header("User-Agent", "sintetica-painel-api")
                    .header("Accept", "application/vnd.github+json")
                    .header("X-GitHub-Api-Version", "2022-11-28"),
                false,
            )
            .await
        }
        Servico::Supabase => {
            chamar(
                http.get(format!("{base}/rest/v1/"))
                    .header("apikey", token)
                    .bearer_auth(token),
                false,
            )
            .await
        }
        Servico::Anthropic => {
            chamar(
                http.get(format!("{base}/v1/models?limit=1"))
                    .header("x-api-key", token)
                    .header("anthropic-version", "2023-06-01"),
                false,
            )
            .await
        }
        Servico::Vercel => {
            chamar(
                http.get(format!("{base}/v2/user")).bearer_auth(token),
                false,
            )
            .await
        }
        // Cloud Agents do Cursor (API v1): `/v1/me` aceita a chave de usuário (as de serviço só valem nos agentes).
        Servico::Cursor => {
            chamar(http.get(format!("{base}/v1/me")).bearer_auth(token), false).await
        }
        Servico::Fly => {
            let mut r = chamar(
                http.post(format!("{base}/graphql"))
                    .bearer_auth(token)
                    .json(&json!({ "query": "{ viewer { id } }" })),
                true,
            )
            .await?;
            // O Fly responde 200 com `errors` quando o token não vale.
            if r.http == 200 && !r.corpo.contains("\"viewer\"") {
                r.http = 401;
            }
            Ok(r)
        }
        _ => unreachable!("só serviços com token chegam aqui"),
    }
}

// ---------------------------------------------------------------- Drive (conector)
async fn verificar_drive(state: &AppState) -> Resultado {
    let s = Servico::Drive;
    let Some(cliente) = state.drive.as_ref() else {
        return Resultado::novo(
            "unknown",
            format!(
                "Sem credenciais do Drive no ambiente da API (faltam: {}).",
                state.config.drive.faltando().join(", ")
            ),
            s,
            "nenhuma",
        );
    };
    let inicio = Instant::now();
    let pasta = cliente.default_folder().to_string();
    let r = tokio::time::timeout(PRAZO, cliente.list_files(&pasta, Some(1), None)).await;
    let ms = inicio.elapsed().as_millis() as u64;
    match r {
        Err(_) => {
            Resultado::novo("down", "Sem resposta do Drive em 5 s", s, "drive").com(None, Some(ms))
        }
        Ok(Ok(_)) => {
            let (status, msg) = classificar(200, ms, true, false);
            Resultado::novo(
                status,
                format!("Drive: listou a pasta padrão. {msg}"),
                s,
                "drive",
            )
            .com(Some(200), Some(ms))
        }
        Ok(Err(e)) => {
            use conector_drive::DriveError as E;
            let (status, http, msg) = match &e {
                E::Auth(_) | E::TokenExpired => (
                    "down",
                    None,
                    "O Google recusou o refresh token do painel".to_string(),
                ),
                E::Http(_) => (
                    "down",
                    None,
                    "Não foi possível falar com o Google".to_string(),
                ),
                E::Api { status, .. } if *status == 401 || *status == 403 => (
                    "down",
                    Some(*status),
                    format!("O Drive recusou o acesso (HTTP {status})"),
                ),
                E::Api { status, .. } if *status >= 500 => (
                    "down",
                    Some(*status),
                    format!("Erro do Drive (HTTP {status})"),
                ),
                E::NotFound(_) => (
                    "degraded",
                    Some(404),
                    "O Drive responde, mas não achou a pasta padrão".to_string(),
                ),
                other => (
                    "degraded",
                    None,
                    format!("O Drive respondeu com erro: {other}"),
                ),
            };
            Resultado::novo(status, msg, s, "drive").com(http, Some(ms))
        }
    }
}

// ---------------------------------------------------------------- Colab (dados que o Grok mandou)
/// Janela em que o relato do Grok conta como "recente".
pub const JANELA_COLAB_HORAS: i64 = 24;

/// Estado da conexão `colab` a partir do último job ou evento `colab_job` que o Grok enviou (ele lê as execuções do Colab
/// e reporta com `a2a colab job upsert`). Última atividade nas últimas 24 h: `ok`; o último job falhou: `degraded`;
/// relato antigo (mais de 24 h): `degraded`; nunca houve dado: `unknown` ("Aguardando o Grok enviar execuções do Colab").
async fn verificar_colab(state: &AppState) -> Resultado {
    let s = Servico::Colab;
    let job: Option<(String, String, DateTime<Utc>)> = sqlx::query_as(
        "SELECT session_name, state, greatest(created_at, updated_at) AS quando FROM painel.colab_jobs ORDER BY greatest(created_at, updated_at) DESC LIMIT 1",
    )
    .fetch_optional(&state.pool)
    .await
    .ok()
    .flatten();
    let evento: Option<(String, String, DateTime<Utc>)> = sqlx::query_as(
        "SELECT coalesce(data->>'session_name', summary), coalesce(data->>'state', ''), received_at FROM painel.events WHERE type = 'colab_job' ORDER BY received_at DESC LIMIT 1",
    )
    .fetch_optional(&state.pool)
    .await
    .ok()
    .flatten();
    let ultimo = match (job, evento) {
        (Some(j), Some(e)) => Some(if e.2 > j.2 { e } else { j }),
        (j, e) => j.or(e),
    };
    let Some((sessao, estado, quando)) = ultimo else {
        return Resultado::novo(
            "unknown",
            "Aguardando o Grok enviar execuções do Colab",
            s,
            "dados",
        );
    };
    let minutos = (Utc::now() - quando).num_minutes().max(0);
    let relato = format!(
        "Grok reportou o Colab há {minutos} min (job {sessao}, estado {})",
        if estado.is_empty() {
            "sem estado"
        } else {
            &estado
        }
    );
    let (status, msg) = if estado == "failed" {
        ("degraded", format!("{relato}: o último job falhou"))
    } else if minutos > JANELA_COLAB_HORAS * 60 {
        (
            "degraded",
            format!("{relato}: sem novo relato do Grok há mais de {JANELA_COLAB_HORAS} h"),
        )
    } else {
        ("ok", relato)
    };
    Resultado::novo(status, msg, s, "dados")
}

// ---------------------------------------------------------------- CLI do Cursor (pedidos da fila da VPS)
/// Slug da conexão da CLI `agent` do Cursor na VPS (motor `cursor` do executor).
pub const SLUG_CURSOR_CLI: &str = "cursor-cli";
/// Janela em que o último pedido pelo Cursor conta como "recente".
pub const JANELA_CURSOR_CLI_HORAS: i64 = 72;

/// Estado da conexão `cursor-cli` pelo último pedido `cursor-*` da fila (`painel.vps_pedidos`): o executor grava no modelo
/// `<modelo> (cursor-2)` quando o Cursor rodou; sem esse sufixo o pedido caiu para o Claude Code (`degraded`); terminou com erro: `down`.
async fn verificar_cursor_cli(state: &AppState) -> Resultado {
    let s = Servico::Cursor;
    let ultimo: Option<(String, Option<String>, String, DateTime<Utc>)> = sqlx::query_as(
        "SELECT coalesce(tipo, ''), modelo, estado, coalesce(concluido_em, criado_em) FROM painel.vps_pedidos          WHERE tipo LIKE 'cursor-%' AND estado IN ('feito', 'erro') ORDER BY coalesce(concluido_em, criado_em) DESC LIMIT 1",
    )
    .fetch_optional(&state.pool)
    .await
    .ok()
    .flatten();
    let Some((tipo, modelo, estado, quando)) = ultimo else {
        return Resultado::novo("unknown", "Nenhum pedido pelo Cursor (tipo cursor-*) na fila ainda", s, "dados");
    };
    let minutos = (Utc::now() - quando).num_minutes().max(0);
    let modelo = modelo.unwrap_or_default();
    let relato = format!("Último pedido {tipo} há {minutos} min (modelo {modelo})");
    let (status, msg) = if estado == "erro" {
        ("down", format!("{relato}: terminou com erro"))
    } else if !modelo.contains("(cursor-") {
        ("degraded", format!("{relato}: o Cursor recusou e o pedido caiu para o Claude Code"))
    } else if minutos > JANELA_CURSOR_CLI_HORAS * 60 {
        ("degraded", format!("{relato}: sem pedido pelo Cursor há mais de {JANELA_CURSOR_CLI_HORAS} h"))
    } else {
        // O último deu certo, mas se metade ou mais dos pedidos das últimas 24 h falhou ou caiu para o Claude Code, não está ok.
        let (total, ruins): (i64, i64) = sqlx::query_as(
            "SELECT count(*), count(*) FILTER (WHERE estado = 'erro' OR modelo IS NULL OR modelo NOT LIKE '%(cursor-%') FROM painel.vps_pedidos
              WHERE tipo LIKE 'cursor-%' AND estado IN ('feito', 'erro') AND coalesce(concluido_em, criado_em) > now() - interval '24 hours'",
        )
        .fetch_one(&state.pool)
        .await
        .unwrap_or((0, 0));
        if total >= 2 && ruins * 2 >= total {
            ("degraded", format!("{relato}: {ruins} de {total} pedidos das últimas 24 h falharam ou caíram para o Claude Code"))
        } else {
            ("ok", relato)
        }
    };
    Resultado::novo(status, msg, s, "dados")
}

// ---------------------------------------------------------------- tempo em texto curto
/// `5 min`, `3 h`, `2 d` (para as mensagens de checagem).
pub fn humano(minutos: i64) -> String {
    let m = minutos.max(0);
    if m < 90 {
        format!("{m} min")
    } else if m < 48 * 60 {
        format!("{} h", (m + 30) / 60)
    } else {
        format!("{} d", (m + 720) / 1440)
    }
}

// ---------------------------------------------------------------- Atlas (servidor MCP no Fly)
/// Slug da conexão do Atlas (camada 1, `services/agente/src/atlas`).
pub const SLUG_ATLAS: &str = "atlas";
/// Prazo do Atlas: a máquina do Fly dorme sem uso e a primeira chamada a acorda.
pub const PRAZO_ATLAS: Duration = Duration::from_secs(20);
/// Ferramentas que o Atlas tem de oferecer no `tools/list`.
pub const FERRAMENTAS_DO_ATLAS: [&str; 4] = ["pedir_ao_atlas", "ver_pedido_na_vps", "adicionar_conta", "testar_conta"];

/// Nomes das ferramentas de uma resposta `tools/list` (JSON simples ou evento SSE `data: {...}`).
pub fn ferramentas_do_mcp(corpo: &str) -> Option<Vec<String>> {
    let json = serde_json::from_str::<Value>(corpo).ok().or_else(|| {
        corpo
            .lines()
            .filter_map(|l| l.strip_prefix("data:"))
            .find_map(|l| serde_json::from_str::<Value>(l.trim()).ok())
    })?;
    let lista = json.pointer("/result/tools")?.as_array()?;
    Some(
        lista
            .iter()
            .filter_map(|t| t.get("name").and_then(Value::as_str).map(String::from))
            .collect(),
    )
}

/// `GET /healthz` (sem credencial) e `tools/list` do `/mcp` com o bearer; mede o tempo de cada um.
async fn verificar_atlas(state: &AppState, c: &Conexao) -> Resultado {
    let s = Servico::Atlas;
    let url = state.config.checagem.atlas_mcp_url.clone().or_else(|| {
        c.base_url
            .as_deref()
            .map(str::trim)
            .filter(|u| origem(u).is_some())
            .map(String::from)
    });
    let Some(url) = url else {
        return Resultado::novo(
            "unknown",
            "Sem endereço do Atlas (defina ATLAS_MCP_URL no ambiente da API)",
            s,
            "nenhuma",
        );
    };
    let raiz = origem(&url).unwrap_or_else(|| url.clone());
    let saude = match chamar_com_prazo(
        state
            .http
            .get(format!("{raiz}/healthz"))
            .header("User-Agent", "sintetica-painel-api"),
        false,
        PRAZO_ATLAS,
    )
    .await
    {
        Ok(r) => r,
        Err(motivo) => {
            return Resultado::novo(
                "down",
                format!("Atlas: /healthz sem resposta ({motivo})"),
                s,
                "http",
            )
        }
    };
    if !(200..300).contains(&saude.http) {
        return Resultado::novo(
            "down",
            format!("Atlas: /healthz respondeu HTTP {}", saude.http),
            s,
            "http",
        )
        .com(Some(saude.http), Some(saude.ms));
    }
    let Some((nome, token)) = credencial(c, &["ATLAS_MCP_TOKEN"]) else {
        return Resultado::novo(
            "unknown",
            format!(
                "Atlas: /healthz HTTP {} em {} ms, mas falta ATLAS_MCP_TOKEN no ambiente da API: tools/list não testado",
                saude.http, saude.ms
            ),
            s,
            "http",
        )
        .com(Some(saude.http), Some(saude.ms));
    };
    let lista = match chamar_com_prazo(
        state
            .http
            .post(&url)
            .bearer_auth(token)
            .header("Accept", "application/json, text/event-stream")
            .json(&json!({ "jsonrpc": "2.0", "id": 1, "method": "tools/list" })),
        true,
        PRAZO_ATLAS,
    )
    .await
    {
        Ok(r) => r,
        Err(motivo) => {
            return Resultado::novo(
                "down",
                format!(
                    "Atlas: /healthz ok em {} ms, mas tools/list sem resposta ({motivo})",
                    saude.ms
                ),
                s,
                "mcp",
            )
            .com(Some(saude.http), Some(saude.ms))
        }
    };
    let total = saude.ms + lista.ms;
    if lista.http == 401 || lista.http == 403 {
        return Resultado::novo(
            "down",
            format!("Atlas: bearer ({nome}) recusado no /mcp (HTTP {})", lista.http),
            s,
            "mcp",
        )
        .com(Some(lista.http), Some(total));
    }
    if !(200..300).contains(&lista.http) {
        return Resultado::novo(
            "down",
            format!("Atlas: tools/list respondeu HTTP {}", lista.http),
            s,
            "mcp",
        )
        .com(Some(lista.http), Some(total));
    }
    let ferramentas = ferramentas_do_mcp(&lista.corpo).unwrap_or_default();
    let faltam: Vec<&str> = FERRAMENTAS_DO_ATLAS
        .iter()
        .copied()
        .filter(|f| !ferramentas.iter().any(|x| x == f))
        .collect();
    let medidas = format!(
        "/healthz {} ms, tools/list {} ms ({} ferramentas)",
        saude.ms,
        lista.ms,
        ferramentas.len()
    );
    let (status, msg) = if !faltam.is_empty() {
        (
            "degraded",
            format!("Atlas responde ({medidas}), mas faltam as ferramentas {}", faltam.join(", ")),
        )
    } else if saude.ms > LENTO_MS || lista.ms > LENTO_MS {
        (
            "degraded",
            format!(
                "Atlas responde ({medidas}), mas devagar (limite {LENTO_MS} ms por chamada; a máquina do Fly pode ter acordado agora)"
            ),
        )
    } else {
        ("ok", format!("Atlas ok: {medidas}"))
    };
    Resultado::novo(status, msg, s, "mcp").com(Some(lista.http), Some(total))
}

// ---------------------------------------------------------------- Claude Platform (agentes gerenciados)
/// Slug da conexão da Claude Platform (VEGA, Edwin, Spider e Distilla gerenciados, conta do Fernando).
pub const SLUG_PLATAFORMA: &str = "claude-platform";
const BETA_AGENTES: &str = "managed-agents-2026-04-01";

/// Um agente gerenciado que tem de existir, com a versão do `estado.json`.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct AgenteEsperado {
    pub nome: &'static str,
    pub id: String,
    pub versao: Option<i64>,
}

/// Agentes do `estado.json` de `agentes/camadas-piloto` (chaves: `agente`/`versao`, `edwin`/`edwin_versao`, ...).
pub fn agentes_do_estado(estado: &Value) -> Vec<AgenteEsperado> {
    [
        ("VEGA", "agente", "versao"),
        ("Edwin", "edwin", "edwin_versao"),
        ("Spider", "spider", "spider_versao"),
        ("Distilla", "distilla", "distilla_versao"),
    ]
    .into_iter()
    .filter_map(|(nome, id, versao)| {
        Some(AgenteEsperado {
            nome,
            id: estado.get(id)?.as_str()?.to_string(),
            versao: estado.get(versao).and_then(Value::as_i64),
        })
    })
    .collect()
}

/// Compara a lista de agentes da plataforma (`data`) com o esperado.
/// Devolve `(graves, avisos, resumo)`: grave = agente faltando ou arquivado; aviso = versão diferente do `estado.json`
/// ou skill que não aponta para `latest`; resumo = `VEGA v8, Edwin v2, ...`.
pub fn avaliar_agentes(
    lista: &Value,
    esperados: &[AgenteEsperado],
) -> (Vec<String>, Vec<String>, String) {
    let itens = lista
        .get("data")
        .and_then(Value::as_array)
        .cloned()
        .unwrap_or_default();
    let (mut graves, mut avisos, mut resumo) = (Vec::new(), Vec::new(), Vec::new());
    for e in esperados {
        let Some(a) = itens
            .iter()
            .find(|a| a.get("id").and_then(Value::as_str) == Some(e.id.as_str()))
        else {
            graves.push(format!("{} ({}) não está na plataforma", e.nome, e.id));
            continue;
        };
        if a.get("archived_at").map(|v| !v.is_null()).unwrap_or(false) {
            graves.push(format!("{} está arquivado", e.nome));
            continue;
        }
        let versao = a.get("version").and_then(Value::as_i64);
        resumo.push(format!(
            "{} v{}",
            e.nome,
            versao.map(|v| v.to_string()).unwrap_or_else(|| "?".into())
        ));
        if let (Some(v), Some(esp)) = (versao, e.versao) {
            if v != esp {
                avisos.push(format!("{} está na v{v} e o estado.json diz v{esp}", e.nome));
            }
        }
        let fora_do_latest: Vec<String> = a
            .get("skills")
            .and_then(Value::as_array)
            .map(|l| {
                l.iter()
                    .filter(|sk| sk.get("version").and_then(Value::as_str) != Some("latest"))
                    .filter_map(|sk| sk.get("skill_id").and_then(Value::as_str).map(String::from))
                    .collect()
            })
            .unwrap_or_default();
        if !fora_do_latest.is_empty() {
            avisos.push(format!(
                "{} usa skill presa a uma versão (não latest): {}",
                e.nome,
                fora_do_latest.join(", ")
            ));
        }
    }
    (graves, avisos, resumo.join(", "))
}

/// A credencial do Atlas no cofre da plataforma está ativa (não arquivada) e aponta para a URL do Atlas?
pub fn credencial_do_atlas_ativa(lista: &Value, url_do_atlas: Option<&str>) -> bool {
    lista
        .get("data")
        .and_then(Value::as_array)
        .is_some_and(|itens| {
            itens.iter().any(|c| {
                c.get("archived_at").map(Value::is_null).unwrap_or(true)
                    && url_do_atlas.is_none_or(|u| {
                        c.pointer("/auth/mcp_server_url").and_then(Value::as_str) == Some(u)
                    })
            })
        })
}

async fn verificar_plataforma(state: &AppState, c: &Conexao) -> Resultado {
    let s = Servico::ClaudePlatform;
    let Some((nome, chave)) = credencial(c, &["ANTHROPIC_API_KEY_VEGA"]) else {
        return Resultado::novo(
            "unknown",
            "Falta ANTHROPIC_API_KEY_VEGA (conta do Fernando) no ambiente da API",
            s,
            "nenhuma",
        );
    };
    let base = c
        .base_url
        .as_deref()
        .and_then(origem)
        .unwrap_or_else(|| state.config.checagem.anthropic_api_url.clone());
    let estado: Option<Value> = std::fs::read_to_string(&state.config.checagem.camadas_estado)
        .ok()
        .and_then(|t| serde_json::from_str(&t).ok());
    let Some(estado) = estado else {
        return Resultado::novo(
            "unknown",
            format!(
                "Sem o estado.json dos agentes gerenciados ({}): não sei quais ids e versões esperar",
                state.config.checagem.camadas_estado
            ),
            s,
            "nenhuma",
        );
    };
    let esperados = agentes_do_estado(&estado);
    let pedir = |caminho: String| {
        state
            .http
            .get(format!("{base}{caminho}"))
            .header("x-api-key", chave.clone())
            .header("anthropic-version", "2023-06-01")
            .header("anthropic-beta", BETA_AGENTES)
    };
    let lista = match chamar(pedir("/v1/agents?limit=100".into()), true).await {
        Ok(r) => r,
        Err(motivo) => {
            return Resultado::novo(
                "down",
                format!("Claude Platform: listar agentes falhou ({motivo})"),
                s,
                "token",
            )
        }
    };
    if !(200..300).contains(&lista.http) {
        let (status, msg) = classificar(lista.http, lista.ms, true, false);
        return Resultado::novo(
            status,
            format!("Claude Platform: listar agentes com a chave {nome}: {msg}"),
            s,
            "token",
        )
        .com(Some(lista.http), Some(lista.ms));
    }
    let agentes: Value = serde_json::from_str(&lista.corpo).unwrap_or(Value::Null);
    let (mut graves, mut avisos, resumo) = avaliar_agentes(&agentes, &esperados);
    let mut ms = lista.ms;

    // Credencial do Atlas no cofre da plataforma: sem ela os agentes gerenciados perdem o Atlas.
    match estado.get("cofre_atlas").and_then(Value::as_str) {
        None => avisos.push("estado.json sem cofre_atlas: credencial do Atlas não conferida".into()),
        Some(cofre) => match chamar(pedir(format!("/v1/vaults/{cofre}/credentials")), true).await {
            Err(motivo) => avisos.push(format!("credencial do Atlas não conferida ({motivo})")),
            Ok(r) => {
                ms += r.ms;
                let corpo: Value = serde_json::from_str(&r.corpo).unwrap_or(Value::Null);
                let url = estado
                    .get("atlas_mcp_url")
                    .and_then(Value::as_str)
                    .map(String::from)
                    .or_else(|| state.config.checagem.atlas_mcp_url.clone());
                if !(200..300).contains(&r.http) {
                    avisos.push(format!("cofre do Atlas respondeu HTTP {}", r.http));
                } else if !credencial_do_atlas_ativa(&corpo, url.as_deref()) {
                    graves.push("a credencial do Atlas no cofre da plataforma não está ativa".into());
                }
            }
        },
    }

    let (status, msg) = if !graves.is_empty() {
        ("down", format!("Claude Platform: {}", graves.join("; ")))
    } else if !avisos.is_empty() {
        (
            "degraded",
            format!("Claude Platform: {resumo}; {}", avisos.join("; ")),
        )
    } else if ms > LENTO_MS * 2 {
        (
            "degraded",
            format!("Claude Platform: {resumo} na versão esperada, mas devagar: {ms} ms"),
        )
    } else {
        (
            "ok",
            format!(
                "Claude Platform ok: {resumo} na versão esperada; skills em latest; credencial do Atlas ativa no cofre; {ms} ms"
            ),
        )
    };
    Resultado::novo(status, msg, s, "token").com(Some(lista.http), Some(ms))
}

// ---------------------------------------------------------------- Grok Bots (ack e comandos pendentes)
/// Slug da conexão da frota do Grok.
pub const SLUG_GROK_BOT: &str = "grok-bot";
/// Sem ack há mais que isso, o bot conta como parado.
pub const JANELA_ACK_GROK_HORAS: i64 = 6;
/// Comando pendente há mais que isso (e ainda dentro do prazo) conta como não confirmado.
pub const PENDENTE_PARADO_MIN: i64 = 30;

/// Números de um bot central (do banco) para a avaliação.
#[derive(Debug, Clone)]
pub struct BotCentral {
    pub slug: String,
    pub pendentes: i64,
    pub parados: i64,
    pub parado_desde: Option<DateTime<Utc>>,
    pub ultimo_ack: Option<DateTime<Utc>>,
}

/// Estado dos bots centrais do grupo ativo: nenhum confirmou nas últimas 6 h com comando parado = `down`; só alguns parados =
/// `degraded`; com ack recente e nada parado (ou sem comando nenhum) = `ok`.
pub fn avaliar_bots(
    grupo: &str,
    bots: &[BotCentral],
    agora: DateTime<Utc>,
) -> (&'static str, String) {
    if bots.is_empty() {
        return (
            "unknown",
            format!("Nenhum bot central registrado no grupo {grupo}"),
        );
    }
    let min_desde = |t: DateTime<Utc>| (agora - t).num_minutes().max(0);
    let recentes = bots
        .iter()
        .filter(|b| {
            b.ultimo_ack
                .is_some_and(|t| min_desde(t) <= JANELA_ACK_GROK_HORAS * 60)
        })
        .count();
    let parados: Vec<&BotCentral> = bots.iter().filter(|b| b.parados > 0).collect();
    let total_parados: i64 = parados.iter().map(|b| b.parados).sum();
    let ultimo_ack = bots.iter().filter_map(|b| b.ultimo_ack).max();
    let desde_ack = ultimo_ack
        .map(|t| format!("último ack há {}", humano(min_desde(t))))
        .unwrap_or_else(|| "nunca confirmaram comando".to_string());
    let mais_antigo = parados.iter().filter_map(|b| b.parado_desde).min();
    if recentes == 0 && total_parados > 0 {
        let antigo = mais_antigo
            .map(|t| format!(", o mais antigo há {}", humano(min_desde(t))))
            .unwrap_or_default();
        return (
            "down",
            format!(
                "Bots do grupo {grupo} sem confirmar comando há mais de {JANELA_ACK_GROK_HORAS} h ({desde_ack}); {total_parados} comando(s) pendente(s) há mais de {PENDENTE_PARADO_MIN} min{antigo}"
            ),
        );
    }
    if !parados.is_empty() {
        let quais: Vec<String> = parados
            .iter()
            .map(|b| {
                format!(
                    "{} ({} pendente(s){})",
                    b.slug,
                    b.parados,
                    b.parado_desde
                        .map(|t| format!(" há {}", humano(min_desde(t))))
                        .unwrap_or_default()
                )
            })
            .collect();
        return (
            "degraded",
            format!(
                "Bots do grupo {grupo}: {recentes} de {} confirmaram nas últimas {JANELA_ACK_GROK_HORAS} h; sem confirmar: {}",
                bots.len(),
                quais.join(", ")
            ),
        );
    }
    let pendentes: i64 = bots.iter().map(|b| b.pendentes).sum();
    (
        "ok",
        format!(
            "Bots do grupo {grupo}: {recentes} de {} confirmaram nas últimas {JANELA_ACK_GROK_HORAS} h, {pendentes} pendente(s) recente(s), {desde_ack}",
            bots.len()
        ),
    )
}

async fn refinar_grok_bot(state: &AppState, base: Resultado) -> Resultado {
    // Credencial recusada ou ausente já diz tudo; os dados só somam quando o Supabase respondeu.
    if base.status == "down" || base.status == "unknown" {
        return base;
    }
    let grupo: String = sqlx::query_scalar(
        "SELECT coalesce((SELECT grupo_ativo FROM painel.contas_ativas WHERE camada = 'diretor' AND provider = 'grok' LIMIT 1), 'principal')",
    )
    .fetch_one(&state.pool)
    .await
    .unwrap_or_else(|_| "principal".to_string());
    type LinhaBot = (String, i64, i64, Option<DateTime<Utc>>, Option<DateTime<Utc>>);
    let linhas: Result<Vec<LinhaBot>, _> = sqlx::query_as(
        "SELECT a.slug,
                count(*) FILTER (WHERE c.status IN ('pending', 'delivered') AND (c.expires_at IS NULL OR c.expires_at > now())),
                count(*) FILTER (WHERE c.status IN ('pending', 'delivered') AND (c.expires_at IS NULL OR c.expires_at > now())
                                   AND c.created_at < now() - make_interval(mins => $2)),
                min(c.created_at) FILTER (WHERE c.status IN ('pending', 'delivered') AND (c.expires_at IS NULL OR c.expires_at > now())
                                   AND c.created_at < now() - make_interval(mins => $2)),
                max(c.acked_at)
           FROM painel.agents a LEFT JOIN painel.commands c ON c.target_agent_id = a.id
          WHERE a.kind = 'grok_bot' AND a.retired_at IS NULL AND a.role IN ('machine', 'task_giver', 'vega_chat', 'vega_retro')
            AND coalesce(a.metadata->>'grupo', 'principal') = $1
          GROUP BY a.slug ORDER BY a.slug",
    )
    .bind(&grupo)
    .bind(PENDENTE_PARADO_MIN as i32)
    .fetch_all(&state.pool)
    .await;
    let bots: Vec<BotCentral> = match linhas {
        Ok(l) => l
            .into_iter()
            .map(|(slug, pendentes, parados, parado_desde, ultimo_ack)| BotCentral {
                slug,
                pendentes,
                parados,
                parado_desde,
                ultimo_ack,
            })
            .collect(),
        Err(e) => {
            return Resultado {
                message: format!(
                    "{}. Bots: não consegui ler os comandos ({e})",
                    base.message
                ),
                status: "degraded",
                ..base
            };
        }
    };
    let (status, dados) = avaliar_bots(&grupo, &bots, Utc::now());
    // Os outros grupos (conta sem crédito) aparecem como contexto, sem mudar o estado.
    let outros: Vec<(String, i64, Option<DateTime<Utc>>)> = sqlx::query_as(
        "SELECT coalesce(a.metadata->>'grupo', 'principal'),
                count(*) FILTER (WHERE c.status IN ('pending', 'delivered') AND (c.expires_at IS NULL OR c.expires_at > now())), max(c.acked_at)
           FROM painel.agents a LEFT JOIN painel.commands c ON c.target_agent_id = a.id
          WHERE a.kind = 'grok_bot' AND a.retired_at IS NULL AND a.role IN ('machine', 'task_giver', 'vega_chat', 'vega_retro')
            AND coalesce(a.metadata->>'grupo', 'principal') <> $1
          GROUP BY 1 ORDER BY 1",
    )
    .bind(&grupo)
    .fetch_all(&state.pool)
    .await
    .unwrap_or_default();
    let contexto: Vec<String> = outros
        .iter()
        .map(|(g, pend, ack)| {
            let ack = ack
                .map(|t| format!("último ack há {}", humano((Utc::now() - t).num_minutes())))
                .unwrap_or_else(|| "sem ack".to_string());
            format!("grupo {g} (inativo): {pend} pendente(s), {ack}")
        })
        .collect();
    let mut message = format!("{}. {dados}", base.message);
    if !contexto.is_empty() {
        message.push_str(&format!(". {}", contexto.join("; ")));
    }
    Resultado {
        status,
        message,
        probe: "token+dados",
        ..base
    }
}

// ---------------------------------------------------------------- a checagem
pub async fn verificar(state: &AppState, c: &Conexao) -> Resultado {
    match c.slug.as_str() {
        SLUG_CURSOR_CLI => verificar_cursor_cli(state).await,
        SLUG_ATLAS => verificar_atlas(state, c).await,
        SLUG_PLATAFORMA => verificar_plataforma(state, c).await,
        // A credencial do Supabase prova que a CLI alcança o banco; os dados dizem se os bots estão confirmando comandos.
        SLUG_GROK_BOT => {
            let base = verificar_comum(state, c).await;
            refinar_grok_bot(state, base).await
        }
        _ => verificar_comum(state, c).await,
    }
}

async fn verificar_comum(state: &AppState, c: &Conexao) -> Resultado {
    let servico = detectar(c);
    if servico == Servico::Drive {
        return verificar_drive(state).await;
    }
    if servico == Servico::Colab {
        return verificar_colab(state).await;
    }

    let url_http = c
        .base_url
        .as_deref()
        .map(str::trim)
        .filter(|u| origem(u).is_some());

    // 1. Serviço conhecido com credencial no ambiente: prova o token.
    if !matches!(servico, Servico::Generico) {
        // ambiente da API primeiro; na falta, o cofre (conta colada em Contas: o rótulo é o da conta ou o apelido da conexão)
        // Conta registrada em Contas tem variável própria: a chave de OUTRA conta (nome comum, ex.: ANTHROPIC_API_KEY) nunca vale por ela.
        let propria = conta_registrada(state, &c.slug).await;
        let cred = match credencial(c, if propria { &[] } else { nomes_comuns(servico) }) {
            Some(x) => Some(x),
            None => segredo_do_cofre(state, &c.slug).await.map(|v| (format!("cofre:{}", c.slug), v)),
        };
        if let Some((nome, token)) = cred {
            let Some(base) = base_do_servico(state, c, servico) else {
                return Resultado::novo(
                    "unknown",
                    format!(
                        "Há credencial ({nome}), mas a conexão não tem endereço HTTP para checar"
                    ),
                    servico,
                    "nenhuma",
                );
            };
            return match provar_token(state, servico, &base, &token).await {
                Err(motivo) => Resultado::novo("down", motivo, servico, "token"),
                Ok(r) => {
                    let (status, msg) = classificar(r.http, r.ms, true, false);
                    let mut res =
                        Resultado::novo(status, format!("Token ({nome}): {msg}"), servico, "token")
                            .com(Some(r.http), Some(r.ms));
                    // GitHub: o cabeçalho diz quando o token vence; sem ele, o token não expira (grava null).
                    if servico == Servico::Github && (200..300).contains(&r.http) {
                        res.expira_em = match r.expiracao.as_deref() {
                            None => Some(None),
                            Some(h) => parse_expiracao(h).map(Some),
                        };
                    }
                    res
                }
            };
        }
    }

    // 2. Sem endereço HTTP (mcp://, cli://, vazio): não há o que chamar.
    let Some(url) = url_http else {
        let motivo = match c.kind.as_str() {
            "mcp" => "MCP: o painel ainda não faz o handshake do servidor MCP; sem endereço HTTP para checar",
            "cli" => "CLI local: roda na máquina do agente; sem endereço HTTP para checar",
            _ => "A conexão não tem endereço HTTP (base_url) para checar",
        };
        return Resultado::novo("unknown", motivo, servico, "nenhuma");
    };

    // 3. Alcançabilidade: GET na base_url.
    let falta = match servico {
        Servico::Generico => None,
        s => Some(
            c.secret_name
                .clone()
                .or_else(|| nomes_comuns(s).first().map(|n| n.to_string()))
                .unwrap_or_else(|| "a credencial".to_string()),
        ),
    };
    let r = match chamar(
        state
            .http
            .get(url)
            .header("User-Agent", "sintetica-painel-api"),
        false,
    )
    .await
    {
        Ok(r) => r,
        Err(motivo) => return Resultado::novo("down", motivo, servico, "http"),
    };
    let (status, msg) = classificar(r.http, r.ms, false, c.kind == "webhook");
    match falta {
        // Serviço conhecido, mas sem token no ambiente: a resposta 4xx não diz nada sobre a conexão.
        Some(nome) if (400..500).contains(&r.http) && !(r.http == 405 && c.kind == "webhook") => {
            Resultado::novo(
                "unknown",
                format!(
                    "Responde (HTTP {}), mas não há {nome} no ambiente da API nem chave no cofre para validar o token",
                    r.http
                ),
                servico,
                "http",
            )
            .com(Some(r.http), Some(r.ms))
        }
        Some(nome) if status == "ok" => Resultado::novo(
            "ok",
            format!("{msg}. Token não validado: defina {nome} no ambiente da API"),
            servico,
            "http",
        )
        .com(Some(r.http), Some(r.ms)),
        _ => Resultado::novo(status, msg, servico, "http").com(Some(r.http), Some(r.ms)),
    }
}

#[cfg(test)]
mod testes {
    use super::*;

    fn conexao(slug: &str, kind: &str, base: Option<&str>, secret: Option<&str>) -> Conexao {
        Conexao {
            slug: slug.into(),
            kind: kind.into(),
            base_url: base.map(String::from),
            secret_name: secret.map(String::from),
        }
    }

    #[test]
    fn detecta_o_servico() {
        assert_eq!(
            detectar(&conexao(
                "api-github",
                "api",
                Some("https://api.github.com"),
                Some("GH_TOKEN")
            )),
            Servico::Github
        );
        assert_eq!(
            detectar(&conexao(
                "api-supabase",
                "api",
                Some("https://x.supabase.co/rest/v1"),
                None
            )),
            Servico::Supabase
        );
        assert_eq!(
            detectar(&conexao(
                "api-anthropic",
                "api",
                Some("https://api.anthropic.com/v1"),
                Some("ANTHROPIC_API_KEY")
            )),
            Servico::Anthropic
        );
        assert_eq!(
            detectar(&conexao(
                "webhook-fly-deploy",
                "webhook",
                Some("https://api.fly.io/webhooks/x"),
                Some("FLY_API_TOKEN")
            )),
            Servico::Fly
        );
        assert_eq!(
            detectar(&conexao("vercel", "api", None, Some("VERCEL_TOKEN"))),
            Servico::Vercel
        );
        assert_eq!(
            detectar(&conexao("google-drive", "api", None, None)),
            Servico::Drive
        );
        assert_eq!(
            detectar(&conexao("cursor", "api", None, Some("CURSOR_API_KEY"))),
            Servico::Cursor
        );
        // as duas contas do Cursor e a CLI da VPS são conexões separadas
        assert_eq!(
            detectar(&conexao("cursor-sintetica", "api", None, Some("CURSOR_API_KEY_SINTETICA"))),
            Servico::Cursor
        );
        assert_eq!(detectar(&conexao(SLUG_CURSOR_CLI, "cli", None, None)), Servico::Cursor);
        assert_eq!(
            detectar(&conexao(
                "cli-colab-runner",
                "cli",
                Some("cli://services/colab-runner"),
                Some("COLAB_TOKEN")
            )),
            Servico::Colab
        );
        assert_eq!(
            detectar(&conexao(
                "site-do-cliente",
                "api",
                Some("https://exemplo.com.br"),
                None
            )),
            Servico::Generico
        );
        // "butterfly" não é "fly"
        assert_eq!(
            detectar(&conexao("butterfly", "api", None, None)),
            Servico::Generico
        );
    }

    fn bot(slug: &str, pend: i64, parados: i64, parado_min: Option<i64>, ack_min: Option<i64>, agora: DateTime<Utc>) -> BotCentral {
        BotCentral {
            slug: slug.into(),
            pendentes: pend,
            parados,
            parado_desde: parado_min.map(|m| agora - chrono::Duration::minutes(m)),
            ultimo_ack: ack_min.map(|m| agora - chrono::Duration::minutes(m)),
        }
    }

    #[test]
    fn tempo_em_texto_curto() {
        assert_eq!(humano(5), "5 min");
        assert_eq!(humano(89), "89 min");
        assert_eq!(humano(180), "3 h");
        assert_eq!(humano(60 * 24 * 3), "3 d");
        assert_eq!(humano(-4), "0 min");
    }

    #[test]
    fn bots_parados_ha_horas_sao_down_com_o_motivo() {
        let agora = Utc::now();
        // o caso real de 01/11: ninguém confirma há dias e há comando pendente
        let bots = vec![
            bot("grok-machine", 20, 20, Some(2000), Some(3000), agora),
            bot("grok-task-giver", 9, 9, Some(1900), Some(3100), agora),
        ];
        let (estado, msg) = avaliar_bots("principal", &bots, agora);
        assert_eq!(estado, "down");
        assert!(msg.contains("29 comando(s) pendente(s)") && msg.contains("último ack há 2 d"), "{msg}");
    }

    #[test]
    fn bots_com_alguns_parados_sao_degraded_e_os_que_confirmam_sao_ok() {
        let agora = Utc::now();
        let alguns = vec![
            bot("grok-machine-b", 1, 0, None, Some(10), agora),
            bot("grok-task-giver-b", 2, 2, Some(50), Some(400), agora),
        ];
        let (estado, msg) = avaliar_bots("secundaria", &alguns, agora);
        assert_eq!(estado, "degraded");
        assert!(msg.contains("1 de 2") && msg.contains("grok-task-giver-b (2 pendente(s) há 50 min)"), "{msg}");

        let bons = vec![bot("grok-machine-b", 1, 0, None, Some(10), agora), bot("grok-vega-chat-b", 0, 0, None, Some(2), agora)];
        let (estado, msg) = avaliar_bots("secundaria", &bons, agora);
        assert_eq!(estado, "ok");
        assert!(msg.contains("2 de 2"), "{msg}");

        // ocioso: ninguém confirmou há dias, mas também não há comando esperando
        let (estado, _) = avaliar_bots("principal", &[bot("grok-machine", 0, 0, None, Some(5000), agora)], agora);
        assert_eq!(estado, "ok");
        assert_eq!(avaliar_bots("x", &[], agora).0, "unknown");
    }

    #[test]
    fn mcp_tools_list_em_json_ou_sse() {
        let json = r#"{"jsonrpc":"2.0","id":1,"result":{"tools":[{"name":"pedir_ao_atlas"},{"name":"ver_pedido_na_vps"}]}}"#;
        assert_eq!(ferramentas_do_mcp(json).unwrap(), vec!["pedir_ao_atlas", "ver_pedido_na_vps"]);
        let sse = format!("event: message
data: {json}

");
        assert_eq!(ferramentas_do_mcp(&sse).unwrap().len(), 2);
        assert!(ferramentas_do_mcp("não é json").is_none());
    }

    #[test]
    fn agentes_gerenciados_na_versao_esperada_e_skills_em_latest() {
        let estado = json!({"agente": "agent_v", "versao": 8, "edwin": "agent_e", "edwin_versao": 2,
                            "spider": "agent_s", "spider_versao": 3, "distilla": "agent_d", "distilla_versao": 1});
        let esperados = agentes_do_estado(&estado);
        assert_eq!(esperados.len(), 4);
        let sk = json!([{"skill_id": "skill_1", "type": "custom", "version": "latest"}]);
        let lista = json!({"data": [
            {"id": "agent_v", "version": 8, "skills": sk}, {"id": "agent_e", "version": 2, "skills": sk},
            {"id": "agent_s", "version": 3, "skills": sk}, {"id": "agent_d", "version": 1, "skills": sk}]});
        let (graves, avisos, resumo) = avaliar_agentes(&lista, &esperados);
        assert!(graves.is_empty() && avisos.is_empty(), "{graves:?} {avisos:?}");
        assert_eq!(resumo, "VEGA v8, Edwin v2, Spider v3, Distilla v1");

        // faltando, arquivado, versão diferente e skill presa a uma versão
        let ruim = json!({"data": [
            {"id": "agent_v", "version": 9, "skills": [{"skill_id": "skill_1", "version": "3"}]},
            {"id": "agent_e", "version": 2, "archived_at": "2026-11-03T00:00:00Z"},
            {"id": "agent_s", "version": 3, "skills": sk}]});
        let (graves, avisos, _) = avaliar_agentes(&ruim, &esperados);
        assert_eq!(graves.len(), 2, "{graves:?}");
        assert!(graves.iter().any(|g| g.contains("Edwin está arquivado")));
        assert!(graves.iter().any(|g| g.contains("Distilla")));
        assert!(avisos.iter().any(|a| a.contains("v9") && a.contains("v8")));
        assert!(avisos.iter().any(|a| a.contains("skill_1")));
    }

    #[test]
    fn credencial_do_atlas_no_cofre() {
        let url = "https://sintetica-atlas.fly.dev/mcp";
        let ativa = json!({"data": [{"id": "c1", "archived_at": null, "auth": {"type": "static_bearer", "mcp_server_url": url}}]});
        assert!(credencial_do_atlas_ativa(&ativa, Some(url)));
        assert!(!credencial_do_atlas_ativa(&ativa, Some("https://outro/mcp")));
        let arquivada = json!({"data": [{"id": "c1", "archived_at": "2026-11-03T00:00:00Z", "auth": {"mcp_server_url": url}}]});
        assert!(!credencial_do_atlas_ativa(&arquivada, Some(url)));
        assert!(!credencial_do_atlas_ativa(&json!({"data": []}), None));
    }

    #[test]
    fn datas_de_vencimento_em_todos_os_formatos() {
        let esperado = "2026-11-27T15:01:06+00:00";
        for ok in [
            "2026-11-27 15:01:06 UTC",
            "2026-11-27T15:01:06Z",
            "2026-11-27T12:01:06-03:00",
            "2026-11-27 15:01:06+00",
            "2026-11-27 15:01:06 +0000",
            "  2026-11-27 15:01:06 UTC ",
        ] {
            assert_eq!(
                parse_expiracao(ok).map(|d| d.to_rfc3339()).as_deref(),
                Some(esperado),
                "{ok}"
            );
        }
        assert_eq!(
            parse_expiracao("2026-11-27")
                .map(|d| d.to_rfc3339())
                .as_deref(),
            Some("2026-11-27T00:00:00+00:00")
        );
        for ruim in ["", "amanhã", "27/11/2026", "2026-13-45"] {
            assert!(parse_expiracao(ruim).is_none(), "{ruim:?}");
        }
    }

    #[test]
    fn origem_so_de_http() {
        assert_eq!(
            origem("https://api.fly.io/webhooks/sintetica").as_deref(),
            Some("https://api.fly.io")
        );
        assert_eq!(
            origem("http://127.0.0.1:8080/x?y=1").as_deref(),
            Some("http://127.0.0.1:8080")
        );
        assert_eq!(
            origem("https://api.anthropic.com").as_deref(),
            Some("https://api.anthropic.com")
        );
        for ruim in [
            "mcp://chrome-devtools",
            "cli://agentes/grokbot/cli",
            "",
            "sem esquema",
            "http://",
        ] {
            assert_eq!(origem(ruim), None, "{ruim:?}");
        }
    }

    #[test]
    fn classificacao_por_codigo_e_latencia() {
        assert_eq!(classificar(200, 120, true, false).0, "ok");
        assert_eq!(classificar(204, 1999, true, false).0, "ok");
        assert_eq!(classificar(200, 2001, true, false).0, "degraded");
        assert_eq!(classificar(404, 50, true, false).0, "degraded");
        assert_eq!(classificar(422, 50, false, false).0, "degraded");
        assert_eq!(classificar(401, 50, true, false).0, "down");
        assert_eq!(classificar(403, 50, false, false).0, "down");
        assert_eq!(classificar(500, 50, true, false).0, "down");
        assert_eq!(classificar(503, 50, false, false).0, "down");
        assert_eq!(classificar(405, 50, false, true).0, "ok");
        assert_eq!(classificar(405, 50, false, false).0, "degraded");
    }
}
