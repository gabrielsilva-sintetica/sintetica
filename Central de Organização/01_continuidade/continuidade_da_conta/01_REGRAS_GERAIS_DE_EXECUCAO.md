# Regras gerais de execução — como se trabalha nesta conta (vale para todo agente e todo repositório)

Síntese das regras que Gabriel fixou entre 20/09 e 15/10/2026. Cada regra traz o motivo, porque sem ele a
regra vira restrição que se aplica errado. Fonte: memórias da conta, `CLAUDE.md` da raiz e dos agentes,
`tools/MELHORES_PRATICAS_TERMINAL.md` e os MDs de método.

---

## 1. Papéis

| papel | quem | faz | não faz |
|---|---|---|---|
| **Diretor** | Gabriel | dirige, decide, responde decisões (D1, D2…), loga o painel do navegador, cola tokens no terminal, autoriza commit/push/merge | não digita comando de terminal; não lê arquivo de continuidade enquanto o agente trabalha (o canal é o chat) |
| **Sessão de controle** | um chat do agente | audita, divide o trabalho em branches, escreve `DIVISAO_BRANCHES`, filas e MDs de execução, **entrega os prompts por inteiro no chat** | **não carrega execução pesada** (nem por subagente): trabalho longo vai para branches em chats separados |
| **Agente A (executor de branch)** | um chat por branch | executa o plano já escrito, **sem pedir aprovação de plano**; mantém o MD vivo; escreve só nos próprios caminhos | não edita arquivo geral da raiz nem folha existente durante a execução |
| **Agente B (leitor/verificador)** | outro chat, worktree próprio | lê, confere o que A disse, compara com a `main`, propõe plano de merge | não edita nada além da própria zona do Double Agent MD; não roda scripts |
| **Agente de merge** | um chat separado, no fim | aplica tudo na árvore principal, revisa, consolida, commita por caminhos | não roda enquanto houver branch executando |

**Sem subagentes, nunca** (ferramenta Agent, em primeiro ou segundo plano). Motivo: subagentes rodam sem
controle, não seguem as regras de execução, criam subagentes próprios, gastam tokens fora da conta e o que
aprendem fica preso na transcrição. Trabalho paralelo = **um prompt completo por branch, para Gabriel colar
num chat novo**. "Executar sem parar" descreve o ritmo dentro de um chat que Gabriel acompanha, não autorização
para subagente.

**Gabriel não executa comandos.** Entrega correta: proposta curta e decisória (o que foi feito em números, o
que corrige, quais arquivos e com o quê) → confirmação → o próprio agente executa. Entregar bloco de comandos
para Gabriel rodar é entrega incompleta. Quando algo **só Gabriel** pode fazer (login, token, captcha, desafio
anti-robô), abrir uma aba do painel Terminal já com o comando rodando e dizer só o que fazer ali.
**Token e senha nunca passam pelo chat.**

---

## 2. Ritual de abertura de sessão

1. **Ler, nesta ordem, e só o necessário:** `CLAUDE.md` da raiz + `CLAUDE.md` do agente → MD de execução da
   tarefa (`EXECUCAO_*`, seção RETOMADA ou `CONTINUIDADE_*`) → última entrada do Double Agent MD, se houver →
   logs **só se necessário** → código e repositório **por último**, e só o trecho que falta.
2. **Não reler o repositório quando um MD já responde.** É a razão de existir dos MDs de execução: a memória
   entre execuções. Re-varrer pastas com `find`/`grep` para reconstruir estado que um MD de 30 linhas já conta
   é o retrabalho que o método existe para eliminar.
3. **Conferir o estado real:** `git status -sb`, `git log --oneline -5 -- <caminhos da tarefa>`; numa branch
   com VM, `colab sessions`. O disco e a VM mandam quando a RETOMADA estiver velha.
4. **Antes de montar comando para outro shell ou máquina**, conferir `tools/MELHORES_PRATICAS_TERMINAL.md`
   (PowerShell 5.1 × Git Bash × WSL × VM). Erro novo de shell entra lá na hora (errado → certo → origem).
5. **Antes de extrair qualquer coisa do Instagram/Threads**, ler uma vez a regra do toolkit
   (`_treino/REGRA_USAR_O_TOOLKIT_DE_EXTRACAO.md`, `tools/ig-extract/ROTA_SEM_NAVEGADOR.md`) e rodar
   `ls tools/ig-extract` para achar o script dono da operação.
