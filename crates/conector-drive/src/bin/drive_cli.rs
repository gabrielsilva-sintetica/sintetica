use clap::{Parser, Subcommand};
use conector_drive::client::DriveClient;
use conector_drive::config::DriveConfig;
use conector_drive::error::Result;
use std::path::PathBuf;
use tracing_subscriber::{layer::SubscriberExt, util::SubscriberInitExt};

#[derive(Parser, Debug)]
#[command(name = "drive-cli")]
#[command(about = "CLI de integração com o Google Drive v3 para o painel A2A da Sintetica")]
struct Cli {
    #[arg(long, env = "GOOGLE_DRIVE_TOKEN_URL")]
    token_url: Option<String>,

    #[arg(long, env = "GOOGLE_DRIVE_API_BASE_URL")]
    api_url: Option<String>,

    #[arg(long, env = "GOOGLE_DRIVE_UPLOAD_BASE_URL")]
    upload_url: Option<String>,

    #[arg(long, env = "GOOGLE_DRIVE_ROOT_FOLDER_ID")]
    root_folder_id: Option<String>,

    #[command(subcommand)]
    command: Commands,
}

#[derive(Subcommand, Debug)]
enum Commands {
    /// Valida as credenciais OAuth e testa renovação de token
    Auth,

    /// Lista arquivos dentro de uma pasta (padrão: pasta raiz permitida)
    List {
        #[arg(short, long)]
        folder: Option<String>,

        #[arg(short, long, default_value = "50")]
        limit: u32,
    },

    /// Busca arquivos por nome (somente dentro da pasta raiz ou subpasta)
    Search {
        #[arg(short, long)]
        query: String,

        #[arg(short, long)]
        folder: Option<String>,
    },

    /// Envia um arquivo para o Google Drive via upload retomável
    Upload {
        #[arg(short, long)]
        file: PathBuf,

        #[arg(short, long)]
        folder: Option<String>,

        #[arg(short, long)]
        name: Option<String>,

        #[arg(long)]
        mime: Option<String>,

        #[arg(long)]
        chunk_size: Option<usize>,
    },

    /// Faz o download de um arquivo do Drive em fluxo contínuo
    Download {
        #[arg(short, long)]
        id: String,

        #[arg(short, long)]
        dest: PathBuf,
    },

    /// Gera ou atualiza o INDICE.md de uma pasta do Drive
    Indexar {
        #[arg(short, long)]
        folder: Option<String>,

        #[arg(short, long, default_value = "INDICE.md")]
        out: PathBuf,
    },

    /// Cria uma nova pasta no Drive
    Mkdir {
        #[arg(short, long)]
        name: String,

        #[arg(short, long)]
        parent: Option<String>,
    },

    /// Move um arquivo para outra pasta
    Move {
        #[arg(short, long)]
        id: String,

        #[arg(short, long)]
        to: String,
    },

    /// Renomeia um arquivo ou pasta
    Rename {
        #[arg(short, long)]
        id: String,

        #[arg(short, long)]
        name: String,
    },

    /// Manda um arquivo para a lixeira do Drive (recuperável; a pasta raiz do painel não pode ser apagada)
    Rm {
        #[arg(short, long)]
        id: String,
    },
}

