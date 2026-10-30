-- DeepSeek no fluxo de Workers (pedido do Gabriel, 2026-10-30: "por ser ilimitado e 100% free"). O chat do DeepSeek
-- na web (chat.deepseek.com), logado numa das contas que o Grok Machine já tem, vira worker como os chats do Claude, do
-- ChatGPT, do Gemini e do Grok: tipo `deepseek_web`, provedor `deepseek`, superfície `browser`.
-- Muda: os tipos aceitos em agents, commands e runs; o provedor nas contas de IA (com a conta `deepseek-1`); as
-- funções que conhecem os tipos de worker (`upsert_hosted_agent`, `upsert_worker`, `list_compute`) e o nome limpo
-- (`_nome_do_agente` tira o prefixo "DeepSeek ·"). Aditiva e idempotente.

set search_path = painel, public;

alter table painel.agents drop constraint if exists agents_kind_check;
alter table painel.agents add constraint agents_kind_check check (kind in (
  'grok_bot','claude_code','antigravity','gpt','cursor_cloud','colab','sim_studio','panel_agent',
  'claude_web','chatgpt_web','gemini_web','grok_web','deepseek_web','cloud_vm','terminal','other'));

alter table painel.commands drop constraint if exists commands_target_tool_check;
alter table painel.commands add constraint commands_target_tool_check check (target_tool in (
  'claude_code','antigravity','gpt','cursor_cloud','colab','shell',
  'claude_web','chatgpt_web','gemini_web','grok_web','deepseek_web','cloud_vm','terminal','grok_bot','other'));

alter table painel.runs drop constraint if exists runs_tool_check;
alter table painel.runs add constraint runs_tool_check check (tool in (
  'claude_code','antigravity','gpt','cursor_cloud','colab','grok_bot','shell','sim_studio',
  'claude_web','chatgpt_web','gemini_web','grok_web','deepseek_web','cloud_vm','terminal','other'));

alter table painel.ai_accounts drop constraint if exists ai_accounts_provider_check;
alter table painel.ai_accounts add constraint ai_accounts_provider_check check (provider in (
  'claude','antigravity','gpt','cursor','grok','colab','gemini','deepseek','github','google','vercel','supabase','fly','other'));

insert into painel.ai_accounts (provider, label, state, failover_order, notes)
select 'deepseek', 'deepseek-1', 'active', coalesce((select max(failover_order) from painel.ai_accounts), 0) + 1,
       'DeepSeek na web (chat.deepseek.com), gratuito e sem limite de uso; logado pelo Grok Machine na janela normal do navegador. Worker deepseek_web.'
 where not exists (select 1 from painel.ai_accounts where label = 'deepseek-1');

-- As funções que conhecem os tipos de worker: troca só as listas (o resto igual), com checagem do texto esperado.
do $$
declare v text; v0 text;
begin
  -- upsert_hosted_agent: aceita deepseek_web e põe o provedor
  v := pg_get_functiondef('painel.upsert_hosted_agent(jsonb)'::regprocedure);
  if position('deepseek_web' in v) = 0 then
    v0 := v;
    v := replace(v, $a$'grok_web','cloud_vm','terminal','sim_studio','other')$a$, $a$'grok_web','deepseek_web','cloud_vm','terminal','sim_studio','other')$a$);
    v := replace(v, $a$gemini_web, grok_web, cloud_vm, terminal ou other$a$, $a$gemini_web, grok_web, deepseek_web, cloud_vm, terminal ou other$a$);
    v := replace(v, $a$when 'grok_web' then 'xai'$a$, $a$when 'grok_web' then 'xai' when 'deepseek_web' then 'deepseek'$a$);
    if v = v0 or position($a$'deepseek_web' then 'deepseek'$a$ in v) = 0 then raise exception 'upsert_hosted_agent sem o texto esperado'; end if;
    execute v;
  end if;

  -- upsert_worker: aceita deepseek_web e põe o provedor
  v := pg_get_functiondef('painel.upsert_worker(jsonb)'::regprocedure);
  if position('deepseek_web' in v) = 0 then
    v0 := v;
    v := replace(v, $a$('claude_web','chatgpt_web','gemini_web','grok_web','gpt','other')$a$, $a$('claude_web','chatgpt_web','gemini_web','grok_web','deepseek_web','gpt','other')$a$);
    v := replace(v, $a$gemini_web, grok_web, gpt ou other$a$, $a$gemini_web, grok_web, deepseek_web, gpt ou other$a$);
    v := replace(v, $a$when 'grok_web' then 'xai' end$a$, $a$when 'grok_web' then 'xai' when 'deepseek_web' then 'deepseek' end$a$);
    if v = v0 or position($a$'deepseek_web' then 'deepseek'$a$ in v) = 0 then raise exception 'upsert_worker sem o texto esperado'; end if;
    execute v;
  end if;

  -- list_compute: deepseek_web é worker
  v := pg_get_functiondef('painel.list_compute(jsonb)'::regprocedure);
  if position('deepseek_web' in v) = 0 then
    v0 := v;
    v := replace(v, $a$a.kind in ('claude_web', 'chatgpt_web', 'gemini_web', 'grok_web')$a$, $a$a.kind in ('claude_web', 'chatgpt_web', 'gemini_web', 'grok_web', 'deepseek_web')$a$);
    if v = v0 then raise exception 'list_compute sem o texto esperado'; end if;
    execute v;
  end if;

  -- nome limpo: "DeepSeek · Pesquisa X" vira "Pesquisa X"
  v := pg_get_functiondef('painel._nome_do_agente(text,text)'::regprocedure);
  if position('deep' in lower(v)) = 0 then
    v0 := v;
    v := replace(v, $a$(claude[ -]?code|claude|$a$, $a$(claude[ -]?code|claude|deep ?seek|$a$);
    if v = v0 then raise exception '_nome_do_agente sem o texto esperado'; end if;
    execute v;
  end if;
end $$;
