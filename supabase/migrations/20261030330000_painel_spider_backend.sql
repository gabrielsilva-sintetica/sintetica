-- Spider, backend (MET, 2026-10-30): o Spider passa a rodar sozinho, enxergar os rituais de sessão e ajudar a escolher quem usar.
--  1. `spider_casos` + `spider_ciclo(p)`: um ciclo da varredura (consertos por código, casos com contagem de repetições, histórico
--     em `saude_checks`) que devolve os casos que pedem IA. A `painel-api` chama a cada 15 min e abre "Spider: ..." (Vega vestido).
--  2. Rituais de sessão: `ritual_estado` (o que cada worktree mostra), `ritual_registrar(p)` (os scripts mandam as medidas) e
--     `saude_rituais()`, que entra na `saude_varredura()` (o que era a varredura vira `_saude_varredura_base`).
--  3. Despachante: `despacho_regras`, `despacho_palavras`, `despacho_ferramentas` (dados vindos do Manual de Bordo, §2 e §3),
--     `lotacao(p)` e `despachar_sugestao(p)`: quem usar para cada tipo de trabalho, por que e COMO MULTIPLICAR (toda conta aceita
--     muitas sessões: um chat novo, uma worktree e uma branch por frente). "Ocupado" nunca bloqueia nada.
-- Aditiva e idempotente. Nada se apaga.

set search_path = painel, public;

-- ---------------------------------------------------------------------------------------------------------------------
-- 1. Casos do Spider e o ciclo
-- ---------------------------------------------------------------------------------------------------------------------
create table if not exists painel.spider_casos (
  chave         text primary key,                      -- "<check>|<alvo>"
  check_nome    text not null,
  gravidade     text not null,
  alvo          text,
  detalhe       text,
  conserto      text,
  primeira_vez  timestamptz not null default now(),
  ultima_vez    timestamptz not null default now(),
  repeticoes    int not null default 1,
  estado        text not null default 'aberto' check (estado in ('aberto', 'em_ia', 'resolvido')),
  ciclos_sem_ver int not null default 0,
  thread_id     uuid,                                  -- conversa "Spider: ..." que cuidou do caso
  ia_aberta_em  timestamptz,
  resolvido_em  timestamptz
);
create index if not exists spider_casos_estado_idx on painel.spider_casos (estado, ultima_vez desc);
alter table painel.spider_casos enable row level security;
revoke all on painel.spider_casos from public, anon, authenticated;

-- ---------------------------------------------------------------------------------------------------------------------
-- 2. Rituais de sessão
-- ---------------------------------------------------------------------------------------------------------------------
create table if not exists painel.ritual_estado (
  host                text not null,                   -- máquina que mediu (ex.: gabriel-pc, grok-machine)
  worktree            text not null,
  branch              text,
  principal           boolean not null default false,  -- é o checkout principal (main)
  sujo                int not null default 0,          -- arquivos modificados ou novos
  a_frente            int not null default 0,          -- commits à frente da origin/main
  atras               int not null default 0,          -- commits atrás da origin/main
  ultimo_commit_em    timestamptz,
  md_execucao_tocado  boolean not null default false,  -- a branch mexeu num MD de execução (E4)
  memoria_tocada      boolean not null default false,  -- a branch mexeu em docs/memorias (R11)
  mesclada            boolean not null default false,  -- tudo já está na origin/main
  medido_em           timestamptz not null default now(),
  primary key (host, worktree)
);
alter table painel.ritual_estado enable row level security;
revoke all on painel.ritual_estado from public, anon, authenticated;

