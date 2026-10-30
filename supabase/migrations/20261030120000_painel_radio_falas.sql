-- Rádio da galáxia, versão 2 (pedido do Gabriel depois de ouvir a primeira, 2026-10-30): falas bem curtas, em
-- linguagem humana ("Vega, aqui é a estação da K2CON. Terminei as telas do login, mando agora."), cada uma também em
-- inglês (a voz do navegador em inglês lia português e ficava ininteligível), e o diálogo das naves que levam
-- informação de um ponto a outro. Quem escreve os diálogos o tempo todo é o Grok (VEGA Chat, a cada 5 min), a partir
-- das mensagens e execuções reais; o painel só lê do banco.
--
-- * `painel.radio_falas`: cada diálogo gravado. `para_slug` nulo = boletim do próprio corpo; preenchido = conversa de
--   rota (a nave entre `de_slug` e `para_slug`, no projeto `projeto_slug`).
-- * `painel.radio_gravar(p)`: o Grok grava um diálogo. Valida e enxuga: 1 a 4 falas, cada uma com `texto` (pt-BR) e
--   `texto_en`, no máximo 110 caracteres, sem link, sem markdown, sem id longo; `quem` vira {slug, nome curto, papel}.
-- * `painel.radio_pendentes(p)`: o que tem tráfego novo desde o último diálogo gravado (corpos e rotas), já com os
--   dados reais de cada um, para o Grok escrever.
-- * `painel.radio_ler(p)`: o último diálogo da janela de um corpo (`slug`) ou de uma rota (`projeto`), no contrato
--   da API (`docs/integracoes/painel-radio.md`).
-- A tabela `radio_transmissions` (versão 1, gerada pela API com o Gemini) deixa de ser usada pelas rotas.
-- SECURITY DEFINER, EXECUTE só para service_role. Aditiva e idempotente.

set search_path = painel, public;

create table if not exists painel.radio_falas (
  id              uuid primary key default gen_random_uuid(),
  criado_em       timestamptz not null default now(),
  projeto_slug    text,
  de_slug         text not null,
  para_slug       text,
  falas           jsonb not null check (jsonb_typeof(falas) = 'array'),
  resumo          text,
  resumo_en       text,
  fonte           jsonb not null default '{}'::jsonb,
  autor           text not null,
  audio_url       text,
  audio_duracao_s numeric,
  audio_url_en    text,
  audio_erro      text
);
create index if not exists radio_falas_de_idx      on painel.radio_falas (de_slug, criado_em desc);
create index if not exists radio_falas_para_idx    on painel.radio_falas (para_slug, criado_em desc) where para_slug is not null;
create index if not exists radio_falas_projeto_idx on painel.radio_falas (projeto_slug, criado_em desc);
create index if not exists radio_falas_criado_idx  on painel.radio_falas (criado_em desc);
alter table painel.radio_falas enable row level security;
revoke all on painel.radio_falas from public, anon, authenticated;

-- Fala limpa: sem link, sem markdown, sem id longo, espaço único, até 110 caracteres.
create or replace function painel._fala_limpa(p text) returns text
language sql immutable as $$
  select left(btrim(regexp_replace(regexp_replace(regexp_replace(regexp_replace(coalesce(p, ''),
           'https?://\S+', '', 'g'),                       -- link
           '[*_`#>\[\]]+', '', 'g'),                       -- markdown
           '\m(bc-|run-)?[0-9a-f]{8,}(-[0-9a-f]{4,})*\M', '', 'gi'), -- id longo
           '\s+', ' ', 'g')), 110)
$$;

-- Nome curto do personagem: o nome real sem prefixo de projeto ("Painel A2A · Testes da frota" → "Testes da frota").
create or replace function painel._personagem(p_slug text) returns jsonb
language sql stable security definer set search_path = painel, public as $$
  select case lower(coalesce(p_slug, ''))
    when 'vega' then jsonb_build_object('slug', 'vega', 'nome', 'Vega', 'papel', 'vega')
    when 'gabriel' then jsonb_build_object('slug', 'gabriel', 'nome', 'Gabriel', 'papel', 'humano')
    else (select jsonb_build_object('slug', a.slug, 'nome', btrim(regexp_replace(a.display_name, '^.*[·•|]\s*', '')),
                                    'papel', coalesce(a.role, a.kind))
            from painel.agents a where a.slug = p_slug)
  end
