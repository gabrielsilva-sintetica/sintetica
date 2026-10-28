-- Teste do Vault do painel (T4). Usa um valor gerado DENTRO do banco; nada é impresso nem fica gravado.
-- Rodar: npx supabase@2.121.0 db query --linked -f supabase/tests/vault.sql
-- Falha (erro) se: a extensão não existe, a ida e volta não devolve o mesmo valor, o valor ficou em claro,
-- ou `anon`/`authenticated` enxergam o schema `vault`.
do $vault$
declare
  v_id   uuid;
  v_val  text := md5(random()::text) || md5(random()::text);
  v_back text;
  v_raw  text;
  r      text;
begin
  if not exists (select 1 from pg_extension where extname = 'supabase_vault') then
    raise exception 'vault_extensao_ausente';
  end if;

  -- criar (SQL do fluxo documentado em docs/integracoes/supabase.md)
  v_id := vault.create_secret(v_val, 'a2_teste_vault', 'teste A2 - pode apagar');

  -- ler decifrado
  select decrypted_secret into v_back from vault.decrypted_secrets where id = v_id;
  if v_back is distinct from v_val then raise exception 'vault_ida_e_volta_falhou'; end if;

  -- o que fica na tabela não pode ser o valor em claro
  select secret into v_raw from vault.secrets where id = v_id;
  if v_raw is null or v_raw = v_val then raise exception 'vault_valor_em_claro'; end if;

  -- atualizar e conferir
  perform vault.update_secret(v_id, v_val || 'x');
  select decrypted_secret into v_back from vault.decrypted_secrets where id = v_id;
  if v_back is distinct from v_val || 'x' then raise exception 'vault_update_falhou'; end if;

  -- apagar
  delete from vault.secrets where id = v_id;
  if exists (select 1 from vault.secrets where name = 'a2_teste_vault') then
    raise exception 'vault_residuo';
  end if;

  -- `anon` e `authenticated` não enxergam o vault.
  -- `service_role` TEM acesso por padrão da plataforma (select em vault.secrets e vault.decrypted_secrets);
  -- só não chega lá pela API porque `vault` não está em [api] schemas. Ver "Vault" em docs/integracoes/supabase.md.
  foreach r in array array['anon', 'authenticated'] loop
    if has_schema_privilege(r, 'vault', 'USAGE') then
      raise exception 'vault_visivel_para_%', r;
    end if;
  end loop;
end
$vault$;

select 'vault ok' as resultado,
       (select count(*) from vault.secrets) as segredos_guardados,
       has_schema_privilege('service_role', 'vault', 'USAGE') as service_role_usage,
       has_schema_privilege('anon', 'vault', 'USAGE') as anon_usage;