-- p = {"host": "...", "itens": [{"worktree","branch","principal","sujo","a_frente","atras","ultimo_commit_em",
--      "md_execucao_tocado","memoria_tocada","mesclada"}]}. Regrava o estado de cada worktree medida.
create or replace function painel.ritual_registrar(p jsonb) returns jsonb
language plpgsql security definer set search_path = painel, public as $fn$
declare v_host text; v_n int;
begin
  perform painel._need_object(p);
  v_host := nullif(btrim(p->>'host'), '');
  if v_host is null then raise exception 'host_obrigatorio: "host" é a máquina que mediu' using errcode = '22023'; end if;
  if jsonb_typeof(p->'itens') is distinct from 'array' then raise exception 'itens_obrigatorios: "itens" é uma lista' using errcode = '22023'; end if;
  insert into painel.ritual_estado (host, worktree, branch, principal, sujo, a_frente, atras, ultimo_commit_em,
                                    md_execucao_tocado, memoria_tocada, mesclada, medido_em)
  select v_host, i->>'worktree', nullif(i->>'branch', ''), coalesce((i->>'principal')::boolean, false),
         coalesce((i->>'sujo')::int, 0), coalesce((i->>'a_frente')::int, 0), coalesce((i->>'atras')::int, 0),
         nullif(i->>'ultimo_commit_em', '')::timestamptz, coalesce((i->>'md_execucao_tocado')::boolean, false),
         coalesce((i->>'memoria_tocada')::boolean, false), coalesce((i->>'mesclada')::boolean, false), now()
    from jsonb_array_elements(p->'itens') i where nullif(i->>'worktree', '') is not null
  on conflict (host, worktree) do update set
    branch = excluded.branch, principal = excluded.principal, sujo = excluded.sujo, a_frente = excluded.a_frente,
    atras = excluded.atras, ultimo_commit_em = excluded.ultimo_commit_em, md_execucao_tocado = excluded.md_execucao_tocado,
    memoria_tocada = excluded.memoria_tocada, mesclada = excluded.mesclada, medido_em = now();
  get diagnostics v_n = row_count;
  return jsonb_build_object('host', v_host, 'worktrees', v_n);
end $fn$;
revoke all on function painel.ritual_registrar(jsonb) from public, anon, authenticated;
grant execute on function painel.ritual_registrar(jsonb) to service_role;

-- Estado de todas as worktrees medidas nas últimas 48 h (a tela e o Spider leem daqui).
create or replace function painel.ritual_lista(p jsonb default '{}'::jsonb) returns jsonb
language sql stable security definer set search_path = painel, public as $$
  select coalesce(jsonb_agg(to_jsonb(r) order by r.host, r.worktree), '[]'::jsonb)
    from painel.ritual_estado r where r.medido_em > now() - interval '48 hours'
$$;
revoke all on function painel.ritual_lista(jsonb) from public, anon, authenticated;
grant execute on function painel.ritual_lista(jsonb) to service_role;

-- Achados dos rituais. Só informa: nada aqui trava ou exige. Trabalho em andamento sem commit é normal (B1), por isso
-- "sujo" não é achado; o que se confere é o MD de execução (E4), a memória ao fim (R11) e a higiene depois do merge.
create or replace function painel.saude_rituais() returns jsonb
language plpgsql stable security definer set search_path = painel, public as $fn$
declare v jsonb := '[]'::jsonb; r record; n int;
begin
  for r in select * from painel.ritual_estado where medido_em > now() - interval '48 hours' order by host, worktree loop
    if r.principal then
      if r.atras > 0 then
        v := v || jsonb_build_object('check', 'ritual_checkout_principal_defasado', 'gravidade', case when r.atras > 50 then 'aviso' else 'info' end,
          'alvo', r.host || ':' || r.worktree, 'detalhe', format('o checkout principal está %s commit(s) atrás da origin/main%s', r.atras, case when r.sujo > 0 then format(' e tem %s arquivo(s) modificado(s)', r.sujo) else '' end),
          'conserto', 'ia');
      end if;
      continue;
    end if;
    if (r.a_frente > 0 or r.sujo > 0) and not r.md_execucao_tocado then
      v := v || jsonb_build_object('check', 'ritual_sem_md_de_execucao', 'gravidade', 'aviso', 'alvo', r.host || ':' || r.worktree,
        'detalhe', format('a branch %s tem trabalho (%s commit(s) à frente, %s arquivo(s) modificado(s)) e nenhum MD de execução mexido (E4)', coalesce(r.branch, '?'), r.a_frente, r.sujo), 'conserto', 'ia');
    end if;
    if r.a_frente > 0 and not r.memoria_tocada then
      v := v || jsonb_build_object('check', 'ritual_sem_memoria', 'gravidade', 'info', 'alvo', r.host || ':' || r.worktree,
        'detalhe', format('a branch %s tem %s commit(s) à frente e nenhuma memória em docs/memorias (R11, vale no fim da execução)', coalesce(r.branch, '?'), r.a_frente), 'conserto', 'ia');
    end if;
    if r.mesclada and r.sujo = 0 and r.a_frente = 0 then
      v := v || jsonb_build_object('check', 'ritual_higiene_candidata', 'gravidade', 'info', 'alvo', r.host || ':' || r.worktree,
        'detalhe', format('worktree %s (branch %s) limpa e já na origin/main: candidata à limpeza; perguntar ao Gabriel antes de apagar', r.worktree, coalesce(r.branch, '?')), 'conserto', 'ia');
    end if;
  end loop;
  -- conversas sem nome (R12): o nome e a descrição batem com o que a conversa faz
  select count(*) into n from painel.chat_threads where coalesce(btrim(title), '') = '' and created_at > now() - interval '7 days';
  if n > 0 then
    v := v || jsonb_build_object('check', 'ritual_conversa_sem_nome', 'gravidade', 'info', 'alvo', 'chat_threads',
      'detalhe', n || ' conversa(s) dos últimos 7 dias sem título (R12)', 'conserto', 'ia');
  end if;
  return v;
