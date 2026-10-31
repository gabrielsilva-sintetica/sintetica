-- Índice leve dos repositórios (31/10). Pedido do Gabriel: os agentes "serem capazes de delegar leituras de métodos através
-- de busca em índices e entrega de contexto para o Cursor, para o Origin, para servidores ... tudo vai ficar barato".
-- Um script na VPS (`scripts/eficiencia/indexar-repos.mjs`, timer) grava cada arquivo de cada repositório: caminho, tipo,
-- tamanho, título (MD) e símbolos (funções, classes, rotas, tabelas). `repo_achar` acha arquivo, função ou rota por nome em
-- milissegundos e sem IA; só depois o agente pede a leitura do trecho ao Cloud Cursor. Aditiva e idempotente.
create extension if not exists pg_trgm with schema extensions;

create table if not exists painel.repo_arquivos (
  repo          text not null,
  caminho       text not null,
  tipo          text,
  bytes         integer,
  linhas        integer,
  titulo        text,
  simbolos      text[] not null default '{}',
  sha           text,
  atualizado_em timestamptz not null default now(),
  primary key (repo, caminho)
);
create index if not exists repo_arquivos_caminho_trgm on painel.repo_arquivos using gin (caminho extensions.gin_trgm_ops);
create index if not exists repo_arquivos_titulo_trgm on painel.repo_arquivos using gin (titulo extensions.gin_trgm_ops);
create index if not exists repo_arquivos_simbolos on painel.repo_arquivos using gin (simbolos);
alter table painel.repo_arquivos enable row level security;
revoke all on painel.repo_arquivos from public, anon, authenticated;
grant select on painel.repo_arquivos to service_role;

-- p = {"repo", "sha", "arquivos": [{caminho, tipo, bytes, linhas, titulo, simbolos[]}], "final": true|false}
-- Com "final", apaga do índice os arquivos desse repo que não vieram nesta passada (sha diferente).
create or replace function painel.repo_arquivos_gravar(p jsonb) returns jsonb
language plpgsql security definer set search_path = painel, public as $$
declare v_n int; v_apagados int := 0;
begin
  if coalesce(p->>'repo', '') = '' or coalesce(p->>'sha', '') = '' then raise exception 'repo_e_sha_obrigatorios' using errcode = '22023'; end if;
  insert into painel.repo_arquivos (repo, caminho, tipo, bytes, linhas, titulo, simbolos, sha, atualizado_em)
  select p->>'repo', a->>'caminho', a->>'tipo', nullif(a->>'bytes', '')::int, nullif(a->>'linhas', '')::int, left(a->>'titulo', 300),
         coalesce(array(select left(jsonb_array_elements_text(a->'simbolos'), 120) limit 200), '{}'), p->>'sha', now()
    from jsonb_array_elements(coalesce(p->'arquivos', '[]'::jsonb)) a
   where coalesce(a->>'caminho', '') <> ''
  on conflict (repo, caminho) do update set tipo = excluded.tipo, bytes = excluded.bytes, linhas = excluded.linhas, titulo = excluded.titulo,
    simbolos = excluded.simbolos, sha = excluded.sha, atualizado_em = excluded.atualizado_em;
  get diagnostics v_n = row_count;
  if coalesce((p->>'final')::boolean, false) then
    delete from painel.repo_arquivos where repo = p->>'repo' and sha <> p->>'sha';
    get diagnostics v_apagados = row_count;
  end if;
  return jsonb_build_object('gravados', v_n, 'apagados', v_apagados);
end $$;
revoke all on function painel.repo_arquivos_gravar(jsonb) from public, anon, authenticated;
grant execute on function painel.repo_arquivos_gravar(jsonb) to service_role;

-- p = {"q": "texto", "repo": "dono/nome" (opcional), "limite": 20}. Ordem: símbolo exato, símbolo que contém, caminho, título.
create or replace function painel.repo_achar(p jsonb) returns jsonb
language sql stable security definer set search_path = painel, public, extensions as $$
  with q as (select lower(trim(coalesce(p->>'q', ''))) t, nullif(p->>'repo', '') r, least(greatest(coalesce((p->>'limite')::int, 20), 1), 50) lim),
  c as (
    select a.repo, a.caminho, a.tipo, a.linhas, a.titulo,
           (select array_agg(s) from unnest(a.simbolos) s where lower(s) like '%' || q.t || '%') achados,
           case when exists (select 1 from unnest(a.simbolos) s where lower(s) = q.t) then 4
                when exists (select 1 from unnest(a.simbolos) s where lower(s) like '%' || q.t || '%') then 3
                when lower(a.caminho) like '%' || q.t || '%' then 2
                when lower(coalesce(a.titulo, '')) like '%' || q.t || '%' then 1
                else 0 end
           + greatest(similarity(lower(a.caminho), q.t), similarity(lower(coalesce(a.titulo, '')), q.t)) as nota
      from painel.repo_arquivos a, q
     where length(q.t) >= 2 and (q.r is null or a.repo = q.r)
       and (lower(a.caminho) like '%' || q.t || '%' or lower(coalesce(a.titulo, '')) like '%' || q.t || '%'
            or exists (select 1 from unnest(a.simbolos) s where lower(s) like '%' || q.t || '%')
            or lower(a.caminho) % q.t)
  )
  select jsonb_build_object('q', (select t from q), 'resultados', coalesce(jsonb_agg(jsonb_build_object('repo', repo, 'caminho', caminho, 'tipo', tipo, 'linhas', linhas,
           'titulo', titulo, 'simbolos', achados[1:8], 'nota', round(nota::numeric, 2)) order by nota desc, caminho), '[]'::jsonb))
    from (select * from c order by nota desc, caminho limit (select lim from q)) x
$$;
revoke all on function painel.repo_achar(jsonb) from public, anon, authenticated;
grant execute on function painel.repo_achar(jsonb) to service_role;

create or replace function painel.repo_indice_estado() returns jsonb
language sql stable security definer set search_path = painel, public as $$
  select coalesce(jsonb_object_agg(repo, jsonb_build_object('arquivos', n, 'sha', sha, 'atualizado_em', em)), '{}'::jsonb)
    from (select repo, count(*) n, max(sha) sha, max(atualizado_em) em from painel.repo_arquivos group by repo) x
$$;
revoke all on function painel.repo_indice_estado() from public, anon, authenticated;
grant execute on function painel.repo_indice_estado() to service_role;
