-- Manual de Bordo e camadas da frota (pedido do Gabriel, 2026-10-30): a inteligência de uso de cada camada — Diretores
-- (Grok Bots), Gerentes (coders de desktop), Agentes (especialistas), Fábricas (VMs) e Workers (chats de navegador) —
-- no banco, no MD (docs/integracoes/manual-de-bordo.md) e na BASE do Vega; e a homologação do Origin como Worker e do
-- Cursor Cloud como Fábrica de repositório.
--
-- * `agents.camada`: sol | diretor | gerente | agente | fabrica | worker, calculada pelo tipo (gatilho), ou fixada em
--   `metadata.camada`. Aparece na frota, em `compute` e no rádio.
-- * Tipo novo `origin_web` (chat do Origin do Cursor, no navegador): Worker, provedor `cursor`. Os chats do Origin já
--   registrados como `cursor_cloud` com `metadata.via = 'origin'` passam para ele.
-- * Agente aposentado fica sempre `offline` (o worker do DeepSeek tinha ficado `online` depois de aposentado).
-- * `painel.manual_de_bordo`: uma linha por ferramenta (homologada ou candidata), com o nome na narrativa, para que
--   serve, quando não usar, conta, custo e como chamar. `painel.list_manual_de_bordo(p)` lê.
-- Aditiva e idempotente.

set search_path = painel, public;

-- ---------------------------------------------------------------- 1. tipo origin_web
alter table painel.agents drop constraint if exists agents_kind_check;
alter table painel.agents add constraint agents_kind_check check (kind in (
  'grok_bot','claude_code','antigravity','gpt','cursor_cloud','colab','sim_studio','panel_agent',
  'claude_web','chatgpt_web','gemini_web','grok_web','deepseek_web','origin_web','cloud_vm','terminal','other'));
alter table painel.commands drop constraint if exists commands_target_tool_check;
alter table painel.commands add constraint commands_target_tool_check check (target_tool in (
  'claude_code','antigravity','gpt','cursor_cloud','colab','shell',
  'claude_web','chatgpt_web','gemini_web','grok_web','deepseek_web','origin_web','cloud_vm','terminal','grok_bot','other'));
alter table painel.runs drop constraint if exists runs_tool_check;
alter table painel.runs add constraint runs_tool_check check (tool in (
  'claude_code','antigravity','gpt','cursor_cloud','colab','grok_bot','shell','sim_studio',
  'claude_web','chatgpt_web','gemini_web','grok_web','deepseek_web','origin_web','cloud_vm','terminal','other'));

-- ---------------------------------------------------------------- 2. camada
alter table painel.agents add column if not exists camada text;
alter table painel.agents drop constraint if exists agents_camada_check;
alter table painel.agents add constraint agents_camada_check check (camada is null or camada in
  ('sol','diretor','gerente','agente','fabrica','worker'));
create index if not exists agents_camada_idx on painel.agents (camada) where retired_at is null;

create or replace function painel._camada_do_agente(p_kind text, p_surface text, p_meta jsonb) returns text
language sql immutable as $$
  select coalesce(nullif(p_meta->>'camada', ''), case
    when p_kind = 'panel_agent' then 'sol'
    when p_kind = 'grok_bot' then 'diretor'
    when p_kind in ('claude_web','chatgpt_web','gemini_web','grok_web','deepseek_web','origin_web') then 'worker'
    when p_kind = 'gpt' and p_surface = 'browser' then 'worker'
    when p_kind in ('claude_code','antigravity','gpt','terminal') then 'gerente'
    when p_kind in ('cursor_cloud','colab','cloud_vm') then 'fabrica'
    when p_kind = 'sim_studio' then 'agente'
    when p_surface = 'browser' then 'worker'
    else 'agente' end)
$$;

-- Gatilho: camada pelo tipo; aposentado = offline.
create or replace function painel._agente_camada_e_estado() returns trigger
language plpgsql set search_path = painel, public as $fn$
begin
  new.camada := painel._camada_do_agente(new.kind, new.surface, coalesce(new.metadata, '{}'::jsonb));
  if new.retired_at is not null and new.status is distinct from 'offline' then
    new.status := 'offline';
  end if;
  return new;
end $fn$;
drop trigger if exists trg_agents_camada on painel.agents;
create trigger trg_agents_camada before insert or update on painel.agents
  for each row execute function painel._agente_camada_e_estado();