$$;

create or replace function painel.radio_gravar(p jsonb) returns jsonb
language plpgsql security definer set search_path = painel, public as $fn$
declare v_de jsonb; v_para jsonb; v_proj text; v_falas jsonb := '[]'::jsonb; f jsonb; v_quem jsonb; v_pt text; v_en text; v_id uuid;
begin
  perform painel._need_object(p);
  v_de := painel._personagem(p->>'de');
  if v_de is null then raise exception 'agente_nao_encontrado: "de" = "%"', p->>'de' using errcode = 'PT404'; end if;
  if nullif(p->>'para', '') is not null then
    v_para := painel._personagem(p->>'para');
    if v_para is null then raise exception 'agente_nao_encontrado: "para" = "%"', p->>'para' using errcode = 'PT404'; end if;
  end if;
  v_proj := coalesce(nullif(p->>'projeto', ''),
    (select pr.slug from painel.agents a join painel.projects pr on pr.id = coalesce(a.project_id,
       (select b.project_id from painel.agents b where b.id = a.parent_agent_id)) where a.slug = coalesce(p->>'para', p->>'de')));
  if jsonb_typeof(p->'falas') is distinct from 'array' or jsonb_array_length(p->'falas') = 0 then
    raise exception 'falas_obrigatorias: "falas" é uma lista de 1 a 4 {quem, texto, texto_en}' using errcode = '22023';
  end if;
  for f in select * from jsonb_array_elements(p->'falas') limit 4 loop
    v_quem := painel._personagem(f->>'quem');
    if v_quem is null then raise exception 'agente_nao_encontrado: quem = "%"', f->>'quem' using errcode = 'PT404'; end if;
    v_pt := painel._fala_limpa(f->>'texto');
    v_en := painel._fala_limpa(f->>'texto_en');
    if v_pt = '' or v_en = '' then
      raise exception 'fala_vazia: cada fala precisa de "texto" (pt-BR) e "texto_en" (inglês)' using errcode = '22023';
    end if;
    v_falas := v_falas || jsonb_build_array(jsonb_build_object('quem', v_quem, 'texto', v_pt, 'texto_en', v_en));
  end loop;
  insert into painel.radio_falas (projeto_slug, de_slug, para_slug, falas, resumo, resumo_en, fonte, autor)
  values (v_proj, v_de->>'slug', v_para->>'slug', v_falas,
          nullif(left(painel._fala_limpa(p->>'resumo') , 110), ''), nullif(painel._fala_limpa(p->>'resumo_en'), ''),
          coalesce(nullif(p->'fonte', 'null'::jsonb), '{}'::jsonb), coalesce(nullif(p->>'autor', ''), 'grok'))
  returning id into v_id;
  return jsonb_build_object('id', v_id, 'de', v_de->>'slug', 'para', v_para->>'slug', 'projeto', v_proj, 'falas', jsonb_array_length(v_falas));
end $fn$;

-- Contexto de uma rota (a nave de um projeto): a conversa entre o Vega/bots centrais e os bots e agentes do projeto.
create or replace function painel.radio_contexto_rota(p_projeto text, p_minutos int default 5) returns jsonb
language plpgsql stable security definer set search_path = painel, public as $fn$
declare v_proj uuid; v_desde timestamptz := now() - make_interval(mins => least(greatest(coalesce(p_minutos, 5), 1), 60));
        v_ids uuid[]; v_msgs jsonb; v_cmds jsonb;
