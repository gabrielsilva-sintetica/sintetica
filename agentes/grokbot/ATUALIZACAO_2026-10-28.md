# Atualização do Grok Bot — 2026-10-28 (Clientes, CRM e CLI 1.2.0)

> Para o Grok que já foi ativado com o `PROMPT_DE_ATIVACAO_DO_GROK.md`. Não refaça a ativação: só se atualize e siga a rotina.

## O que mudou no painel
- **Seção Clientes:** **Carteira** (clientes ativos: IOCUS, Áurea Custódia, K2CON, FENSOR, Via Permuta) e **CRM** (prospects na esteira Entrada → Em contato → Follow-up → Em proposta → Fechado). O banco tem 26 tabelas, incluindo `clients`, `crm_deals`, `client_activities` e `vega_routines`.
- **O Vega cuida dos clientes todo dia.** A rotina `clientes-diario` (07:30) lê o Drive e os repositórios e atualiza contexto, escopo, tarefas e atividades. A `crm-semanal` (segunda, 08:00) revisa a esteira. **Não repita essas leituras.**
- **Regra nova sobre clientes:** os clientes da Sintetica entram no painel, mas repositório e sistema de cliente continuam **só leitura**. A regra antiga "nada de cliente" saiu.
- **CLI `a2a` 1.2.0:** comandos `a2a cliente` e `a2a crm`.

## Arquivos para reler (nesta ordem)
1. `agentes/grokbot/LEIA_PRIMEIRO_GROK.md`, seção 12 (Clientes e CRM).
2. `agentes/grokbot/GUIA_BANCO_DE_DADOS.md`, seção 6 (comandos de clientes e CRM).
3. `agentes/grokbot/PROMPT_DE_ATIVACAO_DO_GROK.md` (contagens e regra de cliente corrigidas).
4. `docs/integracoes/clientes-crm.md` (tabelas, regras e rotinas da seção).
5. `agentes/grokbot/cli/README.md` (comandos da CLI).

## Como se atualizar
```bash
git pull                                   # na cópia do repositório sintetica
cd agentes/grokbot/cli && npm install      # dependências da CLI
npm test                                   # 49 testes devem passar
node ./bin/a2a.js versao                   # deve mostrar a2a-cli v1.2.0
a2a cliente listar --status active         # 5 clientes da Carteira
a2a crm listar                             # os negócios da esteira
```
Se usa o `a2a` instalado globalmente, reinstale a partir de `agentes/grokbot/cli` (`npm install -g .` ou `npm link`) e confira `a2a versao`.

## Prompt para colar no Grok

```text
Atualização do painel A2A (2026-10-28). Você já foi ativado: não refaça a ativação, só se atualize e volte à rotina.

1. Atualize o repositório (git pull) e releia: agentes/grokbot/ATUALIZACAO_2026-10-28.md; LEIA_PRIMEIRO_GROK.md, seção 12; GUIA_BANCO_DE_DADOS.md, seção 6; docs/integracoes/clientes-crm.md.

2. Atualize a CLI. Em agentes/grokbot/cli rode npm install e depois npm test (49 testes devem passar). Confira que a2a versao mostra v1.2.0; se o a2a global estiver velho, reinstale. Teste a2a cliente listar --status active (5 clientes) e a2a crm listar.

3. Daqui em diante, mantenha o Supabase atualizado assim:
   - Trabalho de cliente vai no projeto com o mesmo slug do cliente: iocus, aurea-custodia, k2con, fensor, via-permuta. Exemplo: a2a tarefa upsert --projeto iocus --titulo "..." --status running. A tarefa avança um passo por vez: backlog → ready → running → review → done.
   - O que só você vê sobre um cliente vai como atividade com chave, para não duplicar: execução num terminal, auditoria, entrega, bloqueio. Exemplo: a2a cliente atividade iocus --tipo note --titulo "Auditoria do PR #231: ok" --chave audit-iocus-231.
   - Negócio do CRM: só atualize quando tiver fato novo, como a2a crm negocio upsert --id <uuid> --proximo-passo "...". Fechar como ganho promove o cliente a ativo sozinho.
   - Não repita o que o Vega já faz todo dia: ler o Drive e os repositórios dos clientes. Repositório e sistema de cliente são só leitura.
   - Continua valendo tudo da rotina: progress a cada 5 minutos por terminal, a2a comandos e a2a ack, eventos, continuidade, rodízio de contas e Colab.

4. Ao terminar, emita um evento note com o resumo: CLI na versão 1.2.0, testes, o que leu e o que vai gravar nos clientes. Grave também um registro atualizacao-2026-10-28 na coleção ambiente-do-grok. Depois siga a rotina contínua.

Se algum comando falhar, avise na hora em mensagem própria, com o comando e o erro, e siga com o resto.
```
