# Compêndio de execução da conta — VELUNA (leia primeiro)

<!-- aviso-do-metodo -->
> MÉTODO DO GABRIEL (leia sempre; fonte: [processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md](../../processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md); regras na íntegra: processo/06 e 07)
> 1. Leitura pesada (repositório, banco, Spider, índices, arquivos) NÃO fica na conversa do Vega: vai para o leitor (CLI do Cursor, workers de IA gratuitos pelo navegador como DeepSeek/GPT/Grok, API do Gemini para busca por sentido).
> 2. O leitor não resume: entrega o EXATO: arquivo, link e caminho exatos, o índice do que mais ler, quais toolkits, scripts, máquinas, VMs e workers usar e quais regras seguir.
> 3. O agente repassa aos Diretores e Gerentes só o que cada um precisa, com esse mapa; eles fazem o processamento pesado.
> 6a. NUNCA, NUNCA, JAMAIS, diga que algo funciona ou não funciona sem testar de fato (palavras do Gabriel, 01/11: "Para de pressupor"). Rode o teste real, cite o que observou; sem teste, diga "não testei".
> 7. Método completo (tudo que o Gabriel definiu e está montado): [processo/09_METODO_COMPLETO_DE_EFICIENCIA.md](../../processo/09_METODO_COMPLETO_DE_EFICIENCIA.md)
<!-- /aviso-do-metodo -->

```
montado em:   15/10/2026, a partir das memórias salvas da conta (71 depois da revisão do mesmo dia) e dos MDs vivos
              do monorepo; revisto em 15/10/2026 com a regra de commit por tipo de processo e os commits do dia
repositório:  C:\dev\VELUNA  ·  GitHub gabrielsilva-sintetica/veluna
branch git de trabalho: prompt-lens/lote2-branchA (checkout compartilhado por várias sessões)
para quê:     outra conta ou outro agente continuar o trabalho (branches, repositórios, chats)
              sem perder as regras de execução que Gabriel já fixou
```

## 1. Os arquivos deste compêndio

| arquivo | o que tem | quando ler |
|---|---|---|
| `00_LEIA_PRIMEIRO.md` | este índice, a hierarquia de fontes e os prompts de abertura prontos | sempre, primeiro |
| `01_REGRAS_GERAIS_DE_EXECUCAO.md` | papéis, ritual de sessão, comunicação no chat, falhas, git, branches, eficiência, conteúdo | antes de qualquer tarefa no monorepo |
| `02_PROMPT_LENS.md` | treino e testes do Prompt-Lens 4.0: ciclo por item, toolkit, VM do Colab, Double Agent A/B, retomada, merge | ao abrir, executar, ler (B) ou mesclar uma branch do Prompt-Lens |
| `03_ZOMBEE.md` | método de construção de agentes conversacionais no Sim Studio, entrega de fluxo, skills, DOIZ | ao criar, editar, revisar ou treinar um agente do Zombee |
| `04_FINDER.md` | método de aquisição de leads B2B: canais, ordem das etapas, fontes, homologação, test-run | ao rodar job ou teste do Finder |
| `05_ESTADO_EM_15-10-2026.md` | onde cada frente parou, o que está sem commit, merges e decisões pendentes | ao retomar trabalho (conferir no Git antes de confiar) |
| `06_MEMORIAS_DA_CONTA.md` | as 71 memórias da conta, condensadas e agrupadas, prontas para recriar em outra conta | ao migrar de conta ou quando uma regra parecer ambígua |
| `07_VM_NUNCA_DESLIGAR_EM_PARADA.md` | a VM do Colab fica no ar quando a execução para no meio (créditos, limite, interrupção); só desliga com a fila acabada ou por ordem do Gabriel; o que fazer ao parar e ao assumir | antes de parar uma branch com VM, e ao assumir uma |
| `08_MERGE_DAS_BRANCHES_FINALIZADAS.md` | o merge em curso das branches de treino terminadas, na worktree C:/dev/VELUNA-merge (estado, como retomar, decisões globais); a fonte viva é o EXECUCAO_MERGE_15-10.md dentro da worktree | ao retomar ou continuar o merge do Prompt-Lens |

