# Vídeos grátis para as peças do painel (Wan no Colab, geradores de navegador, Omni)

> Estudo prático de 2026-10-31 (chat `videos-gratis-wan`). Objetivo: produzir os loops curtos das peças (portas de doca, naves saindo, workers e spiders entrando em estações, interiores de planetas) **sem pagar nada**, e deixar uma esteira que os outros chats repitam sem perguntar. Regra do Gabriel: nenhuma compra de crédito, plano ou faturamento (`feedback-nenhuma-compra-de-api`). Este MD é atualizado a cada teste; a seção 9 é o diário de testes.

## 1. Achados que valem para todo mundo (ler primeiro)

1. **O CLI `colab` do WSL já está logado e cria VM de GPU por comando**, sem abrir o Colab no navegador: `colab new -s <nome> --gpu T4 --high-mem`, `colab exec -f script.py`, `colab upload/download`, `colab stop`. Esse é o caminho automatizado (nenhum clique do Gabriel). Conta tem Colab Pro (saldo de 267,01 CU em 31/10; T4 gasta ~1,57 CU/h). Só se usa o saldo que já existe; nada é comprado.
2. **VM T4 high-mem**: Tesla T4 15 GiB de VRAM, 50 GiB de RAM, 236 GB de disco, torch 2.11, diffusers 0.42.1, Python 3.13. Faltam `ftfy` e `sentencepiece` (o `wan_colab.sh` instala).
3. **O PC do Gabriel tem uma RTX 4050 Laptop com 6 GiB** (WSL com CUDA visível): serve para modelos pequenos, não para o Wan 5B sem quantização. Registrado como plano B.
4. **Gemini no navegador (conta do Gabriel, plano Pro) tem "Create video" com Gemini Omni**: aceita imagem, texto e vídeo; proporções só 16:9 e 9:16 (sem 1:1: entregar a peça centrada num quadro 16:9 preto e recortar depois).
5. **Wan Create (`create.wan.video`, Wan 3.0) exige login**; no navegador do app não há sessão. Tem `First&Last Frame`, 720P, 5 s e bônus diário gratuito de créditos. Criar conta fica com o Gabriel.
6. Claude in Chrome: nenhum navegador conectado hoje (`list_connected_browsers` vazio); o navegador do app é o único.

## 2. Tabela de decisão por tipo de animação (versão inicial, ajustada pelos testes abaixo)

| Tipo de animação | Caminho | Por quê |
|---|---|---|
| Luzes que pulsam, janelas piscando, portas deslizando, rotação simples, partículas | **Código** (CSS/SVG/canvas sobre a imagem parada) | custo zero, leve, loop perfeito, sem WebM |
| Loop simples e estático (peça parada com luz e movimento pontual), em lote | **Wan 2.2 5B no Colab pelo runner** (`agentes/colab/receitas/WAN.md`, fp16) | grátis (CU que já existem), ~4 min por peça de 2 s a 480 px, automatizado por comando |
| Volume e rapidez (várias peças por vez) | **Grok Imagine** (como hoje, `pecas-visuais.md` §3 passo 4) | 720p, primeiro e último quadro, vários por vez |
| Cena complexa (muitas ações, personagens, câmera) | **Gemini Omni** (navegador, aba Create video; ou Antigravity) | modelo mais forte; só 16:9 e 9:16 |
| Texto de prompt, revisão, notebooks, pós-processamento | **Workers de chat gratuitos** (DeepSeek, Kimi, Qwen) | não geram vídeo; ajudam a escrever |

## 9. Diário de testes (um bloco por teste: modelo, entrada, prompt, tempo, saída, defeitos)

