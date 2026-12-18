# As 71 memórias da conta — condensadas e agrupadas (15/10/2026, revistas no mesmo dia)

Cada linha: **`nome-da-memória`** — a regra · *por quê*. Para recriar noutra conta: uma memória por linha (nome em kebab-case,
descrição de uma linha, corpo com **Why** e **How to apply**). Revisão de 15/10/2026: 2 memórias novas (`commit-durante-o-processo-so-em-treino-na-vm-local-so-no-fim`, `double-agent-md-canal-a-b-das-branches`), 1 fundida noutra e marcada SUPERADA, as de commit e as de estado atualizadas. As do grupo K são **estado de projeto** e envelhecem: recriar só
depois de conferir no Git. Detalhe completo das regras nos arquivos 01 a 04 deste compêndio.

## A. Papéis, comunicação e entrega

- **`gabriel-nao-executa-comandos-de-terminal`** — Gabriel não digita comando: o agente propõe curto, Gabriel confirma, o agente executa; entregar bloco de comandos é entrega incompleta · *divisão de papéis: Gabriel dirige, o agente opera.*
- **`abrir-o-fechamento-pelo-estado-do-git`** — toda resposta de fechamento começa pelo estado do Git (commitado / só no disco / staging), verificado com `git status` · *várias execuções paralelas; a próxima decisão depende disso.*
- **`entregar-o-simples-quando-o-pedido-e-handoff`** — pedido de handoff ("manda pro outro agente executar") = só o prompt, sem aparato em volta · *volume não é qualidade e o custo de ler recai sobre Gabriel.*
- **`prompts-de-agente-escritos-por-inteiro-sem-placeholder`** — um prompt completo por agente, escrito no chat, sem `M0N`, `[X]`, "troque o número"; depois de preencher um valor, apagar frases de "falta/pendente" que sobraram · *Gabriel cola direto; placeholder ou frase velha faz o outro agente pedir de novo.*
- **`prompt-para-outro-agente-nao-referencia-arquivo-local-entrega-o-arquivo`** — prompt para outro agente nunca depende de caminho local: o arquivo de entrada vai enviado no chat para anexar, o prompt diz "arquivo anexado" · *o outro agente não vê o disco.*
- **`avisar-passos-manuais-logo-apos-enviar-o-json`** — na mesma mensagem do JSON, a lista "o que você precisa fazer à mão", bloco por bloco; dado não sensível que já se tem vai preenchido; só segredo fica para Gabriel, como constante visível com guarda nomeada · *passo manual não avisado vira falha no primeiro teste.*
- **`edicao-pequena-de-fluxo-nao-reenvia-o-json-inteiro`** — correção pequena no Sim Studio = só o delta e onde colar · *reimportar cria workflow novo, muda o webhook e apaga credenciais.*
- **`doiz-sem-pedido-de-pressa-todas-as-casas-entram`** — Gabriel nunca pediu pressa; tudo entra (sem mídia: só avisar); status diz o que está pronto, que etapa é e o que falta, nunca "finalizando" · *log confuso e pressa inventada.*

## B. Falhas, bloqueios e avisos

- **`avisar-falha-na-hora-e-parar`** — falha de ferramenta no meio da execução se avisa na hora, em destaque, e para ali; mencionar só no relatório final é entrega errada; pasta que o método diz existir e não existe é trabalho (criar) · *Gabriel decide o que fazer com a máquina enquanto as branches rodam.*
- **`parar-e-avisar-quando-falta-recurso-na-maquina`** — falta de RAM/disco/dependência: parar e avisar com o número medido; nunca escrever causa sem medir (duas falhas na mesma janela = uma causa, por padrão) · *"modelo corrompido" era falta de memória.*
- **`avisar-antes-o-que-nao-vou-fazer`** — o que não pode ser feito por diretriz: 1.ª linha em NEGRITO E CAIXA ALTA, antes de executar; sem execução parcial sem permissão; erro do método × limite do agente separados · *versão reduzida entregue como completa é pior que não executar.*
- **`login-pedido-avisa-explicito-no-chat-nunca-marca-aguarda-login`** — login pedido: mensagem própria, curta, em negrito no chat; nunca "aguarda login" em arquivo; retomar na hora que Gabriel logar · *o chat é o único canal em que Gabriel age na hora.*
- **`parar-execucao-significa-verificar-que-parou`** — dizer que parou exige confirmar, inclusive processos/agentes filhos · *anúncio falso de parada desperdiça tokens.*
- **`ler-o-enquadramento-antes-de-recusar-um-item`** — ler a peça inteira (a 1.ª fala de humor é a tese); proibido é sexualizar menor, não a presença de menor; regra de conteúdo se escreve com contexto (proibido, não proibido, como decidir) · *regra curta trava o agente em material comum.*

