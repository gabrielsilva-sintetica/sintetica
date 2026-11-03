# Receita: vídeo com modelos abertos (HunyuanVideo 1.5, LTX 2.5, Mochi 1) numa VM T4 do Colab, com o Wan 2.2 de referência

> Testada em 03/11/2026 (chat `videos-abertos-colab`), pedido do Gabriel: "testar o uso também de Mochi 1 e HunyuanVideo 1.5 e LTX 2.5 que são também opensource, vendo no que cada um é útil e porquê, colocando eles como opção de workers para nós". Só as unidades de computação (CU) que a conta já tem; nada comprado (464,02 → 457,92 CU na rodada toda, 6,1 CU, contando as tentativas que falharam). MD de execução: `docs/diario/execucoes/VIDA-videos-abertos-colab--MD_EXECUCAO.md`. Comparação com os outros geradores: `docs/integracoes/videos-gratis-e-wan.md` §11. Wan 2.2 sozinho: `WAN.md`.

## Leia isto antes de contar com um número
Foi **uma peça por combinação** (a fundição da galáxia), **um prompt, uma semente (7), 2 s** (o Mochi, 1 s). É indício, não estatística. **Os máximos de resolução e duração NÃO foram testados**: só rodou o que está na tabela. Os modelos rodaram um por vez na mesma T4 (a conta recusou a segunda sessão: `Allocation refused`), então não há medida de rodar dois juntos.

## Os números medidos (T4 15 GiB, 50 GiB de RAM)
| Peça | Entrada | Tamanho | Quadros | Passos | Tempo de geração | VRAM de pico | RAM de pico |
|---|---|---|---|---|---|---|---|
| `wan-i2v-2s` | imagem | 512x512 | 49 (2 s, 24 fps) | 25 | **233 s** | 12,62 GiB | não medida |
| `wan-t2v-2s` | texto | 832x480 | 49 | 25 | 370 s | 13,54 GiB | não medida |
| `ltx-i2v-2s` | imagem | 512x512 | 49 | distilado (sem campo) | 660 s | **7,93 GiB** | 37,9 GiB |
| `ltx-t2v-2s` | texto | 832x448 | 49 | distilado | 727 s | 7,93 GiB | 37,9 GiB |
| `hy-i2v-2s` | imagem | 640x640 | 49 | 12 | 1.094 s (difusão 559 + VAE 535) | 14,45 GiB | 22,2 GiB |
| `hy-t2v-2s` | texto | 848x480 | 49 | 30 | 1.893 s (difusão 1.360 + VAE 534) | 14,47 GiB | 21,2 GiB |
| `mochi-t2v-1s` | texto | 848x480 | 31 (1 s, 30 fps) | 40 | 1.310 s (difusão 1.062 + VAE 248) | 10,62 GiB | 31,5 GiB |

**As três imagem-para-vídeo partiram da MESMA imagem** (`fundicao.jpg`, 1080x1080) **e do mesmo prompt**, mas saíram em resoluções diferentes: Wan 512x512 e LTX 512x512 (fixadas por mim) e Hunyuan 640x640 (o pipeline escolhe pelo tamanho da imagem). O Hunyuan tem 56% mais pixels, então parte do tempo e da VRAM dele vem daí: não compare esses dois números 1 a 1 com os do Wan e do LTX.

Primeira carga na VM: o Wan levou 478 s (download de ~32 GB); Hunyuan 78 a 141 s; Mochi 149 s; o LTX leu os 67 GB que já estavam no disco. VRAM é o pico do `nvidia-smi`, exceto o Wan (pico do torch, do `wan_video.py`).

## O que cada um é, na prática (medido na fundição; ver o aviso acima)
Medidas do `scripts/pecas/comparar_videos.py` (kit do Prompt-Lens): **SSIM** primeiro/último quadro (1 = o laço fecha sozinho), **peça muda** (% dos pixels da peça que mudam entre quadros vizinhos), **fundo preto** (% do que nunca passa de luminância 40 que fica ≤ 12).

