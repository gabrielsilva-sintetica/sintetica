# Scripts Operacionais — Grok Bot Kit

Scripts de automação, teste de ponta a ponta e simulação do ecossistema Grok Bot.

## Arquivos e Conexões

- `simular-sessao.mjs`: Simulação completa de ciclo de vida de uma sessão A2A (início, 6 batimentos cardíacos a cada 5 min, estouro de quota, snapshot de continuidade, rotação de conta para contingência, retomada pós-troca e conclusão de Task Packet). Funciona com servidor mock embutido ou contra a instância Supabase de produção (flag `--real`).

## Como Executar

```bash
# Simulação local com servidor mock PostgREST embutido (Aceite A7-4):
node simular-sessao.mjs

# Simulação real contra o Supabase do painel (após deploy):
export A2A_SUPABASE_URL="https://seu-projeto.supabase.co"
export A2A_SUPABASE_KEY="sua-chave-de-servico"
node simular-sessao.mjs --real
```
