-- Manual de Bordo sem regras inventadas por agente (ordem do Gabriel, 2026-10-30: "tira TODAS AS REGRAS QUE VOCÊ
-- CRIOU, só mantém o que EU FALEI ou o que NÓS DOIS CONVERSAMOS").
-- * "usar antes de homologar" saiu das fichas: o Gabriel mandou usar os gratuitos onde for possível; o status diz só
--   se o Grok Machine já criou a conta e testou.
-- * "dado sensível de cliente" saiu da ficha do GLM (ninguém pediu essa restrição).
-- Idempotente.

set search_path = painel, public;

update painel.manual_de_bordo set
  nao_usar = array_remove(array_remove(nao_usar, 'usar antes de homologar'), 'dado sensível de cliente'),
  atualizado_em = now()
 where nao_usar && array['usar antes de homologar', 'dado sensível de cliente'];
