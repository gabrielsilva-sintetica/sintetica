-- Fila da VPS, agente novo `gpt` (2026-10-31): a Oficina GPT (ChatGPT web num Chrome persistente da VPS, services/oficina-gpt)
-- atende pedidos de documento, edição, código simples e imagem (`ref.tipo`). O uso entra em llm_usage com model
-- 'chatgpt-web-vps' e purpose 'vps-gpt:<tipo>' (assinatura do ChatGPT, custo 0). Aditiva.
set search_path = painel, public;

alter table painel.vps_pedidos drop constraint if exists vps_pedidos_agente_check;
alter table painel.vps_pedidos add constraint vps_pedidos_agente_check check (agente in ('edwin','distilla','spider','gpt'));

create or replace function painel.vps_pedido_criar(p jsonb) returns jsonb
language plpgsql security definer set search_path = painel, public as $fn$
declare v_id uuid; v_ag text := lower(coalesce(p->>'agente', '')); v_repo text := coalesce(nullif(p->>'repo', ''), 'sintetica');
begin
  perform painel._need_object(p);
  if v_ag not in ('edwin','distilla','spider','gpt') then
    raise exception 'agente_invalido: agente aceita edwin, distilla, spider ou gpt' using errcode = '22023';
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
declare r painel.vps_pedidos; v_erro text := nullif(p->>'erro', ''); v_ms int := nullif(p->>'duracao_ms', '')::int;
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
  insert into painel.llm_usage (thread_id, layer, model, input_tokens, output_tokens, cost_usd, purpose, request_id, tool_names)
  values (r.thread_id, 'manager', case when r.agente = 'gpt' then 'chatgpt-web-vps' else 'claude-code-vps' end,
          r.tokens_entrada, r.tokens_saida, 0,
          case when r.agente = 'gpt' then 'vps-gpt:' || coalesce(r.ref->>'tipo', r.tipo) else 'vps-claude-code:' || coalesce(r.tipo, r.agente) end,
          'vps:' || r.id, array[r.agente])
  on conflict (request_id) do nothing;
  return jsonb_build_object('id', r.id, 'estado', r.estado, 'agente', r.agente, 'ref', r.ref, 'thread_id', r.thread_id, 'titulo', r.titulo);
end $fn$;

revoke all on function painel.vps_pedido_criar(jsonb), painel.vps_pedido_concluir(jsonb) from public, anon, authenticated;
grant execute on function painel.vps_pedido_criar(jsonb), painel.vps_pedido_concluir(jsonb) to service_role;
