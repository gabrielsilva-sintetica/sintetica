# MD de execução — `31-rodada8-videos`

```
Projeto:     aprendizado_frontend (super-repositório de conhecimento de front-end/UX)
Branch:      a do orquestrador (esta sessão não roda git que mude estado; o commit é do orquestrador)
Assignee:    Claude Code — sessão 5B (local_a8815fc7…), continuação pedida pelo humano direto nesta sessão
Packet:      pedido do humano (2026-10-24): "faça uma rodada de mais 30 vídeos e guarde tudo de útil no nosso repositório de
             frontend; monte MDs do que for útil e construa toolkits do que for útil; … estude o modelo de treinamento que
             temos usado no Prompt-Lens, que usa máquina virtual do Colab + scripts inteligentes para terceirizar a
             computação … adapte isso ao seu uso … não use downloads massivos e computação complexa se não precisar …
             só a legenda e descrição … quadros só do timeframe que precisa ver"; depois: "para tudo que estudar, veja como
             você pode usar do Google Banana que é embutido no Antigravity … para gerar vetores, imagens, componentes";
             e o notebook Get_started_managed_agents.ipynb (google-gemini/cookbook).
Ref_commit:  main com rodadas 5 e 6 mescladas (11d93d6); K2CON lido em main 4029529, só leitura
Aberta em:   2026-10-24
Atualizada em: 2026-10-24
Estado:      concluída; nada commitado (o orquestrador integra e commita)
```

## Aceite
- [x] `31_rodada8_videos.md` com **30 vídeos novos** (nenhum dos 111 de `04_recursos/links/videos-ux.md` nem da rodada 7), todos com
  **legenda real** lida pela VM do Colab, no formato dos docs 24/26/28 (§0–§4), mais §5 método, §6 limites, §7 fontes.
- [x] Modelo do Prompt-Lens estudado (`C:\dev\VELUNA\tools\colab`, memórias do projeto) e adaptado em
  `04_recursos/toolkits/estudo-de-videos/` (vm.sh, vm_legendas.py, vm_busca.py, vm_quadros.py, README).
- [x] Sites de transcrição e de quadros estudados (youtube-transcript.io, DownSub, Descript, tubepilot, minitool) e o que
  fazem foi transformado em script ou registrado como rota de reserva.
- [x] Quadros só de um trecho escolhido pela transcrição (R24, 30 quadros de 03:20–04:40).
- [x] Kit de Nano Banana / Antigravity / agente gerenciado em `04_recursos/toolkits/geracao-de-imagens/` (README, MODELOS_DE_PROMPT,
  gerar_imagem.py, agente_gerenciado.py, vetorizar.py, imagem_para_web.sh, recortar_fundo.sh, `antigravity/` com regra,
  workflow e skill), com o pedaço útil do Prompt-Lens reescrito para assets de web.
- [x] §2.9 do doc: onde o Nano Banana e o Antigravity entram em cada tema estudado; §4 (d) para a K2CON.
- [x] Pastas paralelas da sessão 7B absorvidas (combinado com o orquestrador).
- [x] Sem subagentes; nada global (venvs e pacotes só na VM; nada instalado nesta máquina); transcrições só no scratchpad.
- [x] VM desligada e scratchpad limpo.

## Ler (e só isto)
- `AGENTS.md`, `METODO_DE_PESQUISA.md` §7, `PLANO_DE_RODADAS.md`, `04_recursos/links/videos-ux.md`; docs 22–28 (listas de aplicação).
- `C:\dev\VELUNA\tools\colab\README.md`, `VM_COMO_USAR_NO_METODO.md`, `colab-vm.sh`, `traz_texto.sh`; memórias do projeto
  Prompt-Lens; `agents/prompt-lens/TREINO_PL4.0/PL_4.0_Applications/00_bases/` (Anatomia, Gen_Method §3/§7/§10, Geradores,
  Checklist). Só leitura.
- K2CON `main` `4029529`: `DESIGN_SYSTEM.md` §6 e §6.2, `scripts/qa/README.md`, greps. Só leitura.

## Touch
- `31_rodada8_videos.md`, este MD, `04_recursos/toolkits/estudo-de-videos/**`, `04_recursos/toolkits/geracao-de-imagens/**`.

## Do not touch
- README, `03_conhecimento/topicos/`, `04_recursos/links/`, DRIVE, METODO, PLANO, AGENTS, docs existentes, `04_recursos/toolkits/README.md` (índice do
  orquestrador), pastas de outras sessões (`04_recursos/toolkits/nano-banana-antigravity/`, `04_recursos/ferramentas/yt-legendas/`,
  `04_recursos/toolkits/pesquisa-na-vm/`, `04_recursos/toolkits/sistema-de-ilustracao/`), `C:\dev\VELUNA`, `C:\dev\K2CON`; git.

## Tópicos

### T1 — Estudar o modelo de terceirização (Prompt-Lens)
Estado: feito
Log:
- 2026-10-24 — Colab CLI 0.7.4 no WSL, logada (oauth2), sem sessão aberta, 268,72 UC de saldo [MEDIDO: `colab whoami`,
  `colab usage`]. Regras do Prompt-Lens levadas para o kit: tudo por arquivo, o que demora roda destacado, `stdin`
  desligado, uma sessão por frente, trazer antes de parar, agente não espera a VM.

