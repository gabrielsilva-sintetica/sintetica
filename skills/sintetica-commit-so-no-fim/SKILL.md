---
name: sintetica-commit-so-no-fim
description: Regra obrigatória da Sintetica para QUALQUER repositório - um commit, um merge e um push só no final da execução inteira. PROIBIDO commit ou push a cada pedaço pronto. Use SEMPRE antes de rodar git commit, git merge ou git push, ao planejar uma tarefa que mexe em código ou documentação, ao abrir branch e ao coordenar vários chats ou agentes no mesmo repositório.
---

# Commit só no fim (Sintetica)

**Motivo:** cada push na Vercel dispara build de todos os projetos ligados ao repositório, e cada build é cobrado por minuto de CPU. Commits e pushes picados viram fatura.

## A regra

1. **Um processo termina em UM commit, UM merge e UM push.** Processo é o pedido inteiro: página, backend, frontend, banco, componentes, textos e documentação juntos.
2. **PROIBIDO** commitar ou empurrar ao terminar um pedaço, "para salvar", "para registrar" ou para testar no preview.
3. **Documentação entra no mesmo commit** (relatório, índice, painel, MD de execução). Não existe push só de documentação no meio do dia: junte no próximo push ou no fechamento.
4. **Vários chats ou agentes:** ninguém empurra por conta própria. Cada um deixa o trabalho na pasta ou na branch local e avisa quem integra. Um só integra, faz o merge e o push, uma vez.
5. **Branch:** commits locais intermediários só se o trabalho puder se perder (troca de máquina, worktree descartável). Antes do merge, junte tudo em um (`git merge --squash <branch>`). A branch intermediária **não vai para o remoto**: push de branch também pode criar deploy de preview.

## Antes do push (conferir)

- O processo inteiro está pronto e verificado.
- Migration, SQL e configuração de ambiente estão no mesmo commit. Eles **nunca** ficam só no local.
- Sem segredo no diff.
- `git log origin/<branch>..HEAD` mostra um commit só.

## Exceções (lista fechada)

1. O dono do projeto pede o commit ou o push na hora, com essas palavras.
2. Correção urgente de produção fora do ar ou com cliente travado: um push para a correção.
3. O push anterior quebrou o deploy: um push para consertar.

Fora dessas três, não há exceção. Na dúvida, não empurre: diga o que está pronto no local e espere o fim.

## Como relatar

Diga o estado real: escrito, commitado (hash), na origin ou em produção.
