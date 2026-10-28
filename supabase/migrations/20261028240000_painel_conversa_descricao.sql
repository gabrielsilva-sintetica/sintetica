-- Conversa com nome e descrição de execução que batem com o que está sendo feito (regra R12). O Vega preenche com a ferramenta renomear_conversa.
alter table painel.chat_threads add column if not exists description text;
