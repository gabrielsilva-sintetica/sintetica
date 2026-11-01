-- Uso por modelo, versão de 01/11: o chat do Vega passou ao Haiku (pedido do Gabriel: "até o modelo Sonnet é demais para as
-- tarefas cotidianas ... 90% de tudo, pode deixar o Haiku"). Acrescenta `nao_haiku_no_chat` (chat do Vega fora do Haiku).
-- Uso por modelo (31/10). Orientação `modelos-por-tarefa` do Gabriel: "leitura de dados e informações ... sempre Haiku,
-- depois Sonnet para 90% das tarefas de execução e Opus apenas naquilo que realmente requer dificuldade". Medido no dia: em
-- 3 dias o chat em Opus custou US$ 29,89 (90 chamadas, até 30/10 17h) e o Distilla em Opus US$ 8,24. `uso_por_modelo` soma
-- custo e chamadas por modelo, camada e propósito; a checagem `modelos-por-tarefa` do Spider aponta Opus fora do lugar.
-- Só leitura; nada trava (R10, R13). Aditiva e idempotente.
create or replace function painel.uso_por_modelo(p jsonb default '{}'::jsonb) returns jsonb
language sql stable security definer set search_path = painel, public as $$
  with u as (
    select model, layer, coalesce(purpose, '?') purpose, cost_usd, tool_names
      from painel.llm_usage where created_at > now() - make_interval(hours => coalesce((p->>'horas')::int, 24)) and cost_usd > 0
  )
  select jsonb_build_object(
    'horas', coalesce((p->>'horas')::int, 24),
    'custo_total_usd', coalesce((select round(sum(cost_usd), 2) from u), 0),
    'por_modelo', coalesce((select jsonb_object_agg(model, jsonb_build_object('chamadas', n, 'custo_usd', c)) from (
        select model, count(*) n, round(sum(cost_usd), 2) c from u group by model) x), '{}'::jsonb),
    'por_proposito', coalesce((select jsonb_object_agg(model || ' · ' || layer || ' · ' || purpose, jsonb_build_object('chamadas', n, 'custo_usd', c)) from (
        select model, layer, purpose, count(*) n, round(sum(cost_usd), 2) c from u group by 1, 2, 3) x), '{}'::jsonb),
    'opus_no_chat', (select count(*) from u where model like 'claude-opus%' and purpose = 'chat' and layer = 'manager'),
    'nao_haiku_no_chat', (select count(*) from u where model not like 'claude-haiku%' and purpose = 'chat' and layer = 'manager'),
    'opus_lendo', (select count(*) from u where model like 'claude-opus%' and purpose in ('delegation', 'leitura', 'delegar_leitura')),
    'opus_parte_do_custo', coalesce((select round(sum(cost_usd) filter (where model like 'claude-opus%') / nullif(sum(cost_usd), 0), 2) from u), 0)
  )
$$;
revoke all on function painel.uso_por_modelo(jsonb) from public, anon, authenticated;
grant execute on function painel.uso_por_modelo(jsonb) to service_role;