-- os que já existem: chats do Origin viram origin_web; camada e estado recalculados pelo gatilho
update painel.agents set kind = 'origin_web', surface = 'browser', provider = 'cursor'
 where kind = 'cursor_cloud' and metadata->>'via' = 'origin';
update painel.agents set camada = camada;

-- ---------------------------------------------------------------- 3. funções que conhecem os tipos (troca só as listas)
do $$
declare v text; v0 text;
begin
  v := pg_get_functiondef('painel.upsert_hosted_agent(jsonb)'::regprocedure);
  if position('origin_web' in v) = 0 then
    v0 := v;
    v := replace(v, $a$'deepseek_web','cloud_vm','terminal','sim_studio','other')$a$, $a$'deepseek_web','origin_web','cloud_vm','terminal','sim_studio','other')$a$);
    v := replace(v, $a$deepseek_web, cloud_vm, terminal ou other$a$, $a$deepseek_web, origin_web, cloud_vm, terminal ou other$a$);
    v := replace(v, $a$when 'deepseek_web' then 'deepseek'$a$, $a$when 'deepseek_web' then 'deepseek' when 'origin_web' then 'cursor'$a$);
    if v = v0 or position($a$'origin_web' then 'cursor'$a$ in v) = 0 then raise exception 'upsert_hosted_agent sem o texto esperado'; end if;
    execute v;
  end if;

  v := pg_get_functiondef('painel.upsert_worker(jsonb)'::regprocedure);
  if position('origin_web' in v) = 0 then
    v0 := v;
    v := replace(v, $a$('claude_web','chatgpt_web','gemini_web','grok_web','deepseek_web','gpt','other')$a$, $a$('claude_web','chatgpt_web','gemini_web','grok_web','deepseek_web','origin_web','gpt','other')$a$);
    v := replace(v, $a$grok_web, deepseek_web, gpt ou other$a$, $a$grok_web, deepseek_web, origin_web, gpt ou other$a$);
    v := replace(v, $a$when 'deepseek_web' then 'deepseek' end$a$, $a$when 'deepseek_web' then 'deepseek' when 'origin_web' then 'cursor' end$a$);
    if v = v0 or position($a$'origin_web' then 'cursor'$a$ in v) = 0 then raise exception 'upsert_worker sem o texto esperado'; end if;
    execute v;
  end if;

  -- list_compute: Fábricas = camada fabrica; Workers = camada worker; e cada item traz a camada
  v := pg_get_functiondef('painel.list_compute(jsonb)'::regprocedure);
  if position('a.camada' in v) = 0 then
    v0 := v;
    v := replace(v, $a$where a.kind in ('cloud_vm', 'cursor_cloud', 'colab', 'terminal')$a$, $a$where (a.camada = 'fabrica' or a.kind = 'terminal')$a$);
    v := replace(v, $a$where (a.kind in ('claude_web', 'chatgpt_web', 'gemini_web', 'grok_web', 'deepseek_web')
            or (a.surface = 'browser' and a.kind not in ('cloud_vm', 'cursor_cloud', 'colab', 'terminal', 'grok_bot')))$a$,
                    $a$where a.camada = 'worker'$a$);
    v := replace(v, $a$'slug', a.slug, 'name', a.display_name, 'kind', a.kind, 'provider', a.provider, 'surface', a.surface,$a$,
                    $a$'slug', a.slug, 'name', a.display_name, 'kind', a.kind, 'camada', a.camada, 'provider', a.provider, 'surface', a.surface,$a$);
    v := replace(v, $a$'slug', a.slug, 'name', a.display_name, 'kind', a.kind, 'provider', a.provider,
             'status', a.status,$a$, $a$'slug', a.slug, 'name', a.display_name, 'kind', a.kind, 'camada', a.camada, 'provider', a.provider,
             'status', a.status,$a$);
    if (length(v) - length(replace(v, 'a.camada', ''))) / length('a.camada') < 4 then
      raise exception 'list_compute sem o texto esperado';
    end if;
    execute v;
  end if;

  -- cartão da frota traz a camada
  v := pg_get_functiondef('painel._agent_card(painel.agents)'::regprocedure);
  if position('camada' in v) = 0 then
    v0 := v;
    v := replace(v, $a$'id', a.id, 'slug', a.slug, 'kind', a.kind,$a$, $a$'id', a.id, 'slug', a.slug, 'kind', a.kind, 'camada', a.camada,$a$);
    if v = v0 then raise exception '_agent_card sem o texto esperado'; end if;
    execute v;
  end if;

  -- personagem do rádio traz a camada
  v := pg_get_functiondef('painel._personagem(text)'::regprocedure);
  if position('camada' in v) = 0 then
    v0 := v;
    v := replace(v, $a$jsonb_build_object('slug', 'vega', 'nome', 'Vega', 'papel', 'vega')$a$, $a$jsonb_build_object('slug', 'vega', 'nome', 'Vega', 'papel', 'vega', 'camada', 'sol')$a$);
    v := replace(v, $a$'papel', coalesce(a.role, a.kind))$a$, $a$'papel', coalesce(a.role, a.kind), 'camada', a.camada)$a$);
    if v = v0 then raise exception '_personagem sem o texto esperado'; end if;
    execute v;
  end if;
