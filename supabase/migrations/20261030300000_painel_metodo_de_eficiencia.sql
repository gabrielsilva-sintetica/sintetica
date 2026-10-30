-- Método de eficiência (MET, 2026-10-30): código antes de IA. Aditiva e idempotente.
--  1. `painel.drive_arquivos`: índice do Drive por cliente (quem consulta não gasta chamada de Drive nem token).
--  2. Pré-checagem das rotinas do Vega: `vega_routines` ganha `precheck`, `sensor`, `forcar_a_cada_dias`, `ultima_ia_em`,
--     `ultimo_precheck`; `painel.rotina_precheck(slug)` decide em SQL se vale abrir a conversa (e a conversa só abre se valer).
--  3. `painel.eficiencia_relatorio(dias)`: custo e cache por dia, modelo, tipo de conversa e conversa fria, sem IA.
--  4. `painel.saude_varredura()` e `painel.saude_registrar(p)` + tabela `painel.saude_checks`: varredura de saúde sem IA
--     (comandos parados, agentes presos, rotinas travadas, cache frio, custo do dia); é o sentido do Spider.
--  5. `painel.saude_consertar(p)`: as três limpezas de estado preso que não pedem decisão (agente preso em busy, rotina
--     travada em running, execução aberta e parada); é a mão do Spider. O resto vira aviso para IA ou gente.
-- Nada se apaga (só o histórico de saúde guarda os últimos 2.000 registros). Nenhuma trava nova: a pré-checagem só decide se vale gastar IA; "rodar agora" e o piso de dias garantem
-- que a rotina nunca fica parada.

set search_path = painel, public;

-- ---------------------------------------------------------------------------------------------------------------------
-- 1. Índice do Drive por cliente
-- ---------------------------------------------------------------------------------------------------------------------
create table if not exists painel.drive_arquivos (
  id                text primary key,                       -- id do arquivo ou da pasta no Drive
  cliente_id        uuid references painel.clients(id) on delete set null,
  raiz_id           text not null,                          -- pasta do cliente (clients.drive_folder_id) de onde o item foi listado
  pasta_id          text,                                   -- pasta pai direta
  nome              text not null,
  tipo              text not null default 'file' check (tipo in ('file', 'folder')),
  mime_type         text,
  tamanho_bytes     bigint,
  modificado_em     timestamptz,
  link              text,
  primeiro_visto_em timestamptz not null default now(),
  visto_em          timestamptz not null default now(),
  removido_em       timestamptz                              -- item que sumiu da pasta (nada se apaga)
);
create index if not exists drive_arquivos_cliente_idx on painel.drive_arquivos (cliente_id, modificado_em desc);
create index if not exists drive_arquivos_raiz_idx on painel.drive_arquivos (raiz_id);
alter table painel.drive_arquivos enable row level security;
revoke all on painel.drive_arquivos from public, anon, authenticated;

-- p = {"raiz_id": "<pasta do cliente>", "itens": [{"id","name","type","mime_type","size","modified_at","link","parent"}]}
-- Grava (ou atualiza) os itens da listagem e marca como removido o que estava no índice e não veio mais. Devolve contagens.
create or replace function painel.drive_indexar(p jsonb) returns jsonb
language plpgsql security definer set search_path = painel, public as $fn$
declare
  v_raiz text; v_cliente uuid; v_novos int := 0; v_alterados int := 0; v_removidos int := 0; v_ids text[];
