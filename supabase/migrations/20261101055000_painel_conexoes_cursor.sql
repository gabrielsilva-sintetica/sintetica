-- Cursor em três conexões na tela Conexões: a conta da Sintetica (cursor-2, chave CURSOR_API_KEY_SINTETICA), a conta reserva
-- (cursor-1, a linha `cursor` que já existia) e a CLI `agent` da VPS (motor `cursor` do executor, checado pelo último pedido
-- `cursor-*` da fila). Só nomes de segredo, nunca valores. Aditiva e idempotente.
insert into painel.connections (slug, kind, name, base_url, doc_path, secret_name, notes) values
  ('cursor-sintetica', 'api', 'Cursor Cloud Agents (conta Sintetica, cursor-2)', 'https://api.cursor.com', 'docs/integracoes/cursor.md',
   'CURSOR_API_KEY_SINTETICA', 'Conta prioritária (4x de uso): agentes das máquinas da VPS e da nuvem, CLI agent da VPS'),
  ('cursor-cli', 'cli', 'CLI do Cursor (agent) na VPS', null, 'docs/integracoes/cursor.md', null,
   'Motor cursor do executor-vps (tipos cursor-leitura, cursor-plano, cursor-codigo): cursor-2, depois cursor-1, depois Claude Code')
on conflict (slug) do nothing;
update painel.connections set name = 'Cursor Cloud Agents (conta reserva, cursor-1)', notes = 'Reserva: assume quando a conta da Sintetica recusa'
 where slug = 'cursor';
