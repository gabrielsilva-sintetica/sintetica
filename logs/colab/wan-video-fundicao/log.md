# Log do job `wan-teste`

- **Projeto:** painel-a2a  ·  **Estado:** failed  ·  **Fase:** finalizando
- **Execução (run_id):** `b7c5556b-b4f2-48e1-a631-c3fbe6bbb545`  ·  **Duração:** 22 min 48 s  ·  **Batimentos:** 4
- **Repositório:** `https://github.com/gabrielsilva-sintetica/sintetica.git` em `claude/videos-gratis-wan-1cdfbf`
- **Retomado de checkpoint:** 0 item(ns) já concluído(s)
- **Itens concluídos agora:** 2
- **Último passo informado:** gerando nuvens-t2v  ·  **Percentual:** 50
- **Código de saída:** -9  ·  **Motivo:** -

## Artefatos (peso fica fora do Git)
- `fundicao-bf16-ultimo.mp4` — 218330 bytes · sha256 `1677a8954148…`
- `fundicao-fp16-ultimo.mp4` — 211606 bytes · sha256 `b23b2e9592e2…`
- `resultado.json` — 562 bytes · sha256 `53162311a85e…`

## Últimas linhas da saída
```text
100%|██████████| 25/25 [13:34<00:00, 32.58s/it]
RESULTADO {"nome": "fundicao-bf16-ultimo", "modelo": "Wan-AI/Wan2.2-TI2V-5B-Diffusers", "modo": "i2v", "largura": 480, "dtype": "bf16", "lado": 480, "frames": 49, "passos": 25, "ultimo_quadro": true, "carga_s": 15.0, "geracao_s": 912.6, "vram_pico_gib": 14.26}
The config attributes {'clip_output': False} were passed to AutoencoderKLWan, but are not expected and will be ignored. Please verify your config.json configuration file.

Loading pipeline components...:   0%|          | 0/4 [00:00<?, ?it/s]

Loading checkpoint shards:   0%|          | 0/5 [00:00<?, ?it/s][A

Loading checkpoint shards:  20%|██        | 1/5 [00:18<01:12, 18.19s/it][A

Loading checkpoint shards:  40%|████      | 2/5 [00:35<00:53, 17.87s/it][A

Loading checkpoint shards:  60%|██████    | 3/5 [00:53<00:35, 17.91s/it][A

Loading checkpoint shards:  80%|████████  | 4/5 [01:11<00:17, 17.81s/it][A

Loading checkpoint shards: 100%|██████████| 5/5 [01:12<00:00, 11.86s/it][A
Loading checkpoint shards: 100%|██████████| 5/5 [01:12<00:00, 14.55s/it]

Loading pipeline components...:  25%|██▌       | 1/4 [01:12<03:38, 72.88s/it]
Loading pipeline components...: 100%|██████████| 4/4 [01:15<00:00, 14.39s/it]
Loading pipeline components...: 100%|██████████| 4/4 [01:15<00:00, 18.78s/it]

  0%|          | 0/25 [00:00<?, ?it/s]
  4%|▍         | 1/25 [00:08<03:35,  8.96s/it]
  8%|▊         | 2/25 [00:14<02:35,  6.77s/it]
 12%|█▏        | 3/25 [00:19<02:15,  6.17s/it]
 16%|█▌        | 4/25 [00:25<02:05,  5.97s/it]
 20%|██        | 5/25 [00:30<01:57,  5.86s/it]
 24%|██▍       | 6/25 [00:36<01:48,  5.73s/it]
 28%|██▊       | 7/25 [00:41<01:40,  5.56s/it]
 32%|███▏      | 8/25 [00:46<01:31,  5.39s/it]
 36%|███▌      | 9/25 [00:51<01:23,  5.25s/it]
 40%|████      | 10/25 [00:56<01:17,  5.15s/it]
 44%|████▍     | 11/25 [01:01<01:10,  5.06s/it]
 48%|████▊     | 12/25 [01:06<01:04,  5.00s/it]
 52%|█████▏    | 13/25 [01:11<00:59,  4.94s/it]
 56%|█████▌    | 14/25 [01:15<00:54,  4.92s/it]
 60%|██████    | 15/25 [01:20<00:49,  4.90s/it]
 64%|██████▍   | 16/25 [01:25<00:44,  4.92s/it]
 68%|██████▊   | 17/25 [01:30<00:39,  4.92s/it]
 72%|███████▏  | 18/25 [01:35<00:34,  4.93s/it]
 76%|███████▌  | 19/25 [01:40<00:29,  4.97s/it]
 80%|████████  | 20/25 [01:45<00:25,  5.02s/it]
 84%|████████▍ | 21/25 [01:51<00:20,  5.07s/it]
 88%|████████▊ | 22/25 [01:56<00:15,  5.11s/it]
 92%|█████████▏| 23/25 [02:01<00:10,  5.12s/it]
 96%|█████████▌| 24/25 [02:06<00:05,  5.12s/it]
100%|██████████| 25/25 [02:11<00:00,  5.09s/it]
100%|██████████| 25/25 [02:11<00:00,  5.26s/it]
RESULTADO {"nome": "fundicao-fp16-ultimo", "modelo": "Wan-AI/Wan2.2-TI2V-5B-Diffusers", "modo": "i2v", "largura": 480, "dtype": "fp16", "lado": 480, "frames": 49, "passos": 25, "ultimo_quadro": true, "carga_s": 75.4, "geracao_s": 223.4, "vram_pico_gib": 12.54}
The config attributes {'clip_output': False} were passed to AutoencoderKLWan, but are not expected and will be ignored. Please verify your config.json configuration file.

Loading pipeline components...:   0%|          | 0/4 [00:00<?, ?it/s]

Loading checkpoint shards:   0%|          | 0/5 [00:00<?, ?it/s][A

Loading checkpoint shards:  20%|██        | 1/5 [00:15<01:00, 15.07s/it][A

Loading checkpoint shards:  40%|████      | 2/5 [00:33<00:51, 17.03s/it][A
```
