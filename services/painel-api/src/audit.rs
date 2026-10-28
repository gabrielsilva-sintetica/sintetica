use serde_json::Value;
use sqlx::PgPool;

pub async fn gravar_audit_log(
    pool: &PgPool,
    actor: &str,
    action: &str,
    target: Option<&str>,
    data: Value,
) -> Result<(), sqlx::Error> {
    sqlx::query(
        r#"
        INSERT INTO painel.audit_log (actor, action, target, data)
        VALUES ($1, $2, $3, $4)
        "#,
    )
    .bind(actor)
    .bind(action)
    .bind(target)
    .bind(data)
    .execute(pool)
    .await
    .map(|_| ())
}
