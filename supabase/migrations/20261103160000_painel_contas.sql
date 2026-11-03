-- Seção "Contas" do painel (ordem do Gabriel, 03/11/2026: "esse processo de adicionar contas precisa se tornar mais fácil ...
-- uma seção específica no painel para isso, que use do Atlas") e a conta de API da HermesAI.
--   * `painel.contas_catalogo`: os serviços que o assistente "Adicionar conta" oferece (campos do formulário, onde colar o
--     segredo, nome da variável de ambiente, chamada real barata que prova a conta). Fonte única: o painel e o Atlas leem daqui.
--   * `painel.ai_accounts` ganha: tipo, servico (do catálogo), env_var (só o NOME), llm_conta (valor em llm_usage.conta),
--     acesso_rotulo (rótulo no cofre `painel.acessos`) e metadata; estado novo `pending_login` (vaga aguardando login ou chave).
--   * Funções (todas `p jsonb`, só `service_role`): conta_nomes, conta_registrar, conta_estado, contas_catalogo_listar, contas_resumo.
--     O Atlas (services/agente/src/atlas/contas.ts) é quem executa o registro; o segredo vai do formulário ao cofre pela
--     painel-api e o Atlas só o LÊ do cofre para testar; nunca passa por conversa.
--   * `llm_usage.conta` aceita qualquer nome de conta de API (minúsculas, números, - e _); `hermes` é o novo.
--   * Seed: contas de API de hoje (Fernando, Gabriel) e a da HermesAI (vaga aguardando a chave, cofre e conexão prontos).
-- Aditiva e idempotente. Sem credenciais: só nomes de variáveis, rótulos e estados.
set search_path = painel, public;

-- ---------------------------------------------------------------- ai_accounts
alter table painel.ai_accounts add column if not exists tipo text;
alter table painel.ai_accounts add column if not exists servico text;
alter table painel.ai_accounts add column if not exists env_var text;
alter table painel.ai_accounts add column if not exists llm_conta text;
alter table painel.ai_accounts add column if not exists acesso_rotulo text;
alter table painel.ai_accounts add column if not exists metadata jsonb not null default '{}'::jsonb;
alter table painel.ai_accounts drop constraint if exists ai_accounts_tipo_check;
alter table painel.ai_accounts add constraint ai_accounts_tipo_check
  check (tipo is null or tipo in ('api_modelo', 'worker_navegador', 'vm', 'assinatura', 'outro'));

alter table painel.ai_accounts drop constraint if exists ai_accounts_state_check;
alter table painel.ai_accounts add constraint ai_accounts_state_check
  check (state in ('active', 'limit_reached', 'disabled', 'pending_login'));

alter table painel.ai_accounts drop constraint if exists ai_accounts_provider_check;
alter table painel.ai_accounts add constraint ai_accounts_provider_check check (provider in (
  'claude','antigravity','gpt','cursor','grok','colab','gemini','deepseek','github','google','vercel','supabase','fly','other',
  'claude_api','gemini_api','xai_api','openai_api'));

comment on column painel.ai_accounts.env_var is 'NOME da variável de ambiente da chave (nunca o valor; o valor está no cofre painel.acessos).';
comment on column painel.ai_accounts.llm_conta is 'Valor de painel.llm_usage.conta das chamadas cobradas nesta conta de API.';
comment on column painel.ai_accounts.acesso_rotulo is 'Rótulo do acesso no cofre painel.acessos (login e senha ou chave).';

-- llm_usage.conta: qualquer nome de conta de API (a lista fechada não comporta conta nova sem migration)
alter table painel.llm_usage drop constraint if exists llm_usage_conta_check;
alter table painel.llm_usage add constraint llm_usage_conta_check check (conta is null or conta ~ '^[a-z0-9][a-z0-9_-]{0,40}$');
comment on column painel.llm_usage.conta is 'Conta da API que cobrou a chamada: vega | spider (conta do Fernando), distilla (conta do Gabriel), hermes (HermesAI), assinatura (VPS, custo 0) ou o nome de outra conta registrada em Contas.';

-- ---------------------------------------------------------------- catálogo
create table if not exists painel.contas_catalogo (
  slug              text primary key check (slug ~ '^[a-z0-9][a-z0-9-]{0,40}$'),
  nome              text not null,
  tipo              text not null check (tipo in ('api_modelo', 'worker_navegador', 'vm', 'assinatura', 'outro')),
  provider          text not null,                        -- valor de ai_accounts.provider
  camada            text,                                 -- contas_ativas.camada (null = não entra em contas_ativas)
  prefixo_label     text not null,                        -- label = prefixo_label || '-' || nome da conta
  env_prefixo       text,                                 -- ex.: ANTHROPIC_API_KEY_ (+ NOME em maiúsculas); null = sem variável
  base_url          text,                                 -- vira conexão em painel.connections
  teste             jsonb,                                -- {url, auth: x-api-key|bearer|x-goog-api-key, headers?}; null = sem prova automática
  campos            jsonb not null default '[]'::jsonb,   -- [{id, rotulo, tipo: texto|email|numero, obrigatorio, ajuda}]
  segredo_rotulo    text,                                 -- o que se cola (chave da API, senha...)
  segredo_obrigatorio boolean not null default true,
  url_login         text,                                 -- onde criar a chave ou entrar
  instrucoes        text,
  usado_para        text[] not null default '{}',
  ordem             int not null default 100
);
alter table painel.contas_catalogo enable row level security;
revoke all on painel.contas_catalogo from public, anon, authenticated, service_role;

insert into painel.contas_catalogo (slug, nome, tipo, provider, camada, prefixo_label, env_prefixo, base_url, teste, campos, segredo_rotulo, segredo_obrigatorio, url_login, instrucoes, usado_para, ordem) values
 ('claude-api', 'Claude API (Anthropic)', 'api_modelo', 'claude_api', null, 'claude-api', 'ANTHROPIC_API_KEY_', 'https://api.anthropic.com',
  '{"url":"https://api.anthropic.com/v1/models?limit=1","auth":"x-api-key","headers":{"anthropic-version":"2023-06-01"}}',
  '[{"id":"conta","rotulo":"Dona ou dono da conta","tipo":"texto","obrigatorio":false,"ajuda":"Ex.: Fernando, HermesAI"},{"id":"credito_usd","rotulo":"Crédito atual em US$ (opcional)","tipo":"numero","obrigatorio":false,"ajuda":"Só para a tela estimar o saldo; o painel não compra nada"}]',
  'Chave da API (sk-ant-...)', true, 'https://platform.claude.com/settings/keys',
  'No Console da Claude Platform da conta, crie uma chave (Settings → API keys) e cole aqui. O Atlas prova a chave com uma chamada barata (lista de modelos).',
  array['agentes gerenciados', 'agente do painel'], 10),
 ('gemini-api', 'Gemini API (Google)', 'api_modelo', 'gemini_api', null, 'gemini-api', 'GEMINI_API_KEY_', 'https://generativelanguage.googleapis.com',
  '{"url":"https://generativelanguage.googleapis.com/v1beta/models?pageSize=1","auth":"x-goog-api-key"}',
  '[{"id":"conta","rotulo":"Dona ou dono da conta","tipo":"texto","obrigatorio":false}]',
  'Chave da API do Gemini', true, 'https://aistudio.google.com/apikey',
  'No Google AI Studio, crie a chave e cole aqui. Prova: lista de modelos.', array['busca por sentido', 'memória'], 20),
 ('xai-api', 'xAI API (Grok)', 'api_modelo', 'xai_api', null, 'xai-api', 'XAI_API_KEY_', 'https://api.x.ai',
  '{"url":"https://api.x.ai/v1/models","auth":"bearer"}',
  '[{"id":"conta","rotulo":"Dona ou dono da conta","tipo":"texto","obrigatorio":false}]',
  'Chave da API da xAI', true, 'https://console.x.ai', 'No console da xAI, crie a chave e cole aqui. Prova: lista de modelos.', array['geração'], 30),
 ('openai-api', 'OpenAI API', 'api_modelo', 'openai_api', null, 'openai-api', 'OPENAI_API_KEY_', 'https://api.openai.com',
  '{"url":"https://api.openai.com/v1/models","auth":"bearer"}',
  '[{"id":"conta","rotulo":"Dona ou dono da conta","tipo":"texto","obrigatorio":false}]',
  'Chave da API da OpenAI', true, 'https://platform.openai.com/api-keys', 'Crie a chave na plataforma e cole aqui. Prova: lista de modelos.', array['geração'], 40),
 ('chatgpt-web', 'ChatGPT (navegador)', 'worker_navegador', 'gpt', 'worker', 'web-chatgpt', null, null, null,
  '[{"id":"login","rotulo":"E-mail ou usuário","tipo":"email","obrigatorio":true}]',
  'Senha', true, 'https://chatgpt.com', 'Login em janela do navegador (Worker). O painel guarda no cofre; quem entra de fato é o Gabriel ou o Grok Machine. Fica como vaga pendente até o login ser confirmado.',
  array['worker chatgpt_web', 'Oficina GPT'], 50),
 ('gemini-web', 'Gemini (navegador)', 'worker_navegador', 'gemini', 'worker', 'web-gemini', null, null, null,
  '[{"id":"login","rotulo":"E-mail do Google","tipo":"email","obrigatorio":true}]',
  'Senha', true, 'https://gemini.google.com', 'Login em janela do navegador (Worker; upscaling e imagens). Vaga pendente até o login ser confirmado.', array['worker gemini_web', 'upscaling'], 60),
 ('grok-web', 'Grok (navegador)', 'worker_navegador', 'grok', 'worker', 'web-grok', null, null, null,
  '[{"id":"login","rotulo":"E-mail ou usuário","tipo":"email","obrigatorio":true}]',
  'Senha', true, 'https://grok.com', 'Login em janela do navegador (Worker grok_web). Vaga pendente até o login ser confirmado.', array['worker grok_web'], 70),
 ('deepseek-web', 'DeepSeek (navegador)', 'worker_navegador', 'deepseek', 'worker', 'web-deepseek', null, null, null,
  '[{"id":"login","rotulo":"E-mail ou usuário","tipo":"email","obrigatorio":true}]',
  'Senha', true, 'https://chat.deepseek.com', 'Login em janela do navegador (Worker deepseek_web). Vaga pendente até o login ser confirmado.', array['worker deepseek_web'], 80),
 ('claude-web', 'Claude (navegador)', 'worker_navegador', 'claude', 'worker', 'web-claude', null, null, null,
  '[{"id":"login","rotulo":"E-mail","tipo":"email","obrigatorio":true}]',
  'Senha', true, 'https://claude.ai', 'Login em janela do navegador (Worker claude_web). Vaga pendente até o login ser confirmado.', array['worker claude_web'], 90),
 ('colab-google', 'Google Colab (VM)', 'vm', 'colab', 'industria', 'vm-colab', null, null, null,
  '[{"id":"login","rotulo":"E-mail do Google","tipo":"email","obrigatorio":true}]',
  'Senha', true, 'https://colab.research.google.com', 'Conta Google que abre as VMs do Colab (GPU). Vaga pendente até o login ser confirmado no navegador.', array['VMs do Colab'], 100),
 ('claude-max', 'Claude MAX (Claude Code)', 'assinatura', 'claude', 'gerente', 'claude-max', null, null, null,
  '[{"id":"login","rotulo":"E-mail","tipo":"email","obrigatorio":true},{"id":"conta","rotulo":"Dona ou dono","tipo":"texto","obrigatorio":false}]',
  'Senha', true, 'https://claude.ai', 'Assinatura MAX usada pelo Claude Code dos gerentes (rodízio). Config do Claude Code em CLAUDE_CONFIG_DIR próprio.', array['claude-code'], 110),
 ('grok-assinatura', 'Grok (assinatura)', 'assinatura', 'grok', 'diretor', 'grok', null, null, null,
  '[{"id":"login","rotulo":"E-mail ou usuário","tipo":"email","obrigatorio":true}]',
  'Senha', true, 'https://grok.com', 'Conta dos Grok Bots. Depois de criada, o grupo de bots dela é configurado pelo Atlas (contrato de troca de contas).', array['Grok Bots'], 120),
 ('cursor-conta', 'Cursor', 'assinatura', 'cursor', 'gerente', 'cursor', null, 'https://api.cursor.com',
  '{"url":"https://api.cursor.com/v1/me","auth":"bearer"}',
  '[{"id":"login","rotulo":"E-mail","tipo":"email","obrigatorio":false}]',
  'Chave da API do Cursor', false, 'https://cursor.com/dashboard', 'A chave do Cursor (Dashboard → Integrations) é provada com /v1/me. A CLI do Cursor segue o login da máquina.', array['Cursor CLI'], 130),
 ('antigravity', 'Antigravity', 'assinatura', 'antigravity', 'gerente', 'antigravity', null, null, null,
  '[{"id":"login","rotulo":"E-mail do Google","tipo":"email","obrigatorio":true}]',
  'Senha', true, 'https://antigravity.google', 'Conta do Antigravity (gerente de front-end). Vaga pendente até o login ser confirmado.', array['Antigravity'], 140),
 ('github-token', 'GitHub (token)', 'outro', 'github', null, 'github', 'GITHUB_TOKEN_', 'https://api.github.com',
  '{"url":"https://api.github.com/user","auth":"bearer","headers":{"User-Agent":"sintetica-atlas","Accept":"application/vnd.github+json"}}',
  '[{"id":"conta","rotulo":"Usuário do GitHub","tipo":"texto","obrigatorio":false}]',
  'Token de acesso (ghp_... ou github_pat_...)', true, 'https://github.com/settings/tokens', 'Cole o token; prova: /user.', array['repositórios'], 150),
 ('vercel-token', 'Vercel (token)', 'outro', 'vercel', null, 'vercel', 'VERCEL_TOKEN_', 'https://api.vercel.com',
  '{"url":"https://api.vercel.com/v2/user","auth":"bearer"}',
  '[{"id":"conta","rotulo":"Conta ou time","tipo":"texto","obrigatorio":false}]',
  'Token da Vercel', true, 'https://vercel.com/account/tokens', 'Cole o token; prova: /v2/user.', array['deploys'], 160),
 ('outro-login', 'Outro serviço (login e senha)', 'outro', 'other', null, 'outro', null, null, null,
  '[{"id":"servico","rotulo":"Nome do serviço","tipo":"texto","obrigatorio":true},{"id":"login","rotulo":"Login","tipo":"texto","obrigatorio":false}]',
  'Senha ou chave', false, null, 'Guarda no cofre um acesso que ainda não tem tipo próprio no catálogo.', array[]::text[], 900)
on conflict (slug) do update set
  nome = excluded.nome, tipo = excluded.tipo, provider = excluded.provider, camada = excluded.camada, prefixo_label = excluded.prefixo_label,
  env_prefixo = excluded.env_prefixo, base_url = excluded.base_url, teste = excluded.teste, campos = excluded.campos,
  segredo_rotulo = excluded.segredo_rotulo, segredo_obrigatorio = excluded.segredo_obrigatorio, url_login = excluded.url_login,
  instrucoes = excluded.instrucoes, usado_para = excluded.usado_para, ordem = excluded.ordem;

-- ---------------------------------------------------------------- funções
-- Nomes da conta a partir do serviço e do nome escolhido: label, rótulo do cofre, variável de ambiente, valor de llm_usage.conta.
create or replace function painel.conta_nomes(p jsonb) returns jsonb
language plpgsql stable security definer set search_path = painel, public as $fn$
declare c painel.contas_catalogo; a painel.ai_accounts; v_nome text;
begin
  perform painel._need_object(p);
  select * into c from painel.contas_catalogo where slug = p->>'servico';
  if c.slug is null then raise exception 'servico_desconhecido: "%" não está no catálogo (painel.contas_catalogo)', p->>'servico' using errcode = '22023'; end if;
  v_nome := lower(btrim(coalesce(p->>'nome', '')));
  if v_nome !~ '^[a-z0-9][a-z0-9-]{0,30}$' then
    raise exception 'nome_invalido: o nome da conta usa minúsculas, números e hífen (ex.: hermes, fernando, bruno-2)' using errcode = '22023';
  end if;
  select * into a from painel.ai_accounts where label = c.prefixo_label || '-' || v_nome;
  return jsonb_build_object(
    'servico', c.slug, 'servico_nome', c.nome, 'tipo', c.tipo, 'provider', c.provider, 'camada', c.camada,
    'nome', v_nome, 'label', c.prefixo_label || '-' || v_nome, 'existe', a.id is not null,
    -- conta que já existe mantém o rótulo do cofre, a variável e o llm_conta que já tem; conta nova ganha os do padrão
    'rotulo', coalesce(a.acesso_rotulo, c.prefixo_label || '-' || v_nome),
    'env_var', coalesce(a.env_var, case when c.env_prefixo is null then null else c.env_prefixo || upper(replace(v_nome, '-', '_')) end),
    'llm_conta', coalesce(a.llm_conta, case when c.tipo = 'api_modelo' then replace(v_nome, '-', '_') end),
    'base_url', c.base_url, 'teste', c.teste, 'segredo_obrigatorio', c.segredo_obrigatorio, 'url_login', c.url_login,
    'instrucoes', c.instrucoes, 'usado_para', to_jsonb(c.usado_para), 'campos', c.campos);
end $fn$;

-- Registra (ou atualiza) a conta: ai_accounts, cofre (sem tocar na senha), conexão e contas_ativas.
-- p: servico, nome, estado (active | pending_login | disabled), campos {}, por, tier?, notas?, teste {ok, ...}?, ativar? (true = força a troca)
create or replace function painel.conta_registrar(p jsonb) returns jsonb
language plpgsql security definer set search_path = painel, public as $fn$
declare
  n jsonb; c painel.contas_catalogo; v_estado text; v_label text; v_novo boolean; v_conta text; v_login text; v_nota text;
  v_cativa text := 'nao_se_aplica'; v_existe painel.contas_ativas; v_con text := 'nao_se_aplica'; v_meta jsonb; v_credito numeric;
begin
  n := painel.conta_nomes(p);
  select * into c from painel.contas_catalogo where slug = n->>'servico';
  v_label := n->>'label';
  v_estado := coalesce(nullif(p->>'estado', ''), 'pending_login');
  if v_estado not in ('active', 'pending_login', 'disabled') then raise exception 'estado_invalido: %', v_estado using errcode = '22023'; end if;
  v_conta := nullif(btrim(coalesce(p->'campos'->>'conta', '')), '');
  v_login := nullif(btrim(coalesce(p->'campos'->>'login', '')), '');
  v_credito := nullif(p->'campos'->>'credito_usd', '')::numeric;
  v_nota := nullif(btrim(coalesce(p->>'notas', '')), '');

  v_meta := jsonb_build_object('campos', coalesce(p->'campos', '{}'::jsonb) - 'credito_usd', 'registrada_por', coalesce(nullif(p->>'por', ''), 'atlas'),
                               'registrada_em', now());
  if p ? 'teste' then v_meta := v_meta || jsonb_build_object('ultimo_teste', p->'teste' || jsonb_build_object('em', now())); end if;
  if v_credito is not null then v_meta := v_meta || jsonb_build_object('credito_usd', v_credito, 'credito_em', (now() at time zone 'America/Sao_Paulo')::date); end if;

  v_novo := not exists (select 1 from painel.ai_accounts where label = v_label);
  insert into painel.ai_accounts (provider, label, tier, state, failover_order, notes, tipo, servico, env_var, llm_conta, acesso_rotulo, metadata)
  values (c.provider, v_label, nullif(p->>'tier', ''), v_estado, coalesce((select max(failover_order) from painel.ai_accounts), 0) + 1,
          coalesce(v_nota, c.nome || coalesce(' de ' || v_conta, '')), c.tipo, c.slug, n->>'env_var', n->>'llm_conta', n->>'rotulo', v_meta)
  on conflict (label) do update set
    state = excluded.state,
    tier = coalesce(excluded.tier, painel.ai_accounts.tier),
    notes = coalesce(v_nota, painel.ai_accounts.notes),
    tipo = excluded.tipo, servico = excluded.servico, env_var = excluded.env_var, llm_conta = excluded.llm_conta,
    acesso_rotulo = excluded.acesso_rotulo,
    metadata = painel.ai_accounts.metadata || excluded.metadata,
    updated_at = now();

  -- o cofre: garante o acesso com rótulo, serviço e tutorial; a senha só entra quando vem do formulário (acesso_gravar mantém a que existe)
  perform painel.acesso_gravar(jsonb_strip_nulls(jsonb_build_object(
    'rotulo', n->>'rotulo', 'servico', c.nome, 'conta', coalesce(v_conta, n->>'nome'), 'login', v_login, 'url', c.url_login,
    'usado_para', to_jsonb(c.usado_para), 'tutorial', c.instrucoes,
    'notas', 'Conta registrada pelo Atlas (seção Contas do painel).' || coalesce(' Variável: ' || (n->>'env_var'), ''),
    'por', coalesce(nullif(p->>'por', ''), 'atlas'))));

  -- conexão (tela Conexões) para as contas com endereço de API
  if c.base_url is not null and c.tipo in ('api_modelo', 'assinatura', 'outro') and n->>'env_var' is not null
     and exists (select 1 from painel.connections where secret_name = n->>'env_var' and slug <> v_label) then
    -- já há conexão para esta chave: não duplica
    v_con := (select slug from painel.connections where secret_name = n->>'env_var' and slug <> v_label order by slug limit 1);
  elsif c.base_url is not null and c.tipo in ('api_modelo', 'assinatura', 'outro') then
    insert into painel.connections (slug, kind, name, base_url, doc_path, secret_name, notes)
    values (v_label, 'api', c.nome || coalesce(' · ' || v_conta, ' · ' || (n->>'nome')), c.base_url, 'docs/ambiente/MAPA_DAS_CONEXOES.md', n->>'env_var',
            'Conta registrada em Contas; a chave está no cofre (rótulo ' || (n->>'rotulo') || '); checagem lê o ambiente e, na falta, o cofre')
    on conflict (slug) do update set name = excluded.name, base_url = excluded.base_url, secret_name = excluded.secret_name, notes = excluded.notes;
    v_con := v_label;
  end if;

  -- contas_ativas: nunca sobrescreve a conta que já vale; só preenche camada/provider vazios com conta ativa, ou troca se `ativar`
  if c.camada is not null and v_estado = 'active' then
    select * into v_existe from painel.contas_ativas where camada = c.camada and provider = c.provider;
    if v_existe.conta_ativa is null then
      insert into painel.contas_ativas (camada, provider, conta_ativa, motivo, trocada_por) values (c.camada, c.provider, v_label, 'primeira conta ativa do tipo (Contas)', 'atlas');
      v_cativa := 'inserida';
    elsif v_existe.conta_ativa = v_label then
      v_cativa := 'ja_era_a_ativa';
    elsif coalesce((p->>'ativar')::boolean, false) then
      perform painel.trocar_conta(jsonb_build_object('camada', c.camada, 'provider', c.provider, 'conta_ativa', v_label, 'motivo', 'pedido em Contas', 'por', 'atlas'));
      v_cativa := 'trocada';
    else
      v_cativa := 'mantida:' || v_existe.conta_ativa;
    end if;
  end if;

  return jsonb_build_object('label', v_label, 'rotulo', n->>'rotulo', 'estado', v_estado, 'conta_nova', v_novo, 'env_var', n->>'env_var',
                            'llm_conta', n->>'llm_conta', 'conexao', v_con, 'contas_ativas', v_cativa);
end $fn$;

-- Muda só o estado de uma conta (ex.: "login feito" na tela). Ao ficar ativa, preenche contas_ativas vazio como o registro faz.
create or replace function painel.conta_estado(p jsonb) returns jsonb
language plpgsql security definer set search_path = painel, public as $fn$
declare a painel.ai_accounts; c painel.contas_catalogo; v_estado text := p->>'estado'; v_cativa text := 'nao_se_aplica';
begin
  perform painel._need_object(p);
  if v_estado not in ('active', 'pending_login', 'disabled', 'limit_reached') then raise exception 'estado_invalido: %', v_estado using errcode = '22023'; end if;
  update painel.ai_accounts set state = v_estado, updated_at = now(),
         metadata = metadata || jsonb_build_object('estado_mudado_por', coalesce(nullif(p->>'por', ''), 'painel'), 'estado_mudado_em', now())
   where label = p->>'label' returning * into a;
  if a.id is null then raise exception 'conta_desconhecida: %', p->>'label' using errcode = 'PT404'; end if;
  select * into c from painel.contas_catalogo where slug = a.servico;
  if c.camada is not null and v_estado = 'active'
     and not exists (select 1 from painel.contas_ativas where camada = c.camada and provider = c.provider) then
    insert into painel.contas_ativas (camada, provider, conta_ativa, motivo, trocada_por) values (c.camada, c.provider, a.label, 'primeira conta ativa do tipo (Contas)', coalesce(nullif(p->>'por', ''), 'painel'));
    v_cativa := 'inserida';
  end if;
  perform painel.atlas_auditar(jsonb_build_object('acao', 'conta_estado', 'alvo', a.label, 'ator', coalesce(nullif(p->>'por', ''), 'painel'), 'detalhes', jsonb_build_object('estado', v_estado, 'contas_ativas', v_cativa)));
  return jsonb_build_object('label', a.label, 'estado', v_estado, 'contas_ativas', v_cativa);
end $fn$;

create or replace function painel.contas_catalogo_listar(p jsonb default '{}'::jsonb) returns jsonb
language sql stable security definer set search_path = painel, public as $fn$
  select coalesce(jsonb_agg(jsonb_build_object(
           'slug', slug, 'nome', nome, 'tipo', tipo, 'provider', provider, 'prefixo_label', prefixo_label, 'env_prefixo', env_prefixo,
           'tem_teste', teste is not null, 'campos', campos, 'segredo_rotulo', segredo_rotulo, 'segredo_obrigatorio', segredo_obrigatorio,
           'url_login', url_login, 'instrucoes', instrucoes, 'usado_para', to_jsonb(usado_para)) order by ordem, slug), '[]'::jsonb)
    from painel.contas_catalogo
$fn$;

-- A tela Contas: todas as contas por tipo, estado, quem usa, crédito e gasto, vagas pendentes. Nunca devolve segredo.
create or replace function painel.contas_resumo(p jsonb default '{}'::jsonb) returns jsonb
language plpgsql stable security definer set search_path = painel, public as $fn$
declare v jsonb;
begin
  select jsonb_build_object(
    'gerado_em', now(),
    'contas', coalesce(jsonb_agg(x order by x->>'tipo', (x->>'ordem')::int, x->>'label'), '[]'::jsonb),
    'pendentes', coalesce(count(*) filter (where x->>'estado' = 'pending_login'), 0))
  into v
  from (
    select jsonb_build_object(
      'label', a.label, 'provider', a.provider, 'servico', a.servico, 'servico_nome', cc.nome, 'estado', a.state, 'tier', a.tier,
      'tipo', coalesce(a.tipo, case when a.provider = 'colab' then 'vm'
                                    when a.provider in ('claude', 'antigravity', 'gpt', 'cursor', 'grok') then 'assinatura'
                                    when a.provider in ('deepseek', 'gemini') then 'worker_navegador'
                                    else 'outro' end),
      'ordem', a.failover_order, 'limit_resets_at', a.limit_resets_at, 'notas', a.notes, 'env_var', a.env_var, 'llm_conta', a.llm_conta,
      'acesso_rotulo', a.acesso_rotulo,
      'segredo_no_cofre', coalesce((select (ac.senha_vault_id is not null or ac.senha_texto is not null) from painel.acessos ac where ac.rotulo = a.acesso_rotulo), false),
      'ultimo_teste', a.metadata->'ultimo_teste',
      'usado_por', coalesce((select jsonb_agg(jsonb_build_object('slug', g.slug, 'nome', g.display_name, 'camada', g.camada, 'maquina', g.host) order by g.slug)
                               from painel.agents g where g.retired_at is null and g.account_label = a.label), '[]'::jsonb),
      'usado_em', coalesce(a.metadata->'usado_em', '[]'::jsonb),
      'ativa_em', coalesce((select jsonb_agg(jsonb_build_object('camada', ca.camada, 'provider', ca.provider)) from painel.contas_ativas ca where ca.conta_ativa = a.label), '[]'::jsonb),
      'gasto_30d_usd', case when a.llm_conta is null then null else
         (select round(coalesce(sum(u.cost_usd), 0), 2) from painel.llm_usage u
           where u.conta = any (array(select jsonb_array_elements_text(coalesce(a.metadata->'llm_contas', to_jsonb(array[a.llm_conta]))))) and u.created_at > now() - interval '30 days') end,
      'gasto_mes_usd', case when a.llm_conta is null then null else
         (select round(coalesce(sum(u.cost_usd), 0), 2) from painel.llm_usage u
           where u.conta = any (array(select jsonb_array_elements_text(coalesce(a.metadata->'llm_contas', to_jsonb(array[a.llm_conta]))))) and
                 date_trunc('month', u.created_at at time zone 'America/Sao_Paulo') = date_trunc('month', now() at time zone 'America/Sao_Paulo')) end,
      'credito_usd', (a.metadata->>'credito_usd')::numeric,
      'credito_em', a.metadata->>'credito_em',
      'saldo_estimado_usd', case when a.metadata ? 'credito_usd' and a.llm_conta is not null then
         round((a.metadata->>'credito_usd')::numeric - (select coalesce(sum(u.cost_usd), 0) from painel.llm_usage u
           where u.conta = any (array(select jsonb_array_elements_text(coalesce(a.metadata->'llm_contas', to_jsonb(array[a.llm_conta]))))) and
                 (u.created_at at time zone 'America/Sao_Paulo')::date >= coalesce((a.metadata->>'credito_em')::date, current_date)), 2) end,
      'atualizado_em', a.updated_at) as x
    from painel.ai_accounts a
    left join painel.contas_catalogo cc on cc.slug = a.servico
  ) t;
  return v;
end $fn$;

revoke all on function painel.conta_nomes(jsonb), painel.conta_registrar(jsonb), painel.conta_estado(jsonb),
  painel.contas_catalogo_listar(jsonb), painel.contas_resumo(jsonb) from public, anon, authenticated;
grant execute on function painel.conta_nomes(jsonb), painel.conta_registrar(jsonb), painel.conta_estado(jsonb),
  painel.contas_catalogo_listar(jsonb), painel.contas_resumo(jsonb) to service_role;

-- Reconciliação por conta: soma também a HermesAI.
create or replace function painel.uso_por_conta(p jsonb default '{}'::jsonb) returns jsonb
language plpgsql stable security definer set search_path = painel, public as $fn$
declare
  v_hoje date := (now() at time zone 'America/Sao_Paulo')::date;
  v_de date := coalesce(nullif(p->>'desde', '')::date, date_trunc('month', v_hoje::timestamp)::date);
  v_ate date := coalesce(nullif(p->>'ate', '')::date, v_hoje);
  v_nova numeric; v_atual numeric; v_hermes numeric; v_cn numeric := nullif(p->>'console_nova_usd', '')::numeric; v_ca numeric := nullif(p->>'console_atual_usd', '')::numeric;
  v_ch numeric := nullif(p->>'console_hermes_usd', '')::numeric;
begin
  select coalesce(sum(cost_usd) filter (where conta in ('vega', 'spider')), 0), coalesce(sum(cost_usd) filter (where conta = 'distilla'), 0),
         coalesce(sum(cost_usd) filter (where conta = 'hermes'), 0)
    into v_nova, v_atual, v_hermes
    from painel.llm_usage
   where (created_at at time zone 'America/Sao_Paulo')::date between v_de and v_ate;
  return jsonb_build_object(
    'periodo', jsonb_build_object('desde', v_de, 'ate', v_ate),
    'por_conta', (select coalesce(jsonb_agg(x order by (x->>'usd')::numeric desc), '[]'::jsonb) from (
                    select jsonb_build_object('conta', coalesce(conta, 'sem_conta'), 'usd', round(sum(cost_usd), 4), 'chamadas', count(*),
                             'input_tokens', sum(input_tokens), 'output_tokens', sum(output_tokens),
                             'cache_write_tokens', sum(cache_write_tokens), 'cache_read_tokens', sum(cache_read_tokens)) as x
                      from painel.llm_usage
                     where (created_at at time zone 'America/Sao_Paulo')::date between v_de and v_ate
                     group by conta) t),
    'conta_nova_usd', round(v_nova, 4),
    'conta_atual_usd', round(v_atual, 4),
    'conta_hermes_usd', round(v_hermes, 4),
    'comparacao', jsonb_build_object(
      'nova', case when v_cn is null then null else jsonb_build_object('painel_usd', round(v_nova, 4), 'console_usd', v_cn, 'diferenca_usd', round(v_cn - v_nova, 4),
                     'diferenca_pct', case when v_cn > 0 then round((v_cn - v_nova) / v_cn * 100, 1) end) end,
      'atual', case when v_ca is null then null else jsonb_build_object('painel_usd', round(v_atual, 4), 'console_usd', v_ca, 'diferenca_usd', round(v_ca - v_atual, 4),
                      'diferenca_pct', case when v_ca > 0 then round((v_ca - v_atual) / v_ca * 100, 1) end) end,
      'hermes', case when v_ch is null then null else jsonb_build_object('painel_usd', round(v_hermes, 4), 'console_usd', v_ch, 'diferenca_usd', round(v_ch - v_hermes, 4),
                      'diferenca_pct', case when v_ch > 0 then round((v_ch - v_hermes) / v_ch * 100, 1) end) end));
end $fn$;
revoke all on function painel.uso_por_conta(jsonb) from public, anon, authenticated;
grant execute on function painel.uso_por_conta(jsonb) to service_role;

-- ---------------------------------------------------------------- seed: as contas de API de hoje e a da HermesAI
-- Fernando (a "conta nova"): a conta já existe como `claude-api-vega`; ganha tipo, serviço, variável, llm_conta e o rótulo do cofre onde a chave já está.
update painel.ai_accounts set tipo = 'api_modelo', servico = 'claude-api', env_var = 'ANTHROPIC_API_KEY_VEGA', llm_conta = 'vega',
       acesso_rotulo = 'anthropic-api-nova-chave-vega',
       metadata = metadata || '{"llm_contas":["vega","spider"],"campos":{"conta":"Fernando"},"usado_em":["VEGA gerenciado","Edwin gerenciado","Spider gerenciado","Atlas","Distilla gerenciada","Spider (revisão pela API)"]}'::jsonb
 where label = 'claude-api-vega';
-- Gabriel (a "conta atual"): hoje só a Distilla antiga; a chave já está no cofre como `anthropic-api-sintetica`
insert into painel.ai_accounts (provider, label, tier, state, failover_order, notes, tipo, servico, env_var, llm_conta, acesso_rotulo, metadata)
select 'claude_api', 'claude-api-gabriel', 'API (Gabriel)', 'active', coalesce((select max(failover_order) from painel.ai_accounts), 0) + 1,
       'Conta de API do Gabriel (a "conta atual"): hoje só a Distilla antiga (services/agente/src/distilla). Chave ANTHROPIC_API_KEY, no cofre como anthropic-api-sintetica.',
       'api_modelo', 'claude-api', 'ANTHROPIC_API_KEY', 'distilla', 'anthropic-api-sintetica',
       '{"campos":{"conta":"Gabriel"},"usado_em":["Distilla (antiga, direta pela API)"]}'::jsonb
 where not exists (select 1 from painel.ai_accounts where label = 'claude-api-gabriel');
-- HermesAI: vaga aguardando a chave; o Gabriel cola pelo formulário (Contas → Adicionar conta → Claude API, nome "hermes")
insert into painel.ai_accounts (provider, label, tier, state, failover_order, notes, tipo, servico, env_var, llm_conta, acesso_rotulo, metadata)
select 'claude_api', 'claude-api-hermes', 'API (HermesAI)', 'pending_login', coalesce((select max(failover_order) from painel.ai_accounts), 0) + 1,
       'Conta de API da HermesAI (muitos créditos). Aguardando a chave: Contas → Adicionar conta → Claude API (nome "hermes") ou o botão Colar chave nesta conta. Agentes novos (não cópias) só depois da decisão do Gabriel: docs/integracoes/agentes-por-conta-de-api.md.',
       'api_modelo', 'claude-api', 'ANTHROPIC_API_KEY_HERMES', 'hermes', 'claude-api-hermes',
       '{"campos":{"conta":"HermesAI"},"usado_em":[]}'::jsonb
 where not exists (select 1 from painel.ai_accounts where label = 'claude-api-hermes');

-- os agentes gerenciados que diziam "api-vega (Fernando)" passam a apontar para a conta registrada
update painel.agents set account_label = 'claude-api-vega' where account_label = 'api-vega (Fernando)';

-- cofre (sem senha: o Gabriel cola a chave pelo formulário) e conexão da HermesAI na tela Conexões
select painel.acesso_gravar(jsonb_build_object(
  'rotulo', 'claude-api-hermes', 'servico', 'Claude API (Anthropic)', 'conta', 'HermesAI', 'url', 'https://platform.claude.com/settings/keys',
  'usado_para', jsonb_build_array('agentes novos na conta da HermesAI'),
  'tutorial', 'Chave da API da conta HermesAI. Cole pelo formulário do painel (Contas → Adicionar conta → Claude API, nome hermes); o Atlas prova a chave e liga a conta. Variável: ANTHROPIC_API_KEY_HERMES (Fly do Atlas e VPS, depois da decisão dos agentes).',
  'notas', 'Registrada em 03/11/2026 pela migration 20261103160000. Sem a chave ainda.', 'por', 'migration 20261103160000'))
 where not exists (select 1 from painel.acessos where rotulo = 'claude-api-hermes');
insert into painel.connections (slug, kind, name, base_url, doc_path, secret_name, notes) values
  ('claude-api-hermes', 'api', 'Claude API · HermesAI', 'https://api.anthropic.com', 'docs/ambiente/MAPA_DAS_CONEXOES.md', 'ANTHROPIC_API_KEY_HERMES',
   'Conta de API da HermesAI; a chave está no cofre (rótulo claude-api-hermes); a checagem lê o ambiente e, na falta, o cofre')
on conflict (slug) do nothing;
