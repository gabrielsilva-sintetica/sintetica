-- Proposta pela frota (C4, pedido do Gabriel em 2026-10-30: "Por que caralhos iria gastar 3 dólares só pra isso ??? Tem que
-- terceirizar tudo isso com as Grok Machines e etc uai, seja inteligente! Coloca isso como parte do método sempre").
-- A geração da proposta deixa de abrir conversa do Vega (API do Claude, US$ 2 a 3 por conversa) e passa pela frota: o painel
-- manda o pedido ao Task Giver (Grok), o Diretor usa Workers gratuitos (DeepSeek) e entrega o conteúdo por
-- `a2a proposta entregar`; um passo por código (agendador, 1 min) monta o .docx, salva no Drive e fecha a versão.
-- MIGRATION ADITIVA: só acrescenta estados e colunas e troca duas funções por versões com os campos novos (mesmas assinaturas).
--
-- painel.crm_proposal_versions.status   generating (na frota) | drafted (conteúdo entregue) | building (montando o .docx) | ready | error
--                               .stage  última etapa dita pelo Diretor (baixando, redigindo, revisando...)
--                               .director, .command_id  quem pegou e o comando que levou o pedido
--                               .via    frota (padrão) ou vega (pela ferramenta gerar_proposta)
--                               .claimed_at  quando o agendador pegou a versão para montar (montagem travada volta à fila em 15 min)
-- Funções novas (só service_role): step_crm_proposal_version (etapa) e deliver_crm_proposal_content (entrega do conteúdo).

-- ---------------------------------------------------------------- 1. estados e colunas
alter table painel.crm_proposal_versions drop constraint if exists crm_proposal_versions_status_check;
alter table painel.crm_proposal_versions add constraint crm_proposal_versions_status_check
  check (status in ('generating','drafted','building','ready','error'));
alter table painel.crm_proposal_versions
  add column if not exists director   text,
  add column if not exists command_id text,
  add column if not exists via        text not null default 'frota' check (via in ('frota','vega')),
  add column if not exists claimed_at timestamptz;   -- quando o agendador pegou a versão para montar o .docx

-- ---------------------------------------------------------------- 2. o retrato da versão ganha os campos novos
create or replace function painel._proposal_version_json(v painel.crm_proposal_versions) returns jsonb
language sql stable as $fn$
  select jsonb_build_object(
    'id', v.id, 'version', v.version, 'kind', v.kind, 'number', v.number, 'status', v.status, 'stage', v.stage,
    'fields', v.fields, 'inputs', v.inputs, 'content', v.content, 'title', v.title, 'summary', v.summary,
    'folder_id', v.folder_id, 'docx_file_id', v.docx_file_id, 'gdoc_id', v.gdoc_id,
    'docx_url', case when v.docx_file_id is not null then 'https://drive.google.com/file/d/' || v.docx_file_id || '/view' end,
    'gdoc_url', case when v.gdoc_id is not null then 'https://docs.google.com/document/d/' || v.gdoc_id || '/edit' end,
    'thread_id', v.thread_id, 'error', v.error, 'created_by', v.created_by, 'created_at', v.created_at,
    'finished_at', v.finished_at, 'director', v.director, 'command_id', v.command_id, 'via', v.via);
$fn$;

-- ---------------------------------------------------------------- 3. update aceita etapa, diretor, comando e via
-- {id, status, stage, content, title, summary, folder_id, docx_file_id, gdoc_id, thread_id, director, command_id, via, error}
-- Ao ficar pronta pela primeira vez, registra a atividade "proposal" no cliente, ligada ao negócio, com o link.
create or replace function painel.update_crm_proposal_version(p jsonb) returns jsonb
language plpgsql security definer set search_path = painel, public as $fn$
declare v painel.crm_proposal_versions; v_antes text; d painel.crm_deals; c painel.clients;
begin
  perform painel._need_object(p);
  select * into v from painel.crm_proposal_versions where id = nullif(p->>'id', '')::uuid for update;
  if v.id is null then
    raise exception 'versao_nao_encontrada: a versão de proposta "%" não existe', p->>'id' using errcode = 'PT404';
  end if;
  if p ? 'status' and not (coalesce(p->>'status', '') = any (array['generating','drafted','building','ready','error'])) then
    raise exception 'estado_invalido: status aceita generating, drafted, building, ready ou error' using errcode = '22023';
  end if;
  if p ? 'via' and not (coalesce(p->>'via', '') = any (array['frota','vega'])) then
    raise exception 'via_invalida: via aceita frota ou vega' using errcode = '22023';
  end if;
  v_antes := v.status;
  update painel.crm_proposal_versions set
    status       = case when p ? 'status' then p->>'status' else status end,
    stage        = case when p ? 'stage' then p->>'stage' else stage end,
    content      = case when p ? 'content' then p->'content' else content end,
    title        = case when p ? 'title' then p->>'title' else title end,
    summary      = case when p ? 'summary' then p->>'summary' else summary end,
    folder_id    = case when p ? 'folder_id' then p->>'folder_id' else folder_id end,
    docx_file_id = case when p ? 'docx_file_id' then p->>'docx_file_id' else docx_file_id end,
    gdoc_id      = case when p ? 'gdoc_id' then p->>'gdoc_id' else gdoc_id end,
    thread_id    = case when p ? 'thread_id' then nullif(p->>'thread_id', '')::uuid else thread_id end,
    director     = case when p ? 'director' then p->>'director' else director end,
    command_id   = case when p ? 'command_id' then p->>'command_id' else command_id end,
    via          = case when p ? 'via' then p->>'via' else via end,
    error        = case when p ? 'error' then p->>'error' when p->>'status' in ('ready','drafted') then null else error end,
    finished_at  = case when coalesce(p->>'status', status) in ('ready','error') then coalesce(finished_at, now()) else finished_at end
  where id = v.id
  returning * into v;

  if v.status = 'ready' and v_antes <> 'ready' then
    select dd.* into d from painel.crm_deals dd join painel.crm_proposals pr on pr.deal_id = dd.id where pr.id = v.proposal_id;
    select * into c from painel.clients where id = d.client_id;
    perform painel.upsert_client_activity(jsonb_build_object(
      'client', c.slug, 'key', 'proposta:' || v.number || ':v' || v.version, 'deal_id', d.id, 'kind', 'proposal',
      'title', (case when v.kind = 'contrato' then 'Contrato ' else 'Proposta ' end) || v.number || ' v' || v.version
               || coalesce(': ' || nullif(v.title, ''), ''),
      'body_md', coalesce(nullif(v.summary, ''), 'Gerada na área Proposta do CRM.') || E'\n\nRascunho: nada foi enviado ao cliente.',
      'source_url', case when v.gdoc_id is not null then 'https://docs.google.com/document/d/' || v.gdoc_id || '/edit' end,
      'created_by', 'panel_agent'));
  end if;
  return painel._proposal_version_json(v);
end $fn$;

-- ---------------------------------------------------------------- 4. o que a CLI da frota chama
-- {id, step, by, note, status (generating|error), error}: o Diretor conta em que etapa está.
create or replace function painel.step_crm_proposal_version(p jsonb) returns jsonb
language plpgsql security definer set search_path = painel, public as $fn$
declare v painel.crm_proposal_versions;
begin
  perform painel._need_object(p);
  select * into v from painel.crm_proposal_versions where id = nullif(p->>'id', '')::uuid for update;
  if v.id is null then
    raise exception 'versao_nao_encontrada: a versão de proposta "%" não existe', p->>'id' using errcode = 'PT404';
  end if;
  if coalesce(nullif(p->>'step', ''), '') = '' then
    raise exception 'etapa_obrigatoria: informe "step" (ex.: baixando, redigindo, revisando)' using errcode = '22023';
  end if;
  if p ? 'status' and not (coalesce(p->>'status', '') = any (array['generating','error'])) then
    raise exception 'estado_invalido: a etapa só aceita status generating ou error' using errcode = '22023';
  end if;
  return painel.update_crm_proposal_version(jsonb_strip_nulls(jsonb_build_object(
    'id', v.id, 'stage', p->>'step', 'director', nullif(p->>'by', ''),
    'status', case when v.status in ('ready','building') then null else p->>'status' end,
    'error', case when p->>'status' = 'error' then coalesce(nullif(p->>'note', ''), 'O Diretor marcou erro.') end)));
end $fn$;

-- {id, content (objeto no formato do gerar_proposta), summary, by}: o Diretor entrega o conteúdo montado pelos Workers.
-- A versão vira "drafted"; o agendador do painel monta o .docx, salva no Drive e fecha (sem IA).
create or replace function painel.deliver_crm_proposal_content(p jsonb) returns jsonb
language plpgsql security definer set search_path = painel, public as $fn$
declare v painel.crm_proposal_versions; v_content jsonb;
begin
  perform painel._need_object(p);
  select * into v from painel.crm_proposal_versions where id = nullif(p->>'id', '')::uuid for update;
  if v.id is null then
    raise exception 'versao_nao_encontrada: a versão de proposta "%" não existe', p->>'id' using errcode = 'PT404';
  end if;
  v_content := p->'content';
  if v_content is null or jsonb_typeof(v_content) <> 'object' then
    raise exception 'conteudo_invalido: "content" deve ser um objeto JSON no formato do gerar_proposta' using errcode = '22023';
  end if;
  if v.status in ('ready', 'building') then
    raise exception 'versao_fechada: a versão % já está %; peça outra geração', v.version, v.status using errcode = '22023';
  end if;
  return painel.update_crm_proposal_version(jsonb_strip_nulls(jsonb_build_object(
    'id', v.id, 'status', 'drafted', 'stage', 'conteúdo entregue', 'content', v_content,
    'title', nullif(coalesce(v_content->>'titulo', ''), ''), 'summary', nullif(p->>'summary', ''),
    'director', nullif(p->>'by', ''), 'error', null)));
end $fn$;

-- ---------------------------------------------------------------- 5. permissões
revoke all on function painel.step_crm_proposal_version(jsonb), painel.deliver_crm_proposal_content(jsonb)
  from public, anon, authenticated, service_role;
grant execute on function painel.step_crm_proposal_version(jsonb), painel.deliver_crm_proposal_content(jsonb) to service_role;