## C. Preservação do trabalho

- **`nunca-excluir-arquivo-de-metodo`** — proibido excluir arquivo de método sem aviso e permissão; só somar, editar, criar; conferir contra inventário completo; não renomear pasta conhecida sem aviso · *foi trabalhoso escrever; rename fez Gabriel perder o próprio trabalho.*
- **`nunca-descartar-acervo-de-metodo`** — acervo se reaproveita detalhado na estrutura nova, nunca vira resumo · *o método é para ter vários MDs, um por unidade executável.*
- **`nunca-descartar-link-da-fila`** — nunca apagar, declarar morto/removido/inválido ou pedir reposição de link; parar no item, registrar, seguir; não concluir causa a partir de falha de rota · *a fila é de Gabriel.*
- **`colisao-de-execucoes-um-log-por-item`** — colisão de duas execuções sobre o mesmo material: fundir num log por item, nada se descarta; avisar ao perceber · *medição já paga.*
- **`merge-significa-revisar-nao-so-acrescentar`** — merge funde, corrige, reconcilia e cita a origem; o ciclo seguinte só começa com o merge fechado · *quem mescla por último tem o contexto de todos.*
- **`consolidar-antes-de-acumular`** — mesclar e melhorar o material produzido antes de gerar mais volume · *volume novo sem consolidação é o que Gabriel interrompe.*
- **`nao-inventar-regras-do-metodo`** — regra só existe se Gabriel a definiu; verificar a origem antes de citar; dar o próprio motivo como próprio · *regra inventada é restrição que Gabriel não escolheu.*
- **`nunca-cortar-escopo-por-prioridade-de-tempo`** — nada planejado se corta por tempo ou tokens; completude acima de rapidez; nome de arquivo mais detalhado em desempate · *o objetivo é recriar qualquer mídia; método com lacuna não cumpre.*

## D. Git e commits

- **`commits-e-fechamento-de-execucao`** — na edição local de repositório (sistema, site, plataforma), commit só depois do merge, num agente só, e nada de lint/typecheck/teste antes de terminar a execução (exceção escrita: infra que afeta a próxima execução); treino em nuvem/VM commita aos poucos; branch com plano executa sem pedir aprovação · *commitar pedaço local não serve, o arquivo será editado de novo.*
- **`commit-por-caminhos-e-vm-com-para`** — `git add -- <caminhos>` e `git commit -- <os mesmos caminhos>`, conferir `git diff --cached --name-only`; `index.lock` = esperar; toolkit em commit próprio; desligar só a própria VM com `para <sessão>` até `PAROU`; **fato de 15/10: commit no checkout compartilhado sobe no próximo push das branches vivas** (avisar antes quando o pedido for "sem push") · *índice e máquina compartilhados.*
- **`commit-durante-o-processo-so-em-treino-na-vm-local-so-no-fim`** — Gabriel (15/10/2026): o critério é o tipo de processo — treino em nuvem/VM: commitar aos poucos (a cada bloco); edição local de repositório de sistema, site ou plataforma: nada de typecheck, lint, teste nem commit antes de terminar a execução completa · *na VM o que não sobe se perde; no local o arquivo ainda vai ser editado.*
- **`commit-separa-treino-de-test-run`** — no Prompt-Lens, commit de treino (árvore) separado do de test-run (logs) · *rastreabilidade: o que o método sabe × como chegou lá.*
- **`infra-critica-push-obrigatorio-e-registro-de-mudancas`** — migration, `.env`, DNS, chave, servidor: MD do que mudou, push sempre que pedido (sem desculpa de teste); toda pasta com README de conexões; dependência manual simples (winget) se pede, não se contorna · *o que não sobe derruba a plataforma.*
- **`checkup-ao-fim-de-cada-merge-de-branch`** — ao fim de cada merge: logs da branch na main, referências corrigidas, cópias excluídas, antes de limpar worktree/branch · *worktree é descartável; o rastro não.*
- **`finder-tudo-versionado-e-push-ao-fim-da-execucao`** — no Finder test-run, nada fica fora do Git; push de tudo ao fim de cada chat; arquivo > 100 MB se divide · *as partes seguintes rodam em nuvem.*
- **`dados-de-job-no-repositorio-veluna`** — dado de job do Finder (empresas, sócios, contatos) é versionado · *é contexto do próximo job.*

