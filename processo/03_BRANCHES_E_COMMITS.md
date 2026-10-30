# Branches, commits e merge

```
Projeto:     Sintetica (estrutura multi-agêntica / A2A)
Família:     Execução
Origem:      Gabriel Silva, 2026-10-27 (texto dele, organizado)
Base:        processo/base_standard_rituals_v2/06_BRANCH_E_SEGMENTACAO.md e 07_MD_DE_EXECUCAO_DE_BRANCH.md
```

> Objetivo da branch: permitir execução **fácil, concomitante, eficiente e segura de multi-agentes**. Se ela edita a main, cria conflito, relê, commita ou testa sem parar, deixa de ser solução e vira problema.

## Unidade de isolamento
`uma frente = uma branch = um agente = um conjunto de pastas (touch)`. Dois agentes na mesma pasta é o conflito mais caro: só aparece no merge.

**Sempre o máximo de segmentação (regra do Gabriel):** o padrão é dividir. Todo trabalho vira o máximo de frentes independentes, rodando ao mesmo tempo: o máximo de branches, de agentes (coders, VMs) e de Workers de navegador. Só fica junto o que mexe nos mesmos arquivos. O limite é o conflito, nunca a quantidade; e uma conta de IA serve a várias frentes ao mesmo tempo.

---

## B1 — Nenhum commit até a execução completa
- Nada de commit de pedaço por pedaço. **Cada branch apenas confirma a finalização da tarefa.** No fim, **um agente separado** faz o merge de todas as branches, testa tudo localmente e faz **um commit completo**.
- O repositório é local de propósito: tudo é executado e editado localmente até o merge; os testes rodam **no final**; se deu certo, merge e commit.
- **Exceção (única):** modificação que **afeta a próxima execução mesmo local** — servidor, banco/migration, environment table, Vercel/Fly, registro. Essa é commitada **e enviada ao push** na hora (ver R8).
- Se não afeta, **só commita após o merge, por agente separado**.

## B2 — Plano executivo não se commita antes de executar
- MD de plano de branch / plano executivo **não é commitado** antes de executar; sem lint, typecheck ou teste sobre ele. Serve só aos agentes.
- Vai para o GitHub **depois** da execução completa e do commit, como **log** (para resolver bugs e modificações futuras).
- Vale para a criação dos documentos das branches **e** para a execução de cada agente.

## B3 — A branch não pede aprovação de plano
- O plano já foi escrito no MD. A branch **executa imediatamente.**

## B4 — Git status e fechamento
- Rodar `git status` antes de dizer que terminou, **sempre** que a tarefa tocou migration, `.env`, script de banco ou configuração. Não confiar na memória do que foi editado. Modificação em servidor, banco, registro ou environment table **é commitada (e enviada, R8)**.
- **Toda resposta de fechamento começa pelo estado do Git**, não enterrado no meio do relatório.

## B5 — A branch nunca edita arquivo geral da raiz
- Branch **lê** o que precisa. Se precisa alterar arquivo geral, **cria uma cópia dentro da sua branch** e edita lá. Tudo que precisa é criado dentro da pasta/branch dela.
- **A edição da main acontece sempre no final (merge)**, nunca durante a tarefa: copia arquivos completamente novos e soma as linhas/edições feitas nos arquivos alterados.

## B6 — Logs vão para a main antes da higiene
- **Logs de execução, MDs e arquivos importantes modificados** nas branches vão para a **main antes de higienizar worktrees e branches**, para haver sempre histórico rastreável (sessões, erros, arquivos, edições, o quê e por quê).
- Vão **no final da execução, nunca durante**, com **referências, links, conexões e citações corrigidas** para o caminho principal.
- Higiene: ver `04_RITUAL_DE_SESSAO.md` §5 (só depois de merge e testes, **perguntando antes de apagar**).

---

## Como nasce e vive uma branch
1. Packet/plano com `branch` e o pedido; `touch`, `do_not_touch`, `acceptance` e a lista do que ler (E7) são opcionais: ajudam, nunca travam.
2. Nome: `feat/<frente>-<recorte>` · `fix/<id>-<recorte>` · `chore/docs-<recorte>` · `polish/pos-merge-<data>` (só depois do merge, E5).
3. `ref_commit` = hash da base no corte.
4. **MD de execução criado no ato 1** (`templates/MD_EXECUCAO_BRANCH.md` no v2) e atualizado a cada tópico (E4).
5. Tópicos T1…Tn em ordem; concomitância só entre branches com `touch` disjunto.
6. Fim: `git status`, testes da branch (E3), relatório, "pronta para merge".

## Quem faz o quê no fim
| Ato | Quem | Quando |
|---|---|---|
| Executar o plano | Agente da branch | imediatamente (B3) |
| Merge de todas as branches | **Agente de merge separado** | só quando todas terminaram |
| Testes pós-merge (local, backend, integração, Docker, Fly) | Agente de merge | depois do merge |
| Commit completo + push | Agente de merge | depois dos testes (R9: push pedido não se recusa) |
| Branch de revisão/melhoria | Agente de polish | **depois** de merge + commit (E5) |
| Higiene de pastas/worktrees/branches | Agente de merge, **perguntando** | depois do OK do Gabriel |