end $$;

-- ---------------------------------------------------------------- 4. Manual de Bordo
create table if not exists painel.manual_de_bordo (
  slug          text primary key,
  camada        text not null check (camada in ('sol','diretor','gerente','agente','fabrica','worker')),
  nome          text not null,
  narrativa     text not null,
  tipo          text,
  provedor      text,
  onde          text,
  conta         text,
  custo         text not null,
  para_que      text[] not null default '{}',
  nao_usar      text[] not null default '{}',
  como_chamar   text,
  limites       text,
  status        text not null default 'homologado' check (status in ('homologado','candidato','fora')),
  ordem         int not null default 100,
  atualizado_em timestamptz not null default now()
);
alter table painel.manual_de_bordo enable row level security;
revoke all on painel.manual_de_bordo from public, anon, authenticated;

create or replace function painel.list_manual_de_bordo(p jsonb default '{}'::jsonb) returns jsonb
language sql stable security definer set search_path = painel, public as $fn$
  select jsonb_build_object(
    'camadas', jsonb_build_array(
      jsonb_build_object('camada', 'sol', 'nome', 'Sol', 'narrativa', 'O Vega: decide, conversa com o Gabriel e despacha.'),
      jsonb_build_object('camada', 'diretor', 'nome', 'Diretores', 'narrativa', 'Estações de comando: os Grok Bots que orquestram, criam e operam os outros, 24 h por rotina.'),
      jsonb_build_object('camada', 'gerente', 'nome', 'Gerentes', 'narrativa', 'Cruzadores: os coders de desktop que tocam o trabalho de código com contexto e repositório.'),
      jsonb_build_object('camada', 'agente', 'nome', 'Agentes', 'narrativa', 'Especialistas: agentes de função fixa (Distilla, Zombee, Prompt-Lens, Veluna).'),
      jsonb_build_object('camada', 'fabrica', 'nome', 'Fábricas', 'narrativa', 'Estaleiros e fundições: máquinas que sobem, executam e somem (Cursor Cloud, Colab).'),
      jsonb_build_object('camada', 'worker', 'nome', 'Workers', 'narrativa', 'Drones: chats de navegador para tarefas curtas e baratas (DeepSeek, Gemini, ChatGPT, Grok, Claude, Origin).')),
    'itens', coalesce((select jsonb_agg(to_jsonb(m) - 'atualizado_em' || jsonb_build_object('atualizado_em', m.atualizado_em)
                                        order by array_position(array['sol','diretor','gerente','agente','fabrica','worker'], m.camada), m.ordem, m.nome)
                         from painel.manual_de_bordo m
                        where (nullif(p->>'camada', '') is null or m.camada = p->>'camada')
                          and (nullif(p->>'status', '') is null or m.status = p->>'status')), '[]'::jsonb))
$fn$;
revoke all on function painel.list_manual_de_bordo(jsonb), painel._camada_do_agente(text, text, jsonb) from public, anon, authenticated;
grant execute on function painel.list_manual_de_bordo(jsonb), painel._camada_do_agente(text, text, jsonb) to service_role;

