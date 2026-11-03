-- Registro permanente de tarefas, conta ativa por camada e auditoria do Atlas (pedido do Gabriel, 03/11/2026).
-- Contrato: docs/integracoes/registro-de-tarefas-e-troca-de-contas.md (frente 1: banco).
--  * `painel.contas_ativas`: uma linha por (camada, provider): qual conta vale agora e, no Grok, qual grupo de máquinas.
--  * `painel.registro_tarefas`: cada tarefa em andamento, parada ou finalizada; permanente até a limpeza diária.
--  * `painel.atlas_auditoria`: o que o Atlas fez (troca de conta, limpeza diária, criação de chats, registro...).
--  * Funções (todas `p jsonb`, só `service_role`): trocar_conta, conta_ativa_ler, registro_tarefa_gravar,
--    registro_tarefa_estado, registro_tarefa_worker_link, registro_tarefas_listar, registro_tarefas_abertas_por_projeto,
--    atlas_auditar, atlas_limpar_finalizadas (apaga só `finalizada` e audita).
--  * Visões para o painel: v_contas_ativas, v_registro_tarefas_abertas.
-- Aditiva e idempotente. Sem trava e sem filtro além do que o contrato define.

set search_path = painel, public;

-- ---------------------------------------------------------------- tabelas
create table if not exists painel.contas_ativas (
  camada       text not null,                                   -- diretor | gerente | worker | industria
  provider     text not null,                                   -- grok | claude | antigravity | cursor | gpt | colab ...
  conta_ativa  text not null,                                   -- label em painel.ai_accounts
  grupo_ativo  text check (grupo_ativo in ('principal', 'secundaria')),  -- só para o Grok
  motivo       text,
  trocada_em   timestamptz not null default now(),
  trocada_por  text not null default 'sistema',
  primary key (camada, provider)
);
comment on table painel.contas_ativas is 'Conta ativa por camada e provider (de onde vêm os dados; no Grok, grupo principal ou secundária). Escrita por painel.trocar_conta. Contrato: docs/integracoes/registro-de-tarefas-e-troca-de-contas.md';

create table if not exists painel.registro_tarefas (
  id               text primary key default gen_random_uuid()::text,   -- id estável escolhido por quem registra (ou gerado)
  task_id          uuid references painel.tasks(id) on delete set null,
  projeto          text,                                               -- slug do projeto
  titulo           text not null,
  estado           text not null default 'em_andamento' check (estado in ('em_andamento', 'parada', 'finalizada')),
  camada           text,                                               -- diretor | gerente | worker | industria
  agente_slug      text,
  maquina          text,                                               -- host
  conta_label      text,
  grupo            text check (grupo in ('principal', 'secundaria')),
  run_id           uuid references painel.runs(id) on delete set null,
  colab_job_id     uuid references painel.colab_jobs(id) on delete set null,
  repo             text,
  branch           text,
  md_continuidade  text,                                               -- caminho do MD de execução/continuidade no repositório do projeto
  worker_links     jsonb not null default '[]'::jsonb,                 -- [{worker,url,titulo,conta_label,maquina}]
  ultimo_ponto     text,
  criado_em        timestamptz not null default now(),
  atualizado_em    timestamptz not null default now(),
  finalizada_em    timestamptz,
  metadata         jsonb not null default '{}'::jsonb
);
comment on table painel.registro_tarefas is 'Registro permanente de tarefas (em_andamento, parada, finalizada), mantido pelo Atlas e pela a2a. Só a limpeza diária (atlas_limpar_finalizadas) apaga, e só as finalizadas.';
create index if not exists registro_tarefas_estado_idx  on painel.registro_tarefas (estado, projeto);
create index if not exists registro_tarefas_agente_idx  on painel.registro_tarefas (agente_slug) where estado <> 'finalizada';
create index if not exists registro_tarefas_conta_idx   on painel.registro_tarefas (conta_label, grupo) where estado <> 'finalizada';

