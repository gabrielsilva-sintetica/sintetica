-- Memória: a busca por palavra também acha nome de arquivo e de componente (SubagenteCard, ChatMessageItem, galaxia.ts).
-- O dicionário português não quebra caminhos; caminho e chave entram também pelo 'simple', com / . _ # : - virando espaço,
-- e a consulta procura nos dois dicionários.

alter table painel.memoria drop column if exists tsv;
alter table painel.memoria add column tsv tsvector generated always as (
  setweight(to_tsvector('simple', regexp_replace(coalesce(caminho, '') || ' ' || chave, '[/._#:-]+', ' ', 'g')), 'A') ||
  setweight(to_tsvector('portuguese', coalesce(titulo, '')), 'A') ||
  setweight(to_tsvector('portuguese', coalesce(resumo, '')), 'B') ||
  setweight(to_tsvector('portuguese', texto), 'C')) stored;
create index if not exists memoria_tsv_gin on painel.memoria using gin (tsv);

create or replace function painel.memoria_buscar(p jsonb) returns jsonb
language plpgsql security definer set search_path = painel, extensions, public as $fn$
declare
  v_consulta text := coalesce(p->>'consulta', '');
  v_emb extensions.vector(768) := case when jsonb_typeof(p->'embedding') = 'array' then (p->>'embedding')::extensions.vector(768) end;
  v_projeto text := nullif(p->>'projeto', '');
  v_agente text := nullif(p->>'agente', '');
  v_fonte text := nullif(p->>'fonte', '');
  v_k int := least(greatest(coalesce((p->>'k')::int, 8), 1), 30);
  -- português (palavras, radicais) ou simples (nomes de arquivo e componente, em minúsculas)
  v_q tsquery := websearch_to_tsquery('portuguese', v_consulta) || websearch_to_tsquery('simple', regexp_replace(v_consulta, '[/._#:-]+', ' ', 'g'));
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

revoke all on function painel.memoria_buscar(jsonb) from public, anon, authenticated;
grant execute on function painel.memoria_buscar(jsonb) to service_role;