end $fn$;
revoke all on function painel.saude_rituais() from public, anon, authenticated;
grant execute on function painel.saude_rituais() to service_role;

-- A varredura passa a incluir os rituais: o texto anterior fica como `_saude_varredura_base` e a nova `saude_varredura` soma.
do $$
begin
  if to_regprocedure('painel._saude_varredura_base()') is null then
    alter function painel.saude_varredura() rename to _saude_varredura_base;
  end if;
end $$;
revoke all on function painel._saude_varredura_base() from public, anon, authenticated, service_role;

create or replace function painel.saude_varredura() returns jsonb
language plpgsql stable security definer set search_path = painel, public as $fn$
declare v jsonb; a jsonb;
begin
  v := painel._saude_varredura_base();
  a := (v->'achados') || painel.saude_rituais();
  return jsonb_build_object('gerado_em', v->'gerado_em',
    'resumo', jsonb_build_object(
      'alerta', (select count(*) from jsonb_array_elements(a) x where x->>'gravidade' = 'alerta'),
      'aviso', (select count(*) from jsonb_array_elements(a) x where x->>'gravidade' = 'aviso'),
      'info', (select count(*) from jsonb_array_elements(a) x where x->>'gravidade' = 'info')),
    'achados', a);
end $fn$;
revoke all on function painel.saude_varredura() from public, anon, authenticated;
grant execute on function painel.saude_varredura() to service_role;

-- ---------------------------------------------------------------------------------------------------------------------
-- 1b. O ciclo do Spider
-- ---------------------------------------------------------------------------------------------------------------------
-- p = {"consertar": true|false (padrão true)}. Faz: varredura; aplica os consertos por código; atualiza os casos (conta quantos
-- ciclos seguidos o achado aparece, resolve o que sumiu); grava o histórico; devolve os casos que pedem IA (aviso ou alerta que
-- apareceu 2 vezes seguidas ou mais e ainda não teve conversa nas últimas 12 h).
create or replace function painel.spider_ciclo(p jsonb default '{}'::jsonb) returns jsonb
language plpgsql security definer set search_path = painel, public as $fn$
declare
  v_ini timestamptz := clock_timestamp(); v jsonb; v_cons jsonb := '[]'::jsonb; v_acao text; a jsonb; v_chave text; v_para jsonb;
