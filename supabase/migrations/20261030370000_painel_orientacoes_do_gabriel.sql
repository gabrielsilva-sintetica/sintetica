-- Orientações do Gabriel (MET, 2026-10-31): o Spider soma o que o Gabriel fala, guarda com a frase dele, lembra os agentes em cada
-- comando e audita se estão seguindo, inclusive por pergunta aos Diretores. Nada aqui é regra nova: toda orientação nasce com
-- as PALAVRAS DO GABRIEL e a ORIGEM (a função recusa sem elas; R13).
--  * `orientacoes` e `orientacao_achados`; `orientacao_gravar`, `orientacao_listar`, `orientacoes_lembrete`, `orientacoes_md`.
--  * `orientacoes_varrer` (detectores em texto: mensagens, comandos, resultados e eventos), `orientacoes_perguntar` e
--    `orientacoes_respostas` (auditoria por pergunta ao Grok Machine, uma mensagem só com todas as perguntas vencidas),
--    `orientacoes_ciclo` (os três em sequência; a painel-api chama a cada 15 min), `orientacao_candidatas` (frases do Gabriel que
--    parecem orientação nova, para a revisão diária do Spider transformar em orientação).
--  * O trigger `trg_commands_orientacoes` acrescenta os lembretes ao texto de todo comando para os agentes (é o jeito de impedir
--    o erro antes de acontecer). `saude_varredura` passa a somar os achados de orientação.
-- Aditiva e idempotente. Nada se apaga.

set search_path = painel, public;

create table if not exists painel.orientacoes (
  slug                text primary key check (slug ~ '^[a-z0-9][a-z0-9-]{0,62}$'),
  titulo              text not null,
  palavras_do_gabriel text not null check (length(btrim(palavras_do_gabriel)) > 0),   -- a frase dele, sem edição
  origem              text not null check (length(btrim(origem)) > 0),                  -- onde e quando ele falou
  lembrete            text not null,                                                    -- frase curta que vai junto de cada comando
  prevencao           text,                                                             -- como o Spider ajuda a evitar
  deteccao            jsonb not null default '{}'::jsonb,                               -- {"fontes":[{"fonte","incluir","excluir","status","direcao"}]}
  pergunta            text,                                                             -- auditoria por pergunta
  escopo              text[] not null default '{}',                                     -- camadas a quem vale (vazio = todas)
  ativa               boolean not null default true,
  criado_em           timestamptz not null default now(),
  atualizado_em       timestamptz not null default now(),
  ultima_pergunta_em  timestamptz,
  ultima_pergunta_cmd uuid,
  ultima_pergunta_n   int,
  ultimo_resultado    text check (ultimo_resultado in ('conforme', 'violacao', 'sem_dados', 'sem_resposta'))
);
create table if not exists painel.orientacao_achados (
  id      bigint generated always as identity primary key,
  slug    text not null references painel.orientacoes(slug) on delete cascade,
  quando  timestamptz not null default now(),
  fonte   text not null,                                -- mensagens | comandos | resultados | eventos | pergunta
  alvo    text,
  detalhe text,
  chave   text not null unique,                         -- slug|fonte|id: o mesmo trecho não vira dois achados
  estado  text not null default 'aberto' check (estado in ('aberto', 'corrigido', 'descartado'))
);
create index if not exists orientacao_achados_estado_idx on painel.orientacao_achados (estado, quando desc);
alter table painel.orientacoes enable row level security;
alter table painel.orientacao_achados enable row level security;
revoke all on painel.orientacoes, painel.orientacao_achados from public, anon, authenticated;

