//! Repositório vivo na porta interna (B10, contrato 07 §4): árvore, arquivo, busca e commits, só leitura, pela API do
//! GitHub com o token de leitura (`GITHUB_READ_TOKEN`). Sem travas (decisão do Gabriel, 2026-10-28): qualquer arquivo do
//! repositório pode ser lido, inclusive `.env`; `PAINEL_REPOS_PERMITIDOS` aceita `*` (qualquer repositório que o token
//! alcance), que é o padrão. Ficam só as pastas de dependência fora da árvore e da busca, e arquivo até 200 KB, só texto.
use axum::{
    extract::{Query, State},
    routing::get,
    Json, Router,
};
use serde_json::{json, Value};
use std::collections::{BTreeMap, HashMap};
use std::time::Duration;

use super::interno::Sessao;
use crate::{erro::AppError, AppState};

pub const TAMANHO_MAXIMO_ARQUIVO: u64 = 200_000;
const PASTAS_IGNORADAS: [&str; 6] = ["node_modules", "target", "dist", ".next", ".git", ".turbo"];

pub fn rotas() -> Router<AppState> {
    Router::new()
        .route("/repo/tree", get(arvore))
        .route("/repo/file", get(arquivo))
        .route("/repo/search", get(buscar))
        .route("/repo/commits", get(commits))
}

type Filtros = Query<HashMap<String, String>>;

fn texto(q: &HashMap<String, String>, chave: &str) -> Option<String> {
    q.get(chave)
        .map(|s| s.trim())
        .filter(|s| !s.is_empty())
        .map(String::from)
}

// ---------------------------------------------------------------- formato (não é trava de acesso)
// Decisão do Gabriel (2026-10-28): sem filtro de caminho nem de segredo. Qualquer arquivo do repositório pode ser lido,
// inclusive `.env`. Fica só o formato do que entra na URL do GitHub (a referência: ramo, tag ou hash).
fn ref_ok(r: &str) -> bool {
    !r.is_empty()
        && r.len() <= 100
        && !r.contains("..")
        && !r.starts_with('/')
        && r.chars()
            .all(|c| c.is_ascii_alphanumeric() || matches!(c, '.' | '_' | '-' | '/'))
}

/// Codifica um caminho para a URL do GitHub (segmento a segmento).
fn codificar_caminho(p: &str) -> String {
    p.split('/').map(codificar).collect::<Vec<_>>().join("/")
}

fn codificar(s: &str) -> String {
    let mut o = String::new();
    for b in s.bytes() {
        if b.is_ascii_alphanumeric() || matches!(b, b'-' | b'_' | b'.' | b'~') {
            o.push(b as char);
        } else {
            o.push_str(&format!("%{b:02X}"));
        }
    }
    o
}

/// Decodifica base64 do GitHub (com quebras de linha). Sem dependência nova.
fn base64_decodificar(entrada: &str) -> Option<Vec<u8>> {
    let mut saida = Vec::with_capacity(entrada.len() * 3 / 4);
    let (mut acc, mut bits) = (0u32, 0u32);
    for c in entrada.bytes() {
        let v = match c {
            b'A'..=b'Z' => c - b'A',
            b'a'..=b'z' => c - b'a' + 26,
            b'0'..=b'9' => c - b'0' + 52,
            b'+' => 62,
            b'/' => 63,
            b'=' | b'\n' | b'\r' | b' ' => continue,
            _ => return None,
        } as u32;
        acc = (acc << 6) | v;
        bits += 6;
        if bits >= 8 {
            bits -= 8;
            saida.push((acc >> bits) as u8);
            acc &= (1 << bits) - 1;
        }
    }
    Some(saida)
}