begin
  v := painel.saude_varredura();
  if coalesce((p->>'consertar')::boolean, true) then
    for v_acao in
      select distinct substring(x->>'conserto' from 8) from jsonb_array_elements(v->'achados') x
       where x->>'conserto' in ('codigo:marcar_offline', 'codigo:destravar_rotina', 'codigo:encerrar_execucao_parada')
    loop
      v_cons := v_cons || painel.saude_consertar(jsonb_build_object('acao', v_acao));
    end loop;
    if jsonb_array_length(v_cons) > 0 then v := painel.saude_varredura(); end if;
  end if;

  for a in select x from jsonb_array_elements(v->'achados') x where x->>'gravidade' in ('aviso', 'alerta') loop
    v_chave := (a->>'check') || '|' || coalesce(a->>'alvo', '');
    insert into painel.spider_casos (chave, check_nome, gravidade, alvo, detalhe, conserto, primeira_vez, ultima_vez)
    values (v_chave, a->>'check', a->>'gravidade', a->>'alvo', a->>'detalhe', a->>'conserto', clock_timestamp(), clock_timestamp())
    on conflict (chave) do update set
      gravidade = excluded.gravidade, detalhe = excluded.detalhe, conserto = excluded.conserto, ultima_vez = clock_timestamp(), ciclos_sem_ver = 0,
      repeticoes = case when painel.spider_casos.estado = 'resolvido' then 1 else painel.spider_casos.repeticoes + 1 end,
      primeira_vez = case when painel.spider_casos.estado = 'resolvido' then clock_timestamp() else painel.spider_casos.primeira_vez end,
      thread_id = case when painel.spider_casos.estado = 'resolvido' then null else painel.spider_casos.thread_id end,
      ia_aberta_em = case when painel.spider_casos.estado = 'resolvido' then null else painel.spider_casos.ia_aberta_em end,
      resolvido_em = null,
      estado = case when painel.spider_casos.estado = 'resolvido' then 'aberto' else painel.spider_casos.estado end;
  end loop;
  update painel.spider_casos set ciclos_sem_ver = ciclos_sem_ver + 1 where ultima_vez < v_ini and estado <> 'resolvido';
  update painel.spider_casos set estado = 'resolvido', resolvido_em = now() where ciclos_sem_ver >= 1 and estado <> 'resolvido';

  insert into painel.saude_checks (origem, resumo, achados) values ('spider', v->'resumo', v->'achados');
  delete from painel.saude_checks where id < (select max(id) from painel.saude_checks) - 2000;

  select coalesce(jsonb_agg(jsonb_build_object('chave', c.chave, 'check', c.check_nome, 'gravidade', c.gravidade, 'alvo', c.alvo,
           'detalhe', c.detalhe, 'conserto', c.conserto, 'repeticoes', c.repeticoes, 'primeira_vez', c.primeira_vez) order by c.gravidade, c.primeira_vez), '[]'::jsonb)
    into v_para from painel.spider_casos c
   where c.estado in ('aberto', 'em_ia') and c.repeticoes >= 2 and (c.ia_aberta_em is null or c.ia_aberta_em < now() - interval '12 hours');

  return jsonb_build_object('gerado_em', now(), 'resumo', v->'resumo', 'consertos', v_cons, 'casos_para_ia', v_para,
    'casos_abertos', (select count(*) from painel.spider_casos where estado <> 'resolvido'));
end $fn$;
revoke all on function painel.spider_ciclo(jsonb) from public, anon, authenticated;
grant execute on function painel.spider_ciclo(jsonb) to service_role;

-- p = {"chaves": ["check|alvo", ...], "thread_id": "<uuid>"}: a conversa "Spider: ..." abriu para estes casos.
create or replace function painel.spider_caso_abrir(p jsonb) returns jsonb
language plpgsql security definer set search_path = painel, public as $fn$
declare v_n int;
begin
  perform painel._need_object(p);
  if jsonb_typeof(p->'chaves') is distinct from 'array' then raise exception 'chaves_obrigatorias: "chaves" é uma lista' using errcode = '22023'; end if;
  update painel.spider_casos set estado = 'em_ia', thread_id = nullif(p->>'thread_id', '')::uuid, ia_aberta_em = now()
   where chave in (select jsonb_array_elements_text(p->'chaves')) and estado <> 'resolvido';
  get diagnostics v_n = row_count;
  return jsonb_build_object('casos', v_n);
end $fn$;
revoke all on function painel.spider_caso_abrir(jsonb) from public, anon, authenticated;
grant execute on function painel.spider_caso_abrir(jsonb) to service_role;

-- p = {"estado": "aberto|em_ia|resolvido" (opcional), "limit": n (padrão 50)}
create or replace function painel.spider_casos(p jsonb default '{}'::jsonb) returns jsonb
language sql stable security definer set search_path = painel, public as $$
  select coalesce(jsonb_agg(to_jsonb(c) - 'ciclos_sem_ver' order by c.ultima_vez desc), '[]'::jsonb)
    from (select * from painel.spider_casos
           where (nullif(p->>'estado', '') is null or estado = p->>'estado') order by ultima_vez desc
           limit coalesce(nullif(p->>'limit', '')::int, 50)) c
$$;
revoke all on function painel.spider_casos(jsonb) from public, anon, authenticated;
grant execute on function painel.spider_casos(jsonb) to service_role;

