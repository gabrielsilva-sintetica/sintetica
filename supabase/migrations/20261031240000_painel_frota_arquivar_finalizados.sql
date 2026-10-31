-- Galáxia viva, máquina viva (31/10/2026, pedido do Gabriel): "limpa tudo que já foi finalizado e deixa apenas nos logs de execução,
-- evita o acúmulo de chats de teste e eventos de teste; mantenha apenas o que é trabalho mesmo e testes atuais".
-- Arquivar = aposentar o agente (`retired_at`); nada é apagado: as execuções (`runs`) e os eventos (`events`) continuam nos logs
-- e o agente volta com `upsert_hosted_agent` (retired: false) ou `frota_arquivar_finalizados({desfazer: [slugs]})`.
-- Entram só chats e bots de tarefa (role hosted, task_bot) parados (idle ou offline) há mais de `horas` (padrão 12) e sem execução
-- aberta. Ficam sempre os bots centrais, a infraestrutura (colab, panel_agent, gpt, antigravity, cursor_cloud, terminal), as
-- sessões A e B do rodízio e o que o chamador pôr em `manter`. `simular: true` só devolve a lista. Aditiva.
set search_path = painel, public;

create or replace function painel.frota_arquivar_finalizados(p jsonb default '{}'::jsonb) returns jsonb
language plpgsql security definer set search_path = painel, public as $fn$
declare
  v_horas   numeric := coalesce(nullif(p->>'horas', '')::numeric, 12);
  v_simular boolean := coalesce((p->>'simular')::boolean, false);
  v_manter  text[]  := coalesce(array(select jsonb_array_elements_text(p->'manter')), '{}');
  v_desfazer text[] := coalesce(array(select jsonb_array_elements_text(p->'desfazer')), '{}');
  v_lista   jsonb;
  v_volta   int := 0;
begin
  if cardinality(v_desfazer) > 0 then
    update painel.agents set retired_at = null where slug = any(v_desfazer) and retired_at is not null;
    get diagnostics v_volta = row_count;
  end if;

  with alvo as (
    select a.id, a.slug, a.display_name, a.role, a.kind, a.status, a.updated_at
      from painel.agents a
     where a.retired_at is null
       and a.role in ('hosted', 'task_bot')
       and a.kind not in ('colab', 'panel_agent', 'gpt', 'antigravity', 'cursor_cloud', 'terminal')
       and a.slug !~ '^claude-code-[ab]$'
       and not (a.slug = any(v_manter))
       and a.status in ('idle', 'offline')
       and a.updated_at < now() - make_interval(secs => v_horas * 3600)
       and not exists (select 1 from painel.runs r where r.agent_id = a.id and r.state in ('started', 'working', 'waiting', 'blocked'))
  ), feito as (
    update painel.agents a
       set retired_at = case when v_simular then a.retired_at else now() end,
           metadata = case when v_simular then a.metadata
                           else coalesce(a.metadata, '{}'::jsonb) || jsonb_build_object('arquivado_por', 'frota_arquivar_finalizados', 'arquivado_em', now()) end
      from alvo
     where a.id = alvo.id and not v_simular
    returning a.slug
  )
  select coalesce(jsonb_agg(jsonb_build_object('slug', alvo.slug, 'nome', alvo.display_name, 'papel', alvo.role, 'tipo', alvo.kind,
                                               'status', alvo.status, 'parado_desde', alvo.updated_at) order by alvo.updated_at), '[]'::jsonb)
    into v_lista from alvo;

  return jsonb_build_object('simulado', v_simular, 'horas', v_horas, 'arquivados', v_lista, 'total', jsonb_array_length(v_lista), 'desfeitos', v_volta);
end $fn$;

revoke all on function painel.frota_arquivar_finalizados(jsonb) from public, anon, authenticated;
grant execute on function painel.frota_arquivar_finalizados(jsonb) to service_role;
