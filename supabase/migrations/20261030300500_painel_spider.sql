-- Spider (MET, 2026-10-30): o Especialista que interconecta as teias dos agentes, vigia erros e eficiência e conserta.
--  1. `painel.spider_teia(p_horas)`: o desenho da teia em dados (nós = agentes com a saúde de cada um; fios = quem criou quem,
--     quem conversou com quem e quais comandos o Vega mandou nas últimas horas) mais o resumo da varredura. Quem consome:
--     o componente de teia da galáxia (proposta em `agentes/spider/identidade/`) e o próprio Spider.
--  2. Ficha do Spider no Manual de Bordo como **candidato** (aguarda a aprovação do Gabriel; vira `homologado` com
--     `a2a manual gravar --slug spider --status homologado`). Aditiva e idempotente: `manual_gravar` só completa.

set search_path = painel, public;

-- p_horas: janela dos fios (padrão 24 h). Só lê.
create or replace function painel.spider_teia(p_horas int default 24) returns jsonb
language plpgsql stable security definer set search_path = painel, public as $fn$
declare v_desde timestamptz := now() - make_interval(hours => greatest(coalesce(p_horas, 24), 1)); v_sol uuid; v_res jsonb;
begin
  select id into v_sol from painel.agents where camada = 'sol' and retired_at is null order by created_at limit 1;
  v_res := painel.saude_varredura()->'resumo';
  return jsonb_build_object(
    'gerado_em', now(), 'horas', greatest(coalesce(p_horas, 24), 1), 'sol', v_sol,
    'estado', case when coalesce((v_res->>'alerta')::int, 0) > 0 then 'alerta'
                   when coalesce((v_res->>'aviso')::int, 0) > 0 then 'atencao' else 'tecendo' end,
    'resumo', v_res,
    'nos', coalesce((
      select jsonb_agg(jsonb_build_object('id', a.id, 'slug', a.slug, 'nome', a.display_name, 'camada', a.camada, 'status', a.status,
               'ultimo_sinal', a.last_seen_at,
               'saude', case when a.status in ('busy', 'online') and a.last_seen_at is not null and a.last_seen_at < now() - interval '2 hours' then 'preso'
                             when a.status = 'offline' then 'offline' else 'ok' end))
        from painel.agents a where a.retired_at is null), '[]'::jsonb),
    'fios', coalesce((
      select jsonb_agg(f.fio) from (
        select jsonb_build_object('de', a.parent_agent_id, 'para', a.id, 'tipo', 'cria', 'n', 1) fio
          from painel.agents a where a.parent_agent_id is not null and a.retired_at is null
        union all
        select jsonb_build_object('de', x.bot, 'para', x.foco, 'tipo', 'conversa', 'n', x.n, 'ultimo_em', x.ultimo)
          from (select m.bot_agent_id bot, m.focus_agent_id foco, count(*) n, max(m.created_at) ultimo
                  from painel.agent_messages m where m.created_at >= v_desde and m.bot_agent_id is not null and m.focus_agent_id is not null
                 group by 1, 2) x
        union all
        select jsonb_build_object('de', v_sol, 'para', y.alvo, 'tipo', 'comando', 'n', y.n, 'ultimo_em', y.ultimo)
          from (select c.target_agent_id alvo, count(*) n, max(c.created_at) ultimo
                  from painel.commands c where c.created_at >= v_desde and c.target_agent_id is not null group by 1) y
         where v_sol is not null) f), '[]'::jsonb));
end $fn$;
revoke all on function painel.spider_teia(int) from public, anon, authenticated;
grant execute on function painel.spider_teia(int) to service_role;

select painel.manual_gravar(jsonb_build_object(
  'slug', 'spider', 'camada', 'agente', 'nome', 'Spider', 'narrativa', 'Especialista · Teia, debugging e eficiência',
  'tipo', 'other', 'provedor', 'anthropic', 'onde', 'painel-api (varredura em SQL e consertos por código) e Vega vestido (só no que o código não resolve)',
  'conta', 'API do Claude, a mesma BASE do Vega (cache compartilhado)',
  'custo', 'código: zero; IA: cerca de US$ 0,05 por conversa com o cache quente (Sonnet, esforço médio)',
  'para_que', jsonb_build_array('interconectar a teia dos agentes e mostrar onde ela está presa', 'debugging: achar a causa de erro, fila parada, rotina travada, cache frio, chave vencida',
                                'eficiência: custo por dia, conversas frias, candidatos a virar script'),
  'nao_usar', '[]'::jsonb,
  'como_chamar', 'varredura sem IA: node scripts/eficiencia/varredura-de-saude.mjs --consertar; conversa de IA "Spider: <achado>" aberta pela painel-api (proposta de fase 2, docs/integracoes/spider.md)',
  'limites', 'candidato: espera a aprovação do Gabriel (camada, nome de exibição e cor)',
  'status', 'candidato', 'ordem', 34));
