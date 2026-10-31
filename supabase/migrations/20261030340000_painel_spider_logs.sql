-- Spider na VPS (2026-10-30): a aplicação `services/spider` roda 24 h, lê os logs que cada Diretor manda e confere a
-- saúde, a eficiência e o fluxo. As tabelas só se leem por função (service_role sem SELECT direto), então:
--  1. `painel.spider_logs(p)`: o dossiê de logs da janela (só lê): por agente (sinal, eventos por gravidade, execuções,
--     mensagens, pedidos do Spider), erros que se repetem, filas e latências por destino, trabalho repetido, ociosidade
--     perto de fila (paralelismo) e frases restritivas em notas e fichas que podem não ter origem (R13: o Spider aponta,
--     o Gabriel decide).
--  2. `painel.spider_achar(p)`: a aplicação entrega os achados (aviso e alerta) que os logs mostraram; cada um vira ou
--     renova um caso em `spider_casos`, e o ciclo da painel-api (`spider_ciclo`, migration 330000) cuida do resto
--     (conserto por código, conversa de IA se o caso repetir). Nada aqui cria trava.
--  3. `painel.spider_teia` ganha `ronda` (a última ronda da aplicação na VPS, origem `spider-vps` em `saude_checks`) e
--     `ciclo` (o último ciclo da painel-api, origem `spider`), para a tela mostrar que ele está rodando.
-- Aditiva e idempotente; nada se apaga.

set search_path = painel, public;

create or replace function painel.spider_logs(p jsonb default '{}'::jsonb) returns jsonb
language plpgsql stable security definer set search_path = painel, public as $fn$
declare
  v_h   int := least(greatest(coalesce(nullif(p->>'horas', '')::int, 6), 1), 72);
  v_de  timestamptz;
  v_out jsonb := '{}'::jsonb;