begin
  v_proj := painel._project_id(p_projeto);
  if v_proj is null then raise exception 'projeto_nao_encontrado: "%"', p_projeto using errcode = 'PT404'; end if;
  select array_agg(a.id) into v_ids from painel.agents a
   where a.project_id = v_proj or a.parent_agent_id in (select b.id from painel.agents b where b.project_id = v_proj);
  v_ids := coalesce(v_ids, '{}');
  select coalesce(jsonb_agg(jsonb_build_object('quando', m.created_at,
           'de', case when m.direction = 'to_agent' then m.author else coalesce(m.author, b.slug) end,
           'para', case when m.direction = 'to_agent' then coalesce(f.slug, b.slug) else 'vega' end,
           'texto', left(regexp_replace(m.text, 'https?://\S+', '', 'g'), 400)) order by m.seq), '[]'::jsonb)
    into v_msgs
    from (select * from painel.agent_messages m where m.created_at > v_desde
             and (m.bot_agent_id = any(v_ids) or m.focus_agent_id = any(v_ids)) order by m.seq desc limit 16) m
    left join painel.agents b on b.id = m.bot_agent_id
    left join painel.agents f on f.id = m.focus_agent_id;
  select coalesce(jsonb_agg(jsonb_strip_nulls(jsonb_build_object('quando', c.created_at, 'intencao', c.payload->>'intent',
           'estado', c.status, 'para', (select slug from painel.agents where id = c.target_agent_id), 'por', c.created_by)) order by c.seq), '[]'::jsonb)
    into v_cmds
    from (select * from painel.commands c where c.created_at > v_desde
             and (c.target_agent_id = any(v_ids) or c.focus_agent_id = any(v_ids)) order by c.seq desc limit 10) c;
  return jsonb_build_object('projeto', p_projeto, 'desde', v_desde, 'mensagens', v_msgs, 'comandos', v_cmds,
    'vazio', jsonb_array_length(v_msgs) + jsonb_array_length(v_cmds) = 0);
end $fn$;

-- O que tem tráfego novo (desde o último diálogo gravado) para o Grok escrever: corpos e rotas, com os dados reais.
create or replace function painel.radio_pendentes(p jsonb default '{}'::jsonb) returns jsonb
language plpgsql stable security definer set search_path = painel, public as $fn$
declare v_min int := least(greatest(coalesce((coalesce(p, '{}')->>'minutos')::int, 5), 1), 60);
        v_desde timestamptz; v_corpos jsonb; v_rotas jsonb;
begin
  v_desde := now() - make_interval(mins => v_min);
  -- corpos: quem trocou mensagem, teve evento ou execução na janela (o bot que leva e o agente em foco)
  with ativos as (
    select coalesce(f.slug, b.slug) as slug, max(m.created_at) as ultimo
      from painel.agent_messages m join painel.agents b on b.id = m.bot_agent_id left join painel.agents f on f.id = m.focus_agent_id
     where m.created_at > v_desde group by 1
    union all
    select a.slug, max(e.occurred_at) from painel.events e join painel.agents a on a.id = coalesce(e.agent_id, e.reporter_agent_id)
     where e.occurred_at > v_desde group by 1
    union all
    select a.slug, max(coalesce(r.last_event_at, r.started_at)) from painel.runs r join painel.agents a on a.id = r.agent_id
     where coalesce(r.last_event_at, r.started_at) > v_desde group by 1
  ), por_corpo as (select slug, max(ultimo) as ultimo from ativos group by slug)
  select coalesce(jsonb_agg(jsonb_build_object('tipo', 'corpo', 'slug', c.slug, 'ultimo_trafego', c.ultimo,
           'personagem', painel._personagem(c.slug), 'contexto', painel.radio_contexto(c.slug, v_min)) order by c.ultimo desc), '[]'::jsonb)
    into v_corpos
    from por_corpo c
   where not exists (select 1 from painel.radio_falas r where r.de_slug = c.slug and r.para_slug is null and r.criado_em >= c.ultimo)
     and exists (select 1 from painel.agents a where a.slug = c.slug and a.kind <> 'panel_agent');

  -- rotas: projetos com conversa entre o Vega/centrais e os bots do projeto na janela
  with rotas as (
    select pr.slug as projeto, max(m.created_at) as ultimo
      from painel.agent_messages m
      join painel.agents b on b.id = m.bot_agent_id
      left join painel.agents f on f.id = m.focus_agent_id
      join painel.projects pr on pr.id = coalesce(f.project_id, b.project_id,
             (select x.project_id from painel.agents x where x.id = b.parent_agent_id))
     where m.created_at > v_desde group by pr.slug
  )
  select coalesce(jsonb_agg(jsonb_build_object('tipo', 'rota', 'projeto', r.projeto, 'ultimo_trafego', r.ultimo,
           'contexto', painel.radio_contexto_rota(r.projeto, v_min)) order by r.ultimo desc), '[]'::jsonb)
    into v_rotas
    from rotas r
   where not exists (select 1 from painel.radio_falas f where f.projeto_slug = r.projeto and f.para_slug is not null and f.criado_em >= r.ultimo);

  return jsonb_build_object('janela_min', v_min, 'corpos', v_corpos, 'rotas', v_rotas,
    'regras', 'Escreva 2 a 4 falas por item, cada uma com no máximo ~100 caracteres, frase falada do dia a dia, sem jargão, sem id, sem caminho de arquivo, sem markdown; quem = slug de um personagem real; cada fala com texto (pt-BR) e texto_en (inglês natural). Corpo: de = slug do corpo, sem para. Rota: de = quem chamou (vega ou o bot central), para = o bot do projeto, projeto = slug.');