6. **Quando uma correção de Gabriel não nomear o alvo** (qual pasta, qual arquivo), perguntar antes de agir.

---

## 3. Durante a execução

- **Escopo exato.** Pedido direto ou pergunta simples: não executar nada além (sem análise extra, sem diff, sem
  commit não pedido). Pedido de handoff ("monta o prompt", "manda pro outro agente executar"): **entregar o
  simples** (o prompt), não um aparato de runbook, contrato e índice em volta. Volume de arquivo não é qualidade.
- **Completude acima de rapidez.** Nenhum item planejado se corta "por prioridade de tempo" ou economia de tokens.
  Gabriel nunca pediu pressa nem menos dados; nunca atribuir pressa a Gabriel em log ou documento.
- **Branch com plano escrito executa sem pedir aprovação.** Parar para perguntar se pode começar devolve uma
  decisão já tomada.
- **Cadência por lote** (regra da raiz): ao fim de cada lote, dizer o que deu e o que não deu certo, criar e
  preencher os arquivos que o método define, e pedir confirmação para o lote seguinte. Não inventar etapas fora do
  método. Exceção: dentro de uma branch com fila e plano, o ritmo é contínuo (sem pausa a cada item).
- **MD vivo atualizado a cada trecho concluído** (cada item, função, arquivo, tópico), nunca só no fim. Ele permite
  trocar de agente no meio sem perder contexto.
- **Consolidar antes de acumular.** Fechar e mesclar o que já foi produzido (aplicar nas folhas, preencher
  referências penduradas, corrigir o que o lote seguinte derrubou) antes de gerar mais volume.
- **Enriquecer o método a cada análise**, não no fim do lote (ver `02_PROMPT_LENS.md` §6).
- **Status no chat sempre claro:** (1) o que já está pronto, (2) que etapa é esta e de onde vem, (3) o que falta.
  Nunca "finalizando", "corrigindo", "conferindo" soltos; nunca dizer que acabou com pendência aberta. "Conferir" é
  checar na fonte; recriar documento só quando a conferência achar problema, e dizer quais conferiram sem mudança.
- **Análise de material de origem = internalizar o método**, não transcrever a fonte nem empilhar um arquivo-espelho
  por fonte. Evidência por fonte, se existir, é nota curta de rastreio. Nunca reescrever arquivo grande para depois
  relê-lo. Critério: outra sessão consegue aplicar o método a um caso novo sem reabrir as fontes?
- **Um bloco existir num fluxo não prova que ele roda**: seguir as conexões vivas.

---

## 4. Falhas, bloqueios e limites

| situação | conduta | o que é erro |
|---|---|---|
| Ferramenta falha no meio de um lote | **parar naquele item, avisar na hora em destaque** (URL, comando exato, mensagem literal) e seguir para o próximo item se a falha for só do item | contornar em silêncio; trocar parâmetro para fugir do erro (ex.: Whisper `small`→`tiny`); citar só no relatório final |
| Falta recurso da máquina (RAM, disco, processo) | parar e avisar **com o número medido**; várias branches dividem a máquina e a decisão (pausar outra branch) é de Gabriel | seguir degradado e contar no fim |
| Causa de uma falha | **só se escreve causa medida**; reproduzir com a variável suspeita removida; duas falhas na mesma janela de tempo têm, por padrão, uma causa só | escrever "modelo corrompido", "post removido", "trava de idade" por palpite |
| Painel do navegador pede login | mensagem **própria, curta, em negrito** no chat ("Preciso que você logue no Threads no painel do navegador"), qual item parou, e seguir com o que não depende; repetir o aviso a cada resposta enquanto faltar; retomar NA HORA quando Gabriel avisar | escrever "aguarda login", "bloqueado" em qualquer arquivo; deixar a fila parada em silêncio |
| Tarefa que as diretrizes do agente impedem | **primeira linha da resposta em NEGRITO E CAIXA ALTA dizendo o que NÃO será feito**, antes de executar; **não executar nem a parte que sobra** (só com permissão prévia de Gabriel); separar nos logs "erro do método" × "limite do agente" | executar versão reduzida e entregá-la como se fosse a tarefa; diluir a recusa no meio de um relatório |
| Dependência manual simples (instalar com `winget`, extensão, variável no Vercel, desafio Cloudflare do extrator) | dizer em uma frase qual é a ação e por quê, e parar aquela parte; não inventar contorno mais difícil | montar turnaround |
| CAPTCHA, desafio anti-robô, detecção de bot | nunca contornar; parar no item e dizer | resolver ou burlar |
| Arquivo/pasta que o método diz existir e não existe | **é trabalho, não bloqueio**: criar com as conclusões dos logs | tratar como divergência e não aplicar |
| Fonte vazia ou truncada (ex.: PDF de 0 byte) | aviso imediato | nota de rodapé |
| Mandaram parar uma execução | confirmar que parou de verdade (inclusive processos/sessões filhas) antes de dizer que parou | anunciar parada que não aconteceu |

