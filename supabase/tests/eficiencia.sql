-- Teste da migration do método de eficiência (20261030300000). Roda depois de todas as migrations, em banco local.
-- Uso: psql -v ON_ERROR_STOP=1 -f supabase/tests/eficiencia.sql   (falha = exceção). SÓ em banco local descartável: mexe nos clientes do seed.
set search_path = painel, public;

do $t$
declare r jsonb; v_n int; v_cli uuid; v_deal uuid;
begin
  -- 1. índice do Drive: grava, regrava (idempotente), detecta alteração e marca removido só em lista completa
  r := painel.upsert_client('{"name":"Cliente Drive Teste","status":"active","slug":"drive-teste"}');
  update painel.clients set drive_folder_id = 'RAIZ1', drive_synced_at = '2026-10-01T00:00:00Z' where slug = 'drive-teste';
  select id into v_cli from painel.clients where slug = 'drive-teste';

  r := painel.drive_indexar('{"raiz_id":"RAIZ1","itens":[
    {"id":"f1","name":"Contrato.docx","type":"file","mime_type":"application/vnd.google-apps.document","size":1200,"modified_at":"2026-10-20T10:00:00Z","parent":"RAIZ1"},
    {"id":"f2","name":"Antigo.txt","type":"file","modified_at":"2026-09-01T10:00:00Z","parent":"RAIZ1"},
    {"id":"p1","name":"05 Agentes","type":"folder","modified_at":"2026-10-22T10:00:00Z","parent":"RAIZ1"}]}');
  assert (r->>'novos')::int = 3 and (r->>'alterados')::int = 0 and (r->>'cliente_id')::uuid = v_cli, 'primeira indexação: ' || r::text;
  r := painel.drive_indexar('{"raiz_id":"RAIZ1","itens":[
    {"id":"f1","name":"Contrato.docx","type":"file","modified_at":"2026-10-20T10:00:00Z","parent":"RAIZ1"},
    {"id":"f2","name":"Antigo.txt","type":"file","modified_at":"2026-10-25T10:00:00Z","parent":"RAIZ1"}]}');
  assert (r->>'novos')::int = 0 and (r->>'alterados')::int = 1 and (r->>'removidos')::int = 0, 'regravação detecta só o alterado: ' || r::text;
  select count(*) into v_n from painel.drive_arquivos where raiz_id = 'RAIZ1';
  assert v_n = 3, 'lista parcial não remove nada';
  r := painel.drive_indexar('{"raiz_id":"RAIZ1","completa":true,"itens":[{"id":"f1","name":"Contrato.docx","type":"file","modified_at":"2026-10-20T10:00:00Z"}]}');
  assert (r->>'removidos')::int = 2, 'lista completa marca o que sumiu: ' || r::text;
  r := painel.drive_indexar('{"raiz_id":"RAIZ1","itens":[{"id":"f2","name":"Antigo.txt","type":"file","modified_at":"2026-10-25T10:00:00Z"}]}');
  assert (select removido_em from painel.drive_arquivos where id = 'f2') is null, 'item que volta deixa de estar removido';

  -- mudanças desde a última leitura do cliente (drive_synced_at = 01/10): f1 e f2 (pasta não conta)
  r := painel.drive_mudancas('{"cliente":"drive-teste"}');
  assert jsonb_array_length(r) = 1 and (r->0->>'n')::int = 2, 'dois arquivos novos desde a leitura: ' || r::text;
  r := painel.drive_mudancas('{"cliente":"drive-teste","desde":"2026-10-24T00:00:00Z"}');
  assert (r->0->>'n')::int = 1, 'desde explícito: ' || r::text;
  update painel.clients set drive_synced_at = '2026-11-01T00:00:00Z' where id = v_cli;
  assert painel.drive_mudancas('{"cliente":"drive-teste"}') = '[]'::jsonb, 'depois da leitura não há mudança';

  -- 2. pré-checagem: sem precheck roda; clientes-diario pula sem mudança e roda com mudança ou com o piso vencido
  assert painel.rotina_precheck('nao-existe')->>'rodar' = 'true';
  assert (select precheck from painel.vega_routines where slug = 'clientes-diario'), 'clientes-diario com precheck pela migration';
  assert (select forcar_a_cada_dias from painel.vega_routines where slug = 'clientes-diario') = 3;
  -- os clientes reais do seed não têm Drive; deixa só o de teste com pasta
  update painel.clients set drive_folder_id = null where slug <> 'drive-teste';
  update painel.vega_routines set ultima_ia_em = now() where slug = 'clientes-diario';
  r := painel.rotina_precheck('clientes-diario');
  assert r->>'rodar' = 'false' and r->>'motivo' = 'sem_mudanca_no_drive', 'sem mudança, não roda: ' || r::text;
  update painel.clients set drive_synced_at = '2026-10-01T00:00:00Z' where id = v_cli;
  r := painel.rotina_precheck('clientes-diario');
  assert r->>'rodar' = 'true' and r->>'motivo' = 'drive_mudou' and (r->>'arquivos')::int = 2, 'mudança no Drive roda: ' || r::text;
  update painel.clients set drive_synced_at = '2026-11-01T00:00:00Z' where id = v_cli;
  update painel.vega_routines set ultima_ia_em = now() - interval '4 days' where slug = 'clientes-diario';
  r := painel.rotina_precheck('clientes-diario');
  assert r->>'rodar' = 'true' and r->>'motivo' = 'piso_de_dias', 'piso de dias roda: ' || r::text;
  update painel.vega_routines set ultima_ia_em = now() where slug = 'clientes-diario';
  delete from painel.drive_arquivos where cliente_id = v_cli;
  r := painel.rotina_precheck('clientes-diario');
  assert r->>'rodar' = 'true' and r->>'motivo' = 'drive_nao_indexado', 'pasta nunca indexada roda por segurança: ' || r::text;
  assert (select ultimo_precheck->>'motivo' from painel.vega_routines where slug = 'clientes-diario') = 'drive_nao_indexado', 'resultado fica na rotina';

  -- crm-follow-up: esteira em dia pula; negócio com tarefa vencida roda
  update painel.crm_deals set archived_at = now() where archived_at is null;
  r := painel.rotina_precheck('crm-follow-up');
  assert r->>'rodar' = 'false' and r->>'motivo' = 'esteira_em_dia', 'sem negócio aberto: ' || r::text;
  r := painel.upsert_crm_deal('{"client":"drive-teste","title":"Negócio teste"}');
  v_deal := (r->>'id')::uuid;
  r := painel.rotina_precheck('crm-follow-up');
  assert r->>'rodar' = 'false', 'negócio recém-criado não precisa de follow-up: ' || r::text;
  r := painel.upsert_client_activity('{"client":"drive-teste","kind":"task","title":"Vencida","due_at":"2020-01-01T12:00:00Z"}');
  r := painel.rotina_precheck('crm-follow-up');
  assert r->>'rodar' = 'true' and (r->>'negocios')::int = 1, 'tarefa vencida roda: ' || r::text;

  -- 3. relatório de custo
  insert into painel.llm_usage (layer, model, input_tokens, output_tokens, cache_write_tokens, cache_read_tokens, cost_usd, request_id, purpose)
  values ('manager', 'claude-sonnet-5-5', 10, 20, 200000, 0, 0.84, 'eficiencia-teste-1', 'chat'),
         ('manager', 'claude-sonnet-5-5', 10, 20, 400, 200000, 0.04, 'eficiencia-teste-2', 'chat');
  r := painel.eficiencia_relatorio(1);
  assert (r->'total'->>'frias')::int >= 1 and (r->'total'->>'chamadas')::int >= 2, 'relatório conta frias: ' || (r->'total')::text;
  assert jsonb_typeof(r->'por_dia') = 'array' and jsonb_typeof(r->'conversas') = 'array' and jsonb_typeof(r->'por_modelo') = 'array';

  -- 4. varredura de saúde: acha o que está preso e registra
  insert into painel.agents (slug, kind, display_name, status, last_seen_at, camada)
  values ('agente-preso-teste', 'gpt', 'Agente preso teste', 'busy', now() - interval '5 hours', 'worker');
  r := painel.saude_varredura();
  assert jsonb_typeof(r->'achados') = 'array' and (r->'resumo'->>'aviso')::int >= 1, 'varredura acha agente preso: ' || (r->'resumo')::text;
  assert exists (select 1 from jsonb_array_elements(r->'achados') a where a->>'check' = 'agente_preso' and a->>'alvo' = 'Agente preso teste');
  assert exists (select 1 from jsonb_array_elements(r->'achados') a where a->>'check' = 'custo_do_dia');
  r := painel.saude_registrar('{"origem":"manual"}');
  assert (r->>'id')::bigint > 0, 'registro da varredura: ' || r::text;
  r := painel.saude_registrar('{"origem":"spider","resumo":{"aviso":1},"achados":[{"check":"x","gravidade":"aviso"}]}');
  assert (select origem from painel.saude_checks order by id desc limit 1) = 'spider', 'achados vindos de fora são gravados';

  -- consertos: o agente preso volta a offline; ação desconhecida falha
  r := painel.saude_consertar('{"acao":"marcar_offline"}');
  assert (r->>'alteradas')::int >= 1 and (select status from painel.agents where slug = 'agente-preso-teste') = 'offline', 'marcar_offline: ' || r::text;
  update painel.vega_routines set last_status = 'running', last_run_at = now() - interval '3 hours' where slug = 'crm-noticias';
  r := painel.saude_consertar('{"acao":"destravar_rotina"}');
  assert (r->>'alteradas')::int = 1 and (select last_status from painel.vega_routines where slug = 'crm-noticias') = 'error', 'destravar_rotina: ' || r::text;
  r := painel.saude_consertar('{"acao":"encerrar_execucao_parada"}');
  assert (r->>'alteradas')::int >= 0;
  begin
    perform painel.saude_consertar('{"acao":"apagar_tudo"}');
    assert false, 'ação desconhecida devia falhar';
  exception when sqlstate '22023' then null; end;
  update painel.vega_routines set last_status = null, last_error = null where slug = 'crm-noticias';

  -- 5. teia do Spider: nós com saúde, fios e estado; ficha do Manual de Bordo como candidato
  insert into painel.agents (slug, kind, display_name, status, last_seen_at, camada)
  values ('agente-filho-teste', 'gpt', 'Agente filho teste', 'idle', now(), 'worker');
  update painel.agents set parent_agent_id = (select id from painel.agents where slug = 'agente-preso-teste') where slug = 'agente-filho-teste';
  r := painel.spider_teia(24);
  assert r->>'estado' in ('tecendo', 'atencao', 'alerta') and jsonb_typeof(r->'nos') = 'array' and jsonb_typeof(r->'fios') = 'array', 'teia: ' || left(r::text, 200);
  assert exists (select 1 from jsonb_array_elements(r->'nos') n where n->>'slug' = 'agente-filho-teste' and n->>'saude' = 'ok');
  assert exists (select 1 from jsonb_array_elements(r->'fios') f where f->>'tipo' = 'cria'), 'fio de criação (pai e filho)';
  assert (select status from painel.manual_de_bordo where slug = 'spider') = 'candidato', 'Spider entra como candidato';
  assert (select camada from painel.manual_de_bordo where slug = 'spider') = 'agente';
  delete from painel.agents where slug = 'agente-filho-teste';

  -- limpeza
  delete from painel.saude_checks where origem in ('manual', 'spider');
  delete from painel.llm_usage where request_id like 'eficiencia-teste-%';
  delete from painel.agents where slug = 'agente-preso-teste';
  delete from painel.client_activities where client_id = v_cli;
  delete from painel.crm_deals where client_id = v_cli;
  delete from painel.drive_arquivos where raiz_id = 'RAIZ1';
  delete from painel.clients where slug = 'drive-teste';
  raise notice 'eficiencia.sql: tudo certo';
end $t$;
