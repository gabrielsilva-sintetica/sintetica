-- Workers: chats de IA em guias de navegador (GPT, Grok, Gemini, Claude e outros na web), comandados por qualquer
-- agente, não só por um Grok Bot (pedido do Gabriel, 2026-10-30: "os variados chats de GPT, Grok, etc. que ficam no
-- navegador fazendo múltiplas tarefas, usando processamento separado dos coders, em diversos navegadores tanto do Grok
-- Bot quanto dos agentes como Claude").
--
-- Antes, um worker só entrava pelo `upsert_hosted_agent`, que exige um Grok Bot como pai; o chat aberto no navegador
-- embutido de uma sessão do Claude Code (ou no Chrome do Gabriel pelo Claude) não tinha onde entrar.
-- Agora:
--   * `painel.upsert_worker(p)`: registra ou atualiza o worker com quem o comanda (`commander`: slug de qualquer agente
--     — Grok Bot, sessão do Claude Code, Antigravity), o navegador (`browser`), a máquina (`host`) e a guia (`tab_url`).
--     Slug padrão `<comandante>--<tipo>--<nome>`; mesmo nome com outra guia ganha sufixo (não sobrescreve).
--     Se o comandante ainda não existe e vier `commander_kind`, ele é criado como agente solto (sem Grok Bot pai),
--     com `commander_name` e `host`: é assim que uma sessão do Claude Code se apresenta.
--   * `list_compute` passa a dizer o navegador pelo tipo do comandante quando o bot não gravou: "navegador do Grok"
--     (Grok Bot), "navegador do Claude" (Claude Code ou Claude na web), "navegador do Antigravity".
-- Mensagem a um worker vai ao Grok Bot acima dele (`_host_bot`); sem Grok Bot na linha, ao Task Giver.
-- SECURITY DEFINER, EXECUTE só para service_role. Aditiva e idempotente.

set search_path = painel, public;

create or replace function painel.upsert_worker(p jsonb) returns jsonb
language plpgsql security definer set search_path = painel, public as $fn$
declare v_cmd uuid; v_cmd_slug text; v_cmd_kind text; v_kind text; v_nome text; v_slug text; v_ref text; v_proj uuid;
        v_id uuid; v_status text; v_meta jsonb; v_prov text;
begin
  perform painel._need_object(p);
  v_cmd_slug := nullif(p->>'commander', '');
  if v_cmd_slug is null or not painel._slug_ok(v_cmd_slug) then
    raise exception 'comandante_obrigatorio: "commander" é o slug do agente que usa o navegador (Grok Bot, sessão do Claude Code…)' using errcode = '22023';
  end if;
  v_cmd := painel._agent_id(v_cmd_slug);
  if v_cmd is null then
    v_cmd_kind := nullif(p->>'commander_kind', '');
    if v_cmd_kind is null then
      raise exception 'agente_nao_encontrado: comandante "%" não existe; mande commander_kind (e commander_name, host) para criá-lo', v_cmd_slug using errcode = 'PT404';
    end if;
    if v_cmd_kind not in ('claude_code','antigravity','gpt','cursor_cloud','colab','claude_web','chatgpt_web','gemini_web',
                          'grok_web','cloud_vm','terminal','other') then
      raise exception 'tipo_invalido: commander_kind aceita os tipos de agente da frota (claude_code, antigravity, terminal…)' using errcode = '22023';
    end if;
    insert into painel.agents (slug, kind, display_name, role, surface, provider, host, status, last_seen_at, description)
    values (v_cmd_slug, v_cmd_kind, coalesce(nullif(p->>'commander_name', ''), v_cmd_slug), 'hosted',
            case v_cmd_kind when 'antigravity' then 'desktop_app' when 'claude_code' then 'cli' else null end,
            case v_cmd_kind when 'claude_code' then 'anthropic' when 'antigravity' then 'google' else null end,
            nullif(p->>'host', ''), 'online', now(), 'Agente que comanda workers no navegador.')
    returning id into v_cmd;
  end if;
  select kind into v_cmd_kind from painel.agents where id = v_cmd;

  v_kind := coalesce(nullif(p->>'kind', ''), 'other');
  if v_kind not in ('claude_web','chatgpt_web','gemini_web','grok_web','gpt','other') then
    raise exception 'tipo_invalido: kind de worker aceita claude_web, chatgpt_web, gemini_web, grok_web, gpt ou other' using errcode = '22023';
  end if;
  v_nome := nullif(btrim(p->>'name'), '');
  if v_nome is null then raise exception 'nome_obrigatorio: "name" é o título real do chat na guia' using errcode = '22023'; end if;
  v_ref := coalesce(nullif(p->>'tab_url', ''), nullif(p->>'external_ref', ''));
  v_status := coalesce(nullif(p->>'status', ''), 'online');
  if v_status not in ('online','idle','busy','offline','error') then
    raise exception 'status_invalido: status aceita online, idle, busy, offline ou error' using errcode = '22023';
  end if;
  if nullif(p->>'project', '') is not null then
    v_proj := painel._project_id(p->>'project');
    if v_proj is null then raise exception 'projeto_nao_encontrado: "%"', p->>'project' using errcode = 'PT404'; end if;
  end if;
  perform painel._need_meta(p->'metadata');
  v_meta := coalesce(nullif(p->'metadata', 'null'::jsonb), '{}'::jsonb)
         || jsonb_strip_nulls(jsonb_build_object('browser', nullif(p->>'browser', ''), 'host', nullif(p->>'host', ''),
                                                 'tab_url', nullif(p->>'tab_url', ''), 'worker', true));
  v_prov := coalesce(nullif(p->>'provider', ''), case v_kind when 'claude_web' then 'anthropic' when 'chatgpt_web' then 'openai'
                     when 'gpt' then 'openai' when 'gemini_web' then 'google' when 'grok_web' then 'xai' end);

  v_slug := coalesce(nullif(p->>'slug', ''), left(v_cmd_slug || '--' || replace(v_kind, '_', '-') || '--' || painel._slugify(v_nome), 120));
  if nullif(p->>'slug', '') is null and v_ref is not null
     and exists (select 1 from painel.agents a where a.slug = v_slug and a.external_ref is not null and a.external_ref <> v_ref) then
    v_slug := left(v_slug, 112) || '-' || substr(md5(v_ref), 1, 6);
  end if;

  insert into painel.agents (slug, kind, display_name, role, surface, provider, parent_agent_id, project_id, external_ref,
                             account_label, description, status, last_seen_at, metadata, host, retired_at)
  values (v_slug, v_kind, v_nome, 'hosted', 'browser', v_prov, v_cmd, v_proj, v_ref, nullif(p->>'account_label', ''),
          nullif(p->>'description', ''), v_status, now(), v_meta, nullif(p->>'host', ''),
          case when (p->>'retired')::boolean is true then now() end)
  on conflict (slug) do update set
    display_name    = v_nome,
    kind            = v_kind,
    surface         = 'browser',
    provider        = coalesce(v_prov, painel.agents.provider),
    parent_agent_id = v_cmd,
    project_id      = coalesce(v_proj, painel.agents.project_id),
    external_ref    = coalesce(v_ref, painel.agents.external_ref),
    account_label   = coalesce(nullif(p->>'account_label', ''), painel.agents.account_label),
    description     = coalesce(nullif(p->>'description', ''), painel.agents.description),
    status          = v_status,
    last_seen_at    = now(),
    host            = coalesce(nullif(p->>'host', ''), painel.agents.host),
    metadata        = painel.agents.metadata || v_meta,
    retired_at      = case when (p->>'retired')::boolean is true then coalesce(painel.agents.retired_at, now())
                           when (p->>'retired')::boolean is false then null else painel.agents.retired_at end
  returning id into v_id;

  update painel.agents set last_seen_at = now() where id = v_cmd;
  return jsonb_build_object('agent_id', v_id, 'slug', v_slug, 'commander', v_cmd_slug, 'commander_kind', v_cmd_kind);
end $fn$;

-- Navegador padrão pelo tipo de quem comanda (quando o worker não gravou `browser`).
create or replace function painel._navegador_padrao(p_kind text) returns text
language sql immutable as $$
  select case p_kind when 'grok_bot' then 'navegador do Grok' when 'claude_code' then 'navegador do Claude'
                     when 'claude_web' then 'navegador do Claude' when 'antigravity' then 'navegador do Antigravity' end
$$;

-- list_compute: troca só a regra do navegador padrão dos workers (o resto igual à 20261030060000).
do $$
declare v_def text;
begin
  v_def := pg_get_functiondef('painel.list_compute(jsonb)'::regprocedure);
  if position('painel._navegador_padrao(b.kind)' in v_def) = 0 then
    v_def := replace(v_def, $r$case when b.kind = 'grok_bot' then 'navegador do Grok' end$r$, $r$painel._navegador_padrao(b.kind)$r$);
    execute v_def;
  end if;
end $$;

revoke all on function painel.upsert_worker(jsonb), painel._navegador_padrao(text) from public, anon, authenticated;
grant execute on function painel.upsert_worker(jsonb), painel._navegador_padrao(text) to service_role;
