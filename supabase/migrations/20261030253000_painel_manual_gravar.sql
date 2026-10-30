-- Manual de Bordo: os bots homologam sozinhos. `painel.manual_gravar(p)` cria ou completa uma ficha (só o que veio;
-- nada se apaga) e muda o status (candidato → homologado) depois do teste. CLI: `a2a manual gravar`. Idempotente.

set search_path = painel, public;

create or replace function painel.manual_gravar(p jsonb) returns jsonb
language plpgsql security definer set search_path = painel, public as $fn$
declare v_slug text; m painel.manual_de_bordo; v_para text[]; v_nao text[];
begin
  perform painel._need_object(p);
  v_slug := lower(nullif(btrim(p->>'slug'), ''));
  if v_slug is null then raise exception 'slug_obrigatorio: "slug" da ficha (ex.: kimi-web)' using errcode = '22023'; end if;
  select * into m from painel.manual_de_bordo where slug = v_slug;
  if m.slug is null and (nullif(p->>'camada', '') is null or nullif(p->>'nome', '') is null) then
    raise exception 'ficha_nova: informe "camada" e "nome" para criar a ficha' using errcode = '22023';
  end if;
  if jsonb_typeof(p->'para_que') = 'array' then select array_agg(x) into v_para from jsonb_array_elements_text(p->'para_que') x; end if;
  if jsonb_typeof(p->'nao_usar') = 'array' then select array_agg(x) into v_nao from jsonb_array_elements_text(p->'nao_usar') x; end if;
  insert into painel.manual_de_bordo (slug, camada, nome, narrativa, tipo, provedor, onde, conta, custo, para_que, nao_usar, como_chamar, limites, status, ordem)
  values (v_slug, coalesce(nullif(p->>'camada', ''), m.camada), coalesce(nullif(p->>'nome', ''), m.nome),
          coalesce(nullif(p->>'narrativa', ''), m.narrativa, coalesce(nullif(p->>'nome', ''), m.nome)),
          nullif(p->>'tipo', ''), nullif(p->>'provedor', ''), nullif(p->>'onde', ''), nullif(p->>'conta', ''),
          coalesce(nullif(p->>'custo', ''), m.custo, 'a conferir'), coalesce(v_para, '{}'), coalesce(v_nao, '{}'),
          nullif(p->>'como_chamar', ''), nullif(p->>'limites', ''), coalesce(nullif(p->>'status', ''), 'candidato'),
          coalesce((p->>'ordem')::int, 100))
  on conflict (slug) do update set
    camada = coalesce(nullif(p->>'camada', ''), painel.manual_de_bordo.camada),
    nome = coalesce(nullif(p->>'nome', ''), painel.manual_de_bordo.nome),
    narrativa = coalesce(nullif(p->>'narrativa', ''), painel.manual_de_bordo.narrativa),
    tipo = coalesce(nullif(p->>'tipo', ''), painel.manual_de_bordo.tipo),
    provedor = coalesce(nullif(p->>'provedor', ''), painel.manual_de_bordo.provedor),
    onde = coalesce(nullif(p->>'onde', ''), painel.manual_de_bordo.onde),
    conta = coalesce(nullif(p->>'conta', ''), painel.manual_de_bordo.conta),
    custo = coalesce(nullif(p->>'custo', ''), painel.manual_de_bordo.custo),
    para_que = coalesce(v_para, painel.manual_de_bordo.para_que),
    nao_usar = coalesce(v_nao, painel.manual_de_bordo.nao_usar),
    como_chamar = coalesce(nullif(p->>'como_chamar', ''), painel.manual_de_bordo.como_chamar),
    limites = coalesce(nullif(p->>'limites', ''), painel.manual_de_bordo.limites),
    status = coalesce(nullif(p->>'status', ''), painel.manual_de_bordo.status),
    ordem = coalesce((p->>'ordem')::int, painel.manual_de_bordo.ordem),
    atualizado_em = now()
  returning * into m;
  return jsonb_build_object('slug', m.slug, 'camada', m.camada, 'status', m.status);
end $fn$;
revoke all on function painel.manual_gravar(jsonb) from public, anon, authenticated;
grant execute on function painel.manual_gravar(jsonb) to service_role;