-- p = {"slug","titulo","palavras_do_gabriel","origem","lembrete", e opcionais "prevencao","deteccao","pergunta","escopo","ativa"}.
-- Sem as palavras dele e a origem, recusa. Regravar o mesmo slug atualiza só o que veio.
create or replace function painel.orientacao_gravar(p jsonb) returns jsonb
language plpgsql security definer set search_path = painel, public as $fn$
declare v_slug text; v_escopo text[]; o painel.orientacoes;
begin
  perform painel._need_object(p);
  v_slug := lower(nullif(btrim(p->>'slug'), ''));
  if v_slug is null then raise exception 'slug_obrigatorio: "slug" da orientação (kebab-case)' using errcode = '22023'; end if;
  select * into o from painel.orientacoes where slug = v_slug;
  if o.slug is null and (nullif(btrim(p->>'palavras_do_gabriel'), '') is null or nullif(btrim(p->>'origem'), '') is null) then
    raise exception 'sem_origem: toda orientação traz "palavras_do_gabriel" (a frase dele) e "origem" (onde e quando ele falou); sem isso não se grava (R13)' using errcode = '22023';
  end if;
  if o.slug is null and (nullif(btrim(p->>'titulo'), '') is null or nullif(btrim(p->>'lembrete'), '') is null) then
    raise exception 'campos_obrigatorios: "titulo" e "lembrete" (frase curta que vai com cada comando)' using errcode = '22023';
  end if;
  if p ? 'deteccao' and jsonb_typeof(p->'deteccao') <> 'object' then raise exception 'deteccao_invalida: "deteccao" é um objeto' using errcode = '22023'; end if;
  if jsonb_typeof(p->'escopo') = 'array' then select coalesce(array_agg(x), '{}') into v_escopo from jsonb_array_elements_text(p->'escopo') x; end if;
  insert into painel.orientacoes (slug, titulo, palavras_do_gabriel, origem, lembrete, prevencao, deteccao, pergunta, escopo, ativa)
  values (v_slug, p->>'titulo', p->>'palavras_do_gabriel', p->>'origem', p->>'lembrete', nullif(p->>'prevencao', ''), coalesce(p->'deteccao', '{}'::jsonb),
          nullif(p->>'pergunta', ''), coalesce(v_escopo, '{}'), coalesce((p->>'ativa')::boolean, true))
  on conflict (slug) do update set
    titulo = coalesce(nullif(p->>'titulo', ''), painel.orientacoes.titulo),
    palavras_do_gabriel = coalesce(nullif(p->>'palavras_do_gabriel', ''), painel.orientacoes.palavras_do_gabriel),
    origem = coalesce(nullif(p->>'origem', ''), painel.orientacoes.origem),
    lembrete = coalesce(nullif(p->>'lembrete', ''), painel.orientacoes.lembrete),
    prevencao = coalesce(nullif(p->>'prevencao', ''), painel.orientacoes.prevencao),
    deteccao = coalesce(p->'deteccao', painel.orientacoes.deteccao),
    pergunta = coalesce(nullif(p->>'pergunta', ''), painel.orientacoes.pergunta),
    escopo = coalesce(v_escopo, painel.orientacoes.escopo),
    ativa = coalesce((p->>'ativa')::boolean, painel.orientacoes.ativa),
    atualizado_em = now();
  return jsonb_build_object('slug', v_slug, 'acao', case when o.slug is null then 'criada' else 'atualizada' end);
end $fn$;
revoke all on function painel.orientacao_gravar(jsonb) from public, anon, authenticated;
grant execute on function painel.orientacao_gravar(jsonb) to service_role;

-- p = {"todas": true} inclui as arquivadas.
create or replace function painel.orientacao_listar(p jsonb default '{}'::jsonb) returns jsonb
language sql stable security definer set search_path = painel, public as $$
  select coalesce(jsonb_agg(to_jsonb(o) - 'ultima_pergunta_cmd' order by o.criado_em), '[]'::jsonb)
    from painel.orientacoes o where coalesce((p->>'todas')::boolean, false) or o.ativa
$$;
revoke all on function painel.orientacao_listar(jsonb) from public, anon, authenticated;
grant execute on function painel.orientacao_listar(jsonb) to service_role;