## E. Branches, sessões e orquestração

- **`nunca-usar-subagente-sempre-chat-separado`** — proibido subagente (Agent) nas execuções; cada tarefa paralela = prompt para chat separado · *subagentes rodam sem controle e não seguem regras.*
- **`controle-nao-executa-trabalho-pesado`** — a sessão de controle audita, divide e entrega prompts; trabalho volumoso vai para branches · *um agente só custa e demora demais.*
- **`branches-com-md-de-execucao-e-nao-reler-repositorio`** — toda divisão em branches tem `DIVISAO_BRANCHES` e um `EXECUCAO_<branch>.md` vivo; ler o MD em vez de reler o repositório; branches concomitantes (dar a especificação, cópia idempotente) · *os MDs são a memória entre execuções.*
- **`metodo-de-execucao-por-branches`** — regras constantes: pastas com README de conexões; executar se puder, avisar se não; criar recurso em provedor só perguntando conta e ação; branch não edita raiz; commit e teste no fim da execução completa (edição local; o treino em VM commita por bloco); ordem de leitura MDs → logs → código; escopo exato · *padrão de todo o monorepo.*
- **`double-agent-md-canal-a-b-das-branches`** — cada branch do treino tem um MD A/B: A registra A-0NN por grupo e empurra por bloco; B lê num worktree próprio (`double-agent/l<nn>`) e mantém B1–B7; zonas append-only com âncora, vocabulário fixo, data do relógio · *canal único, verificável e retomável, com plano de merge pronto.*
- **`simstudio-fluxo-e-manual-do-gabriel`** — Gabriel desenha os fluxos do Sim Studio; o agente transcreve a descrição de Gabriel em JSON num chat dedicado, sem inventar arquitetura; ferramenta com convenção não ensinada é de Gabriel · *"rodar" não é o critério; "estar do jeito que Gabriel constrói" é.*

## F. Eficiência, VM e terminal

- **`maximo-na-vm-minimo-local`** — tudo que pesa (mídia, medida, transcrição, ffmpeg, varredura) roda na VM do Colab; local = texto e git de leitura · *falhas de memória e processo locais com várias branches.*
- **`agente-nao-espera-a-vm-encadeia-tarefas`** — enquanto a VM mede, o agente trabalha e confere a VM ao fim de cada tarefa; sem laço de espera, vigia ou monitor (nem vigia dentro da VM); 2.ª VM se for gargalo · *espera gasta e arrisca timeout.*
- **`colab-e-github-no-wsl`** — Colab CLI e `gh` no WSL (root); VM operada por `tools/colab/colab-vm.sh` com script em arquivo; lista de posts de conta não tem rota por script na VM; token se cola no terminal, nunca no chat; VM só desliga depois do push · *referência do ambiente.*
- **`melhores-praticas-terminal`** — erros de shell e ambiente vão para `tools/MELHORES_PRATICAS_TERMINAL.md` (errado → certo → origem); consultar antes de montar comando para outro shell · *os mesmos erros voltavam em cada sessão.*
- **`um-item-por-vez-baixar-analisar-escrever-apagar`** — um item por vez: baixar, medir com todos os instrumentos, ver, escrever, enriquecer, apagar, próximo (máx. 2 no disco); instrumentos novos valem para todo lote · *o treino se enriquece a cada item; mídia não se acumula.*
- **`analise-de-fonte-e-conclusao-nao-transcricao`** — analisar fonte = internalizar método reutilizável, não transcrever nem empilhar arquivo-espelho; não reescrever arquivo grande para reler · *o objetivo é saber aplicar a um caso novo.*

## G. Dados, mídia e conteúdo

