-- Rádio da galáxia (pedido do Gabriel, 2026-10-30): ao chegar muito perto de um corpo (agente, bot de tarefa, bot
-- central ou a estação do Vega), o painel toca um "rádio" com o resumo executivo dos últimos minutos e a conversa entre
-- os personagens reais envolvidos. Contrato: docs/integracoes/painel-radio.md.
--
-- * `painel.radio_contexto(slug, minutos)`: tudo o que aconteceu com o corpo na janela, só com dado real:
--   eventos, execuções, mensagens de e para ele (e para os agentes que ele hospeda), comandos, packets e, no Vega,
--   os avisos do painel. Traz os participantes com nome e papel, e uma impressão digital (`assinatura`) do conteúdo
--   para não gerar a mesma transmissão duas vezes.
-- * `painel.radio_transmissions`: as transmissões geradas (cache de 5 min por slug; a última fica para quando não há
--   novidade). O áudio vai para o bucket público `radio` do Storage; aqui fica só o endereço.
-- A API (`GET /v1/painel/radio/{slug}`) gera o texto e a voz com o Gemini gratuito e grava aqui. Aditiva e idempotente.

set search_path = painel, public;

create table if not exists painel.radio_transmissions (
  id               uuid primary key default gen_random_uuid(),
  slug             text not null,
  gerado_em        timestamptz not null default now(),
  janela_min       int not null check (janela_min between 1 and 60),
  novidade         boolean not null default true,
  resumo           text not null,
  falas            jsonb not null default '[]'::jsonb check (jsonb_typeof(falas) = 'array'),
  audio_url        text,
  audio_duracao_s  numeric,
  assinatura       text,
  modelo           text,
  erro             text
);
create index if not exists radio_transmissions_slug_idx on painel.radio_transmissions (slug, gerado_em desc);
alter table painel.radio_transmissions enable row level security;
revoke all on painel.radio_transmissions from public, anon, authenticated;

-- Bucket público do áudio (só no Supabase; o Postgres dos testes não tem o schema storage).
do $$
begin
  if exists (select 1 from information_schema.schemata where schema_name = 'storage')
     and exists (select 1 from information_schema.tables where table_schema = 'storage' and table_name = 'buckets') then
    execute $b$insert into storage.buckets (id, name, public) values ('radio', 'radio', true) on conflict (id) do nothing$b$;
  end if;
end $$;

create or replace function painel.radio_contexto(p_slug text, p_minutos int default 5) returns jsonb
language plpgsql stable security definer set search_path = painel, public as $fn$
declare
  v_min   int := least(greatest(coalesce(p_minutos, 5), 1), 60);
  v_desde timestamptz := now() - make_interval(mins => least(greatest(coalesce(p_minutos, 5), 1), 60));
  v_eh_vega boolean := lower(coalesce(p_slug, '')) = 'vega';
  v_ag painel.agents; v_ids uuid[]; v_corpo jsonb;
  v_eventos jsonb; v_execucoes jsonb; v_mensagens jsonb; v_comandos jsonb; v_packets jsonb; v_avisos jsonb := '[]';
  v_part jsonb; v_slugs text[];