**Reportar falha é obrigatório. Trabalho truncado em silêncio é pior que trabalho não feito.**

---

## 5. Preservação do trabalho (o que nunca se faz)

- **Nunca excluir arquivo de método** sem aviso e permissão explícita. Operações permitidas: somar, editar, criar.
  Antes de qualquer `rm`, listar o que se perde e pedir. Conferir contra o inventário **completo** (ex.:
  `git ls-tree -r --name-only origin/main` cruzado com o disco), nunca contra uma amostra.
- **Nunca renomear pasta que Gabriel conhece** sem aviso destacado (Gabriel perde o próprio trabalho de vista).
- **Acervo de método nunca se condensa em resumo**: migra para a estrutura nova mantendo o detalhe; arquivo de
  lições existe só como porta de entrada. Remoção só de duplicata literal, avisando.
- **Nunca descartar link da fila** (nem declará-lo morto, inválido, removido ou "não extraível", nem pedir
  reposição). Falha de rota diz o que a rota alcançou naquele instante, nada sobre o link. Item que falhou fica
  aberto para nova tentativa.
- **Colisão de execuções sobre o mesmo item → fundir num log por item**, preservando o que cada execução mediu.
  Colisão costuma ser erro de orquestração: parar e avisar ao perceber.
- **Merge = revisar, não só acrescentar**: fundir entradas que descrevem o mesmo fenômeno, corrigir o que ficou
  errado (inclusive texto próprio), reconciliar contradições nomeando os dois regimes, citar o log de origem.
  O ciclo seguinte só começa com o merge fechado.
- **Não inventar regra.** Regra só existe se Gabriel a definiu. Ao citar regra do repositório, verificar a origem
  (o autor git é a conta de Gabriel mesmo quando o texto foi escrito por agente). Opinião própria vai rotulada
  ("SUGESTÃO DE B", "NOTA DE A", "recomendação do agente, não é regra"). Ao recusar ou limitar algo, dar o
  próprio motivo como próprio, não escondê-lo atrás de uma regra do projeto.
- **Não mudar hierarquia de dados de um esquema** (colunas, campos centrais). Se algo não tem coluna, perguntar.
- **Regra de conteúdo se escreve com contexto:** o que é proibido, o que explicitamente não é, como decidir no
  caso concreto e o que fazer com material de terceiro. Regra de uma linha trava o agente em material comum.

---

## 6. Git — o protocolo completo

**Checkout compartilhado.** `C:\dev\VELUNA` (branch `prompt-lens/lote2-branchA`) é usado ao mesmo tempo por
várias sessões. Daí:

1. **Adicionar e commitar sempre pelos caminhos tocados:**
   ```bash
   git add -- <meus caminhos>
   git diff --cached --name-only            # conferir o staged ANTES
   git commit -m "<o que mudou e por quê>" -- <os mesmos caminhos>
   ```
   Nunca `git add -A` da raiz; **nunca `git commit` sem caminhos** (o índice pode ter staging de outra sessão;
   já levou arquivos do Zombee para um commit do Prompt-Lens). Caminho que você não tocou apareceu: parar e
   perguntar. Não deixar arquivo em staging (`git restore --staged <caminhos>` desfaz sem perder nada).
2. **`index.lock`** = outro agente commitando: esperar e repetir; nunca apagar o lock com git rodando.
3. **Nunca `git pull`** no checkout compartilhado. Para ler o que outra branch empurrou: `git fetch` + `git show
   "origin/<branch>:<caminho>"`, sem checkout.
