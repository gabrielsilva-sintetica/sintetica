# receitas/ — scripts retomáveis para a VM

Todos usam `a2a_colab.Checkpoint` (pulam o que já foi feito) e `progresso()`.
| Script | Faz | Estado de teste |
|---|---|---|
| `converter_imagens.py` | PNG/JPG/TIFF → WebP e AVIF, com redução de largura e `resumo.json` | não testado fora da VM |
| `extrair_quadros.py` | quadros JPEG e áudio mono 16 kHz de vídeos (ffmpeg) | não testado fora da VM |
| `transcrever.py` | faster-whisper (GPU) → `.txt` e `.srt`; `--seco` só mostra o plano | não testado fora da VM |
O ciclo do runner (clonar, executar, logar, retomar) está testado com um script de teste; as receitas dependem de pacotes que só a VM tem.