begin
  if v_eh_vega then
    select * into v_ag from painel.agents where kind = 'panel_agent' order by created_at limit 1;
    v_corpo := jsonb_build_object('slug', 'vega', 'nome', 'Vega', 'papel', 'vega', 'tipo', 'panel_agent');
    v_ids := case when v_ag.id is not null then array[v_ag.id] else '{}'::uuid[] end;
  else
    select * into v_ag from painel.agents where slug = p_slug;
    if v_ag.id is null then raise exception 'agente_nao_encontrado: "%"', p_slug using errcode = 'PT404'; end if;
    -- o corpo e o que ele hospeda (um bot fala pelos agentes dele)
    select array_agg(id) into v_ids from painel.agents where id = v_ag.id or parent_agent_id = v_ag.id;
    v_corpo := jsonb_strip_nulls(jsonb_build_object('slug', v_ag.slug, 'nome', v_ag.display_name,
                 'papel', coalesce(v_ag.role, v_ag.kind), 'tipo', v_ag.kind, 'status', v_ag.status,
                 'pai', (select jsonb_build_object('slug', b.slug, 'nome', b.display_name, 'papel', b.role)
                           from painel.agents b where b.id = v_ag.parent_agent_id),
                 'projeto', (select pr.name from painel.projects pr where pr.id = v_ag.project_id)));
  end if;

  select coalesce(jsonb_agg(jsonb_strip_nulls(jsonb_build_object(
           'quando', e.occurred_at, 'tipo', e.type, 'gravidade', nullif(e.severity, 'info'), 'resumo', left(e.summary, 220),
           'de', (select slug from painel.agents where id = coalesce(e.agent_id, e.reporter_agent_id))))
           order by e.occurred_at), '[]'::jsonb)
    into v_eventos
    from (select * from painel.events e
           where e.occurred_at > v_desde
             and (v_eh_vega or e.agent_id = any(v_ids) or e.reporter_agent_id = any(v_ids))
           order by e.occurred_at desc limit 25) e;

  select coalesce(jsonb_agg(jsonb_strip_nulls(jsonb_build_object(
           'ferramenta', r.tool, 'estado', r.state, 'resumo', left(r.summary, 220), 'branch', r.branch,
           'de', (select slug from painel.agents where id = r.agent_id),
           'inicio', r.started_at, 'fim', r.ended_at, 'ultimo_sinal', r.last_event_at))
           order by coalesce(r.last_event_at, r.started_at)), '[]'::jsonb)
    into v_execucoes
    from (select * from painel.runs r
           where (v_eh_vega or r.agent_id = any(v_ids))
             and greatest(r.started_at, coalesce(r.last_event_at, r.started_at), coalesce(r.ended_at, r.started_at)) > v_desde
           order by coalesce(r.last_event_at, r.started_at) desc limit 10) r;

  select coalesce(jsonb_agg(jsonb_build_object(
           'quando', m.created_at, 'de', case when m.direction = 'to_agent' then m.author else coalesce(m.author, b.slug) end,
           'para', case when m.direction = 'to_agent' then coalesce(f.slug, b.slug) else 'vega' end,
           'texto', left(regexp_replace(m.text, 'https?://\S+', '[link]', 'g'), 400))
           order by m.seq), '[]'::jsonb)
    into v_mensagens
    from (select * from painel.agent_messages m
           where m.created_at > v_desde
             and (v_eh_vega or m.bot_agent_id = any(v_ids) or m.focus_agent_id = any(v_ids))
           order by m.seq desc limit 20) m
    left join painel.agents b on b.id = m.bot_agent_id
    left join painel.agents f on f.id = m.focus_agent_id;

  select coalesce(jsonb_agg(jsonb_strip_nulls(jsonb_build_object(
           'quando', c.created_at, 'tipo', c.kind, 'intencao', c.payload->>'intent', 'estado', c.status,
           'para', (select slug from painel.agents where id = c.target_agent_id), 'por', c.created_by))
           order by c.seq), '[]'::jsonb)
    into v_comandos
    from (select * from painel.commands c
           where greatest(c.created_at, coalesce(c.finished_at, c.created_at), coalesce(c.acked_at, c.created_at)) > v_desde
             and (v_eh_vega or c.target_agent_id = any(v_ids) or c.focus_agent_id = any(v_ids))
           order by c.seq desc limit 15) c;

  select coalesce(jsonb_agg(jsonb_strip_nulls(jsonb_build_object(
           'codigo', k.code, 'estado', k.status, 'despachado', k.dispatched_at, 'pego', k.claimed_at, 'concluido', k.completed_at))), '[]'::jsonb)
    into v_packets
    from painel.packets k
   where (v_eh_vega or k.assignee_agent_id = any(v_ids))
     and greatest(coalesce(k.dispatched_at, k.created_at), coalesce(k.claimed_at, k.created_at), coalesce(k.completed_at, k.created_at)) > v_desde;

  if v_eh_vega then
    select coalesce(jsonb_agg(jsonb_build_object('quando', n.created_at, 'tipo', n.kind, 'titulo', n.title) order by n.created_at), '[]'::jsonb)
      into v_avisos from painel.system_notices n where n.created_at > v_desde;
  end if;

  -- participantes: o corpo, o Vega, o Gabriel e todo slug que aparece nos dados, com nome e papel reais
  select array_agg(distinct s) into v_slugs from (
    select jsonb_array_elements(v_mensagens)->>'de' as s union all select jsonb_array_elements(v_mensagens)->>'para'
    union all select jsonb_array_elements(v_eventos)->>'de' union all select jsonb_array_elements(v_execucoes)->>'de'
    union all select jsonb_array_elements(v_comandos)->>'para'
  ) x where s is not null;
  select coalesce(jsonb_agg(p order by p->>'slug'), '[]'::jsonb) into v_part from (
    select jsonb_build_object('slug', a.slug, 'nome', a.display_name, 'papel', coalesce(a.role, a.kind)) as p
      from painel.agents a where a.slug = any(coalesce(v_slugs, '{}')) and a.kind <> 'panel_agent'
    union all
    select jsonb_build_object('slug', 'vega', 'nome', 'Vega', 'papel', 'vega')
    union all
    select jsonb_build_object('slug', 'gabriel', 'nome', 'Gabriel', 'papel', 'humano') where 'gabriel' = any(coalesce(v_slugs, '{}'))
  ) z;
  if not v_eh_vega and not v_part @> jsonb_build_array(jsonb_build_object('slug', v_ag.slug)) then
    v_part := v_part || jsonb_build_array(jsonb_build_object('slug', v_ag.slug, 'nome', v_ag.display_name, 'papel', coalesce(v_ag.role, v_ag.kind)));
  end if;

  return jsonb_build_object(
    'corpo', v_corpo, 'janela_min', v_min, 'desde', v_desde,
    'eventos', v_eventos, 'execucoes', v_execucoes, 'mensagens', v_mensagens, 'comandos', v_comandos,
    'packets', v_packets, 'avisos', v_avisos, 'participantes', v_part,
    'vazio', jsonb_array_length(v_eventos) + jsonb_array_length(v_execucoes) + jsonb_array_length(v_mensagens)
             + jsonb_array_length(v_comandos) + jsonb_array_length(v_packets) + jsonb_array_length(v_avisos) = 0,
    'assinatura', md5(v_eventos::text || v_execucoes::text || v_mensagens::text || v_comandos::text || v_packets::text || v_avisos::text));
end $fn$;

revoke all on function painel.radio_contexto(text, int) from public, anon, authenticated;
grant execute on function painel.radio_contexto(text, int) to service_role;
