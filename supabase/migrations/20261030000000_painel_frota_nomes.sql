-- Nomes da frota sempre limpos e concisos (D1c, pedido do Gabriel em 2026-10-29: "garantia dessa função de
-- visualização dos nomes corretos de todos os chats, VMs, agentes… com base na tarefa deles e projeto, sempre
-- concisos"). A ferramenta aparece pela logo; o projeto aparece pelo grupo (planeta). Então o nome guardado é só o
-- nome do chat, da tarefa ou da sessão: sai o prefixo da ferramenta ("Claude Code ·", "Gemini (navegador) ·",
-- "VM Colab ·"…) e sai o prefixo do projeto quando ele repete o projeto do agente ("K2CON · …").
-- Vale para agentes hospedados e bots de tarefa (não mexe nos 4 centrais nem no antigo), por qualquer caminho de
-- escrita (gatilho). O nome como veio fica em metadata.nome_original. Aditiva e idempotente.

set search_path = painel, public;

create or replace function painel._nome_do_agente(p_nome text, p_projeto text) returns text
language plpgsql immutable set search_path = painel, public as $fn$
declare
  n text := btrim(coalesce(p_nome, ''));
  antes text;
  ferramentas constant text :=
    '(claude[ -]?code|claude|chat ?gpt|gpt(-?[0-9.]+)?|openai|google gemini|gemini|grok( bot)?|xai|cursor( cloud)?( agent)?|google colab|vm( do| da| no)? colab|colab|antigravity|vm|m[aá]quina virtual|terminal|navegador|browser|cloud agent)';
  sep constant text := '\s*[·•|:/–—-]\s*';
  proj text;
begin
  if n = '' then return n; end if;
  proj := nullif(btrim(coalesce(p_projeto, '')), '');
  loop
    antes := n;
    -- "<ferramenta> (qualquer coisa) · " no começo
    n := regexp_replace(n, '^' || ferramentas || '(\s*\([^)]*\))?' || sep, '', 'i');
    -- "<projeto> · " no começo, quando repete o projeto do agente
    if proj is not null then
      n := regexp_replace(n, '^' || regexp_replace(proj, '([.^$*+?()\[\]{}|\\])', '\\\1', 'g') || sep, '', 'i');
    end if;
    exit when n = antes;
  end loop;
  n := btrim(regexp_replace(n, '\s+', ' ', 'g'));
  if n = '' then return btrim(p_nome); end if;
  return upper(left(n, 1)) || substr(n, 2);
end $fn$;

create or replace function painel._limpar_nome_do_agente() returns trigger
language plpgsql set search_path = painel, public as $fn$
declare v_proj text; v_limpo text;
begin
  if new.role is null or new.role not in ('hosted', 'task_bot') or new.display_name is null then
    return new;
  end if;
  if tg_op = 'UPDATE' and new.display_name is not distinct from old.display_name
     and new.project_id is not distinct from old.project_id then
    return new;
  end if;
  select pr.name into v_proj
    from painel.projects pr
   where pr.id = coalesce(new.project_id, (select b.project_id from painel.agents b where b.id = new.parent_agent_id));
  v_limpo := painel._nome_do_agente(new.display_name, v_proj);
  if v_limpo is distinct from new.display_name then
    new.metadata := coalesce(new.metadata, '{}'::jsonb) || jsonb_build_object('nome_original', new.display_name);
    new.display_name := v_limpo;
  end if;
  return new;
end $fn$;

drop trigger if exists trg_agents_nome_limpo on painel.agents;
create trigger trg_agents_nome_limpo before insert or update on painel.agents
  for each row execute function painel._limpar_nome_do_agente();

-- os que já existem
update painel.agents a
   set metadata = a.metadata || jsonb_build_object('nome_original', a.display_name),
       display_name = painel._nome_do_agente(a.display_name,
         (select pr.name from painel.projects pr
           where pr.id = coalesce(a.project_id, (select b.project_id from painel.agents b where b.id = a.parent_agent_id))))
 where a.role in ('hosted', 'task_bot')
   and a.display_name is distinct from painel._nome_do_agente(a.display_name,
         (select pr.name from painel.projects pr
           where pr.id = coalesce(a.project_id, (select b.project_id from painel.agents b where b.id = a.parent_agent_id))));

revoke all on function painel._nome_do_agente(text, text), painel._limpar_nome_do_agente()
  from public, anon, authenticated, service_role;