### T1 a T3. Wan 2.2 TI2V-5B no Colab T4: falhas de ambiente (resolvidas)
- Sessão `wan-teste` criada com `colab new -s wan-teste --gpu T4 --high-mem` (pronta em segundos). Entrada: `fontes/estacao-vega.jpg` (1080, fundo preto).
- **Erro `NameError: name 'ftfy' is not defined`** em `pipeline_wan_i2v.py`: o diffusers só importa o `ftfy` se ele já existir quando o módulo é carregado. Instalar com `colab install` **não basta**, porque o kernel já importou o diffusers. Correção: instalar e **reiniciar o kernel** (`colab restart-kernel`) antes de rodar. O `wan_colab.sh` faz isso sempre (também libera a VRAM do job anterior).
- O mesmo vale para qualquer pacote opcional do diffusers (sentencepiece, imageio-ffmpeg): instalar antes do primeiro import ou reiniciar o kernel.

### T5. Gemini Omni no navegador (conta do Gabriel, plano Pro): FUNCIONOU
- **Entrada:** `estacao-vega.jpg` colocada no centro de um quadro 16:9 de fundo preto (ffmpeg `pad=1920:1080`), enviada ao Drive pela API do painel e anexada em "+" → More uploads → Add from Drive (o botão "Upload files" abre o seletor do sistema, que a ferramenta do navegador não alcança).
- **Como abrir:** gemini.google.com → "+" → **Create video** ("Create videos with Gemini Omni"). Proporções oferecidas: só **Landscape 16:9** e **Portrait 9:16**.
- **Prompt PromptLens (linha única, inglês):** `Looping animated plate of the attached sci-fi orbital ring station, SUBJECT: the same station with its two glowing violet hangar bays and the small ships docked at the left and right hangars, COMPOSITION: station centered at the exact same position and size as the image, fixed locked camera, pure black background #000000 filling the whole frame, 1:1 subject in a 16:9 canvas, LIGHT: only lights move, violet window and edge glow pulses softly, one small ship slowly leaves the left hangar and a small ship returns into the right hangar, thruster flicker, TREATMENT: cinematic photoreal, palette #030305 #7C3AED #C084FC #E9D5FF #5eead4, REGISTER: calm, 6 seconds, seamless loop where the last frame equals the first, AVOID: camera movement, zoom, rotation of the station, morphing, text, logo, watermark, CGI cartoon, over-HDR.`
- **Tempo:** menos de 2 minutos até "Your video is ready". **Saída:** MP4 **1280x720, 24 fps, 10 s** (o prompt pediu 6 s; a duração é decidida pelo Omni), H.264 + AAC, 3,9 MB.
- **Qualidade:** a estação ficou fixa, as luzes violeta pulsam, as naves **saem e entram pelos hangares** de verdade (ação que o Grok com quadros não faz bem). Fundo praticamente preto (canto = RGB 1,2,1), com estrelas fracas que o Omni acrescentou.
- **Defeitos:** (1) **não fecha o loop**: o último quadro não é o primeiro (a nave termina fora de cena); fechar com ping-pong ou fade cruzado. (2) As naves saem do quadro e **o recorte quadrado 720x720 as corta** nas bordas: para peça 1:1, ponha a estação a ~60% da altura no quadro 16:9 e recorte 1:1 mais largo, ou use o 16:9 inteiro. (3) Tem trilha de áudio (tirar com `-an`). (4) Estrelas fracas viram pontos no alfa (aceitável sobre o céu da galáxia).
- **Trazer o arquivo sem download:** `fetch(video.currentSrc, {credentials:'include'})` na própria página (a CSP do Gemini deixa), `FileReader.readAsDataURL`, o resultado cai num arquivo e `python scripts/pecas/salvar_do_navegador.py <resultado> <destino.mp4>`.
- **Alfa:** `ffmpeg -vf crop=720:720:280:0 -an` e `bash scripts/pecas/alfa.sh vega-omni-1x1.mp4 vega-omni-loop.webm 384` → **WebM VP9 com alfa de verdade** (748 KB, `alpha_mode=1`); conferido sobre fundo verde: sem quadrado preto. Sem a máscara do corpo o metal escuro fica translúcido (usar `<peca>-corpo.png` de `fonte_quadrada.py`).
- Arquivos: `C:\dev\_painel_assets_originais\videos-teste\vega-omni-16x9.mp4`, `vega-omni-1x1.mp4`, `vega-omni-loop.webm` (fora do Git; amostra pequena em `assets-src/videos-teste/`).