begin
  perform painel._need_object(p);
  v_raiz := nullif(btrim(p->>'raiz_id'), '');
  if v_raiz is null then raise exception 'raiz_obrigatoria: "raiz_id" é a pasta do cliente' using errcode = '22023'; end if;
  if jsonb_typeof(p->'itens') is distinct from 'array' then raise exception 'itens_obrigatorios: "itens" é uma lista' using errcode = '22023'; end if;
  select id into v_cliente from painel.clients where drive_folder_id = v_raiz limit 1;

  with entrada as (
    select i->>'id' id, i->>'name' nome, coalesce(nullif(i->>'type', ''), 'file') tipo, nullif(i->>'mime_type', '') mime_type,
           nullif(i->>'size', '')::bigint tamanho, nullif(i->>'modified_at', '')::timestamptz modificado,
           nullif(i->>'link', '') link, nullif(i->>'parent', '') pasta
      from jsonb_array_elements(p->'itens') i where nullif(i->>'id', '') is not null
  ), antes as (
    select e.id, a.modificado_em from entrada e left join painel.drive_arquivos a on a.id = e.id
  ), gravado as (
    insert into painel.drive_arquivos (id, cliente_id, raiz_id, pasta_id, nome, tipo, mime_type, tamanho_bytes, modificado_em, link)
    select id, v_cliente, v_raiz, pasta, coalesce(nome, id), case when tipo = 'folder' then 'folder' else 'file' end, mime_type, tamanho, modificado, link from entrada
    on conflict (id) do update set
      cliente_id = excluded.cliente_id, raiz_id = excluded.raiz_id, pasta_id = excluded.pasta_id, nome = excluded.nome,
      tipo = excluded.tipo, mime_type = excluded.mime_type, tamanho_bytes = excluded.tamanho_bytes,
      modificado_em = excluded.modificado_em, link = excluded.link, visto_em = now(), removido_em = null
    returning id, (xmax = 0) as novo
  )
  select count(*) filter (where g.novo), count(*) filter (where not g.novo and a.modificado_em is distinct from e.modificado),
         coalesce(array_agg(g.id), '{}')
    into v_novos, v_alterados, v_ids
    from gravado g join entrada e on e.id = g.id join antes a on a.id = g.id;

  -- só marca como removido quando a listagem veio completa (p->>'completa' = 'true'): lista parcial não remove nada
  if coalesce((p->>'completa')::boolean, false) then
    update painel.drive_arquivos set removido_em = now()
     where raiz_id = v_raiz and removido_em is null and id <> all (v_ids);
    get diagnostics v_removidos = row_count;
  end if;
  return jsonb_build_object('raiz_id', v_raiz, 'cliente_id', v_cliente, 'itens', coalesce(array_length(v_ids, 1), 0),
                            'novos', v_novos, 'alterados', v_alterados, 'removidos', v_removidos);
end $fn$;
revoke all on function painel.drive_indexar(jsonb) from public, anon, authenticated;
grant execute on function painel.drive_indexar(jsonb) to service_role;

-- p = {"cliente": "<slug>" (opcional), "desde": "<timestamptz>" (opcional; padrão: clients.drive_synced_at do cliente),
--      "status": ["active","paused"] (opcional; padrão: todos)}
-- Arquivos (não pastas) modificados depois da última leitura do cliente, por cliente. Consulta, sem IA e sem chamar o Drive.
create or replace function painel.drive_mudancas(p jsonb default '{}'::jsonb) returns jsonb
language plpgsql stable security definer set search_path = painel, public as $fn$
declare v_desde timestamptz;
begin
  v_desde := nullif(p->>'desde', '')::timestamptz;
  return coalesce((
    select jsonb_agg(jsonb_build_object('cliente', c.slug, 'arquivos', x.arquivos, 'n', x.n) order by c.slug)
      from painel.clients c
      cross join lateral (
        select count(*) n, jsonb_agg(jsonb_build_object('id', a.id, 'nome', a.nome, 'modificado_em', a.modificado_em, 'link', a.link)
                                     order by a.modificado_em desc) arquivos
          from painel.drive_arquivos a
         where a.cliente_id = c.id and a.tipo = 'file' and a.removido_em is null
           and a.modificado_em > coalesce(v_desde, c.drive_synced_at, 'epoch'::timestamptz)) x
     where x.n > 0 and (nullif(p->>'cliente', '') is null or c.slug = p->>'cliente')
       and (jsonb_typeof(p->'status') is distinct from 'array' or c.status in (select jsonb_array_elements_text(p->'status')))
  ), '[]'::jsonb);
end $fn$;
revoke all on function painel.drive_mudancas(jsonb) from public, anon, authenticated;
grant execute on function painel.drive_mudancas(jsonb) to service_role;

