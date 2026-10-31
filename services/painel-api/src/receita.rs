//! Receita Federal por código (BrasilAPI, grátis e sem chave): dado público do CNPJ guardado no cadastro do cliente.
//! Sem tela nem módulo: roda dentro de Clientes e CRM. Quando um cliente é gravado com `cnpj`, e a cada 10 minutos
//! para quem já tem CNPJ, consulta `https://brasilapi.com.br/api/cnpj/v1/<14 dígitos>` e grava o resumo em
//! `clients.metadata.receita` (+ `receita_em`); `legal_name` e `city` só são preenchidos quando estão vazios. O CNPJ
//! digitado nunca é trocado (dúvida de CNPJ continua sendo decisão do Gabriel). O agente lê o resumo pronto em
//! `ver_cliente` e só pesquisa a fundo o que a Receita não diz. Falha de rede é aviso no log, nunca erro para quem gravou.
use std::time::Duration;

use serde_json::{json, Map, Value};
use sqlx::Row;

use crate::{erro::AppError, rotas::interno_colecoes::chamar, AppState};

const URL_DA_RECEITA: &str = "https://brasilapi.com.br/api/cnpj/v1";
const PRAZO: Duration = Duration::from_secs(20);
const DIAS_ENTRE_CONSULTAS: i32 = 7;
const CLIENTES_POR_VOLTA: i64 = 20;
const SOCIOS_NO_RESUMO: usize = 12;
const CNAES_NO_RESUMO: usize = 5;
const TENTATIVAS_NO_429: u32 = 2;
const ESPERA_NO_429: Duration = Duration::from_secs(8);
const ESPERA_ENTRE_CLIENTES: Duration = Duration::from_secs(10);

/// Os 14 dígitos de um CNPJ escrito de qualquer jeito ("18.191.419/0001-33 (a confirmar)"). `None` se não forem 14.
pub fn so_digitos(texto: &str) -> Option<String> {
    let d: String = texto.chars().filter(char::is_ascii_digit).collect();
    (d.len() == 14).then_some(d)
}

/// 00.000.000/0000-00
pub fn formatar(digitos: &str) -> String {
    if digitos.len() != 14 {
        return digitos.to_string();
    }
    format!(
        "{}.{}.{}/{}-{}",
        &digitos[0..2],
        &digitos[2..5],
        &digitos[5..8],
        &digitos[8..12],
        &digitos[12..14]
    )
}

fn texto<'a>(v: &'a Value, campo: &str) -> &'a str {
    v.get(campo).and_then(Value::as_str).map(str::trim).unwrap_or_default()
}

/// "BELO HORIZONTE" -> "Belo Horizonte" (preposições minúsculas).
pub fn capitalizar(s: &str) -> String {
    s.split_whitespace()
        .map(|p| {
            let p = p.to_lowercase();
            if matches!(p.as_str(), "de" | "da" | "do" | "das" | "dos" | "e") {
                return p;
            }
            let mut c = p.chars();
            c.next().map(|f| f.to_uppercase().collect::<String>() + c.as_str()).unwrap_or_default()
        })
        .collect::<Vec<_>>()
        .join(" ")
}

fn nao_vazio(s: &str) -> Value {
    if s.is_empty() {
        Value::Null
    } else {
        json!(s)
    }
}

/// O que interessa da resposta da BrasilAPI, no formato guardado no cadastro.
pub fn resumo(v: &Value) -> Value {
    let endereco = [
        format!("{} {}", texto(v, "descricao_tipo_de_logradouro"), texto(v, "logradouro")).trim().to_string(),
        texto(v, "numero").to_string(),
        texto(v, "complemento").to_string(),
        texto(v, "bairro").to_string(),
        format!("{} - {}", capitalizar(texto(v, "municipio")), texto(v, "uf")),
        texto(v, "cep").to_string(),
    ]
    .into_iter()
    .filter(|p| !p.is_empty() && p != " - ")
    .collect::<Vec<_>>()
    .join(", ");
    let socios: Vec<Value> = v["qsa"]
        .as_array()
        .map(|l| {
            l.iter()
                .take(SOCIOS_NO_RESUMO)
                .map(|s| json!({ "nome": capitalizar(texto(s, "nome_socio")), "qualificacao": texto(s, "qualificacao_socio") }))
                .collect()
        })
        .unwrap_or_default();
    let cnaes: Vec<Value> = v["cnaes_secundarios"]
        .as_array()
        .map(|l| {
            l.iter()
                .take(CNAES_NO_RESUMO)
                .map(|c| json!({ "codigo": c["codigo"], "descricao": texto(c, "descricao") }))
                .collect()
        })
        .unwrap_or_default();
    let telefone = texto(v, "ddd_telefone_1");
    json!({
        "cnpj": formatar(&v["cnpj"].as_str().map(str::to_string).unwrap_or_else(|| v["cnpj"].to_string().trim_matches('"').to_string())),
        "razao_social": texto(v, "razao_social"),
        "nome_fantasia": nao_vazio(texto(v, "nome_fantasia")),
        "situacao": texto(v, "descricao_situacao_cadastral"),
        "situacao_desde": nao_vazio(texto(v, "data_situacao_cadastral")),
        "abertura": nao_vazio(texto(v, "data_inicio_atividade")),
        "natureza_juridica": texto(v, "natureza_juridica"),
        "porte": texto(v, "porte"),
        "capital_social": v.get("capital_social").cloned().unwrap_or(Value::Null),
        "cnae": { "codigo": v["cnae_fiscal"], "descricao": texto(v, "cnae_fiscal_descricao") },
        "cnaes_secundarios": cnaes,
        "matriz": texto(v, "descricao_identificador_matriz_filial").eq_ignore_ascii_case("MATRIZ"),
        "municipio": capitalizar(texto(v, "municipio")),
        "uf": texto(v, "uf"),
        "endereco": endereco,
        "telefone": nao_vazio(telefone),
        "email": nao_vazio(texto(v, "email")),
        "socios": socios,
        "fonte": "BrasilAPI (dados públicos da Receita Federal)",
    })
}

