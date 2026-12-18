# Relatórios de Session End — formato

```
Projeto:     Máquina de Softwares
Família:     Execução
Gerado em:   16/09/2026
Fonte:       Standard Rituals for Development · Session End
```

Caminho padrão no produto:

```
docs/diario/AAAA-MM-DD/
  RELATORIO_EXECUCOES.md
  RELATORIO_EXECUCOES_RESUMO.md
  RELATORIO_MODIFICACOES.md
  RELATORIO_MODIFICACOES_RESUMO.md
  RELATORIO_FEATURES.md
```

Se a sessão foi só de uma branch, pode viver ao lado do MD de
execução. Não espalhar o mesmo relatório em três pastas.

---

## 1. Relatório de Execuções — detalhado

Público: próximo agente.

Seções obrigatórias:

1. Cabeçalho (projeto, branch, ref_commit, packet, datas)
2. Tópicos na ordem real, não na ordem planejada
3. Arquivos tocados, com uma linha de porquê cada
4. Testes rodados (qual, quando, resultado). Se nenhum: "nenhum,
   porque [E3 / tópico incompleto / packet proibiu]"
5. Bloqueios deixados para o humano
6. O que o MD de execução já cobre (não recopiar o MD; apontar)
7. Próximo ato (um)

Prosa permitida. Referência de path obrigatória. Sem secret.

---

## 2. Relatório de Execuções — resumo

Público: humano ou agente com pressa.

Nunca explica. Só manda.

```
Branch:
Feito:
- T1 …
Não feito:
Bloqueio para você:
Próximo ato:
Teste: não rodou | verde | vermelho (uma linha)
```

Máximo uma página. Se precisou abrir o detalhado para executar o
próximo ato, o resumo falhou.

---

## 3. Relatório de Modificações — detalhado

Filtro: estrutural, crítico, pasta nova na raiz, integração nova,
comparado à versão anterior (`03` §4).

Seções:

1. Cabeçalho com o commit/base comparada
2. Tabela: item | tipo (pasta|integração|env|contrato|infra|crítico) | path | consequência
3. O que NÃO mudou de estrutura (uma linha, se útil)
4. Atualizações de MD de pasta / ENVIRONMENT_TABLE feitas
5. Seção vazia permitida: "nada estrutural nesta sessão"

Append no espírito do Version Comparison quando a mudança for
permanente de mapa: a entrada do dia não se reescreve depois.

---

## 4. Relatório de Modificações — resumo

```
Estrutural hoje:
- … ou "nada"
Você precisa clicar / autorizar:
- … ou "nada"
```

---

## 5. Relatório de Features / Correções

Público: negócio, cliente final, sócio.

Proibido: stack, nome de hook, hash de commit como assunto.

Obrigatório: o que alguém consegue fazer agora que não conseguia,
ou o que deixou de quebrar na prática.

Forma:

```
## Agora o usuário consegue
- …

## Deixou de acontecer
- …

## Ainda não
- … (só o que o aceite da branch deixou explícito)
```

Se a sessão foi só infra invisível, este relatório tem uma frase:
"Nenhuma mudança visível para o usuário final. Mudança estrutural
está no Relatório de Modificações." Não inventar feature.

---

## 6. Relação com os cinco artefatos diários

Estes relatórios **não substituem** Leitura, Version Comparison,
Critical Debugs nem Primeiras Ações. Aqueles nascem no ritual 1-L.
Estes nascem no ritual de End de uma execução.

Se no mesmo dia houve L e E, convivem na pasta datada. Não fundir
num arquivo só "para simplificar": público e tempo de vida são
diferentes.

---

## 7. Teste de pronto

O humano lê Features em dois minutos e sabe o ganho. O próximo
agente lê Execuções-resumo e sabe o próximo ato. O mapa do repo
só muda se o de Modificações disser que mudou.