-- ---------------------------------------------------------------------------------------------------------------------
-- 2. Pré-checagem das rotinas do Vega
-- ---------------------------------------------------------------------------------------------------------------------
alter table painel.vega_routines add column if not exists precheck boolean not null default false;
alter table painel.vega_routines add column if not exists sensor text check (sensor in ('drive'));
alter table painel.vega_routines add column if not exists forcar_a_cada_dias int check (forcar_a_cada_dias > 0);
alter table painel.vega_routines add column if not exists ultima_ia_em timestamptz;
alter table painel.vega_routines add column if not exists ultimo_precheck jsonb;

-- Devolve {"rodar": bool, "motivo": text, ...}. Sem `precheck` na rotina, sempre roda. O piso de dias garante que a rotina
-- nunca fica parada por mais de `forcar_a_cada_dias`. O agendador chama isto antes de abrir a conversa; "rodar agora" não passa por aqui.
create or replace function painel.rotina_precheck(p_slug text) returns jsonb
language plpgsql security definer set search_path = painel, public as $fn$
declare r painel.vega_routines; v_n int; v_lista jsonb; v_res jsonb;
begin
  select * into r from painel.vega_routines where slug = p_slug;
  if r.id is null then return jsonb_build_object('rodar', true, 'motivo', 'rotina_desconhecida'); end if;
  if not r.precheck then
    return jsonb_build_object('rodar', true, 'motivo', 'sem_precheck');
  end if;
  if r.forcar_a_cada_dias is not null
     and (r.ultima_ia_em is null or r.ultima_ia_em < now() - make_interval(days => r.forcar_a_cada_dias)) then
    v_res := jsonb_build_object('rodar', true, 'motivo', 'piso_de_dias', 'dias', r.forcar_a_cada_dias, 'ultima_ia_em', r.ultima_ia_em);
  elsif p_slug = 'clientes-diario' then
    -- cliente com pasta que nunca foi indexada = o sensor não conseguiu listar: roda, por segurança
    select count(*) into v_n from painel.clients c
     where c.status in ('active', 'paused') and c.drive_folder_id is not null
       and not exists (select 1 from painel.drive_arquivos a where a.cliente_id = c.id);
    if v_n > 0 then
      v_res := jsonb_build_object('rodar', true, 'motivo', 'drive_nao_indexado', 'clientes', v_n);
    else
      v_lista := painel.drive_mudancas('{"status":["active","paused"]}'::jsonb);
      select coalesce(sum((x->>'n')::int), 0) into v_n from jsonb_array_elements(v_lista) x;
      if v_n > 0 then
        v_res := jsonb_build_object('rodar', true, 'motivo', 'drive_mudou', 'arquivos', v_n,
                                    'clientes', (select jsonb_agg(x->>'cliente') from jsonb_array_elements(v_lista) x));
      else
        v_res := jsonb_build_object('rodar', false, 'motivo', 'sem_mudanca_no_drive');
      end if;
    end if;
  elsif p_slug = 'crm-follow-up' then
    -- os mesmos critérios do pedido da rotina: 14 dias sem atividade, próximo passo vencido ou tarefa vencida
    select count(*) into v_n
      from painel.crm_deals d join painel.clients c on c.id = d.client_id
     where d.outcome = 'open' and d.archived_at is null
       and (coalesce((select max(a.created_at) from painel.client_activities a where a.client_id = c.id and a.deleted_at is null), d.stage_changed_at) <= now() - interval '14 days'
            or d.next_step_at < now()
            or exists (select 1 from painel.client_activities a where a.client_id = c.id and a.kind = 'task'
                          and a.done_at is null and a.deleted_at is null and a.due_at < now()));
    v_res := case when v_n > 0 then jsonb_build_object('rodar', true, 'motivo', 'negocios_para_revisar', 'negocios', v_n)
                  else jsonb_build_object('rodar', false, 'motivo', 'esteira_em_dia') end;
  else
    v_res := jsonb_build_object('rodar', true, 'motivo', 'sem_regra_para_o_slug');
  end if;
  update painel.vega_routines set ultimo_precheck = v_res || jsonb_build_object('em', now()) where id = r.id;
  return v_res;
end $fn$;
revoke all on function painel.rotina_precheck(text) from public, anon, authenticated;
grant execute on function painel.rotina_precheck(text) to service_role;

-- As duas rotinas diárias passam a ter pré-checagem. A de clientes roda de qualquer jeito a cada 3 dias (fontes e repositórios
-- não têm sensor ainda). Apagar o piso ou desligar `precheck` volta ao comportamento antigo.
update painel.vega_routines set precheck = true, sensor = 'drive', forcar_a_cada_dias = 3
 where slug = 'clientes-diario' and not precheck;
