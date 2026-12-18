-- Leituras que o Atlas usa para conduzir o retorno de um grupo de Grok Bots (03/11/2026: quando a conta grok-1 renova, em 05/11, o
-- Atlas atualiza os bots antigos com o programa novo e o fluxo novo, pede os webhooks e avisa o Gabriel se faltar passo manual).
-- Tudo só leitura e sem segredo:
--   painel.atlas_auditoria_listar(p)  {alvo?, acao?, acao_prefixo?, desde?, limit?}  -> lista (mais nova primeiro)
--   painel.atlas_comandos_estado(p)   {ids: [uuid]}  -> id, agente, estado, enviado/recebido/confirmado em, resultado
--   painel.acesso_rotulos(p)          {prefixo?}     -> rótulo, serviço, atualizado_em, atualizado_por (NUNCA a senha, o login ou o tutorial)
-- Aditiva e idempotente.
set search_path = painel, public;

create or replace function painel.atlas_auditoria_listar(p jsonb default '{}'::jsonb) returns jsonb
language sql stable security definer set search_path = painel, public as $fn$
  select coalesce(jsonb_agg(to_jsonb(x) order by x.quando desc), '[]'::jsonb) from (
    select a.id, a.quando, a.ator, a.acao, a.alvo, a.registros, a.projetos, a.detalhes
      from painel.atlas_auditoria a
     where (nullif(p->>'alvo', '') is null or a.alvo = p->>'alvo')
       and (nullif(p->>'acao', '') is null or a.acao = p->>'acao')
       and (nullif(p->>'acao_prefixo', '') is null or a.acao like (p->>'acao_prefixo') || '%')
       and (nullif(p->>'desde', '') is null or a.quando >= (p->>'desde')::timestamptz)
     order by a.quando desc
     limit least(greatest(coalesce((p->>'limit')::int, 100), 1), 1000)
  ) x
$fn$;

create or replace function painel.atlas_comandos_estado(p jsonb) returns jsonb
language sql stable security definer set search_path = painel, public as $fn$
  select coalesce(jsonb_agg(jsonb_build_object(
           'id', c.id, 'agente', a.slug, 'estado', c.status, 'criado_em', c.created_at, 'entregue_em', c.delivered_at,
           'confirmado_em', c.acked_at, 'terminado_em', c.finished_at, 'resultado', c.result) order by c.created_at), '[]'::jsonb)
    from painel.commands c join painel.agents a on a.id = c.target_agent_id
   where c.id in (select (jsonb_array_elements_text(coalesce(p->'ids', '[]'::jsonb)))::uuid)
$fn$;

create or replace function painel.acesso_rotulos(p jsonb default '{}'::jsonb) returns jsonb
language sql stable security definer set search_path = painel, public as $fn$
  select coalesce(jsonb_agg(jsonb_build_object('rotulo', a.rotulo, 'servico', a.servico, 'atualizado_em', a.atualizado_em, 'atualizado_por', a.atualizado_por)
                           order by a.rotulo), '[]'::jsonb)
    from painel.acessos a
   where nullif(p->>'prefixo', '') is null or a.rotulo like (p->>'prefixo') || '%'
$fn$;

revoke all on function painel.atlas_auditoria_listar(jsonb), painel.atlas_comandos_estado(jsonb), painel.acesso_rotulos(jsonb) from public, anon, authenticated;
grant execute on function painel.atlas_auditoria_listar(jsonb), painel.atlas_comandos_estado(jsonb), painel.acesso_rotulos(jsonb) to service_role;
