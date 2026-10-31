use sqlx::{
    postgres::{PgConnectOptions, PgPoolOptions},
    PgPool,
};
use std::{str::FromStr, time::Duration};

/// URL do pool de consultas. No pooler do Supabase, o modo sessão (porta 5432) prende uma das 15 conexões do servidor
/// para cada conexão aberta do cliente, mesmo parada: com a painel-api no Fly e na VPS (até 20 cada), mais scripts e
/// workers, o pooler lotava e o painel inteiro passava a cancelar por tempo (medido em 31/10: "max clients reached in
/// session mode", `spider_teia` de 23 s por contenção). O modo transação (porta 6543) só ocupa a conexão do servidor
/// durante a consulta. `PAINEL_DATABASE_POOL_MODE=sessao` volta ao modo antigo. O `PgListener` (tempo real) continua na
/// URL original, porque LISTEN precisa do modo sessão.
pub fn url_do_pool(database_url: &str) -> String {
    let sessao = std::env::var("PAINEL_DATABASE_POOL_MODE").is_ok_and(|m| m == "sessao");
    if !sessao && database_url.contains(".pooler.supabase.com:5432") {
        database_url.replacen(".pooler.supabase.com:5432", ".pooler.supabase.com:6543", 1)
    } else {
        database_url.to_string()
    }
}

pub async fn criar_pool(database_url: &str) -> Result<PgPool, sqlx::Error> {
    let url = url_do_pool(database_url);
    let mut opcoes = PgConnectOptions::from_str(&url)?;
    if url.contains(":6543") {
        // modo transação: sem comandos preparados guardados (a conexão do servidor muda a cada transação)
        opcoes = opcoes.statement_cache_capacity(0);
    }
    PgPoolOptions::new()
        .max_connections(12)
        .min_connections(0)
        .acquire_timeout(Duration::from_secs(8))
        .idle_timeout(Duration::from_secs(30))
        .connect_with(opcoes)
        .await
}

pub async fn verificar_saude(pool: &PgPool) -> Result<(), sqlx::Error> {
    sqlx::query("SELECT 1").execute(pool).await.map(|_| ())
}

#[cfg(test)]
mod testes {
    use super::url_do_pool;

    #[test]
    fn pooler_do_supabase_vai_para_o_modo_transacao() {
        let u = "postgres://u:s@aws-1-sa-east-1.pooler.supabase.com:5432/postgres?sslmode=require";
        assert_eq!(url_do_pool(u), "postgres://u:s@aws-1-sa-east-1.pooler.supabase.com:6543/postgres?sslmode=require");
        assert_eq!(url_do_pool("postgres://localhost:5432/painel_test"), "postgres://localhost:5432/painel_test");
    }
}