update painel.vega_routines set precheck = true
 where slug = 'crm-follow-up' and not precheck;

-- ---------------------------------------------------------------------------------------------------------------------
-- 3. Relatório de custo e cache (sem IA)
-- ---------------------------------------------------------------------------------------------------------------------
-- Frio = chamada que gravou mais de 100 mil tokens de cache (a BASE inteira). Custos vêm de `llm_usage.cost_usd`.
create or replace function painel.eficiencia_relatorio(p_dias int default 7) returns jsonb
language plpgsql stable security definer set search_path = painel, public as $fn$
declare v_desde timestamptz := now() - make_interval(days => greatest(coalesce(p_dias, 7), 1));
begin
  return jsonb_build_object(
    'desde', v_desde, 'dias', greatest(coalesce(p_dias, 7), 1),
    'total', (select jsonb_build_object('chamadas', count(*), 'conversas', count(distinct thread_id), 'usd', round(coalesce(sum(cost_usd), 0), 4),
                'cache_lido_pct', round(100.0 * sum(cache_read_tokens) / nullif(sum(cache_read_tokens + cache_write_tokens + input_tokens), 0), 1),
                'frias', count(*) filter (where cache_write_tokens > 100000),
                'usd_frias', round(coalesce(sum(cost_usd) filter (where cache_write_tokens > 100000), 0), 4))
                from painel.llm_usage where created_at >= v_desde),
    'por_dia', coalesce((select jsonb_agg(jsonb_build_object('dia', q.dia, 'chamadas', q.n, 'conversas', q.conv, 'usd', round(q.usd, 4),
               'cache_lido_pct', q.pct, 'frias', q.frias) order by q.dia) from (
        select to_char(created_at at time zone 'America/Sao_Paulo', 'YYYY-MM-DD') dia, count(*) n, count(distinct thread_id) conv, sum(cost_usd) usd,
               round(100.0 * sum(cache_read_tokens) / nullif(sum(cache_read_tokens + cache_write_tokens + input_tokens), 0), 1) pct,
               count(*) filter (where cache_write_tokens > 100000) frias
          from painel.llm_usage where created_at >= v_desde group by 1) q), '[]'::jsonb),
    'por_modelo', coalesce((select jsonb_agg(jsonb_build_object('modelo', q.model, 'purpose', q.purpose, 'chamadas', q.n, 'usd', round(q.usd, 4))
               order by q.usd desc) from (
        select model, coalesce(purpose, '-') purpose, count(*) n, sum(cost_usd) usd
          from painel.llm_usage where created_at >= v_desde group by model, purpose) q), '[]'::jsonb),
    'por_tipo_de_conversa', coalesce((select jsonb_agg(jsonb_build_object('tipo', q.tipo, 'conversas', q.conv, 'chamadas', q.n, 'usd', round(q.usd, 4))
               order by q.usd desc) from (
        select case when t.title like 'Rotina:%' then 'rotina' when t.title like 'Edwin%' then 'edwin'
                    when t.title like 'Teste%' or t.title like 'e2e%' then 'teste' else 'chat' end tipo,
               count(distinct u.thread_id) conv, count(*) n, sum(u.cost_usd) usd
          from painel.llm_usage u left join painel.chat_threads t on t.id = u.thread_id
         where u.created_at >= v_desde group by 1) q), '[]'::jsonb),
    'conversas', coalesce((select jsonb_agg(jsonb_build_object('inicio', q.inicio, 'titulo', q.titulo, 'chamadas', q.n, 'usd', round(q.usd, 4),
               'primeira_gravou', q.gravou, 'primeira_leu', q.leu, 'fria', q.gravou > 100000) order by q.ini) from (
        select min(u.created_at) ini, to_char(min(u.created_at) at time zone 'America/Sao_Paulo', 'MM-DD HH24:MI') inicio,
               left(coalesce(t.title, '?'), 60) titulo, count(*) n, sum(u.cost_usd) usd,
               (array_agg(u.cache_write_tokens order by u.created_at))[1] gravou,
               (array_agg(u.cache_read_tokens order by u.created_at))[1] leu
          from painel.llm_usage u left join painel.chat_threads t on t.id = u.thread_id
         where u.created_at >= v_desde group by u.thread_id, t.title) q), '[]'::jsonb));
