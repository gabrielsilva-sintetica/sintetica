# Higiene de pastas

```
Projeto:     Máquina de Softwares
Família:     Execução
Gerado em:   16/09/2026
Fonte:       Standard Rituals for Development · Session End · Higiene de Pastas
```

---

## 1. A lei

Depois de merge de branches **e** testes no ambiente **e** testes
manuais do humano, o agente:

1. Informa o resultado (ok ou lista de erros)
2. **Pergunta** se pode higienizar
3. Só então apaga o excesso e recoloca o que restar na Main / pasta
   canônica

Há situações em que a pasta da branch permanece. O padrão é limpar.
A exceção é nomeada pelo humano.

Nada se apaga antes do passo 2.

---

## 2. O que é "excesso" neste sistema

No repo de produto:

- diretórios de trabalho duplicados (`src-feat-x/`, cópias `copy/`,
  `old/`, `backup-YYYY/`)
- branches remotas já mescladas cujo tracking local só confunde
- artefatos de build versionados por engano
- MDs de execução de branch **já mesclada** — estes **não se apagam**;
  movem-se para `docs/diario/execucoes/arquivo/`

Neste workspace Grok (`artifacts/`):

- temporários de geração fora de `/tmp`
- segunda cópia de entregável com nome "final-final"
- pasta de branch conceitual depois que o conceito foi promovido
  para o repo canônico (passo 2 futuro)

Não é excesso:

- Modelo e Exemplo da Áurea na raiz de artifacts (calibradores)
- Version Comparison (append-only)
- `docs/ambiente/MUDANCAS_INFRA.md`
- MD de pasta

---

## 3. Pergunta canônica

```
Higiene pendente.

Merge: [branch] → [main] · commit [hash]
Testes do ambiente: [ok / falhas]
Testes manuais (você): [aguardando / você confirmou ok]
Erros que eu vi: [nenhum / lista]

Proposta de remoção:
- [path] — motivo

Proposta de manutenção:
- [path] — motivo (exceção)

Posso executar esta lista?
```

Se o humano responde "ok" genérico sem olhar a lista, o agente
repete a lista em três linhas e pede sim/não. Higiene é destrutiva.
Não se infere.

---

## 4. Depois do sim

1. Executar só a lista aprovada.
2. Registrar no Relatório de Modificações: o que saiu do mapa.
3. Atualizar o MD de cada pasta que perdeu ou ganhou caminho.
4. Atualizar a tabela de frentes se uma frente morreu com o merge.
5. Não aproveitar para polish (E5).

---

## 5. Pastas Main versus pastas de branch

O Doc fala em "colocando tudo na pasta Main". Em repo git clássico
isso significa: o código vive no Main após o merge; cópias de trabalho
ao lado do Main (pastas paralelas no disco, não branches) somem.

Em monorepo com worktrees:

- worktree da branch mesclada se remove depois do sim
- worktree de Main permanece

Em Repositório Conceitual ainda não git: "Main" é a pasta canônica
do conceito; "branch" é subpasta `wip/<frente>/`. Depois do sim,
`wip/` some e o conteúdo aprovado já está na árvore canônica.

---

## 6. Teste de pronto

Nenhuma pasta some sem frase do humano na sessão. O mapa de pastas
depois da higiene coincide com o MD da raiz do produto.