create table if not exists painel.atlas_auditoria (
  id         bigint generated always as identity primary key,
  quando     timestamptz not null default now(),
  ator       text not null default 'atlas',
  acao       text not null,                                  -- troca_de_conta | limpeza_diaria | criacao_de_chats | registro ...
  alvo       text,
  registros  int not null default 0,
  projetos   text[] not null default '{}',
  detalhes   jsonb not null default '{}'::jsonb,
  criado_em  timestamptz not null default now()
);
comment on table painel.atlas_auditoria is 'Auditoria do Atlas: o que fez, quando, em quantos registros e de quais projetos (troca de conta, limpeza diária, criação de chats...).';
create index if not exists atlas_auditoria_quando_idx on painel.atlas_auditoria (quando desc);
create index if not exists atlas_auditoria_acao_idx   on painel.atlas_auditoria (acao, quando desc);

alter table painel.contas_ativas     enable row level security;
alter table painel.registro_tarefas  enable row level security;
alter table painel.atlas_auditoria   enable row level security;
revoke all on painel.contas_ativas, painel.registro_tarefas, painel.atlas_auditoria from public, anon, authenticated, service_role;

-- atualizado_em e finalizada_em automáticos; aviso de mudança no canal painel_changes
create or replace function painel.registro_tarefas_antes() returns trigger
language plpgsql set search_path = painel, public as $fn$
begin
  new.atualizado_em := now();
  if new.estado = 'finalizada' then
    new.finalizada_em := coalesce(new.finalizada_em, now());
  else
    new.finalizada_em := null;
  end if;
  return new;
end $fn$;
drop trigger if exists trg_registro_tarefas_antes on painel.registro_tarefas;
create trigger trg_registro_tarefas_antes before insert or update on painel.registro_tarefas
  for each row execute function painel.registro_tarefas_antes();

create or replace function painel._registro_notifica() returns trigger
language plpgsql set search_path = painel, public as $fn$
begin
  perform pg_notify('painel_changes', json_build_object('t', tg_table_name, 'op', tg_op, 'id', new.id::text)::text);
  return new;
end $fn$;
drop trigger if exists trg_notify_registro_tarefas on painel.registro_tarefas;
create trigger trg_notify_registro_tarefas after insert or update on painel.registro_tarefas
  for each row execute function painel._registro_notifica();

-- ---------------------------------------------------------------- auditoria
create or replace function painel.atlas_auditar(p jsonb) returns jsonb
language plpgsql security definer set search_path = painel, public as $fn$
declare v_id bigint;
begin
  if nullif(btrim(p->>'acao'), '') is null then raise exception 'acao_obrigatoria' using errcode = '22023'; end if;
  insert into painel.atlas_auditoria (quando, ator, acao, alvo, registros, projetos, detalhes)
  values (coalesce((p->>'quando')::timestamptz, now()), coalesce(nullif(p->>'ator', ''), 'atlas'), p->>'acao', nullif(p->>'alvo', ''),
          coalesce((p->>'registros')::int, 0),
          coalesce((select array_agg(x) from jsonb_array_elements_text(coalesce(p->'projetos', '[]'::jsonb)) x), '{}'),
          coalesce(p->'detalhes', '{}'::jsonb))
  returning id into v_id;
  return jsonb_build_object('id', v_id);
end $fn$;

-- ---------------------------------------------------------------- contas
create or replace function painel.conta_ativa_ler(p jsonb default '{}'::jsonb) returns jsonb
language sql stable security definer set search_path = painel, public as $fn$
  select coalesce(jsonb_agg(jsonb_build_object(
           'camada', c.camada, 'provider', c.provider, 'conta_ativa', c.conta_ativa, 'grupo_ativo', c.grupo_ativo,
           'motivo', c.motivo, 'trocada_em', c.trocada_em, 'trocada_por', c.trocada_por,
           'state', a.state, 'limit_resets_at', a.limit_resets_at) order by c.camada, c.provider), '[]'::jsonb)
    from painel.contas_ativas c
    left join painel.ai_accounts a on a.label = c.conta_ativa
   where (nullif(p->>'camada', '') is null or c.camada = p->>'camada')
     and (nullif(p->>'provider', '') is null or c.provider = p->>'provider');
$fn$;

-- p: camada, provider, conta_ativa (nova), grupo_ativo?, motivo?, por?, limit_resets_at? (da conta antiga), marcar_antiga? (padrão true)
create or replace function painel.trocar_conta(p jsonb) returns jsonb
language plpgsql security definer set search_path = painel, public as $fn$
declare
  v_ant painel.contas_ativas; v_por text; v_marcar boolean; v_reset timestamptz; v_prov text;