insert into painel.manual_de_bordo (slug, camada, nome, narrativa, tipo, provedor, onde, conta, custo, para_que, nao_usar, como_chamar, limites, status, ordem) values
-- Sol
('vega', 'sol', 'Vega', 'O Sol', 'panel_agent', 'anthropic', 'painel (Fly)', 'API do Claude', 'API do Claude, com teto por usuário (Gabriel e Bruno)',
 array['conversar com o Gabriel e o Bruno','decidir quem faz o quê pelo Manual de Bordo','despachar para os Diretores','ler métricas, frota e rádio'],
 array['executar código pesado ou leitura longa (delegue)'], 'chat do painel', 'teto mensal por usuário', 'homologado', 1),
-- Diretores
('grok-machine', 'diretor', 'Grok Machine', 'Estação de comando · Máquina', 'grok_bot', 'xai', 'máquina do Grok', 'SuperGrok', 'incluso na assinatura',
 array['manter programas, CLIs e logins da máquina','check-up diário e rodízio de contas','homologar ferramenta nova'], array['executar tarefa de projeto (é do bot de tarefa)'],
 'pedir_ao_bot_central, papel machine, intenção machine_job', 'rotina de 5 min', 'homologado', 10),
('grok-task-giver', 'diretor', 'Task Giver', 'Estação de comando · Despacho', 'grok_bot', 'xai', 'máquina do Grok', 'SuperGrok', 'incluso na assinatura',
 array['criar um bot de tarefa por pedido, com agentes a abrir','receber packets'], array['executar a tarefa ele mesmo'],
 'pedir_ao_bot_central, papel task_giver, intenção create_bot', 'rotina de 5 min', 'homologado', 11),
('grok-vega-chat', 'diretor', 'VEGA Chat', 'Estação de comando · Escuta', 'grok_bot', 'xai', 'máquina do Grok', 'SuperGrok', 'incluso na assinatura',
 array['responder o que acontece na máquina com evidência','escrever o rádio da galáxia a cada ciclo'], array['mudar código'],
 'pedir_ao_bot_central, papel vega_chat, intenção ask', 'rotina de 5 min', 'homologado', 12),
('grok-vega-retro', 'diretor', 'VEGA Retro', 'Estação de comando · Estaleiro do próprio painel', 'grok_bot', 'xai', 'máquina do Grok', 'SuperGrok', 'incluso na assinatura',
 array['mudar o Vega, o painel e os bots com aviso antes e depois','peças da constelação de projeto novo'], array['publicar de branch ou clone parado (só da main atualizada)'],
 'pedir_ao_bot_central, papel vega_retro, intenção self_update', 'rotina de 5 min', 'homologado', 13),
('bot-de-tarefa', 'diretor', 'Bot de tarefa', 'Estação de tarefa', 'grok_bot', 'xai', 'máquina do Grok', 'SuperGrok', 'incluso na assinatura',
 array['tocar uma tarefa do começo ao fim, abrindo Gerentes, Fábricas e Workers','responder na conversa do Vega'], array['durar além da tarefa (aposente no fim)'],
 'criado pelo Task Giver', 'rotina de 5 min', 'homologado', 14),
('cobaia', 'diretor', 'Cobaia', 'Estação de testes', 'grok_bot', 'xai', 'máquina do Grok', 'SuperGrok', 'incluso na assinatura',
 array['testes de ponta a ponta','reserva de central não registrado'], array['trabalho principal'], 'falar_com_agente grok-bot-1', 'rotina de 5 min', 'homologado', 15),
-- Gerentes
('claude-code', 'gerente', 'Claude Code', 'Cruzador · Arquitetura', 'claude_code', 'anthropic', 'máquina do Grok e PC do Gabriel', 'claude-max-1 e claude-max-2 (rodízio)', 'incluso no Claude Max (janelas de 5 h)',
 array['arquitetura, API Rust, banco e migrations','mudanças grandes com testes','revisão de código'], array['transformação simples de arquivo (GPT de desktop)','texto ou pesquisa (DeepSeek)'],
 'AGENTES A ABRIR do bot de tarefa', 'limite de 5 h por conta; o Grok Machine troca de conta', 'homologado', 20),
('antigravity', 'gerente', 'Antigravity', 'Cruzador · Interface', 'antigravity', 'google', 'máquina do Grok (desktop)', 'antigravity-1 e antigravity-2', 'incluso no plano Google',
 array['interface e front-end de nível médio','componentes e telas'], array['banco e API'], 'AGENTES A ABRIR do bot de tarefa', 'cota por conta', 'homologado', 21),
