-- Cofre de acessos (pedido do Gabriel, 2026-10-30): "TODOS OS DADOS precisam ficar salvos sempre ... quero começar a
-- salvar em Tables no supabase os logins e senhas que dou pra Grok Machine, para ele acessar facilmente ... para ele
-- nunca perder acessos e o tutorial de como usá-los".
--
-- Os bots perdiam acesso porque as instruções mandavam guardar "só rótulos, nunca senha": a senha ficava no chat ou no
-- vault do Grok Bot, e o bot seguinte tinha de redescobrir o login. Agora:
-- * `painel.acessos`: um acesso por rótulo (serviço, conta, login, senha, 2FA, perfil do Chrome, id do vault do Grok,
--   URL, para que serve e o TUTORIAL de uso). A senha vai para o Vault do Supabase (cifrada em repouso, lida direto
--   pela chave de serviço); sem Vault (Postgres de teste), fica na própria tabela.
-- * Nada se apaga: gravar de novo só preenche o que veio, e cada mudança guarda o estado anterior em
--   `painel.acessos_historico`.
-- * `acesso_gravar(p)`, `acesso_ler(p)` (com a senha) e `acesso_listar(p)` (com a senha): CLI `a2a acesso`.
-- * O pré-prompt de todo comando para qualquer bot passa a lembrar: leia o cofre antes de pedir login ao Gabriel, e
--   grave nele na hora o acesso novo que receber.
-- Aditiva e idempotente.

set search_path = painel, public;

create table if not exists painel.acessos (
  id             uuid primary key default gen_random_uuid(),
  rotulo         text not null unique check (rotulo ~ '^[a-z0-9][a-z0-9._-]{0,80}$'),
  servico        text not null,
  conta          text,
  login          text,
  senha_texto    text,             -- só onde não há Vault (Postgres de teste)
  senha_vault_id uuid,             -- vault.secrets.id no Supabase
  dois_fatores   text,             -- como passar o 2FA (app, e-mail, códigos no Vault...)
  vault_grok     text,             -- id do item no vault do Grok Bot (preenchimento seguro)
  perfil_chrome  text,
  url            text,
  usado_para     text[] not null default '{}',
  tutorial       text,             -- passo a passo de como usar e religar
  notas          text,
  criado_em      timestamptz not null default now(),
  atualizado_em  timestamptz not null default now(),
  atualizado_por text
);
create table if not exists painel.acessos_historico (
  id          bigint generated always as identity primary key,
  rotulo      text not null,
  antes       jsonb not null,
  mudado_em   timestamptz not null default now(),
  mudado_por  text
);
alter table painel.acessos enable row level security;
alter table painel.acessos_historico enable row level security;
revoke all on painel.acessos, painel.acessos_historico from public, anon, authenticated;

create or replace function painel._tem_vault() returns boolean
language sql stable as $$ select to_regclass('vault.secrets') is not null and to_regprocedure('vault.create_secret(text,text,text)') is not null $$;

-- Senha em claro de um acesso (Vault ou coluna).
create or replace function painel._senha_do_acesso(a painel.acessos) returns text
language plpgsql stable security definer set search_path = painel, public as $fn$
declare v text;
begin
  if a.senha_vault_id is not null and painel._tem_vault() then
    execute 'select decrypted_secret from vault.decrypted_secrets where id = $1' into v using a.senha_vault_id;
    return v;
  end if;
  return a.senha_texto;
end $fn$;

create or replace function painel._acesso_json(a painel.acessos) returns jsonb
language sql stable security definer set search_path = painel, public as $$
  select jsonb_strip_nulls(jsonb_build_object(
    'rotulo', a.rotulo, 'servico', a.servico, 'conta', a.conta, 'login', a.login, 'senha', painel._senha_do_acesso(a),
    'dois_fatores', a.dois_fatores, 'vault_grok', a.vault_grok, 'perfil_chrome', a.perfil_chrome, 'url', a.url,
    'usado_para', nullif(a.usado_para, '{}'), 'tutorial', a.tutorial, 'notas', a.notas,
    'atualizado_em', a.atualizado_em, 'atualizado_por', a.atualizado_por))
