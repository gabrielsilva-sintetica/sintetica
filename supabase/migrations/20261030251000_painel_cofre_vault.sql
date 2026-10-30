-- Cofre de acessos: a senha vai mesmo para o Vault do Supabase. A checagem anterior procurava
-- `vault.create_secret(text,text,text)`, mas no Supabase a função tem um quarto parâmetro com valor padrão, então a
-- senha caía na coluna da tabela. Agora a checagem procura a função pelo nome, e as senhas que ficaram na coluna vão
-- para o Vault. Idempotente.

set search_path = painel, public;

create or replace function painel._tem_vault() returns boolean
language sql stable as $$
  select to_regclass('vault.secrets') is not null
     and exists (select 1 from pg_proc p join pg_namespace n on n.oid = p.pronamespace
                  where n.nspname = 'vault' and p.proname = 'create_secret')
$$;
revoke all on function painel._tem_vault() from public, anon, authenticated;

do $$
declare r record; v_id uuid;
begin
  if painel._tem_vault() then
    for r in select id, rotulo, senha_texto from painel.acessos where senha_texto is not null and senha_vault_id is null loop
      execute 'select vault.create_secret($1, $2, $3)' into v_id using r.senha_texto, 'acesso:' || r.rotulo, 'Cofre de acessos do painel A2A';
      update painel.acessos set senha_vault_id = v_id, senha_texto = null where id = r.id;
    end loop;
  end if;
end $$;