-- ---------------------------------------------------------------------------------------------------------------------
-- 3. Despachante: quem usar, por quê e como multiplicar
-- ---------------------------------------------------------------------------------------------------------------------
create table if not exists painel.despacho_regras (
  tipo       text not null,                            -- tipo de trabalho
  slug       text not null,                            -- ficha do Manual de Bordo
  prioridade int not null,                             -- 1 = primeiro destino (ordem do Manual de Bordo §2)
  motivo     text not null,
  primary key (tipo, slug)
);
create table if not exists painel.despacho_palavras (
  tipo    text not null,
  palavra text not null,
  primary key (tipo, palavra)
);
create table if not exists painel.despacho_ferramentas (
  slug      text primary key,                          -- ficha do Manual de Bordo
  provider  text,                                      -- `ai_accounts.provider` da conta que paga
  kinds     text[] not null default '{}',              -- `agents.kind` das sessões desta ferramenta
  paralelo  text not null                              -- como multiplicar (Manual de Bordo §3)
);
alter table painel.despacho_regras enable row level security;
alter table painel.despacho_palavras enable row level security;
alter table painel.despacho_ferramentas enable row level security;
revoke all on painel.despacho_regras, painel.despacho_palavras, painel.despacho_ferramentas from public, anon, authenticated;

-- Ordem e motivos: Manual de Bordo §2 (decisão do Gabriel). Reaplicar atualiza o texto.
insert into painel.despacho_regras (tipo, slug, prioridade, motivo) values
 ('texto', 'deepseek', 1, 'gratuito e sem limite: primeiro destino de texto, resumo, tradução e raciocínio'),
 ('texto', 'claude-web', 2, 'texto longo que pede revisão cuidadosa'),
 ('pesquisa', 'deepseek', 1, 'gratuito e sem limite: pesquisa e busca de dados'),
 ('pesquisa', 'gemini-web', 2, 'pesquisa e análise de documentos longos'),
 ('codigo_simples', 'deepseek', 1, 'código simples, edição de JSON e debugging secundário, de graça'),
 ('codigo_simples', 'gpt-desktop', 2, 'scripts simples e arquivos pequenos, na cota do ChatGPT Plus'),
 ('imagem_alto_nivel', 'chatgpt-web', 1, 'peça elaborada, de altíssimo nível'),
 ('imagem_alto_nivel', 'gemini-web', 2, '4K e upscaling de toda peça gerada, antes da tela'),
 ('imagem_alto_nivel', 'grok-web', 3, 'variações em volume'),
 ('imagem_volume', 'grok-web', 1, 'volume de imagens'),
 ('imagem_volume', 'chatgpt-web', 2, 'quando uma peça precisa de mais cuidado'),
 ('imagem_volume', 'gemini-web', 3, 'upscaling de toda peça gerada'),
 ('video_animacao', 'grok-web', 1, 'loops e vídeo por quadros (até 720p)'),
 ('video_animacao', 'gemini-web', 2, '4K e animação complexa'),
 ('upscaling', 'gemini-web', 1, 'upscaling no Gemini Pro de toda peça gerada (GPT, Grok, Antigravity) antes da tela'),
 ('transformar_arquivo', 'gpt-desktop', 1, 'converte, recorta e comprime; transforma arquivos pequenos na cota do ChatGPT Plus'),
 ('repo_pontual', 'origin', 1, 'tarefa pontual de repositório: limpeza, pesquisa no código, reorganização, merge e revisão de PR'),
 ('codigo_branch', 'cursor-cloud', 1, 'Indústria pela API (autoCreatePR false); várias rodam em paralelo, cada uma na sua branch'),
 ('codigo_branch', 'cursor-cli', 2, 'reserva, quando há incidente nas Indústrias do Cursor (status.x.ai)'),
 ('codigo_branch', 'claude-code', 3, 'quando a mudança pede contexto de arquitetura'),
 ('arquitetura_banco_api', 'claude-code', 1, 'arquitetura, API, banco, migrations e mudança grande'),
 ('front_end', 'antigravity', 1, 'interface e front-end'),
 ('front_end', 'distilla', 2, 'peça de alto nível de front, com o repositório de componentes'),
 ('gpu', 'colab', 1, 'GPU e processamento pesado (Fundição)'),
 ('mudar_painel', 'grok-vega-retro', 1, 'muda o Vega, o painel e os bots; só publica a partir da main atualizada'),
 ('maquina_e_logins', 'grok-machine', 1, 'programas, CLIs, logins e contas da máquina do Grok; homologa ferramenta nova'),
 ('criar_bot', 'grok-task-giver', 1, 'cria um bot de tarefa por pedido')