-- p = {"camada": "diretor"}: as frases curtas das orientações ativas que valem para a camada (escopo vazio = todas).
create or replace function painel.orientacoes_lembrete(p jsonb default '{}'::jsonb) returns jsonb
language sql stable security definer set search_path = painel, public as $$
  select coalesce(jsonb_agg(o.lembrete order by o.criado_em, o.slug), '[]'::jsonb)
    from painel.orientacoes o
   where o.ativa and (cardinality(o.escopo) = 0 or nullif(p->>'camada', '') is null or p->>'camada' = any (o.escopo))
$$;
revoke all on function painel.orientacoes_lembrete(jsonb) from public, anon, authenticated;
grant execute on function painel.orientacoes_lembrete(jsonb) to service_role;

-- O documento vivo (`processo/07_ORIENTACOES_DO_GABRIEL.md`) sai daqui: `a2a orientacao md`.
create or replace function painel.orientacoes_md(p jsonb default '{}'::jsonb) returns text
language sql stable security definer set search_path = painel, public as $$
  select '# Orientações do Gabriel (documento vivo)' || E'\n\n'
      || '> Gerado do banco (`painel.orientacoes`, `a2a orientacao md`). Cada orientação traz as **palavras do Gabriel**, sem edição, e a origem; nenhuma é regra criada por agente (R13). O Spider soma o que ele fala, lembra os agentes em cada comando e audita se estão seguindo.' || E'\n\n'
      || coalesce((select string_agg(
           '## ' || o.titulo || E'\n'
        || '- **Palavras do Gabriel:** «' || btrim(o.palavras_do_gabriel) || '»' || E'\n'
        || '- **Origem:** ' || o.origem || E'\n'
        || '- **Lembrete que vai em cada comando:** ' || o.lembrete || E'\n'
        || coalesce('- **Como o Spider ajuda a evitar:** ' || o.prevencao || E'\n', '')
        || coalesce('- **Pergunta de auditoria:** ' || o.pergunta || E'\n', '')
        || case when cardinality(o.escopo) > 0 then '- **Vale para:** ' || array_to_string(o.escopo, ', ') || E'\n' else '' end
        || case when not o.ativa then '- **Arquivada.**' || E'\n' else '' end, E'\n' order by o.criado_em)
         from painel.orientacoes o where coalesce((p->>'todas')::boolean, false) or o.ativa), '_Nenhuma orientação registrada._' || E'\n')
$$;
revoke all on function painel.orientacoes_md(jsonb) from public, anon, authenticated;
grant execute on function painel.orientacoes_md(jsonb) to service_role;

-- Detectores em texto, nas últimas `horas` (padrão 24). `deteccao.fontes[]`: {"fonte": "mensagens|comandos|resultados|eventos",
-- "incluir": "<regex>", "excluir": "<regex>" (opcional), "status": "done" (só resultados), "direcao": "from_agent|to_agent" (só mensagens)}.
-- Cada trecho vira no máximo um achado (chave única). Devolve a contagem de achados novos.
create or replace function painel.orientacoes_varrer(p jsonb default '{}'::jsonb) returns jsonb
language plpgsql security definer set search_path = painel, public as $fn$
declare
  v_horas int := coalesce(nullif(p->>'horas', '')::int, 24); o record; f jsonb; v_sql text; r record; v_novos int := 0; v_n int;
