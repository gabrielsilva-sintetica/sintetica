-- Teste da migration do Edwin (20261030291000). Roda depois de todas as migrations, em banco local.
-- Uso: psql -v ON_ERROR_STOP=1 -f supabase/tests/edwin.sql   (falha = exceção)
set search_path = painel, public;

do $t$
declare r jsonb; v_id uuid; v_b uuid;
begin
  -- cria com contexto, recebe partes do áudio (sem repetir n) e soma a duração
  r := painel.upsert_project('{"slug":"edwin-proj","name":"Projeto do Edwin"}');
  r := painel.edwin_upsert('{"title":"Reunião com a FAENOL","origin":"cliente","context":{"projects":["edwin-proj"]},"text_md":"nota"}');
  v_id := (r->>'id')::uuid;
  assert r->>'action' = 'created' and r->>'status' = 'gravando', r::text;
  r := painel.edwin_upsert(jsonb_build_object('id', v_id, 'audio_part', jsonb_build_object('n', 1, 'url', 'https://x/1.webm', 'ms', 20000)));
  r := painel.edwin_upsert(jsonb_build_object('id', v_id, 'audio_part', jsonb_build_object('n', 0, 'url', 'https://x/0.webm', 'ms', 20000)));
  r := painel.edwin_upsert(jsonb_build_object('id', v_id, 'audio_part', jsonb_build_object('n', 1, 'url', 'https://x/1b.webm', 'ms', 15000)));
  r := painel.edwin_get(jsonb_build_object('id', v_id));
  assert (r->>'audio_count')::int = 2 and (r->>'audio_ms')::int = 35000 and r->'audio_parts'->0->>'n' = '0'
     and r->'audio_parts'->1->>'url' = 'https://x/1b.webm', 'partes em ordem e sem repetir: ' || (r->'audio_parts')::text;
  assert r->'projects'->0->>'name' = 'Projeto do Edwin', 'contexto legível';

  -- envio, etapa do Diretor, entrega da transcrição
  r := painel.edwin_upsert(jsonb_build_object('id', v_id, 'status', 'no_diretor', 'director', 'grok-task-giver', 'step', 'no_diretor', 'note', 'mandado'));
  r := painel.edwin_step(jsonb_build_object('id', v_id, 'step', 'transcrevendo', 'status', 'transcrevendo', 'by', 'grok-bot-x'));
  begin
    r := painel.edwin_deliver(jsonb_build_object('id', v_id));
    assert false, 'entrega sem transcrição devia falhar';
  exception when sqlstate '22023' then null;
  end;
  r := painel.edwin_deliver(jsonb_build_object('id', v_id, 'transcript_md', 'texto falado', 'by', 'grok-bot-x'));
  r := painel.edwin_get(jsonb_build_object('id', v_id));
  assert r->>'status' = 'transcrito' and r->>'transcript_md' = 'texto falado' and jsonb_array_length(r->'steps') = 4,
    'entregue: ' || (r->'steps')::text;

  -- blocos: tipo desconhecido vira nota, troca dos propostos, atualização
  r := painel.edwin_blocks_put(jsonb_build_object('request', v_id, 'summary_md', 'resumo', 'blocks', jsonb_build_array(
         jsonb_build_object('kind', 'tarefa', 'title', 'Fazer X', 'payload', jsonb_build_object('project', 'edwin-proj')),
         jsonb_build_object('kind', 'qualquer', 'title', 'Y'))));
  assert (r->>'inserted')::int = 2;
  r := painel.edwin_get(jsonb_build_object('id', v_id));
  assert r->>'status' = 'pronto' and r->'blocks'->1->>'kind' = 'nota' and r->>'summary_md' = 'resumo', r::text;
  v_b := (r->'blocks'->0->>'id')::uuid;
  r := painel.edwin_block_update(jsonb_build_object('id', v_b, 'status', 'feito', 'result', jsonb_build_object('task', 't1')));
  assert r->>'status' = 'feito' and r->'result'->>'task' = 't1';
  r := painel.edwin_blocks_put(jsonb_build_object('request', v_id, 'replace', true, 'blocks', jsonb_build_array(jsonb_build_object('kind', 'chat', 'title', 'Z'))));
  assert (select count(*) from painel.edwin_blocks where request_id = v_id) = 2, 'replace troca só os propostos';
  assert jsonb_array_length(painel.edwin_list('{}')->'items') >= 1 and painel.edwin_list('{}')->'items'->0->'transcript_md' is null,
    'lista sem a transcrição';

  -- cancelar (20261102010000): limpa o que guardou, mantém bloco feito, cancela a fila e fica cancelado
  r := painel.edwin_upsert('{"title":"Gravação de teste","text_md":"nota"}');
  v_id := (r->>'id')::uuid;
  r := painel.edwin_upsert(jsonb_build_object('id', v_id, 'audio_part', jsonb_build_object('n', 0,
         'url', 'https://x/storage/v1/object/public/anexos-vega/edwin/' || v_id || '/0000-ab.webm', 'ms', 20000)));
  r := painel.edwin_blocks_put(jsonb_build_object('request', v_id, 'blocks', jsonb_build_array(
         jsonb_build_object('kind', 'tarefa', 'title', 'A'), jsonb_build_object('kind', 'nota', 'title', 'B'))));
  v_b := (select id from painel.edwin_blocks where request_id = v_id and title = 'A');
  r := painel.edwin_block_update(jsonb_build_object('id', v_b, 'status', 'feito'));
  insert into painel.vps_pedidos (agente, titulo, prompt, ref) values ('edwin', 't', 'p', jsonb_build_object('edwin_request', v_id));
  r := painel.edwin_cancel(jsonb_build_object('id', v_id, 'by', 'gabriel'));
  assert r->>'status' = 'cancelado' and r->'paths'->>0 = 'edwin/' || v_id || '/0000-ab.webm'
     and (r->>'blocos_apagados')::int = 1 and (r->>'fila_cancelada')::int = 1, 'cancelar: ' || r::text;
  r := painel.edwin_get(jsonb_build_object('id', v_id));
  assert r->>'status' = 'cancelado' and r->>'text_md' is null and (r->>'audio_count')::int = 0 and (r->>'audio_ms')::int = 0
     and jsonb_array_length(r->'blocks') = 1 and r->'steps'-> -1 ->>'step' = 'cancelado', 'limpo: ' || r::text;
  assert (select estado from painel.vps_pedidos where ref->>'edwin_request' = v_id::text) = 'erro', 'fila cancelada';
  r := painel.edwin_deliver(jsonb_build_object('id', v_id, 'transcript_md', 'atrasada'));
  assert r->>'status' = 'cancelado', 'entrega atrasada não reabre: ' || r::text;
  r := painel.edwin_cancel(jsonb_build_object('id', v_id));
  assert r->>'status' = 'cancelado' and jsonb_array_length(r->'paths') = 0, 'cancelar de novo é inofensivo';
  delete from painel.vps_pedidos where ref->>'edwin_request' = v_id::text;
  delete from painel.edwin_requests where id = v_id;

  delete from painel.edwin_requests where id = v_id;
  delete from painel.projects where slug = 'edwin-proj';
  raise notice 'edwin.sql: tudo certo';
end $t$;
