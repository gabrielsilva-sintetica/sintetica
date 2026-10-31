-- Fila da VPS, rodada de eficiência (2026-10-30): o executor roteia por tipo de pedido (claude/agy, modelo e teto de voltas) e
-- manda o tipo e as voltas na conclusão; o uso entra em llm_usage com purpose 'vps-claude-code:<tipo>'. Aditiva.
set search_path = painel, public;

alter table painel.vps_pedidos add column if not exists tipo text;
alter table painel.vps_pedidos add column if not exists voltas int not null default 0;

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
  values (r.thread_id, 'manager', 'claude-code-vps', r.tokens_entrada, r.tokens_saida, 0, 'vps-claude-code:' || coalesce(r.tipo, r.agente),
          'vps:' || r.id, array[r.agente])
  on conflict (request_id) do nothing;
  return jsonb_build_object('id', r.id, 'estado', r.estado, 'agente', r.agente, 'ref', r.ref, 'thread_id', r.thread_id, 'titulo', r.titulo);
end $fn$;

create or replace function painel.vps_pedidos_listar(p jsonb default '{}'::jsonb) returns jsonb
language plpgsql stable security definer set search_path = painel, public as $fn$
declare v_lim int := least(greatest(coalesce(nullif(p->>'limite', '')::int, 40), 1), 200); v_ag text := nullif(p->>'agente', '');
begin
  return jsonb_build_object(
    'pedidos', coalesce((select jsonb_agg(x order by x->>'criado_em' desc) from (
        select jsonb_build_object('id', id, 'agente', agente, 'titulo', titulo, 'repo', repo, 'estado', estado,
          'pedido_por', pedido_por, 'thread_id', thread_id, 'ref', ref, 'executor', executor, 'tentativas', tentativas,
          'duracao_ms', duracao_ms, 'custo_estimado_usd', custo_estimado_usd, 'tokens_entrada', tokens_entrada,
          'tokens_saida', tokens_saida, 'erro', erro, 'criado_em', criado_em, 'iniciado_em', iniciado_em,
          'concluido_em', concluido_em, 'tipo', coalesce(tipo, agente), 'voltas', voltas, 'saida_inicio', left(saida, 600), 'saida_chars', length(saida)) x
          from painel.vps_pedidos where v_ag is null or agente = v_ag order by criado_em desc limit v_lim) q), '[]'::jsonb),
    'resumo', jsonb_build_object(
      'fila', (select count(*) from painel.vps_pedidos where estado = 'fila'),
      'rodando', (select count(*) from painel.vps_pedidos where estado = 'rodando'),
      'uso', (select jsonb_build_object(
          'execucoes_5h', count(*) filter (where iniciado_em > now() - interval '5 hours'),
          'execucoes_24h', count(*) filter (where iniciado_em > now() - interval '24 hours'),
          'execucoes_7d', count(*),
          'minutos_5h', round(coalesce(sum(duracao_ms) filter (where iniciado_em > now() - interval '5 hours'), 0) / 60000.0, 1),
          'minutos_24h', round(coalesce(sum(duracao_ms) filter (where iniciado_em > now() - interval '24 hours'), 0) / 60000.0, 1),
          'custo_estimado_7d_usd', round(coalesce(sum(custo_estimado_usd), 0), 2))
        from painel.vps_pedidos where iniciado_em > now() - interval '7 days')));
end $fn$;

revoke all on function painel.vps_pedido_concluir(jsonb), painel.vps_pedidos_listar(jsonb) from public, anon, authenticated;
grant execute on function painel.vps_pedido_concluir(jsonb), painel.vps_pedidos_listar(jsonb) to service_role;