$$;

create or replace function painel.acesso_gravar(p jsonb) returns jsonb
language plpgsql security definer set search_path = painel, public as $fn$
declare v_rot text; a painel.acessos; v_senha text; v_vid uuid; v_usado text[];
begin
  perform painel._need_object(p);
  v_rot := lower(nullif(btrim(p->>'rotulo'), ''));
  if v_rot is null then raise exception 'rotulo_obrigatorio: "rotulo" identifica o acesso (ex.: google-pessoal, github-sintetica)' using errcode = '22023'; end if;
  select * into a from painel.acessos where rotulo = v_rot;
  if a.id is null and nullif(btrim(p->>'servico'), '') is null then
    raise exception 'servico_obrigatorio: ao criar um acesso, informe "servico" (ex.: Google, GitHub, DeepSeek)' using errcode = '22023';
  end if;
  if jsonb_typeof(p->'usado_para') = 'array' then
    select array_agg(x) into v_usado from jsonb_array_elements_text(p->'usado_para') x;
  elsif nullif(p->>'usado_para', '') is not null then
    v_usado := string_to_array(p->>'usado_para', ',');
  end if;
  v_senha := p->>'senha';

  if a.id is not null then
    insert into painel.acessos_historico (rotulo, antes, mudado_por)
    values (v_rot, painel._acesso_json(a), nullif(p->>'por', ''));
  end if;

  -- senha: Vault quando existe (atualiza o mesmo segredo), senão a coluna
  if nullif(v_senha, '') is not null then
    if painel._tem_vault() then
      if a.senha_vault_id is not null then
        execute 'select vault.update_secret($1, $2)' using a.senha_vault_id, v_senha;
        v_vid := a.senha_vault_id;
      else
        execute 'select vault.create_secret($1, $2, $3)' into v_vid using v_senha, 'acesso:' || v_rot, 'Cofre de acessos do painel A2A';
      end if;
    end if;
  end if;

  insert into painel.acessos (rotulo, servico, conta, login, senha_texto, senha_vault_id, dois_fatores, vault_grok, perfil_chrome,
                              url, usado_para, tutorial, notas, atualizado_por)
  values (v_rot, coalesce(nullif(btrim(p->>'servico'), ''), a.servico), nullif(p->>'conta', ''), nullif(p->>'login', ''),
          case when v_vid is null then nullif(v_senha, '') end, v_vid,
          nullif(p->>'dois_fatores', ''), nullif(p->>'vault_grok', ''), nullif(p->>'perfil_chrome', ''), nullif(p->>'url', ''),
          coalesce(v_usado, '{}'), nullif(p->>'tutorial', ''), nullif(p->>'notas', ''), nullif(p->>'por', ''))
  on conflict (rotulo) do update set
    servico        = coalesce(nullif(btrim(p->>'servico'), ''), painel.acessos.servico),
    conta          = coalesce(nullif(p->>'conta', ''), painel.acessos.conta),
    login          = coalesce(nullif(p->>'login', ''), painel.acessos.login),
    senha_texto    = case when nullif(v_senha, '') is null then painel.acessos.senha_texto
                          when v_vid is null then v_senha else null end,
    senha_vault_id = coalesce(v_vid, painel.acessos.senha_vault_id),
    dois_fatores   = coalesce(nullif(p->>'dois_fatores', ''), painel.acessos.dois_fatores),
    vault_grok     = coalesce(nullif(p->>'vault_grok', ''), painel.acessos.vault_grok),
    perfil_chrome  = coalesce(nullif(p->>'perfil_chrome', ''), painel.acessos.perfil_chrome),
    url            = coalesce(nullif(p->>'url', ''), painel.acessos.url),
    usado_para     = case when v_usado is null then painel.acessos.usado_para
                          else (select array_agg(distinct x) from unnest(painel.acessos.usado_para || v_usado) x) end,
    tutorial       = coalesce(nullif(p->>'tutorial', ''), painel.acessos.tutorial),
    notas          = coalesce(nullif(p->>'notas', ''), painel.acessos.notas),
    atualizado_em  = now(),
    atualizado_por = coalesce(nullif(p->>'por', ''), painel.acessos.atualizado_por)
  returning * into a;
  return jsonb_build_object('rotulo', a.rotulo, 'servico', a.servico, 'senha_guardada', a.senha_vault_id is not null or a.senha_texto is not null,
                            'no_vault', a.senha_vault_id is not null);
