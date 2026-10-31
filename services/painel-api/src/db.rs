use sqlx::{
    postgres::{PgConnectOptions, PgPoolOptions},
    PgPool,
};
use std::{str::FromStr, time::Duration};

/// URL do pool de consultas. No pooler do Supabase, o modo sessão (porta 5432) prende uma das 15 conexões do servidor
/// para cada conexão aberta do cliente, mesmo parada; com a painel-api no Fly e na VPS (até 20 cada, 2 sempre presas), mais
/// scripts e workers, o pooler lotava (medido em 31/10: "max clients reached in session mode"). O modo transação (porta
/// 6543) só ocupa a conexão durante a consulta, mas o sqlx nomeia os comandos preparados ("sqlx_s_N") mesmo com o cache
/// desligado, e no modo transação isso deu 500 em produção (31/10, ~1 min, revertido). Por isso o modo transação é opcional
/// (`PAINEL_DATABASE_POOL_MODE=transacao`) e o padrão é a sessão com poucas conexões e nenhuma presa (6 por instância:
/// Fly + VPS = 12 das 15). O `PgListener` (tempo real) usa sempre a URL original.
pub fn url_do_pool(database_url: &str) -> String {
    let transacao = std::env::var("PAINEL_DATABASE_POOL_MODE").is_ok_and(|m| m == "transacao");
    if transacao && database_url.contains(".pooler.supabase.com:5432") {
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
        .max_connections(6)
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
    fn sem_a_variavel_fica_no_modo_sessao() {
        let u = "postgres://u:s@aws-1-sa-east-1.pooler.supabase.com:5432/postgres?sslmode=require";
        assert_eq!(url_do_pool(u), u);
        assert_eq!(url_do_pool("postgres://localhost:5432/painel_test"), "postgres://localhost:5432/painel_test");
    }
}
