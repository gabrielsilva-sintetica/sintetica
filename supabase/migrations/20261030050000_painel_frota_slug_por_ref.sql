-- Frota: dois agentes com o mesmo nome não se sobrescrevem mais (testes da frota, 2026-10-30).
--
-- O slug padrão de `upsert_hosted_agent` é <bot>--<tipo>--<nome>. Dois Cloud Agents que o Cursor chamou igual
-- ("Listagem arquivos processo", um pela API e outro pelo navegador) caíam no mesmo slug, e o segundo apagava o
-- primeiro. Agora, sem `slug` explícito, se já existe um agente com esse slug e outro `external_ref`, o novo ganha um
-- sufixo de 6 caracteres do ref. O mesmo ref continua atualizando o mesmo agente (renomear, mudar estado, aposentar).
-- Só a função muda (mesma assinatura e permissões). Idempotente.

set search_path = painel, public;

create or replace function painel.upsert_hosted_agent(p jsonb) returns jsonb
language plpgsql security definer set search_path = painel, public as $fn$
declare v_bot uuid; v_bot_slug text; v_kind text; v_slug text; v_nome text; v_proj uuid; v_id uuid; v_status text; v_surface text;
begin
  perform painel._need_object(p);
  v_bot_slug := nullif(p->>'bot', '');
  v_bot := painel._agent_id(v_bot_slug);
  if v_bot is null or not exists (select 1 from painel.agents where id = v_bot and kind = 'grok_bot') then
    raise exception 'bot_nao_encontrado: "bot" tem de ser o slug de um Grok Bot registrado' using errcode = 'PT404';
  end if;
  v_kind := coalesce(nullif(p->>'kind', ''), 'other');
  if v_kind not in ('claude_code','antigravity','gpt','cursor_cloud','colab','claude_web','chatgpt_web','gemini_web',
                    'grok_web','cloud_vm','terminal','sim_studio','other') then
    raise exception 'tipo_invalido: kind aceita claude_code, antigravity, gpt, cursor_cloud, colab, claude_web, chatgpt_web, gemini_web, grok_web, cloud_vm, terminal ou other' using errcode = '22023';
  end if;
  v_nome := nullif(p->>'name', '');
  if v_nome is null then raise exception 'nome_obrigatorio: "name" diz o que é (ex.: "Claude Code · K2CON · API de pagamentos")' using errcode = '22023'; end if;
  v_slug := coalesce(nullif(p->>'slug', ''), left(v_bot_slug || '--' || replace(v_kind, '_', '-') || '--' || painel._slugify(v_nome), 120));
  -- Mesmo nome, outro chat/sessão/máquina (ref diferente): ganha sufixo do ref e não sobrescreve o que já existe.
  if nullif(p->>'slug', '') is null and nullif(p->>'external_ref', '') is not null
     and exists (select 1 from painel.agents a where a.slug = v_slug and a.external_ref is not null
                   and a.external_ref <> p->>'external_ref') then
    v_slug := left(v_slug, 112) || '-' || substr(md5(p->>'external_ref'), 1, 6);
  end if;
  v_status := coalesce(nullif(p->>'status', ''), 'online');
  if v_status not in ('online','idle','busy','offline','error') then
    raise exception 'status_invalido: status aceita online, idle, busy, offline ou error' using errcode = '22023';
  end if;
  v_surface := nullif(p->>'surface', '');
  if v_surface is not null and v_surface not in ('desktop_app','cli','browser','cloud_vm','colab_vm','api') then
    raise exception 'superficie_invalida: surface aceita desktop_app, cli, browser, cloud_vm, colab_vm ou api' using errcode = '22023';
  end if;
  if nullif(p->>'project', '') is not null then
    v_proj := painel._project_id(p->>'project');
    if v_proj is null then raise exception 'projeto_nao_encontrado: "%"', p->>'project' using errcode = 'PT404'; end if;
  end if;
  perform painel._need_meta(p->'metadata');

  insert into painel.agents (slug, kind, display_name, role, surface, provider, parent_agent_id, project_id, external_ref,
                             account_label, description, status, last_seen_at, metadata, retired_at)
  values (v_slug, v_kind, v_nome, 'hosted',
          coalesce(v_surface, case when v_kind like '%_web' then 'browser' when v_kind in ('cursor_cloud','cloud_vm') then 'cloud_vm'
                                   when v_kind = 'colab' then 'colab_vm' when v_kind = 'antigravity' then 'desktop_app' else 'cli' end),
          coalesce(nullif(p->>'provider', ''), case v_kind when 'claude_code' then 'anthropic' when 'claude_web' then 'anthropic'
                                   when 'antigravity' then 'google' when 'gemini_web' then 'google' when 'colab' then 'google'
                                   when 'gpt' then 'openai' when 'chatgpt_web' then 'openai' when 'grok_web' then 'xai'
                                   when 'cursor_cloud' then 'cursor' else null end),
          v_bot, v_proj, nullif(p->>'external_ref', ''), nullif(p->>'account_label', ''), nullif(p->>'description', ''),
          v_status, now(), coalesce(nullif(p->'metadata', 'null'::jsonb), '{}'::jsonb),
          case when (p->>'retired')::boolean is true then now() end)
  on conflict (slug) do update set
    display_name    = v_nome,
    kind            = v_kind,
    parent_agent_id = v_bot,
    surface         = coalesce(v_surface, painel.agents.surface),
    provider        = coalesce(nullif(p->>'provider', ''), painel.agents.provider),
    project_id      = coalesce(v_proj, painel.agents.project_id),
    external_ref    = coalesce(nullif(p->>'external_ref', ''), painel.agents.external_ref),
    account_label   = coalesce(nullif(p->>'account_label', ''), painel.agents.account_label),
    description     = coalesce(nullif(p->>'description', ''), painel.agents.description),
    status          = v_status,
    last_seen_at    = now(),
    metadata        = painel.agents.metadata || coalesce(nullif(p->'metadata', 'null'::jsonb), '{}'::jsonb),
    retired_at      = case when (p->>'retired')::boolean is true then coalesce(painel.agents.retired_at, now())
                           when (p->>'retired')::boolean is false then null else painel.agents.retired_at end
  returning id into v_id;

  update painel.agents set last_seen_at = now() where id = v_bot;
  return jsonb_build_object('agent_id', v_id, 'slug', v_slug, 'bot', v_bot_slug);
end $fn$;
