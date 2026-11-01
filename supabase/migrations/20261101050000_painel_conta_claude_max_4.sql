-- A conta Claude MAX do Fernando vira a quarta opção de Claude Code para os gerentes: `claude-max-4`.
-- Só rótulo, estado e metadados; login e senha ficam no cofre (painel.acessos), nunca no Git. Idempotente.
insert into painel.ai_accounts (provider, label, tier, state, failover_order, notes)
values ('claude', 'claude-max-4', 'max', 'active', 4, 'Conta Claude MAX do Fernando (sócio); Claude Code em sessões em paralelo; a API dele (ANTHROPIC_API_KEY_VEGA) é outra coisa, só do Vega')
on conflict (label) do nothing;

insert into painel.acessos (rotulo, servico, conta, usado_para, tutorial, notas, atualizado_por)
values ('claude-max-4', 'Claude (claude.ai, plano MAX)', 'Fernando',
        array['claude-code'],
        'Conta MAX do Fernando, quarta opção de rodízio do Claude Code. Login e senha: o Gabriel ou o Fernando gravam com `a2a acesso gravar --rotulo claude-max-4`. Config do Claude Code: CLAUDE_CONFIG_DIR=$HOME/.claude-max-4.',
        'Registrada em 01/11/2026. Variáveis (só nomes): LOGIN_CLAUDE_MAX_4_EMAIL, CLAUDE_MAX_4_CONFIG_DIR.',
        'migration 20261101050000')
on conflict (rotulo) do nothing;