| Peça | SSIM 1º/último | Peça muda | Fundo preto | O que se vê |
|---|---|---|---|---|
| `wan-i2v-2s` | **0,983** | 15,3% | 95,4% | estrutura firme, brasa do cilindro e disco do braço pulsam, fundo limpo, sem estrelas |
| `wan-t2v-2s` | 0,998 | 0,6% | 92,3% | quase parado; geometria simplificada (um cilindro com ranhuras âmbar e disco violeta, sem os 4 braços) |
| `ltx-i2v-2s` | 0,655 | 20,1% | **99,1%** | fundo o mais limpo, mas a estação **gira** apesar do "câmera travada" |
| `ltx-t2v-2s` | 0,220 | 34,8% | 97,5% | imagem a mais fotográfica (metal, vidro, chama); **não segue o assunto** (saiu uma chama de vela, 2 painéis, chão refletindo) e a câmera/escala mudam |
| `hy-i2v-2s` | 0,944 | **1,7%** | 91,8% | a peça mais firme em relação à imagem; **estrelas surgem no fundo** ao longo do clipe |
| `hy-t2v-2s` | 0,850 | 0,7% | **3,4%** | o gesto do prompt (anel âmbar sobe e volta) é o mais marcado de todos, mas o **fundo virou degradê roxo com estrelas** e o visual é saturado, de brinquedo |
| `mochi-t2v-1s` | 0,753 | 13,5% | 83,8% | textura e luz boas, sem deformação; compõe por conta própria (vista de cima de um reator, à esquerda do quadro) |

### Para que serve cada um (e por quê, com o que se mediu)
- **Wan 2.2 5B, imagem-para-vídeo: o padrão para loop de peça parada com imagem aprovada.** O mais rápido (233 s), o laço quase fecha (SSIM 0,983), fundo limpo. Receita pronta em `WAN.md`. O texto-para-vídeo dele fica estável, mas simplifica a geometria: não use para peça que tem de casar com um desenho.
- **LTX 2.5: o mais leve (7,93 GiB, fp8) e o de visual mais fotográfico**, mas o que menos respeita "câmera travada, estrutura imóvel" (20 a 35% da peça muda). Serve para cena que **precisa de movimento ou câmera**; não serve para loop de peça fixa. A saída vem com **faixa de áudio AAC** (tire com `-an`); o conteúdo do áudio não foi conferido. Pesos de 67 GB e ambiente próprio (ver "Como usar").
- **HunyuanVideo 1.5: a imagem-para-vídeo mais fiel à estrutura** (1,7% da peça muda) e o texto-para-vídeo que **cumpre o gesto** descrito, mas é o **mais lento e mais pesado** (14,45 GiB, no limite da T4, e o VAE só decodifica com ladrilho de 128 px) e **põe estrelas/fundo colorido onde o prompt pede preto**. Serve quando a ação descrita importa e o fundo vai ser recortado ou trocado (há `corpo_mascara.py` e `fundo_limpo.sh` para isso); na T4 não é para volume.
- **Mochi 1: só texto-para-vídeo**, 1 s (31 quadros) a 848x480, 1.310 s. Boa textura e luz, composição livre. Serve para **atmosfera e textura curta** em que a composição pode ser a do modelo; não serve para peça que tem de casar com um assunto descrito. O codificador de texto lê **no máximo 256 tokens** e o nosso prompt tem 310: o fim (parte do AVOID) foi cortado.

### Escolha rápida
| Preciso de | Use |
|---|---|
| loop de peça parada com imagem já aprovada | **Wan i2v** (padrão) |
| a estrutura da imagem o mais intacta possível, aceitando fundo a limpar | Hunyuan i2v |
| movimento de verdade ou câmera, imagem mais fotográfica | LTX (sem esperar câmera travada) |
| gesto descrito por texto, vai recortar o fundo | Hunyuan t2v |
| atmosfera ou textura curta, composição livre | Mochi |
| ação complexa, personagens | Gemini Omni (navegador), como em `videos-gratis-e-wan.md` |

