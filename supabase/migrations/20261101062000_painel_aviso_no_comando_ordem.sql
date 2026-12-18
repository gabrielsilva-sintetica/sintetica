-- O gatilho do aviso do método passa a disparar DEPOIS do das orientações (ordem alfabética dos gatilhos): o texto do
-- comando fica "mensagem, orientações do Gabriel, método" e o que já lia o começo do texto segue igual. Aditiva e idempotente.
drop trigger if exists trg_commands_aviso_metodo on painel.commands;
drop trigger if exists trg_commands_zz_aviso_metodo on painel.commands;
create trigger trg_commands_zz_aviso_metodo before insert on painel.commands for each row execute function painel._commands_aviso_metodo();
