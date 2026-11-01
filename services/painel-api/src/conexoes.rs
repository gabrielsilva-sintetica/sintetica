//! Verificação de verdade de uma conexão (`POST /v1/painel/connections/{slug}/check`, B9 T6b).
//! Antes a rota só marcava `ok`; agora cada conexão passa por uma checagem real, escolhida pelo tipo de serviço:
//! - serviço conhecido **com credencial no ambiente**: uma chamada barata que prova o token (GitHub `GET /user`,
//!   Supabase `GET /rest/v1/`, Anthropic `GET /v1/models`, Vercel `GET /v2/user`, Fly `POST /graphql` `{viewer}`);
//! - Google Drive: o conector tenta listar a pasta padrão;
//! - Colab: nunca é conectado direto. O estado vem dos DADOS que o Grok mandou (`colab_jobs` e eventos `colab_job`);
//! - qualquer outra com endereço HTTP (ou serviço conhecido sem credencial): `GET` na `base_url`, prazo de 5 s;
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

fn erro_de_rede(e: &reqwest::Error) -> String {
    if e.is_timeout() {
        "Sem resposta em 5 s".to_string()
    } else if e.is_connect() {
        "Não foi possível conectar".to_string()
    } else {
        "Erro de rede".to_string()
    }
}

async fn chamar(req: reqwest::RequestBuilder, ler_corpo: bool) -> Result<Resposta, String> {
    let inicio = Instant::now();
    let r = req
        .timeout(PRAZO)
        .send()
        .await
        .map_err(|e| erro_de_rede(&e))?;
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
        ("ok", relato)
    };
    Resultado::novo(status, msg, s, "dados")
}

// ---------------------------------------------------------------- a checagem
pub async fn verificar(state: &AppState, c: &Conexao) -> Resultado {
    if c.slug == SLUG_CURSOR_CLI {
        return verificar_cursor_cli(state).await;
    }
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
        if let Some((nome, token)) = credencial(c, nomes_comuns(servico)) {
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
                    "Responde (HTTP {}), mas não há {nome} no ambiente da API para validar o token",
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
