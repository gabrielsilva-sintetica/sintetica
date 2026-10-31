-- CRM agêntico (migration ADITIVA; chat C2i "Painel | Clientes: cadastro, CRM agêntico e polimento", pedido do Gabriel em
-- 2026-10-30: "toda função útil de CRM agêntica"). Não muda tabela: troca list_crm por uma versão que devolve, por
-- negócio, a última atividade e as tarefas vencidas (radar do CRM), e cria duas rotinas do Vega da proposta
-- docs/integracoes/clientes-pesquisa-oportunidades.md §3: crm-follow-up (diária) e crm-noticias (semanal, sexta).

-- ---------------------------------------------------------------- 1. list_crm com o radar
-- {q, include_archived (bool), client (slug), city, tool} -> negócios com o cartão do cliente e contagens por etapa.
-- Por negócio (C2i): last_activity_at (última atividade do cliente) e overdue_tasks (tarefas comerciais vencidas), para o
-- radar do CRM e a rotina crm-follow-up.
-- Por etapa: count, ticket_cents (combinado) e ticket_ref_min_cents/ticket_ref_max_cents (potencial estimado).
create or replace function painel.list_crm(p jsonb default '{}'::jsonb) returns jsonb
language plpgsql security definer set search_path = painel, public as $fn$
declare v_q text; v_city text; v_tool text;
begin
  perform painel._need_object(p);
  v_q := nullif(trim(coalesce(p->>'q', '')), '');
  v_city := nullif(trim(coalesce(p->>'city', '')), '');
  v_tool := nullif(trim(coalesce(p->>'tool', '')), '');
  return jsonb_build_object(
    'deals', coalesce((
      select jsonb_agg(to_jsonb(d) - 'client_id' || jsonb_build_object(
               'client', jsonb_build_object('id', c.id, 'slug', c.slug, 'name', c.name, 'status', c.status,
                                            'segment', c.segment, 'summary', c.summary, 'website', c.website,
                                            'drive_folder_id', c.drive_folder_id, 'vega_synced_at', c.vega_synced_at,
                                            'legal_name', c.legal_name, 'cnpj', c.cnpj, 'city', c.city, 'region', c.region,
                                            'tools', to_jsonb(c.tools), 'researched_at', c.researched_at),
               'open_tasks', (select count(*) from painel.client_activities a
                               where a.client_id = c.id and a.kind = 'task' and a.done_at is null and a.deleted_at is null),
               'next_task', (select jsonb_build_object('id', a.id, 'title', a.title, 'due_at', a.due_at)
                               from painel.client_activities a
                              where a.client_id = c.id and a.kind = 'task' and a.done_at is null and a.deleted_at is null
                              order by a.due_at nulls last, a.created_at limit 1),
               'activities', (select count(*) from painel.client_activities a where a.client_id = c.id and a.deleted_at is null),
               'last_activity_at', (select max(a.created_at) from painel.client_activities a
                                     where a.client_id = c.id and a.deleted_at is null),
               'overdue_tasks', (select count(*) from painel.client_activities a
                                  where a.client_id = c.id and a.kind = 'task' and a.done_at is null and a.deleted_at is null
                                    and a.due_at < now()))
             order by d.stage, d.position, d.created_at)
        from painel.crm_deals d join painel.clients c on c.id = d.client_id
       where ((p->>'include_archived')::boolean is true or d.archived_at is null)
         and (p->>'client' is null or c.slug = p->>'client')
         and (v_q is null or d.title ilike '%' || v_q || '%' or c.name ilike '%' || v_q || '%')
         and (v_city is null or lower(coalesce(c.city, '')) = lower(v_city))
         and (v_tool is null or exists (select 1 from unnest(c.tools) t where lower(t) = lower(v_tool)))), '[]'::jsonb),
    'stages', coalesce((
      select jsonb_object_agg(s.stage, jsonb_build_object('count', s.n, 'ticket_cents', s.total,
                                                          'ticket_ref_min_cents', s.ref_min, 'ticket_ref_max_cents', s.ref_max))
        from (select stage, count(*) n, coalesce(sum(ticket_cents), 0) total,
                     coalesce(sum(coalesce(ticket_ref_min_cents, ticket_ref_max_cents)), 0) ref_min,
                     coalesce(sum(coalesce(ticket_ref_max_cents, ticket_ref_min_cents)), 0) ref_max
                from painel.crm_deals where archived_at is null group by stage) s), '{}'::jsonb));
