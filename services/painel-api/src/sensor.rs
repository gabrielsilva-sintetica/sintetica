//! Sensor do Drive (MET, método de eficiência): lista de graça as pastas dos clientes e grava o índice em
//! `painel.drive_arquivos` (`painel.drive_indexar`). Quem decide se vale gastar IA é `painel.rotina_precheck`, que lê só
//! esse índice. O sensor roda antes da pré-checagem de uma rotina com `sensor = 'drive'` (hoje, `clientes-diario`):
//! raiz da pasta do cliente e subpastas de primeiro nível, no máximo 3 páginas de 200 itens por pasta. Sem credencial
//! do Drive ou com erro numa pasta, devolve erro e a rotina roda do jeito antigo (a IA nunca fica sem a rotina).
use conector_drive::DriveFile;
use serde_json::{json, Value};
use sqlx::Row;

use crate::{drive, erro::AppError, AppState};

const PAGINAS_POR_PASTA: usize = 3;
const ITENS_POR_PAGINA: u32 = 200;

/// Resumo do que o sensor fez numa volta.
#[derive(Debug, Default, Clone, PartialEq, Eq)]
pub struct ResumoDoSensor {
    pub clientes: usize,
    pub itens: i64,
    pub novos: i64,
    pub alterados: i64,
    pub falhas: usize,
}

/// Item no formato que `painel.drive_indexar` espera (o mesmo de `drive::item`, com a pasta pai direta).
pub fn item_para_indice(f: &DriveFile, pasta: &str) -> Value {
    let mut v = drive::item(f);
    if let Some(o) = v.as_object_mut() {
        o.insert("parent".into(), json!(pasta));
    }
    v
}

/// Lista a pasta (até `PAGINAS_POR_PASTA` páginas). Devolve os arquivos e se a listagem veio inteira.
async fn listar_pasta(state: &AppState, pasta: &str) -> Result<(Vec<DriveFile>, bool), AppError> {
    let cliente = drive::cliente(state)?;
    let mut tudo = Vec::new();
    let mut token: Option<String> = None;
    for _ in 0..PAGINAS_POR_PASTA {
        let pagina = cliente
            .list_files(pasta, Some(ITENS_POR_PAGINA), token.as_deref())
            .await
            .map_err(drive::mapear)?;
        tudo.extend(pagina.files);
        token = pagina.next_page_token.filter(|t| !t.is_empty());
        if token.is_none() {
            return Ok((tudo, true));
        }
    }
    Ok((tudo, false))
}

/// Indexa uma pasta de cliente (raiz + subpastas de primeiro nível) e devolve as contagens do banco.
async fn indexar_cliente(state: &AppState, raiz: &str) -> Result<Value, AppError> {
    let (arquivos, mut completa) = listar_pasta(state, raiz).await?;
    let mut itens: Vec<Value> = arquivos.iter().map(|f| item_para_indice(f, raiz)).collect();
    for sub in arquivos.iter().filter(|f| f.is_folder()) {
        let (filhos, inteira) = listar_pasta(state, &sub.id).await?;
        completa &= inteira;
        itens.extend(filhos.iter().map(|f| item_para_indice(f, &sub.id)));
    }
    let corpo = json!({ "raiz_id": raiz, "itens": itens, "completa": completa });
    let linha = sqlx::query("SELECT painel.drive_indexar($1::jsonb) AS r")
        .bind(corpo)
        .fetch_one(&state.pool)
        .await?;
    Ok(linha.get::<Value, _>("r"))
}

/// Uma volta do sensor sobre todos os clientes que têm pasta do Drive.
pub async fn drive_dos_clientes(state: &AppState) -> Result<ResumoDoSensor, AppError> {
    drive::cliente(state)?;
    let pastas: Vec<String> = sqlx::query_scalar(
        "SELECT drive_folder_id FROM painel.clients WHERE drive_folder_id IS NOT NULL ORDER BY slug",
    )
    .fetch_all(&state.pool)
    .await?;
    let mut resumo = ResumoDoSensor {
        clientes: pastas.len(),
        ..Default::default()
    };
    for raiz in &pastas {
        match indexar_cliente(state, raiz).await {
            Ok(r) => {
                resumo.itens += r["itens"].as_i64().unwrap_or(0);
                resumo.novos += r["novos"].as_i64().unwrap_or(0);
                resumo.alterados += r["alterados"].as_i64().unwrap_or(0);
            }
            Err(e) => {
                resumo.falhas += 1;
                tracing::warn!("sensor do Drive: pasta {raiz}: {e}");
            }
        }
    }
    if resumo.falhas > 0 && resumo.falhas == resumo.clientes {
        return Err(AppError::Unavailable(
            "sensor do Drive: nenhuma pasta pôde ser listada".into(),
        ));
    }
    Ok(resumo)
}

#[cfg(test)]
mod testes {
    use super::*;

    fn arquivo(id: &str, mime: &str) -> DriveFile {
        serde_json::from_value(json!({
            "id": id, "name": "Contrato", "mimeType": mime, "size": "1200",
            "modifiedTime": "2026-10-20T10:00:00Z", "parents": ["RAIZ"]
        }))
        .expect("arquivo do Drive de teste")
    }

    #[test]
    fn item_leva_a_pasta_pai_e_os_campos_do_indice() {
        let v = item_para_indice(&arquivo("f1", "application/pdf"), "PASTA9");
        assert_eq!(v["id"], "f1");
        assert_eq!(v["type"], "file");
        assert_eq!(v["parent"], "PASTA9");
        assert_eq!(v["size"], 1200);
        assert!(v["modified_at"].is_string());
    }

    #[test]
    fn pasta_vira_tipo_folder() {
        let v = item_para_indice(&arquivo("p1", "application/vnd.google-apps.folder"), "RAIZ");
        assert_eq!(v["type"], "folder");
    }
}
