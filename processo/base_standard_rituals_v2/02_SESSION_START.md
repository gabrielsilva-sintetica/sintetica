# Session Start — ritual de abertura

```
Projeto:     Máquina de Softwares
Família:     Execução
Gerado em:   16/09/2026
Fonte:       Standard Rituals for Development · Ritual de Sessão (formato) · Efficiency Rules
```

---

## 0. O que este documento é

A sequência que tira o agente do zero até "autorizado a trabalhar" — ou até
"autorizado a responder e parar". Não é um único checklist. É um roteador
com quatro rituais. Rodar o ritual errado é o erro mais caro da abertura,
porque queima token e ainda por cima suja o contexto.

O Doc de origem lista, sob Session Start:

- Ritual de Sessão
- Version Comparison Daily
- Critical Debugs
- Primeiras Ações do Dia

Esses itens (e o restante do kit diário) são **anexos deste arquivo**,
numerados `02.1` … `02.11`. O agente lê **este 02 primeiro**. Só abre
anexo se o tipo da sessão mandar (tabela abaixo).

| Anexo | Arquivo | Quando abre |
|---|---|---|
| 02.1 | `02.1_PADRAO_OPERACIONAL_DIARIO.md` | L e N — o que existe em `docs/diario/` |
| 02.2 | `02.2_EXPLICACAO_DO_PROCESSO_DIARIO.md` | Agente novo no kit diário; não no tipo P/E |
| 02.3 | `02.3_METODO_DE_LEITURA_E_ANALISE.md` | L — como descobrir o que escrever |
| 02.4 | `02.4_RITUAL_DE_SESSAO.md` | L e N; E só as seções citadas pelo packet |
| 02.5 | `02.5_RITUAL_DE_SESSAO_RESUMO.md` | Folha que só manda, mesmo público do 02.4 |
| 02.6 | `02.6_LEITURA_REPOSITORIO_DETALHADO.md` | L — formato da leitura do dia |
| 02.7 | `02.7_LEITURA_REPOSITORIO_RESUMO.md` | L — versão que só manda |
| 02.8 | `02.8_VERSION_COMPARISON_DAILY.md` | L — memória longa, append-only |
| 02.9 | `02.9_VERSION_COMPARISON_RESUMO.md` | L |
| 02.10 | `02.10_CRITICAL_DEBUGS.md` | L — retrato do que está aberto |
| 02.11 | `02.11_PRIMEIRAS_ACOES_DO_DIA.md` | L — o que cabe hoje |

Exemplos preenchidos (Áurea): `02_anexos_exemplos_aurea/`. Calibrar
profundidade. **Nunca executar** CD/env/comando de exemplo noutro domínio.

O artefato **vivo** do produto não é o 02.x. É o arquivo gerado em
`docs/diario/` do repo-alvo, sem o prefixo.

Tipos P e E **não** abrem esta série. P responde e para. E lê packet +
MD de branch.

---

## 1. Ato zero — classificar o pedido (obrigatório, 30 segundos)

Antes de ferramenta, antes de clone, antes de "vou só dar uma olhada",
o agente escreve internamente (e, se a sessão for longa, no topo do MD
de execução) **um** destes tipos:

| Código | Sinais no pedido | Ritual |
|---|---|---|
| P | pergunta, "me diz", "onde está", "o que significa", "abre tal arquivo e responde" | `1-P` Responder e parar |
| E | "implementa", "faz a branch", "corrige X", packet existente, "continua de onde parou" | `1-E` Execução recortada |
| L | "leitura", "analisa o repo", "padrão operacional", "critical debugs", "o que mudou" | `1-L` GIT ANALYSIS |
| N | repo novo, projeto sem `docs/diario/`, "implanta o padrão neste repo" | `1-N` Primeira implantação |

Se o pedido misturar tipos ("lê o repo e já implementa o CD-03"), o agente
**separa**: primeiro L, depois packet para E. Não fundir leitura com edição
de produto na mesma passagem. A leitura não altera código de produto.

Ambiguidade: perguntar em uma frase qual tipo é. Não abrir os quatro rituais
"por via das dúvidas".

---

## 2. Ritual 1-P — pergunta pontual

### O que o Doc e as Efficiency Rules mandam

> Sempre que eu pedir uma execução exata e direta, fizer uma pergunta simples
> ou pedir uma informação já dizendo onde procurar, NÃO EXECUTE MAIS NADA
> ALÉM DO QUE PEDI. Não analise, diffs, commits, etc.

### Passos

1. Identificar o artefato citado pelo humano (arquivo, MD, packet, linha).
2. Abrir **só** aquilo. Se o humano disse o caminho, esse caminho é a fonte.
3. Responder. Citar o caminho. Se o fato não estiver lá, escrever
   **não verificado** e parar — ou pedir o próximo arquivo, um só.
