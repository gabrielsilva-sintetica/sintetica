//! Repositório vivo na porta interna (B10, contrato 07 §4): árvore, arquivo, busca e commits de um repositório
//! **permitido**, só leitura, pela API do GitHub com o token fino de leitura (`GITHUB_READ_TOKEN`).
//! Regras: lista de repositórios (`PAINEL_REPOS_PERMITIDOS`); caminhos de segredo e pastas de dependência recusados;
//! arquivo até 200 KB e só texto; conteúdo com padrão de segredo é recusado; o token nunca aparece em resposta nem erro.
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
    q.get(chave).map(|s| s.trim()).filter(|s| !s.is_empty()).map(String::from)
}

// ---------------------------------------------------------------- regras de recusa (funções puras, testadas)
/// Pedaços de nome que indicam segredo. Compara por palavra inteira (`tokens.css` passa; `secrets.json` não).
fn nome_de_segredo(nome_minusculo: &str) -> bool {
    nome_minusculo
        .split(|c: char| !c.is_ascii_alphanumeric())
        .any(|p| matches!(p, "secret" | "secrets" | "credential" | "credentials" | "password" | "passwords" | "senha" | "senhas" | "segredo" | "segredos"))
}

fn segmento_proibido(seg: &str) -> bool {
    let b = seg.to_ascii_lowercase();
    let env_proibido = b.starts_with(".env") && !matches!(b.as_str(), ".env.example" | ".env.sample" | ".env.template");
    env_proibido
        || b == ".git"
        || b == ".ssh"
        || b == "node_modules"
        || b.starts_with("id_rsa")
        || b.starts_with("id_ed25519")
        || b.starts_with("id_ecdsa")
        || [".pem", ".key", ".pfx", ".p12", ".jks", ".keystore"].iter().any(|e| b.ends_with(e))
        || nome_de_segredo(&b)
}

/// Caminho relativo dentro do repositório: sem `..`, sem barra inicial ou invertida, sem controle, sem segredo.
pub fn caminho_repo_ok(p: &str) -> bool {
    !p.is_empty()
        && p.len() <= 300
        && !p.starts_with('/')
        && !p.contains('\\')
        && !p.chars().any(|c| c.is_control())
        && !p.split('/').any(|s| s.is_empty() || s == "." || s == ".." || segmento_proibido(s))
}

fn ref_ok(r: &str) -> bool {
    !r.is_empty()
        && r.len() <= 100
        && !r.contains("..")
        && !r.starts_with('/')
        && r.chars().all(|c| c.is_ascii_alphanumeric() || matches!(c, '.' | '_' | '-' | '/'))
}

/// Sequência de caracteres de "token" logo depois de `inicio` (letras, números, `_`, `-`).
fn comprimento_do_token(resto: &str) -> usize {
    resto.chars().take_while(|c| c.is_ascii_alphanumeric() || matches!(c, '_' | '-')).count()
}

