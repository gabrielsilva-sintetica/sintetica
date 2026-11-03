-- A Distilla como agente gerenciado da Claude Platform (ordem do Gabriel, 03/11: "nos mesmos moldes exatos de nuances"
-- do VEGA e do Edwin, "PRECISA ESTAR TUDO CONECTADO SE NÃO, NÃO ADIANTA"). Conta da API do Fernando
-- (ANTHROPIC_API_KEY_VEGA), Claude Sonnet 5.5 em esforço alto, com o repositório da Sintetica montado na sessão; build,
-- testes e publicação pela fila da VPS via Atlas (MCP). No chat: seletor "Quem responde"; no time do VEGA gerenciado.
-- A Distilla de sempre (invocar_distilla do Vega) continua até a nova estar provada. Ids em
-- agentes/camadas-piloto/estado.json. Aditiva e idempotente; a camada vai também em metadata.camada.
-- De quebra: o Edwin gerenciado ganha o id do agente (a migration de 02/11 deixou external_ref vazio).

insert into painel.agents (slug, kind, display_name, host, status, role, surface, provider, external_ref, account_label, camada, description, capabilities, metadata)
values
  ('distilla-gerenciada', 'panel_agent', 'Distilla gerenciada', 'Claude Platform', 'idle', 'hosted', 'api', 'anthropic',
   'agent_01V89zGggBXEEjXyki2dmMTb', 'api-vega (Fernando)', 'diretor',
   'A Distilla como agente gerenciado da Claude Platform (camada 2): o front-end da Sintetica. Edita no repositório montado na sessão, empurra um ramo distilla/<nome> e publica e confere pela fila da VPS (scripts/distilla) via Atlas. Sonnet 5.5 alto. Skills: método da Distilla, método dos Workers, método do Gabriel. No chat: seletor "Quem responde"; no time do VEGA gerenciado.',
   '{"chat": true, "sessao_por_conversa": true, "orcamento_por_sessao": true, "camada_1": "atlas", "repositorio_montado": true, "publica_pela_vps": true}'::jsonb,
   '{"camada": "diretor", "plataforma": "claude-platform", "camada_do_piloto": 2, "modelo": "claude-sonnet-5-5", "esforco": "high", "memoria": "memstore_01Je6Q7nARCpZhSNgvfB8Dmr", "ambiente": "env_016GrZAM3SMPC851SD1N7sk6", "repositorio": "gabrielsilva-sintetica/sintetica", "identidade": "docs/integracoes/distilla.md"}'::jsonb)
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

-- a Distilla gerenciada responde ao VEGA gerenciado na hierarquia (como o Edwin e o Spider)
update painel.agents d set parent_agent_id = v.id
  from painel.agents v
 where d.slug = 'distilla-gerenciada' and v.slug = 'vega-gerenciado' and d.parent_agent_id is distinct from v.id;

update painel.agents set external_ref = 'agent_019L6wSkvfvH79dvtJ2psdHL', status = 'idle', updated_at = now()
 where slug = 'edwin-gerenciado' and external_ref is null;
