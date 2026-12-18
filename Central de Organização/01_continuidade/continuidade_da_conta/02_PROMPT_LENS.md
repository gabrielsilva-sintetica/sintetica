# Prompt-Lens 4.0 — como se treina e se testa (método vigente em 15/10/2026)

```
agente:     agents/prompt-lens/ (README.md, CLAUDE.md)
árvore:     agents/prompt-lens/TREINO_PL4.0/  (PL_4.0_Parameters/, PL_4.0_Applications/, Recomendacoes_Aplicaveis/, _treino/)
registros:  agents/prompt-lens/test-runs/Lote<NN>/
toolkit:    tools/ig-extract/ (extração e medida)  ·  tools/colab/ (VM do Google Colab)  ·  tools/MELHORES_PRATICAS_TERMINAL.md
regime:     branches L8_RESTANTE, L9 a L16 (Lotes 8 a 16), cada uma num chat, com VM própria e canal A/B (Double Agent MD)
```

## 0. O que o Prompt-Lens é (e o que não é)

- Traduz ideia criativa ou link de referência em **peça de mídia executável**: prompt, parágrafo-padrão, JSON,
  ordem de execução. O objetivo do treino é **recriar qualquer mídia analisada** ou criar do zero a partir de um link
  de benchmarking ou de um texto descritivo.
- **Cobre só o que muda a geração** (enquadramento, luz, corte, texto, áudio, estrutura). O que a plataforma faz com
  o arquivo depois do upload (compressão, normalização, erro) é trilha da **Veluna** → `useful_Veluna/` **na raiz do
  monorepo** (nunca dentro de `TREINO_PL4.0/`). Hooks, copy, marketing e abordagem comercial também são da Veluna.
- O treino é executado **pelo próprio agente** (no chat da branch), não delegado a agente externo.

| Conteúdo | Destino |
|---|---|
| Como o pixel se comporta | `PL_4.0_Parameters/` (léxico em `00_lexico/`, famílias, "como achar") |
| Como a peça se monta, qual fluxo, ordem de execução | `PL_4.0_Applications/` (`00_bases/`, `02_still/`, `03_video/estilos|receitas/`, `05_design/`…) |
| O que dizer, para quem, quando, por quê | `useful_Veluna/` (raiz) |

## 1. Onde cada registro mora

| o quê | onde |
|---|---|
| Fila, plano e prefixos da branch | `_treino/branches/L<nn>/LINKS_L<nn>.md` |
| MD vivo da branch, com `## RETOMADA` no topo | `_treino/branches/L<nn>/EXECUCAO_L<nn>.md` (na L10 e L12: `CONTINUIDADE_*.md`) |
| Acréscimos às folhas existentes (numerados) | `_treino/branches/L<nn>/ACRESCIMOS_L<nn>.md` |
| Folhas novas e candidatas | `_treino/branches/L<nn>/novas_folhas/` (1.ª linha `DESTINO FINAL: ...`) |
| `useful_Veluna` da branch | `_treino/branches/L<nn>/useful_Veluna/` (vai para a raiz no merge) |
| Scripts necessários para continuar | `_treino/branches/L<nn>/scripts_de_apoio/` |
| Canal A/B | `_treino/branches/L<nn>/[Branch L<nn>] Double Agent MD - Read and Check.md` |
| Síntese da branch / pacote de merge | `CONCLUSIVO_L<nn>.md`, `MERGE_L<nn>.md` (+ `_PLANO`, `_ANEXOS`, `scripts_de_merge/`) |
| Notas dos links | `test-runs/Lote<nn>/EXECUCAO_lote<nn>.md` |
| Notas das contas (sem handle) | `test-runs/Lote<nn>/EXECUCAO_lote<nn>_contas.md` |
| **Único arquivo com handle** | `test-runs/Lote<nn>/PESQUISA_lote<nn>.md` (+ `PESQUISA_lote<nn>_fila.md`) |
| Mídia (ignorada pelo Git, apagada item a item) | `test-runs/Lote<nn>/media/` |
| Contrato das branches simultâneas | `_treino/DIVISAO_BRANCHES_Lotes_8_a_11.md` (cobre L8_RESTANTE a L15) e `_treino/DIVISAO_BRANCHES.md` |
| Notas de soma do controle para o merge | `_treino/NOTAS_PARA_O_MERGE_do_controle_Lotes_8_a_12.md` |
| O que nenhum merge pode destruir | `_treino/ALERTAS.md` |
| Runbook antigo (5 chamadas por link, armadilhas pagas) | `_treino/METODO_EXECUCAO.md` |
| Guia da VM e da retomada | `_treino/GUIA_VM_COLAB_WSL_E_RETOMADA.md` |