begin
  for o in select slug, deteccao from painel.orientacoes where ativa and jsonb_typeof(deteccao->'fontes') = 'array' loop
    for f in select x from jsonb_array_elements(o.deteccao->'fontes') x loop
      v_sql := case f->>'fonte'
        when 'mensagens' then
          'select m.id::text id, coalesce(a.display_name, b.display_name, ''?'') alvo, left(m.text, 240) trecho
             from painel.agent_messages m left join painel.agents a on a.id = m.focus_agent_id left join painel.agents b on b.id = m.bot_agent_id
            where m.created_at > now() - make_interval(hours => $1) and ($4 is null or m.direction = $4)
              and m.text ~* $2 and ($3 is null or m.text !~* $3) order by m.created_at desc limit 20'
        when 'comandos' then
          'select c.id::text id, coalesce(a.display_name, ''?'') alvo, left(c.payload::text, 240) trecho
             from painel.commands c left join painel.agents a on a.id = c.target_agent_id
            where c.created_at > now() - make_interval(hours => $1) and ($4 is null or true)
              and (c.payload->>''text'') ~* $2 and ($3 is null or (c.payload->>''text'') !~* $3) order by c.created_at desc limit 20'
        when 'resultados' then
          'select c.id::text id, coalesce(a.display_name, ''?'') alvo, left(c.result::text, 240) trecho
             from painel.commands c left join painel.agents a on a.id = c.target_agent_id
            where c.created_at > now() - make_interval(hours => $1) and ($4 is null or c.status = $4)
              and c.result::text ~* $2 and ($3 is null or c.result::text !~* $3) order by c.created_at desc limit 20'
        when 'eventos' then
          'select e.id::text id, coalesce(a.display_name, ''?'') alvo, left(e.summary, 240) trecho
             from painel.events e left join painel.agents a on a.id = e.agent_id
            where e.occurred_at > now() - make_interval(hours => $1) and ($4 is null or true)
              and e.summary ~* $2 and ($3 is null or e.summary !~* $3) order by e.occurred_at desc limit 20'
        else null end;
      continue when v_sql is null or nullif(f->>'incluir', '') is null;
      for r in execute v_sql using v_horas, f->>'incluir', nullif(f->>'excluir', ''),
               case f->>'fonte' when 'mensagens' then nullif(f->>'direcao', '') when 'resultados' then nullif(f->>'status', '') else null end loop
        insert into painel.orientacao_achados (slug, fonte, alvo, detalhe, chave)
        values (o.slug, f->>'fonte', r.alvo, r.trecho, o.slug || '|' || (f->>'fonte') || '|' || r.id)
        on conflict (chave) do nothing;
        get diagnostics v_n = row_count;
        v_novos := v_novos + v_n;
      end loop;
    end loop;
  end loop;
  return jsonb_build_object('novos', v_novos);
end $fn$;
revoke all on function painel.orientacoes_varrer(jsonb) from public, anon, authenticated;
grant execute on function painel.orientacoes_varrer(jsonb) to service_role;

-- Auditoria por pergunta: uma mensagem só ao Grok Machine com as perguntas vencidas (24 h), no formato "<n>: CONFORME",
-- "<n>: VIOLACAO: <o que e onde>" ou "<n>: SEM_DADOS". Sem Grok Machine registrado, não marca nada e tenta no ciclo seguinte.
create or replace function painel.orientacoes_perguntar(p jsonb default '{}'::jsonb) returns jsonb
language plpgsql security definer set search_path = painel, public as $fn$
declare v_lista text[]; v_slugs text[]; v_texto text; v_res jsonb; v_cmd uuid; i int; o record;
begin
  v_lista := '{}'; v_slugs := '{}';
  for o in select slug, pergunta from painel.orientacoes
            where ativa and nullif(btrim(pergunta), '') is not null
              and (ultima_pergunta_em is null or ultima_pergunta_em < now() - make_interval(hours => coalesce(nullif(p->>'intervalo_horas', '')::int, 24)))
              and (ultima_pergunta_cmd is null or ultimo_resultado is not null or ultima_pergunta_em < now() - interval '6 hours')
            order by criado_em, slug loop
    v_slugs := v_slugs || o.slug;
    v_lista := v_lista || ((cardinality(v_slugs))::text || ') ' || o.pergunta);
  end loop;
  if cardinality(v_slugs) = 0 then return jsonb_build_object('perguntadas', 0); end if;
  v_texto := 'AUDITORIA DO SPIDER, a pedido do Gabriel. Responda por linha: "<número>: CONFORME", "<número>: VIOLACAO: <o que aconteceu e onde>" ou "<número>: SEM_DADOS". Confira nos logs e nas máquinas antes de responder.' || E'\n\n' || array_to_string(v_lista, E'\n');
  begin
    v_res := painel.talk_to_agent(jsonb_build_object('role', 'machine', 'text', v_texto, 'intent', 'ask', 'author', 'spider'));
  exception when others then
    return jsonb_build_object('perguntadas', 0, 'erro', sqlerrm);
  end;
  v_cmd := (v_res->>'command_id')::uuid;
  for i in 1 .. cardinality(v_slugs) loop
    update painel.orientacoes set ultima_pergunta_em = now(), ultima_pergunta_cmd = v_cmd, ultima_pergunta_n = i, ultimo_resultado = null where slug = v_slugs[i];
  end loop;
  return jsonb_build_object('perguntadas', cardinality(v_slugs), 'command_id', v_cmd);