### T6. VPS e Antigravity (`agy`)
- SSH à VPS (`srv2113244`) funciona com a chave `sintetica_vps`. O `agy` 1.4.12 existe só para o usuário `sintetica` (`su - sintetica -c agy`), logado.
- `agy models` lista apenas modelos de **texto e código** (Gemini 4 Argon, Gemini 3.8 Flash, Claude Opus/Sonnet 5.5, GPT-OSS 120B): **nenhum modelo de vídeo**. O Omni de vídeo se aciona pelo **navegador** (T5). Não foi gasto prompt do `agy` para tentar vídeo.

### T7. Workers de chat gratuitos
- **DeepSeek** (`chat.deepseek.com`): no navegador do app pede login; o botão "Log in with Google" fica girando (a janela pop-up do Google não abre no navegador embutido). O Gabriel disse (31/10) que o login é com o mesmo Google dos outros serviços; precisa ser feito uma vez num navegador que abra pop-up, ou usar o Chrome onde o Grok já tem o worker DeepSeek.
- **Wan Create** (`create.wan.video`, Wan 3.0): pede login ("Log in to grab daily bonus"); sem sessão no navegador do app. Tem Reference to Video, **First&Last Frame**, Video Edit, 720P, 5 s.

### T8. Geradores de navegador com cota gratuita (levantamento; **não testados** porque exigem conta nova)
Fontes: blogs comparativos de 2026 (`dreamina.capcut.com`, `pixflow.net`, `morphed.app`, `toolchase.com`), todos [terceiro] e divergentes entre si; conferir na página oficial antes de contar com o número. Criar conta nova fica com o Gabriel.

| Gerador | Cota grátis citada | Observação |
|---|---|---|
| **Gemini Omni** (conta do Gabriel, Pro) | testado: 1 vídeo sem aviso de limite | 1280x720, 10 s, 16:9 ou 9:16, ver T5 |
| **Grok Imagine** (conta do Gabriel) | já em uso pelo painel | 720p com primeiro e último quadro, 6/10/15 s (`pecas-visuais.md`) |
| Wan Create (Wan 3.0) | bônus diário de créditos ao logar | tem First&Last Frame, 720P, 5 s; exige login |
| Kling | ~66 créditos/dia, 5 s, marca d'água, ~720p | exige conta |
| PixVerse | ~60 créditos/dia renováveis | blogs divergem sobre marca d'água |
| Krea | 100 unidades/dia | exige conta |
| Hailuo, Luma, Pika, Vidu | cotas diárias/mensais pequenas | sem dado confiável de marca d'água e de primeiro/último quadro |
| Wan 2.2 aberto (local ou Colab) | sem limite, sem marca d'água | é o caminho deste MD |

### T9. Wan 2.2 pelo runner do Colab (receita `agentes/colab/receitas/WAN.md`): FUNCIONOU
- Job `agentes/colab/jobs/exemplos/wan-video.job.json` (sessão `wan-teste`, T4 high-mem), log no ramo `logs/colab` em `logs/colab/wan-video-fundicao`, peças em `assets-src/videos-teste/fundicao-wan.pecas.json` (PromptLens).
- Peça real: **fundição** da galáxia (indústria de GPU). fp16 a 480 px, 49 quadros, 25 passos: **223 s**, 12,54 GiB; bf16: 913 s com a mesma qualidade. Loop com ping-pong + `alfa.sh` → `assets-src/videos-teste/fundicao-wan-loop.webm` (417 KB, alfa de verdade). MP4 no Drive `pecas-videos/wan`.
- `last_image` não fecha o loop no 5B (SSIM primeiro/último 0,82). Nuvens por texto (t2v, pedido da Galáxia): 369 s, finas, mas apagam ao longo do clipe.
- Três falhas de memória até estabilizar; armadilhas na receita.