## Direção do Gabriel (03/11) e o que a medição diz
As conclusões abaixo são dele, depois de ver os resultados (palavras dele, resumidas). A linha "Medido" é minha: confirma ou ajusta com número.
- **Wan 2.2:** "para gerações em massa rápidas, o Wan 2.2 parece mais ideal". *Medido:* confirma, é o mais rápido (233 s imagem, 370 s texto).
- **LTX 2.5:** "para criações de alto nível fotográfico, mas sem usar Seedance, Kling, Flux e demais modelos caros de alto nível de realismo, para aplicações comuns, parece fazer muito sentido". *Medido:* o visual mais fotográfico dos quatro e o mais leve, mas no texto-para-vídeo não seguiu o assunto descrito (câmera e escala se mexeram) e no imagem-para-vídeo a peça girou. Serve onde o assunto livre é aceitável.
- **HunyuanVideo 1.5:** "para situações que precisam casar perfeitamente com a referência (criar flutuações, movimento num ativo visual já predefinido que precisa ser muito preservado)", e "tem um estilo bem próprio, coloca um estilo visual próprio sobre a geração". *Medido:* confirma: a imagem-para-vídeo foi a mais fiel (1,7% da peça muda) e o estilo próprio aparece como estrelas no fundo (imagem) e fundo roxo saturado de brinquedo (texto).
- **Mochi 1:** "bom para casos onde a velocidade de geração não importa, mas a leve eficiência a mais de processamento vale a pena (a leve economia de RAM e VRAM ajuda na economia de unidades de computação)"; como é só texto-para-vídeo, "para aplicações em que o brandbook não importa tanto" (o brandbook entra só por descrição no prompt, sem imagem de referência); "sobra mais como modelo auxiliar, caso algum pare de funcionar, ou para peças de teste"; e, fora a ótima textura e luz, "não me parece que ele tem alguma vantagem quanto aos outros". *Medido:* textura e luz boas e só texto: confirma. **A economia de unidades de computação não se confirmou** (ver abaixo): o Mochi usou menos VRAM que o Wan e o Hunyuan (10,62 GiB contra 13,54 e 14,47), mas levou 3,5 vezes o tempo do Wan texto-para-vídeo (1.310 s para 31 quadros contra 370 s para 49) e usou **mais RAM** que o Hunyuan (31,5 contra 21 a 22 GiB). O LTX usou menos VRAM que o Mochi (7,93 GiB) e foi mais rápido (727 s para 49 quadros).

Versão avulsa, sem depender deste projeto, para o método Prompt-Lens: `docs/integracoes/videos-abertos-conclusoes-para-prompt-lens.md`.

## Custo em unidades de computação (CU): segue o tempo, não a memória
- A T4 high-mem cobra **por hora de VM ligada**, não por VRAM ou RAM usada. Nesta rodada: 464,02 → 457,92 CU (6,1 CU) em cerca de 4 h de VM ligada, ou seja, ~1,5 CU/h (o doc antigo dava 1,57). Usar menos memória só economiza CU se a geração ficar mais rápida, e aqui não ficou: o LTX usou a menor VRAM (7,93 GiB) e levou 660 a 727 s; o Wan usou 12,6 GiB e levou 233 s.
- CU estimada por peça (tempo de geração × ~1,5 CU/h; não li o consumo de cada peça, o `colab usage` só mostra o saldo): Wan imagem 0,10 · Wan texto 0,16 · LTX imagem 0,28 · LTX texto 0,31 · Hunyuan imagem 0,46 · Mochi 0,55 (1 s) · Hunyuan texto 0,79.
- A soma dos tempos de geração foi 6.287 s (1,75 h), cerca de 2,6 CU. **O resto (~3,5 CU, mais da metade da rodada) foi VM ligada em download de pesos (LTX 67 GB, Wan ~32 GB, Hunyuan, Mochi), carga, as seis tentativas que falharam e espera.** Acertar a receita na primeira tentativa custou mais CU do que escolher o modelo mais leve.
- Não testei GPU maior (L4 ou A100: cobra mais por hora e roda mais rápido).

## Prompts: o que valeu e o que não valeu
Prompt PromptLens em linha única, formato "still animado" do Prompt-Lens (`aprendizado_frontend`/`VELUNA/agents/prompt-lens`, `03_video/Still_animado.md`): 8 blocos, um gesto só que volta ao ponto de partida, luz descrita pelo comportamento, AVOID no fim. O texto base é o mesmo nos sete testes (`assets-src/videos-teste/abertos/gerar_pecas.py`, 178 a 182 palavras; só o bloco de composição muda entre texto e imagem).
- **Mochi lê 256 tokens**: o prompt de 310 foi cortado no fim. Para o Mochi, use uma versão curta.
- **O AVOID dentro do texto não impediu estrelas e fundo colorido** no Hunyuan (as duas peças). Hipótese, **não testada**: as variantes destiladas rodam sem guia negativa (CFG 1,0), então nomear "stars" no texto positivo só chama as estrelas. O teste controlado (mesma peça e semente, sem o bloco AVOID) ficou de fora por pedido do Gabriel de não complicar.
- LTX: a documentação do repositório pede um parágrafo corrido de até 200 palavras (o nosso tem 178).

