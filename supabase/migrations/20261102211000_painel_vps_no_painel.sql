-- A VPS, os serviços e os timers dela e o Atlas na frota do painel, com batimento (02/11, pedido do Gabriel: "TUDO precisa
-- ser trackeado sempre"). Antes, só claude-code-vps e painel-agente apareciam, sem sinal desde 01/11. O batimento vem do
-- timer `batimento-da-vps` (scripts/vps), que lê o systemd a cada 2 minutos e chama `painel.vps_batimento`. Cada linha
-- guarda em metadata a unidade do systemd (`unidade`, `escopo` user|system, `tipo` servico|timer) e onde o uso dela
-- aparece em llm_usage (`uso`). A camada vai em metadata.camada (o gatilho trg_agents_camada lê dali). Aditiva.
set search_path = painel, public;

with linhas(slug, kind, surface, nome, camada, pai, unidade, escopo, tipo, uso, descricao) as (values
  ('vps-sintetica', 'cloud_vm', 'cloud_vm', 'VPS Sintetica (srv2113244)', 'fabrica', null, null, null, 'maquina', null,
   'VPS Hostinger KVM 8 (8 vCPU, 31 GB): painel-api, agente do chat, fila e executores, Spider, Oficina GPT, workers do Cursor e os timers de eficiência e backup.'),
  ('painel-api-vps', 'other', 'api', 'Painel API (Rust) na VPS', 'agente', 'vps-sintetica', 'painel-api', 'user', 'servico', null,
   'Backend do painel: regras, fila, SSE, auditoria e a porta interna dos agentes.'),
  ('oficina-gpt', 'gpt', 'browser', 'Oficina GPT (ChatGPT web na VPS)', 'worker', 'vps-sintetica', 'executor-gpt', 'user', 'servico', 'vps-gpt:<tipo>',
   'Executor da Oficina GPT: três abas do ChatGPT logado num Chrome persistente atendem os pedidos do agente gpt da fila.'),
  ('oficina-gpt-chrome', 'other', 'browser', 'Oficina GPT: Chrome', 'worker', 'oficina-gpt', 'gpt-chrome', 'user', 'servico', null,
   'Chrome persistente com o ChatGPT logado (CDP local).'),
  ('oficina-gpt-tela', 'other', 'cli', 'Oficina GPT: tela virtual', 'worker', 'oficina-gpt', 'gpt-tela', 'user', 'servico', null,
   'Tela virtual (Xvfb) do Chrome da Oficina.'),
  ('oficina-gpt-vnc', 'other', 'cli', 'Oficina GPT: VNC', 'worker', 'oficina-gpt', 'gpt-vnc', 'user', 'servico', null,
   'A tela da Oficina no navegador (noVNC por túnel SSH).'),
  ('diretor-vps', 'claude_code', 'cli', 'Diretor da VPS (Claude Code no tmux)', 'gerente', 'vps-sintetica', 'diretor-vps', 'user', 'servico', 'assinatura (sem tokens no painel)',
   'Claude Code sempre ligado no tmux "diretor" da VPS.'),
  ('cursor-worker-vps-sintetica', 'cursor_cloud', 'cloud_vm', 'Worker do Cursor na VPS: sintetica (cursor-2)', 'fabrica', 'vps-sintetica', 'cursor-worker-sintetica', 'user', 'servico', 'vps-cursor:<tipo>',
   'My Machines do Cursor, conta cursor-2, repositório sintetica.'),
  ('cursor-worker-vps-frontend', 'cursor_cloud', 'cloud_vm', 'Worker do Cursor na VPS: aprendizado-frontend (cursor-2)', 'fabrica', 'vps-sintetica', 'cursor-worker-aprendizado-frontend', 'user', 'servico', 'vps-cursor:<tipo>',
   'My Machines do Cursor, conta cursor-2, repositório aprendizado-frontend.'),
  ('cursor-worker-vps1-sintetica', 'cursor_cloud', 'cloud_vm', 'Worker do Cursor na VPS: sintetica (cursor-1)', 'fabrica', 'vps-sintetica', 'cursor-worker-1-sintetica', 'user', 'servico', 'vps-cursor:<tipo>',
   'My Machines do Cursor, conta cursor-1, repositório sintetica.'),
  ('cursor-worker-vps1-frontend', 'cursor_cloud', 'cloud_vm', 'Worker do Cursor na VPS: aprendizado-frontend (cursor-1)', 'fabrica', 'vps-sintetica', 'cursor-worker-1-aprendizado-frontend', 'user', 'servico', 'vps-cursor:<tipo>',
   'My Machines do Cursor, conta cursor-1, repositório aprendizado-frontend.'),
  ('spider-vps', 'other', 'cli', 'Spider (auditor constante)', 'agente', 'vps-sintetica', 'spider', 'system', 'servico', 'spider-vps:<tipo>',
   'Lê os logs da frota, audita prompts e custo, caça bugs e propõe consertos.'),
  ('metricas-da-vps', 'other', 'cli', 'Métricas da VPS (node_exporter)', 'agente', 'vps-sintetica', 'prometheus-node-exporter', 'system', 'servico', null,
   'CPU, memória, disco e serviços da máquina para o Spider.'),
  ('vps-timer-atualizar-repos', 'other', 'cli', 'Timer: atualizar repositórios', 'agente', 'vps-sintetica', 'atualizar-repos', 'user', 'timer', null, 'Atualiza os repositórios da VPS (10 min).'),
  ('vps-timer-maquina-viva', 'other', 'cli', 'Timer: máquina viva da galáxia', 'agente', 'vps-sintetica', 'maquina-viva', 'user', 'timer', null, 'Projeto ou seção nova vira corpo na galáxia (20 min).'),
  ('vps-timer-rastros-das-secoes', 'other', 'cli', 'Timer: rastro das seções', 'agente', 'vps-sintetica', 'rastros-das-secoes', 'user', 'timer', null, 'Commits das últimas 48 h na seção que tocaram (5 min).'),
  ('vps-timer-espelho-de-mds', 'other', 'cli', 'Timer: espelho dos MDs', 'agente', 'vps-sintetica', 'espelho-de-mds', 'user', 'timer', null, 'MDs do repositório em painel.continuity_docs (10 min).'),
  ('vps-timer-indice-dos-repos', 'other', 'cli', 'Timer: índice dos repositórios', 'agente', 'vps-sintetica', 'indice-dos-repos', 'user', 'timer', null, 'Índice leve sem IA em painel.repo_arquivos (10 min).'),
  ('vps-timer-varredura-saude', 'other', 'cli', 'Timer: varredura de saúde', 'agente', 'vps-sintetica', 'varredura-saude', 'user', 'timer', null, 'Varredura de saúde da frota sem IA (15 min).'),
  ('vps-timer-estudo-spider', 'other', 'cli', 'Timer: estudo diário do Spider', 'agente', 'vps-sintetica', 'estudo-spider', 'user', 'timer', 'vps-claude-code:plano', 'Grava na fila o estudo diário do Spider (23:30).'),
  ('vps-timer-backup-banco', 'other', 'cli', 'Timer: backup do banco', 'agente', 'vps-sintetica', 'backup-banco', 'user', 'timer', null, 'Dump noturno do banco para o Drive (02:30).'),
  ('vps-timer-backup-drive', 'other', 'cli', 'Timer: backup dos repositórios', 'agente', 'vps-sintetica', 'backup-drive', 'user', 'timer', null, 'Repositórios para o Drive (03:00).'),
  ('vps-timer-memoria-indexar', 'other', 'cli', 'Timer: memória dos agentes', 'agente', 'vps-sintetica', 'memoria-indexar', 'user', 'timer', 'embeddings do Gemini (cota gratuita)', 'Indexa as memórias dos agentes (04:00).'),
  ('vps-timer-relatorio-custo', 'other', 'cli', 'Timer: relatório de custo', 'agente', 'vps-sintetica', 'relatorio-custo', 'user', 'timer', null, 'Relatório de custo dos últimos 7 dias sem IA (07:00).'),
  ('vps-timer-batimento', 'other', 'cli', 'Timer: batimento da VPS', 'agente', 'vps-sintetica', 'batimento-da-vps', 'user', 'timer', null, 'Este batimento: lê o systemd e atualiza a frota (2 min).'),
  ('atlas', 'panel_agent', 'api', 'Atlas (camada 1)', 'diretor', 'vega-gerenciado', null, null, 'atlas', 'atlas:chat, atlas:delegation; ferramentas da VPS pela fila (agente atlas)',
   'O agente do painel (services/agente) servido por MCP no Fly sintetica-atlas aos agentes gerenciados VEGA e Edwin; usa as ferramentas da VPS pela fila.')
)
insert into painel.agents (slug, kind, display_name, host, status, role, surface, provider, description, metadata)
select l.slug, l.kind, l.nome, case when l.slug = 'atlas' then 'Fly sintetica-atlas' else 'srv2113244' end, 'offline', 'hosted', l.surface,
       case when l.kind = 'gpt' then 'openai' when l.kind = 'cursor_cloud' then 'cursor' when l.kind in ('claude_code', 'panel_agent') then 'anthropic' end,
       l.descricao,
       jsonb_strip_nulls(jsonb_build_object('camada', l.camada, 'unidade', l.unidade, 'escopo', l.escopo, 'tipo', l.tipo, 'uso', l.uso, 'pai_slug', l.pai))
  from linhas l
on conflict (slug) do update set
  display_name = excluded.display_name, host = excluded.host, surface = excluded.surface, provider = coalesce(excluded.provider, painel.agents.provider),
  description = excluded.description, metadata = painel.agents.metadata || excluded.metadata, updated_at = now();

-- os que já existiam: o Claude Code da VPS é o executor da fila; o agente do chat roda na VPS
update painel.agents set host = 'srv2113244', surface = coalesce(surface, 'cli'),
       description = coalesce(description, 'Executor da fila da VPS: Claude Code, CLI do Cursor, Antigravity e comandos (assinatura).'),
       metadata = metadata || '{"unidade": "executor-vps", "escopo": "user", "tipo": "servico", "uso": "vps-claude-code:<tipo>, vps-cursor:<tipo>, vps-agy:front, vps-comando", "pai_slug": "vps-sintetica"}'::jsonb
 where slug = 'claude-code-vps';
update painel.agents set host = 'srv2113244',
       metadata = metadata || '{"unidade": "painel-agente", "escopo": "user", "tipo": "servico", "uso": "chat, delegation, distilla, vega-gerenciado, edwin-gerenciado", "pai_slug": "vps-sintetica"}'::jsonb
 where slug = 'painel-agente';

update painel.agents c set parent_agent_id = p.id
  from painel.agents p
 where c.metadata ? 'pai_slug' and p.slug = c.metadata->>'pai_slug' and c.parent_agent_id is distinct from p.id;

-- Batimento: p = {maquina: {...}, unidades: [{unidade, escopo, estado, sub, resultado, ultima_execucao}]}.
-- Serviço ativo = online (visto agora), falhou = error, parado = offline. Timer com a última execução boa = idle (visto na
-- execução), falhou = error. A VPS fica online. O Atlas fica pelo último uso dele (dorme no Fly e acorda no pedido).
create or replace function painel.vps_batimento(p jsonb) returns jsonb
language plpgsql security definer set search_path = painel, public as $fn$
declare u jsonb; n int := 0; v_atlas timestamptz;
begin
  perform painel._need_object(p);
  update painel.agents set status = 'online', last_seen_at = now(),
         metadata = metadata || jsonb_build_object('maquina', coalesce(p->'maquina', '{}'::jsonb), 'batimento_em', now())
   where slug = 'vps-sintetica';
  for u in select * from jsonb_array_elements(coalesce(p->'unidades', '[]'::jsonb)) loop
    update painel.agents a set
           status = case
             when a.metadata->>'tipo' = 'timer' then case when u->>'resultado' in ('exit-code', 'signal', 'core-dump', 'timeout') or u->>'estado' = 'failed' then 'error'
                                                           when u->>'estado' <> 'active' then 'offline' else 'idle' end
             when u->>'estado' = 'active' then 'online'
             when u->>'estado' = 'failed' then 'error'
             else 'offline' end,
           last_seen_at = case
             when a.metadata->>'tipo' = 'timer' then coalesce(nullif(u->>'ultima_execucao', '')::timestamptz, a.last_seen_at)
             when u->>'estado' = 'active' then now()
             else a.last_seen_at end,
           metadata = a.metadata || jsonb_build_object('batimento', u - 'unidade' - 'escopo', 'batimento_em', now())
     where a.retired_at is null and a.metadata->>'unidade' = u->>'unidade' and coalesce(a.metadata->>'escopo', 'user') = coalesce(u->>'escopo', 'user');
    if found then n := n + 1; end if;
  end loop;
  select max(l.created_at) into v_atlas from painel.llm_usage l
   where l.created_at > now() - interval '30 days' and (l.purpose like 'atlas:%'
      or l.thread_id in (select id from painel.chat_threads where title like 'Atlas:%' and created_at > now() - interval '30 days'));
  update painel.agents set last_seen_at = coalesce(v_atlas, last_seen_at),
         status = case when v_atlas > now() - interval '10 minutes' then 'online' else 'idle' end
   where slug = 'atlas';
  return jsonb_build_object('ok', true, 'unidades', n, 'atlas_ultimo_uso', v_atlas);
end $fn$;

revoke all on function painel.vps_batimento(jsonb) from public, anon, authenticated;
grant execute on function painel.vps_batimento(jsonb) to service_role;