begin
  if nullif(p->>'camada', '') is null or nullif(p->>'provider', '') is null or nullif(p->>'conta_ativa', '') is null then
    raise exception 'camada_provider_e_conta_ativa_obrigatorios' using errcode = '22023';
  end if;
  select provider into v_prov from painel.ai_accounts where label = p->>'conta_ativa';
  if v_prov is null then raise exception 'conta_desconhecida: %', p->>'conta_ativa' using errcode = '22023'; end if;
  if v_prov <> p->>'provider' then raise exception 'conta_de_outro_provider: % é %', p->>'conta_ativa', v_prov using errcode = '22023'; end if;
  if nullif(p->>'grupo_ativo', '') is not null and p->>'grupo_ativo' not in ('principal', 'secundaria') then
    raise exception 'grupo_invalido' using errcode = '22023';
  end if;
  v_por := coalesce(nullif(p->>'por', ''), 'atlas');
  v_marcar := coalesce((p->>'marcar_antiga')::boolean, true);
  v_reset := nullif(p->>'limit_resets_at', '')::timestamptz;

  select * into v_ant from painel.contas_ativas where camada = p->>'camada' and provider = p->>'provider' for update;

  insert into painel.contas_ativas (camada, provider, conta_ativa, grupo_ativo, motivo, trocada_em, trocada_por)
  values (p->>'camada', p->>'provider', p->>'conta_ativa', nullif(p->>'grupo_ativo', ''), p->>'motivo', now(), v_por)
  on conflict (camada, provider) do update set
    conta_ativa = excluded.conta_ativa, grupo_ativo = excluded.grupo_ativo, motivo = excluded.motivo,
    trocada_em = excluded.trocada_em, trocada_por = excluded.trocada_por;

  if v_marcar and v_ant.conta_ativa is not null and v_ant.conta_ativa <> p->>'conta_ativa' then
    update painel.ai_accounts set state = 'limit_reached', limit_resets_at = coalesce(v_reset, limit_resets_at), updated_at = now()
     where label = v_ant.conta_ativa;
  end if;

  perform painel.atlas_auditar(jsonb_build_object(
    'ator', v_por, 'acao', 'troca_de_conta', 'alvo', (p->>'camada') || '/' || (p->>'provider'), 'registros', 1,
    'detalhes', jsonb_build_object('de', v_ant.conta_ativa, 'para', p->>'conta_ativa', 'grupo_de', v_ant.grupo_ativo,
                                   'grupo_para', nullif(p->>'grupo_ativo', ''), 'motivo', p->>'motivo',
                                   'limit_resets_at', v_reset, 'marcou_antiga', v_marcar)));

  return jsonb_build_object('camada', p->>'camada', 'provider', p->>'provider',
    'anterior', jsonb_build_object('conta_ativa', v_ant.conta_ativa, 'grupo_ativo', v_ant.grupo_ativo),
    'atual', jsonb_build_object('conta_ativa', p->>'conta_ativa', 'grupo_ativo', nullif(p->>'grupo_ativo', '')));
end $fn$;

