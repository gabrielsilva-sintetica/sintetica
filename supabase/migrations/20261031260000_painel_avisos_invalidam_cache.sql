-- Aviso novo aparece na hora: gravar ou mudar um aviso do sistema apaga as cópias de `list_system_notices` do cache leve
-- (20261031234000). Sem isto, o "deploy terminou, recarregue" do VEGA Retro podia levar até 10 s para chegar à tela
-- (o teste `aviso_de_atualizacao_do_vega_retro` pegou).
create or replace function painel._avisos_invalidam_cache() returns trigger
language plpgsql security definer set search_path = painel, public as $$
begin
  delete from painel.cache_leve where chave like 'list_system_notices:%';
  return null;
end $$;

drop trigger if exists trg_avisos_invalidam_cache on painel.system_notices;
create trigger trg_avisos_invalidam_cache after insert or update or delete on painel.system_notices
  for each statement execute function painel._avisos_invalidam_cache();

revoke all on function painel._avisos_invalidam_cache() from public, anon, authenticated;
