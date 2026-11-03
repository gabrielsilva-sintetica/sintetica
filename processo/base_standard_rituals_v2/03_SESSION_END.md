# Session End — ritual de fechamento

```
Projeto:     Máquina de Softwares
Família:     Execução
Gerado em:   16/09/2026
Fonte:       Standard Rituals for Development · bloco Session End
```

---

## 0. O que este documento é

A sessão de execução não termina no último arquivo escrito. Termina quando
o próximo agente — ou o humano no dia seguinte — consegue retomar **sem
reler o repositório**.

O Doc de origem lista quatro entregas de fechamento:

1. Relatório de Execuções (detalhado e resumido)
2. Relatório de Modificações (detalhado e resumido) — só o que for
   estrutural, crítico, pasta nova na raiz, integração nova, comparado
   à versão anterior
3. Relatório de Features/Correções — prático, negócio, cliente final,
   menos técnico
4. Higiene de Pastas — depois de merge e testes (ambiente + testes
   manuais do humano): perguntar se está ok, avisar erros, só então
   limpar o excesso e recolocar na Main

Sessão tipo P (pergunta pontual) não gera Session End. Sessão tipo L
(leitura) já fecha nos cinco artefatos; não duplica os três relatórios
acima, a menos que a leitura tenha descoberto mudança estrutural que
precise entrar no Relatório de Modificações do produto.

---

## 1. Quando o Session End é obrigatório

| Situação | Session End |
|---|---|
| Branch de feature teve tópico fechado | Sim. Atualiza MD de execução + relatórios do dia |
| Branch inteira pronta para review/merge | Sim, completo (três relatórios) |
| Merge feito e testes do humano ok | Sim + protocolo de higiene |
| Sessão interrompida no meio | Sim, mínimo: MD de execução com "próximo ato" explícito |
| Pergunta pontual | Não |
| Leitura diária sem edição | Os cinco artefatos já são o fechamento |

Interromper sem deixar "próximo ato" no MD de execução é sessão
abandonada. A próxima IA vai reler o repo. Isso viola T.

---

## 2. Ordem do fechamento (não inverter)

1. Atualizar o MD de execução da branch com o estado real (não o estado
   desejado). Tópicos: feito / em andamento / não feito. O que quebrou.
2. Rodar teste do **chunk** ou da **branch**, se o tópico fechado for
   testável e se o packet não proibiu. Não é lint de cada arquivo
   atrasado; é o teste que o aceite pede.
3. Escrever os três relatórios (detalhado + resumido nos dois primeiros;
   o terceiro já nasce prático).
4. Se houve merge: entrar no protocolo de higiene (`08`). Não apagar
   nada neste passo.
5. Se o trabalho era packet: marcar complete/fail com evidência do aceite.
   Fail não é vergonha. Sumir com o packet é.

---

## 2.1 Memórias do agente (obrigatório, depois dos relatórios)
Ao fim de toda execução o agente salva o que aprendeu sobre o projeto em MD no
repositório do projeto: `docs/memorias/AAAA-MM-DD--<agente>--<assunto>.md`
(estado, decisões e porquês, armadilhas, comandos que funcionaram, como
continuar, pendências; acessos pelo rótulo do cofre do painel) e acrescenta a
linha no índice `docs/memorias/README.md`. É o que o próximo agente lê na
abertura para continuar sem perguntar. Vale além dos três relatórios e dos MDs
de continuidade.

## 2.2 Os dois MDs base do projeto (obrigatório, junto das memórias)
Atualizar `contexto-do-projeto.md` (em que ponto está, próximo ato, decisões
novas, armadilhas) e, se o serviço ou os objetivos mudaram,
`contexto-da-empresa.md`; cabeçalho com data e autor. São o que todo pedido a
Worker leva (o remetente só escreve 2 a 4 parágrafos do que extrair). Sem eles
atualizados o fechamento não está completo.

## 3. Os três relatórios, em uma frase cada

Detalhe de formato: `13_RELATORIOS.md`.

| Relatório | Pergunta que responde | Público |
|---|---|---|
| Execuções | O que esta sessão fez, em que arquivo, em que ordem, o que ficou pendente | Próximo agente |
| Modificações | O que mudou na **estrutura** do repo em relação à versão anterior | Quem for implantar, fazer deploy, ou ler daqui a três meses |
| Features/Correções | O que o usuário final / o negócio ganhou ou deixou de sofrer | Humano, sócio, quem não quer diff |

Os dois primeiros têm versão detalhada e resumida, pela mesma lei do
Padrão Operacional Diário: a resumida nunca explica, só manda; não é
resumo automático da detalhada.

O terceiro já é a versão prática. Não precisa de gêmeo "ainda mais
técnico". Se o agente sentir falta de técnica, ela vai no de Execuções.

---

## 4. Relatório de Modificações — o filtro que se erra

O Doc é explícito: modificações **estruturais, críticas ou criações de
novas pastas na raiz, novas integrações**, comparadas à versão anterior.

Entra:

- pasta nova na raiz ou em `src/` que mude o mapa
- integração nova (SDK, webhook, provider, banco, fila)
- mudança de env, DNS, tabela, política RLS, secret
- troca de contrato público (API, schema, evento)
- mudança de branch padrão, de pipeline, de host
- correção crítica que altera invariante

Não entra:

- rename local de variável
- mais um componente visual na pasta que já existia
- texto de copy
- dependência de dev sem efeito em runtime
- formatação

Se a sessão só mexeu em feature dentro de pasta já mapeada, o Relatório
de Modificações tem uma linha: "nada estrutural nesta sessão". Isso é
sucesso, não preguiça.

---

## 5. Higiene — o que o End faz e o que ele não faz

O End **dispara a pergunta**. Não executa a limpeza no escuro.

Pergunta canônica ao humano, depois de merge + testes do ambiente +
testes manuais dele:

> Merge da branch `[nome]` está no Main. Testes do ambiente: [ok / lista
> de erros]. Erros que eu vi: [lista ou "nenhum"]. Posso higienizar?
> Vou apagar `[lista de pastas/branches de trabalho]` e manter `[lista]`.

Só depois do sim: seguir `08_HIGIENE_DE_PASTAS.md`.

Há casos em que a pasta da branch permanece (hotfix quente, release
paralela, auditoria). O padrão é limpar o excesso. A exceção é nomeada.

---

## 6. Commits no fechamento

Efficiency Rules: commit em chunk funcional, não a cada edição.

No End:

- Se o tópico fechado é um chunk que o aceite reconhece, **um** commit
  (ou a série mínima que o assignee do IDE usar), mensagem apontando
  o tópico do MD de execução.
- Se a sessão foi interrompida no meio de um tópico, o default é **não**
  commitar pedaço que não passa no aceite. O MD registra o pedaço sujo
  para o próximo ato. Exceção: o humano pediu commit intermediário
  explícito, ou o ambiente vai sumir.

Grok, neste cérebro, não assume push. Claude Code / IDE commitam quando
o packet disser que o assignee commitam.

---

## 7. Transferência no meio da sessão

Session End mínimo cabível em oito linhas, quando outra IA vai pegar:

```
Branch:
Parou em:
Feito:
Não feito:
Arquivos tocados:
Próximo ato (um só):
Aceite que ainda falta:
O que não ler (já está neste MD):
```

Isso **é** a transferência. Quem recebe lê isto e o MD de execução. Não
clona para "se ambientar".

---

## 8. Teste de pronto deste artigo

O próximo agente retoma a branch sem perguntar "onde paramos?" e sem
abrir `src/` inteiro. O humano consegue ler o Relatório de
Features/Correções e entender o ganho sem ver diff.
