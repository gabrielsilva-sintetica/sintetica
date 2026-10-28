use painel_api::{
    auth::hash_senha,
    config::Config,
    db::criar_pool,
};
use std::env;
use std::io::{self, Write};

#[tokio::main]
async fn main() -> Result<(), Box<dyn std::error::Error>> {
    let config = Config::carregar();
    let pool = criar_pool(&config.database_url).await?;

    let args: Vec<String> = env::args().collect();
    let username = if args.len() > 1 {
        args[1].trim().to_string()
    } else {
        print!("Nome de usuário: ");
        io::stdout().flush()?;
        let mut buffer = String::new();
        io::stdin().read_line(&mut buffer)?;
        buffer.trim().to_string()
    };

    if username.is_empty() {
        eprintln!("Erro: Nome de usuário não pode ser vazio.");
        std::process::exit(1);
    }

    // PAINEL_SENHA permite criar o usuário sem terminal interativo (deploy e scripts).
    let senha = match env::var("PAINEL_SENHA") {
        Ok(s) if !s.is_empty() => s,
        _ => {
            let senha = rpassword::prompt_password("Senha secreta: ")?;
            let senha_confirma = rpassword::prompt_password("Confirme a senha secreta: ")?;
            if senha != senha_confirma {
                eprintln!("Erro: As senhas não conferem.");
                std::process::exit(1);
            }
            senha
        }
    };
    if senha.len() < 8 {
        eprintln!("Erro: A senha deve ter no mínimo 8 caracteres.");
        std::process::exit(1);
    }

    let hash = hash_senha(&senha)?;

    sqlx::query(
        r#"
        INSERT INTO painel.panel_users (username, password_hash)
        VALUES ($1, $2)
        ON CONFLICT (username) DO UPDATE SET password_hash = EXCLUDED.password_hash
        "#,
    )
    .bind(username.clone())
    .bind(hash)
    .execute(&pool)
    .await?;

    println!("Usuário '{}' criado/atualizado com sucesso!", username);
    Ok(())
}