/// Consulta um CNPJ (qualquer formato) e devolve o resumo. 404 da Receita vira `NotFound`.
pub async fn consultar(state: &AppState, cnpj: &str) -> Result<Value, AppError> {
    let digitos = so_digitos(cnpj).ok_or_else(|| AppError::ValidationFailed("CNPJ precisa ter 14 dígitos".into()))?;
    // a BrasilAPI responde 429 quando há rajada: espera e tenta de novo uma vez antes de desistir
    let mut tentativa = 0;
    let r = loop {
        let r = state
            .http
            .get(format!("{URL_DA_RECEITA}/{digitos}"))
            .timeout(PRAZO)
            .send()
            .await
            .map_err(|e| AppError::UpstreamFailed(format!("BrasilAPI: {e}")))?;
        if r.status().as_u16() == 429 && tentativa < TENTATIVAS_NO_429 {
            tentativa += 1;
            tokio::time::sleep(ESPERA_NO_429 * tentativa).await;
            continue;
        }
        break r;
    };
    let status = r.status();
    if status.as_u16() == 404 {
        return Err(AppError::NotFound(format!("CNPJ {} não está na Receita", formatar(&digitos))));
    }
    if !status.is_success() {
        return Err(AppError::UpstreamFailed(format!("BrasilAPI respondeu {status}")));
    }
    let v: Value = r.json().await.map_err(|e| AppError::UpstreamFailed(format!("BrasilAPI: {e}")))?;
    Ok(resumo(&v))
}

/// Grava o resumo no cliente e preenche `legal_name` e `city` se estiverem vazios. Não mexe no CNPJ.
pub async fn atualizar_cliente(state: &AppState, slug: &str, cnpj: &str) -> Result<Value, AppError> {
    let r = consultar(state, cnpj).await?;
    let atual = sqlx::query("SELECT legal_name, city FROM painel.clients WHERE slug = $1")
        .bind(slug)
        .fetch_optional(&state.pool)
        .await?
        .ok_or_else(|| AppError::NotFound(format!("cliente {slug}")))?;
    let vazio = |c: &str| atual.get::<Option<String>, _>(c).map(|s| s.trim().is_empty()).unwrap_or(true);
    let mut p = Map::new();
    p.insert("slug".into(), json!(slug));
    p.insert("metadata".into(), json!({ "receita": r, "receita_em": chrono::Utc::now().to_rfc3339() }));
    if vazio("legal_name") && !texto(&r, "razao_social").is_empty() {
        p.insert("legal_name".into(), json!(capitalizar_razao(texto(&r, "razao_social"))));
    }
    if vazio("city") && !texto(&r, "municipio").is_empty() {
        p.insert("city".into(), json!(texto(&r, "municipio")));
    }
    chamar(state, "upsert_client", Value::Object(p)).await?;
    Ok(r)
}

/// Razão social em caixa normal, mantendo siglas que a Receita escreve em maiúsculas ("S.A", "LTDA").
fn capitalizar_razao(s: &str) -> String {
    s.split_whitespace()
        .map(|p| {
            if matches!(p, "LTDA" | "LTDA." | "S.A" | "S.A." | "S/A" | "ME" | "EPP" | "EIRELI" | "SA" | "SS") {
                p.to_string()
            } else {
                capitalizar(p)
            }
        })
        .collect::<Vec<_>>()
        .join(" ")
}

