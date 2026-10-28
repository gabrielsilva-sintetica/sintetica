# Grok Bot Kit — Sintetica A2A

Módulo contendo o kit de ferramentas, rotinas, manual de operação e CLI para o Grok Bot na arquitetura A2A da Sintetica.

## Arquivos e Pastas

- `LEIA_PRIMEIRO_GROK.md`: Manual central de operação do Grok Bot (papéis, ferramentas, pendências do Gabriel e regras).
- `cli/`: CLI `a2a` em Node.js para comunicação direta com o Supabase via RPC PostgREST (contrato 01b) e validação de contratos.
- `rotinas/`: Especificação passo a passo das 5 rotinas centrais (`observar.md`, `comandos.md`, `auditar.md`, `continuidade.md`, `rodizio_contas.md`).
- `exemplos/`: Exemplos JSON validados de eventos, comandos e suas chamadas equivalentes em `curl`.
- `scripts/`: Scripts operacionais e de simulação de sessão de ponta a ponta (`simular-sessao.mjs`).

## Conexões Externas

- **Supabase RPC:** Porta principal de comunicação via PostgREST direto (`POST {A2A_SUPABASE_URL}/rest/v1/rpc/<função>`), autenticado pela chave de serviço restrita às funções do schema `painel`.
- **Painel A2A:** Exibição ao vivo de eventos via SSE alimentados pelo canal PostgreSQL `painel_changes`.
- **Terminais Observados:** Claude Code, Antigravity, Cursor Cloud Agents, Google Colab CLI.
