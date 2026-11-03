-- O Spider como agente gerenciado da Claude Platform (ordem do Gabriel, 03/11: "nos mesmos moldes do VEGA e do Edwin,
-- nesta mesma conta de API, tudo conectado"). Conta da API do Fernando (ANTHROPIC_API_KEY_VEGA), Claude Sonnet 5.5 em
-- esforço baixo, conselheiro Claude Opus 5.5; dados e consertos pelo Atlas (MCP). No chat: seletor "Quem responde"; no
-- time do VEGA gerenciado ao lado do Edwin. O Spider da VPS (spider-vps, /opt/spider) continua rodando até o novo estar
-- provado. Ids em agentes/camadas-piloto/estado.json. Aditiva e idempotente; a camada vai também em metadata.camada.

insert into painel.agents (slug, kind, display_name, host, status, role, surface, provider, external_ref, account_label, camada, description, capabilities, metadata)
values
  ('spider-gerenciado', 'panel_agent', 'Spider gerenciado', 'Claude Platform', 'idle', 'hosted', 'api', 'anthropic',
   'agent_01LtDMmvSrJtzmg1h8JRvCmQ', 'api-vega (Fernando)', 'diretor',
   'O Spider como agente gerenciado da Claude Platform (camada 2): vigia regras, custo e eficiência, falhas de execução, contas sem crédito ou desconectadas, agentes parados e conexões; dados e consertos pelo Atlas (camada 1). Sonnet 5.5 baixo, conselheiro Opus 5.5. No chat: seletor "Quem responde"; no time do VEGA gerenciado.',
   '{"chat": true, "sessao_por_conversa": true, "orcamento_por_sessao": true, "camada_1": "atlas"}'::jsonb,
   '{"camada": "diretor", "plataforma": "claude-platform", "camada_do_piloto": 2, "modelo": "claude-sonnet-5-5", "esforco": "low", "conselheiro": "claude-opus-5-5", "memoria": "memstore_01HSB9zm8eLA12bbTzXZQZw7", "spider_da_vps": "spider-vps"}'::jsonb)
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

-- o Spider gerenciado responde ao VEGA gerenciado na hierarquia (como o Edwin)
update painel.agents s set parent_agent_id = v.id
  from painel.agents v
 where s.slug = 'spider-gerenciado' and v.slug = 'vega-gerenciado' and s.parent_agent_id is distinct from v.id;
