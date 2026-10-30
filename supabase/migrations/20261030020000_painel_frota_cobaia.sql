-- O Grok Bot 1 vira "Cobaia", o bot de testes da frota (pedido do Gabriel, 2026-10-30: "ele é o Tester que mais
-- usamos, assim ele de fato ganha uma função").
--
-- O slug continua `grok-bot-1`: é o que o `.env` e a rotina "Ciclo A2A grok-bot-1" dele usam no Grok (lá o bot se chama
-- "A2A Tester"). O papel continua `legacy` no banco, porque é ele que `_central_bot` e `_host_bot` usam como reserva
-- quando um bot central não se registrou; com os 4 centrais no ar, a reserva quase não é usada. Muda só o nome e a
-- descrição, e a tela passa a mostrá-lo como Cobaia. Idempotente.

set search_path = painel, public;

update painel.agents
   set display_name = 'Cobaia',
       description  = 'Bot de testes da frota: recebe os testes de ponta a ponta (comandos, packets, Cursor, Colab, '
                   || 'navegador) e, enquanto um bot central não se registrar, faz o papel dele.',
       metadata     = metadata || jsonb_build_object('funcao', 'tester', 'nome_no_grok', 'A2A Tester')
 where slug = 'grok-bot-1';