end $fn$;
revoke all on function painel.orientacoes_perguntar(jsonb) from public, anon, authenticated;
grant execute on function painel.orientacoes_perguntar(jsonb) to service_role;

-- Lê as respostas dos bots às perguntas pendentes: CONFORME, VIOLACAO (vira achado) ou SEM_DADOS; sem resposta em 6 h, "sem_resposta".
create or replace function painel.orientacoes_respostas(p jsonb default '{}'::jsonb) returns jsonb
language plpgsql security definer set search_path = painel, public as $fn$
declare o record; v_txt text; m text[]; v_res text; v_ok int := 0; v_viol int := 0; v_sem int := 0;
begin
  for o in select slug, ultima_pergunta_cmd cmd, ultima_pergunta_n n, ultima_pergunta_em em from painel.orientacoes
            where ultima_pergunta_cmd is not null and ultimo_resultado is null loop
    select string_agg(am.text, E'\n' order by am.seq) into v_txt from painel.agent_messages am where am.command_id = o.cmd and am.direction = 'from_agent';
    m := null;
    if v_txt is not null then
      m := regexp_match(v_txt, '(?im)^\s*' || o.n || '\s*[:\).\-]\s*(CONFORME|VIOLA[CÇ][AÃ]O|SEM_DADOS)\s*:?\s*(.*)$');
    end if;
    if m is not null then
      v_res := case when upper(m[1]) = 'CONFORME' then 'conforme' when upper(m[1]) = 'SEM_DADOS' then 'sem_dados' else 'violacao' end;
      update painel.orientacoes set ultimo_resultado = v_res where slug = o.slug;
      if v_res = 'violacao' then
        insert into painel.orientacao_achados (slug, fonte, alvo, detalhe, chave)
        values (o.slug, 'pergunta', 'resposta do Grok', left(coalesce(nullif(btrim(m[2]), ''), 'violação informada sem detalhe'), 400), o.slug || '|pergunta|' || o.cmd)
        on conflict (chave) do nothing;
        v_viol := v_viol + 1;
      elsif v_res = 'conforme' then v_ok := v_ok + 1; else v_sem := v_sem + 1; end if;
    elsif o.em < now() - interval '6 hours' then
      update painel.orientacoes set ultimo_resultado = 'sem_resposta' where slug = o.slug;
      v_sem := v_sem + 1;
    end if;
  end loop;
  return jsonb_build_object('conformes', v_ok, 'violacoes', v_viol, 'sem_dados_ou_resposta', v_sem);
end $fn$;
revoke all on function painel.orientacoes_respostas(jsonb) from public, anon, authenticated;
grant execute on function painel.orientacoes_respostas(jsonb) to service_role;

