# Log do job `vid-abertos`

- **Projeto:** painel-a2a  ·  **Estado:** running  ·  **Fase:** executando
- **Execução (run_id):** `e8910952-b4cf-4678-a06f-eccdb179ca14`  ·  **Duração:** 25 min 9 s  ·  **Batimentos:** 5
- **Repositório:** `https://github.com/gabrielsilva-sintetica/sintetica.git` em `claude/feat-videos-abertos-colab-20acaf`
- **Retomado de checkpoint:** 0 item(ns) já concluído(s)
- **Itens concluídos agora:** 1
- **Último passo informado:** gerando hy-t2v-2s  ·  **Percentual:** 33

## Últimas linhas da saída
```text
 67%|██████▋   | 8/12 [05:25<02:45, 41.32s/it]
 75%|███████▌  | 9/12 [06:06<02:04, 41.43s/it]
 83%|████████▎ | 10/12 [06:48<01:22, 41.46s/it]
 92%|█████████▏| 11/12 [07:30<00:41, 41.76s/it]
100%|██████████| 12/12 [08:12<00:00, 41.80s/it]
100%|██████████| 12/12 [08:12<00:00, 41.06s/it]
RESULTADO {"nome": "hy-i2v-2s", "modelo": "hunyuan15", "frames": 49, "fps": 24, "passos": 12, "dtype": "fp16", "tokens_prompt": null, "modo": "i2v", "carga_s": 78.0, "geracao_s": 1094.1, "difusao_s": 559.1, "decodificacao_s": 535.1, "vae_ladrilho": 128, "vae_tentativas": ["ladrilho 256: CUDA out of memory. Tried to allocate 10.34 GiB. GPU 0 has a total capacity of 14.56 GiB o"], "vram_torch_gib": 
/usr/local/lib/python3.13/dist-packages/huggingface_hub/utils/_validators.py:206: UserWarning: The `local_dir_use_symlinks` argument is deprecated and ignored in `hf_hub_download`. Downloading to a local directory does not use symlinks anymore.
  warnings.warn(

Fetching 7 files:   0%|          | 0/7 [00:00<?, ?it/s]
Fetching 7 files: 100%|██████████| 7/7 [00:00<00:00, 1076.21it/s]

Loading checkpoint shards:   0%|          | 0/7 [00:00<?, ?it/s]
Loading checkpoint shards:  14%|█▍        | 1/7 [00:17<01:46, 17.68s/it]
Loading checkpoint shards:  29%|██▊       | 2/7 [00:35<01:27, 17.47s/it]
Loading checkpoint shards:  43%|████▎     | 3/7 [00:52<01:10, 17.53s/it]
Loading checkpoint shards:  57%|█████▋    | 4/7 [01:09<00:52, 17.48s/it]
Loading checkpoint shards:  71%|███████▏  | 5/7 [01:26<00:34, 17.24s/it]
Loading checkpoint shards:  86%|████████▌ | 6/7 [01:44<00:17, 17.24s/it]
Loading checkpoint shards: 100%|██████████| 7/7 [01:56<00:00, 15.63s/it]
Loading checkpoint shards: 100%|██████████| 7/7 [01:56<00:00, 16.62s/it]
/usr/local/lib/python3.13/dist-packages/huggingface_hub/utils/_validators.py:206: UserWarning: The `local_dir_use_symlinks` argument is deprecated and ignored in `hf_hub_download`. Downloading to a local directory does not use symlinks anymore.
  warnings.warn(
Warning: You are sending unauthenticated requests to the HF Hub. Please set a HF_TOKEN to enable higher rate limits and faster downloads.
WARNING:huggingface_hub.utils._http:Warning: You are sending unauthenticated requests to the HF Hub. Please set a HF_TOKEN to enable higher rate limits and faster downloads.
/usr/local/lib/python3.13/dist-packages/huggingface_hub/utils/_validators.py:206: UserWarning: The `local_dir_use_symlinks` argument is deprecated and ignored in `hf_hub_download`. Downloading to a local directory does not use symlinks anymore.
  warnings.warn(
Guiders are currently an experimental feature under active development. The API is subject to breaking changes in future releases.

Loading pipeline components...:   0%|          | 0/8 [00:00<?, ?it/s]

Loading weights:   0%|          | 0/338 [00:00<?, ?it/s][A

Loading weights:  16%|█▌        | 53/338 [00:00<00:00, 518.92it/s][A

Loading weights:  36%|███▌      | 122/338 [00:00<00:00, 597.83it/s][A

Loading weights:  54%|█████▍    | 182/338 [00:00<00:00, 534.86it/s][A

Loading weights:  70%|███████   | 237/338 [00:00<00:00, 528.91it/s][A
Loading weights: 100%|██████████| 338/338 [00:00<00:00, 643.57it/s]

Loading pipeline components...:  25%|██▌       | 2/8 [00:00<00:02,  2.99it/s]

Loading weights:   0%|          | 0/111 [00:00<?, ?it/s][A

Loading weights:  28%|██▊       | 31/111 [00:00<00:00, 297.91it/s][A

Loading weights:  55%|█████▍    | 61/111 [00:00<00:00, 287.67it/s][A
Loading weights: 100%|██████████| 111/111 [00:00<00:00, 459.64it/s]

Loading pipeline components...:  50%|█████     | 4/8 [00:00<00:00,  4.36it/s]
Loading pipeline components...:  62%|██████▎   | 5/8 [00:01<00:00,  4.27it/s]
Loading pipeline components...:  88%|████████▊ | 7/8 [00:01<00:00,  4.31it/s]
Loading pipeline components...: 100%|██████████| 8/8 [00:01<00:00,  4.75it/s]

  0%|          | 0/50 [00:00<?, ?it/s]
  2%|▏         | 1/50 [00:38<31:31, 38.60s/it]
  4%|▍         | 2/50 [01:15<30:14, 37.80s/it]
```