/// Depois de gravar um cliente (tela, Vega ou Edwin): se o corpo trouxe `cnpj`, atualiza a Receita sem travar a resposta.
pub fn depois_de_gravar(state: &AppState, corpo: &Map<String, Value>, resultado: &Value) {
    let Some(cnpj) = corpo.get("cnpj").and_then(Value::as_str).filter(|c| so_digitos(c).is_some()) else {
        return;
    };
    let Some(slug) = resultado.get("slug").and_then(Value::as_str) else {
        return;
    };
    let (state, slug, cnpj) = (state.clone(), slug.to_string(), cnpj.to_string());
    tokio::spawn(async move {
        if let Err(e) = atualizar_cliente(&state, &slug, &cnpj).await {
            tracing::warn!("receita de {slug}: {e}");
        }
    });
}

/// Agendador: clientes com CNPJ e Receita nunca consultada (ou com mais de 7 dias), até 20 por volta.
pub async fn atualizar_vencidos(state: &AppState) -> Result<usize, AppError> {
    let linhas = sqlx::query(
        "SELECT slug, cnpj FROM painel.clients
          WHERE cnpj IS NOT NULL AND btrim(cnpj) <> ''
            AND (metadata->>'receita_em' IS NULL
                 OR (metadata->>'receita_em')::timestamptz < now() - make_interval(days => $1))
          ORDER BY (metadata->>'receita_em') NULLS FIRST LIMIT $2",
    )
    .bind(DIAS_ENTRE_CONSULTAS)
    .bind(CLIENTES_POR_VOLTA)
    .fetch_all(&state.pool)
    .await?;
    let mut feitos = 0;
    for l in linhas {
        let (slug, cnpj): (String, String) = (l.get("slug"), l.get("cnpj"));
        if so_digitos(&cnpj).is_none() {
            continue;
        }
        match atualizar_cliente(state, &slug, &cnpj).await {
            Ok(_) => feitos += 1,
            Err(e) => {
                tracing::warn!("receita de {slug}: {e}");
                if e.to_string().contains("429") {
                    break; // a API pediu calma: o resto fica para a próxima rodada
                }
            }
        }
        tokio::time::sleep(ESPERA_ENTRE_CLIENTES).await;
    }
    Ok(feitos)
}

#[cfg(test)]
mod testes {
    use super::*;

    #[test]
    fn so_aceita_catorze_digitos_de_qualquer_jeito_de_escrever() {
        assert_eq!(so_digitos("18.191.419/0001-33 (a confirmar)").as_deref(), Some("18191419000133"));
        assert_eq!(so_digitos("64.269.898/0001-80 ou 12.924.456/0001-27"), None);
        assert_eq!(so_digitos("123"), None);
        assert_eq!(formatar("18191419000133"), "18.191.419/0001-33");
    }

    #[test]
    fn capitaliza_sem_estragar_preposicoes_nem_siglas() {
        assert_eq!(capitalizar("NOVA LIMA"), "Nova Lima");
        assert_eq!(capitalizar("ALEXANDRE CAFE DE ASSIS"), "Alexandre Cafe de Assis");
        assert_eq!(capitalizar_razao("AZZAS 2154 S.A"), "Azzas 2154 S.A");
        assert_eq!(capitalizar_razao("COLABOR CONSULTORIA E TREINAMENTO LTDA"), "Colabor Consultoria e Treinamento LTDA");
    }

    #[test]
    fn o_resumo_traz_o_que_importa_e_cabe_no_cadastro() {
        let v = json!({
            "cnpj": "16590234000176", "razao_social": "AZZAS 2154 S.A", "nome_fantasia": "AREZZO",
            "descricao_situacao_cadastral": "ATIVA", "data_situacao_cadastral": "2005-11-03",
            "data_inicio_atividade": "1972-09-14", "natureza_juridica": "Sociedade Anônima Aberta", "porte": "DEMAIS",
            "capital_social": 2317182500u64, "cnae_fiscal": 4643501, "cnae_fiscal_descricao": "Comércio atacadista de calçados",
            "descricao_identificador_matriz_filial": "MATRIZ", "municipio": "BELO HORIZONTE", "uf": "MG", "cep": "30112000",
            "descricao_tipo_de_logradouro": "RUA", "logradouro": "FERNANDES TOURINHO", "numero": "147", "bairro": "SAVASSI",
            "ddd_telefone_1": "5121295000", "email": null,
            "qsa": [{ "nome_socio": "ALEXANDRE CAFE BIRMAN", "qualificacao_socio": "Presidente" }],
            "cnaes_secundarios": [{ "codigo": 4646001, "descricao": "Comércio atacadista de cosméticos" }]
        });
        let r = resumo(&v);
        assert_eq!(r["cnpj"], "16.590.234/0001-76");
        assert_eq!(r["situacao"], "ATIVA");
        assert_eq!(r["municipio"], "Belo Horizonte");
        assert_eq!(r["matriz"], true);
        assert_eq!(r["email"], Value::Null);
        assert_eq!(r["socios"][0]["nome"], "Alexandre Cafe Birman");
        assert_eq!(r["endereco"], "RUA FERNANDES TOURINHO, 147, SAVASSI, Belo Horizonte - MG, 30112000");
        assert_eq!(r["capital_social"], 2317182500u64);
    }
}