('gpt-desktop', 'gerente', 'GPT de desktop', 'Cruzador · Oficina', 'gpt', 'openai', 'máquina do Grok (Codex CLI); PC (app ChatGPT)', 'gpt-pessoal (gpt-plus-1)', 'incluso no ChatGPT Plus, sem API',
 array['transformar arquivos pequenos (imagem, JSON, CSV, SVG)','scripts simples','revisão rápida'], array['código grande ou de arquitetura'],
 'env -u OPENAI_API_KEY codex exec --sandbox workspace-write --approve-for-me -C <pasta> "<tarefa>"', 'limite do plano', 'homologado', 22),
('cursor-cli', 'gerente', 'Cursor CLI', 'Cruzador · Reserva de código', 'terminal', 'cursor', 'máquina do Grok (worktree)', 'cursor-1', 'incluso no plano Super',
 array['código com branch quando as Fábricas do Cursor estiverem em incidente'], array['uso normal (a Fábrica do Cursor pela API é o padrão)'],
 'env -u CURSOR_AUTH_TOKEN agent -p --force "<tarefa>" numa worktree', 'uso semanal do plano', 'homologado', 23),
('qwen-code', 'gerente', 'Qwen Code', 'Cruzador (candidato)', 'terminal', 'alibaba', 'máquina do Grok', '-', 'API gratuita a confirmar',
 array['código de reserva gratuito, se a API gratuita se confirmar'], array['usar antes de homologar'], 'a homologar pelo Grok Machine', 'a conferir', 'candidato', 29),
-- Agentes
('distilla', 'agente', 'Distilla', 'Especialista · Front-end', 'other', 'anthropic', 'painel', 'API do Claude', 'API do Claude',
 array['front-end com o repositório de componentes da Sintetica'], array['banco e API'], 'delegação do Vega', '-', 'homologado', 30),
('zombee', 'agente', 'Zombee', 'Especialista · Vendas (SDR)', 'sim_studio', '-', 'Sim Studio', '-', 'a definir',
 array['prospecção e SDR'], array['-'], 'a definir', '-', 'candidato', 31),
('prompt-lens', 'agente', 'Prompt-Lens', 'Especialista · Prompts', 'other', '-', '-', '-', 'a definir',
 array['refinar prompts de imagem e texto'], array['-'], 'a definir', '-', 'candidato', 32),
('veluna', 'agente', 'Veluna', 'Especialista (futuro)', 'other', '-', '-', '-', 'a definir',
 array['produto Veluna (a definir)'], array['-'], 'a definir', '-', 'candidato', 33),
-- Fábricas
('cursor-cloud', 'fabrica', 'Cursor Cloud', 'Estaleiro de repositório', 'cursor_cloud', 'cursor', 'VM do Cursor (sobe e some)', 'cursor-1 (CURSOR_API_KEY)', 'incluso no plano Super; depois, créditos (limite adicional "Not set")',
 array['tarefa de código numa branch própria, a partir da main','várias em paralelo, sem ocupar a máquina do Grok'], array['quando status.x.ai mostrar incidente (use o Cursor CLI)'],
 'POST /v1/agents (autoCreatePR false); registrar --tipo cursor_cloud', 'uso do plano', 'homologado', 40),
('colab', 'fabrica', 'Colab', 'Fundição de GPU', 'colab', 'google', 'VM do Google Colab', 'colab-1', 'gratuito com limite (GPU T4 não garantida)',
 array['processamento pesado, modelos e GPU'], array['código de repositório'], 'run_colab_job / colab CLI', 'sessões e unidades de computação', 'homologado', 41),
('maquina-do-grok', 'fabrica', 'Máquina do Grok', 'Sede', 'cloud_vm', 'xai', 'grok-bot-vm-418548245 (Debian 13, 8 vCPU, 15 GiB)', 'SuperGrok', 'incluso',
 array['onde rodam Diretores, Gerentes e navegadores','builds e testes leves'], array['GPU'], '-', 'disco e memória compartilhados', 'homologado', 42),
('kaggle', 'fabrica', 'Kaggle Notebooks', 'Fundição (candidata)', 'cloud_vm', 'google', 'VM do Kaggle', '-', 'gratuito, sem cartão (cerca de 30 h de GPU por semana)',
 array['GPU de reserva quando o Colab acabar'], array['usar antes de homologar'], 'a homologar pelo Grok Machine', '~30 h GPU/semana', 'candidato', 48),