4. Encerrar. Sem Session End formal (não houve execução). Sem MD de branch
   novo. Sem lint. Sem "já que estou aqui, olhei o resto".

### Anti-padrões

- Clonar o repositório para responder onde um campo vive, se o MD da pasta
  já lista o campo.
- Rodar `git log` e `git diff` porque "é de graça".
- Gerar Critical Debugs no fim da resposta.
- Oferecer-se para implementar o que não foi pedido.

---

## 3. Ritual 1-E — execução recortada

Este é o ritual que a Máquina de Softwares mais usa. É o oposto da leitura
diária.

### 3.1 Ordem de leitura (e só esta)

1. Task Packet da sessão. Se não existir e o trabalho for cruzar de IA ou
   de branch, **pare e gere o packet** antes de tocar código. Se o humano
   está mandando o próprio Grok executar um recorte mínimo (MD, JSON, planilha),
   o packet pode ser implícito no pedido — mas `touch`, `do_not_touch` e
   `acceptance` ainda precisam estar escritos no MD de execução.
2. MD de execução da branch, se já existir. Ele é a memória da sessão
   anterior desta frente. Relê-lo **substitui** reler o repo.
3. Session End anterior desta branch (relatório de execuções + modificações).
4. Somente os arquivos listados em `touch` e na seção "ler" do packet/MD.
5. MD explicativo da pasta que será editada (`09_ORGANIZACAO_DE_REPOSITORIO.md`
   manda que cada pasta de produto tenha esse MD).
6. Os dois MDs base do projeto: `contexto-da-empresa.md` (empresa, serviços
   que fazemos para ela, objetivos) e `contexto-do-projeto.md` (como fazemos, o
   que resolve, em que ponto está, decisões). Modelos em
   `templates/CONTEXTO_DA_EMPRESA.md` e `templates/CONTEXTO_DO_PROJETO.md`;
   padrão e pacote de pedido ao Worker em `processo/11_*` da camada Sintetica.
   Se não existem, crie-os antes de começar; o que não constar em fonte fica
   `a confirmar`.

### 3.2 O que é proibido neste ritual

- Seis passagens de análise do Método de Leitura.
- Regenerar Version Comparison / Critical Debugs / Leitura do Repositório
  "para ficar atualizado".
- Abrir pastas fora de `touch` para "entender o sistema".
- Rodar a suíte, o lint ou o typecheck antes de existir um tópico fechado
  — e mesmo então, só se o packet mandar, ou no fim da branch.
- Começar código sem ter criado o MD de execução da branch.

### 3.3 Primeiro ato de escrita, sempre

Criar ou abrir:

```
docs/diario/execucoes/<branch>--MD_EXECUCAO.md
```

Se o repo alvo ainda não tem essa pasta, criar. Se o trabalho está nesta
Máquina (só artefatos), o equivalente é atualizar o MD da frente em
`maquina-de-softwares/` ou o packet.

Formato: `07_MD_DE_EXECUCAO_DE_BRANCH.md` e o template em `templates/`.

Cabeçalho mínimo no ato 1:

- branch, assignee, ref_commit, acceptance
- lista exata de pastas/arquivos/MDs que serão lidos
- tópicos da branch, na ordem, marcando o atual
- o que está fora de escopo

### 3.4 Baseline só quando a branch ainda não tem medição

Se o MD da branch **já** registra "typecheck verde no ref_commit", não
rode de novo na abertura. Se é o primeiro dia da branch e o packet pede
baseline, rode **uma vez** e registre o resultado no MD. Esse número
existe para responder, no fim, "fui eu ou já estava quebrado?". Não existe
para ser repetido a cada arquivo.

### 3.5 Quando o humano diz "continua"

Não reabra Session Start do zero. Abra o MD de execução, leia o último
tópico marcado "em andamento" ou "próximo", e execute aquele. Só.

---

## 4. Ritual 1-L — GIT ANALYSIS (leitura diária)

Este é o ritual que o Padrão Operacional Diário já descreve. Aqui ele é
enquadrado, não reinventado.

### 4.1 Quando roda

Só quando o pedido é leitura, ou quando o projeto-alvo não tem leitura
do dia e o humano pediu o kit Session Start completo.

### 4.2 Ordem dos cinco artefatos

```
Ritual de Sessão (só muda se a estrutura mudou)
        ↓
Leitura do Repositório          (novo a cada dia)
        ↓
Version Comparison              (append-only; entrada nova)
        ↓
Critical Debugs                 (reescrito; só o que está aberto)
        ↓
Primeiras Ações do Dia          (filtra o que cabe hoje)
```

Onde vivem: `docs/diario/` e `docs/diario/AAAA-MM-DD/` do **repositório
de produto**.

Ordem de leitura dos anexos no tipo L:

