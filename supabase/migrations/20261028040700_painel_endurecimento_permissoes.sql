-- Endurecimento de permissões do schema painel (aditivo: não altera os contratos 01 e 01b).
-- O contrato 01 revoga as tabelas só de anon e authenticated. O invariante do projeto é mais forte:
-- service_role (a chave do Grok) NÃO tem permissão em tabela nenhuma; só executa as funções do contrato 01b.
-- Se a plataforma conceder privilégios padrão ao dono do schema, service_role herdaria acesso às tabelas e às sequências.
-- Esta migration remove esse acesso das tabelas e sequências que já existem; o verifica.sql falha se alguém recriar o acesso.
set search_path = painel, public;

revoke all on all tables    in schema painel from public, anon, authenticated, service_role;
revoke all on all sequences in schema painel from public, anon, authenticated, service_role;