## 10. Comparação dos caminhos grátis (31/10, depois dos testes)
| Caminho | Qualidade | Tempo por peça | Loop | Ação complexa | Automação | Limite |
|---|---|---|---|---|---|---|
| **Wan 2.2 5B, Colab T4, fp16** | boa a 480 px; estrutura fixa, fundo limpo | ~4 min (2 s) | não fecha sozinho: ping-pong | fraca (luz, faísca, brilho) | total, por comando, sem clique | CU da conta (~1,6 CU/h) |
| **Gemini Omni** (navegador) | a melhor; 1280x720 | < 2 min (10 s) | não fecha: fade cruzado | **forte** (naves entram e saem) | navegador, com upload pelo Drive | cota do plano Pro do Gabriel |
| **Grok Imagine** | 720p | ~1 min | primeiro e último quadro | média | navegador | cota da conta |
| Wan Create, Kling, PixVerse, Krea | não testados | — | Wan Create tem First&Last Frame | — | exigem conta nova (fica com o Gabriel) | créditos diários |

Decisão: peça parada com luz e brilho → Wan no Colab em lote (fp16); cena com ação → Omni; volume com primeiro e último quadro → Grok; pulso puro → código.

## 11. Hunyuan 1.5, LTX 2.5 e Mochi 1 no Colab, com o Wan 2.2 de referência (03/11)
> Pedido do Gabriel: "testar o uso também de Mochi 1 e HunyuanVideo 1.5 e LTX 2.5 que são também opensource, vendo no que cada um é útil e porquê". Receita, números completos, armadilhas e caminho de uso: `agentes/colab/receitas/VIDEOS_ABERTOS.md`. **Uma peça por combinação** (a fundição), um prompt PromptLens, uma semente, 2 s (Mochi 1 s): indício, não estatística. Máximos de resolução e duração **não testados**.

| Peça | Tempo | VRAM | SSIM 1º/último | Peça muda | Fundo preto | Resumo |
|---|---|---|---|---|---|---|
| Wan i2v 512 | **233 s** | 12,62 GiB | **0,983** | 15,3% | 95,4% | estrutura firme, brasa e disco pulsam, sem estrelas |
| Wan t2v 832x480 | 370 s | 13,54 GiB | 0,998 | 0,6% | 92,3% | quase parado, geometria simplificada |
| LTX i2v 512 | 660 s | **7,93 GiB** | 0,655 | 20,1% | **99,1%** | fundo mais limpo, mas a peça gira |
| LTX t2v 832x448 | 727 s | 7,93 GiB | 0,220 | 34,8% | 97,5% | mais fotográfico, não segue o assunto, câmera se mexe |
| Hunyuan i2v 640 | 1.094 s | 14,45 GiB | 0,944 | **1,7%** | 91,8% | peça mais firme; estrelas no fundo |
| Hunyuan t2v 848x480 | 1.893 s | 14,47 GiB | 0,850 | 0,7% | 3,4% | cumpre o gesto; fundo roxo com estrelas, visual de brinquedo |
| Mochi t2v 848x480, 1 s | 1.310 s | 10,62 GiB | 0,753 | 13,5% | 83,8% | boa textura e luz, composição própria |

Decisão: **loop de peça parada com imagem aprovada continua sendo o Wan (i2v)**; os três novos entram como opções de Worker para o que o Wan não faz bem (LTX: movimento e câmera; Hunyuan: estrutura fiel e gesto por texto, com fundo a limpar; Mochi: textura curta). Comparativo visual (mosaicos e faixa lado a lado) em `assets-src/videos-teste/abertos/resultados/comparacao.jpg`; MP4 no Drive `pecas-videos/abertos`. Nenhuma dessas peças foi para a tela, então o upscaling no Gemini não foi aplicado.
