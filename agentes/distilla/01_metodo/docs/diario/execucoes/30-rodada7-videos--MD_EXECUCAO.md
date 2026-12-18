# MD de execução — `30-rodada7-videos`

```
Projeto:     aprendizado_frontend (super-repositório de conhecimento de front-end/UX)
Branch:      rodada-07 (ativa; esta sessão não roda git que mude estado)
Assignee:    Claude Code — sessão de pesquisa 7B (filha de local_2b353817-ef42-4bea-bd42-357b006a780d, orquestrador)
Packet:      pedido do humano (PLANO_DE_RODADAS.md, 2026-10-23): "programe mais 3 rodadas de pesquisas (mesmo padrão, 10
             repositórios, 10 links, 20 vídeos sobre design e UX e layouts e copywriting e usabilidade e formulários e
             conversão e landing page) …"
             + pedidos diretos do humano nesta sessão (2026-10-24): "faça uma rodada de mais 30 vídeos e guarde tudo de
             útil no nosso repositório de frontend; monte MDs do que for útil e construa toolkits do que for útil";
             "estude o modelo de treinamento que temos usado no Prompt-Lens, que usa máquina virtual do Colab + scripts
             inteligentes para terceirizar a computação"; "não use downloads massivos e computação complexa … se você
             só precisa da legenda e descrição"; "para tudo que estudar, veja como você pode usar do Google Banana que é
             embutido no Antigravity"; "veja o que é útil aqui: … Get_started_managed_agents.ipynb"
Ref_commit:  11d93d6 (rodada-07); K2CON só leitura (main 4029529)
Aberta em:   2026-10-24
Atualizada em: 2026-10-24
Estado da branch: concluída (2026-10-24); nada commitado (o orquestrador faz o commit da rodada)
```

## Aceite

- [x] `30_rodada7_videos.md` na raiz com **30 vídeos novos** (cota elevada de 20 para 30 pelo humano), nenhum dos 111
  de `04_recursos/links/videos-ux.md` (grep dos 30 IDs nos `.md` fora de `05_terceiros/repos_ref/`: 0), 17 de 2025–2026, no tema "moda, arte e
  cultura: layout editorial, imagem e movimento".
- [x] Formato do brief (modelos: docs 26 e 28): §0 tabela, §1 fichas por tema, §2 síntese, §3 checklist, §4 aplicações
  K2CON (a)/(b)/(c) + (d) Nano Banana por tema + 5 mais fortes e ordem, §5 limites, §6 fontes datadas.
- [x] Linha de ficha "Canal · data · duração · <link> · **[marca]**" nas 30 (conferida por regex, formato do
  `gerar-lista-videos.mjs`); no máximo 1 citação de < 15 palavras por vídeo.
- [x] Legendas: 1 pedido local (`IpBlocked`) e depois a VM do Colab, conforme pedido do humano; 30/30 lidas.
- [x] §4 sem repetir o DS (main `4029529`), o backlog (B1–B22) nem as listas já repassadas (docs 22–28).
- [x] Arquivos novos só desta sessão; nada em `C:\dev\K2CON` nem no VELUNA; sem git que mude estado; sem subagentes;
  nada global (venv no scratchpad; a CLI do Colab já estava instalada no WSL).
- [x] Scratchpad limpo, VM desligada e relatório final.

## Ler (e só isto)

- `AGENTS.md`, `instrucoes/brief-rodada-videos.md`, `METODO_DE_PESQUISA.md` (§7, §11, §12, §13, §17, §18),
  `PLANO_DE_RODADAS.md` (rodada 7), `04_recursos/links/videos-ux.md` (111 IDs), `28_rodada6_videos.md` (formato e §4), títulos das
  listas §6/§4/§8 dos docs 22–28.
- VELUNA (só leitura): memórias do Prompt-Lens, `GUIA_VM_COLAB_WSL_E_RETOMADA.md`, `tools/colab/{README.md,colab-vm.sh}`,
  `PL_4.0_Applications/00_bases/{Anatomia_de_prompt,Negativo,Geradores}.md`, `Recomend_Specialists_09.26.md` (trechos).
- K2CON (só leitura): `docs/arquitetura/DESIGN_SYSTEM.md` e os 4 `docs/diario/execucoes/arquivo/*--MELHORIAS.md`.
- Web: doc de geração de imagem do Gemini, blog do Antigravity, notebook de Managed Agents, textos-base da §6 do doc 30.

## Touch

- `30_rodada7_videos.md` (novo)
- `docs/diario/execucoes/30-rodada7-videos--MD_EXECUCAO.md` (este)
- `04_recursos/ferramentas/yt-legendas/` (novo: `README.md`, `colab_legendas.sh`, `yt_legendas_vm.py`, `colab_frames.sh`, `yt_frames_vm.py`)
- `04_recursos/toolkits/nano-banana-antigravity/` (novo: `README.md`, `prompts/*.md` ×7)
- notas compartilhadas: `…/side-session-notes/local_2b353817…/7B-doc30-ids-e-arquivos.md`

## Do not touch

