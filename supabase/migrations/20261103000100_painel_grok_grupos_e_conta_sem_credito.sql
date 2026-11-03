-- Grupos de Grok Bots e a conta sem crédito (03/11/2026). Complementa 20261103000000 (contrato:
-- docs/integracoes/registro-de-tarefas-e-troca-de-contas.md).
--  1. Resposta do Gabriel à dúvida do seed: "A conta que acabou créditos é a Grok 1" (renova em 05/11). Então grok-1 fica
--     `limit_reached` com retorno em 05/11 (meia-noite de Brasília, aproximação do "renova dia 5") e a conta ativa do Grok passa a
--     grok-2, grupo `secundaria` (os bots do grupo `-b`, logados na grok-2). Só corrige o seed (linha ainda como a migration anterior a gravou).
--  2. `agents_papel_central_uidx` passa a ser um bot central por papel POR GRUPO (metadata.grupo; sem grupo = principal), para o
--     grupo secundário (`grok-machine-b` etc.) poder existir ao lado do principal.
--  3. `_central_bot(role)` prefere o bot do grupo ativo em `contas_ativas` (diretor/grok); sem ele, o comportamento de antes.
-- Aditiva e idempotente.

set search_path = painel, public;

do $seed$
begin
  if exists (select 1 from painel.contas_ativas where camada = 'diretor' and provider = 'grok'
                and trocada_por = 'migration' and grupo_ativo = 'principal') then
    update painel.ai_accounts
       set state = 'limit_reached', limit_resets_at = timestamptz '2026-11-05 00:00:00-03', updated_at = now(),
           notes = coalesce(notes, '') || ' [03/11/2026 Gabriel: "A conta que acabou créditos é a Grok 1"; renova dia 5]'
     where label = 'grok-1' and state <> 'limit_reached';
    perform painel.trocar_conta(jsonb_build_object('camada', 'diretor', 'provider', 'grok', 'conta_ativa', 'grok-2',
      'grupo_ativo', 'secundaria', 'motivo', 'Gabriel, 03/11/2026: a conta grok-1 acabou os créditos (renova dia 5)',
      'por', 'migration', 'marcar_antiga', false));
  end if;
end $seed$;

drop index if exists painel.agents_papel_central_uidx;
create unique index if not exists agents_papel_central_grupo_uidx
  on painel.agents (role, (coalesce(metadata->>'grupo', 'principal')))
  where role in ('machine', 'task_giver', 'vega_chat', 'vega_retro') and retired_at is null;

create or replace function painel._central_bot(p_role text) returns uuid
language plpgsql stable security definer set search_path = painel, public as $fn$
declare v_out uuid; v_grupo text;
begin
  select grupo_ativo into v_grupo from painel.contas_ativas where camada = 'diretor' and provider = 'grok';
  v_grupo := coalesce(v_grupo, 'principal');
  select id into v_out from painel.agents
   where role = p_role and retired_at is null and last_seen_at is not null and coalesce(metadata->>'grupo', 'principal') = v_grupo
   order by last_seen_at desc limit 1;
  if v_out is null then select id into v_out from painel.agents where role = p_role and retired_at is null and last_seen_at is not null
                         order by (coalesce(metadata->>'grupo', 'principal') = v_grupo) desc, last_seen_at desc limit 1; end if;
  if v_out is null then select id into v_out from painel.agents where slug = 'grok-bot-1'; end if;
  if v_out is null then select id into v_out from painel.agents where role = p_role and retired_at is null
                         order by (coalesce(metadata->>'grupo', 'principal') = v_grupo) desc limit 1; end if;
  return v_out;
end $fn$;
