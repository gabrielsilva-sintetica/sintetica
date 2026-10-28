# Efficiency Rules — leis anti-prolixidade

```
Projeto:     Máquina de Softwares
Família:     Execução
Gerado em:   16/09/2026
Fonte:       Standard Rituals for Development · bloco Efficiency Rules
```

> Este é o artigo que existe porque o método estava sendo usado contra
> si mesmo: MDs ignorados, repo relido, lint a cada arquivo, commit a
> cada edição, branch de "melhoria" no meio da entrega, turnaround no
> lugar de um winget.
>
> Cada regra abaixo é inquebrável salvo verbalização direta.

---

## Regra E1 — Pedido exato é pedido fechado

> Sempre que eu pedir uma execução exata e direta, fizer uma pergunta
> simples ou pedir uma informação já dizendo onde procurar, NÃO EXECUTE
> MAIS NADA ALÉM DO QUE PEDI. Não analise, diffs, commits, etc. Você
> está realizando uma quantidade obscena de leituras e releituras em
> cada execução.

**Vale quando:** o humano aponta o alvo ("abre X e me diz Y", "muda a
linha N", "gera só este MD").

**O agente faz:** a coisa pedida.

**O agente não faz:** git status "por garantia", six-pass reading,
sugerir refatoração, atualizar Version Comparison, rodar build,
oferecer próximos passos que não foram pedidos.

**Exceção verbal:** "e já aproveita e…" — aí o "já aproveita" vira
escopo. Ainda assim não abre uma terceira coisa.

---

## Regra E2 — MD existe para não reler o repositório

> Se existe um arquivo, documento ou informação minha que já respondem
> com certeza alguma dúvida sua, NÃO REALIZE RELEITURA DO REPOSITÓRIO.
> A EXATA RAZÃO de eu ter criado um método com escrita de tantos
> relatórios e MDs constantes é para NÃO PRECISAR LER O REPOSITÓRIO
> TODA HORA.

**Vale quando:** a dúvida do agente tem resposta no packet, no MD da
branch, no MD da pasta, no ENVIRONMENT_TABLE, no Session End anterior,
neste conjunto normativo.

**O agente faz:** abre o MD. Responde. Segue.

**O agente não faz:** `find src | head`, grep amplo, clone "para
confirmar", segunda passagem nas seis análises.

**Teste mental:** "se eu apagar o MD e o agente se virar no repo, o MD
não serviu de nada". O MD que não evita leitura é MD falho — corrige
o MD, não ignora ele.

**Quando o MD e o código podem ter divergido:** escreva **não verificado
contra o código** e pergunte se deve conferir **aquele arquivo**. Não
use a suspeita para autorizar varredura.

---

## Regra E3 — Teste no chunk, não no parágrafo

> Typecheck, lint, suíte, isso deve rodar ao final de cada execução do
> branch (ou, se uma branch for grande, ao final de grandes tópicos e
> rodadas). Você NÃO DEVE RODAR testes infinitos em cada escrita de
> código. Pedaços de código sem contexto, quando testados, não garantem
> funcionalidade de um bloco total de modificações. Você deve testar
> features, conceitos, debugs inteiros; e não cada script que escreve;
> e não rodar um lint inteiro em cada escrita que faz.

**Quando roda:**

| Momento | Roda? |
|---|---|
| Ato 1 da branch, se ainda não há baseline no MD e o packet pede | Uma vez. Registra. |
| Cada arquivo salvo | Não |
| Cada função isolada sem o restante do tópico | Não |
| Tópico grande fechado (vários arquivos que só juntos fazem sentido) | Sim, o teste que o aceite daquele tópico pede |
| Branch inteira pronta | Sim |
| Branch de polish pós-merge | Sim, a suíte que o Ritual do produto listar |

**Por que o teste cedo mente:** um script que "roda" não prova que a
migration + o contrato + a tela + o env ainda combinam. O teste cedo
ainda por cima habitua o agente a achar que acabou.

**O que preenche o vazio do teste cedo:** o MD de execução. Cada tópico
fechado é uma frase no MD. O teste retroativo lê o MD e testa o bloco
que o MD descreveu, não o arquivo órfão.

---

## Regra E4 — MD de execução nasce no ato 1 e vive até o merge

> Ao invés de rodar testes incessantes, a cada parte da execução,
> preencha o que foi feito num MD. Crie o MD de execução logo no
> início da sessão de uma branch. Para cada parágrafo de código que
> cria função completa, cada modificação de arquivos, cada tópico
> fechado da branch: atualize o MD. Esse arquivo transfere a execução
> para outro agente e evita erro de contexto no meio do caminho.

Formato obrigatório: `07_MD_DE_EXECUCAO_DE_BRANCH.md`.

**Ato 1 da branch = criar o arquivo.** Código antes do arquivo é
execução sem transferência.

Atualiza quando:

- tópico fecha
- arquivo entra ou sai de `touch`
- aceite muda (só o humano muda aceite)
- bloqueio (precisa de winget, env, decisão)
- sessão termina ou transfere

Não atualiza a cada tecla. Atualiza a cada **unidade de significado**.

---

## Regra E5 — Branch de revisão/melhoria é a última, e só após merge

> Branches com objetivo de "revisar, testar e melhorar" (que não sejam
> debugs pré-definidos e sim busca de melhorias) NUNCA devem ser
> executados no meio dos outros. Não fez NENHUM sentido isso ser
> executado concomitantemente aos demais agentes e branches. Deveria
> ser a execução final, fazendo revisão, teste e melhoria de TODAS AS
> BRANCHES já após o merge. E mais: isso só deve ser feito após merge
> e commit.

**Debug pré-definido** (CD-03, "o webhook 500 quando Y") é branch de
entrega. Pode coexistir.

**"Olhar a qualidade", "refatorar", "melhorar DX", "passar o linter
pesado", "alinhar nomes"** é branch de polish. Fica para depois do
merge das entregas. Um único agente. Uma única branch. Base = Main
já mesclado.

Fazer polish no meio:

- compete por pasta com quem está entregando
- testa um estado que vai deixar de existir no merge
- produz diff de gosto em cima de diff de aceite, e o merge vira
  arqueologia

---

## Regra E6 — Commit em chunk funcional

> Não realize commit de cada edição de código o tempo inteiro. Os
> commits devem ser enviados em chunks funcionais. Excesso de lints,
> commits e leituras de repositório consomem token, tiram o foco e,
> no final, não entregam o que foi pedido porque o agente ficou
> prolixo de tanto realizar tarefas desnecessárias.

Chunk funcional = o tópico do MD que um aceite reconhece ("a listagem
filtra por depósito", "a migration sobe e desce").

Não é chunk: "ajustei o import", "renomeei o tipo", "passei prettier".

Grok neste cérebro não assume commit/push. Quem commita é o assignee
do packet (em geral Claude Code). O packet pode dizer "não commitar".
Aí não commita.

---

## Regra E7 — O documento executivo lista exatamente o que ler

> Todo documento executivo de branches deve dizer EXATAMENTE quais
> pastas, arquivos e MDs devem ser lidos e analisados para possibilitar
> a execução; entregar contexto suficiente; entregar a prioridade
> exata; focar em criar features que funcionam e são commitadas e não
> em preciosismo. A fase de melhorias, perfeccionismo, é SEMPRE DEPOIS
> DE EXECUTAR, CRIAR FEATURE COMMITADA E TESTAR E DEBUGAR.

Ordem inviolável de uma frente:

```
1. Fazer a feature no recorte
2. Registrar no MD
3. Commitar o chunk (assignee do IDE)
4. Testar o chunk / a branch
5. Debugar o que o teste mostrou
6. Só então polish, se ainda couber no packet — senão vira E5
```

Documento executivo sem lista de leitura é packet inválido. O braço
vai varrer o repo para compensar. A culpa é de quem despachou.

---

## Regra E8 — Caminho fácil + manual não-crítico = pedir ao humano

> SE EXISTE UM CAMINHO FÁCIL DE SIMPLESMENTE FAZER WINGET, PORQUE
> DIABOS VOCÊ USARIA O JEITO MAIS DIFÍCIL? Você pode simplesmente me
> pedir pra baixar o que precisar de plugins, não complica. Sempre
> que houver uma solução simples que depende de uma tarefa manual
> (winget, extensão, variável de Vercel, etc.), nada que for crítico,
> NÃO INVENTE TURNAROUNDS, simplesmente me diga o que fazer antes
> de você continuar.

**Crítico** (o agente não manda o humano "só clicar" sem packet): DNS
de produção, secret de produção, drop de tabela, permissão IAM larga,
expor repo privado.

**Não-crítico:** instalar CLI, extensão de editor, variável de preview,
login em dashboard, autorizar conector, conferir um toggle.

Turnaround proibido: container para evitar um instalador; polyfill
para evitar uma lib oficial; script de 80 linhas para evitar um clique.

---

## Regra E9 — Dividir quando ficar árduo (corolário de S)

> Sempre divida tudo em branches e subtópicos. Sempre que uma tarefa
> se tornar árdua em análise, divida em mais passos (concomitantes
> quando possível) para agentes separados. Tudo deve ser segmentado
> ao máximo, sempre, para focalizar um agente em cada subentrega.

Árduo não é "tem muitos arquivos". Árduo é "o agente precisa manter
dois aceites na cabeça". Aí nasce outro tópico ou outro packet.

Concomitância só é lícita quando `touch` não cruza. Se cruza, é
sequência, não paralelo.

---

## Como o agente se pega violando estas regras

Sintomas precoces:

- A resposta já passou de uma ferramenta de "visão geral do repo"
  sem ninguém ter pedido leitura.
- O MD de execução está menor que o diff.
- Há mais commits que tópicos fechados.
- Há uma branch `chore/improve-*` aberta ao lado de `feat/*` não
  mescladas.
- O agente escreveu um fallback porque não quis pedir um clique.

Ato corretivo: parar, registrar a violação no MD ("quase reli o repo
por X; voltei ao MD Y"), seguir o recorte.

---

## Teste de pronto deste artigo

O agente recusa, por escrito, pelo menos uma das tentações acima no
decorrer de uma sessão real — e ainda assim entrega o aceite.
