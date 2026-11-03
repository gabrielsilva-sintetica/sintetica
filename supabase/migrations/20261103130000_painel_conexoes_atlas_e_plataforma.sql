-- Atlas e Claude Platform (agentes gerenciados) viram conexões da tela Conexões (03/11/2026, auditoria do Controle).
-- A checagem real mora em services/painel-api/src/conexoes.rs:
--   atlas           = GET /healthz e tools/list do /mcp com o bearer (ATLAS_MCP_TOKEN), medindo o tempo de cada um;
--   claude-platform = lista os agentes pela chave da conta do Fernando (ANTHROPIC_API_KEY_VEGA), confere VEGA, Edwin, Spider e
--                     Distilla na versão do estado.json, skills em latest e a credencial do Atlas ativa no cofre da plataforma.
-- Só nomes de segredo e endereços públicos, nunca valores. Aditiva e idempotente.
insert into painel.connections (slug, kind, name, base_url, doc_path, secret_name, notes) values
  ('atlas', 'mcp', 'Atlas (servidor MCP, camada 1)', 'https://sintetica-atlas.fly.dev/mcp', 'docs/ambiente/MAPA_DAS_CONEXOES.md',
   'ATLAS_MCP_TOKEN', 'Servidor MCP no Fly sintetica-atlas (Haiku 5.5 alto); os agentes gerenciados leem o painel por ele. Checagem: /healthz e tools/list com bearer'),
  ('claude-platform', 'api', 'Claude Platform (agentes gerenciados)', 'https://api.anthropic.com/v1/agents', 'docs/ambiente/MAPA_DAS_CONEXOES.md',
   'ANTHROPIC_API_KEY_VEGA', 'VEGA, Edwin, Spider e Distilla gerenciados na conta do Fernando; checagem lista os agentes, as versões do estado.json e a credencial do Atlas no cofre')
on conflict (slug) do nothing;