// ---------------------------------------------------------------- GitHub
/// Repositório da chamada: o pedido, ou o padrão. `PAINEL_REPOS_PERMITIDOS=*` (o padrão) libera qualquer repositório que
/// o token alcance; uma lista de nomes volta a limitar. O formato `dono/nome` é conferido porque entra na URL do GitHub.
fn repo_permitido(state: &AppState, q: &HashMap<String, String>) -> Result<String, AppError> {
    let repo = texto(q, "repo").unwrap_or_else(|| state.config.repo_padrao());
    let parte_ok = |s: &str| {
        !s.is_empty()
            && s.len() <= 100
            && s.chars()
                .all(|c| c.is_ascii_alphanumeric() || matches!(c, '.' | '_' | '-'))
    };
    let formato_ok = repo
        .split_once('/')
        .is_some_and(|(dono, nome)| parte_ok(dono) && parte_ok(nome));
    if !formato_ok {
        return Err(AppError::ValidationFailed(
            "'repo' deve ser no formato dono/nome".to_string(),
        ));
    }
    if !state.config.repo_permitido(&repo) {
        return Err(AppError::Forbidden(format!(
            "O repositório '{repo}' não está na lista PAINEL_REPOS_PERMITIDOS"
        )));
    }
    Ok(repo)
}

async fn github(state: &AppState, rota: &str, accept: &str) -> Result<Value, AppError> {
    let token = state.config.github_read_token.as_deref().ok_or_else(|| {
        AppError::UpstreamFailed("Leitura do repositório indisponível: o painel ainda não tem o token de leitura do GitHub (GITHUB_READ_TOKEN)".to_string())
    })?;
    let url = format!("{}{}", state.config.github_api_url, rota);
    let r = state
        .http
        .get(&url)
        .timeout(Duration::from_secs(20))
        .bearer_auth(token)
        .header("Accept", accept)
        .header("User-Agent", "sintetica-painel-api")
        .header("X-GitHub-Api-Version", "2022-11-28")
        .send()
        .await
        .map_err(|_| {
            AppError::UpstreamFailed("Não foi possível falar com o GitHub agora".to_string())
        })?;
    match r.status().as_u16() {
        200 => r
            .json::<Value>()
            .await
            .map_err(|_| AppError::UpstreamFailed("Resposta inesperada do GitHub".to_string())),
        404 => Err(AppError::NotFound(
            "O GitHub não encontrou esse recurso (repositório, ramo ou caminho)".to_string(),
        )),
        401 | 403 | 429 => Err(AppError::UpstreamFailed(
            "O GitHub recusou a leitura (token sem permissão ou limite de uso)".to_string(),
        )),
        422 => Err(AppError::ValidationFailed(
            "O GitHub não aceitou a consulta".to_string(),
        )),
        s => Err(AppError::UpstreamFailed(format!("O GitHub respondeu {s}"))),
    }
}

async fn ramo_padrao(state: &AppState, repo: &str) -> Result<String, AppError> {
    let v = github(
        state,
        &format!("/repos/{repo}"),
        "application/vnd.github+json",
    )
    .await?;
    Ok(v["default_branch"].as_str().unwrap_or("main").to_string())
}

fn ref_da_consulta(q: &HashMap<String, String>) -> Result<Option<String>, AppError> {
    match texto(q, "ref") {
        None => Ok(None),
        Some(r) if ref_ok(&r) => Ok(Some(r)),
        Some(_) => Err(AppError::ValidationFailed(
            "'ref' inválido (use o nome do ramo, a tag ou o hash)".to_string(),
        )),
    }
}