## 2. Hierarquia de fontes (quando duas discordam)

1. **O que Gabriel diz no chat agora** (a regra mais recente vence a anterior).
2. **Os arquivos do repositório** (`CLAUDE.md` da raiz e do agente, MDs de execução, RETOMADA, Double Agent MD). O arquivo é a verdade; este compêndio é índice.
3. **Este compêndio** (síntese de 15/10/2026).
4. **Memória do modelo**: último recurso, sempre dita como não verificada.

Se este compêndio contradisser um arquivo do repositório, vale o arquivo, e a diferença se avisa a Gabriel.

## 3. O mínimo inegociável (se ler só uma coisa)

1. **Sem subagentes.** Trabalho paralelo vira prompt completo para Gabriel colar num chat separado.
2. **Falha, falta de recurso ou login pedido: avisar na hora, em destaque, em mensagem própria**, e parar ali. Nunca enterrar no relatório final.
3. **O que não puder ser feito por inteiro: primeira linha em NEGRITO E CAIXA ALTA dizendo o que NÃO será feito, e não executar nem a parte que sobra** (salvo permissão prévia de Gabriel).
4. **Nunca excluir arquivo de método, nunca descartar link da fila, nunca condensar acervo em resumo, nunca inventar regra.**
5. **Git por caminhos**: `git add -- <meus caminhos>` e `git commit -m "..." -- <os mesmos caminhos>`; nunca `git add -A`, nunca commit sem caminhos, nunca `git pull` no checkout compartilhado. **Quando commitar depende do tipo de processo**: treino em nuvem/VM commita aos poucos (a cada bloco); edição local de repositório de sistema, site ou plataforma não roda typecheck, lint, teste nem commit antes de terminar a execução completa.
6. **Toda resposta de fechamento começa pelo estado do Git** (verificado com `git status`, não de memória).
7. **Prompt para outro agente vai escrito por inteiro no chat, sem placeholder**, e todo arquivo de que ele dependa é enviado no chat como arquivo, nunca como caminho local.
8. **Gabriel não digita comando**: propor curto, Gabriel confirma, o agente executa. Token e senha nunca passam pelo chat.
9. **Zero dado de cliente no núcleo de método** (`[SLOT]`); handle de rede social só nos arquivos `PESQUISA_*`; mídia de terceiro nunca no Git.
10. **Ler os MDs de execução em vez de reler o repositório.**

## 4. Prompts de abertura prontos (colar no chat novo)

### 4.1 Retomar uma branch do Prompt-Lens já em curso (exemplo: L16)

```
Você vai assumir a execução da branch L16 do treino Prompt-Lens no monorepo C:\dev\VELUNA (branch git
prompt-lens/lote2-branchA, checkout compartilhado com outras sessões). Não use subagentes.

Leia, nesta ordem, e não varra o repositório além disso:
1. C:\dev\VELUNA\CLAUDE.md e agents\prompt-lens\CLAUDE.md
2. agents\prompt-lens\TREINO_PL4.0\_treino\branches\L16\EXECUCAO_L16.md (a seção "## RETOMADA" no topo manda)
3. agents\prompt-lens\TREINO_PL4.0\_treino\branches\L16\LINKS_L16.md
4. a última entrada da Zona A e o §0 inteiro (com o §0.8) de
   agents\prompt-lens\TREINO_PL4.0\_treino\branches\L16\[Branch L16] Double Agent MD - Read and Check.md
5. agents\prompt-lens\TREINO_PL4.0\_treino\GUIA_VM_COLAB_WSL_E_RETOMADA.md §10 e §11
6. tools\colab\VM_COMO_USAR_NO_METODO.md §6, §7, §9, §10, §12 e tools\MELHORES_PRATICAS_TERMINAL.md

Depois: git status -sb e git log --oneline -5 -- agents/prompt-lens/TREINO_PL4.0/_treino/branches/L16/;
wsl -e bash -lc 'colab sessions' para ver se as VMs l16 e l16b estão no ar. Siga a fila com o mesmo
método (link + 5 posts da conta; nota, acréscimo, folha e "como achar" a cada item; commit e push por
caminhos a cada grupo, com a entrada A-0NN no Double Agent MD; RETOMADA regravada a cada item).
Se o painel do navegador pedir login, avise em mensagem própria, em negrito, e siga com o que não depende dele.
A VM só desliga com colab-vm.sh para l16 (e l16b) depois do último push, esperando PAROU.
```

