-- Edwin: cancelar um pedido (pedido do Gabriel, 2026-11-02: uma gravação de teste pausada no Doiz não tinha como ser
-- cancelada e ficava guardada à toa). Aditiva e idempotente.
--  - novo estado `cancelado` no pedido;
--  - `edwin_cancel({id, by})`: encerra o pedido, limpa o que ele guardou no banco (partes do áudio, anexos, texto,
--    transcrição, resumo e os blocos que ainda não andaram) e cancela o planejamento que esperava na fila da VPS.
--    Devolve `paths`: os arquivos do Storage (`anexos-vega`, `edwin/<pedido>/…`) para a painel-api apagar de verdade;
--  - um cancelado fica cancelado: nenhuma atualização atrasada (entrega, blocos, etapa) reabre o pedido.
-- O que não anda: bloco `feito` ou `executando` (já virou tarefa, demanda ou conversa) continua como histórico.

alter table painel.edwin_requests drop constraint if exists edwin_requests_status_check;
alter table painel.edwin_requests add constraint edwin_requests_status_check
  check (status in ('gravando','enviado','no_diretor','transcrevendo','transcrito','planejando','pronto','erro','cancelado'));

create or replace function painel._edwin_cancelado_fica() returns trigger
language plpgsql set search_path = painel, public as $fn$
begin
  if old.status = 'cancelado' then new.status := 'cancelado'; end if;
  return new;
end $fn$;
drop trigger if exists trg_edwin_cancelado_fica on painel.edwin_requests;
create trigger trg_edwin_cancelado_fica before update on painel.edwin_requests
  for each row execute function painel._edwin_cancelado_fica();

-- {id, by} -> {id, status, paths [caminhos no bucket anexos-vega], blocos_apagados, fila_cancelada}
create or replace function painel.edwin_cancel(p jsonb) returns jsonb
language plpgsql security definer set search_path = painel, public as $fn$
declare r painel.edwin_requests; v_paths jsonb; v_blocos int := 0; v_fila int := 0;
begin
  perform painel._need_object(p);
  select * into r from painel.edwin_requests where id = nullif(p->>'id', '')::uuid for update;
  if r.id is null then raise exception 'pedido_nao_encontrado: "%"', coalesce(p->>'id', '') using errcode = 'PT404'; end if;

  -- tudo o que existe no Storage sob edwin/<pedido>/ (inclui parte que subiu e não chegou a ser confirmada) e o
  -- que as partes e os anexos apontam dentro dessa pasta. O Postgres dos testes não tem o schema storage.
  select coalesce(jsonb_agg(distinct nome), '[]'::jsonb) into v_paths from (
    select substring(x->>'url' from '/object/(?:public|sign|authenticated)/anexos-vega/([^?]+)') as nome
      from jsonb_array_elements(r.audio_parts || r.attachments) x
     where x->>'url' like '%/anexos-vega/edwin/' || r.id || '/%'
  ) s where nome is not null;
  if to_regclass('storage.objects') is not null then
    execute $q$select coalesce(jsonb_agg(distinct nome), '[]'::jsonb) from (
        select o.name as nome from storage.objects o where o.bucket_id = 'anexos-vega' and o.name like 'edwin/' || $1 || '/%'
        union select jsonb_array_elements_text($2)) s$q$
      into v_paths using r.id::text, v_paths;
  end if;

  with d as (delete from painel.edwin_blocks where request_id = r.id and status in ('proposto','descartado','erro') returning 1)
  select count(*) into v_blocos from d;

  with f as (
    update painel.vps_pedidos set estado = 'erro', erro = 'cancelado pelo Gabriel', concluido_em = now()
     where ref->>'edwin_request' = r.id::text and estado = 'fila' returning 1)
  select count(*) into v_fila from f;

  update painel.edwin_requests set
    status = 'cancelado', audio_parts = '[]'::jsonb, audio_ms = 0, attachments = '[]'::jsonb,
    text_md = null, transcript_md = null, transcript_url = null, summary_md = null, error = null,
    steps = steps || painel._edwin_passo('cancelado', 'o que ele guardou foi limpo', p->>'by')
   where id = r.id;
  return jsonb_build_object('id', r.id, 'status', 'cancelado', 'paths', v_paths, 'blocos_apagados', v_blocos, 'fila_cancelada', v_fila);
end $fn$;

revoke all on function painel.edwin_cancel(jsonb) from public, anon, authenticated;
grant execute on function painel.edwin_cancel(jsonb) to service_role;
