# Rotina: Salvar Continuidade

> **Periodicidade:** Ao final de cada sessão de trabalho, antes de trocas de contas e após marcos importantes.
> **Objetivo:** Persistir o histórico completo da sessão em Markdown no repositório Git E enviar uma versão estruturada padronizada (`a2a.continuity.v1`) para a tabela `painel.continuity_docs` no Supabase.

---

## 1. Entrada
- Arquivo Markdown de execução ou de sessão localizado no repositório (ex.: `docs/diario/execucoes/<ID>-<SLUG>--MD_EXECUCAO.md`).
- Repositório atual e estado do Git (`git status -sb`, último commit SHA).

---

## 2. Passo a Passo

### Passo 1 — Atualização e Validação do Documento Markdown
1. Garantir que o MD possua a seção `## RETOMADA` no topo com:
   - Estado atual explícito.
   - **Próximo ato explícito** (obrigatório pelo contrato; sessão sem próximo ato é considerada abandonada).
2. Garantir que contenha a seção de checklist com itens feitos (`- [x]`), em andamento (`- [/]`) e não feitos (`- [ ]`).
3. Registrar o estado do Git na seção de fechamento.

### Passo 2 — Commit do MD no Repositório (se aplicável ao ritual)
Se for fechamento de sessão ou se a regra da tarefa exigir persistência imediata:
```bash
git add -- docs/diario/execucoes/<ID>-<SLUG>--MD_EXECUCAO.md
git commit -m "docs(continuidade): atualiza MD de execucao da branch" -- docs/diario/execucoes/<ID>-<SLUG>--MD_EXECUCAO.md
```

### Passo 3 — Extração e Envio Estruturado via CLI `a2a`
Executar o comando de continuidade do CLI `a2a`:
```bash
a2a continuidade enviar docs/diario/execucoes/<ID>-<SLUG>--MD_EXECUCAO.md \
  --projeto "painel-a2a" \
  --repo "gabrielsilva-sintetica/sintetica" \
  --commit-sha "$(git rev-parse --short HEAD)" \
  --salvo-por "grok-bot-1"
```

O CLI calcula o hash SHA-256 do arquivo, extrai os blocos de resumo, feito, em andamento, não feito e próximo ato, valida contra o schema `05_continuidade.schema.json` e faz o envio via RPC `ingest_continuity`.

---

## 3. Critérios de Saída
- Arquivo Markdown devidamente gravado no disco/repositório.
- Documento estruturado recebido no Supabase (`status: "accepted"` ou idempotente `status: "duplicated"`).
- Se offline, armazenado com segurança em `~/.a2a/outbox/` para reenvio posterior.
- Outro agente consegue ler o próximo ato sem precisar inferir o contexto.

---

## 4. Tratamento de Exceções ("E se...")
- **E se o MD não tiver um "próximo ato" explícito?**
  O parser do CLI preenche um valor padrão seguro baseado nos tópicos pendentes para não rejeitar o envio, mas gera um alerta de auditoria para o agente corrigir.
- **E se o arquivo exceder 200 KB?**
  O CLI limita o conteúdo bruto para 200.000 caracteres, mantendo a estrutura íntegra para evitar erros no banco de dados.
