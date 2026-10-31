-- Nomes da frota: hífen dentro do nome não é separador (testes da frota, 2026-10-30).
--
-- O gatilho de nomes concisos (`20261030000000_painel_frota_nomes`) tirava o prefixo da ferramenta com qualquer
-- separador, inclusive um hífen colado. Assim a VM `grok-bot-vm-418548245` virou "Bot-vm-418548245" (o "grok-" saiu
-- como se fosse "Grok · "). Agora só contam como separador `·`, `•`, `|` e `:` (com ou sem espaço) e `/`, `-`, `–`, `—`
-- com espaço dos dois lados ("Claude Code - Rotas"). Nome sem prefixo fica exatamente como veio. Os nomes que já foram cortados voltam ao original
-- (`metadata.nome_original`) e passam de novo pela regra certa. Aditiva e idempotente.

set search_path = painel, public;

create or replace function painel._nome_do_agente(p_nome text, p_projeto text) returns text
language plpgsql immutable set search_path = painel, public as $fn$
declare
  n text := btrim(coalesce(p_nome, ''));
  antes text;
  ferramentas constant text :=
    '(claude[ -]?code|claude|chat ?gpt|gpt(-?[0-9.]+)?|openai|google gemini|gemini|grok( bot)?|xai|cursor( cloud)?( agent)?|google colab|vm( do| da| no)? colab|colab|antigravity|vm|m[aá]quina virtual|terminal|navegador|browser|cloud agent)';
  sep constant text := '(\s*[·•|:]\s*|\s+[/–—-]\s+)';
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
  -- Nome sem prefixo fica exatamente como veio (hostname, título do chat); só o que perdeu prefixo ganha maiúscula.
  if n = btrim(regexp_replace(p_nome, '\s+', ' ', 'g')) then return n; end if;
  return upper(left(n, 1)) || substr(n, 2);
end $fn$;

revoke all on function painel._nome_do_agente(text, text) from public, anon, authenticated, service_role;

-- os que a regra antiga cortou errado: volta ao original e o gatilho limpa de novo
update painel.agents a
   set display_name = a.metadata->>'nome_original',
       metadata = a.metadata - 'nome_original'
 where a.role in ('hosted', 'task_bot')
   and a.metadata ? 'nome_original'
   and a.display_name is distinct from painel._nome_do_agente(a.metadata->>'nome_original',
         (select pr.name from painel.projects pr
           where pr.id = coalesce(a.project_id, (select b.project_id from painel.agents b where b.id = a.parent_agent_id))));