('codespaces', 'fabrica', 'GitHub Codespaces', 'Estaleiro de CPU (candidato)', 'cloud_vm', 'github', 'VM do GitHub', 'gabrielsilva-sintetica', 'gratuito, 120 horas-núcleo por mês, sem GPU',
 array['build e testes do repositório fora da máquina do Grok'], array['usar antes de homologar'], 'a homologar pelo Grok Machine', '120 core-h/mês', 'candidato', 49),
-- Workers
('deepseek', 'worker', 'DeepSeek', 'Drone · Texto ilimitado', 'deepseek_web', 'deepseek', 'chat.deepseek.com (navegador do Grok)', 'deepseek-1 (Google pessoal do Gabriel)', 'gratuito, sem limite',
 array['primeiro destino de texto: pesquisa, raciocínio longo, revisão, resumo, tradução','scripts e códigos simples'], array['imagem e vídeo'],
 'a2a worker upsert --tipo deepseek_web', 'sem limite', 'homologado', 50),
('gemini-web', 'worker', 'Gemini no navegador', 'Drone · Imagem 4K e animação', 'gemini_web', 'google', 'gemini.google.com', 'google-sintetica', 'incluso no Google AI Pro',
 array['imagem 4K e animação complexa','pesquisa com o Google'], array['texto comum (DeepSeek)'], 'a2a worker upsert --tipo gemini_web', 'cota do plano', 'homologado', 51),
('chatgpt-web', 'worker', 'ChatGPT no navegador', 'Drone · Peça elaborada', 'chatgpt_web', 'openai', 'chatgpt.com', 'gpt-pessoal', 'incluso no ChatGPT Plus',
 array['peça de imagem elaborada (faixa alta)'], array['volume (Grok)'], 'a2a worker upsert --tipo chatgpt_web', 'cota do plano', 'homologado', 52),
('grok-web', 'worker', 'Grok no navegador', 'Drone · Volume', 'grok_web', 'xai', 'grok.com', 'SuperGrok', 'incluso',
 array['volume de imagem e vídeo','notícias e X'], array['peça de altíssimo nível (ChatGPT)'], 'a2a worker upsert --tipo grok_web', 'cota do plano', 'homologado', 53),
('claude-web', 'worker', 'Claude no navegador', 'Drone · Texto longo', 'claude_web', 'anthropic', 'claude.ai', 'claude-max', 'incluso no Claude Max',
 array['texto longo e revisão cuidadosa'], array['tarefa que o DeepSeek faz de graça'], 'a2a worker upsert --tipo claude_web', 'divide a cota com o Claude Code', 'homologado', 54),
('origin', 'worker', 'Origin', 'Drone · Repositório', 'origin_web', 'cursor', 'cursor.com/codebase (New Chat da lateral)', 'cursor-1', 'incluso no plano Super',
 array['tarefa pontual de repositório: limpeza, pesquisa no código, reorganização, merge, revisão de PR'], array['trabalho longo de código (Fábrica Cursor Cloud)'],
 'a2a worker upsert --tipo origin_web --metadados {"repo":"sintetica/sintetica"}', 'segue os Cloud Agents (status.x.ai)', 'homologado', 55),
('kimi-web', 'worker', 'Kimi no navegador', 'Drone (candidato)', 'other', 'moonshot', 'kimi.com', '-', 'gratuito com limite',
 array['pesquisa e contexto longo'], array['usar antes de homologar'], 'a homologar pelo Grok Machine', 'agente: cerca de 6 tarefas/mês no plano gratuito', 'candidato', 58),
('qwen-web', 'worker', 'Qwen Chat', 'Drone (candidato)', 'other', 'alibaba', 'chat.qwen.ai', '-', 'gratuito',
 array['texto e imagem de reserva'], array['usar antes de homologar'], 'a homologar pelo Grok Machine', 'a conferir', 'candidato', 59)
on conflict (slug) do update set
  camada = excluded.camada, nome = excluded.nome, narrativa = excluded.narrativa, tipo = excluded.tipo, provedor = excluded.provedor,
  onde = excluded.onde, conta = excluded.conta, custo = excluded.custo, para_que = excluded.para_que, nao_usar = excluded.nao_usar,
  como_chamar = excluded.como_chamar, limites = excluded.limites, status = excluded.status, ordem = excluded.ordem, atualizado_em = now();
