# CLI a2a — Grok Bot & Agent Interface

CLI para comunicação entre o Grok Bot (e agentes externos) e o Supabase / Painel A2A da Sintetica.

## Arquivos e Conexões

- `bin/a2a.js`: Executável de linha de comando. Subcomandos: `registrar`, `evento`, `progresso`, `comandos`, `ack`, `packet`, `continuidade`, `conta`/`contas`, `fila`, `versao`, `ajuda`.
- `src/config.js`: Carregamento seguro de configurações a partir de variáveis de ambiente (`A2A_SUPABASE_URL`, `A2A_SUPABASE_KEY`) ou do arquivo de credenciais local `~/.a2a/env`.
- `src/client.js`: Cliente RPC PostgREST para o Supabase (contrato 01b) e fallback opcional para a API REST secundária do painel (contrato 06).
- `src/validator.js`: Validador de schemas JSON baseado em Ajv (Draft 2020-12) com relatórios claros em PT-BR para `02_evento`, `03_comando` e `05_continuidade`.
- `src/outbox.js`: Gerenciador de fila offline resiliente (`~/.a2a/outbox`), garantindo entrega garantida e idempotente mesmo em caso de indisponibilidade de rede.
- `src/continuity-parser.js`: Extrator de metadados estruturados e cálculo de hash SHA-256 a partir de arquivos Markdown (`a2a.continuity.v1`).
- `src/schemas/`: Cópias síncronas dos schemas oficiais de contratos (`evento`, `comando`, `continuidade`).
- `test/`: Testes automatizados com servidor PostgREST mock (`mock-supabase.js`), validação estrita e teste de resiliência offline (A7-3).

## Como Instalar e Rodar

```bash
# Dentro da pasta cli:
npm install

# Testes:
npm test

# Execução local:
node ./bin/a2a.js ajuda
```