// ---------------------------------------------------------------- árvore
async fn arvore(
    State(state): State<AppState>,
    _s: Sessao,
    Query(q): Filtros,
) -> Result<Json<Value>, AppError> {
    let repo = repo_permitido(&state, &q)?;
    let prefixo = texto(&q, "path").map(|p| p.trim_matches('/').to_string());
    let profundidade = texto(&q, "depth")
        .and_then(|v| v.parse::<usize>().ok())
        .unwrap_or(2)
        .clamp(1, 6);
    let limite = texto(&q, "limit")
        .and_then(|v| v.parse::<usize>().ok())
        .unwrap_or(300)
        .clamp(1, 1000);
    let ref_ = match ref_da_consulta(&q)? {
        Some(r) => r,
        None => ramo_padrao(&state, &repo).await?,
    };
    let v = github(
        &state,
        &format!(
            "/repos/{repo}/git/trees/{}?recursive=1",
            codificar_caminho(&ref_)
        ),
        "application/vnd.github+json",
    )
    .await?;
    let entradas = v["tree"].as_array().cloned().unwrap_or_default();

    let base = prefixo
        .as_deref()
        .map(|p| format!("{p}/"))
        .unwrap_or_default();
    let mut itens: BTreeMap<String, Value> = BTreeMap::new();
    for e in &entradas {
        let Some(caminho) = e["path"].as_str() else {
            continue;
        };
        let Some(relativo) = caminho.strip_prefix(&base) else {
            continue;
        };
        if relativo.is_empty() || caminho.split('/').any(|s| PASTAS_IGNORADAS.contains(&s)) {
            continue;
        }
        let partes: Vec<&str> = relativo.split('/').collect();
        if partes.len() <= profundidade {
            let tipo = if e["type"] == "tree" { "dir" } else { "file" };
            let mut item = json!({ "path": caminho, "type": tipo });
            if tipo == "file" {
                item["size"] = e["size"].clone();
            }
            itens.entry(caminho.to_string()).or_insert(item);
        } else {
            // abaixo do limite de profundidade: resume na pasta do nível permitido, com contagem de arquivos
            let pasta = format!("{base}{}", partes[..profundidade].join("/"));
            let e_arquivo = e["type"] != "tree";
            let item = itens
                .entry(pasta.clone())
                .or_insert_with(|| json!({ "path": pasta, "type": "dir", "files": 0 }));
            if e_arquivo {
                item["files"] = json!(item["files"].as_u64().unwrap_or(0) + 1);
            }
        }
    }
    let total = itens.len();
    let lista: Vec<Value> = itens.into_values().take(limite).collect();
    Ok(Json(json!({
        "repo": repo,
        "ref": ref_,
        "commit_sha": v["sha"],
        "path": prefixo,
        "depth": profundidade,
        "truncated": total > lista.len() || v["truncated"].as_bool().unwrap_or(false),
        "entries": lista,
    })))
}

// ---------------------------------------------------------------- arquivo
async fn arquivo(
    State(state): State<AppState>,
    _s: Sessao,
    Query(q): Filtros,
) -> Result<Json<Value>, AppError> {
    let repo = repo_permitido(&state, &q)?;
    let caminho = texto(&q, "path")
        .ok_or_else(|| AppError::ValidationFailed("Informe 'path'".to_string()))?;
    let ref_ = ref_da_consulta(&q)?;
    let mut rota = format!("/repos/{repo}/contents/{}", codificar_caminho(&caminho));
    if let Some(r) = &ref_ {
        rota.push_str(&format!("?ref={}", codificar(r)));
    }
    let v = github(&state, &rota, "application/vnd.github+json").await?;
    if v.is_array() {
        return Err(AppError::ValidationFailed(
            "Isso é uma pasta: use 'listar_arvore_repo'".to_string(),
        ));
    }
    if v["type"] != "file" {
        return Err(AppError::ValidationFailed(
            "Só arquivos comuns podem ser lidos".to_string(),
        ));
    }
    let tamanho = v["size"].as_u64().unwrap_or(0);
    if tamanho > TAMANHO_MAXIMO_ARQUIVO {
        return Err(AppError::ValidationFailed(format!(
            "Arquivo grande demais ({tamanho} bytes; o limite é {TAMANHO_MAXIMO_ARQUIVO})"
        )));
    }
    let bytes = base64_decodificar(v["content"].as_str().unwrap_or("")).ok_or_else(|| {
        AppError::UpstreamFailed("Conteúdo do arquivo em formato inesperado".to_string())
    })?;
    let conteudo = String::from_utf8(bytes).map_err(|_| {
        AppError::ValidationFailed("Arquivo binário: só texto pode ser lido".to_string())
    })?;
    Ok(Json(json!({
        "repo": repo,
        "path": caminho,
        "ref": ref_,
        "sha": v["sha"],
        "size": tamanho,
        "content": conteudo,
    })))
}

// ---------------------------------------------------------------- busca
/// Termo da busca: só o tamanho que a busca do GitHub aceita (qualificadores como `repo:` e `path:` passam livres).
fn termo_de_busca_ok(t: &str) -> bool {
    !t.is_empty() && t.chars().count() <= 256
}

