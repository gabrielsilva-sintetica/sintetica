# Branch e segmentação

```
Projeto:     Máquina de Softwares
Família:     Execução
Gerado em:   16/09/2026
Fonte:       Efficiency Rules · Padrão Operacional Diário (uma frente por agente)
```

---

## 1. A unidade de isolamento

```
uma frente  =  uma branch  =  um agente  =  um conjunto de pastas (touch)
```

Dois agentes na mesma pasta ao mesmo tempo é o conflito mais caro:
só aparece no merge. A tabela de frentes do Ritual de Sessão do
produto é o que impede isso. Se a tabela não existe, o primeiro ato
do tipo E num repo multi-agente é escrevê-la, não começar código.

---

## 2. Como nasce uma branch

1. Packet com `branch`, `touch`, `do_not_touch`, `acceptance`.
2. Nome previsível:

```
feat/<frente>-<recorte>
fix/<cd-id>-<recorte>
chore/docs-<recorte>
polish/pos-merge-<data>     ← só depois do merge das entregas (E5)
```

3. `ref_commit` = hash do Main (ou da base combinada) no momento do
   corte. Sem `ref_commit` o MD de execução não sabe de qual foto partiu.
4. MD de execução criado no ato 1.

Não nasce branch para "dar uma olhada". Olhar é tipo P ou L.

---

## 3. Subtópicos dentro da branch

A branch não é um único bloco. É uma lista numerada no MD:

```
T1 — contrato mínimo (tipos + MD da pasta)
T2 — persistência (migration + queries)
T3 — API / server
T4 — UI da frente
T5 — teste do chunk / da branch
```

Só sobe de tópico quando o anterior está "feito" ou "bloqueado"
(bloqueio vira aviso ao humano, E8 / regra 7 de Execução).

Tópicos concomitantes: somente em **branches diferentes** com `touch`
disjunto. Dentro da mesma branch, a concomitância é ilusão — um
agente só escreve um tópico por vez.

---

## 4. Quando dividir em outra branch / outro agente

**Padrão: o máximo de segmentação.** Divida tudo o que puder rodar em paralelo sem tocar as mesmas pastas: o máximo de branches, de agentes e de Workers. Divida também se qualquer um for verdadeiro:

- o aceite não cabe em uma frase
- `touch` atravessa duas áreas que o Ritual do produto atribui a
  frentes distintas (ex.: `billing/` e `admin/`)
- a análise ficou árdua (dois modelos mentais)
- o trabalho de polish apareceu no meio (isso não se divide para
  agora; vai para `polish/pos-merge-*` depois)

Não divida por estética de git log.

---

## 5. Integração entre branches

Contrato compartilhado muda **antes**, em packet próprio, mesclado
no Main. As branches de feature puxam esse Main. Ninguém "já ajusta
o tipo na outra branch".

Se a feature A precisa de um campo novo que a feature B também
precisa, o campo não nasce duas vezes. Nasce um packet `feat/contrato-...`.

---

## 6. Merge

Ordem:

1. Aceite da branch verde no MD.
2. Teste da branch (E3).
3. Três relatórios de Session End.
4. Assignee do IDE faz o merge (Grok não assume).
5. Testes do ambiente + testes manuais do humano.
6. Pergunta de higiene (`08`).
7. Só então existe universo para `polish/pos-merge-*`.

Conflito no merge: para. Não "resolver no feeling" em pasta que não
era `touch` da branch. Packet de reconciliação, um agente só.

---

## 7. Branch que não deveria existir

- `wip/tudo`
- `feat/melhorias` no meio do ciclo
- duas branches com o mesmo `touch`
- branch pessoal sem packet quando há mais de um agente no repo

Essas se fecham ou se rebatizam antes de receber mais commit.

---

## 8. Teste de pronto

A tabela de frentes do produto + os packets abertos bastam para
dizer quem pode tocar o quê hoje, sem abrir o git.
