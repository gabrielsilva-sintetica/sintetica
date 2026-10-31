# Receita: loops de vídeo grátis com Wan 2.2 numa VM T4 do Colab

> Testada de ponta a ponta em 31/10/2026 (chat `videos-gratis-wan`). Custo: só as unidades de computação (CU) que a conta já tem (T4 high-mem ~1,57 CU/h); nada é comprado. Estudo completo e comparação com os outros geradores: `docs/integracoes/videos-gratis-e-wan.md`.

## Para que serve
Animação **simples e estática** de uma peça parada de fundo preto: luzes que pulsam, núcleo que brilha, faísca, fumaça, nuvem que corre. A estrutura fica no lugar. Cena com ação (nave entrando no hangar, personagem) vai ao **Gemini Omni** no navegador; volume rápido vai ao **Grok Imagine**.

## Passo a passo (do Git Bash ou PowerShell; o runner roda no WSL)
1. Escreva as peças num JSON (modelo: `assets-src/videos-teste/fundicao-wan.pecas.json`), com um prompt **PromptLens** em linha única por peça. Com `imagem`, anima a imagem (i2v); sem `imagem`, gera do texto (t2v, para nuvens e texturas).
2. Copie o job `agentes/colab/jobs/exemplos/wan-video.job.json`, troque `name` (uma sessão por frente), `inputs` (imagem e JSON) e `log.path`. O `repo.ref` tem de apontar para um ramo **já empurrado** que tenha a receita (a VM clona do GitHub).
3. Disparar, acompanhar, trazer e desligar:
```bash
MSYS_NO_PATHCONV=1 wsl -e bash -lc 'set -a; . ~/.config/a2a/colab.env; set +a; bash /mnt/c/dev/Sintetica/agentes/colab/a2a-colab.sh executar C:/caminho/wan-video.job.json'
MSYS_NO_PATHCONV=1 wsl -e bash -l /mnt/c/dev/Sintetica/agentes/colab/a2a-colab.sh estado <sessao>
MSYS_NO_PATHCONV=1 wsl -e bash -l /mnt/c/dev/Sintetica/agentes/colab/a2a-colab.sh trazer <sessao> C:/dev/_painel_assets_originais/videos-teste/<pasta> --saida
MSYS_NO_PATHCONV=1 wsl -e bash -l /mnt/c/dev/Sintetica/agentes/colab/a2a-colab.sh parar <sessao>
```
4. Peso no Drive, não no Git: `python scripts/pecas/drive_subir.py pecas-videos/wan <arquivo.mp4>` (pasta dentro da raiz do Drive do painel).
5. Fechar o loop, limpar o fundo e tirar o fundo:
   - loop: `bash scripts/pecas/loop_fechar.sh <in.mp4> <loop.mp4> [pingpong|xfade]` (mede o SSIM antes/depois, CRF ≤ 18);
   - máscara do corpo no mesmo enquadramento da original (o Wan anima a imagem inteira): `python scripts/pecas/corpo_mascara.py <original> <peca>-corpo.png <lado>`;
   - ruído colorido do fundo nos quadros finais: `bash scripts/pecas/fundo_limpo.sh <loop.mp4> limpo.mp4 <peca>-corpo.png 20`;
   - alfa: `bash scripts/pecas/alfa.sh limpo.mp4 <peca>-loop.webm <lado> - <peca>-corpo.png` (sem a máscara o metal escuro fica translúcido).
```bash
bash scripts/pecas/loop_fechar.sh in.mp4 pingpong.mp4 pingpong
```
(`trim=start_frame=1:end_frame=$((QUADROS - 1))`: em `trim` o `end_frame` é exclusivo, tirando o quadro 0 e o último do trecho invertido sem repetir as pontas.)