on conflict (tipo, slug) do update set prioridade = excluded.prioridade, motivo = excluded.motivo;

insert into painel.despacho_palavras (tipo, palavra) values
 ('texto', 'redigir'), ('texto', 'escrever'), ('texto', 'resumo'), ('texto', 'traduz'), ('texto', 'proposta'), ('texto', 'e-mail'),
 ('pesquisa', 'pesquis'), ('pesquisa', 'buscar'), ('pesquisa', 'levantar'), ('pesquisa', 'concorrente'),
 ('codigo_simples', 'script'), ('codigo_simples', 'json'), ('codigo_simples', 'regex'),
 ('imagem_alto_nivel', 'logo'), ('imagem_alto_nivel', 'ilustra'), ('imagem_alto_nivel', 'identidade'), ('imagem_alto_nivel', 'arte'),
 ('imagem_volume', 'variaç'), ('imagem_volume', 'banner'), ('imagem_volume', 'imagens'),
 ('video_animacao', 'vídeo'), ('video_animacao', 'video'), ('video_animacao', 'animaç'), ('video_animacao', 'loop'),
 ('upscaling', 'upscal'), ('upscaling', '4k'),
 ('transformar_arquivo', 'converter'), ('transformar_arquivo', 'comprimir'), ('transformar_arquivo', 'recortar'),
 ('repo_pontual', 'limpeza'), ('repo_pontual', 'merge'), ('repo_pontual', 'revisar pr'), ('repo_pontual', 'reorganiz'),
 ('codigo_branch', 'implementar'), ('codigo_branch', 'módulo'), ('codigo_branch', 'branch'), ('codigo_branch', 'endpoint'),
 ('arquitetura_banco_api', 'migration'), ('arquitetura_banco_api', 'banco'), ('arquitetura_banco_api', 'rust'), ('arquitetura_banco_api', 'arquitetura'),
 ('front_end', 'tela'), ('front_end', 'front'), ('front_end', 'interface'), ('front_end', 'componente'),
 ('gpu', 'gpu'), ('gpu', 'treinar'), ('gpu', 'modelo local'),
 ('mudar_painel', 'painel'), ('mudar_painel', 'vega'),
 ('maquina_e_logins', 'login'), ('maquina_e_logins', 'instalar'), ('maquina_e_logins', 'máquina'),
 ('criar_bot', 'criar bot'), ('criar_bot', 'novo bot')
on conflict do nothing;

-- Como multiplicar cada ferramenta: Manual de Bordo §3 (regra do Gabriel): uma conta, muitas sessões; agente novo = chat novo;
-- conflito só no mesmo chat ou na mesma pasta e branch; a saída é chat novo e worktree própria.
insert into painel.despacho_ferramentas (slug, provider, kinds, paralelo) values
 ('claude-code', 'claude', array['claude_code'], 'duas contas Claude Max (claude-max-1 e claude-max-2), cada uma com quantas sessões em paralelo forem precisas: um chat novo por frente, cada um numa worktree e numa branch própria (feat/<frente>-<recorte>)'),
 ('antigravity', 'antigravity', array['antigravity'], 'duas contas, cada uma com vários projetos e chats em paralelo: um chat por tela ou componente, cada um na sua worktree'),
 ('gpt-desktop', 'gpt', array['gpt'], 'várias sessões do Codex ao mesmo tempo na cota do ChatGPT Plus, cada uma numa pasta própria'),
 ('chatgpt-web', 'gpt', array['chatgpt_web'], 'vários chats abertos ao mesmo tempo no navegador, um por peça'),
 ('gemini-web', null, array['gemini_web'], 'vários chats ao mesmo tempo, um por peça ou por upscaling'),
 ('grok-web', 'grok', array['grok_web'], 'vários chats ao mesmo tempo, um por loop ou por variação'),
 ('deepseek', 'deepseek', array['deepseek_web'], 'o DeepSeek não acaba: quantos chats forem os pedaços de texto, pesquisa ou código simples, todos juntos'),
 ('claude-web', 'claude', array['claude_web'], 'vários chats ao mesmo tempo, um por texto'),
 ('origin', 'cursor', array['origin_web'], 'vários "New Chat" ao mesmo tempo, um por tarefa pontual de repositório'),
 ('cursor-cloud', 'cursor', array['cursor_cloud'], 'várias Indústrias em paralelo, cada uma com a sua branch (autoCreatePR false); o limite é o uso semanal do plano Super'),
 ('cursor-cli', 'cursor', '{}', 'várias sessões na máquina do Grok, cada uma numa worktree própria'),
 ('colab', 'colab', array['colab'], 'várias fundições ao mesmo tempo, dentro das unidades de computação'),
 ('distilla', 'claude', '{}', 'uma conversa de front por tela, em paralelo, cada uma com o briefing dos Gerentes'),
 ('grok-machine', 'grok', array['grok_bot'], 'um Diretor orquestra muitas frentes ao mesmo tempo; bots de tarefa novos nascem por pedido'),
 ('grok-task-giver', 'grok', array['grok_bot'], 'um bot de tarefa por pedido, quantos forem os pedidos'),
 ('grok-vega-retro', 'grok', array['grok_bot'], 'muda o painel em frentes separadas, cada uma numa branch'),
 ('grok-vega-chat', 'grok', array['grok_bot'], 'responde sobre a máquina enquanto os outros Diretores trabalham')