-- ---------------------------------------------------------------- registro de tarefas
-- Upsert por id estável. Campos ausentes no corpo preservam o valor atual; metadata é mesclada (null remove a chave).
create or replace function painel.registro_tarefa_gravar(p jsonb) returns jsonb
language plpgsql security definer set search_path = painel, public as $fn$
declare v_id text; v_novo boolean;
begin
  if nullif(btrim(p->>'titulo'), '') is null and (nullif(p->>'id', '') is null
     or not exists (select 1 from painel.registro_tarefas where id = p->>'id')) then
    raise exception 'titulo_obrigatorio' using errcode = '22023';
  end if;
  if nullif(p->>'estado', '') is not null and p->>'estado' not in ('em_andamento', 'parada', 'finalizada') then
    raise exception 'estado_invalido' using errcode = '22023';
  end if;
  v_id := coalesce(nullif(p->>'id', ''), gen_random_uuid()::text);
  v_novo := not exists (select 1 from painel.registro_tarefas where id = v_id);

  insert into painel.registro_tarefas (id, task_id, projeto, titulo, estado, camada, agente_slug, maquina, conta_label, grupo,
      run_id, colab_job_id, repo, branch, md_continuidade, worker_links, ultimo_ponto, metadata)
  values (v_id, nullif(p->>'task_id', '')::uuid, nullif(p->>'projeto', ''), coalesce(nullif(p->>'titulo', ''), v_id),
      coalesce(nullif(p->>'estado', ''), 'em_andamento'), nullif(p->>'camada', ''), nullif(p->>'agente_slug', ''),
      nullif(p->>'maquina', ''), nullif(p->>'conta_label', ''), nullif(p->>'grupo', ''),
      nullif(p->>'run_id', '')::uuid, nullif(p->>'colab_job_id', '')::uuid, nullif(p->>'repo', ''), nullif(p->>'branch', ''),
      nullif(p->>'md_continuidade', ''), coalesce(p->'worker_links', '[]'::jsonb), nullif(p->>'ultimo_ponto', ''),
      coalesce(jsonb_strip_nulls(p->'metadata'), '{}'::jsonb))
  on conflict (id) do update set
    task_id         = coalesce(nullif(p->>'task_id', '')::uuid, painel.registro_tarefas.task_id),
    projeto         = coalesce(nullif(p->>'projeto', ''), painel.registro_tarefas.projeto),
    titulo          = coalesce(nullif(p->>'titulo', ''), painel.registro_tarefas.titulo),
    estado          = coalesce(nullif(p->>'estado', ''), painel.registro_tarefas.estado),
    camada          = coalesce(nullif(p->>'camada', ''), painel.registro_tarefas.camada),
    agente_slug     = coalesce(nullif(p->>'agente_slug', ''), painel.registro_tarefas.agente_slug),
    maquina         = coalesce(nullif(p->>'maquina', ''), painel.registro_tarefas.maquina),
    conta_label     = coalesce(nullif(p->>'conta_label', ''), painel.registro_tarefas.conta_label),
    grupo           = coalesce(nullif(p->>'grupo', ''), painel.registro_tarefas.grupo),
    run_id          = coalesce(nullif(p->>'run_id', '')::uuid, painel.registro_tarefas.run_id),
    colab_job_id    = coalesce(nullif(p->>'colab_job_id', '')::uuid, painel.registro_tarefas.colab_job_id),
    repo            = coalesce(nullif(p->>'repo', ''), painel.registro_tarefas.repo),
    branch          = coalesce(nullif(p->>'branch', ''), painel.registro_tarefas.branch),
    md_continuidade = coalesce(nullif(p->>'md_continuidade', ''), painel.registro_tarefas.md_continuidade),
    worker_links    = case when p ? 'worker_links' then p->'worker_links' else painel.registro_tarefas.worker_links end,
    ultimo_ponto    = coalesce(nullif(p->>'ultimo_ponto', ''), painel.registro_tarefas.ultimo_ponto),
    metadata        = case when p ? 'metadata'
                           then (painel.registro_tarefas.metadata || coalesce(p->'metadata', '{}'::jsonb)) - coalesce(
                                  (select array_agg(k) from jsonb_each(p->'metadata') e(k, v) where jsonb_typeof(v) = 'null'), '{}'::text[])
                           else painel.registro_tarefas.metadata end;

  return (select to_jsonb(r) || jsonb_build_object('criado', v_novo) from painel.registro_tarefas r where r.id = v_id);
end $fn$;

-- p: id, estado (em_andamento|parada|finalizada), ultimo_ponto?
create or replace function painel.registro_tarefa_estado(p jsonb) returns jsonb
language plpgsql security definer set search_path = painel, public as $fn$
declare r painel.registro_tarefas;
begin
  if nullif(p->>'id', '') is null or nullif(p->>'estado', '') is null then
    raise exception 'id_e_estado_obrigatorios' using errcode = '22023';
  end if;
  if p->>'estado' not in ('em_andamento', 'parada', 'finalizada') then
    raise exception 'estado_invalido' using errcode = '22023';
  end if;
  update painel.registro_tarefas
     set estado = p->>'estado', ultimo_ponto = coalesce(nullif(p->>'ultimo_ponto', ''), ultimo_ponto)
   where id = p->>'id' returning * into r;
  if r.id is null then raise exception 'registro_nao_encontrado: %', p->>'id' using errcode = 'P0002'; end if;
  return to_jsonb(r);
end $fn$;