/// Padrões de segredo (mesmo espírito do contrato 08 §4). Conteúdo que casar é recusado.
pub fn tem_padrao_de_segredo(t: &str) -> bool {
    const PREFIXOS: [(&str, usize); 11] = [
        ("sk-ant-", 20),
        ("ghp_", 30),
        ("gho_", 30),
        ("ghu_", 30),
        ("ghs_", 30),
        ("ghr_", 30),
        ("github_pat_", 30),
        ("AIza", 30),
        ("GOCSPX-", 15),
        ("xoxb-", 20),
        ("xoxp-", 20),
    ];
    for (prefixo, minimo) in PREFIXOS {
        let mut de = 0;
        while let Some(pos) = t[de..].find(prefixo) {
            let ini = de + pos + prefixo.len();
            if comprimento_do_token(&t[ini..]) >= minimo {
                return true;
            }
            de = ini;
        }
    }
    // chave de acesso da AWS: AKIA + 16 maiúsculas/dígitos
    let mut de = 0;
    while let Some(pos) = t[de..].find("AKIA") {
        let ini = de + pos + 4;
        let bloco: String = t[ini..].chars().take(16).collect();
        if bloco.len() == 16 && bloco.chars().all(|c| c.is_ascii_uppercase() || c.is_ascii_digit()) {
            return true;
        }
        de = ini;
    }
    if t.contains("-----BEGIN") && t.contains("PRIVATE KEY-----") {
        return true;
    }
    // JWT: eyJ... . eyJ...
    let mut de = 0;
    while let Some(pos) = t[de..].find("eyJ") {
        let ini = de + pos + 3;
        let n = comprimento_do_token(&t[ini..]);
        if n >= 15 && t[ini + n..].starts_with(".eyJ") {
            return true;
        }
        de = ini;
    }
    false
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
fn repo_permitido(state: &AppState, q: &HashMap<String, String>) -> Result<String, AppError> {
    let repo = texto(q, "repo")
        .or_else(|| state.config.repos_permitidos.first().cloned())
        .ok_or_else(|| AppError::ValidationFailed("Informe 'repo'".to_string()))?;
    if !state.config.repos_permitidos.iter().any(|r| *r == repo) {
        return Err(AppError::Forbidden(format!("O repositório '{repo}' não está na lista permitida")));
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
        .map_err(|_| AppError::UpstreamFailed("Não foi possível falar com o GitHub agora".to_string()))?;
    match r.status().as_u16() {
        200 => r.json::<Value>().await.map_err(|_| AppError::UpstreamFailed("Resposta inesperada do GitHub".to_string())),
        404 => Err(AppError::NotFound("O GitHub não encontrou esse recurso (repositório, ramo ou caminho)".to_string())),
        401 | 403 | 429 => Err(AppError::UpstreamFailed("O GitHub recusou a leitura (token sem permissão ou limite de uso)".to_string())),
        422 => Err(AppError::ValidationFailed("O GitHub não aceitou a consulta".to_string())),
        s => Err(AppError::UpstreamFailed(format!("O GitHub respondeu {s}"))),
    }
}

async fn ramo_padrao(state: &AppState, repo: &str) -> Result<String, AppError> {
    let v = github(state, &format!("/repos/{repo}"), "application/vnd.github+json").await?;
    Ok(v["default_branch"].as_str().unwrap_or("main").to_string())
}

fn ref_da_consulta(q: &HashMap<String, String>) -> Result<Option<String>, AppError> {
    match texto(q, "ref") {
        None => Ok(None),
        Some(r) if ref_ok(&r) => Ok(Some(r)),
        Some(_) => Err(AppError::ValidationFailed("'ref' inválido (use o nome do ramo, a tag ou o hash)".to_string())),
    }
}

// ---------------------------------------------------------------- árvore
async fn arvore(State(state): State<AppState>, _s: Sessao, Query(q): Filtros) -> Result<Json<Value>, AppError> {
    let repo = repo_permitido(&state, &q)?;
    let prefixo = match texto(&q, "path") {
        Some(p) => {
            let p = p.trim_matches('/').to_string();
            if !caminho_repo_ok(&p) {
                return Err(AppError::ValidationFailed("Caminho recusado (sem '..', fora de segredos e pastas de dependência)".to_string()));
            }
            Some(p)
        }
        None => None,
    };
    let profundidade = texto(&q, "depth").and_then(|v| v.parse::<usize>().ok()).unwrap_or(2).clamp(1, 6);
    let limite = texto(&q, "limit").and_then(|v| v.parse::<usize>().ok()).unwrap_or(300).clamp(1, 1000);
    let ref_ = match ref_da_consulta(&q)? {
        Some(r) => r,
        None => ramo_padrao(&state, &repo).await?,
    };
    let v = github(&state, &format!("/repos/{repo}/git/trees/{}?recursive=1", codificar_caminho(&ref_)), "application/vnd.github+json").await?;
    let entradas = v["tree"].as_array().cloned().unwrap_or_default();

    let base = prefixo.as_deref().map(|p| format!("{p}/")).unwrap_or_default();
    let mut itens: BTreeMap<String, Value> = BTreeMap::new();
    for e in &entradas {
        let Some(caminho) = e["path"].as_str() else { continue };
        let Some(relativo) = caminho.strip_prefix(&base) else { continue };
        if relativo.is_empty() || caminho.split('/').any(|s| PASTAS_IGNORADAS.contains(&s) || segmento_proibido(s)) {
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
            let item = itens.entry(pasta.clone()).or_insert_with(|| json!({ "path": pasta, "type": "dir", "files": 0 }));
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
async fn arquivo(State(state): State<AppState>, _s: Sessao, Query(q): Filtros) -> Result<Json<Value>, AppError> {
    let repo = repo_permitido(&state, &q)?;
    let caminho = texto(&q, "path").ok_or_else(|| AppError::ValidationFailed("Informe 'path'".to_string()))?;
    if !caminho_repo_ok(&caminho) {
        return Err(AppError::ValidationFailed("Caminho recusado: use um caminho relativo, sem '..', fora de arquivos de segredo".to_string()));
    }
    let ref_ = ref_da_consulta(&q)?;
    let mut rota = format!("/repos/{repo}/contents/{}", codificar_caminho(&caminho));
    if let Some(r) = &ref_ {
        rota.push_str(&format!("?ref={}", codificar(r)));
    }
    let v = github(&state, &rota, "application/vnd.github+json").await?;
    if v.is_array() {
        return Err(AppError::ValidationFailed("Isso é uma pasta: use 'listar_arvore_repo'".to_string()));
    }
    if v["type"] != "file" {
        return Err(AppError::ValidationFailed("Só arquivos comuns podem ser lidos".to_string()));
    }
    let tamanho = v["size"].as_u64().unwrap_or(0);
    if tamanho > TAMANHO_MAXIMO_ARQUIVO {
        return Err(AppError::ValidationFailed(format!("Arquivo grande demais ({tamanho} bytes; o limite é {TAMANHO_MAXIMO_ARQUIVO})")));
    }
    let bytes = base64_decodificar(v["content"].as_str().unwrap_or(""))
        .ok_or_else(|| AppError::UpstreamFailed("Conteúdo do arquivo em formato inesperado".to_string()))?;
    let conteudo = String::from_utf8(bytes).map_err(|_| AppError::ValidationFailed("Arquivo binário: só texto pode ser lido".to_string()))?;
    if tem_padrao_de_segredo(&conteudo) {
        return Err(AppError::Forbidden("Leitura recusada: o arquivo contém um padrão de segredo (avise o Gabriel para trocar a credencial)".to_string()));
    }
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
/// A busca do GitHub aceita qualificadores (`repo:`, `org:`, `user:`...) dentro do termo. Como a consulta final leva
/// `repo:<permitido>`, um `repo:outro/privado` injetado ampliaria a busca para outros repositórios que o token enxerga.
/// Por isso o termo não pode conter `:`; aspas e quebras de linha também ficam de fora.
fn termo_de_busca_ok(t: &str) -> bool {
    !t.is_empty() && t.chars().count() <= 100 && !t.contains(':') && !t.contains('"') && !t.chars().any(|c| c.is_control())
}

async fn buscar(State(state): State<AppState>, _s: Sessao, Query(q): Filtros) -> Result<Json<Value>, AppError> {
    let repo = repo_permitido(&state, &q)?;
    let termo = texto(&q, "q").ok_or_else(|| AppError::ValidationFailed("Informe 'q' (o texto a procurar)".to_string()))?;
    if !termo_de_busca_ok(&termo) {
        return Err(AppError::ValidationFailed("Termo recusado: até 100 caracteres, sem ':' nem aspas".to_string()));
    }
    let mut consulta = format!("{termo} repo:{repo}");
    if let Some(p) = texto(&q, "path") {
        let p = p.trim_matches('/').to_string();
        if !caminho_repo_ok(&p) {
            return Err(AppError::ValidationFailed("Caminho recusado".to_string()));
        }
        consulta.push_str(&format!(" path:{p}"));
    }
    let limite = texto(&q, "limit").and_then(|v| v.parse::<usize>().ok()).unwrap_or(10).clamp(1, 30);
    let v = github(
        &state,
        &format!("/search/code?q={}&per_page={limite}", codificar(&consulta)),
        "application/vnd.github.text-match+json",
    )
    .await?;
    let mut resultados = Vec::new();
    for item in v["items"].as_array().cloned().unwrap_or_default() {
        let Some(caminho) = item["path"].as_str() else { continue };
        if !caminho_repo_ok(caminho) || caminho.split('/').any(|s| PASTAS_IGNORADAS.contains(&s)) {
            continue;
        }
        let trechos: Vec<String> = item["text_matches"]
            .as_array()
            .map(|a| {
                a.iter()
                    .filter_map(|m| m["fragment"].as_str())
                    .map(|f| {
                        if tem_padrao_de_segredo(f) {
                            "[trecho omitido: padrão de segredo]".to_string()
                        } else {
                            f.chars().take(400).collect()
                        }
                    })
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
async fn commits(State(state): State<AppState>, _s: Sessao, Query(q): Filtros) -> Result<Json<Value>, AppError> {
    let repo = repo_permitido(&state, &q)?;
    let limite = texto(&q, "limit").and_then(|v| v.parse::<usize>().ok()).unwrap_or(15).clamp(1, 50);
    let mut rota = format!("/repos/{repo}/commits?per_page={limite}");
    if let Some(r) = ref_da_consulta(&q)? {
        rota.push_str(&format!("&sha={}", codificar(&r)));
    }
    if let Some(p) = texto(&q, "path") {
        if !caminho_repo_ok(&p) {
            return Err(AppError::ValidationFailed("Caminho recusado".to_string()));
        }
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
    fn caminhos_de_segredo_e_travessia_sao_recusados() {
        for ruim in [
            "", "/etc/passwd", "../x", "a/../b", "a//b", "./a", "a\\b", ".env", ".env.local", "apps/x/.env.production", ".git/config",
            "node_modules/x/index.js", "chaves/id_rsa", "id_ed25519.pub", "certs/servidor.pem", "a/privada.key", "config/secrets.json",
            "docs/senha.md", "x/credentials.yaml", ".ssh/known_hosts",
        ] {
            assert!(!caminho_repo_ok(ruim), "devia recusar: {ruim:?}");
        }
    }

    #[test]
    fn caminhos_comuns_passam() {
        for ok in [
            "CLAUDE.md", "painel/00_PLANO_MESTRE.md", "apps/painel/app/(painel)/chat/page.tsx", "apps/painel/app/%5Fkit/page.tsx",
            "packages/ui/src/styles/tokens.css", "services/agente/.env.example", "crates/a2a-core/src/lib.rs", "apps/painel/app/api/[...path]/route.ts",
        ] {
            assert!(caminho_repo_ok(ok), "devia aceitar: {ok:?}");
        }
    }

    #[test]
    fn padroes_de_segredo_no_conteudo() {
        let falsos = [
            format!("{}{}", "sk-ant-", "a".repeat(30)),
            format!("{}{}", "ghp_", "A1".repeat(20)),
            format!("{}{}", "github_pat_", "x".repeat(40)),
            format!("{}{}", "AKIA", "ABCDEFGHIJKLMNOP"),
            format!("{}{}", "GOCSPX-", "a".repeat(20)),
            format!("-----BEGIN {} KEY-----\nabc", "RSA PRIVATE"),
            format!("{}.{}", format!("eyJ{}", "a".repeat(20)), format!("eyJ{}", "b".repeat(20))),
        ];
        for f in &falsos {
            assert!(tem_padrao_de_segredo(f), "devia detectar um dos padrões (início: {})", &f[..8]);
        }
        for ok in ["use a variável ANTHROPIC_API_KEY", "ghp_ curto", "sk-ant- sem chave", "AKIA seguido de poucas letras", "eyJ nao e jwt"] {
            assert!(!tem_padrao_de_segredo(ok), "falso positivo: {ok}");
        }
    }

    #[test]
    fn termo_de_busca_nao_aceita_qualificador() {
        assert!(termo_de_busca_ok("AGENTE_URL"));
        assert!(termo_de_busca_ok("fn main"));
        for ruim in ["repo:outra/privado", "org:x", "a\"b", "", "linha\nnova", &"x".repeat(101)] {
            assert!(!termo_de_busca_ok(ruim), "devia recusar {ruim:?}");
        }
    }

    #[test]
    fn base64_do_github_decodifica() {
        assert_eq!(base64_decodificar("SGVsbG8s\nIG11bmRvIQ==\n").unwrap(), b"Hello, mundo!");
        assert!(base64_decodificar("ab$c").is_none());
    }

    #[test]
    fn codificacao_de_caminho() {
        assert_eq!(codificar_caminho("apps/painel/app/(painel)/x y.tsx"), "apps/painel/app/%28painel%29/x%20y.tsx");
    }
}
