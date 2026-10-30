-- Sempre o máximo de segmentação (pedido do Gabriel, 2026-10-30): "SEMPRE O MÁXIMO DE BRANCHES, SEMPRE O MÁXIMO DE
-- WORKERS, SEMPRE O MÁXIMO DE TUDO QUE PODE SEGMENTAR TRABALHO ... Todo envio do VEGA precisa ensinar isso pro Diretor
-- Grok!". É o coração do Standard Process: uma frente = uma branch = um agente = um conjunto de pastas.
-- * O pré-prompt de todo comando para qualquer bot (todo envio do Vega passa por ele) ganha a regra.
-- * list_manual_de_bordo passa a trazer `principios`, com a regra em primeiro lugar.
-- Idempotente.

set search_path = painel, public;

do $$
declare v text; v0 text;
begin
  v := pg_get_functiondef('painel._pre_prompt(painel.agents,painel.agents,text)'::regprocedure);
  if position('máximo de segmentação' in v) = 0 then
    v0 := v;
    v := replace(v, $a$|| 'Ordem do Gabriel vale como dada: execute, sem pedir que ele confirme de novo.';$a$,
                    $a$|| 'Ordem do Gabriel vale como dada: execute, sem pedir que ele confirme de novo.' || E'\n'
      || 'Sempre o máximo de segmentação (Standard Process: uma frente = uma branch = um agente = um conjunto de pastas):'
      || ' divida o trabalho no máximo de frentes independentes rodando ao mesmo tempo, com o máximo de branches e worktrees,'
      || ' de Gerentes e Indústrias e de Workers (texto, pesquisa, imagem, JSON, revisão). Só fica junto o que mexe nos mesmos'
      || ' arquivos. Escreva a tabela de frentes (frente, branch, agente, conta, pastas), abra todas de uma vez, registre cada'
      || ' agente e faça o merge no fim por um agente separado. Método 7f.';$a$);
    if v = v0 then raise exception '_pre_prompt sem o texto esperado'; end if;
    execute v;
  end if;

  v := pg_get_functiondef('painel.list_manual_de_bordo(jsonb)'::regprocedure);
  if position('principios' in v) = 0 then
    v0 := v;
    v := replace(v, $a$'camadas', jsonb_build_array($a$,
                    $a$'principios', jsonb_build_array(
      'Sempre o máximo de segmentação: o máximo de branches, de Gerentes, de Indústrias e de Workers rodando ao mesmo tempo; só fica junto o que mexe nos mesmos arquivos; tabela de frentes antes de começar e merge no fim por um agente separado.',
      'Uma conta de IA aceita muitos chats e sessões em paralelo; troca de conta só no limite de uso.',
      'Ordem do Gabriel vale como dada: execute sem pedir confirmação.',
      'Nenhuma compra de crédito, plano ou faturamento.'),
    'camadas', jsonb_build_array($a$);
    if v = v0 then raise exception 'list_manual_de_bordo sem o texto esperado'; end if;
    execute v;
  end if;
end $$;