#[tokio::main]
async fn main() -> Result<()> {
    tracing_subscriber::registry()
        .with(
            tracing_subscriber::EnvFilter::try_from_default_env().unwrap_or_else(|_| "info".into()),
        )
        .with(tracing_subscriber::fmt::layer())
        .init();

    let cli = Cli::parse();

    let mut config = DriveConfig::from_env().unwrap_or_else(|_| {
        DriveConfig::new(
            "placeholder_client_id",
            "placeholder_client_secret",
            "placeholder_refresh_token",
        )
    });

    if let Some(t_url) = cli.token_url {
        config.token_url = t_url;
    }
    if let Some(a_url) = cli.api_url {
        config.api_base_url = a_url;
    }
    if let Some(u_url) = cli.upload_url {
        config.upload_base_url = u_url;
    }
    if let Some(r_id) = cli.root_folder_id {
        config.root_folder_id = Some(r_id);
    }

    let client = DriveClient::new(config.clone());

    match cli.command {
        Commands::Auth => {
            println!("Testando obtenção e renovação do token OAuth...");
            match client.auth().get_access_token().await {
                Ok(token) => {
                    println!(
                        "Autenticação bem-sucedida! Token obtido (comprimento: {} caracteres)",
                        token.len()
                    );
                }
                Err(err) => {
                    eprintln!("Falha na autenticação: {}", err);
                    std::process::exit(1);
                }
            }
        }
        Commands::List { folder, limit } => {
            let folder_id = folder.unwrap_or_else(|| client.default_folder().to_string());

            println!(
                "Listando arquivos na pasta {} (limite: {})...",
                folder_id, limit
            );
            let list = client.list_files(&folder_id, Some(limit), None).await?;
            println!("\nTotal retornado: {}", list.files.len());
            println!(
                "{:<36} {:<10} {:<12} {:<20} {}",
                "ID", "TIPO", "TAMANHO", "MODIFICADO EM", "NOME"
            );
            println!("{}", "-".repeat(100));
            for f in list.files {
                let tipo = if f.is_folder() { "Pasta" } else { "Arquivo" };
                println!(
                    "{:<36} {:<10} {:<12} {:<20} {}",
                    f.id,
                    tipo,
                    f.formatted_size(),
                    f.formatted_date(),
                    f.name
                );
            }
        }
        Commands::Search { query, folder } => {
            let folder_id = folder;
            println!(
                "Buscando arquivos com '{}' (pasta: {:?}; sem pasta = Drive inteiro).",
                query, folder_id
            );
            let list = client
                .search_files(&query, folder_id.as_deref(), Some(50))
                .await?;
            println!("\nEncontrados: {}", list.files.len());
            for f in list.files {
                println!(
                    "- [{}] {} ({}) -> {}",
                    f.id,
                    f.name,
                    f.formatted_size(),
                    f.drive_link()
                );
            }
        }
        Commands::Upload {
            file,
            folder,
            name,
            mime,
            chunk_size,
        } => {
            let folder_id = folder.or(config.root_folder_id.clone());
            println!(
                "Enviando {:?} para o Drive (pasta: {:?})...",
                file, folder_id
            );
            let uploaded = client
                .upload_file(
                    &file,
                    name.as_deref(),
                    folder_id.as_deref(),
                    mime.as_deref(),
                    chunk_size,
                )
                .await?;
            println!("Upload concluído!");
            println!("ID: {}", uploaded.id);
            println!("Nome: {}", uploaded.name);
            println!("Tamanho: {}", uploaded.formatted_size());
            println!("Link: {}", uploaded.drive_link());
        }
        Commands::Download { id, dest } => {
            println!("Baixando arquivo {} para {:?}...", id, dest);
            let summary = client.download_file_to_path(&id, &dest).await?;
            println!("Download concluído!");
            println!("Bytes gravados: {}", summary.total_bytes);
            println!("SHA-256: {}", summary.sha256_hex);
        }
        Commands::Indexar { folder, out } => {
            let folder_id = folder.unwrap_or_else(|| client.default_folder().to_string());

            println!("Gerando índice da pasta {} em {:?}...", folder_id, out);
            let _ = client.update_folder_index(&folder_id, &out).await?;
            println!("Índice salvo com sucesso em {:?}", out);
        }
        Commands::Mkdir { name, parent } => {
            println!("Criando pasta '{}' (parent: {:?})...", name, parent);
            let folder = client.create_folder(&name, parent.as_deref()).await?;
            println!("Pasta criada com sucesso!");
            println!("ID: {}", folder.id);
            println!("Link: {}", folder.drive_link());
        }
        Commands::Move { id, to } => {
            println!("Movendo arquivo {} para pasta {}...", id, to);
            let moved = client.move_file(&id, &to).await?;
            println!("Arquivo movido com sucesso!");
            println!("ID: {}", moved.id);
            println!("Pais atuais: {:?}", moved.parents);
        }
        Commands::Rename { id, name } => {
            println!("Renomeando {} para '{}'...", id, name);
            let renamed = client.rename_file(&id, &name).await?;
            println!("Arquivo renomeado com sucesso!");
            println!("Novo nome: {}", renamed.name);
        }
        Commands::Rm { id } => {
            println!("Movendo arquivo {} para a lixeira...", id);
            client.delete_file(&id).await?;
            println!("Arquivo movido para a lixeira (recuperável no Drive).");
        }
    }

    Ok(())
}