`_treino/execucoes/` **não existe e nunca se usa** (prompt antigo que mande gravar lá está desatualizado). A pasta
`_treino/branches/<nome>/` é temporária: nasce com a branch e some no merge; o registro permanente vai para
`_treino/historico/<nome>/`.

## 2. Abertura de um lote (o que a sessão de controle faz)

1. Receber os links de Gabriel; **tirar os parâmetros de compartilhamento** (`utm_source`, `igsh`, `img_index`…),
   deduplicar (repetidos contam 1 vez e se registram), e conferir com `git grep`/`grep -F` em todos os `PESQUISA_*`,
   filas e listas anteriores se o código ou a conta já foi visto (conta já varrida em outro lote = só o post do link).
   Quando o link traz `img_index=N`, registrar: analisar o carrossel inteiro e dizer o que o card N tem de particular.
2. Escrever `LINKS_L<nn>.md` (tabela com prefixo por item: `W1…W50` Instagram, `WT1…` Threads; posts da conta
   `W1a01…`; pseudo-itens `<cod>vNN` vídeo de carrossel misto, `<cod>kN` Threads), `PESQUISA_lote<nn>_fila.md` e
   `media/lista_links_bruta.txt` (ignorada pelo Git); acrescentar a linha da branch no `DIVISAO_BRANCHES`.
3. **Prompt da branch escrito por inteiro no chat** (todas as regras de execução dentro, caminhos reais, sem
   placeholder) e, à parte, o prompt do leitor B.
4. A regra de profundidade da branch vem de Gabriel e vai no prompt: Lotes 8 a 15 = **post do link + 20 posts da
   conta**; Lote 16 = **post do link + 5 posts da conta** (perfil sem post: só os posts da conta).

## 3. O ciclo de UM item (regra de 05/10/2026 em diante)

**Um item por vez: extrair → medir com todos os instrumentos → ver → escrever a nota → enriquecer o método naquele
momento → apagar a mídia → próximo.** Janela de 2 (o item em leitura + o seguinte em medição); nunca uma pilha.

### 3.1 Extração — a ordem fixada por Gabriel

1. **Toolkit primeiro, sempre que alcança:** `ig-urls.sh` → `yt-dlp`/`ig-fetch.sh` → rota B por script
   (`ig-igexport.js`, Playwright headless). Na VM: `ig-ciclo.sh` faz isso por lista.
2. **Painel do navegador logado** (o navegador embutido do app, com as sessões de Gabriel), **onde o toolkit não
   alcança** e **só para o que exige login**: grade/lista de posts da conta (1 chamada de JS por conta, nunca uma aba
   por vídeo), `og:description` (curtidas, comentários, data, legenda — funciona até deslogado), no Threads a lista
   (`__run3`) e as URLs de mídia (`__pull2`, ver `tools/ig-extract/ROTA_NAVEGADOR_LOGADO.md` §9).
3. **Extrator igexport no navegador**, onde também precisar.
4. Item só fica sem absorver depois das três rotas tentadas e cada falha registrada. **"Trava de idade" nunca é motivo
   para não absorver.** Desafio Cloudflare do extrator quem resolve é Gabriel (dizer em uma frase).
5. **A rota de aquisição não dispensa nenhum processamento**: tudo que veio pelo navegador passa por `ig-probe`,
   `ig-cuts`, `ig-static`, `ig-frames`, `ig-sheet`, `ig-textpos`, `ig-audio`, `ig-transcribe`, instrumentos. **O log
   declara a rota do item** (qual, por que o script não alcançou). Vídeo sem faixa de áudio: ir buscar a faixa
   (`audio_dashinit`, `yt-dlp -f ba`) em vez de escrever "nada se afirma sobre áudio".

