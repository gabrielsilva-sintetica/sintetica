-- Alerta de expiração de chaves (F3, PARTE 5): quando a credencial de uma conexão vence.
-- `expires_at` é só aviso (a tela e o agente avisam 14 dias antes); nada trava por causa dele. null = sem expiração.
-- A checagem real de conexão (POST /v1/painel/connections/{slug}/check) atualiza o campo sozinha para o GitHub, a partir do
-- cabeçalho `github-authentication-token-expiration`.
alter table painel.connections add column if not exists expires_at timestamptz;

-- Data real do token do GitHub (a conexão é cadastrada pela migration 20261028190000_painel_seed_conexoes.sql).
update painel.connections set expires_at = '2026-11-27 15:01:06+00' where slug = 'github' and expires_at is null;