-- Um passo do Spider: lê as respostas, varre os detectores e pergunta o que venceu.
create or replace function painel.orientacoes_ciclo(p jsonb default '{}'::jsonb) returns jsonb
language plpgsql security definer set search_path = painel, public as $fn$
begin
  return jsonb_build_object('respostas', painel.orientacoes_respostas(p), 'varredura', painel.orientacoes_varrer(p), 'perguntas', painel.orientacoes_perguntar(p));
end $fn$;
revoke all on function painel.orientacoes_ciclo(jsonb) from public, anon, authenticated;
grant execute on function painel.orientacoes_ciclo(jsonb) to service_role;

-- Frases do Gabriel (mensagens dele ao Vega e aos agentes, últimos `dias`, padrão 7) que parecem orientação nova. Só lê: a revisão diária
-- do Spider decide o que vira orientação (com a frase dele e a origem).
create or replace function painel.orientacao_candidatas(p jsonb default '{}'::jsonb) returns jsonb
language sql stable security definer set search_path = painel, public as $$
  select coalesce(jsonb_agg(x order by x->>'quando' desc), '[]'::jsonb) from (
    select jsonb_build_object('fonte', 'chat_do_vega', 'id', m.id, 'quando', m.created_at, 'trecho', left(m.content::text, 400)) x
      from painel.chat_messages m
     where m.role = 'user' and m.created_at > now() - make_interval(days => coalesce(nullif(p->>'dias', '')::int, 7))
       and m.content::text ~* '(sempre|nunca|toda hora|constantemente|n[aã]o faz sentido|eu (j[aá] )?falo|j[aá] falei|de novo)'
    union all
    select jsonb_build_object('fonte', 'mensagem_a_agente', 'id', am.id, 'quando', am.created_at, 'trecho', left(am.text, 400))
      from painel.agent_messages am
     where am.author = 'gabriel' and am.created_at > now() - make_interval(days => coalesce(nullif(p->>'dias', '')::int, 7))
       and am.text ~* '(sempre|nunca|toda hora|constantemente|n[aã]o faz sentido|eu (j[aá] )?falo|j[aá] falei|de novo)'
  ) q
$$;
revoke all on function painel.orientacao_candidatas(jsonb) from public, anon, authenticated;
grant execute on function painel.orientacao_candidatas(jsonb) to service_role;

-- Achados abertos nas últimas 48 h, no formato da varredura de saúde.
create or replace function painel.saude_orientacoes() returns jsonb
language sql stable security definer set search_path = painel, public as $$
  select coalesce(jsonb_agg(jsonb_build_object('check', 'orientacao_' || replace(a.slug, '-', '_'), 'gravidade', 'aviso',
           'alvo', coalesce(a.alvo, a.fonte), 'detalhe', 'possível desvio da orientação "' || o.titulo || '" (' || a.fonte || '): ' || left(coalesce(a.detalhe, ''), 160),
           'conserto', 'ia') order by a.quando desc), '[]'::jsonb)
    from painel.orientacao_achados a join painel.orientacoes o on o.slug = a.slug
   where a.estado = 'aberto' and a.quando > now() - interval '48 hours' and o.ativa
$$;
revoke all on function painel.saude_orientacoes() from public, anon, authenticated;
grant execute on function painel.saude_orientacoes() to service_role;

create or replace function painel.saude_varredura() returns jsonb
language plpgsql stable security definer set search_path = painel, public as $fn$
declare v jsonb; a jsonb;
begin
  v := painel._saude_varredura_base();
  a := (v->'achados') || painel.saude_rituais() || painel.saude_orientacoes();
  return jsonb_build_object('gerado_em', v->'gerado_em',
    'resumo', jsonb_build_object(
      'alerta', (select count(*) from jsonb_array_elements(a) x where x->>'gravidade' = 'alerta'),
      'aviso', (select count(*) from jsonb_array_elements(a) x where x->>'gravidade' = 'aviso'),
      'info', (select count(*) from jsonb_array_elements(a) x where x->>'gravidade' = 'info')),
    'achados', a);