### 3.2 Medição (na VM; ver §4)

- **Áudio de todo vídeo é medido e transcrito** (`ig-audio.sh` levanta hipótese; `ig-transcribe.py` decide).
- **Todos os instrumentos em toda análise**, de qualquer lote: `ig-medir.sh` (probe, frames, sheet, áudio, cortes,
  estático, transcrição) + `ig-instrumentos.py` (movimento, pele, timbre) e os demais do toolkit (`ig-ritmo`,
  `ig-tira`, `ig-entrada-texto`, `ig-tarja`, `ig-popin`, `ig-beat`, `ig-sfx`, `ig-grain`, `ig-matiz`, `ig-cuts-fala`…).
- **Regras de medida pagas** (lista viva em `Medida_de_Video.md` e nos acréscimos): corte ambíguo se decide por 8 quadros
  seguidos (corte = salto sem pose intermediária); "câmera na mão/fixa" só com `ig-movimento.py`; altura de texto só com
  instrumento; filtro citado no texto precisa de contagem de excluídos que se reconte; contar cards de carrossel pelo
  botão "Avançar"; varredura de corte por região supercontam falante que gesticula; `pele_frac` dá falso positivo em
  ilustração, papel creme, madeira clara e areia; "SEM FALA" só depois de conferir que o `_transcr_livre.txt` não tem
  `Traceback` e tem `idioma:`/`palavras:`; conferir `cards=` do contexto contra o mosaico em carrossel > 9 cards.
- **Lives (> 300 s) são ignoradas** e substituídas pelo post seguinte da grade (marcar `IGNORADO_LIVE`).

### 3.3 Nota e enriquecimento (na mesma volta, nunca acumulado para o fim)

1. **Nota do item** no `EXECUCAO_lote<nn>.md` (link) ou `_contas.md` (post da conta), com a cláusula **Minúcia**
   (protocolo de 07/10, `branches/L12/PROTOCOLO_MINUCIA_L12.md`): quadro, câmera (aparelho, sustentação, ângulo,
   distância, lente aparente), movimento de câmera, luz, pele (mate/brilho/especular), rosto e microexpressão, cabelo,
   corpo e mãos, tecido e adereço, texto (camada, altura %, fonte, caixa, entrada, duração), áudio (camadas, LUFS, batida,
   voz × música), montagem, arquivo, e **o dito só como ESTRUTURA** (ordem dos blocos, duração, onde cai a chamada; nunca
   as frases). Campo sem evidência fica fora. Linha `CLASSE | formato= | canal= | nicho= | texto= | aparelho= | angulo= |
   plano= | luz= | moldura= | audio=` com o vocabulário fixo do protocolo (alimenta o dataset de correlações).
2. **Acréscimo** numerado em `ACRESCIMOS_L<nn>.md`: folha-alvo (caminho relativo a `TREINO_PL4.0/`), texto a fundir em
   forma transferível, log de origem; contagens sempre como **DELTA** ("+1 conta, +3 peças").
