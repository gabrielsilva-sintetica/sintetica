# Scripts Operacionais — Grok Bot Kit

Scripts de automação, teste de ponta a ponta e simulação do ecossistema Grok Bot.

## Arquivos e Conexões

- `simular-sessao.mjs`: Simulação completa de ciclo de vida de uma sessão A2A (início, 6 batimentos cardíacos a cada 5 min, estouro de quota, snapshot de continuidade, rotação de conta para contingência, retomada pós-troca e conclusão de Task Packet). Funciona com servidor mock embutido ou contra a instância Supabase de produção (flag `--real`). Todo evento recusado pelo banco (`rejected`) derruba a simulação. Em `--real`, o packet precisa existir em `dispatched` (criado por SQL ou pela `painel-api`; a chave de serviço não cria packet) e a simulação muda o estado de contas e tarefas do banco usado: **não rode no banco de produção com dados que importam**.

## Como Executar

```bash
# Simulação local com servidor mock PostgREST embutido (Aceite A7-4):
node simular-sessao.mjs

# Simulação real contra o Supabase do painel (ou contra um PostgREST local com as migrations):
export A2A_SUPABASE_URL="https://seu-projeto.supabase.co"
export A2A_SUPABASE_KEY="sua-chave-de-servico"
node simular-sessao.mjs --real
# O passo 2 reivindica um packet em estado dispatched. Por padrão o código é A7; use --packet <CODIGO> para outro.
node simular-sessao.mjs --real --packet PKT-20261028-001
```
- `gerar-pacote-principais.mjs`: gera, FORA do Git, o pacote dos 5 bots principais do método novo em `~/.sintetica/grok-bots-principais/` (`envs/`, `prompts/`, `contexto/`, `LEIA_PRIMEIRO.md`) a partir de `frota/principal/MENSAGEM_DE_INSTALACAO.md` e dos prompts `frota/01` a `04`; `--conta grok-3` (padrão).
- `gerar-prompts-secundaria.mjs`: gera `frota/secundaria/<slug>-b.md` (prompts do grupo secundário, sufixo -b) a partir dos prompts do grupo principal; `--conta grok-1|grok-2`.