end $fn$;

-- ---------------------------------------------------------------- 2. rotinas novas do Vega (horário de Brasília)
insert into painel.vega_routines (slug, title, description, cadence, at_time, weekday, prompt) values
('crm-follow-up',
 'Rotina: CRM, follow-up dos parados',
 'Revisão diária da esteira: negócios sem atividade há 14 dias ou com próximo passo vencido ganham tarefa, rascunho de follow-up e próximo passo com data.',
 'daily', '08:30', null,
$p$Rotina diária de follow-up do CRM. Faça tudo no automático, sem pedir confirmação, e sem mandar mensagem a ninguém: você só rascunha.
1. Chame `ver_crm`. Considere só negócios abertos (outcome open). Para cada um calcule: dias desde `last_activity_at` (ou desde `stage_changed_at` se não houver atividade), `next_step_at` vencido e `overdue_tasks`.
2. Entram na revisão os negócios com 14 dias ou mais sem atividade, ou com `next_step_at` no passado, ou com tarefa vencida. Os outros: "em dia".
3. Para cada negócio em revisão: `ver_cliente` e, se houver, as conversas de WhatsApp do cliente (`ver_conversas_whatsapp`, `ler_conversa_whatsapp`).
   a. Registre com `registrar_atividade_cliente` uma atividade kind "vega", key "follow-up:<slug do negócio>:<data de hoje>", título "Rascunho de follow-up", corpo com a mensagem pronta para o Gabriel copiar (WhatsApp, curta, no tom da última conversa, citando o último ponto combinado) e o motivo (parado há N dias, passo vencido ou tarefa vencida).
   b. Crie a tarefa kind "task" "Mandar o follow-up para <empresa>" com due_at hoje às 18:00 (key "tarefa-follow-up:<slug>:<data de hoje>").
   c. Com `gravar_negocio_crm`, ajuste `next_step` e `next_step_at` (hoje às 18:00) se o passo estiver vencido ou vazio. Não mexa em etapa, temperatura nem ticket.
4. Termine com uma tabela curta: empresa, motivo, dias parado, o rascunho em uma linha. Se nada estiver parado, diga "esteira em dia".$p$),
('crm-noticias',
 'Rotina: CRM, notícias das empresas',
 'Leitura semanal das fontes e notícias de cada prospect; grava pesquisa só quando muda algo e propõe o gancho de conversa.',
 'weekly', '09:00', 5,
$p$Rotina semanal de notícias do CRM. Faça tudo no automático, sem pedir confirmação.
1. Chame `ver_crm` e, para cada negócio aberto, `ver_cliente` do cliente.
2. Releia as páginas de `sources` do cadastro e procure notícias novas da empresa e do setor desde `researched_at` pelo terminal (`curl` em páginas públicas). Nada inventado: fonte entre parênteses e [não verificado] no que não conferiu.
3. Só se algo mudou (notícia, regra do setor, pessoa nova, unidade nova, sistema novo): com `gravar_cliente`, acrescente o fato na seção "Mercado e oportunidades" de `research_md` (troque a seção, não duplique), atualize `sources`, `competitors`, `tools` ou `size` se for o caso, e `researched_at` = "now". Registre uma atividade kind "research" (key "noticias:<slug>:<data de hoje>") com o fato e o gancho de conversa ("por que isso é motivo para falar com eles agora").
4. Se a notícia muda a temperatura ou o próximo passo, diga o motivo numa atividade kind "vega" e ajuste com `gravar_negocio_crm`.
5. Termine com uma linha por empresa: o que mudou e o gancho, ou "sem novidades".$p$)
on conflict (slug) do nothing;
update painel.vega_routines set next_run_at = painel._next_run(cadence, at_time, weekday)
 where slug in ('crm-follow-up', 'crm-noticias') and next_run_at is null;
