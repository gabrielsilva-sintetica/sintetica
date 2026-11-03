-- Fila da VPS, agente novo `atlas` (02/11, pedido do Gabriel: "TUDO precisa ser trackeado sempre, e o jeito mais fácil e
-- óbvio é conectar o Atlas perfeitamente às ferramentas da VPS"). O Atlas (Fly) chega às ferramentas da VPS pela fila:
-- Claude Code (leitura, plano, codigo), CLI do Cursor (cursor-*), Antigravity (front) e comando (bash sem IA: ffmpeg,
-- rclone, docker, psql, scripts). Cada conclusão grava em llm_usage o modelo e o motor de verdade (antes, tudo virava
-- model 'claude-code-vps' e purpose 'vps-claude-code:<tipo>', até a CLI do Cursor e o agy) e o agente que pediu em
-- tool_names. Purpose: vps-claude-code:<tipo>, vps-cursor:<tipo>, vps-agy:front, vps-comando, vps-gpt:<tipo> (todos
-- 'vps-%': a conta continua 'assinatura' pelo gatilho de llm_usage). Aditiva.
set search_path = painel, public;

alter table painel.vps_pedidos drop constraint if exists vps_pedidos_agente_check;
alter table painel.vps_pedidos add constraint vps_pedidos_agente_check check (agente in ('edwin','distilla','spider','gpt','atlas'));

create or replace function painel.vps_pedido_criar(p jsonb) returns jsonb
language plpgsql security definer set search_path = painel, public as $fn$
declare v_id uuid; v_ag text := lower(coalesce(p->>'agente', '')); v_repo text := coalesce(nullif(p->>'repo', ''), 'sintetica');
begin
  perform painel._need_object(p);
  if v_ag not in ('edwin','distilla','spider','gpt','atlas') then
    raise exception 'agente_invalido: agente aceita edwin, distilla, spider, gpt ou atlas' using errcode = '22023';
  end if;
  if v_ag = 'gpt' and coalesce(p->'ref'->>'tipo', '') not in ('documento','edicao','codigo','imagem') then
    raise exception 'tipo_invalido: o agente gpt pede ref.tipo documento, edicao, codigo ou imagem' using errcode = '22023';
  end if;
  if coalesce(trim(p->>'prompt'), '') = '' then
    raise exception 'prompt_vazio: "prompt" é obrigatório' using errcode = '22023';
  end if;
  if v_repo not in ('sintetica','aprendizado-frontend') then
    raise exception 'repo_invalido: repo aceita sintetica ou aprendizado-frontend' using errcode = '22023';
  end if;
  insert into painel.vps_pedidos (agente, titulo, prompt, repo, pedido_por, thread_id, ref)
  values (v_ag, left(coalesce(nullif(trim(p->>'titulo'), ''), v_ag || ': pedido'), 160), p->>'prompt', v_repo,
          nullif(p->>'pedido_por', ''), nullif(p->>'thread_id', '')::uuid, coalesce(p->'ref', '{}'::jsonb))
  returning id into v_id;
  return jsonb_build_object('id', v_id, 'estado', 'fila');
end $fn$;

create or replace function painel.vps_pedido_concluir(p jsonb) returns jsonb
language plpgsql security definer set search_path = painel, public as $fn$
declare r painel.vps_pedidos; v_erro text := nullif(p->>'erro', ''); v_ms int := nullif(p->>'duracao_ms', '')::int; v_tipo text;
begin
  perform painel._need_object(p);
  update painel.vps_pedidos set
         estado = case when v_erro is null then 'feito' else 'erro' end,
         saida = left(coalesce(p->>'saida', saida), 400000), erro = v_erro, duracao_ms = v_ms,
         modelo = coalesce(nullif(p->>'modelo', ''), modelo),
         tipo = coalesce(nullif(p->>'tipo', ''), tipo), voltas = coalesce(nullif(p->>'voltas', '')::int, 0),
         tokens_entrada = coalesce(nullif(p->>'tokens_entrada', '')::int, 0),
         tokens_saida = coalesce(nullif(p->>'tokens_saida', '')::int, 0),
         custo_estimado_usd = coalesce(nullif(p->>'custo_estimado_usd', '')::numeric, 0),
         sessao = coalesce(nullif(p->>'sessao', ''), sessao), concluido_em = now(), batimento_em = now()
   where id = (p->>'id')::uuid and estado = 'rodando'
   returning * into r;
  if not found then
    raise exception 'pedido_nao_esta_rodando: não existe ou já foi concluído' using errcode = 'PT404';
  end if;
  v_tipo := coalesce(r.tipo, r.agente);
  insert into painel.llm_usage (thread_id, layer, model, input_tokens, output_tokens, cost_usd, purpose, request_id, tool_names)
  values (r.thread_id, 'manager',
          case when r.agente = 'gpt' then 'chatgpt-web-vps' else coalesce(nullif(r.modelo, ''), 'claude-code-vps') end,
          r.tokens_entrada, r.tokens_saida, 0,
          case when r.agente = 'gpt' then 'vps-gpt:' || coalesce(r.ref->>'tipo', r.tipo)
               when v_tipo like 'cursor-%' then 'vps-cursor:' || v_tipo
               when v_tipo = 'front' then 'vps-agy:front'
               when v_tipo = 'comando' then 'vps-comando'
               else 'vps-claude-code:' || v_tipo end,
          'vps:' || r.id, array[r.agente])
  on conflict (request_id) do nothing;
  return jsonb_build_object('id', r.id, 'estado', r.estado, 'agente', r.agente, 'ref', r.ref, 'thread_id', r.thread_id, 'titulo', r.titulo);
end $fn$;

revoke all on function painel.vps_pedido_criar(jsonb), painel.vps_pedido_concluir(jsonb) from public, anon, authenticated;
grant execute on function painel.vps_pedido_criar(jsonb), painel.vps_pedido_concluir(jsonb) to service_role;