end $fn$;
revoke all on function painel.eficiencia_relatorio(int) from public, anon, authenticated;
grant execute on function painel.eficiencia_relatorio(int) to service_role;

-- ---------------------------------------------------------------------------------------------------------------------
-- 4. Varredura de saúde (sem IA) e o histórico dela
-- ---------------------------------------------------------------------------------------------------------------------
create table if not exists painel.saude_checks (
  id        bigint generated always as identity primary key,
  medido_em timestamptz not null default now(),
  origem    text not null default 'varredura',   -- varredura | spider | manual
  resumo    jsonb not null default '{}'::jsonb,
  achados   jsonb not null default '[]'::jsonb
);
create index if not exists saude_checks_medido_idx on painel.saude_checks (medido_em desc);
alter table painel.saude_checks enable row level security;
revoke all on painel.saude_checks from public, anon, authenticated;

-- Cada achado: {check, gravidade: alerta|aviso|info, alvo, detalhe, conserto}. `conserto` diz o que um script faz sozinho
-- ("codigo:<nome>") ou "ia" quando só uma IA resolve. Nada aqui altera dado: só lê.
create or replace function painel.saude_varredura() returns jsonb
language plpgsql stable security definer set search_path = painel, public as $fn$
declare v_achados jsonb := '[]'::jsonb; v_n int; v_usd numeric; v_media numeric; r record;
begin
  -- comandos parados: pendente ou entregue há mais de 30 min; aceito (acked) há mais de 3 h
  for r in select c.id, c.kind, c.status, c.created_at, a.display_name from painel.commands c left join painel.agents a on a.id = c.target_agent_id
            where (c.status in ('pending', 'delivered') and c.created_at < now() - interval '30 minutes')
               or (c.status = 'acked' and c.created_at < now() - interval '3 hours')
            order by c.created_at limit 20 loop
    v_achados := v_achados || jsonb_build_object('check', 'comando_parado', 'gravidade', 'aviso', 'alvo', r.id,
      'detalhe', format('%s (%s) para %s parado há %s', r.kind, r.status, coalesce(r.display_name, '?'), to_char(now() - r.created_at, 'HH24"h"MI')),
      'conserto', 'ia');
  end loop;
  -- agentes presos em busy/online sem sinal há mais de 2 h
  for r in select display_name, camada, status, last_seen_at from painel.agents
            where retired_at is null and status in ('busy', 'online') and last_seen_at is not null and last_seen_at < now() - interval '2 hours'
            order by last_seen_at limit 20 loop
    v_achados := v_achados || jsonb_build_object('check', 'agente_preso', 'gravidade', 'aviso', 'alvo', r.display_name,
      'detalhe', format('%s (%s) em "%s" sem sinal há %s', r.display_name, coalesce(r.camada, '-'), r.status, to_char(now() - r.last_seen_at, 'HH24"h"MI')),
      'conserto', 'codigo:marcar_offline');
  end loop;
  -- rotinas travadas, com erro ou atrasadas
  for r in select slug, last_status, last_run_at, next_run_at, last_error from painel.vega_routines where enabled loop
    if r.last_status = 'running' and r.last_run_at < now() - interval '2 hours' then
      v_achados := v_achados || jsonb_build_object('check', 'rotina_travada', 'gravidade', 'alerta', 'alvo', r.slug,
        'detalhe', 'rodando desde ' || to_char(r.last_run_at, 'DD/MM HH24:MI'), 'conserto', 'codigo:destravar_rotina');
    elsif r.last_status = 'error' then
      v_achados := v_achados || jsonb_build_object('check', 'rotina_com_erro', 'gravidade', 'aviso', 'alvo', r.slug,
        'detalhe', coalesce(r.last_error, 'erro sem texto'), 'conserto', 'ia');
    elsif r.next_run_at < now() - interval '30 minutes' and r.last_status is distinct from 'running' then
      v_achados := v_achados || jsonb_build_object('check', 'rotina_atrasada', 'gravidade', 'aviso', 'alvo', r.slug,
        'detalhe', 'devia ter rodado em ' || to_char(r.next_run_at, 'DD/MM HH24:MI'), 'conserto', 'codigo:conferir_agendador');
    end if;
  end loop;
  -- execuções abertas e paradas há mais de 6 h
  select count(*) into v_n from painel.runs where ended_at is null and state in ('started', 'working', 'waiting', 'blocked')
     and coalesce(last_event_at, started_at) < now() - interval '6 hours';
  if v_n > 0 then
    v_achados := v_achados || jsonb_build_object('check', 'execucao_parada', 'gravidade', 'aviso', 'alvo', 'runs',
      'detalhe', v_n || ' execução(ões) aberta(s) sem evento há mais de 6 h', 'conserto', 'codigo:encerrar_execucao_parada');
  end if;
  -- falhas de comando nas últimas 24 h
  select count(*) into v_n from painel.commands where status = 'failed' and created_at > now() - interval '24 hours';
  if v_n > 0 then
    v_achados := v_achados || jsonb_build_object('check', 'comando_falhou', 'gravidade', 'info', 'alvo', 'commands',
      'detalhe', v_n || ' comando(s) falharam nas últimas 24 h', 'conserto', 'ia');
  end if;
  -- cache: primeiras chamadas frias nas últimas 24 h
  select count(*), coalesce(sum(cost_usd), 0) into v_n, v_usd from painel.llm_usage
   where created_at > now() - interval '24 hours' and cache_write_tokens > 100000;
  if v_n >= 3 then
    v_achados := v_achados || jsonb_build_object('check', 'cache_frio_recorrente', 'gravidade', 'aviso', 'alvo', 'llm_usage',
      'detalhe', format('%s chamadas frias em 24 h (US$ %s): a BASE mudou ou o cache expirou entre conversas', v_n, round(v_usd, 2)),
      'conserto', 'codigo:conferir_base_e_renovador');
  end if;
  -- custo de hoje contra a média diária dos 7 dias anteriores (só informa; nenhum teto aqui)
  select coalesce(sum(cost_usd), 0) into v_usd from painel.llm_usage
   where created_at at time zone 'America/Sao_Paulo' >= date_trunc('day', now() at time zone 'America/Sao_Paulo');
  select coalesce(sum(cost_usd), 0) / 7 into v_media from painel.llm_usage
   where created_at < date_trunc('day', now() at time zone 'America/Sao_Paulo') at time zone 'America/Sao_Paulo'
     and created_at >= (date_trunc('day', now() at time zone 'America/Sao_Paulo') - interval '7 days') at time zone 'America/Sao_Paulo';
  v_achados := v_achados || jsonb_build_object('check', 'custo_do_dia', 'gravidade', case when v_media > 0 and v_usd > 2 * v_media then 'aviso' else 'info' end,
    'alvo', 'llm_usage', 'detalhe', format('hoje US$ %s; média dos 7 dias anteriores US$ %s', round(v_usd, 2), round(v_media, 2)), 'conserto', 'ia');
  -- ferramentas sem registro (llm_usage.tool_names vazio nas últimas 24 h)
  select count(*) into v_n from painel.llm_usage where created_at > now() - interval '24 hours' and cardinality(tool_names) = 0;
  if v_n > 0 then
    v_achados := v_achados || jsonb_build_object('check', 'uso_sem_ferramentas', 'gravidade', 'info', 'alvo', 'llm_usage',
      'detalhe', v_n || ' chamada(s) sem `tool_names` nas últimas 24 h (o agente antigo não grava)', 'conserto', 'codigo:publicar_agente_novo');
  end if;
  -- memória vetorial sem embedding
  select count(*) into v_n from painel.memoria where embedding is null;
  if v_n > 0 then
    v_achados := v_achados || jsonb_build_object('check', 'memoria_sem_embedding', 'gravidade', 'info', 'alvo', 'memoria',
      'detalhe', v_n || ' pedaço(s) só com busca por palavra (o Gemini grátis tem cota diária)', 'conserto', 'codigo:memoria_indexar');
  end if;
  -- cofre: acesso sem tutorial
  select count(*) into v_n from painel.acessos where coalesce(btrim(tutorial), '') = '';
  if v_n > 0 then
    v_achados := v_achados || jsonb_build_object('check', 'acesso_sem_tutorial', 'gravidade', 'info', 'alvo', 'acessos',
      'detalhe', v_n || ' acesso(s) sem tutorial de uso no cofre', 'conserto', 'ia');
  end if;
  return jsonb_build_object('gerado_em', now(),
    'resumo', jsonb_build_object(
      'alerta', (select count(*) from jsonb_array_elements(v_achados) a where a->>'gravidade' = 'alerta'),
      'aviso', (select count(*) from jsonb_array_elements(v_achados) a where a->>'gravidade' = 'aviso'),
      'info', (select count(*) from jsonb_array_elements(v_achados) a where a->>'gravidade' = 'info')),
    'achados', v_achados);
