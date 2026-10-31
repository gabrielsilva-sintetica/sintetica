-- Repositório pelo Cloud Cursor (regra do Gabriel, 2026-10-31: "TODAS as buscas de repositório, leituras, reorganizações,
-- merge, commits, pushes.... tudo que envolve repositório ... será através do Cloud Cursor e do Origin, SEMPRE que possível").
--  * `repo_pelo_cursor_uso` conta, nas últimas `horas` (padrão 24), as voltas do Vega (e do Distilla) em `llm_usage` que leram
--    repositório direto (ler_arquivo_repo, buscar_no_repo, listar_arvore_repo, ver_commits_repo, ler_md_repositorio) e as que
--    foram pelo Cloud Cursor (repo_pelo_cursor, ver_agente_cursor). A checagem `repo-pelo-cursor` do Spider lê esta função.
-- Só leitura e informação: nada trava (R10, R13). Aditiva e idempotente.

create or replace function painel.repo_pelo_cursor_uso(p jsonb default '{}'::jsonb) returns jsonb
language sql stable security definer set search_path = painel, public as $$
  with janela as (
    select u.thread_id, u.created_at, t
      from painel.llm_usage u, unnest(u.tool_names) t
     where u.created_at > now() - make_interval(hours => coalesce((p->>'horas')::int, 24))
  )
  select jsonb_build_object(
    'horas', coalesce((p->>'horas')::int, 24),
    'direto', (select count(*) from janela where t in ('ler_arquivo_repo', 'buscar_no_repo', 'listar_arvore_repo', 'ver_commits_repo', 'ler_md_repositorio')),
    'pelo_cursor', (select count(*) from janela where t in ('repo_pelo_cursor', 'ver_agente_cursor')),
    'por_ferramenta', coalesce((select jsonb_object_agg(t, n) from (
        select t, count(*) n from janela
         where t in ('ler_arquivo_repo', 'buscar_no_repo', 'listar_arvore_repo', 'ver_commits_repo', 'ler_md_repositorio', 'repo_pelo_cursor', 'ver_agente_cursor')
         group by t) x), '{}'::jsonb),
    'conversas_diretas', coalesce((select jsonb_agg(distinct thread_id) from janela
         where thread_id is not null and t in ('ler_arquivo_repo', 'buscar_no_repo', 'listar_arvore_repo', 'ver_commits_repo', 'ler_md_repositorio')), '[]'::jsonb)
  )
$$;
revoke all on function painel.repo_pelo_cursor_uso(jsonb) from public, anon, authenticated;
grant execute on function painel.repo_pelo_cursor_uso(jsonb) to service_role;
