-- peek_commands (o que o ouvinte da fila espia) não enxergava comando novo (03/11/2026, teste ponta a ponta do ouvinte).
-- A versão de 30/10 aplicava `limit 50` ANTES de juntar com os bots e de filtrar por `agents`, ordenando do mais antigo ao mais novo:
-- com 57 comandos parados dos bots do grupo principal (conta grok-1 sem créditos, nunca confirmados) mais os de bots aposentados, os 50
-- primeiros eram só velhos e o comando novo de qualquer bot (seq 400, por exemplo) nunca aparecia. Provado em produção: o peek devolvia
-- 33 comandos com o maior seq 350, enquanto havia pendentes até o seq 390.
-- Agora o filtro (pendente, dentro do prazo, bot ativo, lista de agentes) vem primeiro e o limite pega os MAIS NOVOS; a resposta continua
-- ordenada do mais antigo ao mais novo e com os mesmos campos. Nada muda para quem passa `after_seq`, `agents` ou `limit`.
-- A `peek_commands` do ouvinte é o embrulho da migration 20261101060000 (acrescenta o aviso do método) sobre a `_peek_commands_base`;
-- o conserto é na base, e o embrulho continua como está.
create or replace function painel._peek_commands_base(p jsonb default '{}'::jsonb)
returns jsonb
language sql stable security definer set search_path = painel, public as $$
  -- p.after_seq: só comandos depois deste seq; p.agents: lista de slugs (vazio = todos os Grok Bots ativos); p.limit: até 200
  select coalesce(jsonb_agg(x.o order by x.seq), '[]'::jsonb)
  from (
    select c.seq,
           jsonb_build_object(
             'id', c.id, 'seq', c.seq, 'created_at', c.created_at, 'kind', c.kind,
             'agent', a.slug, 'agent_name', a.display_name, 'agent_ref', a.external_ref, 'role', a.role,
             'intent', c.payload->>'intent',
             'resumo', left(coalesce(c.payload->>'text', c.payload->>'summary', ''), 280),
             'thread_id', coalesce(c.thread_id::text, c.payload->'reply_to'->>'thread_id')
           ) as o
      from painel.commands c
      join painel.agents a on a.id = c.target_agent_id
     where c.status = 'pending'
       and c.seq > coalesce((p->>'after_seq')::bigint, 0)
       and (c.expires_at is null or c.expires_at > now())
       and a.retired_at is null
       and (case
              when jsonb_typeof(p->'agents') = 'array' and jsonb_array_length(p->'agents') > 0
                then a.slug in (select jsonb_array_elements_text(p->'agents'))
              else a.kind = 'grok_bot'
            end)
     order by c.seq desc
     limit least(greatest(coalesce((p->>'limit')::int, 50), 1), 200)
  ) x;
$$;

revoke all on function painel._peek_commands_base(jsonb) from public, anon, authenticated, service_role;
