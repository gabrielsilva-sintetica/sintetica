-- Conexões do painel (toda integração aparece na tela Conexões). Só endereços públicos e nomes: valor de chave nunca entra aqui.
insert into painel.connections (slug, kind, name, base_url, doc_path, secret_name, notes) values
  ('painel-api',   'api',     'API do painel (Fly)',        'https://sintetica-painel.fly.dev/readyz', 'docs/integracoes/painel-api.md',  'PAINEL_INTERNAL_KEY',        'Backend Rust no Fly; o agente do chat roda na mesma máquina'),
  ('anthropic',    'api',     'API do Claude (Anthropic)',  'https://api.anthropic.com/v1/models',      'docs/integracoes/agente.md',      'ANTHROPIC_API_KEY',          'Agente do chat (Haiku, Sonnet, Opus)'),
  ('supabase',     'api',     'Supabase sintetica-painel',  'https://kjybgnhplzzqtutsbcdw.supabase.co/rest/v1/', 'docs/integracoes/supabase.md', 'A2A_SUPABASE_KEY',          'Banco central, funções RPC e Storage'),
  ('github',       'api',     'GitHub (repositório sintetica)', 'https://api.github.com/user',        'docs/integracoes/colab.md',       'GITHUB_READ_TOKEN',          'Leitura de código pelo agente e logs do Colab'),
  ('google-drive', 'api',     'Google Drive',               'https://www.googleapis.com/drive/v3/about?fields=user', 'docs/integracoes/drive.md', 'GOOGLE_DRIVE_REFRESH_TOKEN', 'Arquivos pesados; pasta SINTETICA SOLUTIONS'),
  ('vercel',       'api',     'Vercel (interface)',         'https://api.vercel.com/v2/user',           'docs/integracoes/painel-web.md',  'VERCEL_TOKEN',               'Time Sintetica Solutions, projeto sintetica-painel'),
  ('fly',          'api',     'Fly.io (backend)',           'https://api.machines.dev/v1/apps/sintetica-painel', 'docs/integracoes/painel-api.md', 'FLY_API_TOKEN', 'App sintetica-painel, região gru'),
  ('cursor',       'api',     'Cursor Cloud Agents',        'https://api.cursor.com',                   'docs/integracoes/cursor.md',      'CURSOR_API_KEY',             'Código básico repetível, por packet'),
  ('colab',        'cli',     'VM do Colab (WSL)',          null,                                       'docs/integracoes/colab.md',       null,                         'Trabalho pesado; log no ramo logs/colab'),
  ('grok-bot',     'cli',     'Grok Bot (CLI a2a)',         null,                                       'docs/integracoes/grokbot.md',     'A2A_SUPABASE_KEY',           'Operador 24 h dos terminais; fala com o Supabase por funções')
on conflict (slug) do nothing;
