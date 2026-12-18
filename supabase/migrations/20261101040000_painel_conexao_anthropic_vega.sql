-- A conta nova da API do Claude (só do Vega, ANTHROPIC_API_KEY_VEGA) vira uma conexão própria na tela Conexões:
-- o painel testa as duas contas (a atual, da Distilla, e a nova, do Vega) em separado. Só o nome do segredo, nunca o valor.
insert into painel.connections (slug, kind, name, base_url, doc_path, secret_name, notes)
values ('anthropic-vega', 'api', 'API do Claude (conta nova, Vega)', 'https://api.anthropic.com/v1/models',
        'docs/integracoes/agente.md', 'ANTHROPIC_API_KEY_VEGA', 'Vega (chat e flutuante) e revisão diária do Spider; US$ 100 por mês')
on conflict (slug) do nothing;
update painel.connections set name = 'API do Claude (conta atual, Distilla)', notes = 'Distilla (subagente de front-end)' where slug = 'anthropic';
