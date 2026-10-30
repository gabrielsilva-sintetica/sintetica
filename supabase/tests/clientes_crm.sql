-- Teste da migration de clientes, CRM e rotinas (20261028260000). Roda depois de todas as migrations, em banco local.
-- Uso: psql -v ON_ERROR_STOP=1 -f supabase/tests/clientes_crm.sql   (falha = exceção)
set search_path = painel, public;

do $t$
declare r jsonb; v_deal uuid; v_deal2 uuid; v_act uuid; v_n int;
begin
  -- cliente: cria pelo nome, atualiza só o enviado, liga projeto
  r := painel.upsert_project('{"slug":"teste-cli-proj","name":"Projeto do cliente","kind":"client"}');
  r := painel.upsert_client('{"name":"Ácme Teste","status":"active","segment":"varejo","repos":["org/repo","org/repo"],"projects":["teste-cli-proj"]}');
  assert r->>'slug' = 'acme-teste' and r->>'action' = 'created', 'cliente criado pelo nome: ' || r::text;
  r := painel.upsert_client('{"slug":"acme-teste","summary":"resumo","synced":true,"drive_synced_at":"now"}');
  assert r->>'action' = 'updated';
  select count(*) into v_n from painel.clients where slug = 'acme-teste' and segment = 'varejo' and summary = 'resumo'
     and vega_synced_at is not null and drive_synced_at is not null and repos = '{org/repo}';
  assert v_n = 1, 'campos preservados e repos sem repetição';
  assert (select client_id from painel.projects where slug = 'teste-cli-proj') = (select id from painel.clients where slug = 'acme-teste'),
    'projeto ligado ao cliente';

  -- tarefa do projeto aparece no cartão
  r := painel.upsert_task('{"project":"teste-cli-proj","slug":"t1","title":"Tarefa 1","status":"done"}');
  r := painel.upsert_task('{"project":"teste-cli-proj","slug":"t2","title":"Tarefa 2","status":"running","progress":50}');
  r := painel.list_clients('{}');
  assert jsonb_array_length(r->'items') >= 1;
  assert (r->'items'->0->'tasks'->>'total')::int = 2 and (r->'items'->0->'tasks'->>'progress')::int = 75,
    'contagem e progresso das tarefas: ' || (r->'items'->0->'tasks')::text;

  -- CRM: cria em inbound no fim da coluna, move, fecha (ganho promove prospect)
  r := painel.upsert_client('{"slug":"lead-teste","name":"Lead Teste"}');
  assert (select status from painel.clients where slug = 'lead-teste') = 'prospect';
  r := painel.upsert_crm_deal('{"client":"lead-teste","title":"Agente conversacional","temperature":"warm","ticket_cents":1500000}');
  v_deal := (r->>'id')::uuid;
  assert r->>'stage' = 'inbound' and r->>'outcome' = 'open';
  r := painel.upsert_crm_deal('{"client":"acme-teste","title":"Painel","priority":1}');
  v_deal2 := (r->>'id')::uuid;
  assert (select position from painel.crm_deals where id = v_deal2) > (select position from painel.crm_deals where id = v_deal),
    'novo negócio vai para o fim da coluna';
  r := painel.move_crm_deal(jsonb_build_object('id', v_deal2, 'stage', 'inbound', 'index', 0));
  assert (select position from painel.crm_deals where id = v_deal2) = 0 and (select position from painel.crm_deals where id = v_deal) = 1,
    'move para o topo renumera a coluna';
  r := painel.move_crm_deal(jsonb_build_object('id', v_deal, 'stage', 'proposal'));
  assert r->>'stage' = 'proposal' and r->>'outcome' = 'open';
  r := painel.move_crm_deal(jsonb_build_object('id', v_deal, 'stage', 'closed'));
  assert r->>'outcome' = 'won', 'fechar sem outcome = ganho';
  assert (select status from painel.clients where slug = 'lead-teste') = 'active', 'ganho promove o cliente';
  assert (select closed_at from painel.crm_deals where id = v_deal) is not null;
  r := painel.upsert_crm_deal(jsonb_build_object('id', v_deal, 'stage', 'follow_up'));
  assert r->>'outcome' = 'open' and (select closed_at from painel.crm_deals where id = v_deal) is null, 'sair de closed reabre';
  r := painel.upsert_crm_deal(jsonb_build_object('id', v_deal, 'outcome', 'lost'));
  assert r->>'stage' = 'closed' and r->>'outcome' = 'lost', 'outcome lost fecha';
  r := painel.upsert_crm_deal('{"client":"lead-teste","title":"Agente conversacional","next_step":"ligar","next_step_at":"2026-11-03T10:00:00-03:00"}');
  assert r->>'action' = 'updated' and r->>'id' = v_deal::text, 'mesmo título = mesmo negócio';
  begin
    r := painel.upsert_crm_deal('{"client":"lead-teste","title":"x","temperature":"fervendo"}');
    assert false, 'temperatura inválida devia falhar';
  exception when sqlstate '22023' then null;
  end;
  begin
    r := painel.upsert_crm_deal('{"client":"nao-existe","title":"x"}');
    assert false, 'cliente inexistente devia falhar';
  exception when sqlstate 'PT404' then null;
  end;
  r := painel.list_crm('{}');
  assert jsonb_array_length(r->'deals') = 2 and (r->'stages'->'closed'->>'count')::int = 1, 'list_crm: ' || (r->'stages')::text;

  -- atividades: tarefa com prazo, idempotência por key, feita, apagada
  r := painel.upsert_client_activity(jsonb_build_object('client', 'lead-teste', 'kind', 'task', 'title', 'Mandar proposta',
         'due_at', '2026-11-01T12:00:00Z', 'deal_id', v_deal));
  v_act := (r->>'id')::uuid;
  r := painel.upsert_client_activity('{"client":"lead-teste","kind":"drive","key":"drive:abc:1","title":"Ata 1"}');
  r := painel.upsert_client_activity('{"client":"lead-teste","kind":"drive","key":"drive:abc:1","title":"Ata 1 (relida)","body_md":"x"}');
  assert r->>'action' = 'updated', 'mesma key atualiza';
  assert (select count(*) from painel.client_activities a join painel.clients c on c.id = a.client_id where c.slug = 'lead-teste') = 2;
  r := painel.list_crm('{}');
  assert (select (d->>'open_tasks')::int from jsonb_array_elements(r->'deals') d where d->>'id' = v_deal::text) = 1;
  r := painel.upsert_client_activity(jsonb_build_object('id', v_act, 'done', true));
  assert (select done_at from painel.client_activities where id = v_act) is not null;
  r := painel.upsert_client_activity(jsonb_build_object('id', v_act, 'deleted', true));
  r := painel.get_client('{"slug":"lead-teste"}');
  assert jsonb_array_length(r->'activities') = 1 and jsonb_array_length(r->'deals') = 1, 'get_client: ' || jsonb_array_length(r->'activities')::text;
  r := painel.get_client('{"slug":"acme-teste"}');
  assert jsonb_array_length(r->'task_list') = 2 and jsonb_array_length(r->'projects') = 1;

  -- rotinas: as duas iniciais com próxima execução; cria, muda horário
  assert (select count(*) from painel.vega_routines where slug in ('clientes-diario','crm-semanal') and next_run_at > now()) = 2,
    'rotinas iniciais agendadas';
  r := painel.upsert_vega_routine('{"slug":"teste-rotina","title":"Rotina: teste","description":"teste","prompt":"oi","cadence":"weekly","at_time":"06:15","weekday":3}');
  assert extract(dow from (r->>'next_run_at')::timestamptz at time zone 'America/Sao_Paulo') = 3;
  r := painel.upsert_vega_routine('{"slug":"teste-rotina","cadence":"hourly","at_time":"00:20"}');
  assert extract(minute from (r->>'next_run_at')::timestamptz) = 20 and (r->>'next_run_at')::timestamptz <= now() + interval '1 hour';
  assert jsonb_array_length(painel.list_vega_routines('{}')->'items') = 5;

  -- campos do cadastro (20261030241500): gravados, normalizados sem recusar, preservados, filtrados
  r := painel.upsert_client('{"slug":"acme-teste","legal_name":"Acme Comércio Ltda","cnpj":"12.345.678/0001-90 ou x",
         "city":"Nova Lima","region":"Vila da Serra",
         "size":{"employees":{"value":"cerca de 40","source":"https://linkedin.com/acme"},"units":"3 lojas","revenue":null,"lixo":1},
         "competitors":[{"name":"Rival","url":"https://rival.com"},"Outro rival"],
         "tools":["Dito","RD Station, Asaas","dito"],"sources":["https://acme.com",{"label":"Notícia","url":"https://n.com/a"}],
         "researched_at":"now"}');
  select count(*) into v_n from painel.clients where slug = 'acme-teste' and legal_name = 'Acme Comércio Ltda'
     and cnpj = '12.345.678/0001-90 ou x' and city = 'Nova Lima' and researched_at is not null
     and size = '{"employees":{"value":"cerca de 40","source":"https://linkedin.com/acme"},"units":{"value":"3 lojas"}}'::jsonb
     and competitors = '[{"name":"Rival","url":"https://rival.com"},{"name":"Outro rival"}]'::jsonb
     and tools = '{Dito,"RD Station",Asaas}' and jsonb_array_length(sources) = 2 and sources->0 = '{"url":"https://acme.com"}'::jsonb;
  assert v_n = 1, 'campos novos gravados e normalizados: ' || (select to_jsonb(c) - 'context_md' from painel.clients c where slug = 'acme-teste')::text;
  r := painel.upsert_client('{"slug":"acme-teste","summary":"outro"}');
  assert (select city from painel.clients where slug = 'acme-teste') = 'Nova Lima', 'campo novo preservado quando não vem';
  r := painel.upsert_client('{"slug":"acme-teste","competitors":"https://so-um.com","tools":"Omnibees"}');
  assert (select competitors from painel.clients where slug = 'acme-teste') = '[{"url":"https://so-um.com"}]'::jsonb
     and (select tools from painel.clients where slug = 'acme-teste') = '{Omnibees}', 'texto solto vira lista';
  assert jsonb_array_length(painel.list_clients('{"city":"nova lima"}')->'items') = 1, 'filtro por cidade';
  assert jsonb_array_length(painel.list_clients('{"tool":"omnibees"}')->'items') = 1, 'filtro por ferramenta';
  assert jsonb_array_length(painel.list_clients('{"city":"Recife"}')->'items') = 0, 'cidade sem cliente';
  assert painel.get_client('{"slug":"acme-teste"}')->>'legal_name' = 'Acme Comércio Ltda', 'get_client traz os campos';
  r := painel.upsert_crm_deal('{"client":"acme-teste","title":"Painel","ticket_ref_min_cents":200000,"ticket_ref_max_cents":400000,
         "decision_maker":"Fulana (sócia)"}');
  r := painel.list_crm('{"city":"Nova Lima"}');
  assert jsonb_array_length(r->'deals') = 1 and r->'deals'->0->>'decision_maker' = 'Fulana (sócia)'
     and (r->'deals'->0->>'ticket_ref_max_cents')::int = 400000 and r->'deals'->0->'client'->>'city' = 'Nova Lima',
    'list_crm com campos e filtro: ' || r::text;
  assert (r->'stages'->'inbound'->>'ticket_ref_min_cents')::int = 200000 and (r->'stages'->'inbound'->>'ticket_ref_max_cents')::int = 400000,
    'soma do potencial por etapa: ' || (r->'stages')::text;
  assert jsonb_array_length(painel.list_crm('{"tool":"Dito"}')->'deals') = 0, 'filtro de ferramenta no CRM';
  assert (painel.list_clients('{"slug":"acme-teste","q":"acme"}')->'items'->0->'deal'->>'decision_maker') = 'Fulana (sócia)',
    'cartão traz quem decide';
  begin
    r := painel.upsert_crm_deal('{"client":"acme-teste","title":"Painel","ticket_ref_min_cents":"muito"}');
    assert false, 'ticket de referência em texto devia falhar';
  exception when sqlstate '22023' then null;
  end;
  assert (select prompt from painel.vega_routines where slug = 'clientes-diario') like '%researched_at%', 'rotina diária relê as fontes';

  -- radar do CRM e rotinas novas (20261030281500)
  r := painel.upsert_client_activity('{"client":"acme-teste","kind":"task","title":"Vencida","due_at":"2020-01-01T12:00:00Z"}');
  r := painel.list_crm('{"client":"acme-teste"}');
  assert (r->'deals'->0->>'overdue_tasks')::int = 1 and r->'deals'->0->>'last_activity_at' is not null, 'radar: ' || r::text;
  assert (select count(*) from painel.vega_routines where slug in ('crm-follow-up','crm-noticias') and next_run_at > now()) = 2,
    'rotinas novas do CRM agendadas';

  -- limpeza
  delete from painel.vega_routines where slug = 'teste-rotina';
  delete from painel.tasks where project_id = (select id from painel.projects where slug = 'teste-cli-proj');
  delete from painel.clients where slug in ('acme-teste', 'lead-teste');
  delete from painel.projects where slug = 'teste-cli-proj';
  raise notice 'clientes_crm.sql: tudo certo';
end $t$;
