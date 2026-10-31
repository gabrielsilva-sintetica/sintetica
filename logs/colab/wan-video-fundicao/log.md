# Log do job `wan-teste`

- **Projeto:** painel-a2a  ·  **Estado:** succeeded  ·  **Fase:** finalizando
- **Execução (run_id):** `01a7f58c-c6cc-471b-aa42-984eb3795bff`  ·  **Duração:** 14 min 32 s  ·  **Batimentos:** 2
- **Repositório:** `https://github.com/gabrielsilva-sintetica/sintetica.git` em `claude/videos-gratis-wan-1cdfbf`
- **Retomado de checkpoint:** 2 item(ns) já concluído(s)
- **Itens concluídos agora:** 4
- **Último passo informado:** pronto fundicao-fp16-livre  ·  **Percentual:** 100
- **Código de saída:** 0  ·  **Motivo:** -

## Artefatos (peso fica fora do Git)
- `fundicao-bf16-ultimo.mp4` — 218330 bytes · sha256 `1677a8954148…`
- `fundicao-fp16-livre.mp4` — 205761 bytes · sha256 `bdddac253fca…`
- `fundicao-fp16-ultimo.mp4` — 211606 bytes · sha256 `b23b2e9592e2…`
- `nuvens-t2v.mp4` — 70309 bytes · sha256 `421f4a50a3ad…`
- `resultado.json` — 1113 bytes · sha256 `dbc1044dd86f…`

## Últimas linhas da saída
```text
 72%|███████▏  | 18/25 [02:34<00:59,  8.48s/it]
 76%|███████▌  | 19/25 [02:42<00:51,  8.53s/it]
 80%|████████  | 20/25 [02:51<00:42,  8.58s/it]
 84%|████████▍ | 21/25 [03:00<00:34,  8.59s/it]
 88%|████████▊ | 22/25 [03:08<00:25,  8.59s/it]
 92%|█████████▏| 23/25 [03:17<00:17,  8.55s/it]
 96%|█████████▌| 24/25 [03:25<00:08,  8.51s/it]
100%|██████████| 25/25 [03:33<00:00,  8.47s/it]
100%|██████████| 25/25 [03:33<00:00,  8.56s/it]
RESULTADO {"nome": "nuvens-t2v", "modelo": "Wan-AI/Wan2.2-TI2V-5B-Diffusers", "modo": "t2v", "largura": 512, "dtype": "fp16", "lado": 512, "frames": 73, "passos": 25, "ultimo_quadro": false, "carga_s": 76.0, "geracao_s": 368.6, "vram_pico_gib": 10.28}
The config attributes {'clip_output': False} were passed to AutoencoderKLWan, but are not expected and will be ignored. Please verify your config.json configuration file.

Loading pipeline components...:   0%|          | 0/4 [00:00<?, ?it/s]

Loading checkpoint shards:   0%|          | 0/5 [00:00<?, ?it/s][A

Loading checkpoint shards:  20%|██        | 1/5 [00:19<01:16, 19.15s/it][A

Loading checkpoint shards:  40%|████      | 2/5 [00:38<00:57, 19.16s/it][A

Loading checkpoint shards:  60%|██████    | 3/5 [00:58<00:39, 19.62s/it][A

Loading checkpoint shards:  80%|████████  | 4/5 [01:18<00:19, 19.63s/it][A

Loading checkpoint shards: 100%|██████████| 5/5 [01:19<00:00, 13.07s/it][A
Loading checkpoint shards: 100%|██████████| 5/5 [01:19<00:00, 15.91s/it]

Loading pipeline components...:  50%|█████     | 2/4 [01:19<01:19, 39.84s/it]
Loading pipeline components...: 100%|██████████| 4/4 [01:21<00:00, 16.99s/it]
Loading pipeline components...: 100%|██████████| 4/4 [01:21<00:00, 20.42s/it]

  0%|          | 0/25 [00:00<?, ?it/s]
  4%|▍         | 1/25 [00:08<03:24,  8.51s/it]
  8%|▊         | 2/25 [00:13<02:30,  6.56s/it]
 12%|█▏        | 3/25 [00:19<02:13,  6.06s/it]
 16%|█▌        | 4/25 [00:24<02:03,  5.90s/it]
 20%|██        | 5/25 [00:30<01:56,  5.84s/it]
 24%|██▍       | 6/25 [00:36<01:48,  5.74s/it]
 28%|██▊       | 7/25 [00:41<01:40,  5.59s/it]
 32%|███▏      | 8/25 [00:46<01:32,  5.42s/it]
 36%|███▌      | 9/25 [00:51<01:24,  5.27s/it]
 40%|████      | 10/25 [00:56<01:17,  5.16s/it]
 44%|████▍     | 11/25 [01:01<01:10,  5.07s/it]
 48%|████▊     | 12/25 [01:05<01:04,  4.99s/it]
 52%|█████▏    | 13/25 [01:10<00:59,  4.93s/it]
 56%|█████▌    | 14/25 [01:15<00:53,  4.89s/it]
 60%|██████    | 15/25 [01:20<00:48,  4.89s/it]
 64%|██████▍   | 16/25 [01:25<00:44,  4.90s/it]
 68%|██████▊   | 17/25 [01:30<00:39,  4.91s/it]
 72%|███████▏  | 18/25 [01:35<00:34,  4.92s/it]
 76%|███████▌  | 19/25 [01:40<00:29,  4.94s/it]
 80%|████████  | 20/25 [01:45<00:24,  4.99s/it]
 84%|████████▍ | 21/25 [01:50<00:20,  5.05s/it]
 88%|████████▊ | 22/25 [01:55<00:15,  5.09s/it]
 92%|█████████▏| 23/25 [02:00<00:10,  5.12s/it]
 96%|█████████▌| 24/25 [02:06<00:05,  5.12s/it]
100%|██████████| 25/25 [02:11<00:00,  5.11s/it]
100%|██████████| 25/25 [02:11<00:00,  5.24s/it]
RESULTADO {"nome": "fundicao-fp16-livre", "modelo": "Wan-AI/Wan2.2-TI2V-5B-Diffusers", "modo": "i2v", "largura": 480, "dtype": "fp16", "lado": 480, "frames": 49, "passos": 25, "ultimo_quadro": false, "carga_s": 82.0, "geracao_s": 229.1, "vram_pico_gib": 12.54}
WAN_OK pecas=4
```
