# receitas/ — scripts retomáveis para a VM

Todos usam `a2a_colab.Checkpoint` (pulam o que já foi feito) e `progresso()`.
| Script | Faz | Estado de teste |
|---|---|---|
| `converter_imagens.py` | PNG/JPG/TIFF → WebP e AVIF, com redução de largura e `resumo.json` | não testado fora da VM |
| `extrair_quadros.py` | quadros JPEG e áudio mono 16 kHz de vídeos (ffmpeg) | não testado fora da VM |
| `wan_video.py` | imagem parada de fundo preto → loop MP4 com Wan 2.2 TI2V-5B (T4 high-mem), uma peça por item de `--pecas`, `resultado.json` com tempo e VRAM; job `jobs/exemplos/wan-video.job.json`; receita completa em `WAN.md` | testado na VM (31/10) |
| `upscale_fidelidade.py` | foto real (carro, pessoa) → PNG 4K por CNN de super-resolução (Real-ESRNet/Real-ESRGAN via `spandrel`), sem prompt e sem corte; candidatos lado a lado, sha256 de pesos e saídas, PSNR de consistência; job `jobs/exemplos/upscale-fidelidade.job.json` (sem `repo`: o script sobe por `inputs`, `run.command`). **Só o `realesrnet-x4` passou na foto-piloto** (frente `lps-gustavo-brasil`, 05/11/2026); os de GAN trocam letra de placa | testado na VM (05/11/2026, T4, 64 s por foto de 1920×825, ~0,02 CU) |
| `video_aberto.py` + `video_aberto_ltx_preparar.sh` | HunyuanVideo 1.5, Mochi 1 e LTX 2.5 (`--modelo hunyuan15\|mochi\|ltx25`) numa T4, texto ou imagem para vídeo, uma peça por item de `--pecas`, `resultado.json` com difusão, VAE, VRAM e RAM; jobs `jobs/exemplos/video-<modelo>.job.json`; números, usos e armadilhas em `VIDEOS_ABERTOS.md` | testado na VM (03/11): as 7 peças rodaram; o `.sh` do LTX roda em pedaços, não testado como arquivo único |
| `ampliar_esrgan.py` + `ampliar_pelo_drive.sh` | Real-ESRGAN x4plus na T4 (fp16, ladrilhos 256/16), peças da galáxia a 4096, troca pelo Drive `pecas-ampliacao/entrada → saida`; receita em `ESRGAN.md` | testado ponta a ponta (31/10): ~12 s por peça |
| `transcrever.py` | faster-whisper (GPU) → `.txt` e `.srt`; `--seco` só mostra o plano | não testado fora da VM |
O ciclo do runner (clonar, executar, logar, retomar) está testado com um script de teste; as receitas dependem de pacotes que só a VM tem.
