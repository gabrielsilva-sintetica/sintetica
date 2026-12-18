# Áurea: seção de Atendimento ao cliente (pedido ao Grok) — memória do agente

- **Data:** 2026-10-31 · **Agente:** claude-code · **Projeto:** aurea-custodia (Real Olímpico)

## Estado em uma tela
- Pedido enviado em 31/10 19:46 UTC ao bot **ÁUREA · Polimento, tutorial do Admin e check-up** (`aurea-custodia-polimento-front`), o último a editar a Áurea (PRs #13 a #17). Comando `933f56b6-6cb7-4d05-8e70-5ceebef6cd45`, seq 374.
- Ack em ~20 s e bot `busy`: ouvinte e CLI da máquina do Grok funcionando.
- Brief PromptLens (8 blocos): botão flutuante de dúvida/pedido/reclamação/erro em toda a plataforma sem tampar nada; seção Atendimento no Admin com resposta direta, resolvido/não resolvido e mensagens; volta ao cliente na área logada; Supabase com RLS; PR; **polimento de frontend como etapa final** (pedido do Gabriel no mesmo dia). Sem agente de IA agora (depois, talvez com a conta SIM Studio da Áurea).
- Teste de senhas: o bot deve ler `github-aurea`, `vercel-aurea`, `supabase`, `google-aurea` no cofre, buscar credencial de teste/admin e informar o que faltou (na frente anterior ele não viu área logada por falta de credencial).

## O que ainda não sei
- Resultado do bot (PR, deploy, prints, teste de leitura do cofre): chega por `a2a conversa --agente aurea-custodia-polimento-front`.

## Aprendi
- `a2a acesso listar` imprime senhas e tutoriais com valores: para listar só rótulos, filtrar por `rotulo`/`servico` no JSON.
- `a2a conversa --depois N` não filtra; filtrar por `seq` no JSON.