### T2 — Rotas de legenda e de quadros
Estado: feito
Log:
- 2026-10-24 — VM `v31` (CPU): `youtube-transcript-api` trouxe a legenda (993 palavras) e o `yt-dlp` o `.vtt` (429 só na
  tradução). Local e no navegador do app: 429. youtube-transcript.io: pede login. DownSub: funciona sem login (o servidor
  dele busca as faixas; a chamada é cifrada, não vale scriptar). Descript, Zendocs e Filmora = ASR no arquivo; tubepilot e
  minitool = pausar e capturar ou baixar e extrair.
- 2026-10-24 — `vm.sh quadros`: 30 quadros de 30 s em 480p, mosaico com o instante; só o .jpg volta.

### T3 — Kit de imagens (Nano Banana, Antigravity, agente gerenciado)
Estado: feito (parte da API não testada)
Log:
- 2026-10-24 — Doc oficial do Gemini (modelos, 1K/2K/4K, proporções, até 14 referências, SynthID, sem SVG) e post do
  Antigravity. Notebook de agentes gerenciados (pedido do humano) lido do GitHub: virou `agente_gerenciado.py`.
- 2026-10-24 — Testados: `vetorizar.py` (VM), `imagem_para_web.sh` e `recortar_fundo.sh` (local). Conserto na raiz: `\r` do
  `ffprobe` do Windows. Não testados: `gerar_imagem.py`, `agente_gerenciado.py` (sem `GEMINI_API_KEY`).
- 2026-10-24 — Absorvido da 7B: negativo em núcleo + cauda, bloco de marca, direção de arte, ícone para vetor,
  `imagem_para_web.sh` e `recortar_fundo.sh` (que ela só tinha especificado), `_status.tsv`, divisão Claude Code ×
  Antigravity.

### T4 — Busca e seleção dos 30
Estado: feito
Log:
- 2026-10-24 — 24 consultas na VM (destacado), ~130 candidatos com data. 30 escolhidos fora dos temas da rodada 7;
  IDs cruzados com `04_recursos/links/videos-ux.md` (0) e com as notas da 7B (0); lista enviada ao orquestrador.

### T5 — Legendas e leitura
Estado: feito
Log:
- 2026-10-24 — `v31`: 18 de 30; **bloqueio do YouTube a partir do 19.º**. Conserto na raiz do `vm_legendas.py`: falha não
  vira "pronto", parada no 2.º bloqueio seguido, pausas de 4–8 s, erro de cada rota guardado.
- 2026-10-24 — `v31b` (VM nova): 12 de 12. Os 30 lidos inteiros (8 manuais, 22 automáticas; ~120 mil palavras no total).

### T6 — Doc 31
Estado: feito
Log:
- 2026-10-24 — 698 linhas. Conferido com a lógica do `gerar-lista-videos.mjs` (cópia em `node -e`, sem gravar em
  `04_recursos/links/`): 30 links, 30 IDs únicos, 0 repetidos, marcas 22/8. 14 citações, todas com menos de 15 palavras.
- 2026-10-24 — Baseline reconferido no webstatus.dev para a §4 (c)6.

### T7 — Limpeza
Estado: feito
Log:
- 2026-10-24 — `sobe` do `vm.sh` blindado (aviso da 7B: upload para pasta inexistente falha em silêncio); testado numa VM limpa sem `/content/ev`: o arquivo chegou com 21 bytes e 3 linhas, e a VM `v31t` foi parada.
- 2026-10-24 — `vm.sh para v31b` (a `v31` já tinha sido parada); scratchpad apagado (legendas, quadros, notebook,
  testes, rascunhos).

## Sessões

### 2026-10-24 — sessão 5B (continuação)
**Feito:** doc 31 (30 vídeos com legenda real), dois toolkits (`estudo-de-videos`, `geracao-de-imagens`), este MD.

**Não feito (motivo):**
- `asr`, `gerar_imagem.py` e `agente_gerenciado.py` sem teste: os 30 tinham legenda e não há `GEMINI_API_KEY` aqui.
  Passo manual do humano: criar a chave no Google AI Studio e pôr em variável de ambiente ou no Colab Secrets.
- Índices (README, `04_recursos/toolkits/README.md`, tópico 30, `04_recursos/links/videos-ux.md`) ficam para o orquestrador.

**Teste rodado:** sintaxe (`bash -n`, `ast.parse`) de todos os scripts; rotas medidas na §5 do doc.

**Próximo ato (orquestrador):**
1. Integrar o doc 31 e os dois toolkits nos índices.
2. Rodar `node 04_recursos/ferramentas/gerar-lista-videos.mjs`: devem dar 111 + 20 (doc 30) + 30 = 161 vídeos.
3. Apagar as pastas paralelas da 7B, já absorvidas.
4. Repassar a §4 (a)–(d) ao chat da K2CON.