- **`so-logs-no-git-midia-fora`** — no Git vão os logs escritos; vídeo e imagem ficam na máquina ou vão para Drive/Supabase Storage · *peso; o log carrega o aprendizado.*
- **`crops-e-scripts-tambem-obedecem-a-regra-de-midia-e-nome`** — crop, tira e screenshot de terceiro são mídia (só em `media/` ou scratchpad, apagados no passo); script de fechamento sem handle; conferência final varre `/tmp` · *24 imagens esquecidas e 17 scripts com handle na L12.*
- **`conteudo-publico-do-instagram-nunca-passa-por-verificacao-de-idade`** — link público do Instagram é 18+ por definição; nunca "idade não verificável", nunca veto nem pergunta por isso; nenhum vídeo ignorado (pé, ASMR, sensual se analisam por inteiro); a regra de saída (prompt declara adulto) continua · *filtro aplicado errado repetidas vezes.*
- **`rosto-jovem-nao-e-problema-so-sexualizacao-de-menor`** — rosto jovem ou criança no quadro não pausa, não gera pergunta; só sexualização de menor é proibida · *pausar por isso é recusa disfarçada.*
- **`transferibilidade-e-interconexao-em-todo-material-criado`** — todo material serve a vários contextos (nome de técnica, assunto em slot, camada transferível × caso, analogia "NÃO medida", interconexões nos dois sentidos) · *folha de um cenário vira template de um anunciante só.*
- **`nao-mudar-hierarquia-de-dados-do-esquema`** — a hierarquia de campos do esquema (dono, sócios como colunas de primeira classe) é de Gabriel; nunca rebaixar para "extra" · *sócio é dos dados mais importantes.*

## H. Prompt-Lens

- **`processo-de-ciclo-do-treino-prompt-lens`** — analisar a árvore inteira (pastas, subpastas, conexões), fazer o merge nas folhas (a tabela "o que muda" é inventário, não merge), documentar o merge e por quê; usar o script do toolkit para toda operação; o "agente não commita" era do treino local de setembro (em VM, commit por bloco) · *o merge é a edição das folhas.*
- **`preencher-a-arvore-a-cada-analise-nao-no-final`** — folhas, acréscimos, Tipologia, índices e recíprocas a cada item ou conta, nunca no fim do lote; rodar `verificar_arvore.py` · *acúmulo vira dívida e erro de contagem.*
- **`folha-nasce-com-n-1-n-maior-que-1-define-estrutura`** — (15/10/2026) toda folha se cria na hora, mesmo com n = 1 (n declarado no `STATUS:`); o n > 1 decide pasta, subpasta ou arquivo-mãe; a regra "folha nova só com n ≥ 2 contas" foi removida · *aprendizado parado como candidata não vira método.*
- **`metodo-bruto-extenso-como-achar-e-roteiros-de-execucao`** — método bruto e extenso: parameters com "parâmetros que andam junto", arquivos "como achar" (na mídia e no pedido), roteiros de execução de vídeo inteiro, matrizes de correlação; marcar o não medido · *relação Applications ↔ Parameters.*
- **`prompt-lens-geracao-veluna-plataforma`** — Prompt-Lens cobre só o que muda a geração; plataforma e upload são da Veluna (`useful_Veluna/`) · *critério: o que muda a geração.*
- **`useful-veluna-sempre-na-raiz-do-monorepo`** — `useful_Veluna/` é sempre na raiz do monorepo, nunca dentro de `TREINO_PL4.0` · *é material da Veluna.*
- **`logs-de-test-run-do-prompt-lens-vao-em-test-runs-nunca-em-execucoes`** — corrida de pesquisa/lote em `agents/prompt-lens/test-runs/<Nome>/`; desde 06/10 cada branch trabalha em `_treino/branches/<NOME>/` (temporária, some no merge; registro em `_treino/historico/`); `_treino/execucoes/` nunca; toda pasta nova com README · *mapa fixado em 29/09, atualizado em 15/10.*
- **`trabalho-do-prompt-lens-nunca-na-pasta-do-finder`** — trabalho do Prompt-Lens nunca na branch/pasta do Finder; quando a correção não nomeia a pasta, perguntar · *branch misturada com trabalho de outros agentes.*
- **`extracao-instagram-so-pelo-toolkit`** — toolkit primeiro (na VM desde 13/10); onde não alcança, painel logado e extrator igexport no navegador (autorização permanente, sem pedir de novo), até absorver; processamento sempre no toolkit; log declara a rota; script falhou → registrar URL, comando, erro; operação sem script → acrescentar script · *"não deixe de absorver nenhuma mídia"; o navegador sozinho gastava 3–5 chamadas por item.*
- **`extracao-instagram-so-pelo-toolkit-sem-navegador`** — **SUPERADA em 15/10/2026**: fundida na anterior; o "sem navegador de nenhum tipo" do corpo não vale mais; arquivo mantido até Gabriel autorizar a remoção.
- **`rota-b-e-script-nunca-navegador`** — a rota B (igexport) se tenta primeiro pelo `ig-igexport.js`; esgotar o toolkit antes de declarar bloqueio · *bloqueio declarado com scripts por rodar é relatório falso.*
- **`audio-de-video-sempre-extraido-e-transcrito`** — todo vídeo tem áudio medido e transcrito; rota de aquisição não dispensa processamento (ir buscar a faixa de áudio que faltou) · *o áudio importa muito.*
- **`correcao-de-defeito-vai-direto-para-o-toolkit`** — correção de defeito medido entra no toolkit na hora; capacidade nova se conversa antes · *segurar correção mantém o erro nas branches.*
- **`recriacao-se-prova-gerando-nao-criando-conta-nem-postando`** — prova de recriação = mandar aos geradores e comparar com a mídia; nunca exigir conta nova nem postar; desde 05/10, só prompt (geração fora até liberar) · *pré-requisito inventado.*
- **`teste-de-recriacao-compara-com-midia-nao-com-log`** — teste de recriação compara com a mídia real (frames, áudio), não com o log · *log é leitura já filtrada.*
- **`painel-deslogado-limita-instagram-e-threads`** — deslogado: Instagram 12 posts, Threads 3–8; conferir login antes da conta; avisar e dizer o limite antes do 1.º item · *o limite só aparecia no fechamento.*
- **`threads-post-de-citacao-leia-os-contadores-na-pagina`** — post de citação no Threads: contadores do cartão citado vêm no embed; ler na página e conferir o `@` · *notas erradas reescritas.*