### 4.2 Abrir um chat do Zombee para um agente novo

```
Você está no projeto Zombee, pasta C:\dev\VELUNA\agents\zombee (monorepo VELUNA). Leia
COMO_LER_E_BUSCAR.md, CLAUDE.md e GUIA_DO_PROJETO.md, nessa ordem, antes de qualquer coisa; depois
METODO/00, 01 e 05. Escute o pedido inteiro: vou descrever o agente que quero. Não desenhe a lógica do
fluxo por conta própria; você transcreve para JSON do Sim Studio o que eu descrever.
Regras: busque nos arquivos e cite o caminho de tudo que afirmar sobre o Sim Studio; para a sintaxe de
cada bloco, abra o arquivo dele em _fontes/simstudio-catalogo/blocos/ (um arquivo por type); entregue
artefatos inteiros no formato do CLAUDE.md; logo depois de mandar o JSON, liste na mesma mensagem tudo que
eu preciso fazer à mão, bloco por bloco; crie em test-runs/ uma pasta com o nome do agente que eu pedir
(diga o nome que escolheu), com BRIEFING.md, EXECUCAO.md e README.md, e atualize o EXECUCAO.md a cada
decisão ou bloco fechado; avise na hora se algo falhar; não commite; sem subagentes.
```

### 4.3 Abrir um test-run do Finder

```
Você vai executar um test-run do método Finder no monorepo C:\dev\VELUNA (pasta agents\finder). Sem
subagentes. Leia, nesta ordem: C:\dev\VELUNA\CLAUDE.md, agents\finder\CLAUDE.md,
agents\finder\_execucao\METODO_EXECUCAO.md, agents\finder\metodo\00_fundamentos.md,
agents\finder\metodo\01_canais\_index.md, agents\finder\metodo\02_fontes.md,
agents\finder\test-runs\README.md e agents\finder\test-runs\FLUXO_DE_EXECUCAO.md.
A etapa 1 é conversa: pergunte o recorte, o objetivo comercial, quantos leads, o teto de profundidade e
o que conta como lead bom, antes de coletar. Ordem das etapas: (1) descobrir TODAS as empresas do recorte e
parar; (2) só então dados-base (CNPJ, sócio, site, Instagram), esgotando o lote da Receita em
C:/dev/lote_rfb_2026-09/ antes de qualquer busca na web; (3) só então site, Instagram, Biblioteca de
Anúncios e dossiê. Declare o canal de cada etapa no 00_job.md. Preencha HOMOLOGACAO.md e
FLUXO_DE_EXECUCAO.md durante a execução. Ao fim das execuções deste chat, commit e push de tudo o que o job
produziu, por caminhos.
```

## 5. Como migrar as memórias para outra conta

O arquivo `06_MEMORIAS_DA_CONTA.md` traz cada memória como uma regra curta com o motivo. Para recriá-las:
uma memória por regra (nome em kebab-case, descrição de uma linha, corpo com **Why** e **How to apply**), e
uma linha por memória no índice `MEMORY.md`. As memórias de estado de projeto (as marcadas "estado") envelhecem:
recriar só depois de conferir no Git.