-- p: id, worker, url, titulo?, conta_label?, maquina?, agente_slug?  (acrescenta ao worker_links; a mesma url só atualiza o item)
create or replace function painel.registro_tarefa_worker_link(p jsonb) returns jsonb
language plpgsql security definer set search_path = painel, public as $fn$
declare r painel.registro_tarefas; v_item jsonb;
begin
  if nullif(p->>'id', '') is null or nullif(p->>'url', '') is null then
    raise exception 'id_e_url_obrigatorios' using errcode = '22023';
  end if;
  v_item := jsonb_strip_nulls(jsonb_build_object('worker', p->>'worker', 'url', p->>'url', 'titulo', p->>'titulo',
                                                 'conta_label', p->>'conta_label', 'maquina', p->>'maquina'));
  update painel.registro_tarefas t
     set worker_links = coalesce((select jsonb_agg(x) from jsonb_array_elements(t.worker_links) x where x->>'url' <> p->>'url'), '[]'::jsonb)
                        || jsonb_build_array(v_item)
   where t.id = p->>'id' returning * into r;
  if r.id is null then raise exception 'registro_nao_encontrado: %', p->>'id' using errcode = 'P0002'; end if;
  -- o mesmo link vira external_ref do agente do Worker, quando ele já existe (contrato 2.6)
  if nullif(p->>'agente_slug', '') is not null then
    update painel.agents set external_ref = p->>'url' where slug = p->>'agente_slug';
  end if;
  return to_jsonb(r);
end $fn$;

-- p: estado?, projeto?, camada?, agente_slug?, conta_label?, grupo?, limit? (padrão 200, máx. 1000)
create or replace function painel.registro_tarefas_listar(p jsonb default '{}'::jsonb) returns jsonb
language sql stable security definer set search_path = painel, public as $fn$
  select coalesce(jsonb_agg(to_jsonb(t) order by t.atualizado_em desc), '[]'::jsonb) from (
    select * from painel.registro_tarefas r
     where (nullif(p->>'estado', '') is null or r.estado = p->>'estado')
       and (nullif(p->>'projeto', '') is null or r.projeto = p->>'projeto')
       and (nullif(p->>'camada', '') is null or r.camada = p->>'camada')
       and (nullif(p->>'agente_slug', '') is null or r.agente_slug = p->>'agente_slug')
       and (nullif(p->>'conta_label', '') is null or r.conta_label = p->>'conta_label')
       and (nullif(p->>'grupo', '') is null or r.grupo = p->>'grupo')
     order by r.atualizado_em desc
     limit least(coalesce((p->>'limit')::int, 200), 1000)) t;
$fn$;

-- Em andamento e paradas, agrupadas por projeto (o que o Atlas precisa para retomar depois de uma troca). p: grupo?, conta_label?
create or replace function painel.registro_tarefas_abertas_por_projeto(p jsonb default '{}'::jsonb) returns jsonb
language sql stable security definer set search_path = painel, public as $fn$
  select coalesce(jsonb_agg(jsonb_build_object('projeto', g.projeto, 'em_andamento', g.em_andamento, 'paradas', g.paradas,
                                               'tarefas', g.tarefas) order by g.projeto), '[]'::jsonb) from (
    select coalesce(r.projeto, '(sem projeto)') as projeto,
           count(*) filter (where r.estado = 'em_andamento') as em_andamento,
           count(*) filter (where r.estado = 'parada') as paradas,
           jsonb_agg(to_jsonb(r) order by r.atualizado_em desc) as tarefas
      from painel.registro_tarefas r
     where r.estado in ('em_andamento', 'parada')
       and (nullif(p->>'grupo', '') is null or r.grupo = p->>'grupo')
       and (nullif(p->>'conta_label', '') is null or r.conta_label = p->>'conta_label')
     group by coalesce(r.projeto, '(sem projeto)')) g;
$fn$;