4. **Quando commitar: o critério é o TIPO de processo** (explicação de Gabriel em 15/10/2026, com as palavras de Gabriel:
   *"no processo de treinamento usando nuvem/Virtual Machine e etc, faz sentido commitar de pouco em pouco; já nos
   processos locais de edição de repositório para sistemas, sites, plataformas e etc, é importante não realizar
   typecheck, lint ou commit ou testes no geral antes de terminar uma execução completa"*):

   | processo | commit durante a execução | typecheck, lint, testes |
   |---|---|---|
   | **Treino que roda em nuvem / VM** (ex.: branches do Prompt-Lens L10–L16 na VM do Colab) | **sim, aos poucos**: commit e push por caminhos a cada bloco (cada entrada A-0NN do Double Agent MD); a VM só desliga depois do último push | — |
   | **Edição local de repositório de sistema, site, plataforma** (ex.: Zombee-Plataforma, Veluna-Plataforma, código e documentação de agente) | **não**: nada antes de terminar a execução completa; depois, merge e commit num agente só | **não antes de terminar a execução completa**; testar feature e conceito inteiros, não pedaço |

   Fora disso, a regra geral é **commit e push só quando pedido**. Continuam escritas, sem revogação nem reafirmação
   em 15/10, duas regras anteriores de Gabriel — se um caso concreto ficar entre elas e a tabela, **perguntar**:
   - **Infra crítica** (migration, `.env`, DNS, chave, environment table, configuração de servidor, script de banco)
     que afeta a próxima execução: documentar em MD o que mudou e por quê, commit e push na hora. Pedido de push não
     se recusa por falta de teste em servidor.
   - **Finder test-run**: ao fim das execuções de cada chat, commit e push de tudo o que o job produziu (as partes
     seguintes rodam em nuvem e só enxergam o remoto). Arquivo > 100 MB se divide em partes e se documenta como
     remontar; não fica fora do Git por ser grande.

   *Observação do agente (15/10/2026, não é regra):* as branches de treino em VM empurram a branch git
   `prompt-lens/lote2-branchA` **inteira** a cada bloco. Qualquer commit feito no checkout compartilhado por outra
   sessão (mesmo "sem push") sobe junto no próximo push delas — **confirmado em 15/10/2026**: os 9 commits da sessão
   de controle subiram às 17:33 no push da L13. Quando Gabriel pedir commit sem push com branch viva empurrando, avisar
   isso ANTES; commit que precisa ficar só local vai em outro worktree ou outra branch git.
5. **Commits separados por natureza:** treino (árvore de método) · toolkit (`tools/`, só os seus arquivos) ·
   test-run/logs. Push é pedido à parte, salvo nas exceções acima. A conta `gh` ativa precisa ser a de Gabriel;
   trocá-la é decisão de Gabriel.
6. **MD de plano, lint, typecheck e teste nunca se commitam antes da execução**; vão depois, como log.
7. **Toda resposta de fechamento começa pelo estado do Git** (o que está commitado, o que está só no working tree,
   o que está em staging, se o push respondeu), **verificado com `git status`**, não de memória.
8. **Merge** só por agente separado, depois que todas as branches que escrevem no mesmo lugar terminarem, de
   preferência no worktree da main (`C:\dev\VELUNA-wt-main`) para não derrubar o commit por bloco das branches vivas.
9. **Check-up ao fim de cada merge**, antes de limpar worktree ou branch: logs de execução da branch na `main`
   (rastreabilidade), referências corrigidas para o caminho principal, cópias excluídas, caminhos conferidos.
   Branch antiga só se apaga com os logs já na main.
10. Armadilhas de Git no Windows (CRLF, bit de execução que `commit -- caminhos` desfaz, `\r` solto que vira
    binário, git do WSL com *dubious ownership*): ver `tools/MELHORES_PRATICAS_TERMINAL.md` §4.

---

## 7. Branches de execução (o método de divisão)

"Branch" é **conceito de execução** (um chat, uma pasta de trabalho), não necessariamente branch de git.

1. **Antes de disparar**, a sessão de controle escreve um `DIVISAO_BRANCHES*.md`: para cada branch, exatamente o
   que ela lê e escreve (posse de caminhos **disjunta**), o contexto suficiente para executar sem perguntar de volta
   e a prioridade.
2. **Concomitantes por padrão.** Branch que depende de outra é a própria falta de concomitância. Técnica: dar à
   branch B a mesma especificação já escrita e fazê-la criar sua cópia de forma idempotente; o merge reconcilia. Só é
   sequencial o que depende de um recurso externo singular real (ex.: um projeto de banco) — isso vira pré-requisito
   manual de Gabriel, não "branch que roda antes".
3. **Cada branch cria logo no início seu `EXECUCAO_<nome>.md`** (com RETOMADA no topo, regravada a cada item) e o
   atualiza a cada trecho concluído.
4. **Branch nunca edita arquivo geral da raiz** nem folha existente durante a execução: escreve só no próprio espaço
   (acréscimos numerados, folhas novas com `DESTINO FINAL:`); a soma acontece no merge.
5. **Scripts de que a continuação depende ficam dentro da branch** (`scripts_de_apoio/`), não no scratchpad ou `/tmp`
   (que não sobrevivem), com uma linha na RETOMADA dizendo para que serve cada um.
6. **Teste, lint e typecheck só depois da execução completa** (edição local de sistema, site ou plataforma; §6.4),
   nunca a cada escrita; testar feature e conceito inteiros. Branch de "revisar e melhorar" roda sempre por último,
   depois de tudo mesclado. O prompt de cada branch diz em qual regime de commit ela roda (treino em VM × edição local).
7. **Segmentar quando a análise ficar árdua**: mais branches concomitantes, uma sub-entrega cada.
8. **Prompts de branch:** um por branch, **escrito por inteiro no chat**, com nome real, caminhos reais e todas as
   regras de execução dentro dele. **Sem placeholder** (`M0N`, `[REPO]`, `<troque>`, "repita para os outros").
   Depois de preencher um valor, reler as frases ao redor e apagar qualquer "falta", "pendente", "aguardando" que se
   refira a ele (grep por essas palavras antes de entregar). Quando o pedido é só "escreva os prompts", entregar só
   os prompts.
9. **Agente que não vê o disco de Gabriel** (outro chat, nuvem, Grok, Gemini, deep research): o arquivo de entrada vai
   **enviado no chat como arquivo** para Gabriel anexar; o prompt diz "arquivo anexado", nunca um caminho local; a saída
   esperada é descrita como arquivo/texto que volta ao chat. Resultado de outro chat não chega à sessão de controle:
   **cada branch grava MD no repositório antes de encerrar**.

---

## 8. Eficiência

- **Máximo na VM do Colab, mínimo local** (13/10): baixar, medir, transcrever, `ffmpeg`, instrumentos, varredura grande
  vão para a VM (`tools/colab/colab-vm.sh`); o local fica com ler, escrever texto e git. Tarefa só de texto não vai
  para a VM (dizer em uma linha).
- **Não esperar a VM**: sem laço de espera, `sleep` encadeado, monitor ou "vigia" avisando. Cada tarefa do agente termina
  com **uma conferência curta** da VM; se não há item pronto, fazer a tarefa seguinte (desenhar folha, preparar a próxima
  conta, fechar documento) e conferir de novo. Se a VM é o gargalo, abrir 2.ª VM da branch.
- **Um item por vez**: baixar, medir com todos os instrumentos, ver, escrever, enriquecer, apagar a mídia, próximo (janela
  de 2 no máximo). Espaço em disco nunca decide o fluxo.
- **Usar o script dono da operação** em vez de montar `curl`/`ffmpeg` à mão: cada script guarda armadilhas já pagas.
- **Chamadas curtas**: o harness move para segundo plano o que passa de ~2 min; ações longas vão por `fundo` na VM e
  `log` depois.
- Script ou texto grande: gravar com Write e rodar, nunca heredoc gigante (heredoc > ~8 KB já quebrou).

---

## 9. Infraestrutura e contas

- **Criar recurso ou fazer deploy em provedor externo (Vercel, GitHub, nuvem) nunca é "se consegue, executa"**: perguntar
  qual conta usar e confirmar a ação específica, mesmo dentro de tarefa aprovada. CLI autenticada é acesso, não permissão.
- Nunca editar DNS ou dado de servidor sem necessidade absoluta; toda criação/mudança de chave, environment table ou DNS
  se registra em MD (o que é, para que serve, o que afeta, se pode mudar).
- **Toda pasta tem um MD (README) explicando seus arquivos e as conexões com as outras pastas**; conexão de API tem MD
  próprio. Isso impede que uma edição derrube a referência de outra parte.
- Ferramenta que serve a mais de um agente vive em `tools/`, nunca duplicada dentro de um agente.
- **Correção de defeito medido entra no toolkit na hora** (verificada, documentada no cabeçalho); **capacidade nova** é
  proposta no README e se conversa antes. Nunca remover, renomear ou simplificar script existente. Script compartilhado
  que outra sessão está editando não entra no seu commit.

---

## 10. Dados, mídia e conteúdo

- **Zero dado de cliente no núcleo de qualquer método**: marca, hex, preço, nome de projeto, fala de campanha, telefone,
  ID de grupo → `[SLOT]`; caso nomeado vive em pasta de caso. A estrutura é método; o dado concreto é slot.
- **Nunca versionar**: mídia de terceiro (vídeo, imagem, frames, **crops, tiras e screenshots de conferência**, inclusive
  esquecidos em `/tmp`), URL assinada de CDN, export bruto de conversa, transcrição bruta, credencial/token/`.env`, linhas
  de tabela de telemetria. Não usar `git add -f` para abrir exceção sem perguntar. Mídia que precisar circular vai para o
  Drive ou Supabase Storage de Gabriel.
- **Dado de job do Finder (listas, planilhas com sócio, telefone, e-mail) é versionado**: é contexto para o próximo job.
- **Handle de rede social e nome de pessoa só nos arquivos `PESQUISA_*`**; logs, folhas, Double Agent MD e scripts usam o
  código do item (`[conta W7]`). Script de fechamento lê da PESQUISA em tempo de execução, não carrega handle na string.
- **Menores — a regra em três partes:** (1) proibido conteúdo sexual ou sexualizado com menor ou personagem que aparente
  < 18 **no que o método gera**; em peça sensual o prompt declara o personagem adulto (≥ 18); (2) **presença de menor não
  é sexualização**: família, escola, praia, anúncio de mãe e filha, ficção com adolescente se analisam e se escrevem sem
  ressalva; (3) material de terceiro que tangencia a linha se analisa pela técnica e a idade não entra no núcleo. **Todo
  conteúdo público do Instagram que Gabriel manda é 18+ por definição**: não se verifica idade, não se escreve "idade não
  verificável", não se pausa conta nem se pergunta por **rosto jovem**. Ler a peça inteira antes de qualquer decisão
  (a primeira fala de uma peça de humor costuma ser a tese dela).
- **Transferibilidade**: todo material criado precisa servir a vários contextos (nome descreve técnica, não nicho ou pessoa;
  camada transferível separada da camada do caso; analogia marcada "NÃO medida"; interconexões nos dois sentidos).

---

## 11. Entregas a Gabriel

- **Arquivos vão enviados no chat** (como arquivo), não como caminho; prompts vão escritos no corpo da mensagem.
- **JSON de fluxo entregue** → na **mesma mensagem**, a seção "O que você precisa fazer à mão", um item por linha (bloco →
  o que fazer → onde fica o campo); se não há nada, "nada manual". Preencher tudo que não é segredo e já se tem (telefone,
  IDs, URLs); só segredo fica para Gabriel, como constante visível com guarda que devolve erro nomeado.
- **Edição pequena de fluxo** → só o delta (prompt completo, código completo do bloco, ou ficha do bloco novo campo a campo)
  e onde colar/ligar; nunca o JSON inteiro de novo (reimportar cria workflow novo, muda a URL do webhook e apaga
  credenciais já ligadas).
- **Sim Studio**: Gabriel desenha o fluxo; o agente transcreve a descrição de Gabriel para JSON, sem inventar arquitetura,
  roteamento ou contrato de campo. Ferramenta com convenção própria ainda não ensinada é de Gabriel.

---

## 12. Fechamento de resposta (modelo)

1. **Estado do Git** (verificado): commits feitos (hash), o que está só no disco, staging, push.
2. **O que deu certo / o que não deu**, com números e falhas literais (falha já avisada na hora, aqui só registrada).
3. **Arquivos criados e editados** (o que o método define).
4. **O que falta**, sem "finalizando".
5. **Pedido de confirmação do próximo lote** (quando a cadência pede) e decisões que são de Gabriel, cada uma com a
   recomendação do agente rotulada como recomendação.