3. **Folha nova SEMPRE, mesmo com n = 1 conta** (regra do diretor, 15/10/2026), em `novas_folhas/`, depois do teste de
   transferibilidade; `STATUS:` declara quantas contas a sustentam. **O n > 1 decide pasta, subpasta ou arquivo-mãe**, não
   se a folha existe. Contas da mesma rede de conteúdo podem contar como 1 nesse n: perguntar. *(A regra antiga "folha nova
   só com n ≥ 2 contas; com n = 1, PROPOSTA" foi removida em 15/10/2026; ver `agents/prompt-lens/CLAUDE.md`.)*
4. **"Como achar"**: como encontrar o parâmetro num vídeo/imagem (instrumento + comando exato do toolkit + leitura manual
   + valores medidos + erros de leitura conhecidos) e **como reconhecê-lo num pedido/prompt** (frases do pedido).
5. **Roteiro de execução** (application): a ordem de execução de um vídeo inteiro por estilo/formato percebido (geração
   de frames, transições, legendas e disposição, áudio música × voz × efeitos, cortes, câmera, expressões, membros,
   roupa e objeto, oleosidade da pele, cabelo) e o mesmo preciosismo para carrossel e estático.
6. **Parâmetros que andam junto**: cada folha cita, com caminho real, quais outras folhas melhoram o que ela propõe.
7. **Correlações**: matriz formato × aparelho × lente × ângulo × idade declarada × biotipo, a partir do dataset.
8. **Tipologia**: classe candidata pelo **NOME**, sem número (o merge numera); índices e **recíprocas nos dois sentidos**.
9. Rodar `_treino/verificacao/verificar_arvore.py caminhos|orfas` quando a árvore mudar.
10. **Soma da conta** (ao fechar a conta): bloco "Padrão da conta" (tabela do `ig-agregar.py`) + "O que muda no método",
    com as folhas que só a soma justifica.

### 3.4 Cabeçalho de toda folha

```
DESTINO FINAL: agents/prompt-lens/TREINO_PL4.0/<PL_4.0_Applications ou PL_4.0_Parameters>/<pasta>/<arquivo>.md   (só na branch)
herda de:    <folhas do léxico das quais depende>
sobrescreve: nada | <o que este nível muda e por quê>
usado por:   <quem consulta esta folha>
log origem:  <o log que justificou esta folha>
STATUS:      n = <contas> (informa; não decide se a folha existe)
```
Depois: quando usar / quando não · inputs · ordem de execução · parágrafo-padrão neutro com `[SLOT]` · JSON preenchido
(nunca `null`) · avoid · como achar · vira skill quando. **Comando verificável, não adjetivo** ("luz de janela lateral,
4200K, sombra sob o maxilar, poros visíveis", nunca "luz bonita"). Folha trata de **um aspecto só** e não tem limite de
tamanho; quando acumula variantes demais, vira índice + pasta. Pasta só nasce quando um log a justifica.

### 3.5 Teste de transferibilidade (antes de criar ou ampliar folha)

1. O nome descreve técnica, parâmetro ou estrutura, **não nicho, pessoa ou roteiro** (`Foto_de_pes_em_set_fixo` virou
   `Foto_de_detalhe_em_set_fixo`).
2. Duas camadas por escrito: transferível × caso (assunto, roteiro, números de UMA conta).
3. Aplicação por analogia vai marcada **"NÃO medida"**.
4. Interconexões nos dois sentidos.
5. Se só descreve um cenário com roteiro, não vira folha: fica no log e se extrai o parâmetro transferível.
6. Roteiro de peça não entra no núcleo; só a estrutura do roteiro.

## 4. A VM do Google Colab (desde 13/10/2026)

**Princípio de Gabriel: o MÁXIMO na VM, o MÍNIMO local e no navegador.**

**Por que aqui se commita a cada bloco:** é treino que roda em nuvem/VM, e nesse tipo de processo Gabriel quer commit
aos poucos (o que só existe na VM se perde quando ela expira ou desliga, e o leitor B só enxerga o remoto). Na edição
local de repositório de sistema, site ou plataforma vale o contrário: nada de commit, lint, typecheck ou teste antes de
terminar a execução completa (`01_REGRAS_GERAIS` §6.4).

- Ambiente: agente no Windows (PowerShell 5.1 e Git Bash) → WSL Ubuntu (root; `colab` CLI e `gh` autenticados) → VM do
  Colab (uma por branch: `l10`, `l13`, `l16`, `l16b`…), mídia em **modo espelho** (`/content/veluna/<mesmo caminho do
  repositório>`). A VM não tem navegador, login nem credencial do GitHub.
- Operador: `wsl -e bash -l /mnt/c/dev/VELUNA/tools/colab/colab-vm.sh <ação> <sessão> ...` (ações `toolkit`, `roda`,
  `fundo`, `log`, `envia`, `traz`, `item`, `prontos`, `ciclo`, `limpa`, `para`), **sempre com o script em arquivo** (o
  PowerShell 5.1 come aspas internas; `colab exec` longo cai; `nohup &` dentro do exec prende a resposta).
- Receita por conta/lista: `tools/colab/lanca_conta.sh <sessão> <media com barras normais> <lista> <prefixo com o a>
  [janela=2]` (espera `PREP_OK`, sobe scripts, dispara ciclo e serviço) → `pacote_post_vm.py <item>` monta o pacote de
  leitura → `baixa_pacote.sh <sessão> <media> <item>` traz texto e mosaicos (sem vídeo) → ler e escrever → commit e push
  → `limpa_pacote.sh <sessão> <media> <item>` (VM e local).
- **Pacote de leitura** (o agente só lê, a VM descreve): 2 mosaicos de 18 quadros com o instante escrito (36; 72 com
  GPU), `_audio_descrito.txt` (por trecho: palavras/s, f0, faixa em semitons, fim de frase sobe/cai, ênfases, pausas,
  música/ruído, BPM, transientes, PERFIL DA VOZ — **medido, não escutado**), `_cronologia.txt` (fala × entonação ×
  corte × movimento), `_quadros_movimento.txt` (o movimento confiável), `_quadros_descritos.txt` (Florence-2: índice,
  nunca prova — erra gênero e exercício). `_compacto.txt` resume tudo.
- **CPU × GPU:** T4 frequentemente recusada (`Allocation refused (precondition failed)`) com várias VMs no ar; em CPU,
  **matar o serviço de 72 quadros** logo depois de lançar (ele disputa CPU com o Whisper) e usar os 36 quadros do
  `pacote_post_vm.py`. Antes do 1.º lançamento numa VM nova: `pip install "transformers==4.45.2" "tokenizers<0.21"
  einops timm` (e `nvidia-cublas-cu12` na GPU), esperar `PIP_OK`.
- **O agente não espera a VM** (§6 e §9 do `VM_COMO_USAR_NO_METODO.md`): termina um pacote **completo** (nota, acréscimo,
  folhas, commit, push), confere a VM com uma chamada curta, pega o próximo; se nada pronto, faz a próxima tarefa (desenhar
  folha, preparar a próxima conta, fechar documento). Sem vigias, monitores, laços de `sleep` nem subagentes. Só o agente
  limpa, e só depois de escrever e empurrar. Gargalo na VM → 2.ª VM da branch (`<sessão>b`; limite de ≈ 5 na conta).
- **Sessão da VM expira** (`Session not found`, `upload FALHOU`): `colab new -s <s>`, `toolkit`, esperar `PREP_OK`,
  relançar o ciclo (pula o que tem `.done_medir`/`.limpo` no disco local). Por isso: commit e push antes de qualquer pausa.
- **Chamada travada**: parar **só os `wsl.exe` da sua sessão** (filtrar por `CommandLine`), nunca `Get-Process wsl |
  Stop-Process` geral (mata as outras branches). Exit 255 intermitente: repetir só aquela chamada.
- **Desligar**: commit e push primeiro; `colab-vm.sh para <sessão>` até responder `PAROU`; o sinal é a SUA sessão sumir de
  `colab sessions`. **Nunca desligar a VM de outra branch.**
- Erros já pagos e consertos: tabelas §7, §10 e §12 de `tools/colab/VM_COMO_USAR_NO_METODO.md` — conferir antes de reportar
  erro; erro novo entra lá.

## 5. Painel do navegador (regras específicas)

- Antes de abrir conta nova, conferir se está logado (Instagram: `a[href="/direct/inbox/"]`; Threads: sem o modal). Deslogado:
  Instagram dá 12 posts por perfil (grade), Threads 3 a 8 (perfil 4). **Avisar em mensagem própria**, dizer o limite antes do
  1.º item e seguir com o alcançável; quando Gabriel logar, o que falta entra na hora.
- Os logins ficam no cofre do painel; nunca sair da conta nem mudar de conta (as sessões do painel são do Gabriel).
- Tirar um screenshot **antes** de rolar a grade do perfil logado (senão o scroll para em 12 links).
- Threads: post de citação devolve no embed os contadores e a imagem do **cartão citado**; ler os números na página do post
  (antes de "Mais relevantes") e conferir o `@` depois do redirecionamento (outro `@` = post de outra conta, fora das
  medianas). O 1.º número do `__pull2` é o selo "Mensagens": descartar.

## 6. Double Agent MD — o canal A/B (desde 12–13/10/2026)

Um arquivo por branch, `[Branch L<nn>] Double Agent MD - Read and Check.md` (" - " no lugar de ":" porque o Windows
proíbe ":"). Estrutura: bloco de metadados → §0 Protocolo → §1 Identificação → §2 **Zona A** → §3 **Zona B** (B1 a B7 +
registro de ciclos) → §4 Checklist de fechamento do merge → §5 Referências rápidas.

- **A (executor)** registra uma entrada `A-0NN · DD/MM/AAAA HH:MM · GRUPO: ...` ao fechar cada **grupo** (conta fechada,
  nota de link, lote de acréscimos, lote de folhas, correlações, conclusivo, incidente, pendência, ambiente), com tabela
  `Caminho | Operação (CRIADO/EDITADO/MOVIDO) | Tipo (NOTA-LINK, NOTA-CONTA, ACRÉSCIMO, FOLHA-NOVA, CANDIDATA, RECEITA,
  ÍNDICE, USEFUL, CORRELAÇÃO, SCRIPT, LOG-DE-EXECUÇÃO, CONCLUSIVO, PENDÊNCIA) | O que mudou (DELTA) | Alvo na Main |
  Maturidade (RASCUNHO/PRONTO-PARA-MERGE/BLOQUEADO)`, mais conexões, pendências e riscos ("NOTA DE A").
- **B (leitor)** começa 10 min depois de A-001 e roda ciclos de 10–15 min: confere cada caminho (Glob/Grep/Read/git de
  leitura), compara com a `main`, mantém as tabelas vivas **B1 inventário · B2 comparação com a main · B3 plano de merge ·
  B4 mapa de conexões · B5 documentos/pastas sugeridos · B6 riscos e divergências · B7 perguntas para Gabriel**, e
  registra `B-0NN`. Modos de merge: COPIAR-COMO-NOVO, FUNDIR-ACRÉSCIMO-NO-ALVO, RENOMEAR, DIVIDIR,
  MANTER-FORA-DA-ARVORE (o AGUARDAR-2.ª-CONTA foi removido em 15/10/2026). Situação vs main: NOVO, ALTERAÇÃO-DE-EXISTENTE, COLISÃO-DE-NOME,
  DUPLICATA-CONCEITUAL, SEM-ALVO-NA-MAIN. B não roda scripts, não edita nada fora da Zona B.
- **Escrita anti-conflito:** append-only na própria zona; sempre `Edit` com âncora única (o comentário `<!-- FIM-ZONA-A -->`
  / `<!-- FIM-ZONA-B -->`), nunca `Write` do arquivo; reler o trecho antes; uma entrada por edição; numeração sem lacuna;
  correção = nova entrada "CORREÇÃO de A-0NN"; data e hora **lidas do relógio** (`date`), nunca estimadas.
- **Git do canal (§0.8):** A faz commit e push dos próprios caminhos a cada entrada (o MD vai junto) para
  `prompt-lens/lote2-branchA`; lê a Zona B com `git fetch origin double-agent/l<nn>` + `git show`. B trabalha num
  **worktree só do B** (`git -C C:\dev\VELUNA worktree add -b double-agent/l<nn> C:\dev\VELUNA-b-l<nn>
  origin/prompt-lens/lote2-branchA`, uma vez), faz `git pull --no-rebase --no-edit origin prompt-lens/lote2-branchA`
  antes de cada ciclo e empurra **só o MD** para `double-agent/l<nn>`. Conflito no pull: `git merge --abort` e aviso a
  Gabriel. B não edita o bloco de metadados do topo (a última leitura vai no cabeçalho da Zona B).
- **Estado:** ABERTO → "ENCERRADO POR A" (entrada final `RODADA ENCERRADA` com `git status` dos caminhos, hashes, push e
  `colab sessions`) → "CICLO FINAL DE B FEITO" → "MERGE LIBERADO" e "FECHADO" (só Gabriel ou a sessão de controle).
- No merge final, a Zona B entra com `git merge origin/double-agent/l<nn>` (só muda o MD).
- Vedados no MD: handles, nomes de pessoa, marcas, preços, falas de campanha (usar "[conta Wn]" e `[SLOT]`), mídia, URL
  assinada, regra inventada.

## 7. RETOMADA — trocar de agente sem perder nada

A seção `## RETOMADA` (entre `<!-- RETOMADA-INICIO -->` e `<!-- RETOMADA-FIM -->`) do `EXECUCAO_L<nn>.md` é regravada **a
cada item**: data e hora; último item lido e escrito; item em andamento e o passo (medido na VM / trazido / nota escrita /
limpo); estado das VMs (sessão, lista do ciclo, medidos e não trazidos); hash do último commit empurrado; pendências;
**próximos passos com os comandos exatos**; para que serve cada script de `scripts_de_apoio/`. Abaixo dela, seções fixas:
"Decisões", "Falhas de ferramenta" (quando, comando, mensagem literal, o que se fez) e "Pendências de navegador".

**Roteiro de quem assume** (`GUIA_VM_COLAB_WSL_E_RETOMADA.md` §11.2): ler RETOMADA → `EXECUCAO` → `LINKS` → últimas
entradas da Zona A → guia da VM; `git status -sb` e o log dos caminhos (o que estiver no disco e não commitado é do agente
anterior: conferir e commitar o bloco dizendo isso); `colab sessions` (no ar: trazer e limpar o medido; fora: recriar,
`toolkit`, `PREP_OK`, relançar o ciclo); disco local: `.done_medir` sem `.limpo` = medido e não lido; painel: conferir
login; seguir a fila com o mesmo método.

## 8. Fechamento da branch

1. Todos os itens da fila com situação (feito, pendência de login com o motivo, ignorado por ordem de Gabriel com os códigos
   registrados). Gabriel pode mandar parar uma conta ("muito artístico/artificial"): parar o ciclo, conferir que parou, apagar
   a mídia parcial, registrar os códigos não analisados e seguir.
2. `CONCLUSIVO_L<nn>.md`: escopo e números; o que o material **CONFIRMOU** (com nº de ocorrências; 3 independentes promovem
   observação a regra), **APROFUNDOU** (qual folha ganha entrada) e **CONTRADISSE** (seção obrigatória, apontando o texto
   errado); classes candidatas; achados que atravessam contas; reorganizações propostas; falhas e defeitos; o que ficou.
3. Conferência final: `find media` = 0 arquivos; varredura de imagem em `/tmp` e no scratchpad; grep de handles e nomes em
   `scripts_de_*` e em todo arquivo fora do `PESQUISA_*`; `verificar_arvore.py`.
4. Entrada `RODADA ENCERRADA` no Double Agent MD; commit e push por caminhos; `para <sessão>` até `PAROU`.
5. Opcional (pedido em L9, L11, L12): **pacote de merge preparado e não executado** — `MERGE_L<nn>.md` (manifesto: folhas
   que entram (as de n = 1 também, desde 15/10/2026), pastas, subpastas e arquivos-mãe que o n > 1 justifica, useful_Veluna, acréscimos, Tipologia, registro que sobra), ordem
   sugerida, recíprocas e índices, check-up, defeitos de toolkit abertos, lacunas, **decisões de Gabriel (D1, D2…) com a
   recomendação do agente rotulada como recomendação**, como o manifesto foi verificado; `_PLANO`, `_ANEXOS`,
   `scripts_de_merge/` (cópia em simulação, conferências) e comparação com as outras branches (`MERGE_L<nn>_x_L<mm>.md`).

## 9. Merge (agente separado, no fim)

- Só depois que todas as branches que escrevem na árvore fecharem; no worktree da main (`C:\dev\VELUNA-wt-main`); um agente
  só; ordem acordada (registrada em 14/10: L12 e L11 antes da L9); Gabriel decide as D pendentes antes.
- O merge: aplica os acréscimos nas folhas-alvo **revisando** (fundir com o que já existe, corrigir, reconciliar); move as
  folhas para o destino, inclusive as de n = 1 (tirando a linha `DESTINO FINAL:`), e cria as pastas, subpastas e
  arquivos-mãe que o n > 1 justifica (regra de 15/10/2026, que removeu "só as de n ≥ 2; candidatas fora"); **soma as contagens** (as
  branches só registram deltas); resolve nomes e assuntos duplicados entre branches; numera e consolida a Tipologia; escreve
  índices e recíprocas; `useful_Veluna` → raiz; roda `verificar_arvore.py` e `links_estritos.py`; faz a **auditoria de
  transferibilidade** das folhas com nome de cenário; decide as reorganizações; e só então commits por caminho, separados:
  **treino** (árvore), **toolkit** (`tools/`), **test-runs/logs**.
- Check-up antes de apagar `branches/L<nn>/`: logs e MDs da branch no histórico da main, referências corrigidas, cópias
  excluídas. **Nada se apaga antes disso.** Ler `_treino/ALERTAS.md` (as três formas de perda; tecnologia de análise nunca se
  "simplifica"; protocolo antes de tocar folha alheia).

## 10. Testes de recriação

- A régua é a **mídia**, nunca o log escrito sobre ela: reextrair (ou reaproveitar a mídia em disco) e comparar frames, sheet e
  áudio.
- **A prova de recriação é gerar**: mandar o prompt aos geradores de vídeo/imagem e comparar a saída com a original. Nunca exigir
  "segunda conta do formato", criar conta ou postar para testar. ("Vira skill quando n ≥ 3 contas" é regra de promoção, outra
  coisa.)
- **Desde 05/10/2026, por pedido de Gabriel: só prompt.** O teste é escrever o prompt só com as folhas e compará-lo com a mídia
  medida; geração não é pendência nem pergunta de fechamento até Gabriel liberar. Dizer o limite uma vez ("o que o teste não
  prova"), sem repetir.
- Pastas de teste: `test-runs/TESTE_RECRIACAO_*`.

## 11. Toolkit (`tools/ig-extract/`, `tools/colab/`)

- Antes de qualquer comando: `ls tools/ig-extract` e o cabeçalho do script (`sed -n '1,25p'`); o README não descreve todos.
- Recorte/ampliação = `ig-zoom.sh` (lanczos + unsharp, nessa ordem); decodificar `efg` = `ig-efg.sh`; contar cortes = `ig-cuts.sh`;
  quadros = `ig-frames.sh n:<N>`; tira = `ig-tira.sh`; ficha = `ig-ficha.py`; soma da conta = `ig-agregar.py`.
- Operação sem script → **acrescentar script** com cabeçalho de uso e "por que existe". Correção de defeito medido entra na hora;
  capacidade nova se conversa. Commit de toolkit sempre à parte, só com os seus arquivos.
- Todo `subprocess` com `ffmpeg/ffprobe` dentro de laço `while read` leva `stdin=DEVNULL` (o ffmpeg engole linhas da lista).
- `OPENBLAS_NUM_THREADS=1` ao rodar várias faixas em paralelo; `ffmpeg -ss … -frames:v 2` precisa de `-fps_mode passthrough`.
- Um log de item que registre "abri o navegador" sem a falha do script antes, ou "montei o comando à mão", é violação a registrar.

## 12. Regras de conteúdo específicas

- Zero dado de cliente no núcleo; caso nomeado fora das duas árvores; forma neutra com identidade em slot.
- Trava de menor em três partes (ver `01_REGRAS_GERAIS` §10 e `agents/prompt-lens/CLAUDE.md` §2.1–2.5). Conteúdo público do
  Instagram = adulto por definição; **nenhum vídeo é ignorado**: peça de corpo, pé, ASMR ou sensual se analisa por inteiro
  (realismo, textura de pele, movimento de mãos, pés e cabelo, humor — geradores erram justamente extremidades) e o prompt-padrão
  declara personagem adulto, sem descrever corpo de forma sexualizada.
- Hooks e copy encontrados no treino vão para `useful_Veluna/` (raiz), um arquivo por achado (`AAAA-MM-DD__Lote<nn>__<assunto>__conta_<código>.md`).