end $fn$;
revoke all on function painel.saude_varredura() from public, anon, authenticated;
grant execute on function painel.saude_varredura() to service_role;

-- O lembrete vai junto de todo comando de texto para os agentes: é o jeito de impedir o erro antes de acontecer.
create or replace function painel._commands_orientacoes() returns trigger
language plpgsql security definer set search_path = painel, public as $fn$
declare v_camada text; v_lista jsonb; v_bloco text;
begin
  if new.kind in ('send_message', 'start_task') and jsonb_typeof(new.payload) = 'object' and new.payload ? 'text'
     and position('ORIENTAÇÕES DO GABRIEL' in new.payload->>'text') = 0 then
    select camada into v_camada from painel.agents where id = new.target_agent_id;
    v_lista := painel.orientacoes_lembrete(jsonb_build_object('camada', v_camada));
    if jsonb_array_length(v_lista) > 0 then
      select E'\n\nORIENTAÇÕES DO GABRIEL (confira antes de executar e de dizer que terminou):\n' || string_agg('- ' || x, E'\n')
        into v_bloco from jsonb_array_elements_text(v_lista) x;
      new.payload := jsonb_set(new.payload, '{text}', to_jsonb((new.payload->>'text') || v_bloco));
    end if;
  end if;
  return new;
end $fn$;
drop trigger if exists trg_commands_orientacoes on painel.commands;
create trigger trg_commands_orientacoes before insert on painel.commands for each row execute function painel._commands_orientacoes();
revoke all on function painel._commands_orientacoes() from public, anon, authenticated;

-- As quatro que o Gabriel reforçou em 31/10/2026 (frases dele, sem edição).
select painel.orientacao_gravar(jsonb_build_object(
  'slug', 'gerente-nao-chama-o-vega', 'titulo', 'Gerente não faz requisição ao Vega',
  'palavras_do_gabriel', 'Não faz sentido um Gerente Claude gerar requisição no VEGA, isso vira referência cíclica infinita e não executa quase nada só de tanto bugar',
  'origem', 'Gabriel, mensagem ao chat "Método de eficiência: código antes de IA, e o Spider", 2026-10-31',
  'lembrete', 'Gerente (Claude Code e os outros) não faz requisição ao Vega: vira referência cíclica infinita e não executa nada.',
  'prevencao', 'o lembrete segue em todo comando; o Spider varre mensagens, comandos e eventos atrás de chamadas de Gerente ao Vega e pergunta ao Grok Machine uma vez por dia',
  'deteccao', '{"fontes":[{"fonte":"mensagens","direcao":"from_agent","incluir":"(/v1/chat|chat/turn|requisi[cç][aã]o (ao|no|pro) vega|abri(r|u) (uma )?conversa (do|no|com o) vega)"},{"fonte":"eventos","incluir":"(/v1/chat|chat/turn|requisi[cç][aã]o (ao|no|pro) vega)"}]}'::jsonb,
  'pergunta', 'Algum Gerente (Claude Code, Antigravity, Codex, Cursor CLI) fez requisição ao Vega (chamada ao chat, /v1/chat, pedir algo ao Vega) nas últimas 24 h?'));
