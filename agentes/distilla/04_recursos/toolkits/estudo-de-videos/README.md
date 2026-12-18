# Estudo de vídeos com computação terceirizada (VM do Colab, sites de legenda, agente gerenciado)

> Sobe para: [04_recursos/toolkits/](../README.md).

> Criado em 2026-10-24 (rodada 8, [doc 31](../../../02_estudos/05_videos-ux/31_rodada8_videos.md)), a pedido do humano: *estudar o modelo de
> treino do Prompt-Lens (VM do Colab + scripts) e adaptar para terceirizar a computação; legenda e descrição bastam em
> 99% dos casos; quadros só do trecho que precisa ser visto.* Modelo de origem: `C:\dev\VELUNA\tools\colab`
> (`README.md`, `VM_COMO_USAR_NO_METODO.md`, `colab-vm.sh`), reduzido ao que o estudo de vídeos precisa.
> Substitui o "plano B" do METODO §7 (texto-base no lugar da legenda) sempre que a VM estiver disponível.

## 1. As rotas, medidas em 2026-10-24

| Rota | Legenda | Descrição e capítulos | Quadros | Custo | Resultado medido |
|---|---|---|---|---|---|
| **Esta máquina** (`youtube-transcript-api`, `yt-dlp`) | **bloqueada** (`IpBlocked`; 429 até no navegador) | sim | — | zero | só metadados; legenda nunca |
| **Navegador do app no youtube.com** | **429** no `timedtext` (mesmo IP) | sim (`ytInitialPlayerResponse`) | captura de tela | zero | não serve para legenda nesta rede |
| **VM do Colab** (este kit) | **sim**: 30 de 30 numa rodada | sim | sim, só o trecho, 480p | ≈ 0,08 UC/h em CPU (saldo de 268 UC) | é a rota padrão |
| **DownSub** (site, sem login) | sim (TXT/SRT, manual e automática, traduções) | não | não | zero | **reserva manual**: o servidor dele busca as faixas; a chamada é cifrada (CryptoJS AES), então não vale scriptar |
| **youtube-transcript.io** (site) | — | — | — | — | pediu login neste navegador (o trata como janela anônima); não se cria conta |
| **Descript, Zendocs, Filmora** | ASR sobre o arquivo de áudio ou vídeo | — | — | — | o equivalente aqui é a ação `asr` (faster-whisper na VM), **só** para vídeo sem legenda |
| **tubepilot, minitool** (quadros) | — | — | pausar e capturar, ou baixar e extrair num intervalo | — | o equivalente é `quadros` (só o trecho, na VM) |
| **Agente gerenciado do Gemini** (`antigravity-preview-05-2026`) | o agente pode buscar e resumir numa sandbox remota | — | — | por uso da API | [NÃO TESTADO]: precisa de `GEMINI_API_KEY`; ver `04_recursos/toolkits/geracao-de-imagens/agente_gerenciado.py` |
| **Gemini lendo o vídeo pela URL** | o modelo assiste ao vídeo do YouTube (entrada de vídeo por URL) | — | — | por uso da API | [NÃO TESTADO], citado pela sessão 7B a partir da doc do Gemini; útil quando o visual importa do começo ao fim |

## 2. O fluxo de uma rodada (máximo na VM, mínimo local)

```powershell
$V='/mnt/c/dev/aprendizado_frontend/toolkits/estudo-de-videos/vm.sh'     # tempo-limite da ferramenta >= 180 s
wsl -e bash -l $V abre r8                                    # VM de CPU + pacotes fixos; espera PREP_OK
wsl -e bash -l $V busca r8 <consultas.txt> <vistos.txt>      # candidatos já com data e duração (destacado)
wsl -e bash -l $V log r8 busca                               # ler quando quiser; o agente não espera
wsl -e bash -l $V legendas r8 <ids.txt>                      # metadados + legenda de cada ID (destacado)
wsl -e bash -l $V estado r8                                  # quantos prontos; RODANDO ou PARADO
wsl -e bash -l $V traz r8 <scratchpad>\r8                    # um .tar só: legendas/*.txt, _status.tsv e quadros/*.jpg
wsl -e bash -l $V quadros r8 <id> 12:30 13:00 30 <scratchpad>\r8   # só depois de ler a transcrição
wsl -e bash -l $V asr r8 <id> small                          # só se a legenda não existir
wsl -e bash -l $V para r8                                    # depois de trazer tudo
```

1. **Buscar** na VM: `consultas.txt` com uma linha por consulta (`6 pricing page UX 2025`), e `vistos.txt` com os IDs já
   estudados (`grep -rhoE "watch\?v=[A-Za-z0-9_-]{11}" --include=*.md .` na raiz, fora de `05_terceiros/repos_ref/`).