begin
  v_de := now() - make_interval(hours => v_h);
  v_out := jsonb_build_object('gerado_em', now(), 'janela', jsonb_build_object('de', v_de, 'ate', now(), 'horas', v_h));

  -- 1. cada agente: sinal, eventos por gravidade, execuções, mensagens dele e pedidos do Spider (últimas 24 h)
  v_out := v_out || jsonb_build_object('agentes', coalesce((
    select jsonb_agg(q.x order by q.x->>'camada', q.x->>'slug') from (
      select jsonb_build_object(
        'slug', a.slug, 'nome', a.display_name, 'camada', a.camada, 'tipo', a.kind, 'status', a.status, 'ultimo_sinal', a.last_seen_at,
        'eventos', jsonb_build_object('info', coalesce(e.info, 0), 'aviso', coalesce(e.aviso, 0), 'erro', coalesce(e.erro, 0), 'critico', coalesce(e.crit, 0)),
        'ultimo_evento_em', e.ultimo,
        'execucoes', jsonb_build_object('total', coalesce(r.total, 0), 'erro', coalesce(r.erro, 0), 'bloqueadas', coalesce(r.bloq, 0), 'limite', coalesce(r.lim, 0)),
        'mensagens_do_agente', coalesce(m.n, 0), 'ultima_mensagem_em', m.ultima,
        'pedidos_do_spider_24h', coalesce(sp.n, 0), 'ultimo_pedido_do_spider_em', sp.ultimo) as x
        from painel.agents a
        left join lateral (
          select count(*) filter (where ev.severity = 'info') info, count(*) filter (where ev.severity = 'warning') aviso,
                 count(*) filter (where ev.severity = 'error') erro, count(*) filter (where ev.severity = 'critical') crit,
                 max(ev.occurred_at) ultimo
            from painel.events ev
           where (ev.agent_id = a.id or ev.reporter_agent_id = a.id) and ev.occurred_at >= v_de) e on true
        left join lateral (
          select count(*) total, count(*) filter (where ru.state = 'error') erro,
                 count(*) filter (where ru.state = 'blocked') bloq, count(*) filter (where ru.state = 'limit_reached') lim
            from painel.runs ru where ru.agent_id = a.id and ru.started_at >= v_de) r on true
        left join lateral (
          select count(*) n, max(am.created_at) ultima from painel.agent_messages am
           where (am.bot_agent_id = a.id or am.focus_agent_id = a.id) and am.direction = 'from_agent' and am.created_at >= v_de) m on true
        left join lateral (
          select count(*) n, max(am.created_at) ultimo from painel.agent_messages am
           where (am.bot_agent_id = a.id or am.focus_agent_id = a.id) and am.direction = 'to_agent' and am.author = 'spider'
             and am.created_at >= now() - interval '24 hours') sp on true
       where a.retired_at is null) q), '[]'::jsonb));

  -- 2. erros e avisos que se repetem (mesma frase, números e ids normalizados)
  v_out := v_out || jsonb_build_object('erros_repetidos', coalesce((
    select jsonb_agg(jsonb_build_object('agente', t.agente, 'chave', t.chave, 'n', t.n, 'primeira', t.primeira, 'ultima', t.ultima,
                                        'tipo', t.tipo, 'exemplo', t.exemplo) order by t.n desc) from (
      select coalesce(ag.slug, '?') agente,
             left(regexp_replace(regexp_replace(ev.summary, '[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}', '<id>', 'g'), '[0-9]+', 'N', 'g'), 160) chave,
             count(*) n, min(ev.occurred_at) primeira, max(ev.occurred_at) ultima, min(ev.type) tipo,
             (array_agg(left(ev.summary, 300) order by ev.occurred_at desc))[1] exemplo
        from painel.events ev left join painel.agents ag on ag.id = coalesce(ev.agent_id, ev.reporter_agent_id)
       where ev.occurred_at >= v_de and ev.severity in ('warning', 'error', 'critical')
       group by 1, 2 having count(*) >= 2 order by count(*) desc limit 25) t), '[]'::jsonb));

  -- 3. filas e latências por destino dos comandos (segundos): aceite e conclusão
  v_out := v_out || jsonb_build_object('filas', coalesce((
    select jsonb_agg(jsonb_build_object('alvo', f.alvo, 'nome', f.nome, 'abertos', f.abertos, 'aceitos', f.aceitos, 'feitos', f.feitos,
                                        'falhos', f.falhos, 'aceite_p50_s', f.aceite_p50, 'aceite_p95_s', f.aceite_p95,
                                        'conclusao_p50_s', f.conc_p50, 'conclusao_p95_s', f.conc_p95, 'mais_antigo_aberto_min', f.antigo)
                     order by f.abertos desc, f.alvo) from (
      select a.slug alvo, a.display_name nome,
             count(*) filter (where c.status in ('pending', 'delivered')) abertos,
             count(*) filter (where c.status = 'acked') aceitos,
             count(*) filter (where c.status = 'done') feitos,
             count(*) filter (where c.status in ('failed', 'expired')) falhos,
             round((percentile_cont(0.5) within group (order by extract(epoch from (c.acked_at - c.created_at))) filter (where c.acked_at is not null))::numeric, 0) aceite_p50,
             round((percentile_cont(0.95) within group (order by extract(epoch from (c.acked_at - c.created_at))) filter (where c.acked_at is not null))::numeric, 0) aceite_p95,
             round((percentile_cont(0.5) within group (order by extract(epoch from (c.finished_at - c.created_at))) filter (where c.finished_at is not null))::numeric, 0) conc_p50,
             round((percentile_cont(0.95) within group (order by extract(epoch from (c.finished_at - c.created_at))) filter (where c.finished_at is not null))::numeric, 0) conc_p95,
             round((extract(epoch from now() - min(c.created_at) filter (where c.status in ('pending', 'delivered'))) / 60)::numeric, 0) antigo
        from painel.commands c join painel.agents a on a.id = c.target_agent_id
       where c.created_at >= v_de
       group by a.slug, a.display_name order by 3 desc limit 40) f), '[]'::jsonb));

  -- 4. trabalho repetido: o mesmo pedido, palavra por palavra, ao mesmo agente na janela
  v_out := v_out || jsonb_build_object('repetidos', coalesce((
    select jsonb_agg(jsonb_build_object('agente', t.agente, 'n', t.n, 'autor', t.autor, 'trecho', t.trecho, 'ultimo_em', t.ultimo) order by t.n desc) from (
      select coalesce(f.slug, b.slug, '?') agente, count(*) n, min(am.author) autor, left(min(am.text), 200) trecho, max(am.created_at) ultimo
        from painel.agent_messages am
        left join painel.agents f on f.id = am.focus_agent_id left join painel.agents b on b.id = am.bot_agent_id
       where am.direction = 'to_agent' and am.created_at >= v_de and am.author <> 'spider'
       group by coalesce(f.slug, b.slug, '?'), md5(am.text) having count(*) >= 2 order by count(*) desc limit 15) t), '[]'::jsonb));

  -- 5. paralelismo: bot com fila aberta enquanto os agentes que ele hospeda estão parados
  v_out := v_out || jsonb_build_object('paralelismo', coalesce((
    select jsonb_agg(jsonb_build_object('bot', t.bot, 'nome', t.nome, 'abertos', t.abertos, 'agentes', t.agentes,
                                        'ociosos', t.ociosos, 'ocupados', t.ocupados) order by t.abertos desc) from (
      select b.slug bot, b.display_name nome,
             (select count(*) from painel.commands c where c.target_agent_id = b.id and c.status in ('pending', 'delivered', 'acked')) abertos,
             count(h.id) agentes,
             count(h.id) filter (where h.status in ('idle', 'online')) ociosos,
             count(h.id) filter (where h.status = 'busy') ocupados
        from painel.agents b join painel.agents h on h.parent_agent_id = b.id and h.retired_at is null
       where b.retired_at is null group by b.id, b.slug, b.display_name) t where t.abertos > 0), '[]'::jsonb));

  -- 6. frases restritivas em notas dos agentes e fichas que não citam o Gabriel (R13: pode ser regra sem origem)
  v_out := v_out || jsonb_build_object('regras_suspeitas', coalesce((
    select jsonb_agg(u.x) from (
      select x from (
        select jsonb_build_object('fonte', 'memoria:' || m.fonte, 'chave', m.chave, 'titulo', m.titulo,
                                  'trecho', left(regexp_replace(m.texto, '\s+', ' ', 'g'), 220)) x
          from painel.memoria m
         where m.fonte in ('execucao', 'nota') and m.atualizado_em >= now() - interval '3 days'
           and m.texto ~* '(proibid[oa]|nunca (use|fa[cç]a|rode|altere)|n[aã]o pode|travad[oa]|obrigat[oó]ri[oa]|somente com ok)'
           and m.texto !~* 'gabriel'
         order by m.atualizado_em desc limit 10) a
      union all
      select x from (
        select jsonb_build_object('fonte', 'manual:' || b.slug, 'chave', b.slug, 'titulo', b.nome, 'trecho', left(n, 220)) x
          from painel.manual_de_bordo b, unnest(b.nao_usar) n
         where n !~* 'gabriel' limit 10) c) u), '[]'::jsonb));

  -- 7. o que os agentes escreveram por último (o texto dos relatórios dos Diretores)
  v_out := v_out || jsonb_build_object('mensagens', coalesce((
    select jsonb_agg(jsonb_build_object('em', t.created_at, 'agente', t.agente, 'autor', t.author, 'texto', t.texto) order by t.created_at desc) from (
      select am.created_at, coalesce(f.slug, b.slug, '?') agente, am.author, left(am.text, 500) texto
        from painel.agent_messages am
        left join painel.agents f on f.id = am.focus_agent_id left join painel.agents b on b.id = am.bot_agent_id
       where am.direction = 'from_agent' and am.created_at >= v_de order by am.created_at desc limit 40) t), '[]'::jsonb));

  return v_out;
