# Log do job `vid-abertos`

- **Projeto:** painel-a2a  ·  **Estado:** succeeded  ·  **Fase:** finalizando
- **Execução (run_id):** `c89145c7-c08d-4091-b655-c3d5fc79bb6e`  ·  **Duração:** 21 min 25 s  ·  **Batimentos:** 4
- **Repositório:** `https://github.com/gabrielsilva-sintetica/sintetica.git` em `claude/feat-videos-abertos-colab-20acaf`
- **Retomado de checkpoint:** 0 item(ns) já concluído(s)
- **Itens concluídos agora:** 2
- **Último passo informado:** pronto wan-t2v-2s  ·  **Percentual:** 100
- **Código de saída:** 0  ·  **Motivo:** -

## Artefatos (peso fica fora do Git)
- `resultado.json` — 545 bytes · sha256 `c0015a844e42…`
- `wan-i2v-2s.mp4` — 232697 bytes · sha256 `59015758c4ad…`
- `wan-t2v-2s.mp4` — 31062 bytes · sha256 `4c199b3250d9…`

## Últimas linhas da saída
```text
 72%|███████▏  | 18/25 [01:25<00:33,  4.85s/it]
 76%|███████▌  | 19/25 [01:30<00:29,  4.89s/it]
 80%|████████  | 20/25 [01:35<00:24,  4.96s/it]
 84%|████████▍ | 21/25 [01:40<00:20,  5.04s/it]
 88%|████████▊ | 22/25 [01:45<00:15,  5.12s/it]
 92%|█████████▏| 23/25 [01:51<00:10,  5.21s/it]
 96%|█████████▌| 24/25 [01:56<00:05,  5.27s/it]
100%|██████████| 25/25 [02:01<00:00,  5.27s/it]
100%|██████████| 25/25 [02:01<00:00,  4.88s/it]
RESULTADO {"nome": "wan-i2v-2s", "modelo": "Wan-AI/Wan2.2-TI2V-5B-Diffusers", "modo": "i2v", "largura": 512, "dtype": "fp16", "lado": 512, "frames": 49, "passos": 25, "ultimo_quadro": false, "carga_s": 478.5, "geracao_s": 233.2, "vram_pico_gib": 12.62}
The config attributes {'clip_output': False} were passed to AutoencoderKLWan, but are not expected and will be ignored. Please verify your config.json configuration file.

Loading pipeline components...:   0%|          | 0/4 [00:00<?, ?it/s]

Loading checkpoint shards:   0%|          | 0/5 [00:00<?, ?it/s][A

Loading checkpoint shards:  20%|██        | 1/5 [00:16<01:04, 16.08s/it][A

Loading checkpoint shards:  40%|████      | 2/5 [00:32<00:49, 16.49s/it][A

Loading checkpoint shards:  60%|██████    | 3/5 [00:49<00:33, 16.53s/it][A

Loading checkpoint shards:  80%|████████  | 4/5 [01:05<00:16, 16.35s/it][A

Loading checkpoint shards: 100%|██████████| 5/5 [01:06<00:00, 10.64s/it][A
Loading checkpoint shards: 100%|██████████| 5/5 [01:06<00:00, 13.21s/it]

Loading pipeline components...:  50%|█████     | 2/4 [01:06<01:06, 33.06s/it]
Loading pipeline components...:  75%|███████▌  | 3/4 [01:07<00:20, 20.04s/it]
Loading pipeline components...: 100%|██████████| 4/4 [01:07<00:00, 16.98s/it]

  0%|          | 0/25 [00:00<?, ?it/s]
  4%|▍         | 1/25 [00:11<04:27, 11.13s/it]
  8%|▊         | 2/25 [00:19<03:36,  9.41s/it]
 12%|█▏        | 3/25 [00:27<03:18,  9.02s/it]
 16%|█▌        | 4/25 [00:36<03:06,  8.87s/it]
 20%|██        | 5/25 [00:44<02:54,  8.71s/it]
 24%|██▍       | 6/25 [00:53<02:41,  8.50s/it]
 28%|██▊       | 7/25 [01:00<02:29,  8.30s/it]
 32%|███▏      | 8/25 [01:08<02:18,  8.14s/it]
 36%|███▌      | 9/25 [01:16<02:08,  8.04s/it]
 40%|████      | 10/25 [01:24<01:59,  7.98s/it]
 44%|████▍     | 11/25 [01:32<01:51,  7.98s/it]
 48%|████▊     | 12/25 [01:40<01:44,  8.01s/it]
 52%|█████▏    | 13/25 [01:48<01:36,  8.07s/it]
 56%|█████▌    | 14/25 [01:56<01:29,  8.12s/it]
 60%|██████    | 15/25 [02:05<01:21,  8.14s/it]
 64%|██████▍   | 16/25 [02:13<01:13,  8.15s/it]
 68%|██████▊   | 17/25 [02:21<01:04,  8.12s/it]
 72%|███████▏  | 18/25 [02:29<00:56,  8.09s/it]
 76%|███████▌  | 19/25 [02:37<00:48,  8.06s/it]
 80%|████████  | 20/25 [02:45<00:40,  8.04s/it]
 84%|████████▍ | 21/25 [02:53<00:32,  8.02s/it]
 88%|████████▊ | 22/25 [03:01<00:24,  8.02s/it]
 92%|█████████▏| 23/25 [03:09<00:16,  8.03s/it]
 96%|█████████▌| 24/25 [03:17<00:08,  8.04s/it]
100%|██████████| 25/25 [03:25<00:00,  8.05s/it]
100%|██████████| 25/25 [03:25<00:00,  8.22s/it]
RESULTADO {"nome": "wan-t2v-2s", "modelo": "Wan-AI/Wan2.2-TI2V-5B-Diffusers", "modo": "t2v", "largura": 832, "dtype": "fp16", "lado": 480, "frames": 49, "passos": 25, "ultimo_quadro": false, "carga_s": 68.5, "geracao_s": 369.5, "vram_pico_gib": 13.54}
WAN_OK pecas=2
```
