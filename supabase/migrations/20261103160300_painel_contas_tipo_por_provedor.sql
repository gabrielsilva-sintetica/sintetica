-- Contas: o tipo de uma conta sem `tipo` gravado (as que já existiam e as vagas do catálogo de Workers e VMs) sai do provedor e do
-- rótulo, em uma função só (`painel._conta_tipo`), e `contas_resumo` passa a usá-la. Aditiva e idempotente (create or replace).
set search_path = painel, public;

create or replace function painel._conta_tipo(p_provider text, p_label text) returns text
language sql immutable as $fn$
  select case
    when p_provider in ('claude_api', 'gemini_api', 'xai_api', 'openai_api') then 'api_modelo'
    when p_provider in ('colab', 'kaggle', 'lightning', 'modal') then 'vm'
    when p_provider in ('deepseek', 'gemini', 'kimi', 'qwen', 'glm', 'doubao', 'mistral', 'perplexity', 'copilot', 'meta', 'groq', 'openrouter', 'cloudflare', 'nvidia', 'jina') then 'worker_navegador'
    when p_provider in ('gpt', 'claude', 'grok', 'cursor') and (p_label ~ '(^|-)(free|web)(-|$)' or p_label like 'gpt-free%') then 'worker_navegador'
    when p_provider in ('claude', 'antigravity', 'gpt', 'cursor', 'grok') then 'assinatura'
    else 'outro'
  end
$fn$;
revoke all on function painel._conta_tipo(text, text) from public, anon, authenticated;

-- A tela Contas: todas as contas por tipo, estado, quem usa, crédito e gasto, vagas pendentes. Nunca devolve segredo.
create or replace function painel.contas_resumo(p jsonb default '{}'::jsonb) returns jsonb
language plpgsql stable security definer set search_path = painel, public as $fn$
declare v jsonb;
begin
  select jsonb_build_object(
    'gerado_em', now(),
    'contas', coalesce(jsonb_agg(x order by x->>'tipo', (x->>'ordem')::int, x->>'label'), '[]'::jsonb),
    'pendentes', coalesce(count(*) filter (where x->>'estado' = 'pending_login'), 0))
  into v
  from (
    select jsonb_build_object(
      'label', a.label, 'provider', a.provider, 'servico', a.servico, 'servico_nome', cc.nome, 'estado', a.state, 'tier', a.tier,
      'tipo', coalesce(a.tipo, painel._conta_tipo(a.provider, a.label)),
      'ordem', a.failover_order, 'limit_resets_at', a.limit_resets_at, 'notas', a.notes, 'env_var', a.env_var, 'llm_conta', a.llm_conta,
      'acesso_rotulo', a.acesso_rotulo,
      'segredo_no_cofre', coalesce((select (ac.senha_vault_id is not null or ac.senha_texto is not null) from painel.acessos ac where ac.rotulo = a.acesso_rotulo), false),
      'ultimo_teste', a.metadata->'ultimo_teste',
      'usado_por', coalesce((select jsonb_agg(jsonb_build_object('slug', g.slug, 'nome', g.display_name, 'camada', g.camada, 'maquina', g.host) order by g.slug)
                               from painel.agents g where g.retired_at is null and g.account_label = a.label), '[]'::jsonb),
      'usado_em', coalesce(a.metadata->'usado_em', '[]'::jsonb),
      'ativa_em', coalesce((select jsonb_agg(jsonb_build_object('camada', ca.camada, 'provider', ca.provider)) from painel.contas_ativas ca where ca.conta_ativa = a.label), '[]'::jsonb),
      'gasto_30d_usd', case when a.llm_conta is null then null else
         (select round(coalesce(sum(u.cost_usd), 0), 2) from painel.llm_usage u
           where u.conta = any (array(select jsonb_array_elements_text(coalesce(a.metadata->'llm_contas', to_jsonb(array[a.llm_conta]))))) and u.created_at > now() - interval '30 days') end,
      'gasto_mes_usd', case when a.llm_conta is null then null else
         (select round(coalesce(sum(u.cost_usd), 0), 2) from painel.llm_usage u
           where u.conta = any (array(select jsonb_array_elements_text(coalesce(a.metadata->'llm_contas', to_jsonb(array[a.llm_conta]))))) and
                 date_trunc('month', u.created_at at time zone 'America/Sao_Paulo') = date_trunc('month', now() at time zone 'America/Sao_Paulo')) end,
      'credito_usd', (a.metadata->>'credito_usd')::numeric,
      'credito_em', a.metadata->>'credito_em',
      'saldo_estimado_usd', case when a.metadata ? 'credito_usd' and a.llm_conta is not null then
         round((a.metadata->>'credito_usd')::numeric - (select coalesce(sum(u.cost_usd), 0) from painel.llm_usage u
           where u.conta = any (array(select jsonb_array_elements_text(coalesce(a.metadata->'llm_contas', to_jsonb(array[a.llm_conta]))))) and
                 (u.created_at at time zone 'America/Sao_Paulo')::date >= coalesce((a.metadata->>'credito_em')::date, current_date)), 2) end,
      'atualizado_em', a.updated_at) as x
    from painel.ai_accounts a
    left join painel.contas_catalogo cc on cc.slug = a.servico
  ) t;
  return v;
end $fn$;

revoke all on function painel.contas_resumo(jsonb) from public, anon, authenticated;
grant execute on function painel.contas_resumo(jsonb) to service_role;
