# MÉTODO EFICIENTE v2.2 (processo eficiente de branches 2.2)

```
Projeto:     vale para qualquer projeto do Gabriel (primeira aplicação: IOCUS, seção "Auditoria de Atividade e Replay")
Substitui:   PROCESSO EFICIENTE DE BRANCHES 2.0 (docs/diario/2026-11-19/NFC_ADMIN/00_PROCESSO_EFICIENTE_DE_BRANCHES_2.0.md)
Data:        2026-11-20
Fonte:       texto do Gabriel Silva no chat de 2026-11-20 (copiado na seção 1, sem edição)
Próximo:     atualizar no painel A2A da Sintetica (pedido do Gabriel: "vamos depois atualizar ele no painel a2a")
Skill:       "Método Eficiente v2.2" (~/.claude/skills/metodo-eficiente-v2-2/SKILL.md)
```

## 1. O texto do Gabriel, sem edição

> Eu quero que você monte um MD executivo de tudo que vai fazer, muito detalhado, e separe a execução para começarmos imediatamente, em uma lógica de branches, como sempre fazemos. A lógica principal é a seguinte:
>
> * Cada seção segue um tema específico, ou parte do sistema específica, ou página específica do site, ou conjunto de funções, ou conjunto de procedimentos, etc. Dentro de cada seção, haverá sempre um chat de controle, com subchat de polimento visual com método Distilla ; com subchat de Merge, Push e Deploy; com subchat de Tester (será explicado logo abaixo).
> * Cada chat fará parte do assunto da seção, mas vai focar numa demanda específica, ou área específica, ou setor específico, etc etc;
> * Dentro de cada um dos chats principais da nossa seção, um chat chamado "Tester". O objetivo dele é simples e direto: um chat 100% focado em testar, vendo na tela de verdade (versão desktop e mobile) , pelo navegador interno, se alguma função funcionou, como ficou o layout e polimentos e design e elementos, como um botão reage, qual o tempo de demora para carregar cada botão, etc. Entendeu o objetivo ? Ele ficará logado onde precisa e vai facilitar esse processo, tudo sempre manda para ele (isso também ajuda a impedir que os chats se confundam pensando que não têm acesso a algo que têm na verdade já logado no navegador interno).
>
> * Tudo que percebeu que falta, manda para o chat pai e avisa que precisa ser resolvido; e que depois o que for criado e resolvido precisa passar por polimento , enviando para o chat dessa seção de polimento.
>
> * Após os testes exclui tudo que fez, criou; corrige qualquer coisa que mudou;
>
> * Você vai iniciar um novo chat, com o objetivo de absorver todo o contexto do repositório; ler os MDs todos que você fez agora; e ser então o chat de controle dessa tarefa; esse chat estará fora dos subchats seus atuais, ele será o chat de controle; esse chat vai rodar uma tarefa de rotina (até terminarmos tudo) que vai de 5 em 5 minutos olhar tudo que está sendo executado em cada chat e subchat principal de tarefa (vamos falar sobre eles); é com esse chat principal que eu vou falar; ele deve ser criado no modo de "ignorar permissões", assim como todos os demais chats e subchats dele; se você já for o chat controle, não precisa mudar nomes ou criar um novo chat, apenas se atualize no repositório para exercer bem o controle; esse chat tem um processo padrão de salvar todo prompt enviado num MD chamado "Garantia de Execução" com as exatas palavras que recebeu (copia e cola do prompt que recebeu mesmo), esse MD nomeado além do nome que falei com subtítulo da tarefa em questão (dentro do mesmo nome, "Garantia de Execução | resto do nome….etc), preenchido com todos os chats e temas e features e partes do repositório e etc que ele afeta, descrição detalhada do plano de ação que foi desenvolvido e cada chat e subchat que está executando a tarefa que foi pedida, etc (quando for uma mensagem enviada que não é um prompt de tarefa mesmo mas uma correção ou pedido direto e etc, você salva num MD específico do pedido sem atrelar a tarefa, já que normalmente quando isso acontece é algo que quero salvo em memória para evitar erros consecutivos e para ser sempre seguido ou foi só algum pedido imediato que nem precisa ser salvo em MD, aí você observa cada caso para ver onde faz sentido), e esse MD (e os outros vários criados do mesmo tipo) rodam junto de uma rotina de 5 em 5 min que reenvia o exato pedido junto com o MD para TODOS os chats relacionados, somado de um prompt de "verifique se ainda está seguindo o que foi pedido" e check-up de execução correta; o MD de "Garantia de Execução" será muito útil para ser enviado constantemente para o subchat de relatórios, para completar mais ainda relatórios, assim como para análises de erros e assim como para o chat de Standard Processes e MDs de continuidade.
>
> * Dentro desse chat principal, haverá um chat focado 100% nos polimentos Distilla, que deve ler o método inteiro sem pular nem uma única linha, para mandar para cada subchat dele a execução certa com alto nível gráfico, elementos gerados de imagens e animações e etc no GPT e Gemini e Grok , polimentos sucessivos, uso do prompt-lens reduzido dentro do método e uso de referências sempre do brandbook e referências de imagens reais onde precisar (enviando nos chats dos geradores) ao invés de fazer gerações aleatórias;
> * Dentro desse chat principal, haverá um chat focado em Merge, Push e Deploy e, só após término disso, alguns testes necessários (sem JAMAIS FAZER BUILD LOCAL); tudo que fica pronto vai pra esse chat para ele fazer merge, push, deploy, testes, correções e finalizar a implementação; esse chat tem uma rotina de 15 em 15 min para verificar tudo que já foi criado, mandar pra produção e avisar pro chat de higienização que pode fazer limpeza;
> * Dentro desse chat, haverá chat de Higienização do disco (cache Rust, worktrees que já foram pra main ou já foram pra mescla, arquivos temporários, dados de containers de docker, dados como um todo que possam ser deletados sem impedir funcionamento de algo ou criação de alguma tarefa ou contexto importante ); esse chat tem uma rotina para rodar sozinho a cada 30min uma limpeza total.
> * Dentro desse chat, haverá chat de Relatórios, que vai fazer como o chat "Relatório dos últimos 2 dias (19-20/11)" tem feito, para sempre registrar o que fez; e deve ser tudo sempre organizado e formalizado e homologado dentro das mesmas pastas, com subpastas, enviado pro GitHub, etc
> * Dentro desse chat haverá um chat para garantir que está sendo seguido o Processo Padrão dentro de "C:\dev\Sintetica\processo" , que é nosso processo padrão que deve ser seguido sempre; deverá ser criada skill que manda executar ele inteiro passo a passo, junto de rotina de 15 em 15min que garante a execução dele e garantia sempre da produção dos MDs de continuidade; e organização disso junto dos MDs de Garantia de Execução criados para o MD de continuidade ficar muito, muito completo;
>
> * Dentro da mesma seção, separado do chat de controle, haverão chats focados em páginas, setores, subtemas, soluções, features, problemas, etc; eles sempre comunicam com o chat de controle; tudo é pedido por eles e enviado para os subchats dentro deles; eles podem receber tarefas do chat de controle sempre;
> * Dentro de cada chat de um tema ou página ou setor ou subtema ou solução ou feature ou problema etc etc, haverão subchats , para cada branch de execução necessária; cada branch será uma das tarefas principais que você deve executar para fazer o projeto acontecer, e todas devem ser concomitantes e sem conflitos; essa branch terá todo o contexto e MDs necessários, vai produzir um MD próprio de execução e passo a passo que precisa seguir até terminar; ela vai ter uma rotina de 5 em 5min que envia o MD de execução e um prompt de check-up (para saber se está sendo tudo executado, sem ser prolixo, focado no objetivo final da tarefa), de forma a manter os agentes todos (cada subchat dela que será criado) sempre cientes da tarefa que precisam executar e nunca deixar eles ficarem prolixos, perdidos ou confusos; o MD próprio de execução ela vai somar com o MD de "Garantia de Execução" que recebeu e ainda vai gerar o seu próprio MD secundário e específico de "Garantia de Execução de Branch", seguindo a mesma lógica da produção do MD de "Garantia de Execução" para ser nomeado, preenchido, etc para ser enviado dentro da rotina de 5 em 5min junto do MD de execução e o prompt de check-up;
> * Para cada subchat (ou seja, cada branch de tarefa específica dentro do chat de cada subtema) você vai gerar um subchat dentro dele de execução, um subchat dentro dele de auditoria da tarefa e um específico (caso seja necessário, para alguma tarefa de pesquisa ou navegação ou compilação de programa, enfim, qualquer tarefa incomum que tome tempo e inteligência a mais para executar, para não parar o executor de código principal, entendeu ?); o auditor vai ter uma rotina que repete de 3 em 3min, com a tarefa de ver o que o subchat de execução e o subchat específico (se ele existir) estão fazendo e montar os logs de execução, os rituais de execução, corrigir se ele quebrar regras de execução, montar os MDs de continuidade, etc (veja os métodos que sempre usamos no repositório da Sintetica, já temos memória desse tipo de processo em vários projetos daqui e ELES DEVEM SEMPRE SER RESPEITADOS, não afirme que leu o repositório da Sintetica e encontrou o método se não encontrar, se não encontrar me avisa, precisar seguir o método e os subchats de auditoria precisam receber a leitura deles para montar todo MD necessário); os subchats auditores sempre terão também sua própria versão dos MDs de "Garantia de Execução" específico como "Garantia de Execução Auditoria" e nomeação específica e todo o resto nos mesmos moldes;
> * Todas os níveis da hierarquia nunca fazem nada antes de criar um plano de execução hiperdetalhado e cruzado com os MDs de "Garantia de Execução" para ver se de fato está certo; todos os níveis salvam todo plano de execução nas mesmas pastas e subpastas relacionadas dos MDs de "Garantia de Execução" dos vários níveis deles; ao terminar qualquer coisa, eles só afirmam que fizeram após cruzar seus planos de execução e os MDs de "Garantia de Execução"
>
> Ou seja, é uma estrutura de múltiplas hierarquias com seção de um tema ou demada ou setor etc; um chat principal de controle que executa as principais modificações e gerencia todo mundo; chats de subtemas e demandas e setores e etc; subchats principais de tarefa focados em cada tarefa por branch, que envia a completude de cada parte para o chat de controle para fazer um check-up, merge, commit, push, deploy; subchats dentro dos subchats, focados em auditoria, execução e especificidades e pesquisas e etc etc; todos os chats e subchats e etc nomeados de forma padrão para sempre fazerem sentido um com o outro e terem contexto lógico no nome, permitindo uso de barras ("|") e traços e underlines e etc;
>
> Salve isso aqui tudo como a Skill "Método Eficiente v2.2" ( e aí vamos atualizar ela ).
>
> Me confirme compreensão completa; salve essa descrição de como executar que eu defini em um MD e me envia imediatamente; salva esse tipo de processo na memória como "processo eficiente de branches 2.2" (vamos depois atualizar ele no painel a2a); e então, se tudo estiver pronto para começar, faça o que pedi e então continuamos do novo chat de controle que você criar (ou se você já for o chat de controle, continuamos com você).

**Regra adicional do Gabriel (2026-11-20), vale para todos os níveis:** *"Não preciso de branch nova, são branches na realidade o que eu crio, óbvio, nos subchats, mas não gosto de organizar em branches MESMO no Claude, pois fode muito o processo trabalhar por worktree ao invés de poder mexer em toda worktree, entende? Então mantém o trabalho com acesso à pasta completa."* → **branch = frente lógica de trabalho (um chat de branch), não uma branch Git nem uma worktree.** Todos os chats rodam na pasta completa `C:\dev\IOCUS_Park\iocus` (`use_worktree: false`).

## 2. O que mudou da 2.0 para a 2.2

| Tema | 2.0 | 2.2 |
|---|---|---|
| Unidade | Controle → Branch → Execução/Auditoria/Específico | **Seção** → Controle + chats-de-apoio da seção → chats de tema → Branch → Execução/Auditoria/Específico |
| Chats de apoio por seção | nenhum | **Polimento Distilla, Merge/Push/Deploy, Tester, Higienização, Relatórios, Processo Padrão** |
| Tester | só teste de aceite do controle | chat 100% de teste visual real (desktop e mobile) no navegador interno, **logado**, para cada chat principal; achado volta ao chat pai; tudo que foi criado só para o teste é apagado e o que mudou é restaurado |
| MDs de garantia | nenhum | **Garantia de Execução** (controle) → **Garantia de Execução de Branch** → **Garantia de Execução Auditoria**, texto exato do pedido |
| Rotinas | 5 min (controle e branch), 3 min (auditoria) | 5 min (controle e branch, reenviam pedido + MD + check-up), 3 min (auditoria), **15 min (Merge/Deploy e Processo Padrão), 30 min (Higienização)** |
| Plano | MD executivo | **nenhum nível age antes de plano hiperdetalhado cruzado com as Garantias; só afirma "feito" depois de cruzar de novo** |
| Isolamento | worktree por branch | **pasta completa, sem worktree e sem branch nova** (touch disjunto + Git por caminhos) |
| Build | typecheck/lint/teste no fim | **JAMAIS build local**; teste só depois de Merge/Push/Deploy, em produção/preview pelo Tester |
| Nomes | `N1 | Execução` | padrão `<SEÇÃO> | <TEMA> | <PAPEL>` (ver §5) |

## 3. Árvore

```
SEÇÃO "<tema>"
│
├── <SEÇÃO> | Controle                      ← o Gabriel fala só com este; rotina 5 min; mantém Garantia de Execução
│   ├── <SEÇÃO> | Polimento (Distilla)      ← lê o método inteiro; gera arte/animação no GPT, Gemini, Grok; prompt-lens reduzido; brandbook
│   ├── <SEÇÃO> | Merge, Push, Deploy       ← rotina 15 min; merge, push, deploy, só então testes; sem build local; avisa Higienização
│   │   └── <SEÇÃO> | Higienização          ← rotina 30 min; cache Rust, temporários, docker, worktrees já mescladas
│   ├── <SEÇÃO> | Relatórios                ← registra tudo, pastas e subpastas, GitHub; recebe as Garantias
│   ├── <SEÇÃO> | Processo Padrão           ← rotina 15 min; segue C:\dev\Sintetica\processo; MDs de continuidade; skill
│   └── <SEÇÃO> | Tester                    ← navegador interno logado, desktop e mobile; tempo de cada botão; achados vão ao chat pai
│
├── <SEÇÃO> | <TEMA A> | Chat de tema       ← recebe do Controle; pede e envia aos subchats; tem o seu Tester
│   ├── <TEMA A> | N1 <frente> | Branch     ← rotina 5 min; MD de execução + Garantia de Execução de Branch
│   │   ├── ... | Execução                  ← código; atualiza MD a cada tópico
│   │   ├── ... | Auditoria                 ← rotina 3 min; logs, rituais, continuidade; "Garantia de Execução Auditoria"
│   │   └── ... | Específico                ← só se precisa: pesquisa, navegação, geração de imagem, compilação
│   └── ...
└── <SEÇÃO> | <TEMA B> | Chat de tema ...
```

Todos os chats nascem em **"ignorar permissões"** (`bypassPermissions`); o controle é posto nesse modo primeiro (cartão de aprovação do Gabriel, uma vez); como um chat só inicia outro no mesmo modo ou abaixo, os filhos nascem iguais.

## 4. Papéis

| Papel | Faz | Nunca faz |
|---|---|---|
| **Controle** | Salva cada prompt do Gabriel como `GARANTIA_DE_EXECUCAO__<tarefa>.md` (texto exato); plano hiperdetalhado; cria e nomeia chats; rotina 5 min reenviando pedido + MD + "verifique se ainda está seguindo o que foi pedido" a todos; responde ao Gabriel; recebe "pronto" das branches e manda ao Merge/Deploy | Escrever feature de produto; afirmar leitura que não fez; mandar o Gabriel rodar comando |
| **Polimento (Distilla)** | Lê o método Distilla inteiro; prompt-lens reduzido; brandbook + referências reais; manda ao GPT/Gemini/Grok; polimentos sucessivos; entrega o visual final | Gerar aleatório sem referência; pular linha do método |
| **Merge, Push, Deploy** | A cada 15 min varre o que ficou pronto; merge, push, deploy; só depois testes; corrige; avisa Higienização | **Build local, jamais** |
| **Higienização** | A cada 30 min limpa o que não impede funcionamento nem contexto (cache Rust, temporários, docker, worktrees mescladas) | Apagar contexto, MD, log ou branch não mesclada |
| **Relatórios** | Registra o que foi feito, nas pastas e subpastas do repositório, com o formato do chat "Relatório dos últimos 2 dias"; GitHub | Relatar sem cruzar com as Garantias |
| **Processo Padrão** | A cada 15 min confere o processo de `C:\dev\Sintetica\processo`; garante MDs de continuidade completos (com as Garantias) | Inventar regra (R13) |
| **Tester** | Testa na tela real (375/768/1280), mede tempo de resposta de botões, olha layout/polimento; manda ao pai o que falta; ao fim apaga o que criou e restaura o que mudou | Corrigir código de produto |
| **Chat de tema** | Recebe tarefa do Controle; cria suas Branches; fala só com o Controle e com seus filhos | Merge, push, deploy |
| **Branch** | Cria Execução, Auditoria e Específico (se preciso); rotina 5 min; Garantia de Execução de Branch; avisa o Controle quando conferir o aceite | Escrever o código ela mesma |
| **Execução** | Plano hiperdetalhado cruzado com as Garantias → MD de execução (ato 1) → código → só afirma "feito" após cruzar | Sair do `touch`; commit picado; build local |
| **Auditoria** | Rotina 3 min (`auditar.md` da Sintetica); logs, rituais, continuidade, correção de quebra de regra; "Garantia de Execução Auditoria" | Escrever código de produto |
| **Específico** | Tarefa longa e incomum (pesquisa, navegador, geração, compilação) | Mexer em arquivo do executor |

## 5. Nomes (padrão)

`<SEÇÃO> | Controle` · `<SEÇÃO> | Polimento (Distilla)` · `<SEÇÃO> | Merge, Push, Deploy` · `<SEÇÃO> | Higienização` · `<SEÇÃO> | Relatórios` · `<SEÇÃO> | Processo Padrão` · `<SEÇÃO> | Tester` · `<SEÇÃO> | <TEMA>` · `<TEMA> | N# <frente> | Branch|Execução|Auditoria|Específico|Tester`. Nome e descrição sempre batem com o que o chat faz (R12 da Sintetica).

## 6. MDs de garantia (nomeação e conteúdo)

| MD | Dono | Nome do arquivo | Conteúdo mínimo |
|---|---|---|---|
| Garantia de Execução | Controle | `GARANTIA_DE_EXECUCAO__<Tarefa>.md` (título: "Garantia de Execução \| <Tarefa>") | prompt **exato** (copiar e colar); chats, temas, features e partes do repositório afetados; plano de ação; lista de chats/subchats e quem executa; decisões pendentes |
| Garantia de Execução de Branch | Branch | `<N#>--GARANTIA_DE_EXECUCAO_DE_BRANCH.md` | recorte do prompt que vale para a branch; MD de execução; aceite; `touch`/`do_not_touch` |
| Garantia de Execução Auditoria | Auditoria | `<N#>--GARANTIA_DE_EXECUCAO_AUDITORIA.md` | o que auditar; regras do processo padrão que se aplicam; histórico de quebras |
| Pedido avulso | Controle | `PEDIDO__<assunto>.md` | correção ou ordem direta que o Gabriel quer lembrada; vira memória quando for regra permanente |

Mensagem que é só pedido imediato e não regra: não vira MD (o controle decide caso a caso).

## 7. Rotinas (ligadas com `/loop` ou CronCreate pelo próprio chat)

- **Controle, 5 min:** reenvia a todos os chats relacionados o pedido exato + MD de Garantia + *"Verifique se ainda está seguindo o que foi pedido. Responda em até 5 linhas: tópico atual, o que fechou, próximo ato, desvio (se houver)."*
- **Branch, 5 min:** envia a Execução/Específico o MD de execução + Garantia de Execução de Branch + check-up curto.
- **Auditoria, 3 min:** `C:\dev\Sintetica\agentes\grokbot\rotinas\auditar.md` (passos 1 a 4), log, continuidade, correção.
- **Merge, Push, Deploy, 15 min:** varre pronto, publica, testa, avisa Higienização.
- **Processo Padrão, 15 min:** confere rituais e MDs de continuidade.
- **Higienização, 30 min:** limpeza total segura.
- Todas param quando a tarefa do chat termina. Observação técnica: rotinas de sessão expiram em 7 dias.

## 8. Método da Sintetica que todos respeitam (lido e conferido em 2026-11-20)

Existe e foi lido: `C:\dev\Sintetica\processo\00_INDICE.md`, `01_REGRAS_DE_EXECUCAO.md`, `02_EFFICIENCY_RULES.md`, `03_BRANCHES_E_COMMITS.md`, `04_RITUAL_DE_SESSAO.md`, `05_METODO_DE_EFICIENCIA.md`, `06_REGRAS_DO_GABRIEL_NA_INTEGRA.md` (fonte primária), `07_ORIENTACOES_DO_GABRIEL.md`, `base_standard_rituals_v2\`, e as rotinas `C:\dev\Sintetica\agentes\grokbot\rotinas\{auditar,continuidade}.md`. Os chats de Auditoria e Processo Padrão leem tudo isso antes da primeira rodada. Os comandos `a2a evento` e `a2a continuidade enviar` não se aplicam ao IOCUS (sem painel A2A): o achado vai para o `LOG_AUDITORIA` e a continuidade para o MD de `CONTINUIDADE`.

## 9. Regras que nenhum chat negocia

1. Sem subagentes (ferramenta Agent): a divisão é em **chats** (sessões).
2. **Pasta completa, sem worktree, sem branch nova** (regra de 2026-11-20). Como todos escrevem na mesma pasta: `touch` disjunto por branch; `git add <caminhos>` (nunca `git add -A`); nunca trocar a branch da pasta; mexer só nos próprios arquivos mesmo com `git status` sujo de outros chats.
3. **Nunca build local.** Typecheck/lint/teste local só se o processo padrão pedir e depois do deploy, pelo chat de Merge/Deploy ou Tester.
4. Push imediato do que foi resolvido (regra do Gabriel de 2026-11-19); migration/env/servidor sempre com commit e push.
5. Plano executivo não pede aprovação; pergunta crítica vem no briefing com recomendação; **dúvida que muda o resultado: o controle pergunta ao Gabriel, não decide sozinho**.
6. Falha de ferramenta ou login pedido: aviso na hora e para naquele item.
7. Resposta de fechamento começa pelo estado do Git.
8. Prova visual de UI no navegador interno (375, 768, 1280 px) antes de dizer que funciona — feita pelo Tester.
