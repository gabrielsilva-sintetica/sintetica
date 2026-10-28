# MD de execução de branch — formato obrigatório

```
Projeto:     Máquina de Softwares
Família:     Execução
Gerado em:   16/09/2026
Fonte:       Efficiency Rules (E4, E7)
```

---

## 1. Para que este arquivo existe

É o único documento que precisa existir para:

- transferir a branch para outro agente sem reler o repo
- retomar amanhã sem Ritual 1-L
- testar retroativamente o bloco certo (E3)
- impedir o agente de "descobrir" escopo no meio do caminho

Caminho padrão no repo de produto:

```
docs/diario/execucoes/<branch>--MD_EXECUCAO.md
```

Um arquivo por branch. Não um por dia. Dia vai no log interno.

Template vazio: `templates/MD_EXECUCAO_BRANCH.md`.

---

## 2. Cabeçalho — sem isto o arquivo não começou

```markdown
# MD de execução — `<branch>`

Projeto:
Branch:
Assignee:
Packet:
Ref_commit:
Aberta em:
Atualizada em:
Estado da branch: aberta | bloqueada | pronta para teste | pronta para merge | mesclada

## Aceite
- [ ] …

## Ler (e só isto)
- path — por quê, em uma linha

## Touch
- path

## Do not touch
- path — por quê

## Fora de escopo
- …
```

A lista **Ler** é a Regra E7 em forma de arquivo. Se o agente abrir
algo que não está em Ler nem em Touch, ele está violando E2/E7.
Se precisou abrir, **acrescenta na lista com o motivo** — não finge
que a lista era só um enfeite.

---

## 3. Tópicos

```markdown
## Tópicos

### T1 — <nome>
Estado: pendente | em andamento | bloqueado | feito
Aceite deste tópico:
Arquivos deste tópico:
Log:
- YYYY-MM-DD HH:mm — o que fechou / o que travou
Próximo ato deste tópico:
```

Um tópico `em andamento` por vez. Os outros estão `pendente` ou `feito`.

---

## 4. Log de sessão (append-only)

```markdown
## Sessões

### Sessão YYYY-MM-DD
Tipo: E
Feito:
Não feito:
Bloqueios para o humano:
Teste rodado? não | sim (qual, resultado)
Próximo ato (um):
```

Não editar sessão antiga. Correção vira linha nova.

---

## 5. O que nunca vai neste arquivo

- secret, token, senha, connection string
- dump de `git diff`
- prosa de constituição (isso vive nesta pasta normativa)
- item de polish disfarçado de tópico de entrega
- conteúdo de exemplo da Áurea

---

## 6. Relação com os relatórios de Session End

O MD de execução é vivo e operacional. Os três relatórios de End são
fotografias. O Relatório de Execuções pode apontar para tópicos deste
MD em vez de recopiar. Não o contrário: o MD não espera o relatório
para existir.

---

## 7. Teste de pronto deste formato

Outra IA, lendo só este arquivo e os paths de Ler, executa o próximo
ato sem perguntar o que a branch é.