end $fn$;
revoke all on function painel.spider_logs(jsonb) from public, anon, authenticated;
grant execute on function painel.spider_logs(jsonb) to service_role;

-- p = {"achados": [{"check","gravidade","alvo","detalhe","conserto"}]}: renova (ou abre) um caso por achado. A contagem de
-- repetições sobe no máximo uma vez a cada 10 min (o ciclo da painel-api roda de 15 em 15).
create or replace function painel.spider_achar(p jsonb) returns jsonb
language plpgsql security definer set search_path = painel, public as $fn$
declare a jsonb; v_chave text; v_n int := 0;
begin
  perform painel._need_object(p);
  if jsonb_typeof(p->'achados') is distinct from 'array' then
    raise exception 'achados_obrigatorios: "achados" é uma lista' using errcode = '22023';
  end if;
  for a in select x from jsonb_array_elements(p->'achados') x loop
    if coalesce(a->>'check', '') = '' or coalesce(a->>'gravidade', '') not in ('aviso', 'alerta') then continue; end if;
    v_chave := (a->>'check') || '|' || coalesce(a->>'alvo', '');
    insert into painel.spider_casos (chave, check_nome, gravidade, alvo, detalhe, conserto, primeira_vez, ultima_vez)
    values (v_chave, a->>'check', a->>'gravidade', a->>'alvo', left(coalesce(a->>'detalhe', ''), 2000), coalesce(nullif(a->>'conserto', ''), 'ia'), now(), now())
    on conflict (chave) do update set
      gravidade = excluded.gravidade, detalhe = excluded.detalhe, conserto = excluded.conserto, ciclos_sem_ver = 0,
      repeticoes = case when painel.spider_casos.estado = 'resolvido' then 1
                        when painel.spider_casos.ultima_vez < now() - interval '10 minutes' then painel.spider_casos.repeticoes + 1
                        else painel.spider_casos.repeticoes end,
      primeira_vez = case when painel.spider_casos.estado = 'resolvido' then now() else painel.spider_casos.primeira_vez end,
      thread_id = case when painel.spider_casos.estado = 'resolvido' then null else painel.spider_casos.thread_id end,
      ia_aberta_em = case when painel.spider_casos.estado = 'resolvido' then null else painel.spider_casos.ia_aberta_em end,
      resolvido_em = null,
      estado = case when painel.spider_casos.estado = 'resolvido' then 'aberto' else painel.spider_casos.estado end,
      ultima_vez = now();
    v_n := v_n + 1;
  end loop;
  return jsonb_build_object('casos', v_n);
