-- Ouvinte da fila do Grok (pedido do Gabriel, 2026-10-30: tarefas do Vega chegando na hora à máquina do Grok, em vez
-- de esperar a rotina de 5 minutos). O ouvinte (`a2a ouvinte`, sempre ligado na máquina) espia a fila a cada poucos
-- segundos e acorda o bot dono do comando. Espiar NÃO entrega: o comando continua `pending` e o bot o pega com o
-- `a2a comandos` de sempre (pull_commands), com o próprio cursor.

create or replace function painel.peek_commands(p jsonb default '{}'::jsonb)
returns jsonb
language sql stable security definer set search_path = painel, public as $$
  -- p.after_seq: só comandos depois deste seq; p.agents: lista de slugs (vazio = todos os Grok Bots ativos)
  select coalesce(jsonb_agg(jsonb_build_object(
           'id', c.id, 'seq', c.seq, 'created_at', c.created_at, 'kind', c.kind,
           'agent', a.slug, 'agent_name', a.display_name, 'agent_ref', a.external_ref, 'role', a.role,
           'intent', c.payload->>'intent',
           'resumo', left(coalesce(c.payload->>'text', c.payload->>'summary', ''), 280),
           'thread_id', coalesce(c.thread_id::text, c.payload->'reply_to'->>'thread_id')
         ) order by c.seq), '[]'::jsonb)
  from (
    select * from painel.commands
    where status = 'pending'
      and seq > coalesce((p->>'after_seq')::bigint, 0)
      and (expires_at is null or expires_at > now())
    order by seq
    limit least(greatest(coalesce((p->>'limit')::int, 50), 1), 200)
  ) c
  join painel.agents a on a.id = c.target_agent_id
  where a.retired_at is null
    and (case
           when jsonb_typeof(p->'agents') = 'array' and jsonb_array_length(p->'agents') > 0
             then a.slug in (select jsonb_array_elements_text(p->'agents'))
           else a.kind = 'grok_bot'
         end);
$$;

revoke all on function painel.peek_commands(jsonb) from public, anon, authenticated;
grant execute on function painel.peek_commands(jsonb) to service_role;
