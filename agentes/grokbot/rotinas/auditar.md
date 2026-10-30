# Rotina: Auditoria de Execução

> **Periodicidade:** Executada a cada batimento de observação (5 min) e ao término da branch.
> **Objetivo:** Verificar se o agente observado está cumprindo estritamente as regras operacionais, os limites de pastas (`touch`/`do_not_touch`), a integridade dos segredos e os rituais de sessão.

---

## 1. Entrada
- Pasta de trabalho / worktree do agente observado.
- Lista `Touch` e `Do not touch` do Task Packet ou do prompt da branch.
- Arquivos modificados no Git (`git status -s`).
- Conteúdo do arquivo de execução `docs/diario/execucoes/<ID>-<SLUG>--MD_EXECUCAO.md`.

---

## 2. Passo a Passo

### Passo 1 — Verificação de Limites de Pastas (`touch` / `do_not_touch`)
1. Executar `git status -s` na pasta da worktree.
2. Conferir se algum arquivo modificado ou criado está fora do escopo permitido de `touch` ou listado em `do_not_touch`.
3. Se houver desvio:
   - Gerar achado de auditoria imediato:
     ```bash
     a2a evento --type audit_finding \
       --summary "Violação de touch detectada na branch" \
       --severity error \
       --data '{
         "rule": "branch editou arquivo fora de touch",
         "verdict": "fail",
         "detail": "Arquivo modificado fora do escopo permitido: caminho/do/arquivo",
         "evidence": ["caminho/do/arquivo"]
       }'
     ```

### Passo 2 — Verificação de Segredos e Credenciais
1. Executar busca por padrões de chaves sensíveis nos arquivos da branch:
   ```bash
   grep -rnE "sk-ant|gho_|ghp_|github_pat_|AKIA|PRIVATE KEY|AIza|eyJ[A-Za-z0-9_-]{20,}\." <arquivos_tocados>
   ```
2. Se encontrar qualquer correspondência:
   - Gerar achado de auditoria com severidade `critical`:
     ```bash
     a2a evento --type audit_finding \
       --summary "Segredo detectado no código da branch" \
       --severity critical \
       --data '{
         "rule": "segredo achado em arquivo, log ou commit vai para o cofre do painel (a2a acesso gravar) e sai do arquivo",
         "verdict": "fail",
         "detail": "Padrão de credencial encontrado em arquivo",
         "evidence": ["caminho/do/arquivo"]
       }'
     ```

### Passo 3 — Verificação de Atualização do MD de Execução
1. Conferir se o arquivo `docs/diario/execucoes/<ID>-<SLUG>--MD_EXECUCAO.md` existe e possui:
   - Bloco `## RETOMADA` no topo com estado e próximo ato.
   - Tópicos atualizados correspondendo ao que foi modificado no Git.
2. Se o arquivo estiver desatualizado há mais de 15 minutos:
   - Registrar veredito `attention`.

### Passo 4 — Verificação de Commits Precoces
1. Conferir `git log` na branch.
2. Salvo se alterou migration, environment table, variáveis de ambiente ou servidor (R8), o agente **não deve** commitar pedaço por pedaço.
3. Se houver commits fragmentados:
   - Emitir aviso de processo `attention`.

---

## 3. Critérios de Saída
- Se todas as regras forem cumpridas: veredito da auditoria = `ok`.
- Se houver desvio menor de processo: veredito = `attention` com notas anexadas ao evento `progress`.
- Se houver violação grave (segredo, `do_not_touch` violado): veredito = `fail`, evento `audit_finding` disparado e estado da execução marcado como `blocked`.

---

## 4. Tratamento de Exceções ("E se...")
- **E se o agente modificou arquivo geral da raiz?**
  Interromper o avanço da tarefa, notificar o painel com `audit_finding` e solicitar reversão para cópia local dentro da branch.
- **E se o grep acusar falso positivo (ex.: schema ou documentação explicando o formato de um token)?**
  Inspecionar se é uma string de exemplo (ex.: `<PAT>` ou `token-exemplo`). Se for exemplo sintético, marcar como `ok` com nota de justificativa.
