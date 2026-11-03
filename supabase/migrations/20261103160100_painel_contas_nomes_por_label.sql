-- Contas: `conta_nomes` também aceita `{label}` (conta que já existe: serviço e nome saem dela) e devolve o estado atual, para o
-- Atlas testar de novo uma conta sem o painel repetir a regra de nomes. Aditiva e idempotente (create or replace).
set search_path = painel, public;

create or replace function painel.conta_nomes(p jsonb) returns jsonb
language plpgsql stable security definer set search_path = painel, public as $fn$
declare c painel.contas_catalogo; a painel.ai_accounts; v_nome text; v_servico text := p->>'servico';
begin
  perform painel._need_object(p);
  if nullif(p->>'label', '') is not null then
    select * into a from painel.ai_accounts where label = p->>'label';
    if a.id is null then raise exception 'conta_desconhecida: %', p->>'label' using errcode = 'PT404'; end if;
    if a.servico is null then raise exception 'conta_sem_servico: "%" não veio do catálogo; registre de novo por Adicionar conta', a.label using errcode = '22023'; end if;
    v_servico := a.servico;
  end if;
  select * into c from painel.contas_catalogo where slug = v_servico;
  if c.slug is null then raise exception 'servico_desconhecido: "%" não está no catálogo (painel.contas_catalogo)', v_servico using errcode = '22023'; end if;
  if a.id is not null then
    v_nome := case when a.label like c.prefixo_label || '-%' then substr(a.label, length(c.prefixo_label) + 2) else a.label end;
  else
    v_nome := lower(btrim(coalesce(p->>'nome', '')));
  end if;
  if v_nome !~ '^[a-z0-9][a-z0-9-]{0,30}$' then
    raise exception 'nome_invalido: o nome da conta usa minúsculas, números e hífen (ex.: hermes, fernando, bruno-2)' using errcode = '22023';
  end if;
  if a.id is null then select * into a from painel.ai_accounts where label = c.prefixo_label || '-' || v_nome; end if;
  return jsonb_build_object(
    'servico', c.slug, 'servico_nome', c.nome, 'tipo', c.tipo, 'provider', c.provider, 'camada', c.camada,
    'nome', v_nome, 'label', c.prefixo_label || '-' || v_nome, 'existe', a.id is not null, 'estado_atual', a.state,
    -- conta que já existe mantém o rótulo do cofre, a variável e o llm_conta que já tem; conta nova ganha os do padrão
    'rotulo', coalesce(a.acesso_rotulo, c.prefixo_label || '-' || v_nome),
    'env_var', coalesce(a.env_var, case when c.env_prefixo is null then null else c.env_prefixo || upper(replace(v_nome, '-', '_')) end),
    'llm_conta', coalesce(a.llm_conta, case when c.tipo = 'api_modelo' then replace(v_nome, '-', '_') end),
    'base_url', c.base_url, 'teste', c.teste, 'segredo_obrigatorio', c.segredo_obrigatorio, 'url_login', c.url_login,
    'instrucoes', c.instrucoes, 'usado_para', to_jsonb(c.usado_para), 'campos', c.campos);
end $fn$;
revoke all on function painel.conta_nomes(jsonb) from public, anon, authenticated;
grant execute on function painel.conta_nomes(jsonb) to service_role;
