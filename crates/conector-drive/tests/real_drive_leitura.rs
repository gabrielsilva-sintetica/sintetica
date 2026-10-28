//! Prova com o Google Drive de verdade, SÓ LEITURA (não cria, não move, não apaga nada):
//! `cargo test -p conector-drive --test real_drive_leitura -- --ignored --nocapture`
//! Lê as credenciais do ambiente (`GOOGLE_DRIVE_CLIENT_ID`, `GOOGLE_DRIVE_CLIENT_SECRET`, `GOOGLE_DRIVE_REFRESH_TOKEN`,
//! `GOOGLE_DRIVE_ROOT_FOLDER_ID`). Imprime só contagens e tipos, nunca credencial nem conteúdo de arquivo.
use conector_drive::{texto::modo_de_leitura, texto::ModoDeLeitura, DriveClient, DriveConfig};

#[tokio::test]
#[ignore]
async fn real_leitura_do_drive_inteiro_sem_trava_de_raiz() {
    let config = DriveConfig::from_env().expect("variáveis GOOGLE_DRIVE_* no ambiente");
    let client = DriveClient::new(config);
    let pasta_padrao = client.default_folder().to_string();

    let token = client
        .auth()
        .get_access_token()
        .await
        .expect("renovar o token OAuth");
    assert!(!token.is_empty());
    println!("1. token OAuth renovado: OK");

    let padrao = client
        .list_files(&pasta_padrao, Some(20), None)
        .await
        .expect("listar a pasta padrão");
    println!("2. pasta padrão do painel: {} itens", padrao.files.len());

    // Fora da pasta padrão: a raiz do Meu Drive (antes recusada pela trava de raiz)
    let meu_drive = client
        .list_files("root", Some(20), None)
        .await
        .expect("listar a raiz do Meu Drive");
    println!(
        "3. raiz do Meu Drive (fora da pasta padrão): {} itens",
        meu_drive.files.len()
    );

    let achados = client
        .search_files("a", None, Some(10))
        .await
        .expect("buscar no Drive inteiro");
    println!(
        "4. busca no Drive inteiro: {} resultados",
        achados.files.len()
    );

    // Lê o primeiro arquivo legível por texto que aparecer (limite de 2 KB só para a prova)
    let mut extras = Vec::new();
    for termo in ["md", "txt", "doc", "notas", "plan", "brief", "csv", "json"] {
        extras.extend(
            client
                .search_files(termo, None, Some(10))
                .await
                .expect("busca extra")
                .files,
        );
    }
    let candidatos = padrao
        .files
        .iter()
        .chain(meu_drive.files.iter())
        .chain(achados.files.iter())
        .chain(extras.iter());
    let mut leu = false;
    for f in candidatos {
        if matches!(
            modo_de_leitura(&f.mime_type, &f.name),
            ModoDeLeitura::SoMetadados(_)
        ) {
            continue;
        }
        let l = client
            .read_text(&f.id, 2_000)
            .await
            .expect("ler texto do arquivo");
        println!(
            "5. leitura de texto ({}): {} bytes, truncado={}, texto={}",
            f.mime_type,
            l.bytes,
            l.truncado,
            l.conteudo.is_some()
        );
        leu = true;
        break;
    }
    if !leu {
        println!("5. nenhum arquivo de texto nas primeiras listagens (ok: a leitura de texto já é coberta pelos testes com servidor falso)");
    }
}