-- Limpeza diária: apaga só as finalizadas e audita (quando, quantidade, projetos, ids resumidos).
create or replace function painel.atlas_limpar_finalizadas() returns jsonb
language plpgsql security definer set search_path = painel, public as $fn$
declare v_n int; v_proj text[]; v_ids jsonb; v_quando timestamptz := now();
begin
  with del as (delete from painel.registro_tarefas where estado = 'finalizada'
               returning id, projeto, titulo, finalizada_em)
  select count(*)::int,
         coalesce(array_agg(distinct coalesce(projeto, '(sem projeto)')), '{}'),
         coalesce(jsonb_agg(jsonb_build_object('id', id, 'projeto', projeto, 'titulo', left(titulo, 80), 'finalizada_em', finalizada_em)
                  order by finalizada_em), '[]'::jsonb)
    into v_n, v_proj, v_ids from del;
  perform painel.atlas_auditar(jsonb_build_object(
    'quando', v_quando, 'ator', 'atlas', 'acao', 'limpeza_diaria', 'alvo', 'painel.registro_tarefas', 'registros', v_n,
    'projetos', to_jsonb(v_proj),
    'detalhes', jsonb_build_object(
      'removidas', case when v_n > 200 then (select jsonb_agg(x) from (select x from jsonb_array_elements(v_ids) x limit 200) s) else v_ids end,
      'truncado', v_n > 200)));
  return jsonb_build_object('quando', v_quando, 'registros', v_n, 'projetos', to_jsonb(v_proj));
end $fn$;

-- ---------------------------------------------------------------- visões para o painel
create or replace view painel.v_contas_ativas as
  select c.camada, c.provider, c.conta_ativa, c.grupo_ativo, c.motivo, c.trocada_em, c.trocada_por,
         a.state as conta_state, a.limit_resets_at, a.failover_order
    from painel.contas_ativas c left join painel.ai_accounts a on a.label = c.conta_ativa;
create or replace view painel.v_registro_tarefas_abertas as
  select r.*, jsonb_array_length(r.worker_links) as n_worker_links
    from painel.registro_tarefas r where r.estado in ('em_andamento', 'parada');
comment on view painel.v_contas_ativas is 'Conta ativa por camada com estado e retorno do limite (para o painel).';
comment on view painel.v_registro_tarefas_abertas is 'Tarefas em andamento e paradas do registro permanente (para o painel).';
revoke all on painel.v_contas_ativas, painel.v_registro_tarefas_abertas from public, anon, authenticated;
grant select on painel.v_contas_ativas, painel.v_registro_tarefas_abertas to service_role;

-- ---------------------------------------------------------------- permissões das funções
revoke all on function painel.atlas_auditar(jsonb), painel.conta_ativa_ler(jsonb), painel.trocar_conta(jsonb),
  painel.registro_tarefa_gravar(jsonb), painel.registro_tarefa_estado(jsonb), painel.registro_tarefa_worker_link(jsonb),
  painel.registro_tarefas_listar(jsonb), painel.registro_tarefas_abertas_por_projeto(jsonb), painel.atlas_limpar_finalizadas()
  from public, anon, authenticated;
grant execute on function painel.atlas_auditar(jsonb), painel.conta_ativa_ler(jsonb), painel.trocar_conta(jsonb),
  painel.registro_tarefa_gravar(jsonb), painel.registro_tarefa_estado(jsonb), painel.registro_tarefa_worker_link(jsonb),
  painel.registro_tarefas_listar(jsonb), painel.registro_tarefas_abertas_por_projeto(jsonb), painel.atlas_limpar_finalizadas()
  to service_role;
revoke all on function painel.registro_tarefas_antes(), painel._registro_notifica() from public, anon, authenticated;

-- ---------------------------------------------------------------- seed (só se a linha ainda não existe)
-- Conta de cada camada: a de menor failover_order do provider. Grok: grupo principal. DÚVIDA registrada: o Gabriel disse que a
-- conta principal do Grok acabou os créditos (03/11); o banco não diz qual rótulo é a secundária (grok-1 está [CONFIRMAR], sem
-- login no cofre), então grava-se grok-2/principal e a troca para a secundária é feita pelo Atlas via painel.trocar_conta.
insert into painel.contas_ativas (camada, provider, conta_ativa, grupo_ativo, motivo, trocada_por)
select m.camada, m.provider, a.label, case when m.provider = 'grok' then 'principal' end, 'seed inicial (menor failover_order)', 'migration'
  from (values ('diretor', 'grok'), ('gerente', 'claude'), ('gerente', 'antigravity'), ('gerente', 'cursor'),
               ('worker', 'gpt'), ('worker', 'deepseek'), ('industria', 'colab')) m(camada, provider)
  cross join lateral (select label from painel.ai_accounts x where x.provider = m.provider order by failover_order, label limit 1) a
on conflict (camada, provider) do nothing;
