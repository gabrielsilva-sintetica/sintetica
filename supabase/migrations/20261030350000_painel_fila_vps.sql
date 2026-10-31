-- Fila de pedidos painel -> VPS (2026-10-30). Edwin, Distilla e o diagnóstico do Spider que pede repositório rodam como
-- `claude -p` na VPS (assinatura, sem token de API): o painel só grava o pedido aqui e o executor (`services/executor-vps`)
-- reivindica, roda e devolve a saída. Cada conclusão grava `painel.llm_usage` com purpose 'vps-claude-code:<agente>' e
-- cost_usd 0 (assinatura): o gasto da API continua verdadeiro e a execução continua visível; o custo que a API cobraria
-- fica em `vps_pedidos.custo_estimado_usd`. Funções só para service_role; nada de trava.
-- Aditiva e idempotente.
set search_path = painel, public;

create table if not exists painel.vps_pedidos (
  id                   uuid primary key default gen_random_uuid(),
  agente               text not null check (agente in ('edwin','distilla','spider')),
  titulo               text not null,
  prompt               text not null,
  repo                 text not null default 'sintetica' check (repo in ('sintetica','aprendizado-frontend')),
  estado               text not null default 'fila' check (estado in ('fila','rodando','feito','erro')),
  pedido_por           text,
  thread_id            uuid references painel.chat_threads(id) on delete set null,  -- conversa de origem
  ref                  jsonb not null default '{}'::jsonb,                           -- ex.: {"edwin_request": "<id>"}
  saida                text,
  erro                 text,
  executor             text,
  tentativas           int not null default 0,
  sessao               text,
  modelo               text,
  tokens_entrada       int not null default 0,
  tokens_saida         int not null default 0,
  custo_estimado_usd   numeric(12,6) not null default 0,
  duracao_ms           int,
  criado_em            timestamptz not null default now(),
  iniciado_em          timestamptz,
  batimento_em         timestamptz,
  concluido_em         timestamptz
);
create index if not exists vps_pedidos_estado_idx on painel.vps_pedidos (estado, criado_em);
create index if not exists vps_pedidos_criado_idx on painel.vps_pedidos (criado_em desc);
alter table painel.vps_pedidos enable row level security;
revoke all on painel.vps_pedidos from public, anon, authenticated, service_role;

-- cria o pedido (entra na fila)
create or replace function painel.vps_pedido_criar(p jsonb) returns jsonb
language plpgsql security definer set search_path = painel, public as $fn$
declare v_id uuid; v_ag text := lower(coalesce(p->>'agente', '')); v_repo text := coalesce(nullif(p->>'repo', ''), 'sintetica');
begin
  perform painel._need_object(p);
  if v_ag not in ('edwin','distilla','spider') then
    raise exception 'agente_invalido: agente aceita edwin, distilla ou spider' using errcode = '22023';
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

-- devolve à fila o pedido rodando sem batimento (executor caiu); a partir da 3ª tentativa vira erro
create or replace function painel.vps_pedido_retomar(p jsonb default '{}'::jsonb) returns jsonb
language plpgsql security definer set search_path = painel, public as $fn$
declare v_min int := least(greatest(coalesce(nullif(p->>'sem_batimento_min', '')::int, 10), 2), 240); v_volta int; v_erro int;
begin
  with x as (
    update painel.vps_pedidos set estado = case when tentativas >= 3 then 'erro' else 'fila' end,
           erro = case when tentativas >= 3 then 'executor parou 3 vezes sem concluir' else erro end,
           concluido_em = case when tentativas >= 3 then now() else concluido_em end
     where estado = 'rodando' and coalesce(batimento_em, iniciado_em, criado_em) < now() - make_interval(mins => v_min)
     returning estado)
  select count(*) filter (where estado = 'fila'), count(*) filter (where estado = 'erro') into v_volta, v_erro from x;
  return jsonb_build_object('devolvidos', v_volta, 'erros', v_erro);
end $fn$;

