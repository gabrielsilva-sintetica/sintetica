-- Dados iniciais do painel A2A. Idempotente: pode rodar quantas vezes quiser.
-- Só projetos DA SINTETICA, agentes e rótulos de conta. Nada de cliente. Nenhuma credencial.
set search_path = painel, public;

insert into painel.projects (slug, name, kind, summary) values
  ('painel-a2a',           'Painel A2A',           'internal', 'Painel de controle da estrutura multi-agêntica da Sintetica.'),
  ('veluna',               'Veluna',               'product',  'Produto da Sintetica. [CONFIRMAR] descrição e estado.'),
  ('aprendizado-frontend', 'Distilla', 'internal', 'Distilla: subagente de front-end do Vega (design, geração de mídia e componentes), com a base de conhecimento do repositório aprendizado-frontend.'),
  ('sintetica-site',       'Site da Sintetica',    'internal', 'Site institucional da Sintetica. [CONFIRMAR] descrição.')
on conflict do nothing;

insert into painel.agents (slug, kind, display_name) values
  ('grok-bot-1',     'grok_bot',    'Grok Bot 1'),
  ('claude-code-a',  'claude_code', 'Claude Code A'),
  ('claude-code-b',  'claude_code', 'Claude Code B'),
  ('antigravity-1',  'antigravity', 'Antigravity 1'),
  ('gpt-1',          'gpt',         'GPT 1'),
  ('cursor-cloud',   'cursor_cloud','Cursor Cloud'),
  ('colab-vm',       'colab',       'VM do Colab'),
  ('painel-agente',  'panel_agent', 'Agente do painel')
on conflict do nothing;

-- Só rótulo e estado. Plano (tier) e ordem de rodízio ficam para o Gabriel confirmar.
insert into painel.ai_accounts (provider, label, state, failover_order, notes) values
  ('claude',      'claude-max-1',  'active', 1, '[CONFIRMAR] rótulo, plano e ordem de rodízio'),
  ('claude',      'claude-max-2',  'active', 2, '[CONFIRMAR] rótulo, plano e ordem de rodízio'),
  ('claude',      'claude-max-4',  'active', 4, 'Conta Claude MAX do Fernando'),
  ('antigravity', 'antigravity-1', 'active', 1, '[CONFIRMAR] rótulo, plano e ordem de rodízio'),
  ('antigravity', 'antigravity-2', 'active', 2, '[CONFIRMAR] rótulo, plano e ordem de rodízio'),
  ('gpt',         'gpt-plus-1',    'active', 1, '[CONFIRMAR] rótulo, plano e ordem de rodízio'),
  ('cursor',      'cursor-1',      'active', 1, '[CONFIRMAR] rótulo, plano e ordem de rodízio'),
  ('grok',        'grok-1',        'active', 1, '[CONFIRMAR] rótulo, plano e ordem de rodízio'),
  ('colab',       'colab-1',       'active', 1, '[CONFIRMAR] rótulo, plano e ordem de rodízio')
on conflict do nothing;