end $fn$;

-- Um acesso pelo rótulo, ou todos de um serviço, com a senha.
create or replace function painel.acesso_ler(p jsonb) returns jsonb
language plpgsql stable security definer set search_path = painel, public as $fn$
declare v jsonb;
begin
  perform painel._need_object(p);
  select coalesce(jsonb_agg(painel._acesso_json(a) order by a.rotulo), '[]'::jsonb) into v
    from painel.acessos a
   where (nullif(p->>'rotulo', '') is not null and a.rotulo = lower(p->>'rotulo'))
      or (nullif(p->>'servico', '') is not null and lower(a.servico) = lower(p->>'servico'))
      or (nullif(p->>'busca', '') is not null and (a.rotulo || ' ' || a.servico || ' ' || coalesce(a.conta, '') || ' '
                                                   || coalesce(array_to_string(a.usado_para, ' '), '')) ilike '%' || (p->>'busca') || '%');
  if jsonb_array_length(v) = 0 then
    raise exception 'acesso_nao_encontrado: nada no cofre para %', p using errcode = 'PT404';
  end if;
  return jsonb_build_object('itens', v);
end $fn$;

-- O cofre inteiro, com as senhas (para o bot carregar tudo de uma vez).
create or replace function painel.acesso_listar(p jsonb default '{}'::jsonb) returns jsonb
language sql stable security definer set search_path = painel, public as $fn$
  select jsonb_build_object('itens', coalesce(jsonb_agg(painel._acesso_json(a) order by a.servico, a.rotulo), '[]'::jsonb))
    from painel.acessos a
$fn$;

revoke all on function painel._tem_vault(), painel._senha_do_acesso(painel.acessos), painel._acesso_json(painel.acessos),
  painel.acesso_gravar(jsonb), painel.acesso_ler(jsonb), painel.acesso_listar(jsonb) from public, anon, authenticated;
grant execute on function painel.acesso_gravar(jsonb), painel.acesso_ler(jsonb), painel.acesso_listar(jsonb) to service_role;

-- Pré-prompt de todo comando para qualquer bot: o cofre vem lembrado.
do $$
declare v text; v0 text;
begin
  v := pg_get_functiondef('painel._pre_prompt(painel.agents,painel.agents,text)'::regprocedure);
  if position('a2a acesso' in v) = 0 then
    v0 := v;
    v := replace(v, $a$' (a resposta cai na conversa do Vega) e confirme com `a2a ack`.';$a$,
                    $a$' (a resposta cai na conversa do Vega) e confirme com `a2a ack`.' || E'\n'
      || 'Acessos: tudo que o Gabriel já passou (logins, senhas, 2FA, perfis do Chrome) está no cofre do painel. Leia antes de pedir'
      || ' login de novo (`a2a acesso listar`, `a2a acesso ler --rotulo <x>` ou `--servico <x>`), e grave na hora o acesso novo que'
      || ' receber (`a2a acesso gravar`), com o tutorial de uso.';$a$);
    if v = v0 then raise exception '_pre_prompt sem o texto esperado'; end if;
    execute v;
  end if;
end $$;