end $fn$;
revoke all on function painel.saude_varredura() from public, anon, authenticated;
grant execute on function painel.saude_varredura() to service_role;

-- p = {"origem": "varredura|spider|manual", "resumo": {...}, "achados": [...]}; sem resumo e achados, roda a varredura e grava.
create or replace function painel.saude_registrar(p jsonb default '{}'::jsonb) returns jsonb
language plpgsql security definer set search_path = painel, public as $fn$
declare v jsonb; v_id bigint;
begin
  perform painel._need_object(p);
  v := case when p ? 'achados' then jsonb_build_object('resumo', coalesce(p->'resumo', '{}'::jsonb), 'achados', p->'achados')
            else painel.saude_varredura() end;
  insert into painel.saude_checks (origem, resumo, achados)
  values (coalesce(nullif(p->>'origem', ''), 'varredura'), v->'resumo', v->'achados') returning id into v_id;
  -- guarda só os últimos 2.000 registros (o histórico é para tendência, não para auditoria)
  delete from painel.saude_checks where id < v_id - 2000;
  return jsonb_build_object('id', v_id, 'resumo', v->'resumo');
end $fn$;
revoke all on function painel.saude_registrar(jsonb) from public, anon, authenticated;
grant execute on function painel.saude_registrar(jsonb) to service_role;

