-- Ajuste do aviso do método (01/11/2026), achado nos testes da VPS: o JSON do comando (`pull_commands`, schema 03
-- `a2a.command.v1`) e o do packet (`claim_packet`) têm contrato fechado (`additionalProperties: false`) e o CLI `a2a`
-- valida na entrada. Campo novo no topo deles quebraria os bots. Então:
--  * `pull_commands` e `claim_packet` voltam a ser as originais (a `_base` é renomeada de volta);
--  * o aviso vai para dentro do texto do comando (`payload.text` de `send_message`), no momento do envio, por gatilho,
--    igual aos lembretes de orientações; o CLI continua acrescentando `aviso_do_metodo` na saída dele.
-- Aditiva e idempotente.
set search_path = painel, public;

do $desfaz$
declare r record;
begin
  for r in select * from (values ('pull_commands', 'text,bigint,int'), ('claim_packet', 'text,text')) as t(nome, tipos) loop
    if to_regprocedure(format('painel.%I(%s)', '_' || r.nome || '_base', r.tipos)) is not null then
      execute format('drop function painel.%I(%s)', r.nome, r.tipos);
      execute format('alter function painel.%I(%s) rename to %I', '_' || r.nome || '_base', r.tipos, r.nome);
      execute format('revoke all on function painel.%I(%s) from public, anon, authenticated, service_role', r.nome, r.tipos);
      execute format('grant execute on function painel.%I(%s) to service_role', r.nome, r.tipos);
    end if;
  end loop;
end $desfaz$;

create or replace function painel._commands_aviso_metodo() returns trigger
language plpgsql security definer set search_path = painel, public as $fn$
declare v_texto text;
begin
  if new.kind = 'send_message' and jsonb_typeof(new.payload) = 'object' and new.payload ? 'text'
     and position('MÉTODO DO GABRIEL' in new.payload->>'text') = 0 then
    select texto into v_texto from painel.avisos_do_metodo where ativo;
    if v_texto is not null and length(new.payload->>'text') + length(v_texto) + 2 <= 16000 then
      new.payload := jsonb_set(new.payload, '{text}', to_jsonb((new.payload->>'text') || E'\n\n' || v_texto));
    end if;
  end if;
  return new;
end $fn$;
drop trigger if exists trg_commands_aviso_metodo on painel.commands;
create trigger trg_commands_aviso_metodo before insert on painel.commands for each row execute function painel._commands_aviso_metodo();
revoke all on function painel._commands_aviso_metodo() from public, anon, authenticated;
