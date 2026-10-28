use argon2::{
    password_hash::{rand_core::OsRng, PasswordHash, PasswordHasher, PasswordVerifier, SaltString},
    Argon2,
};
use axum_extra::extract::cookie::{Cookie, SameSite};
use rand::RngCore;
use sha2::{Digest, Sha256};
use std::{
    collections::HashMap,
    sync::{Arc, Mutex},
    time::Instant,
};
use time::Duration as CookieDuration;
use uuid::Uuid;

use crate::erro::AppError;

pub const COOKIE_SESSION_NAME: &str = "painel_session";
pub const SESSION_DURATION_HOURS: i64 = 24 * 365;

/// Gerador e verificador de hash Argon2id
pub fn hash_senha(senha: &str) -> Result<String, AppError> {
    let salt = SaltString::generate(&mut OsRng);
    let argon2 = Argon2::default();
    let hash = argon2
        .hash_password(senha.as_bytes(), &salt)
        .map_err(|e| AppError::Internal(format!("Falha ao gerar hash de senha: {e}")))?
        .to_string();
    Ok(hash)
}

pub fn verificar_senha(senha: &str, hash: &str) -> bool {
    let parsed_hash = match PasswordHash::new(hash) {
        Ok(h) => h,
        Err(_) => return false,
    };
    Argon2::default()
        .verify_password(senha.as_bytes(), &parsed_hash)
        .is_ok()
}

/// Token aleatório de 256 bits codificado em hexadecimal
pub fn gerar_token_aleatorio() -> String {
    let mut bytes = [0u8; 32];
    OsRng.fill_bytes(&mut bytes);
    hex::encode(bytes)
}

/// Hash SHA-256 do token (guardado no banco para nunca vazar o token)
pub fn hash_token_sha256(token: &str) -> String {
    let mut hasher = Sha256::new();
    hasher.update(token.as_bytes());
    hex::encode(hasher.finalize())
}

/// Constrói cookie HttpOnly seguro para a sessão
pub fn criar_cookie_sessao(token: &str) -> Cookie<'static> {
    Cookie::build((COOKIE_SESSION_NAME, token.to_string()))
        .http_only(true)
        .secure(true)
        .same_site(SameSite::Lax)
        .path("/")
        .max_age(CookieDuration::hours(SESSION_DURATION_HOURS))
        .build()
}

pub fn criar_cookie_remocao() -> Cookie<'static> {
    Cookie::build((COOKIE_SESSION_NAME, ""))
        .http_only(true)
        .secure(true)
        .same_site(SameSite::Lax)
        .path("/")
        .max_age(CookieDuration::seconds(0))
        .build()
}

// ---------------------------------------------------------------- Rate Limiting de Login
// 5 tentativas em 15 minutos por IP / usuário. 6ª tentativa bloqueada com 429 e Retry-After
#[derive(Clone, Default)]
pub struct LoginRateLimiter {
    tentativas: Arc<Mutex<HashMap<String, Vec<Instant>>>>,
}

impl LoginRateLimiter {
    pub fn new() -> Self {
        Self {
            tentativas: Arc::new(Mutex::new(HashMap::new())),
        }
    }

    /// Registra tentativa. Retorna Ok(()) se permitido (<= 5 tentativas na janela),
    /// ou Err(AppError::RateLimited) se exceder.
    pub fn verificar_e_registrar(&self, chave: &str) -> Result<(), AppError> {
        let mut map = self.tentativas.lock().unwrap();
        let agora = Instant::now();
        let janela = std::time::Duration::from_secs(15 * 60);

        let timestamps = map.entry(chave.to_string()).or_default();
        timestamps.retain(|t| agora.duration_since(*t) < janela);

        if timestamps.len() >= 5 {
            let mais_antigo = timestamps[0];
            let decorrido = agora.duration_since(mais_antigo);
            let restante = if decorrido < janela {
                (janela - decorrido).as_secs()
            } else {
                1
            };
            return Err(AppError::RateLimited {
                message: "Muitas tentativas de login. Tente novamente mais tarde.".to_string(),
                retry_after_secs: restante.max(1),
            });
        }

        timestamps.push(agora);
        Ok(())
    }

    pub fn limpar(&self, chave: &str) {
        let mut map = self.tentativas.lock().unwrap();
        map.remove(chave);
    }
}

// ---------------------------------------------------------------- Informações do Usuário Autenticado
#[derive(Debug, Clone)]
pub struct UsuarioAutenticado {
    pub user_id: Uuid,
    pub username: String,
    pub session_id: String,
}

// ---------------------------------------------------------------- Informações do Agente Autenticado
#[derive(Debug, Clone)]
pub struct AgenteAutenticado {
    pub agent_id: Uuid,
    pub agent_slug: String,
    pub scopes: Vec<String>,
}

impl AgenteAutenticado {
    pub fn tem_escopo(&self, escopo_exigido: &str) -> bool {
        self.scopes.iter().any(|s| s == escopo_exigido || s == "*")
    }
}
