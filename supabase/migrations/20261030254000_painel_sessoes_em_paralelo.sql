-- Várias sessões em paralelo na mesma conta (ordem do Gabriel, 2026-10-30): "O Claude Max pode ter infinitos chats ...
-- isso se aplica aos GERENTES, aos Workers, a toda IA, é só abrir outros chats, ou nas de desktop, outros projetos ou
-- repositórios ou outros chats". Conta "em uso" nunca é bloqueio; troca de conta só com limite de uso atingido.
-- E: ordem do Gabriel vale como dada, sem pedido de confirmação de novo.
-- * Fichas do Manual de Bordo passam a dizer isso no campo de limites.
-- * O pré-prompt de todo comando para qualquer bot ganha as duas regras.
-- Idempotente.

set search_path = painel, public;

update painel.manual_de_bordo set
  conta   = 'claude-max-1 e claude-max-2 (cada uma com muitas sessões em paralelo)',
  limites = 'janela de 5 h por conta; muitas sessões do Claude Code em paralelo na mesma conta (outra sessão tmux ou terminal); troca de conta só quando aparece o limite de uso',
  atualizado_em = now()
 where slug = 'claude-code';

update painel.manual_de_bordo set
  limites = 'cota por conta; vários projetos e chats em paralelo na mesma conta; troca só no limite de uso',
  atualizado_em = now()
 where slug = 'antigravity';

update painel.manual_de_bordo set
  limites = 'limite do plano; várias sessões do Codex em paralelo na mesma conta; troca só no limite de uso',
  atualizado_em = now()
 where slug = 'gpt-desktop';

-- Workers e demais: a regra vem junto do limite que já estava escrito.
update painel.manual_de_bordo set
  limites = coalesce(nullif(limites, ''), 'a conferir') || '; vários chats em paralelo na mesma conta',
  atualizado_em = now()
 where camada in ('worker', 'agente', 'fabrica')
   and coalesce(limites, '') not ilike '%em paralelo%';

do $$
declare v text; v0 text;
begin
  v := pg_get_functiondef('painel._pre_prompt(painel.agents,painel.agents,text)'::regprocedure);
  if position('muitas sessões em paralelo' in v) = 0 then
    v0 := v;
    v := replace(v, $a$' receber (`a2a acesso gravar`), com o tutorial de uso.';$a$,
                    $a$' receber (`a2a acesso gravar`), com o tutorial de uso.' || E'\n'
      || 'Contas de IA: toda conta (Claude Max, Antigravity, GPT, Cursor e todos os Workers) aceita muitas sessões em paralelo.'
      || ' Agente novo = chat novo na mesma conta (outra sessão tmux ou terminal, outro chat no navegador, outro projeto ou'
      || ' repositório no desktop). Conta em uso nunca é bloqueio; troque de conta só quando aparecer o limite de uso.' || E'\n'
      || 'Ordem do Gabriel vale como dada: execute, sem pedir que ele confirme de novo.';$a$);
    if v = v0 then raise exception '_pre_prompt sem o texto esperado'; end if;
    execute v;
  end if;
end $$;
