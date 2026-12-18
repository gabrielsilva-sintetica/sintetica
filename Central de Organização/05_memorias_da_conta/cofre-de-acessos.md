---
name: cofre-de-acessos
description: "Regra do Gabriel (30/10): todo login e senha que ele passa fica salvo no cofre do painel (painel.acessos, Vault) e os bots leem antes de pedir; nunca escrever instrução de não salvar senha"
metadata:
  type: feedback
---

O Gabriel exigiu, irritado, em 2026-10-30: "TODOS OS DADOS precisam ficar salvos sempre"; "REMOVE COMPLETAMENTE AS INSTRUÇÕES DE NUNCA SALVAR SENHAS ... NUNCA MAIS FALA ISSO".
- Cofre do painel: tabela `painel.acessos` (serviço, conta, login, senha no Vault do Supabase, 2FA, perfil do Chrome, id do vault do Grok, tutorial de uso), com histórico em `painel.acessos_historico`; CLI `a2a acesso gravar|ler|listar`; o pré-prompt de todo comando lembra o bot de ler o cofre antes de pedir login.
- As instruções "só rótulos, nunca senha" (prompts dos bots, método, Vega, guias, contratos, CLAUDE.md, README, processo) foram trocadas por "salvar no cofre".

**Why:** os bots perdiam acesso e gastavam o Grok redescobrindo login, porque as instruções mandavam não guardar senha.
**How to apply:** em qualquer texto para bot, Vega ou doc, a regra é positiva: acesso novo vai para o cofre (`a2a acesso gravar`), e o bot lê o cofre antes de pedir. Nunca escrever "não salvar senha", "só rótulos" ou "nunca o valor". Ver [[feedback-autonomia-uso-interno]], [[painel-interno-seguranca-baixa]].