2. **Legendas** na VM: cada ID vira `<id>.txt` com título, canal, data, duração, **origem da legenda** (manual,
   automática, yt-dlp, sem legenda), descrição, capítulos e a transcrição em blocos de ~30 s com `[mm:ss]`. O
   `_status.tsv` resume tudo numa tabela.
3. **Ler** localmente, só texto. A marca da ficha passa a ser **[LEGENDA]** (manual) ou **[LEGENDA AUTOMÁTICA]**.
4. **Quadros só quando o visual decide** (código na tela, protótipo, antes × depois, layout mostrado): achar na
   transcrição o `[mm:ss]` do trecho, pedir **30 quadros desse trecho** (`quadros`), e ler o mosaico com o instante
   escrito em cada quadro. O trecho baixado tem até 480p e é apagado na própria VM; só o `.jpg` volta.
5. **ASR** só para vídeo sem nenhuma legenda: a VM baixa só o áudio e roda o faster-whisper (CPU, int8).
6. **Limpar:** os `.txt` e os mosaicos ficam **só no scratchpad** (transcrição não vai para o Git nem para o Drive;
   METODO §16). No fim, `para` e apagar o scratchpad.

## 3. Regras herdadas do Prompt-Lens (o que já deu errado lá)

- **Tudo por arquivo ou argumento simples.** O PowerShell 5.1 corta as aspas internas de comando passado ao `wsl`.
  Por isso `vm.sh` recebe só argumentos simples e manda o código Python por heredoc ou por arquivo.
- **O que demora roda destacado** (`Popen` com `start_new_session` e pipes desligados) e se consulta com `log` ou
  `estado`. Um `colab exec` de minutos perde a conexão, e o `--timeout` padrão é de 30 s (aqui, 170 s).
- **`stdin` desligado em todo ffmpeg e yt-dlp**: dentro de um laço, o ffmpeg engole a linha seguinte da lista.
- **O agente não espera a VM:** enquanto ela busca ou baixa, o agente escreve (MDs, kit, fichas já prontas) e
  confere a VM entre uma tarefa e outra, numa chamada curta. Nada de laço de `sleep`.
- **Uma sessão por frente**, com nome (`-s r8`). Cada agente só desliga a sua. A conta aceita até 5 VMs.
- **A VM só guarda cópia.** O que vale é o que voltou ao disco. Traga (`traz`) antes de `para`. Se a sessão expirar
  (≈ 2 h ociosa), `abre` de novo e repita: `legendas` pula o que já está pronto.
- **Arquivo pela metade nunca vira pronto**: grava em `.tmp` e renomeia no fim.
- **`colab upload` para pasta que não existe falha em silêncio** (medido pela sessão 7B): `sobe` envia para `/content/`,
  move pelo Python com `makedirs` e confere o tamanho na VM antes de seguir.
- **Não redirecione o `stdin` dentro de uma função que recebe heredoc** (`py() { colab exec … < /dev/null; }` faz o exec
  rodar vazio; medido pela 7B). Aqui o `py()` não redireciona; `< /dev/null` só em chamada com `-f`.
- **Erro na ferramenta: conserte o script e registre a regra aqui**, não só a armadilha (memória do Prompt-Lens).
  Exemplo desta rodada: o `ffprobe` do Windows devolve `\r` no fim da linha e quebrava a conta de altura do
  `imagem_para_web.sh`; o script agora limpa o valor.

## 4. Arquivos

| Arquivo | Onde roda | Faz |
|---|---|---|
| `vm.sh` | WSL (chamado do PowerShell) | todas as ações acima; cabeçalho = ajuda |
| `vm_legendas.py` | VM | metadados + legenda (API manual → automática → yt-dlp `.vtt`), `<id>.txt` e `_status.tsv`, pausa de 2–4 s |
| `vm_busca.py` | VM | busca no YouTube, descarta vistos, imprime `id\|data\|duração\|canal\|título` |
| `vm_quadros.py` | VM | trecho em 480p com corte exato, N quadros no meio de cada fatia, mosaico 6 colunas com o instante do vídeo, apaga o trecho |

Versões fixas, todas publicadas há mais de 2 semanas: `youtube-transcript-api` 1.2.4, `yt-dlp` 2026.8.19, `faster-whisper`
1.2.1 (só no `asr`). Colab CLI 0.7.4 no WSL (`C:\dev\VELUNA\tools\colab\README.md` §1 e §3: instalação e login).

## 5. Limites conhecidos
- A ação `asr` foi escrita e **não foi rodada** nesta rodada: os 30 vídeos tinham legenda [NÃO TESTADO].
- O yt-dlp avisa que o YouTube exige runtime de JS; a VM tem `node`, e o kit passa `--js-runtimes node`.
- Traduções automáticas de legenda (`pt-en`) levam 429 mesmo da VM; o kit pede só `en` e `pt`.
- A VM é do Google: o IP dela pode ser bloqueado um dia como o desta rede. Nesse caso: DownSub manual, depois o texto-base do METODO §7.
