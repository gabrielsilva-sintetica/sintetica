-- Memória por projeto do Vega e do Distilla (2026-10-30, pedido do Gabriel): pedaços de MDs, execuções, coleções e
-- conversas com embedding (Gemini gemini-embedding-001, 768 dimensões, nível gratuito) e texto indexado em português.
-- A busca é híbrida (vetor + palavras) e filtra por projeto: o agente acha o caminho, a decisão ou o acesso certo numa
-- chamada só, em vez de listar o repositório ou ler arquivos inteiros. Só a service_role (agente, CLI a2a) usa.

create extension if not exists vector with schema extensions;

create table if not exists painel.memoria (
  id            uuid primary key default gen_random_uuid(),
  projeto       text not null default 'geral',          -- slug do projeto (painel-a2a, k2con, sintetica-site…) ou 'geral'
  agente        text not null default 'ambos' check (agente in ('vega', 'distilla', 'ambos')),
  fonte         text not null,                          -- md | execucao | colecao | conversa | nota
  chave         text not null,                          -- caminho#seção, colecao:chave, thread:tool_use…
  titulo        text,
  resumo        text,
  texto         text not null,
  caminho       text,                                   -- onde está a fonte (repositório ou coleção), para abrir direto
  meta          jsonb not null default '{}'::jsonb,
  embedding     extensions.vector(768),
  tsv           tsvector generated always as (
                  setweight(to_tsvector('portuguese', coalesce(titulo, '')), 'A') ||
                  setweight(to_tsvector('portuguese', coalesce(resumo, '')), 'B') ||
                  setweight(to_tsvector('portuguese', texto), 'C')) stored,
  atualizado_em timestamptz not null default now(),
  unique (fonte, chave)
);

create index if not exists memoria_embedding_hnsw on painel.memoria using hnsw (embedding extensions.vector_cosine_ops);
create index if not exists memoria_tsv_gin on painel.memoria using gin (tsv);
create index if not exists memoria_projeto_idx on painel.memoria (projeto, agente);

revoke all on painel.memoria from public, anon, authenticated;
grant select, insert, update, delete on painel.memoria to service_role;

-- Grava ou atualiza em lote: p = [{projeto, agente, fonte, chave, titulo, resumo, texto, caminho, meta, embedding:[…]}].
create or replace function painel.memoria_gravar(p jsonb) returns jsonb
language plpgsql security definer set search_path = painel, extensions, public as $fn$
declare
  item jsonb;
  n int := 0;
begin
  if jsonb_typeof(p) <> 'array' then
    raise exception 'memoria_gravar: esperado um array' using errcode = '22023';
  end if;
  for item in select * from jsonb_array_elements(p) loop
    insert into painel.memoria (projeto, agente, fonte, chave, titulo, resumo, texto, caminho, meta, embedding, atualizado_em)
    values (
      coalesce(nullif(item->>'projeto', ''), 'geral'),
      coalesce(nullif(item->>'agente', ''), 'ambos'),
      item->>'fonte',
      item->>'chave',
      item->>'titulo',
      item->>'resumo',
      item->>'texto',
      item->>'caminho',
      coalesce(item->'meta', '{}'::jsonb),
      case when item ? 'embedding' and jsonb_typeof(item->'embedding') = 'array'
           then (item->>'embedding')::extensions.vector(768) end,
      now()
    )
    on conflict (fonte, chave) do update set
      projeto = excluded.projeto, agente = excluded.agente, titulo = excluded.titulo, resumo = excluded.resumo,
      texto = excluded.texto, caminho = excluded.caminho, meta = excluded.meta,
      embedding = coalesce(excluded.embedding, painel.memoria.embedding), atualizado_em = now();
    n := n + 1;
  end loop;
  return jsonb_build_object('gravados', n);
end
$fn$;

-- Busca híbrida: p = {consulta, embedding:[…]?, projeto?, agente?, fonte?, k?}. 75% vetor + 25% palavras; o projeto
-- pedido e o 'geral' entram. Sem embedding, só palavras (ainda útil e grátis).
create or replace function painel.memoria_buscar(p jsonb) returns jsonb
language plpgsql security definer set search_path = painel, extensions, public as $fn$
declare
  v_consulta text := coalesce(p->>'consulta', '');
  v_emb extensions.vector(768) := case when jsonb_typeof(p->'embedding') = 'array' then (p->>'embedding')::extensions.vector(768) end;
  v_projeto text := nullif(p->>'projeto', '');
  v_agente text := nullif(p->>'agente', '');
  v_fonte text := nullif(p->>'fonte', '');
  v_k int := least(greatest(coalesce((p->>'k')::int, 8), 1), 30);
  v_q tsquery := websearch_to_tsquery('portuguese', v_consulta);
  resultado jsonb;
begin
  with candidatos as (
    select m.*,
           case when v_emb is not null and m.embedding is not null then 1 - (m.embedding <=> v_emb) else 0 end as sim,
           ts_rank_cd(m.tsv, v_q, 32) as rank
      from painel.memoria m
     where (v_projeto is null or m.projeto in (v_projeto, 'geral'))
       and (v_agente is null or m.agente in (v_agente, 'ambos'))
       and (v_fonte is null or m.fonte = v_fonte)
       and (v_emb is not null or m.tsv @@ v_q)
     order by case when v_emb is not null then m.embedding <=> v_emb end nulls last, ts_rank_cd(m.tsv, v_q, 32) desc
     limit 200
  )
  select coalesce(jsonb_agg(s.x order by s.pontos desc), '[]'::jsonb) into resultado
    from (
      select jsonb_build_object(
               'projeto', c.projeto, 'fonte', c.fonte, 'chave', c.chave, 'titulo', c.titulo, 'caminho', c.caminho,
               'resumo', c.resumo, 'trecho', left(c.texto, 1200), 'meta', c.meta,
               'pontos', round((0.75 * c.sim + 0.25 * least(c.rank * 4, 1))::numeric, 4)) as x,
             0.75 * c.sim + 0.25 * least(c.rank * 4, 1) as pontos
        from candidatos c
       order by 0.75 * c.sim + 0.25 * least(c.rank * 4, 1) desc
       limit v_k
    ) s(x, pontos);
  return resultado;
end
$fn$;

-- Índice da memória: por projeto e fonte, quantos pedaços e quando mudou (o agente vê o que existe antes de buscar).
create or replace function painel.memoria_indice(p jsonb default '{}'::jsonb) returns jsonb
language sql security definer set search_path = painel, public as $fn$
  select coalesce(jsonb_agg(jsonb_build_object('projeto', projeto, 'fonte', fonte, 'pedacos', n, 'atualizado_em', ult)
                            order by projeto, fonte), '[]'::jsonb)
    from (select projeto, fonte, count(*) as n, max(atualizado_em) as ult
            from painel.memoria
           where (nullif(p->>'projeto', '') is null or projeto = p->>'projeto')
           group by projeto, fonte) t;
$fn$;

revoke all on function painel.memoria_gravar(jsonb), painel.memoria_buscar(jsonb), painel.memoria_indice(jsonb) from public, anon, authenticated;
grant execute on function painel.memoria_gravar(jsonb), painel.memoria_buscar(jsonb), painel.memoria_indice(jsonb) to service_role;
