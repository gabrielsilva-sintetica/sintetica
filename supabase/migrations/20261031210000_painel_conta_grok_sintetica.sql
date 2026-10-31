-- Conta do Grok da Sintetica Solutions (gabrielsilva@sinteticasolutions.com.br), cadastrada pelo Gabriel em 31/10/2026
-- com desconto e 4x de uso. Libera Grok na web (worker), Grok Bot e Cursor. Pedido dele: prioridade no uso desta conta,
-- então grok-2 e cursor-2 entram em primeiro na fila (failover_order 1) e as contas antigas ficam de reserva.
-- Só rótulo e estado; o login está no cofre (rótulos grok-2 e cursor-2).

update painel.ai_accounts set failover_order = 2, updated_at = now() where label in ('grok-1', 'cursor-1');

insert into painel.ai_accounts (provider, label, tier, state, failover_order, notes)
values
  ('grok', 'grok-2', '4x de uso', 'active', 1,
   'Conta do Grok da Sintetica Solutions (gabrielsilva@sinteticasolutions.com.br), 4x de uso. PRIORITÁRIA para Grok na web (worker) e Grok Bot. Login no cofre: grok-2.'),
  ('cursor', 'cursor-2', null, 'active', 1,
   'Cursor pela conta do Grok da Sintetica (gabrielsilva@sinteticasolutions.com.br). PRIORITÁRIA sobre cursor-1. Login no cofre: cursor-2.')
on conflict (label) do update
  set provider = excluded.provider, tier = excluded.tier, failover_order = excluded.failover_order,
      notes = excluded.notes, updated_at = now();