on conflict (slug) do update set provider = excluded.provider, kinds = excluded.kinds, paralelo = excluded.paralelo;

-- Quadro de lotação: por ferramenta do Manual, as contas (estado e limite) e as sessões em andamento agora.
-- "Em andamento" é só informação: toda conta aceita muitas sessões e conta em uso nunca é bloqueio.
create or replace function painel.lotacao(p jsonb default '{}'::jsonb) returns jsonb
language sql stable security definer set search_path = painel, public as $$
  select coalesce(jsonb_agg(jsonb_build_object(
      'slug', f.slug, 'nome', m.nome, 'camada', m.camada, 'status', m.status,
      'contas', coalesce((select jsonb_agg(jsonb_build_object('label', a.label, 'estado', a.state, 'limite_ate', a.limit_resets_at, 'ordem_de_troca', a.failover_order) order by a.failover_order nulls last, a.label)
                            from painel.ai_accounts a where a.provider = f.provider), '[]'::jsonb),
      'sessoes_em_andamento', (select count(*) from painel.agents g where g.retired_at is null and g.status in ('busy', 'online') and g.kind = any (f.kinds)),
      'sessoes_conhecidas', (select count(*) from painel.agents g where g.retired_at is null and g.kind = any (f.kinds)),
      'como_multiplicar', f.paralelo) order by m.ordem), '[]'::jsonb)
    from painel.despacho_ferramentas f join painel.manual_de_bordo m on m.slug = f.slug
$$;
revoke all on function painel.lotacao(jsonb) from public, anon, authenticated;
grant execute on function painel.lotacao(jsonb) to service_role;

-- p = {"tarefa": "texto livre" (opcional), "tipo": "<tipo>" (opcional; sem ele, as palavras da tarefa escolhem),
--      "tamanho": "pequeno|medio|grande" (opcional)}.
-- Devolve o ranking das ferramentas homologadas com o motivo, as contas, as sessões em andamento e COMO MULTIPLICAR cada uma, mais
-- uma proposta de frentes (uma por ferramenta sugerida, cada uma com chat novo e, nos Gerentes e Indústrias, branch própria).
create or replace function painel.despachar_sugestao(p jsonb) returns jsonb
language plpgsql stable security definer set search_path = painel, public as $fn$
declare
  v_tarefa text := lower(coalesce(p->>'tarefa', '')); v_tipo text := nullif(btrim(p->>'tipo'), ''); v_tamanho text := coalesce(nullif(p->>'tamanho', ''), 'medio');
  v_tipos text[]; v_ranking jsonb; v_frentes jsonb;