- `C:\dev\K2CON\**`, `C:\dev\VELUNA\**`; README, `03_conhecimento/topicos/`, `04_recursos/links/`, DRIVE, METODO, PLANO, AGENTS; docs existentes;
  `04_recursos/toolkits/README.md`, `04_recursos/ferramentas/README.md`; `04_recursos/toolkits/estudo-de-videos/` e `04_recursos/toolkits/geracao-de-imagens/` (da 5B);
  o doc 29 e o MD do orquestrador; git.

## Tópicos

### T1 — Ler o método e o que já existe
Estado: feito
Log:
- 2026-10-24 — Lidos AGENTS, brief, METODO, PLANO (rodada 7) e doc 28. `04_recursos/links/videos-ux.md`: 111 IDs [MEDIDO: grep].

### T2 — Selecionar os vídeos
Estado: feito
Log:
- 2026-10-24 — venv no scratchpad: `yt-dlp` 2026.8.19 e `youtube-transcript-api` 1.2.4.
- 2026-10-24 — **1 pedido de legenda local → `IpBlocked`**.
- 2026-10-24 — 46 buscas (`ytsearch8–10`) e os 250 envios recentes da NN/g (`--flat-playlist`). Datas e durações de
  ~50 candidatos.
- 2026-10-24 — 20 escolhidos. Depois o humano pediu 30, e entraram mais 10 (Allsopp, Pablo Stanley, Stocks, Winging
  It, subgrid + CQ, Safari 27, MPA VT do Bramus, NN/g validar visual, NN/g acessibilidade, Zalando).
- 2026-10-24 — Fora, com motivo, na §5 do doc 30.

### T3 — Estudar a terceirização (Prompt-Lens, sites, Managed Agents)
Estado: feito
Log:
- 2026-10-24 — Prompt-Lens: a VM do Colab é operada pela CLI `colab` no WSL (`colab-vm.sh`: roda, fundo, envia, traz)
  e os princípios são "o máximo na VM, o mínimo local", uma sessão por frente, limite de 5 VMs e desligar só depois de
  trazer. `colab whoami` ok, sem sessões no ar, saldo de 268 CU.
- 2026-10-24 — Sites: youtube-transcript.io pede login (não usado) e o DownSub ficou em "Esperando". Conclusão: eles
  fazem no servidor o que a VM faz.
- 2026-10-24 — Notebook de Managed Agents (`antigravity-preview-05-2026`): sandbox remoto via API; depende de
  `GEMINI_API_KEY` (ausente no Windows e no WSL). Registrado como terceira rota.

### T4 — Kit e legendas na VM
Estado: feito
Log:
- 2026-10-24 — `04_recursos/ferramentas/yt-legendas/` escrito. 1.ª execução: a lista não chegou à VM, porque o upload para uma
  pasta inexistente falhou em silêncio, e o heredoc rodou vazio por causa do `< /dev/null` dentro da função. Corrigi os
  dois **na raiz** dos scripts (memória "corrigir na raiz e formalizar" do Prompt-Lens) e registrei no README do kit.
  A sessão `fe-legendas` sumiu: provavelmente o `trap` do disparo que interrompi rodou `colab stop`.
- 2026-10-24 — 2.ª execução, sessão `fe-r07-30`: **30/30 legendas** pela rota A (IP do Colab sem bloqueio), 18
  manuais e 12 automáticas, ~159 mil palavras, 3 lotes. A VM foi desligada pelo script.
- 2026-10-24 — Quadros: `colab_frames.sh` testado no M10 (07:05–08:45) → **30 quadros + folha de contato**, só o
  trecho em até 720p, sem trazer vídeo; VM desligada. A folha confirmou a ordem do `flow-tolerance` (doc 30 M10,
  [OBSERVADO]). As sessões `fe-r07c` e `v31b` no ar são de outras frentes e não foram tocadas.

### T5 — Nano Banana / Antigravity
Estado: feito
Log:
- 2026-10-24 — Doc oficial: modelos (2.1, Pro, 2, 2 Lite, legado), 1K/2K/4K, proporções, referências, SynthID,
  Interactions API; não gera SVG nem transparência. Blog do Antigravity: o agente decide quando gerar (maquete de UI,
  diagrama, imagem para site).
- 2026-10-24 — Kit `04_recursos/toolkits/nano-banana-antigravity/` (README e 7 prompts por ativo), com a anatomia de prompt, o
  negativo núcleo + cauda e as regras de texto do Prompt-Lens reescritos para web. Os scripts não foram escritos:
  a 5B já tem `gerar_imagem.py` e `vetorizar.py`.
- 2026-10-24 — Doc 30 §4 (d): o uso por tema estudado.

### T6 — Ler a K2CON e escrever o doc 30
Estado: feito
Log:
- 2026-10-24 — `main` em `4029529` (o fix tira dado pessoal da URL do `/p/[slug]`). Lidos o DS (§1.1, §2, §3, §6, §8,
  §11) e os 4 MELHORIAS (B1–B22).
- 2026-10-24 — Doc 30 escrito: 30 fichas, síntese, checklist, §4 (a)4 (b)5 (c)9 (d) e 5 mais fortes.