1. `02.1` Padrão (o que gerar)
2. `02.3` Método (seis passagens — como descobrir)
3. `02.4` / `02.5` Ritual do **produto** se já existir; senão o anexo
4. Gerar `02.6`+`02.7` no `docs/diario/` do alvo
5. Append `02.8`+`02.9`
6. Reescrever `02.10`
7. Filtrar `02.11`

Calibrar tom: `02_anexos_exemplos_aurea/`. Nunca executar o exemplo.

### 4.3 O que a leitura não faz

- Não commita correção.
- Não "já aproveita" para refatorar.
- Não aplica CD da Áurea em outro projeto.
- Não inventa item para preencher seção. Seção vazia = "nada nesta leitura".

### 4.4 Version Comparison Daily, no Session Start

No start de um **dia de leitura**, a comparação serve para o agente saber
de que foto ele está partindo. Ele **lê** a última entrada. Ele **não
reescreve** entrada antiga. A entrada nova é produzida no fim da leitura,
não no primeiro minuto.

### 4.5 Critical Debugs, no Session Start

Lê o CD vigente para não propor trabalho que já está listado. Reescreve
somente depois da leitura, com o retrato de hoje. Item sem teste de aceite
não entra.

### 4.6 Primeiras Ações do Dia

Último artefato da leitura, primeiro artefato da execução humana/agente
no dia seguinte. Uma página. Cada item tem aceite. Não é backlog.

### 4.7 Tempo

Passos de coleta (clone ou ZIP, tree, log, diff desde a última entrada)
cabem em minutos. A análise é o valor. Se a coleta passou de quinze
minutos, o acesso está errado — não o método.

---

## 5. Ritual 1-N — primeira implantação num repo novo

Quando o alvo ainda não tem `docs/diario/` nem MD por pasta:

1. Não inventar produto. Implantar o padrão vazio.
2. Copiar a constituição desta pasta por referência (não copiar regra
   de negócio de outro domínio).
3. Criar `docs/diario/PADRAO_OPERACIONAL_DIARIO.md` de execução
   (a partir do Modelo + Exemplo, adaptando só o adaptável).
4. Criar Ritual de Sessão do projeto com a Parte 0 (contexto mínimo)
   e a tabela "uma frente por agente".
5. Criar MD por pasta existente, mesmo que a pasta tenha três arquivos.
6. Só então, se o humano pedir, gerar a primeira leitura.

Repositório Conceitual (passo 2) segue `15_REPOSITORIOS_CONCEITUAIS.md`
e já nasce com 1-N feito.

---

## 6. Ritual de Sessão do projeto-alvo — o que ele é neste sistema

O arquivo `RITUAL_DE_SESSAO.md` **do produto** continua existindo. Ele
responde "como este repo específico sobe, qual branch padrão, quais
comandos de baseline, quem mexe em qual pasta".

A Máquina de Softwares não substitui esse arquivo. Ela decide **quando
ele é lido**:

- 1-L e 1-N: lê e, se a estrutura mudou, atualiza.
- 1-E: lê só as seções citadas pelo packet (comandos de baseline,
  tabela de frentes). Não relê a prosa inteira todo dia.
- 1-P: não lê, a menos que a pergunta seja sobre o ritual.

O Ritual de Sessão **muda só com estrutura**: banco novo, serviço novo,
variável nova, dependência nova, branch padrão nova, deploy novo.
Não muda por feature.

Quem manda mudar: a Leitura Diária, seção "Recomendações de alteração
no Ritual de Sessão". Na maioria dos dias essa seção está vazia. Isso
é sucesso.

---

## 7. Cabeçalho que toda sessão de E ou L escreve no MD vivo

```
Projeto:
Tipo de sessão: P | E | L | N
Branch:
Assignee:
Ref_commit:
Packet:
Aceite da sessão:
Começou em:
Arquivos que esta sessão pode ler:
Arquivos que esta sessão pode tocar:
Arquivos que esta sessão não toca:
```

Sem esse bloco, a sessão não começou. Qualquer ferramenta de código
antes desse bloco é execução sem ritual.

---

## 8. Falha na abertura — o que fazer

| Sintoma | Ação |
|---|---|
| Não existe packet e o trabalho é multi-agente | Gerar packet. Não começar código. |
| MD de branch não existe e o tipo é E | Criar o MD. Esse é o ato 1. |
| Humano apontou o arquivo e o agente está clonando o repo | Parar. Abrir o arquivo apontado. |
| Última leitura tem mais de uma semana e o pedido é E | Não usar isso como desculpa para varrer o repo. Executar o packet. Se faltar fato, escrever não verificado e perguntar. |
| Dois tipos no mesmo pedido | Separar em dois atos. Leitura primeiro, packet depois. |

---

## 9. Teste de pronto deste artigo

O agente classifica P/E/L/N em uma frase, segue um ritual só, e consegue
explicar por que Version Comparison e Critical Debugs **não** rodam numa
execução recortada.