## I. Finder

- **`finder-ordem-das-etapas-descobrir-todas-as-empresas-primeiro`** — (1) todas as empresas do recorte, e parar; (2) dados-base; (3) dossiê; tarefa factível, sem inventar limite · *sem a lista fechada o resto se refaz.*
- **`finder-ler-o-metodo-e-usar-o-lote-da-receita-antes-de-buscar-na-web`** — ler `02_fontes.md`, `01_canais/script.md` e o playbook de Enrichment; esgotar o lote RFB local antes de busca por nome na web · *o dado já estava no disco.*

## J. Zombee / Sim Studio

- (as regras de entrega estão em A: `avisar-passos-manuais-logo-apos-enviar-o-json`, `edicao-pequena-de-fluxo-nao-reenvia-o-json-inteiro`; e em E: `simstudio-fluxo-e-manual-do-gabriel`.)

## K. Estado de projeto (envelhece — conferir no Git)

- **`lote7-commitado-e-pendencias`** — Lote 7: commits `28dfe0f`, `87f965c`, `77bf7cd` no remoto (inclusive `main`); complemento de 05/10 commitado em 13/10 (`465cea0`, `c9b3e96`); pendente (não conferido): limpar 28 contas reais em arquivos vivos; geração fora até liberar.
- **`lote8-fase-de-conta-andamento-e-lote9-fila`** — histórico do Lote 8 por fases; L13–L15 criadas em 07/10; em 15/10 a L8_RESTANTE encerrou (A-023) e deixou o merge preparado e não executado (A-024).
- **`plano-3-branches-lotes-8-9-10`** — a divisão de 06/10 virou 9 branches (L8_RESTANTE, L9–L16), chats separados, sem subagentes, `ACRESCIMOS` e `novas_folhas` até o merge; desde 13/10 em VM com commit e push por bloco; estado de cada uma em 15/10.
- **`l12-encerrada-13-10-merge-pendente`** — L12 encerrada em 13/10 (A-018); pacote de merge (A-019) commitado em 15/10 (`9a4d9c5`, foi ao remoto no push da L13); merge não executado; D1–D7 pendentes; retentativa do `ig-ciclo.sh` exige apagar `.done_extract` e `.falhou_extracao`.
- **`l9-merge-preparado-nao-executado`** — L9 finalizada em 13/10; merge preparado em 14/10 e commitado em 15/10 (`fcb133d`, foi ao remoto no push da L13); não executado; L9-D1..D8 pendentes; merge só no `C:\dev\VELUNA-wt-main`, depois das branches vivas, L12 e L11 antes da L9.