end $fn$;
revoke all on function painel.spider_achar(jsonb) from public, anon, authenticated;
grant execute on function painel.spider_achar(jsonb) to service_role;

-- a teia passa a dizer quando a aplicação do Spider fez a última ronda
create or replace function painel.spider_teia(p_horas int default 24) returns jsonb
language plpgsql stable security definer set search_path = painel, public as $fn$
declare v_desde timestamptz := now() - make_interval(hours => greatest(coalesce(p_horas, 24), 1)); v_sol uuid; v_res jsonb;
begin
  select id into v_sol from painel.agents where camada = 'sol' and retired_at is null order by created_at limit 1;
  v_res := painel.saude_varredura()->'resumo';
  return jsonb_build_object(
    'gerado_em', now(), 'horas', greatest(coalesce(p_horas, 24), 1), 'sol', v_sol,
    'estado', case when coalesce((v_res->>'alerta')::int, 0) > 0 then 'alerta'
                   when coalesce((v_res->>'aviso')::int, 0) > 0 then 'atencao' else 'tecendo' end,
    'resumo', v_res,
    'ronda', (select jsonb_build_object('em', c.medido_em, 'resumo', c.resumo) from painel.saude_checks c where c.origem = 'spider-vps' order by c.id desc limit 1),
    'ciclo', (select jsonb_build_object('em', c.medido_em) from painel.saude_checks c where c.origem = 'spider' order by c.id desc limit 1),
    'nos', coalesce((
      select jsonb_agg(jsonb_build_object('id', a.id, 'slug', a.slug, 'nome', a.display_name, 'camada', a.camada, 'status', a.status,
               'ultimo_sinal', a.last_seen_at,
               'saude', case when a.status in ('busy', 'online') and a.last_seen_at is not null and a.last_seen_at < now() - interval '2 hours' then 'preso'
                             when a.status = 'offline' then 'offline' else 'ok' end))
        from painel.agents a where a.retired_at is null), '[]'::jsonb),
    'fios', coalesce((
      select jsonb_agg(f.fio) from (
        select jsonb_build_object('de', a.parent_agent_id, 'para', a.id, 'tipo', 'cria', 'n', 1) fio
          from painel.agents a where a.parent_agent_id is not null and a.retired_at is null
        union all
        select jsonb_build_object('de', x.bot, 'para', x.foco, 'tipo', 'conversa', 'n', x.n, 'ultimo_em', x.ultimo)
          from (select m.bot_agent_id bot, m.focus_agent_id foco, count(*) n, max(m.created_at) ultimo
                  from painel.agent_messages m where m.created_at >= v_desde and m.bot_agent_id is not null and m.focus_agent_id is not null
                 group by 1, 2) x
        union all
        select jsonb_build_object('de', v_sol, 'para', y.alvo, 'tipo', 'comando', 'n', y.n, 'ultimo_em', y.ultimo)
          from (select c.target_agent_id alvo, count(*) n, max(c.created_at) ultimo
                  from painel.commands c where c.created_at >= v_desde and c.target_agent_id is not null group by 1) y
         where v_sol is not null) f), '[]'::jsonb));
end $fn$;
revoke all on function painel.spider_teia(int) from public, anon, authenticated;
grant execute on function painel.spider_teia(int) to service_role;
