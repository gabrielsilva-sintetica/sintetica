-- Galáxia viva, frente 5 (2026-10-31): manifesto das peças que a máquina viva da VPS (services/maquina-viva) gera sozinha
-- quando aparece projeto ou seção nova. Uma linha por peça (planeta, estação de projeto, estação de seção), com o dado real
-- que gerou o brief, a impressão digital para saber quando o projeto mudou bastante, e onde a pirâmide de níveis está no
-- Storage. A galáxia NÃO lê esta tabela: lê o bucket público `galaxia-lod` (`indice.json` e `<corpo>/manifesto.json`,
-- contrato docs/integracoes/niveis-de-detalhe.md), onde a máquina publica pelo scripts/pecas/piramide.py. Só comentário
-- corrigido depois de aplicada (31/10); o SQL é o mesmo.
-- Aditiva.
set search_path = painel, public;

create table if not exists painel.galaxia_pecas (
  chave         text primary key,
  tipo          text not null check (tipo in ('planeta','estacao','secao')),
  projeto       text not null,
  secao         text,
  nome          text,
  descricao     text,
  versao        int not null default 1,
  estado        text not null default 'gerando' check (estado in ('gerando','pronta','erro')),
  impressao     text,
  descritor     jsonb not null default '{}'::jsonb,
  brief         text,
  gerado_por    text,
  ampliado_por  text,
  imagem        text,
  niveis        jsonb,
  pedidos       jsonb not null default '[]'::jsonb,
  erro          text,
  criado_em     timestamptz not null default now(),
  atualizado_em timestamptz not null default now()
);
create index if not exists galaxia_pecas_projeto on painel.galaxia_pecas (projeto);
alter table painel.galaxia_pecas enable row level security;
revoke all on painel.galaxia_pecas from public, anon, authenticated, service_role;

create or replace function painel.galaxia_peca_gravar(p jsonb) returns jsonb
language plpgsql security definer set search_path = painel, public as $fn$
declare r painel.galaxia_pecas;
begin
  perform painel._need_object(p);
  if coalesce(p->>'chave', '') = '' or coalesce(p->>'projeto', '') = '' then
    raise exception 'peca_invalida: "chave" e "projeto" são obrigatórios' using errcode = '22023';
  end if;
  insert into painel.galaxia_pecas as g (chave, tipo, projeto, secao, nome, descricao, versao, estado, impressao, descritor,
                                         brief, gerado_por, ampliado_por, imagem, niveis, pedidos, erro)
  values (p->>'chave', coalesce(p->>'tipo', 'secao'), p->>'projeto', nullif(p->>'secao', ''), p->>'nome', p->>'descricao',
          coalesce(nullif(p->>'versao', '')::int, 1), coalesce(p->>'estado', 'gerando'), p->>'impressao',
          coalesce(p->'descritor', '{}'::jsonb), p->>'brief', p->>'gerado_por', p->>'ampliado_por', p->>'imagem', p->'niveis',
          coalesce(p->'pedidos', '[]'::jsonb), p->>'erro')
  on conflict (chave) do update set
         tipo = excluded.tipo, projeto = excluded.projeto, secao = excluded.secao,
         nome = coalesce(excluded.nome, g.nome), descricao = coalesce(excluded.descricao, g.descricao),
         versao = excluded.versao, estado = excluded.estado, impressao = coalesce(excluded.impressao, g.impressao),
         descritor = case when p ? 'descritor' then excluded.descritor else g.descritor end,
         brief = coalesce(excluded.brief, g.brief), gerado_por = coalesce(excluded.gerado_por, g.gerado_por),
         ampliado_por = coalesce(excluded.ampliado_por, g.ampliado_por), imagem = coalesce(excluded.imagem, g.imagem),
         niveis = coalesce(excluded.niveis, g.niveis),
         pedidos = case when p ? 'pedidos' then excluded.pedidos else g.pedidos end,
         erro = excluded.erro, atualizado_em = now()
  returning * into r;
  return to_jsonb(r);
end $fn$;

create or replace function painel.galaxia_pecas_listar(p jsonb default '{}'::jsonb) returns jsonb
language sql stable security definer set search_path = painel, public as $fn$
  -- `completo: true` devolve também o brief e o descritor (a máquina compara o dado real); sem ele, só o que a tela usa
  select coalesce(jsonb_agg(case when coalesce((p->>'completo')::boolean, false) then to_jsonb(g)
                                 else to_jsonb(g) - 'brief' - 'descritor' end order by g.projeto, g.chave), '[]'::jsonb)
    from painel.galaxia_pecas g
   where (p->>'projeto' is null or g.projeto = p->>'projeto')
     and (p->>'estado' is null or g.estado = p->>'estado');
$fn$;

create or replace function painel.galaxia_peca_ver(p jsonb) returns jsonb
language sql stable security definer set search_path = painel, public as $fn$
  select to_jsonb(g) from painel.galaxia_pecas g where g.chave = p->>'chave';
$fn$;

create or replace function painel.galaxia_peca_apagar(p jsonb) returns jsonb
language plpgsql security definer set search_path = painel, public as $fn$
declare n int;
begin
  delete from painel.galaxia_pecas where chave = p->>'chave';
  get diagnostics n = row_count;
  return jsonb_build_object('apagadas', n);
end $fn$;

revoke all on function painel.galaxia_peca_gravar(jsonb), painel.galaxia_pecas_listar(jsonb), painel.galaxia_peca_ver(jsonb),
                       painel.galaxia_peca_apagar(jsonb) from public, anon, authenticated;
grant execute on function painel.galaxia_peca_gravar(jsonb), painel.galaxia_pecas_listar(jsonb), painel.galaxia_peca_ver(jsonb),
                          painel.galaxia_peca_apagar(jsonb) to service_role;