## Números medidos (T4 15 GiB, 50 GiB de RAM, diffusers 0.42.1, torch 2.11)
| Peça | Modo | Tamanho | Quadros | Passos | Geração | VRAM de pico |
|---|---|---|---|---|---|---|
| estação do Vega (`wan_colab.sh`) | i2v bf16, último = primeiro | 480x480 | 49 (2 s) | 25 | 956 s | 14,27 GiB |
| fundição (`wan_video.py`) | i2v bf16, último = primeiro | 480x480 | 49 (2 s) | 25 | 913 s | 14,26 GiB |
| fundição | i2v **fp16**, último = primeiro | 480x480 | 49 (2 s) | 25 | **223 s** | 12,54 GiB |
| fundição | i2v fp16, sem último quadro | 480x480 | 49 (2 s) | 25 | 229 s | 12,54 GiB |
| nuvens (pedido da Galáxia) | t2v fp16 | 512x512 | 73 (3 s) | 25 | 369 s | 10,28 GiB |
| estações GVI k2con-parcerias e iocus-webapp (job `assets-src/gvi/wan-gvi.job.json`) | i2v fp16, último = primeiro | **704x704** | 73 (3 s → 6 s em ping-pong) | 25 | 744 s e 751 s | 13,74 GiB |

- **Use fp16 na T4** (ela não tem bf16 nativo): 4x mais rápido, mesma qualidade visual. O bf16 fica para GPU L4/A100.
- Qualidade: estrutura fixa, cadinho pulsando, fundo preto limpo nas três versões da fundição. No fp16 aparecem faíscas verde-água no braço da esquerda no fim (cor fora da paleta). As nuvens por texto ficaram finas e lavanda, mas **apagam ao longo do clipe** em vez de correr de modo uniforme: para textura em movimento contínuo, prefira i2v a partir de uma imagem de nuvem.
- Custo do dia (três execuções com falha e uma com quatro peças, VM aberta ~1h10): 266,35 → 264,78 CU.

- Modelo baixado uma vez por VM (~32 GB no cache do Hugging Face, alguns minutos). Carga do pipeline com o cache: ~15 s.
- bf16: ~33 s por passo a 480 px; fp16: ~8 s. O tempo cresce com lado² × quadros: 704 px com 121 quadros fica na casa de 1 h por peça.

## Armadilhas (cada uma custou uma execução)
1. **`ftfy` ausente**: o diffusers só enxerga o `ftfy` se ele existir antes do import. No runner, o `setup.pip` do job instala antes do processo do script; em kernel interativo, instale e reinicie o kernel.
2. **Falta de memória na T4 com o offload padrão**: o `enable_model_cpu_offload` deixava o VAE (fp32) na GPU junto do codificador de texto UMT5-XXL (5,7 bilhões de parâmetros, 10,6 GiB em bf16) e estourava os 15 GiB. Correção na receita: o codificador fica **fora do pipeline** (`text_encoder=None`, classe `Texto`), sobe à GPU só para codificar e volta à CPU.
3. **fp16 no codificador de texto**: o UMT5 mantém as camadas `wo` em fp32 quando carregado em fp16 e não cabe; ele fica sempre em bf16. O `dtype` da peça vale só para o transformer.
4. **Não converta o transformer com `.to(dtype)`**: o diffusers mantém `rope`, `time_embedder`, `scale_shift_table` e as normas em fp32 de propósito. Use `dtype=` no `from_pretrained` (`torch_dtype` está obsoleto). Ver só o tipo do primeiro parâmetro engana (aparece fp32).
5. **`last_image` não fecha o loop no 5B**: o último quadro não volta ao primeiro (SSIM 0,83 entre o primeiro e o último, igual ao do meio). Feche por ping-pong ou fade cruzado.
6. **Prompt longo**: passe `max_sequence_length=512` (o padrão do `encode_prompt` é 226 e corta o PromptLens).
7. **Dois pipelines na RAM matam a VM** (`exit=-9`): ao trocar de i2v para t2v, solte o anterior antes de carregar (`pipe = None`, `gc.collect()`), como a receita faz.
8. **Sessão reaproveitada**: o `a2a-colab.sh iniciar` marca uma sessão existente como "não criada por mim" e o `parar` se recusa a desligá-la. Se a sessão é da sua frente, grave `~/.a2a/colab/<sessao>.json` com `"criada_por_mim": true` antes, ou use um nome novo.
