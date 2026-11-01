-- Título de cada sócio no painel (mostrado no lugar de "Operador", com insígnia e anel em volta da foto):
-- Gabriel = Imperador, Fernando = Rei, Bruno = Diplomata. Quem não tem título aparece como "Operador".
alter table painel.panel_users add column if not exists titulo text
  check (titulo is null or (length(titulo) between 2 and 24));
comment on column painel.panel_users.titulo is 'Título exibido no painel (ex.: Imperador, Rei, Diplomata); a insígnia vem do nome do título.';
update painel.panel_users set titulo = 'Imperador' where username = 'gabriel';
update painel.panel_users set titulo = 'Rei' where username = 'Fernando';
update painel.panel_users set titulo = 'Diplomata' where username = 'Bruno Sabino';
