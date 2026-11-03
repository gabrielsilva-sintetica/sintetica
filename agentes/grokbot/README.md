# Grok Bot Kit — Sintetica A2A

Módulo contendo o kit de ferramentas, rotinas, manual de operação e CLI para o Grok Bot na arquitetura A2A da Sintetica.

## Arquivos e Pastas

- `LEIA_PRIMEIRO_GROK.md`: Manual central de operação do Grok Bot (papéis, ferramentas, pendências do Gabriel e regras).
- `PROMPT_DE_ATIVACAO_DO_GROK.md`: o prompt para colar no Grok na primeira sessão (conectar no Supabase, começar a atualizar o banco, usar o Cursor e a VM). Acompanha o `.env.grok` (chaves prontas, **fora do Git**).
- `GUIA_BANCO_DE_DADOS.md`: passo a passo para preencher e ler o banco (projetos, demandas, tarefas, coleções, registros, buckets, migrations): checklist, comandos prontos, erros comuns. Referência completa: `docs/integracoes/supabase-guia-de-uso.md`.
- `cli/`: CLI `a2a` em Node.js para comunicação direta com o Supabase via RPC PostgREST (corpo `{"p": ...}`, sem `Prefer`), Storage e validação de contratos. Inclui os comandos de organização e dados (`projeto`, `demanda`, `tarefa`, `colecao`, `registro`, `bucket`, `schema`).
- `frota/`: **frota do Grok (desde 2026-10-29)**: método (`00_METODO_DA_FROTA.md`), prompts dos 4 bots centrais da seção "Painel de Controle VEGA" (Grok Machine, Task Giver, VEGA Chat, VEGA Retro), modelo do bot de tarefa e lista de logins. Os `.env.<slug>` de cada central ficam fora do Git.
- `rotinas/`: Especificação passo a passo das 5 rotinas centrais (`observar.md`, `comandos.md`, `auditar.md`, `continuidade.md`, `rodizio_contas.md`).
- `exemplos/`: Exemplos JSON validados de eventos, comandos e suas chamadas equivalentes em `curl`.
- `scripts/`: Scripts operacionais e de simulação de sessão de ponta a ponta (`simular-sessao.mjs`, com servidor falso ou `--real`).
- `continuidade/grok/`: memórias diárias de cada bot (rotina `frota/07`), lidas pelo Atlas; `frota/secundaria/`: prompts do grupo secundário (`-b`).

## Conexões Externas

- **Supabase RPC:** Porta principal de comunicação via PostgREST direto (`POST {A2A_SUPABASE_URL}/rest/v1/rpc/<função>`), autenticado pela chave de serviço restrita às funções do schema `painel`.
- **Painel A2A:** Exibição ao vivo de eventos via SSE alimentados pelo canal PostgreSQL `painel_changes`.
- **Terminais Observados:** Claude Code, Antigravity, Cursor Cloud Agents, Google Colab CLI.
- `ATUALIZACAO_2026-10-28.md` — atualização para o Grok já ativado: seção Clientes e CRM, CLI 1.2.0 (`a2a cliente`, `a2a crm`), arquivos para reler e o prompt a colar.
- `ATUALIZACAO_2026-10-31.md` — atualização estrutural dos 4 centrais: regras na íntegra e L6, método de eficiência, Edwin, propostas, Receita, Spider, Central de Comando, VPS, cache, CLI 1.14.0, o que muda em cada papel e o prompt a colar (enviado também pelo VEGA com `a2a falar`).
- Método do leitor e aviso (desde 2026-11-01, CLI 1.15.0): `cli/src/aviso-do-metodo.txt` (cópia do canônico `docs/integracoes/aviso-do-metodo.txt`, conferida por `cli/test/aviso.test.mjs`) vai no campo `aviso_do_metodo` de todo comando de `a2a comandos`, em `A2A_CMD_AVISO` no despertar do ouvinte e no topo de cada prompt de `frota/01` a `05` e `PROMPT_DE_ATIVACAO_DO_GROK.md`. Fonte: `processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md`.