end $fn$;

-- Leitura para a API: o último diálogo da janela de um corpo (`slug`) ou de uma rota (`projeto`).
create or replace function painel.radio_ler(p jsonb) returns jsonb
language plpgsql stable security definer set search_path = painel, public as $fn$
declare v_min int; v_desde timestamptz; r painel.radio_falas; v_alvo text; v_rota boolean;
begin
  perform painel._need_object(p);
  v_min := least(greatest(coalesce((p->>'minutos')::int, 5), 1), 60);
  v_desde := now() - make_interval(mins => v_min);
  v_rota := nullif(p->>'projeto', '') is not null;
  if v_rota then
    v_alvo := p->>'projeto';
    if painel._project_id(v_alvo) is null then raise exception 'projeto_nao_encontrado: "%"', v_alvo using errcode = 'PT404'; end if;
    select * into r from painel.radio_falas where projeto_slug = v_alvo and para_slug is not null and criado_em > v_desde
     order by criado_em desc limit 1;
  else
    v_alvo := lower(coalesce(p->>'slug', ''));
    if painel._personagem(v_alvo) is null then raise exception 'agente_nao_encontrado: "%"', v_alvo using errcode = 'PT404'; end if;
    select * into r from painel.radio_falas where de_slug = v_alvo and para_slug is null and criado_em > v_desde
     order by criado_em desc limit 1;
    if r.id is null then  -- sem boletim próprio: a conversa de rota em que ele aparece
      select * into r from painel.radio_falas where (de_slug = v_alvo or para_slug = v_alvo) and criado_em > v_desde
       order by criado_em desc limit 1;
    end if;
  end if;
  if r.id is null then
    return jsonb_build_object('slug', v_alvo, 'gerado_em', null, 'proximo_em', now() + interval '5 minutes', 'janela_min', v_min,
      'novidade', false, 'resumo', null, 'falas', '[]'::jsonb, 'audio_url', null, 'audio_duracao_s', null, 'audio_url_en', null);
  end if;
  return jsonb_strip_nulls(jsonb_build_object('id', r.id, 'slug', v_alvo, 'gerado_em', r.criado_em,
    'proximo_em', r.criado_em + interval '5 minutes', 'janela_min', v_min, 'novidade', true,
    'resumo', r.resumo, 'resumo_en', r.resumo_en, 'falas', r.falas, 'autor', r.autor, 'projeto', r.projeto_slug,
    'de', painel._personagem(r.de_slug), 'para', painel._personagem(r.para_slug)))
    || jsonb_build_object('audio_url', r.audio_url, 'audio_duracao_s', r.audio_duracao_s, 'audio_url_en', r.audio_url_en);
end $fn$;

revoke all on function painel._fala_limpa(text), painel._personagem(text) from public, anon, authenticated;
revoke all on function painel.radio_gravar(jsonb), painel.radio_contexto_rota(text, int), painel.radio_pendentes(jsonb),
  painel.radio_ler(jsonb) from public, anon, authenticated;
grant execute on function painel.radio_gravar(jsonb), painel.radio_contexto_rota(text, int), painel.radio_pendentes(jsonb),
  painel.radio_ler(jsonb), painel._fala_limpa(text), painel._personagem(text) to service_role;
