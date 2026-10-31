-- Teste da migration do método de eficiência (20261030300000). Roda depois de todas as migrations, em banco local.
-- Uso: psql -v ON_ERROR_STOP=1 -f supabase/tests/eficiencia.sql   (falha = exceção). SÓ em banco local descartável: mexe nos clientes do seed.
set search_path = painel, public;

do $t$
declare r jsonb; v_n int; v_cli uuid; v_deal uuid; v_ag uuid; v_cmd uuid;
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

  -- 6. rituais de sessão: registra, vira achado na varredura (sem alarme por árvore suja) e a higiene vira candidata
  r := painel.ritual_registrar('{"host":"teste-pc","itens":[
    {"worktree":"principal","branch":"main","principal":true,"sujo":6,"a_frente":0,"atras":288,"mesclada":true},
    {"worktree":"feat-a","branch":"claude/feat-a","sujo":3,"a_frente":2,"atras":1,"md_execucao_tocado":false,"memoria_tocada":false},
    {"worktree":"feat-b","branch":"claude/feat-b","sujo":5,"a_frente":0,"atras":0,"md_execucao_tocado":true},
    {"worktree":"velha","branch":"claude/velha","sujo":0,"a_frente":0,"atras":300,"mesclada":true}]}');
  assert (r->>'worktrees')::int = 4, 'ritual_registrar: ' || r::text;
  r := painel.saude_varredura();
  assert exists (select 1 from jsonb_array_elements(r->'achados') a where a->>'check' = 'ritual_checkout_principal_defasado' and a->>'gravidade' = 'aviso'), 'principal defasado';
  assert exists (select 1 from jsonb_array_elements(r->'achados') a where a->>'check' = 'ritual_sem_md_de_execucao' and a->>'alvo' = 'teste-pc:feat-a'), 'sem MD de execução';
  assert not exists (select 1 from jsonb_array_elements(r->'achados') a where a->>'alvo' = 'teste-pc:feat-b' and a->>'check' like 'ritual_sem%'), 'árvore suja com MD mexido não é achado';
  assert exists (select 1 from jsonb_array_elements(r->'achados') a where a->>'check' = 'ritual_higiene_candidata' and a->>'alvo' = 'teste-pc:velha'), 'higiene candidata';
  assert (r->'resumo'->>'aviso')::int + (r->'resumo'->>'info')::int + (r->'resumo'->>'alerta')::int = jsonb_array_length(r->'achados'), 'resumo soma os achados';
  assert jsonb_array_length(painel.ritual_lista()) >= 4;

  -- 7. ciclo do Spider: caso novo conta repetição, só pede IA na segunda vez, conserta por código e resolve o que sumiu
  delete from painel.spider_casos;
  r := painel.spider_ciclo('{}');
  assert jsonb_array_length(r->'casos_para_ia') = 0, 'primeiro ciclo não pede IA: ' || left(r::text, 300);
  assert (select count(*) from painel.spider_casos where chave = 'ritual_sem_md_de_execucao|teste-pc:feat-a') = 1;
  r := painel.spider_ciclo('{}');
  assert exists (select 1 from jsonb_array_elements(r->'casos_para_ia') c where c->>'chave' = 'ritual_sem_md_de_execucao|teste-pc:feat-a' and (c->>'repeticoes')::int = 2), 'segundo ciclo pede IA: ' || left(r::text, 300);
  r := painel.spider_caso_abrir('{"chaves":["ritual_sem_md_de_execucao|teste-pc:feat-a"],"thread_id":null}');
  assert (r->>'casos')::int = 1;
  r := painel.spider_ciclo('{}');
  assert not exists (select 1 from jsonb_array_elements(r->'casos_para_ia') c where c->>'chave' = 'ritual_sem_md_de_execucao|teste-pc:feat-a'), 'conversa aberta: não repete por 12 h';
  assert (select estado from painel.spider_casos where chave = 'ritual_sem_md_de_execucao|teste-pc:feat-a') = 'em_ia';
  update painel.ritual_estado set md_execucao_tocado = true where host = 'teste-pc' and worktree = 'feat-a';
  perform painel.spider_ciclo('{}');
  assert (select estado from painel.spider_casos where chave = 'ritual_sem_md_de_execucao|teste-pc:feat-a') = 'resolvido', 'achado que sumiu vira resolvido';
  assert (select count(*) from painel.saude_checks where origem = 'spider') >= 4, 'histórico do ciclo';
  assert jsonb_array_length(painel.spider_casos('{"estado":"resolvido"}')) >= 1;
  update painel.vega_routines set last_status = 'running', last_run_at = now() - interval '3 hours' where slug = 'crm-noticias';
  r := painel.spider_ciclo('{}');
  assert (select last_status from painel.vega_routines where slug = 'crm-noticias') = 'error' and jsonb_array_length(r->'consertos') >= 1, 'o ciclo conserta rotina travada: ' || left(r::text, 300);
  update painel.vega_routines set last_status = null, last_error = null where slug = 'crm-noticias';
  r := painel.spider_ciclo('{"consertar":false}');
  assert jsonb_array_length(r->'consertos') = 0;

  -- 8. Despachante: ranking com motivo, contas, multiplicidade; "ocupado" não bloqueia; limite derruba a nota
  r := painel.despachar_sugestao('{"tipo":"imagem_alto_nivel"}');
  assert r->'ranking'->0->>'slug' = 'chatgpt-web' and r->'ranking'->1->>'slug' = 'gemini-web' and r->'ranking'->2->>'slug' = 'grok-web', 'ordem do Manual: ' || left(r::text, 400);
  assert (r->'ranking'->0->>'como_multiplicar') like '%vários chats%' and r->>'multiplicidade' like '%muitas sessões%', 'explica a multiplicidade';
  r := painel.despachar_sugestao('{"tarefa":"Preciso redigir uma proposta e pesquisar concorrentes"}');
  assert jsonb_array_length(r->'ranking') >= 2 and r->'ranking'->0->>'slug' = 'deepseek', 'tipo pela tarefa: ' || left(r::text, 400);
  r := painel.despachar_sugestao('{"tipo":"codigo_branch","tamanho":"grande"}');
  assert jsonb_array_length(r->'frentes') = 2 and r->'frentes'->0->>'branch' is not null and r->'frentes'->0->>'chat' like 'novo%', 'frentes com chat novo e branch própria: ' || left(r::text, 500);
  update painel.agents set status = 'busy' where kind = 'claude_code';
  assert (painel.despachar_sugestao('{"tipo":"arquitetura_banco_api"}')->'ranking'->0->>'score')::numeric = 100, 'sessão em andamento não baixa a nota';
  update painel.ai_accounts set state = 'limit_reached' where provider = 'claude';
  assert (painel.despachar_sugestao('{"tipo":"arquitetura_banco_api"}')->'ranking'->0->>'score')::numeric = 50, 'todas as contas no limite derrubam a nota';
  update painel.ai_accounts set state = 'active' where provider = 'claude';
  assert painel.despachar_sugestao('{"tarefa":"xyzzy"}')->>'nota' like 'Nenhum tipo reconhecido%';
  assert jsonb_array_length(painel.lotacao()) >= 10 and (painel.lotacao()->0->>'como_multiplicar') is not null, 'lotação com como multiplicar';

  delete from painel.ritual_estado where host = 'teste-pc';
  delete from painel.spider_casos;

  -- 9. orientações do Gabriel: sem a frase e a origem não grava; lembrete no comando; detectores; auditoria por pergunta
  assert (select count(*) from painel.orientacoes where ativa) = 4, 'as quatro orientações de 31/10 entram na migration';
  assert (select count(*) from painel.orientacoes where length(palavras_do_gabriel) > 40 and origem like 'Gabriel,%') = 4, 'todas com a frase dele e a origem';
  begin
    perform painel.orientacao_gravar('{"slug":"inventada","titulo":"x","lembrete":"x"}');
    assert false, 'sem frase e origem devia recusar';
  exception when sqlstate '22023' then null; end;
  r := painel.orientacao_gravar('{"slug":"teste-orientacao","titulo":"Teste","palavras_do_gabriel":"frase de teste","origem":"Gabriel, teste","lembrete":"lembrete de teste","escopo":["diretor"]}');
  assert r->>'acao' = 'criada';
  r := painel.orientacao_gravar('{"slug":"teste-orientacao","lembrete":"lembrete novo"}');
  assert r->>'acao' = 'atualizada' and (select palavras_do_gabriel from painel.orientacoes where slug = 'teste-orientacao') = 'frase de teste', 'regravar atualiza só o que veio';
  assert jsonb_array_length(painel.orientacoes_lembrete('{"camada":"diretor"}')) = 5 and jsonb_array_length(painel.orientacoes_lembrete('{"camada":"worker"}')) = 4, 'escopo por camada';
  assert painel.orientacoes_md('{}') like '%Palavras do Gabriel:** «Não faz sentido um Gerente Claude%', 'documento vivo traz as palavras dele';
  update painel.orientacoes set ativa = false where slug = 'teste-orientacao';

  select id into v_ag from painel.agents order by created_at limit 1;
  insert into painel.commands (target_agent_id, kind, payload, status, requires_confirmation, created_by) values (v_ag, 'send_message', '{"text":"faça isto"}', 'pending', false, 'human') returning id into v_cmd;
  assert (select payload->>'text' from painel.commands where id = v_cmd) like 'faça isto%ORIENTAÇÕES DO GABRIEL%- Gerente (Claude Code e os outros) não faz requisição ao Vega%', 'o comando leva os lembretes';
  assert (select length(payload->>'text') - length(replace(payload->>'text', 'ORIENTAÇÕES DO GABRIEL', '')) from painel.commands where id = v_cmd) = length('ORIENTAÇÕES DO GABRIEL'), 'lembrete uma vez só';

  insert into painel.agent_messages (bot_agent_id, direction, author, text) values (v_ag, 'from_agent', 'bot-teste', 'Posso baixar o arquivo do worker?');
  update painel.commands set status = 'done', result = '{"nota":"concluí, mas falta o login do Gabriel no serviço"}' where id = v_cmd;
  r := painel.orientacoes_varrer('{}');
  assert (r->>'novos')::int >= 2, 'detectores acham pedido de permissão para baixar e conclusão com pendência: ' || r::text;
  assert (select count(*) from painel.orientacao_achados where slug = 'download-por-link-e-limpar' and fonte = 'mensagens') >= 1 and (select count(*) from painel.orientacao_achados where slug = 'entregar-ou-avisar' and fonte = 'resultados') >= 1;
  assert (painel.orientacoes_varrer('{}')->>'novos')::int = 0, 'o mesmo trecho não vira dois achados';
  assert exists (select 1 from jsonb_array_elements(painel.saude_varredura()->'achados') a where a->>'check' = 'orientacao_download_por_link_e_limpar'), 'a varredura soma os desvios de orientação';

  r := painel.orientacoes_perguntar('{}');
  assert (r->>'perguntadas')::int = 4 and r->>'command_id' is not null, 'uma mensagem com as quatro perguntas: ' || r::text;
  v_cmd := (r->>'command_id')::uuid;
  assert (select payload->>'text' from painel.commands where id = v_cmd) like '%AUDITORIA DO SPIDER%', 'mensagem de auditoria';
  assert (select count(*) from painel.orientacoes o where position(o.ultima_pergunta_n::text || ') ' || o.pergunta in (select payload->>'text' from painel.commands where id = v_cmd)) > 0) = 4, 'perguntas numeradas';
  assert (painel.orientacoes_perguntar('{}')->>'perguntadas')::int = 0, 'não repete enquanto espera a resposta';
  insert into painel.agent_messages (bot_agent_id, direction, command_id, author, text)
  values (v_ag, 'from_agent', v_cmd, 'bot-teste',
    (select string_agg(o.ultima_pergunta_n::text || ': ' || case o.slug when 'download-por-link-e-limpar' then 'VIOLACAO: o Gerente da galáxia baixou sem limpar'
                                                              when 'entregar-ou-avisar' then 'SEM_DADOS' else 'CONFORME' end, E'
') from painel.orientacoes o where o.ativa));
  r := painel.orientacoes_respostas('{}');
  assert (r->>'conformes')::int = 2 and (r->>'violacoes')::int = 1 and (r->>'sem_dados_ou_resposta')::int = 1, 'respostas lidas: ' || r::text;
  assert (select ultimo_resultado from painel.orientacoes where slug = 'download-por-link-e-limpar') = 'violacao';
  assert exists (select 1 from painel.orientacao_achados where slug = 'download-por-link-e-limpar' and fonte = 'pergunta' and detalhe like '%galáxia baixou%'), 'violação informada vira achado';
  assert jsonb_typeof(painel.orientacoes_ciclo('{}')) = 'object' and jsonb_typeof(painel.orientacao_candidatas('{}')) = 'array';

  delete from painel.agent_messages where author in ('bot-teste', 'spider');
  delete from painel.orientacao_achados;
  delete from painel.orientacoes where slug = 'teste-orientacao';
  update painel.orientacoes set ultima_pergunta_em = null, ultima_pergunta_cmd = null, ultima_pergunta_n = null, ultimo_resultado = null;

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
