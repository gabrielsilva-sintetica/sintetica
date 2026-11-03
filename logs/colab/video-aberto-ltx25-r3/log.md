# Log do job `vid-abertos`

- **Projeto:** painel-a2a  ·  **Estado:** succeeded  ·  **Fase:** finalizando
- **Execução (run_id):** `1c14592f-fe39-483f-9ce2-c2a2aac398ec`  ·  **Duração:** 12 min 15 s  ·  **Batimentos:** 2
- **Repositório:** `https://github.com/gabrielsilva-sintetica/sintetica.git` em `claude/feat-videos-abertos-colab-20acaf`
- **Retomado de checkpoint:** 1 item(ns) já concluído(s)
- **Itens concluídos agora:** 2
- **Último passo informado:** pronto ltx-t2v-2s  ·  **Percentual:** 100
- **Código de saída:** 0  ·  **Motivo:** -

## Artefatos (peso fica fora do Git)
- `ltx-i2v-2s.mp4` — 431536 bytes · sha256 `1de1b60ac1c6…`
- `ltx-t2v-2s.mp4` — 481922 bytes · sha256 `649679625e5b…`
- `resultado.json` — 568 bytes · sha256 `3b23d02ac9a3…`

## Últimas linhas da saída
```text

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
INFO:ltx_pipelines.utils.blocks.diffusion_stage:Running denoising loop (8 steps, video latent (1, 128, 7, 7, 13), audio latent (1, 8, 51, 16) @ 24.0 fps)

  0%|          | 0/8 [00:00<?, ?it/s]
 12%|█▎        | 1/8 [00:09<01:09,  9.86s/it]
 25%|██▌       | 2/8 [00:20<01:02, 10.41s/it]
 38%|███▊      | 3/8 [00:32<00:54, 10.89s/it]
 50%|█████     | 4/8 [00:43<00:44, 11.09s/it]
 62%|██████▎   | 5/8 [00:54<00:32, 10.94s/it]
 75%|███████▌  | 6/8 [01:04<00:21, 10.73s/it]
 88%|████████▊ | 7/8 [01:14<00:10, 10.57s/it]
 88%|████████▊ | 7/8 [01:25<00:12, 12.16s/it]
INFO:ltx_pipelines.utils.blocks.video_upsampler:Building video encoder + spatial upsampler from /content/pesos/ltx-2.5/latent_upscale_models/ltx-2.5-latent-spatial-upscaler-x2-bf16-1.0.safetensors
INFO:ltx_pipelines.utils.blocks.diffusion_stage:Building transformer (streaming) from /content/pesos/ltx-2.5/diffusion_models/ltx-2.5-22b-distilled-transformer-bf16.safetensors
INFO:ltx_core.model.transformer.model:Building transformer with attention backends -- self: SDPA[CUDNN_ATTENTION>FLASH_ATTENTION>EFFICIENT_ATTENTION>MATH], masked: SDPA[CUDNN_ATTENTION>FLASH_ATTENTION>EFFICIENT_ATTENTION>MATH]
INFO:ltx_pipelines.utils.blocks.diffusion_stage:Running denoising loop (3 steps, video latent (1, 128, 7, 14, 26), audio latent (1, 8, 51, 16) @ 24.0 fps)

  0%|          | 0/3 [00:00<?, ?it/s]
 33%|███▎      | 1/3 [00:36<01:13, 36.82s/it]
 67%|██████▋   | 2/3 [01:12<00:36, 36.39s/it]
 67%|██████▋   | 2/3 [01:49<00:54, 54.97s/it]
INFO:ltx_pipelines.utils.blocks.video_decoder:Building video decoder from /content/pesos/ltx-2.5/vae/ltx-2.5-video-vae-conv-bf16.safetensors
INFO:ltx_pipelines.utils.blocks.audio_decoder:Building audio decoder + vocoder from /content/pesos/ltx-2.5/vae/ltx-2.5-audio-vae-bf16.safetensors

  0%|          | 0/1 [00:00<?, ?it/s]
100%|██████████| 1/1 [00:00<00:00,  8.95it/s]
100%|██████████| 1/1 [00:00<00:00,  8.93it/s]
INFO:ltx_pipelines.utils.media_io.encode:Video saved to /content/a2a/vid-abertos/saida/ltx-t2v-2s.mp4

RESULTADO {"nome": "ltx-t2v-2s", "modelo": "ltx25", "frames": 49, "fps": 24, "passos": null, "dtype": "fp8-cast", "modo": "t2v", "carga_s": null, "geracao_s": 726.6, "largura": 832, "altura": 448, "vram_smi_gib": 7.93, "ram_pico_gib": 37.9, "duracao_s": 2.04}
VIDEO_ABERTO_OK modelo=ltx25 pecas=2
```