begin
  perform painel._need_object(p);
  if v_tipo is null then
    -- os tipos cujas palavras aparecem na tarefa, do que mais casa para o que menos casa
    select array_agg(t order by n desc, t) into v_tipos from (
      select w.tipo t, count(*) n from painel.despacho_palavras w where v_tarefa <> '' and position(lower(w.palavra) in v_tarefa) > 0 group by w.tipo) q;
  else
    v_tipos := array[v_tipo];
  end if;
  if v_tipos is null or cardinality(v_tipos) = 0 then
    return jsonb_build_object('tipos', '[]'::jsonb, 'ranking', '[]'::jsonb, 'frentes', '[]'::jsonb,
      'nota', 'Nenhum tipo reconhecido: informe "tipo" (texto, pesquisa, codigo_simples, imagem_alto_nivel, imagem_volume, video_animacao, upscaling, transformar_arquivo, repo_pontual, codigo_branch, arquitetura_banco_api, front_end, gpu, mudar_painel, maquina_e_logins, criar_bot).',
      'multiplicidade', 'Toda conta aceita muitas sessões ao mesmo tempo (Manual de Bordo §3): agente novo = chat novo na mesma conta, com worktree e branch próprias quando for código.');
  end if;

  select coalesce(jsonb_agg(x order by (x->>'score')::numeric desc, x->>'slug'), '[]'::jsonb) into v_ranking from (
    select jsonb_build_object(
        'slug', m.slug, 'nome', m.nome, 'camada', m.camada, 'tipo_de_trabalho', r.tipo,
        'score', 100 - 10 * (r.prioridade - 1)
                 - case when exists (select 1 from painel.ai_accounts a where a.provider = f.provider)
                         and not exists (select 1 from painel.ai_accounts a where a.provider = f.provider and a.state = 'active') then 50 else 0 end,
        'motivo', r.motivo,
        'custo', m.custo, 'como_chamar', m.como_chamar, 'limites', m.limites,
        'contas', coalesce((select jsonb_agg(jsonb_build_object('label', a.label, 'estado', a.state, 'limite_ate', a.limit_resets_at) order by a.failover_order nulls last, a.label)
                              from painel.ai_accounts a where a.provider = f.provider), '[]'::jsonb),
        'avisos', case when exists (select 1 from painel.ai_accounts a where a.provider = f.provider)
                        and not exists (select 1 from painel.ai_accounts a where a.provider = f.provider and a.state = 'active')
                       then jsonb_build_array('todas as contas estão com limite: use a seguinte da lista ou espere o reset') else '[]'::jsonb end,
        'sessoes_em_andamento', (select count(*) from painel.agents g where g.retired_at is null and g.status in ('busy', 'online') and g.kind = any (f.kinds)),
        'como_multiplicar', f.paralelo) x
      from painel.despacho_regras r
      join painel.manual_de_bordo m on m.slug = r.slug and m.status = 'homologado'
      left join painel.despacho_ferramentas f on f.slug = r.slug
     where r.tipo = any (v_tipos)) q;

  -- frentes: uma por ferramenta do topo de cada tipo (tamanho grande ou vários tipos: as duas primeiras de cada tipo)
  select coalesce(jsonb_agg(jsonb_build_object(
      'frente', t.tipo || '-' || t.slug, 'ferramenta', t.slug, 'chat', 'novo, na mesma conta',
      'branch', case when t.camada in ('gerente', 'fabrica') then 'feat/' || t.tipo || '-<recorte>' else null end,
      'worktree', t.camada in ('gerente', 'fabrica'), 'por_que', t.motivo)), '[]'::jsonb) into v_frentes from (
    select r.tipo, r.slug, r.motivo, m.camada, row_number() over (partition by r.tipo order by r.prioridade) rn
      from painel.despacho_regras r join painel.manual_de_bordo m on m.slug = r.slug and m.status = 'homologado'
     where r.tipo = any (v_tipos)) t
   where t.rn <= case when v_tamanho = 'grande' or cardinality(v_tipos) > 1 then 2 else 1 end;

  return jsonb_build_object('tipos', to_jsonb(v_tipos), 'tamanho', v_tamanho, 'ranking', v_ranking, 'frentes', v_frentes,
    'multiplicidade', 'Toda conta de IA aceita muitas sessões ao mesmo tempo (Manual de Bordo §3): Claude Code, Antigravity, Codex, Cursor e todos os Workers. Agente novo = chat novo na mesma conta (outra sessão, outro chat no navegador, outro projeto); código vai em worktree e branch próprias, uma por frente. Conta em uso nunca é bloqueio: conflito só existe no mesmo chat ou na mesma pasta e branch, e a saída é chat novo e worktree própria. Troca de conta só com limite atingido.');
end $fn$;
revoke all on function painel.despachar_sugestao(jsonb) from public, anon, authenticated;
grant execute on function painel.despachar_sugestao(jsonb) to service_role;
