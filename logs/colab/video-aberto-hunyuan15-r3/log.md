# Log do job `vid-abertos`

- **Projeto:** painel-a2a  ·  **Estado:** succeeded  ·  **Fase:** finalizando
- **Execução (run_id):** `95cab5cb-e5fe-4cb6-8c52-8d71e4713d98`  ·  **Duração:** 34 min 17 s  ·  **Batimentos:** 6
- **Repositório:** `https://github.com/gabrielsilva-sintetica/sintetica.git` em `claude/feat-videos-abertos-colab-20acaf`
- **Retomado de checkpoint:** 1 item(ns) já concluído(s)
- **Itens concluídos agora:** 2
- **Último passo informado:** pronto hy-t2v-2s  ·  **Percentual:** 100
- **Código de saída:** 0  ·  **Motivo:** -

## Artefatos (peso fica fora do Git)
- `hy-t2v-2s.mp4` — 123269 bytes · sha256 `91986ca7eccf…`
- `resultado.json` — 573 bytes · sha256 `b7b3721a0964…`

## Últimas linhas da saída
```text

Loading weights:  34%|███▍      | 38/111 [00:00<00:00, 368.21it/s][A

Loading weights:  73%|███████▎  | 81/111 [00:00<00:00, 380.18it/s][A
Loading weights: 100%|██████████| 111/111 [00:00<00:00, 430.99it/s]

Loading pipeline components...:  12%|█▎        | 1/8 [00:00<00:02,  2.47it/s]

Loading weights:   0%|          | 0/338 [00:00<?, ?it/s][A

Loading weights:  17%|█▋        | 56/338 [00:00<00:00, 521.53it/s][A

Loading weights:  33%|███▎      | 111/338 [00:00<00:00, 533.84it/s][A

Loading weights:  49%|████▉     | 165/338 [00:00<00:00, 503.41it/s][A

Loading weights:  64%|██████▍   | 217/338 [00:00<00:00, 503.25it/s][A

Loading weights:  82%|████████▏ | 277/338 [00:00<00:00, 519.64it/s][A
Loading weights: 100%|██████████| 338/338 [00:00<00:00, 539.18it/s]

Loading pipeline components...:  25%|██▌       | 2/8 [00:01<00:03,  1.63it/s]
Loading pipeline components...:  50%|█████     | 4/8 [00:01<00:01,  2.65it/s]
Loading pipeline components...:  62%|██████▎   | 5/8 [00:01<00:01,  2.95it/s]
Loading pipeline components...: 100%|██████████| 8/8 [00:01<00:00,  4.19it/s]

  0%|          | 0/30 [00:00<?, ?it/s]
  3%|▎         | 1/30 [00:40<19:47, 40.94s/it]
  7%|▋         | 2/30 [01:23<19:30, 41.80s/it]
 10%|█         | 3/30 [02:08<19:36, 43.56s/it]
 13%|█▎        | 4/30 [02:52<18:55, 43.67s/it]
 17%|█▋        | 5/30 [03:34<17:57, 43.10s/it]
 20%|██        | 6/30 [04:16<16:59, 42.48s/it]
 23%|██▎       | 7/30 [04:59<16:21, 42.67s/it]
 27%|██▋       | 8/30 [05:43<15:50, 43.20s/it]
 30%|███       | 9/30 [06:28<15:17, 43.70s/it]
 33%|███▎      | 10/30 [07:12<14:35, 43.76s/it]
 37%|███▋      | 11/30 [07:54<13:42, 43.27s/it]
 40%|████      | 12/30 [08:38<13:05, 43.62s/it]
 43%|████▎     | 13/30 [09:23<12:26, 43.94s/it]
 47%|████▋     | 14/30 [10:05<11:33, 43.32s/it]
 50%|█████     | 15/30 [10:46<10:41, 42.76s/it]
 53%|█████▎    | 16/30 [11:30<10:00, 42.90s/it]
 57%|█████▋    | 17/30 [12:14<09:24, 43.43s/it]
 60%|██████    | 18/30 [12:59<08:45, 43.82s/it]
 63%|██████▎   | 19/30 [13:42<08:00, 43.69s/it]
 67%|██████▋   | 20/30 [14:25<07:12, 43.26s/it]
 70%|███████   | 21/30 [15:09<06:33, 43.73s/it]
 73%|███████▎  | 22/30 [15:54<05:51, 44.00s/it]
 77%|███████▋  | 23/30 [16:36<05:03, 43.38s/it]
 80%|████████  | 24/30 [17:17<04:16, 42.79s/it]
 83%|████████▎ | 25/30 [18:01<03:34, 42.98s/it]
 87%|████████▋ | 26/30 [18:45<02:53, 43.39s/it]
 90%|█████████ | 27/30 [19:30<02:11, 43.77s/it]
 93%|█████████▎| 28/30 [20:14<01:27, 43.76s/it]
 97%|█████████▋| 29/30 [20:56<00:43, 43.34s/it]
100%|██████████| 30/30 [21:41<00:00, 43.74s/it]
100%|██████████| 30/30 [21:41<00:00, 43.37s/it]
RESULTADO {"nome": "hy-t2v-2s", "modelo": "hunyuan15", "frames": 49, "fps": 24, "passos": 30, "dtype": "fp16", "tokens_prompt": null, "modo": "t2v", "carga_s": 140.7, "geracao_s": 1893.2, "difusao_s": 1359.7, "decodificacao_s": 533.5, "vae_ladrilho": 128, "vae_tentativas": ["ladrilho 256: CUDA out of memory. Tried to allocate 10.34 GiB. GPU 0 has a total capacity of 14.56 GiB o"], "vram_torch_gib"
VIDEO_ABERTO_OK modelo=hunyuan15 pecas=1
```
