-- Foto do usuário do painel: miniatura (WebP de 256 px, ~10 KB) guardada como data URL no próprio usuário.
-- Fica no banco, e não num arquivo público, para só chegar a quem está logado (`GET /v1/painel/me`).
alter table painel.panel_users add column if not exists avatar text
  check (avatar is null or (avatar like 'data:image/%;base64,%' and length(avatar) <= 120000));
comment on column painel.panel_users.avatar is 'Miniatura do usuário (data URL), devolvida em /me; só o painel logado a vê.';
