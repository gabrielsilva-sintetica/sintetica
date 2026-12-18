-- O Atlas na frota (pedido do Gabriel, 02/11: "cadastra ele na camada certa no Painel"). O Atlas é a camada 1 da
-- Sintetica: o agente do painel (services/agente, mesmas ferramentas do Vega) rodando no Fly `sintetica-atlas`, sempre
-- Claude Haiku 5.5 em esforço alto, servido por MCP ao VEGA e ao Edwin gerenciados. Na hierarquia do Manual de Bordo
-- (Sol → Diretores → Gerentes, Indústrias e Workers) ele fica logo abaixo do Sol: recebe os pedidos do VEGA gerenciado,
-- executa no painel e distribui o trabalho (Spider, Distilla, fila da VPS, frota). Camada `diretor`, pai `vega-gerenciado`.
-- Aditiva e idempotente; a camada vai também em metadata.camada (o gatilho trg_agents_camada lê dali).

insert into painel.agents (slug, kind, display_name, host, status, role, surface, provider, external_ref, account_label, camada, description, capabilities, metadata)
values
  ('atlas', 'panel_agent', 'Atlas', 'Fly sintetica-atlas', 'idle', 'hosted', 'api', 'anthropic',
   'https://sintetica-atlas.fly.dev/mcp', 'api-vega (Fernando)', 'diretor',
   'A camada 1 da Sintetica: o agente do painel (mesmo laço e ferramentas do Vega), sempre Claude Haiku 5.5 em esforço alto, servido por MCP ao VEGA e ao Edwin gerenciados. Lê repositório e banco, executa no painel e distribui o trabalho. Cada pedido abre uma conversa "Atlas: …".',
   '{"mcp": true, "ferramentas_do_painel": true, "camada_1": true, "conversa_por_pedido": true}'::jsonb,
   '{"camada": "diretor", "plataforma": "fly", "camada_do_piloto": 1, "modelo": "claude-haiku-5-5", "esforco": "high", "cor": "#1D4ED8", "identidade": "docs/integracoes/atlas.md"}'::jsonb)
on conflict (slug) do update set
  display_name = excluded.display_name,
  host = excluded.host,
  role = excluded.role,
  surface = excluded.surface,
  provider = excluded.provider,
  external_ref = excluded.external_ref,
  account_label = excluded.account_label,
  camada = excluded.camada,
  description = excluded.description,
  capabilities = painel.agents.capabilities || excluded.capabilities,
  metadata = painel.agents.metadata || excluded.metadata,
  updated_at = now();

-- o Atlas responde ao VEGA gerenciado na hierarquia
update painel.agents a set parent_agent_id = v.id
  from painel.agents v
 where a.slug = 'atlas' and v.slug = 'vega-gerenciado' and a.parent_agent_id is distinct from v.id;
