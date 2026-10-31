-- A regra que o Gabriel repete (2026-10-30): "NUNCA CRIE REGRAS QUE NÃO FALEI PRA CRIAR, NUNCA NUNCA NUNCA".
-- O pré-prompt de todo comando para qualquer bot (por onde passa todo envio do Vega) passa a trazê-la, com o sentido:
-- achado técnico é fato, não proibição, e regra que atrapalha o trabalho é defeito. Idempotente.

set search_path = painel, public;

do $$
declare v text; v0 text;
begin
  v := pg_get_functiondef('painel._pre_prompt(painel.agents,painel.agents,text)'::regprocedure);
  if position('NUNCA CRIE REGRAS' in v) = 0 then
    v0 := v;
    v := replace(v, $a$ agente e faça o merge no fim por um agente separado. Método 7f.';$a$,
                    $a$ agente e faça o merge no fim por um agente separado. Método 7f.' || E'\n'
      || 'NUNCA CRIE REGRAS QUE O GABRIEL NÃO FALOU PARA CRIAR, NUNCA NUNCA NUNCA. Regra, proibição, trava ou portão de OK só existe'
      || ' se ele falou ou combinou. Achado técnico é fato, não proibição. Regra que atrapalha o trabalho é defeito: pense no sentido'
      || ' e ignore. Ao escrever um pedido ou criar um bot, não acrescente regra sua. R13.';$a$);
    if v = v0 then raise exception '_pre_prompt sem o texto esperado'; end if;
    execute v;
  end if;
end $$;
