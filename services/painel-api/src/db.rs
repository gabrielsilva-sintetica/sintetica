use sqlx::{postgres::PgPoolOptions, PgPool};
use std::time::Duration;

pub async fn criar_pool(database_url: &str) -> Result<PgPool, sqlx::Error> {
    // O pooler do Supabase (modo sessão) tem um limite único para todas as instâncias da API; PAINEL_DB_POOL deixa cada uma pegar a sua parte.
    let max = std::env::var("PAINEL_DB_POOL").ok().and_then(|v| v.parse::<u32>().ok()).filter(|n| *n > 0).unwrap_or(20);
    PgPoolOptions::new()
        .max_connections(max)
        .min_connections(2.min(max))
        .acquire_timeout(Duration::from_secs(5))
        .idle_timeout(Duration::from_secs(60))
        .connect(database_url)
        .await
}

pub async fn verificar_saude(pool: &PgPool) -> Result<(), sqlx::Error> {
    sqlx::query("SELECT 1").execute(pool).await.map(|_| ())
}
