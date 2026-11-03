-- Agentes gerenciados da Claude Platform na frota (ordem do Gabriel, 02/11: "VEGA e Edwin como os agentes em produção no
-- painel, para testar em execuções MUITO simples e baratas, mas reais"). Conta da API do Fernando (ANTHROPIC_API_KEY_VEGA).
-- O chat do painel escolhe no seletor "Quem responde"; o agente do painel (services/agente/src/gerenciado) abre uma sessão
-- por conversa. Ids em agentes/camadas-piloto/estado.json. Aditiva e idempotente. A camada vai em metadata.camada (o
-- gatilho trg_agents_camada lê dali; sem ela, todo panel_agent vira sol).

insert into painel.agents (slug, kind, display_name, host, status, role, surface, provider, external_ref, account_label, camada, description, capabilities, metadata)
values
  ('vega-gerenciado', 'panel_agent', 'VEGA gerenciado', 'Claude Platform', 'idle', 'hosted', 'api', 'anthropic',
   'agent_015AKJPaYcXSVeANUCPDFxoC', 'api-vega (Fernando)', 'sol',
   'O VEGA como agente gerenciado da Claude Platform (camada 2 do piloto): conversa, decide e delega; lê repositório e banco só pelo Atlas (camada 1). Haiku 5.5 médio, conselheiro Opus 5.5. No chat: seletor "Quem responde".',
   '{"chat": true, "sessao_por_conversa": true, "orcamento_por_sessao": true, "camada_1": "atlas"}'::jsonb,
   '{"camada": "sol", "plataforma": "claude-platform", "camada_do_piloto": 2, "ambiente": "env_01AaMFrNmLx4Vb9SfqpvA2rN", "memoria": "memstore_01B6uAZzyGuYBQPvK3GFaVMG"}'::jsonb),
  ('edwin-gerenciado', 'panel_agent', 'Edwin gerenciado', 'Claude Platform', 'offline', 'hosted', 'api', 'anthropic',
   null, 'api-vega (Fernando)', 'diretor',
   'O Edwin como agente gerenciado da Claude Platform: gravações, transcrição e efeitos em cascata no CRM e nas tarefas. O id entra quando o piloto criar o agente (agentes/camadas-piloto/estado.json).',
   '{"chat": true, "sessao_por_conversa": true, "orcamento_por_sessao": true}'::jsonb,
   '{"camada": "diretor", "plataforma": "claude-platform"}'::jsonb)
on conflict (slug) do update set
  display_name = excluded.display_name,
  host = excluded.host,
  role = excluded.role,
  surface = excluded.surface,
  provider = excluded.provider,
  external_ref = coalesce(excluded.external_ref, painel.agents.external_ref),
  account_label = excluded.account_label,
  camada = excluded.camada,
  description = excluded.description,
  capabilities = painel.agents.capabilities || excluded.capabilities,
  metadata = painel.agents.metadata || excluded.metadata,
  updated_at = now();

-- o Edwin gerenciado responde ao VEGA gerenciado na hierarquia
update painel.agents e set parent_agent_id = v.id
  from painel.agents v
 where e.slug = 'edwin-gerenciado' and v.slug = 'vega-gerenciado' and e.parent_agent_id is distinct from v.id;
