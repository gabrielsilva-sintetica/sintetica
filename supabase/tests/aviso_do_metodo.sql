-- Teste do aviso do método (migration 20261101060000). Rodar: psql -f supabase/tests/aviso_do_metodo.sql
do $t$
declare v jsonb; a uuid;
begin
  v := painel.aviso_do_metodo('{}'::jsonb);
  assert v->>'texto' like 'MÉTODO DO GABRIEL%', 'texto ativo ausente';
  assert (painel.aviso_do_metodo('{"completo":true}'::jsonb)->>'regras_06') like '%regras do Gabriel%', 'regras 06 ausentes';
  v := painel.peek_commands('{}'::jsonb);
  assert jsonb_typeof(v) = 'array', 'peek_commands deixou de ser lista';
  v := painel.list_manual_de_bordo('{}'::jsonb);
  assert v ? 'aviso_do_metodo', 'manual de bordo sem aviso';
  v := painel.list_agent_messages('{}'::jsonb);
  assert jsonb_typeof(v) in ('array', 'object'), 'list_agent_messages mudou de forma';
  assert jsonb_typeof(v) = 'array' or v ? 'aviso_do_metodo', 'mensagens sem aviso';
  v := painel._com_aviso('[{"a":1}]'::jsonb);
  assert v->0 ? 'aviso_do_metodo', 'lista sem aviso por item';
  assert painel._com_aviso('[]'::jsonb) = '[]'::jsonb, 'lista vazia mudou';
end $t$;
select 'aviso_do_metodo: ok' as resultado;