### T7 — Coordenação com as outras sessões
Estado: feito
Log:
- 2026-10-24 — O orquestrador perguntou sobre duplicação. `04_recursos/toolkits/estudo-de-videos/` e `04_recursos/toolkits/geracao-de-imagens/`
  **não** são desta sessão (são da 5B, que recebeu do humano tarefas parecidas). Combinado: a 7B fecha o doc 30 (com 30
  vídeos) e o MD; a 5B absorve `04_recursos/ferramentas/yt-legendas/` e `04_recursos/toolkits/nano-banana-antigravity/`; o orquestrador apaga
  as pastas na integração; ninguém usa a sessão Colab de outra frente; sem commit. Os IDs e as duas correções de raiz
  foram enviados à 5B e ficaram nas notas compartilhadas.

### T8 — Leitura visual (2.ª passada, pedido do humano em 2026-10-24)
Estado: feito
Log:
- 2026-10-24 — Fluxo combinado com o humano: a VM lê as legendas e marca os trechos, os quadros saem localmente, e um
  modelo de visão pequeno analisa na VM e devolve texto.
- 2026-10-24 — Quadros na VM (`colab_frames.sh`): 2 VMs barradas para **vídeo** ("confirme que não é um robô"); a
  legenda passa. Os quadros passaram para o lado local (`quadros_local.py`, que baixa só o trecho, usa `mpdecimate`,
  guarda 8 por trecho e apaga o vídeo).
- 2026-10-24 — `yt_marcar_trechos_vm.py`: 95 trechos sugeridos nas 30 legendas. Defeito: no `exec -f` o `sys.argv`
  traz "-f"; corrigido para aceitar só pasta. Escolhidos 18, cada um com uma pergunta → 144 quadros (11 MB).
- 2026-10-24 — `colab_visao.sh` + `yt_visao_vm.py` (Qwen2.5-VL-3B, T4, ~11 s por quadro). Defeitos pagos:
  "Connection was lost" logo depois de criar a VM com GPU (agora espera a VM responder); o acompanhamento local de ~30
  min foi encerrado e o `trap` desligou a VM **antes** do download, e 135 análises se perderam (agora são duas ações,
  `dispara` e `estado`, sem `trap`, e cada `estado` traz o parcial); fp16 na T4 gerou "!!!!" em 6 de 144 quadros
  (agora bf16 se houver, senão fp32; os 6 refeitos em fp32 deram certo).
- 2026-10-24 — Doc 30 §1.9: o que os quadros acrescentaram, com a confiança de cada linha; lição de método
  (transcrição confiável, interpretação não).

### T9 — Rituais, eficiência e branches (pedido do humano)
Estado: feito
Log:
- 2026-10-24 — `instrucoes/rituais-eficiencia-e-branches.md` (novo): ambiente por frente (Claude Code × Antigravity ×
  VM × Drive), quando abrir `assets/*` no Antigravity, passagem de bastão, ritual resumido, regras E1–E9 + F1–F8,
  nomes de branch, "Nunca", "Se travar". O orquestrador o ligou ao `RITUAIS.md` canônico na integração.

### T10 — Método geral em vez de produto (pedido do humano)
Estado: feito
Log:
- 2026-10-24 — Doc 30 §4 reescrita como aplicações gerais (a)5 (b)7 (c)9 (d), cada item ligado a um conceito de
  `03_conhecimento/design/conceitos/`; tiradas as referências a produto (cabeçalho, §5, §6).

## Sessões

### 2026-10-24 — sessão 7B
- **Feito:** doc 30 (30 vídeos, 30/30 legendas lidas, 4 transcrições oficiais); kit `04_recursos/ferramentas/yt-legendas/`
  (legendas medidas e quadros testados); kit `04_recursos/toolkits/nano-banana-antigravity/`; leitura do modelo de VM do
  Prompt-Lens, dos sites de legenda e do notebook de Managed Agents; notas para a 5B e o orquestrador.
- **Não feito (motivo):** scripts do kit Nano Banana (a 5B já tem; o orquestrador mandou não duplicar); teste da API do
  Gemini e dos Managed Agents (sem `GEMINI_API_KEY`); ASR (nenhum vídeo sem legenda); edição de `04_recursos/toolkits/README.md` e
  `04_recursos/ferramentas/README.md` (é do orquestrador).
- **Bloqueios:** nenhum.
- **Teste rodado:** `colab_legendas.sh` (30/30); `colab_frames.sh` (1 trecho); `bash -n` nos dois `.sh`; grep dos 30
  IDs contra a base (0); regex da linha de ficha (30/30).
- **2.ª passada (mesmo dia):** leitura visual de 18 trechos (T8), MD de rituais e branches (T9) e §4 geral (T10).
  Esta passada roda já na `main` (a rodada 7 foi mesclada pelo orquestrador); nada commitado por esta sessão.
- **Próximo ato:** o orquestrador integra o doc 30 (04_recursos/links/videos-ux.md via `gerar-lista-videos.mjs`, README, índice) e
  a 5B funde os kits; a K2CON aplica a §4 pela ordem sugerida.