select painel.orientacao_gravar(jsonb_build_object(
  'slug', 'prompts-no-metodo-prompt-lens', 'titulo', 'Todo prompt segue o método do Prompt-Lens',
  'palavras_do_gabriel', 'Não faz sentido usar prompts de bosta no Distilla se tem o MD do estilo do prompt-lens para todo prompt melhorar! Não tem porque em qualquer execução de repositório de frontend, geração de elementos, etc etc isso não ser seguido e usado!',
  'origem', 'Gabriel, mensagem ao chat "Método de eficiência: código antes de IA, e o Spider", 2026-10-31',
  'lembrete', 'Todo prompt (Distilla, front-end, geração de elementos) segue o método do Prompt-Lens (continuidade/multi_agent_continuity/02_PROMPT_LENS.md).',
  'prevencao', 'o lembrete segue em todo comando; o Spider procura comandos de geração sem o fecho "o que evitar" do método e pergunta ao Grok Machine uma vez por dia',
  'deteccao', '{"fontes":[{"fonte":"comandos","incluir":"prompt.{0,200}(imagem|logo|pe[cç]a|elemento|front|distilla)","excluir":"(evitar|prompt-lens|promptlens)"}]}'::jsonb,
  'pergunta', 'Algum prompt de imagem, elemento ou front-end (Distilla incluído) foi enviado nas últimas 24 h sem seguir o método do Prompt-Lens (blocos, do geral ao particular, fecha com o que evitar)?'));
select painel.orientacao_gravar(jsonb_build_object(
  'slug', 'entregar-ou-avisar', 'titulo', 'Só pedir ao Gabriel o que realmente não dá para fazer sozinho',
  'palavras_do_gabriel', 'Se um serviço simplesmente precisa de confirmação minha pra login ou algo do tipo, ou envio no terminal , etc etc, e REALMENTE o agente em questão não consegue fazer, é só me avisar pra eu fazer, não tem porque não entregar e falar que acabou a tarefa com aquilo faltante! E tem que pensar se REALMENTE não tem como executar sozinho',
  'origem', 'Gabriel, mensagem ao chat "Método de eficiência: código antes de IA, e o Spider", 2026-10-31',
  'lembrete', 'Se REALMENTE não der para fazer sozinho (login, confirmação, envio no terminal), avise o Gabriel na hora; não diga que terminou com algo faltando. Antes, pense se não dá para executar sozinho.',
  'prevencao', 'o lembrete segue em todo comando; o Spider procura resultados "concluídos" que citam pendência de login ou confirmação e pergunta ao Grok Machine uma vez por dia',
  'deteccao', '{"fontes":[{"fonte":"resultados","status":"done","incluir":"(falta|pendente|aguardando|depende).{0,60}(login|confirma[cç][aã]o|gabriel|permiss[aã]o|terminal)"}]}'::jsonb,
  'pergunta', 'Algum agente deu a tarefa como concluída nas últimas 24 h deixando algo faltando por depender de login, confirmação ou envio no terminal, em vez de avisar o Gabriel?'));
select painel.orientacao_gravar(jsonb_build_object(
  'slug', 'download-por-link-e-limpar', 'titulo', 'Elementos de Worker: link de compartilhamento, baixar sem pedir e limpar depois',
  'palavras_do_gabriel', 'Toda hora eu falo pros chats dos gerentes baixando coisas dos workers usarem o método de download de compartilhamento, criando um link de compartilhamento e baixando na máquina sem me pedir permissão e depois de usar os elementos, excluir limpando minha máquina (ou a máquina sendo usada em questão), mas eles nunca seguem',
  'origem', 'Gabriel, mensagem ao chat "Método de eficiência: código antes de IA, e o Spider", 2026-10-31',
  'lembrete', 'Elementos de Workers: crie link de compartilhamento, baixe na máquina SEM pedir permissão ao Gabriel e, depois de usar, exclua e limpe a máquina.',
  'prevencao', 'o lembrete segue em todo comando; o Spider procura pedidos de permissão para baixar e pergunta ao Grok Machine, uma vez por dia, se houve download sem limpeza',
  'deteccao', '{"fontes":[{"fonte":"mensagens","direcao":"from_agent","incluir":"(posso baixar|me autoriza|permiss[aã]o para baixar|pode baixar\\?|autoriza o download)"}]}'::jsonb,
  'pergunta', 'Algum Gerente baixou elementos de Workers nas últimas 24 h sem usar o link de compartilhamento, pedindo permissão ao Gabriel, ou deixou os arquivos na máquina depois de usar?'));