-- reivindica o próximo da fila (SKIP LOCKED); `agentes` limita quem o executor atende (padrão: todos)
create or replace function painel.vps_pedido_reivindicar(p jsonb default '{}'::jsonb) returns jsonb
language plpgsql security definer set search_path = painel, public as $fn$
declare v_ex text := coalesce(nullif(p->>'executor', ''), 'executor-vps'); v_ag text[]; r painel.vps_pedidos;
begin
  perform painel.vps_pedido_retomar('{}'::jsonb);
  v_ag := case when jsonb_typeof(p->'agentes') = 'array' then array(select jsonb_array_elements_text(p->'agentes')) end;
  select * into r from painel.vps_pedidos
   where estado = 'fila' and (v_ag is null or agente = any (v_ag))
   order by criado_em limit 1 for update skip locked;
  if not found then return null; end if;
  update painel.vps_pedidos set estado = 'rodando', executor = v_ex, tentativas = tentativas + 1,
         iniciado_em = now(), batimento_em = now(), erro = null
   where id = r.id returning * into r;
  return jsonb_build_object('id', r.id, 'agente', r.agente, 'titulo', r.titulo, 'prompt', r.prompt, 'repo', r.repo,
    'ref', r.ref, 'thread_id', r.thread_id, 'tentativas', r.tentativas, 'sessao', r.sessao);
end $fn$;

create or replace function painel.vps_pedido_batimento(p jsonb) returns jsonb
language plpgsql security definer set search_path = painel, public as $fn$
begin
  perform painel._need_object(p);
  update painel.vps_pedidos set batimento_em = now(), sessao = coalesce(nullif(p->>'sessao', ''), sessao)
   where id = (p->>'id')::uuid and estado = 'rodando';
  return jsonb_build_object('ok', found);
end $fn$;

-- conclui (feito ou erro) e registra o uso em llm_usage (origem 'vps-claude-code')
create or replace function painel.vps_pedido_concluir(p jsonb) returns jsonb
language plpgsql security definer set search_path = painel, public as $fn$
declare r painel.vps_pedidos; v_erro text := nullif(p->>'erro', ''); v_ms int := nullif(p->>'duracao_ms', '')::int;
begin
  perform painel._need_object(p);
  update painel.vps_pedidos set
         estado = case when v_erro is null then 'feito' else 'erro' end,
         saida = left(coalesce(p->>'saida', saida), 400000), erro = v_erro, duracao_ms = v_ms,
         modelo = coalesce(nullif(p->>'modelo', ''), modelo),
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
  values (r.thread_id, 'manager', 'claude-code-vps', r.tokens_entrada, r.tokens_saida, 0, 'vps-claude-code:' || r.agente,
          'vps:' || r.id, array[r.agente])
  on conflict (request_id) do nothing;
  return jsonb_build_object('id', r.id, 'estado', r.estado, 'agente', r.agente, 'ref', r.ref, 'thread_id', r.thread_id, 'titulo', r.titulo);
end $fn$;

create or replace function painel.vps_pedido_ver(p jsonb) returns jsonb
language plpgsql stable security definer set search_path = painel, public as $fn$
declare r painel.vps_pedidos;
begin
  perform painel._need_object(p);
  select * into r from painel.vps_pedidos where id = (p->>'id')::uuid;
  if not found then raise exception 'pedido_nao_existe: pedido não encontrado' using errcode = 'PT404'; end if;
  return to_jsonb(r);
end $fn$;

-- a fila (sem o prompt e a saída inteiros) e o número de uso: execuções e minutos em 5 h, 24 h e 7 dias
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
          'concluido_em', concluido_em, 'saida_inicio', left(saida, 600), 'saida_chars', length(saida)) x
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

revoke all on function painel.vps_pedido_criar(jsonb), painel.vps_pedido_retomar(jsonb), painel.vps_pedido_reivindicar(jsonb),
  painel.vps_pedido_batimento(jsonb), painel.vps_pedido_concluir(jsonb), painel.vps_pedido_ver(jsonb), painel.vps_pedidos_listar(jsonb)
  from public, anon, authenticated;
grant execute on function painel.vps_pedido_criar(jsonb), painel.vps_pedido_retomar(jsonb), painel.vps_pedido_reivindicar(jsonb),
  painel.vps_pedido_batimento(jsonb), painel.vps_pedido_concluir(jsonb), painel.vps_pedido_ver(jsonb), painel.vps_pedidos_listar(jsonb)
  to service_role;
