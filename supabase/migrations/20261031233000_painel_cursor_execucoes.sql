-- Repositório pelo Cloud Cursor, rodada de otimização (regra do Gabriel, 31/10; pedido dele: "cria todas as tables e colunas e
-- etc necessárias pra tudo ser liso e funcional"). Tudo aditivo e idempotente; nada trava (R10, R13).
--  * `cursor_execucoes`: cada pedido ao Cloud Cursor (Vega, Distilla, Edwin, frota ou teste): onde rodou (VPS ou nuvem), conta,
--    agente, run, estado, segundos e tamanho da resposta. `cursor_execucao_gravar` grava e atualiza pelo run.
--  * `cursor_execucoes_resumo`: o quadro para o painel (por onde, por conta, tempo médio, últimas execuções).
--  * `leitura_repo_comparativo`: custo e tokens das voltas do Vega que leram repositório direto × pelo Cloud Cursor.
--  * `conversa_de_teste`: abre uma conversa com título (testes no ar por script, L7), para o uso cair em `llm_usage`.

create table if not exists painel.cursor_execucoes (
  id          uuid primary key default gen_random_uuid(),
  criado_em   timestamptz not null default now(),
  atualizado_em timestamptz not null default now(),
  run         text unique,
  agente      text not null,
  conta       text,                          -- cursor-2 | cursor-1
  onde        text,                          -- vps | nuvem | nuvem-nova
  maquina     text,                          -- vps-sintetica, vps-frontend...
  modo        text,                          -- ler | alterar
  repo        text,
  nome        text,
  origem      text,                          -- vega | distilla | edwin | frota | teste
  thread_id   uuid,
  estado      text,
  segundos    integer,
  chars_resultado integer,
  branch      text,
  detalhe     jsonb not null default '{}'::jsonb
);
create index if not exists cursor_execucoes_criado_em on painel.cursor_execucoes (criado_em desc);
alter table painel.cursor_execucoes enable row level security;
revoke all on painel.cursor_execucoes from public, anon, authenticated;
grant select, insert, update on painel.cursor_execucoes to service_role;

create or replace function painel.cursor_execucao_gravar(p jsonb) returns jsonb
language plpgsql security definer set search_path = painel, public as $$
declare v_id uuid;
begin
  if coalesce(p->>'agente', '') = '' then raise exception 'agente_obrigatorio' using errcode = '22023'; end if;
  insert into painel.cursor_execucoes (run, agente, conta, onde, maquina, modo, repo, nome, origem, thread_id, estado, segundos, chars_resultado, branch, detalhe)
  values (nullif(p->>'run', ''), p->>'agente', p->>'conta', p->>'onde', p->>'maquina', p->>'modo', p->>'repo', left(p->>'nome', 200), p->>'origem',
          nullif(p->>'thread_id', '')::uuid, p->>'estado', nullif(p->>'segundos', '')::int, nullif(p->>'chars_resultado', '')::int, p->>'branch',
          coalesce(p->'detalhe', '{}'::jsonb))
  on conflict (run) do update set
    estado = coalesce(excluded.estado, cursor_execucoes.estado),
    segundos = coalesce(excluded.segundos, cursor_execucoes.segundos),
    chars_resultado = coalesce(excluded.chars_resultado, cursor_execucoes.chars_resultado),
    branch = coalesce(excluded.branch, cursor_execucoes.branch),
    detalhe = cursor_execucoes.detalhe || excluded.detalhe,
    atualizado_em = now()
  returning id into v_id;
  return jsonb_build_object('id', v_id);
end $$;
revoke all on function painel.cursor_execucao_gravar(jsonb) from public, anon, authenticated;
grant execute on function painel.cursor_execucao_gravar(jsonb) to service_role;

create or replace function painel.cursor_execucoes_resumo(p jsonb default '{}'::jsonb) returns jsonb
language sql stable security definer set search_path = painel, public as $$
  with j as (select * from painel.cursor_execucoes where criado_em > now() - make_interval(hours => coalesce((p->>'horas')::int, 24)))
  select jsonb_build_object(
    'horas', coalesce((p->>'horas')::int, 24),
    'total', (select count(*) from j),
    'por_onde', coalesce((select jsonb_object_agg(coalesce(onde, '?'), jsonb_build_object('n', n, 'segundos_medio', s)) from (
        select onde, count(*) n, round(avg(segundos)) s from j group by onde) x), '{}'::jsonb),
    'por_conta', coalesce((select jsonb_object_agg(coalesce(conta, '?'), n) from (select conta, count(*) n from j group by conta) x), '{}'::jsonb),
    'por_origem', coalesce((select jsonb_object_agg(coalesce(origem, '?'), n) from (select origem, count(*) n from j group by origem) x), '{}'::jsonb),
    'ultimas', coalesce((select jsonb_agg(to_jsonb(u) order by u.criado_em desc) from (
        select criado_em, nome, onde, maquina, conta, modo, repo, estado, segundos, chars_resultado, branch from j order by criado_em desc limit 20) u), '[]'::jsonb)
  )
$$;
revoke all on function painel.cursor_execucoes_resumo(jsonb) from public, anon, authenticated;
grant execute on function painel.cursor_execucoes_resumo(jsonb) to service_role;

-- Custo das voltas do Vega com leitura de repositório direta × pelo Cloud Cursor (por chamada e por conversa).
create or replace function painel.leitura_repo_comparativo(p jsonb default '{}'::jsonb) returns jsonb
language sql stable security definer set search_path = painel, public as $$
  with u as (
    select thread_id, cost_usd, input_tokens + cache_read_tokens + cache_write_tokens as entrada, output_tokens, tool_names,
           case when tool_names && array['repo_pelo_cursor', 'ver_agente_cursor'] then 'cloud_cursor'
                when tool_names && array['ler_arquivo_repo', 'buscar_no_repo', 'listar_arvore_repo', 'ver_commits_repo', 'ler_md_repositorio'] then 'direto'
           end as grupo
      from painel.llm_usage
     where created_at > now() - make_interval(hours => coalesce((p->>'horas')::int, 24 * 7))
       and (p->>'threads' is null or thread_id = any (select (jsonb_array_elements_text(p->'threads'))::uuid))
  ), conv as (
    select thread_id, max(grupo) grupo, sum(cost_usd) custo, sum(entrada) entrada, count(*) chamadas
      from u where thread_id in (select thread_id from u where grupo is not null) group by thread_id
  )
  select jsonb_build_object(
    'horas', coalesce((p->>'horas')::int, 24 * 7),
    'por_chamada', coalesce((select jsonb_object_agg(grupo, jsonb_build_object('chamadas', n, 'custo_medio_usd', c, 'entrada_media_tokens', e)) from (
        select grupo, count(*) n, round(avg(cost_usd), 4) c, round(avg(entrada)) e from u where grupo is not null group by grupo) x), '{}'::jsonb),
    'por_conversa', coalesce((select jsonb_object_agg(grupo, jsonb_build_object('conversas', n, 'custo_medio_usd', c, 'entrada_media_tokens', e, 'chamadas_medias', ch)) from (
        select grupo, count(*) n, round(avg(custo), 4) c, round(avg(entrada)) e, round(avg(chamadas), 1) ch from conv group by grupo) x), '{}'::jsonb)
  )
$$;
revoke all on function painel.leitura_repo_comparativo(jsonb) from public, anon, authenticated;
grant execute on function painel.leitura_repo_comparativo(jsonb) to service_role;

create or replace function painel.conversa_de_teste(p jsonb) returns jsonb
language plpgsql security definer set search_path = painel, public as $$
declare v_id uuid;
begin
  insert into painel.chat_threads (title, description) values (left(coalesce(p->>'titulo', 'Teste'), 120), p->>'descricao') returning id into v_id;
  return jsonb_build_object('id', v_id);
end $$;
revoke all on function painel.conversa_de_teste(jsonb) from public, anon, authenticated;
grant execute on function painel.conversa_de_teste(jsonb) to service_role;
