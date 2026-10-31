-- Ruído do achado `ritual_sem_md_de_execucao` (medido em 31/10/2026): das 22 worktrees da máquina do Gabriel, as 6 que
-- disparavam eram todas branches já mescladas na origin/main (0 commits à frente) com 1 a 6 arquivos modificados. O MD de
-- execução delas já está na main, e o diff da branch contra a main fica vazio depois do merge, então `md_execucao_tocado`
-- nunca acende para elas. Arquivo modificado sem commit é trabalho em andamento (B1), como o próprio comentário da função
-- já dizia. Agora o aviso só sai com commit fora da origin/main e nenhum MD de execução mexido. Resto da função igual.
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
    if r.a_frente > 0 and not r.md_execucao_tocado then
      v := v || jsonb_build_object('check', 'ritual_sem_md_de_execucao', 'gravidade', 'aviso', 'alvo', r.host || ':' || r.worktree,
        'detalhe', format('a branch %s tem %s commit(s) fora da origin/main%s e nenhum MD de execução mexido (E4)', coalesce(r.branch, '?'), r.a_frente,
                          case when r.sujo > 0 then format(' e %s arquivo(s) modificado(s)', r.sujo) else '' end), 'conserto', 'ia');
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
