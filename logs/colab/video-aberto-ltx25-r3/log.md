# Log do job `vid-abertos`

- **Projeto:** painel-a2a  ·  **Estado:** succeeded  ·  **Fase:** finalizando
- **Execução (run_id):** `2bb118d7-4ae7-4acc-af1a-9c2fc6ffb804`  ·  **Duração:** 11 min 8 s  ·  **Batimentos:** 2
- **Repositório:** `https://github.com/gabrielsilva-sintetica/sintetica.git` em `claude/feat-videos-abertos-colab-20acaf`
- **Retomado de checkpoint:** 0 item(ns) já concluído(s)
- **Itens concluídos agora:** 1
- **Último passo informado:** pronto ltx-i2v-2s  ·  **Percentual:** 100
- **Código de saída:** 0  ·  **Motivo:** -

## Artefatos (peso fica fora do Git)
- `ltx-i2v-2s.mp4` — 431536 bytes · sha256 `1de1b60ac1c6…`
- `resultado.json` — 285 bytes · sha256 `394211833285…`

## Últimas linhas da saída
```text

INFO:ltx_pipelines.utils.constants:Checkpoint declares model_version=2.5.0 (parsed as (2, 5, 0))
INFO:ltx_pipelines.utils.constants:Checkpoint declares model_version=2.5.0 (parsed as (2, 5, 0))
INFO:ltx_pipelines.utils.constants:Checkpoint declares model_version=2.5.0 (parsed as (2, 5, 0))
INFO:ltx_pipelines.utils.blocks.prompt_encoder:Building text encoder from /content/pesos/ltx-2.5/text_encoders/gemma4-12b-with-proj-ltx-2.5-bf16.safetensors
/content/ltxenv/lib/python3.13/site-packages/triton/knobs.py:504: UserWarning: TRITON_DEFAULT_FP_FUSION is unset: defaulting to FP fusion ENABLED for backward compatibility in Triton 3.9. The default will change to DISABLED in Triton 3.10; set TRITON_DEFAULT_FP_FUSION=1 to keep fusion enabled or =0 to adopt the new default early and silence this warning.
  warn_once(FP_FUSION_DEFAULT_WARNING)
INFO:ltx_pipelines.utils.blocks.prompt_encoder:Text encoder done, building embeddings processor from ('/content/pesos/ltx-2.5/diffusion_models/ltx-2.5-22b-distilled-transformer-bf16.safetensors', '/content/pesos/ltx-2.5/text_encoders/gemma4-12b-with-proj-ltx-2.5-bf16.safetensors')
INFO:ltx_pipelines.utils.blocks.prompt_encoder:Prompt encoding complete
INFO:ltx_pipelines.chunks.planner:Plan: 1 chunks
INFO:ltx_pipelines.utils.blocks.diffusion_stage:Building transformer (streaming) from /content/pesos/ltx-2.5/diffusion_models/ltx-2.5-22b-distilled-transformer-bf16.safetensors
INFO:ltx_core.model.transformer.model:Building transformer with attention backends -- self: SDPA[CUDNN_ATTENTION>FLASH_ATTENTION>EFFICIENT_ATTENTION>MATH], masked: SDPA[CUDNN_ATTENTION>FLASH_ATTENTION>EFFICIENT_ATTENTION>MATH]
INFO:ltx_pipelines.utils.blocks.diffusion_stage:Running denoising loop (8 steps, video latent (1, 128, 7, 8, 8), audio latent (1, 8, 51, 16) @ 24.0 fps)

  0%|          | 0/8 [00:00<?, ?it/s]
 12%|█▎        | 1/8 [00:07<00:55,  7.88s/it]
 25%|██▌       | 2/8 [00:16<00:49,  8.17s/it]
 38%|███▊      | 3/8 [00:24<00:42,  8.41s/it]
 50%|█████     | 4/8 [00:33<00:34,  8.63s/it]
 62%|██████▎   | 5/8 [00:42<00:25,  8.66s/it]
 75%|███████▌  | 6/8 [00:50<00:17,  8.54s/it]
 88%|████████▊ | 7/8 [00:59<00:08,  8.41s/it]
 88%|████████▊ | 7/8 [01:07<00:09,  9.60s/it]
INFO:ltx_pipelines.utils.blocks.video_upsampler:Building video encoder + spatial upsampler from /content/pesos/ltx-2.5/latent_upscale_models/ltx-2.5-latent-spatial-upscaler-x2-bf16-1.0.safetensors
INFO:ltx_pipelines.utils.blocks.diffusion_stage:Building transformer (streaming) from /content/pesos/ltx-2.5/diffusion_models/ltx-2.5-22b-distilled-transformer-bf16.safetensors
INFO:ltx_core.model.transformer.model:Building transformer with attention backends -- self: SDPA[CUDNN_ATTENTION>FLASH_ATTENTION>EFFICIENT_ATTENTION>MATH], masked: SDPA[CUDNN_ATTENTION>FLASH_ATTENTION>EFFICIENT_ATTENTION>MATH]
INFO:ltx_pipelines.utils.blocks.diffusion_stage:Running denoising loop (3 steps, video latent (1, 128, 7, 16, 16), audio latent (1, 8, 51, 16) @ 24.0 fps)

  0%|          | 0/3 [00:00<?, ?it/s]
 33%|███▎      | 1/3 [00:25<00:50, 25.15s/it]
 67%|██████▋   | 2/3 [00:52<00:26, 26.31s/it]
 67%|██████▋   | 2/3 [01:17<00:38, 38.63s/it]
INFO:ltx_pipelines.utils.blocks.video_decoder:Building video decoder from /content/pesos/ltx-2.5/vae/ltx-2.5-video-vae-conv-bf16.safetensors
INFO:ltx_pipelines.utils.blocks.audio_decoder:Building audio decoder + vocoder from /content/pesos/ltx-2.5/vae/ltx-2.5-audio-vae-bf16.safetensors

  0%|          | 0/1 [00:00<?, ?it/s]
100%|██████████| 1/1 [00:00<00:00, 10.32it/s]
INFO:ltx_pipelines.utils.media_io.encode:Video saved to /content/a2a/vid-abertos/saida/ltx-i2v-2s.mp4

RESULTADO {"nome": "ltx-i2v-2s", "modelo": "ltx25", "frames": 49, "fps": 24, "passos": null, "dtype": "fp8-cast", "modo": "i2v", "carga_s": null, "geracao_s": 659.5, "largura": 512, "altura": 512, "vram_smi_gib": 7.93, "ram_pico_gib": 37.9, "duracao_s": 2.04}
VIDEO_ABERTO_OK modelo=ltx25 pecas=1
```