## Como usar pelo Colab (o caminho que a frota pede)
1. **Peças**: JSON com `nome`, `prompt` (PromptLens), `imagem` (opcional, i2v) e os campos do modelo (docstring de `video_aberto.py`). Modelos em `assets-src/videos-teste/abertos/<modelo>.pecas.json`, gerados por `gerar_pecas.py`.
2. **Job**: `agentes/colab/jobs/exemplos/video-<hunyuan15|mochi|ltx25|wan22>.job.json` (sessão `vid-abertos`, T4 high-mem, limite de 6 h). `repo.ref` tem de apontar para um ramo **já empurrado** (a VM clona do GitHub).
3. **LTX só**: preparar a VM antes com `video_aberto_ltx_preparar.sh` (pesos de `comfyicu/LTX-2.5`, venv com `uv`, código oficial `ltx_pipelines`). Hunyuan e Mochi baixam sozinhos.
4. **Disparar e acompanhar** (comandos do `LEIA_PRIMEIRO_COLAB.md`):
```bash
MSYS_NO_PATHCONV=1 wsl -e bash -lc 'set -a; . ~/.config/a2a/colab.env; set +a; bash /mnt/c/dev/Sintetica/agentes/colab/a2a-colab.sh executar C:/caminho/video-ltx25.job.json'
MSYS_NO_PATHCONV=1 wsl -e bash -l /mnt/c/dev/Sintetica/agentes/colab/a2a-colab.sh estado vid-abertos
```
5. **Onde sai o arquivo**: `/content/a2a/vid-abertos/saida/<nome>.mp4` e `resultado.json` (tempos de difusão e de decodificação, ladrilho do VAE, VRAM e RAM de pico, erro quando não coube). Para trazer uma peça: `colab download -s vid-abertos /content/a2a/vid-abertos/saida/<nome>.mp4 <destino>` (funciona peça a peça, sem esperar o job) ou `a2a-colab.sh trazer vid-abertos <pasta> --saida`. Peso no Drive: `python scripts/pecas/drive_subir.py pecas-videos/abertos <arquivo.mp4>`.
6. **Comparar**: `python -I scripts/pecas/comparar_videos.py <saida-dir> <a.mp4> <b.mp4> ...` (mosaico com o instante em cada quadro, faixa lado a lado e `comparacao.json`).
7. **Desligar**: `a2a-colab.sh parar vid-abertos`.

## Armadilhas (cada uma custou uma execução; nenhuma é do modelo)
1. **Só uma T4 por vez na conta**: a segunda `colab new` volta `Allocation refused (precondition failed)`. Rode os modelos em fila na mesma VM.
2. **Offload por blocos fixava 28 GB na RAM** e a VM morria (`exit=-9`): use `low_cpu_mem_usage=True` no `enable_group_offload`.
3. **VAE fora do offload e na GPU**: o VAE em ladrilhos chama os submódulos direto, sem passar pelo gancho que sobe os pesos; com o VAE no offload a convolução falha com o peso na CPU.
4. **Decodifique o VAE separado da difusão** (`output_type="latent"` e depois `decodificar(...)` com ladrilho 256 → 128 → 96 → 64): o Hunyuan estoura num ladrilho de 256 px (10,34 GiB numa convolução) e o Mochi também (15,19 GiB); com 128 coube nos dois. Assim um estouro no VAE não perde os minutos de difusão.
5. **Mochi: o `encode_prompt` do diffusers não tem `no_grad`**: chamado fora dele, os embeddings carregam o grafo de autograd e mantêm vivas as cópias do T5 na GPU (medido: 13,49 GiB presos depois de devolver o T5 à CPU). Use `torch.no_grad()` e deixe o T5 na CPU, subindo à GPU só para codificar; o offload por blocos fica só no transformer.
6. **Checkpoint fica na pasta da VM**: reexecutar com outro `log.path` **não** zera o que a VM já considera feito. Para recomeçar de verdade, apague `/content/a2a/vid-abertos` na VM **e** use um `log.path` novo (o GitHub guarda o checkpoint do antigo). Um job "terminou em 10 s com sucesso" sem gerar nada é este caso.
7. **Falha de ambiente ainda grava o nome como "feito" no checkpoint** (a receita marca a peça mesmo com erro): a linha de erro fica no `resultado.json`; para refazer, use o passo 6.
8. **`pkill -f` dentro de um `colab exec` mata o próprio comando** (o padrão casa com a linha que o contém): mate por pid.
9. **Monitor expira em 30 min**: rearme; o job não para por isso.
