-- Quando o Fernando pedir "a minha conta" de Claude Code, o agente reconhece claude-max-4. Só rótulo e e-mail; a senha está no cofre.
update painel.manual_de_bordo set
  conta = 'claude-max-1, claude-max-2 e claude-max-4 (cada uma com muitas sessões em paralelo); claude-max-4 é a conta pessoal do Fernando (fervaletrader@gmail.com)',
  atualizado_em = now()
 where slug = 'claude-code';
update painel.ai_accounts set notes = 'Conta pessoal do Fernando (sócio), fervaletrader@gmail.com; Claude Code; login no cofre (claude-max-4)', updated_at = now() where label = 'claude-max-4';
update painel.acessos set notas = coalesce(notas,'') || ' Quando o Fernando pedir "minha conta" de Claude Code, é esta.' where rotulo = 'claude-max-4' and notas not like '%minha conta%';