-- ---------------------------------------------------------------------------------------------------------------------
-- 5. Consertos de estado preso (só o que não pede decisão)
-- ---------------------------------------------------------------------------------------------------------------------
-- p = {"acao": "marcar_offline" | "destravar_rotina" | "encerrar_execucao_parada"}. Os mesmos limites da varredura.
-- Devolve {"acao", "alteradas"}. Nenhuma linha é apagada: o estado muda e o motivo fica no texto.
create or replace function painel.saude_consertar(p jsonb) returns jsonb
language plpgsql security definer set search_path = painel, public as $fn$
declare v_acao text; v_n int := 0;
begin
  perform painel._need_object(p);
  v_acao := p->>'acao';
  if v_acao = 'marcar_offline' then
    update painel.agents set status = 'offline'
     where retired_at is null and status in ('busy', 'online') and last_seen_at is not null and last_seen_at < now() - interval '2 hours';
    get diagnostics v_n = row_count;
  elsif v_acao = 'destravar_rotina' then
    update painel.vega_routines set last_status = 'error', last_error = 'destravada pela varredura: estava em execução há mais de 2 h'
     where enabled and last_status = 'running' and last_run_at < now() - interval '2 hours';
    get diagnostics v_n = row_count;
  elsif v_acao = 'encerrar_execucao_parada' then
    update painel.runs set state = 'finished', ended_at = coalesce(last_event_at, started_at),
           summary = coalesce(summary, '') || ' (encerrada pela varredura: parada desde ' || to_char(coalesce(last_event_at, started_at), 'DD/MM HH24:MI') || ')'
     where ended_at is null and state in ('started', 'working', 'waiting', 'blocked')
       and coalesce(last_event_at, started_at) < now() - interval '6 hours';
    get diagnostics v_n = row_count;
  else
    raise exception 'acao_invalida: use marcar_offline, destravar_rotina ou encerrar_execucao_parada' using errcode = '22023';
  end if;
  return jsonb_build_object('acao', v_acao, 'alteradas', v_n);
end $fn$;
revoke all on function painel.saude_consertar(jsonb) from public, anon, authenticated;
grant execute on function painel.saude_consertar(jsonb) to service_role;