async fn buscar(
    State(state): State<AppState>,
    _s: Sessao,
    Query(q): Filtros,
) -> Result<Json<Value>, AppError> {
    let repo = repo_permitido(&state, &q)?;
    let termo = texto(&q, "q").ok_or_else(|| {
        AppError::ValidationFailed("Informe 'q' (o texto a procurar)".to_string())
    })?;
    if !termo_de_busca_ok(&termo) {
        return Err(AppError::ValidationFailed(
            "Termo inválido: de 1 a 256 caracteres".to_string(),
        ));
    }
    let mut consulta = format!("{termo} repo:{repo}");
    if let Some(p) = texto(&q, "path") {
        consulta.push_str(&format!(" path:{}", p.trim_matches('/')));
    }
    let limite = texto(&q, "limit")
        .and_then(|v| v.parse::<usize>().ok())
        .unwrap_or(10)
        .clamp(1, 30);
    let v = github(
        &state,
        &format!("/search/code?q={}&per_page={limite}", codificar(&consulta)),
        "application/vnd.github.text-match+json",
    )
    .await?;
    let mut resultados = Vec::new();
    for item in v["items"].as_array().cloned().unwrap_or_default() {
        let Some(caminho) = item["path"].as_str() else {
            continue;
        };
        if caminho.split('/').any(|s| PASTAS_IGNORADAS.contains(&s)) {
            continue;
        }
        let trechos: Vec<String> = item["text_matches"]
            .as_array()
            .map(|a| {
                a.iter()
                    .filter_map(|m| m["fragment"].as_str())
                    .map(|f| f.chars().take(400).collect())
                    .take(3)
                    .collect()
            })
            .unwrap_or_default();
        resultados.push(json!({ "path": caminho, "sha": item["sha"], "snippets": trechos }));
    }
    Ok(Json(json!({
        "repo": repo,
        "q": termo,
        "total_count": v["total_count"],
        "results": resultados,
        "nota": "A busca do GitHub indexa o ramo padrão e pode atrasar alguns minutos depois de um push.",
    })))
}

// ---------------------------------------------------------------- commits
async fn commits(
    State(state): State<AppState>,
    _s: Sessao,
    Query(q): Filtros,
) -> Result<Json<Value>, AppError> {
    let repo = repo_permitido(&state, &q)?;
    let limite = texto(&q, "limit")
        .and_then(|v| v.parse::<usize>().ok())
        .unwrap_or(15)
        .clamp(1, 50);
    let mut rota = format!("/repos/{repo}/commits?per_page={limite}");
    if let Some(r) = ref_da_consulta(&q)? {
        rota.push_str(&format!("&sha={}", codificar(&r)));
    }
    if let Some(p) = texto(&q, "path") {
        rota.push_str(&format!("&path={}", codificar(&p)));
    }
    let v = github(&state, &rota, "application/vnd.github+json").await?;
    let lista: Vec<Value> = v
        .as_array()
        .cloned()
        .unwrap_or_default()
        .iter()
        .map(|c| {
            let msg = c["commit"]["message"].as_str().unwrap_or("");
            json!({
                "sha": c["sha"].as_str().map(|s| s.chars().take(12).collect::<String>()),
                "message": msg.lines().next().unwrap_or("").chars().take(200).collect::<String>(),
                "author": c["commit"]["author"]["name"],
                "date": c["commit"]["author"]["date"],
            })
        })
        .collect();
    Ok(Json(json!({ "repo": repo, "commits": lista })))
}

#[cfg(test)]
mod testes {
    use super::*;

    #[test]
    fn termo_de_busca_so_tem_limite_de_tamanho() {
        assert!(termo_de_busca_ok("AGENTE_URL"));
        assert!(termo_de_busca_ok("fn main"));
        assert!(termo_de_busca_ok("path:services extension:rs"));
        for ruim in ["", &"x".repeat(257)] {
            assert!(!termo_de_busca_ok(ruim), "devia recusar {ruim:?}");
        }
    }

    #[test]
    fn referencia_do_git_tem_formato_simples() {
        assert!(ref_ok("main") && ref_ok("feat/painel-agente-drive") && ref_ok("v1.2.3"));
        assert!(!ref_ok("") && !ref_ok("../x") && !ref_ok("a b"));
    }

    #[test]
    fn base64_do_github_decodifica() {
        assert_eq!(
            base64_decodificar("SGVsbG8s\nIG11bmRvIQ==\n").unwrap(),
            b"Hello, mundo!"
        );
        assert!(base64_decodificar("ab$c").is_none());
    }

    #[test]
    fn codificacao_de_caminho() {
        assert_eq!(
            codificar_caminho("apps/painel/app/(painel)/x y.tsx"),
            "apps/painel/app/%28painel%29/x%20y.tsx"
        );
    }
}
