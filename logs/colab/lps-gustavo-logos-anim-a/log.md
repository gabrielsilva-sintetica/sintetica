# Log do job `lps-gustavo-logos-anim`

- **Projeto:** painel-a2a  ·  **Estado:** succeeded  ·  **Fase:** finalizando
- **Execução (run_id):** `df17f7c2-4df0-497b-8cab-2ac4a97eb164`  ·  **Duração:** 5 min 33 s  ·  **Batimentos:** 1
- **Repositório:** `-` em `-`
- **Retomado de checkpoint:** 0 item(ns) já concluído(s)
- **Itens concluídos agora:** 1
- **Último passo informado:** pronto ac-horizontal-s71a  ·  **Percentual:** 100
- **Código de saída:** 0  ·  **Motivo:** -

## Artefatos (peso fica fora do Git)
- `ac-horizontal-s71a-quadros.zip` — 8446174 bytes · sha256 `0e443eff169c…`
- `ac-horizontal-s71a.mp4` — 90400 bytes · sha256 `fcbe3770133b…`
- `resultado.json` — 336 bytes · sha256 `4a87fbbe94dd…`

## Últimas linhas da saída
```text
Loading weights: 100%|██████████| 242/242 [00:00<00:00, 3418.21it/s]
/usr/local/lib/python3.13/dist-packages/huggingface_hub/utils/_validators.py:206: UserWarning: The `local_dir_use_symlinks` argument is deprecated and ignored in `hf_hub_download`. Downloading to a local directory does not use symlinks anymore.
  warnings.warn(
The config attributes {'clip_output': False} were passed to AutoencoderKLWan, but are not expected and will be ignored. Please verify your config.json configuration file.

Fetching 13 files:   0%|          | 0/13 [00:00<?, ?it/s]
Fetching 13 files:  54%|█████▍    | 7/13 [00:00<00:00, 67.35it/s]
Fetching 13 files:  62%|██████▏   | 8/13 [00:13<00:00, 67.35it/s]
Fetching 13 files:  69%|██████▉   | 9/13 [00:23<00:13,  3.41s/it]
Fetching 13 files:  77%|███████▋  | 10/13 [00:57<00:25,  8.65s/it]
Fetching 13 files: 100%|██████████| 13/13 [00:57<00:00,  4.42s/it]

Loading pipeline components...:   0%|          | 0/4 [00:00<?, ?it/s]

Loading checkpoint shards:   0%|          | 0/5 [00:00<?, ?it/s][A

Loading checkpoint shards:  20%|██        | 1/5 [00:00<00:02,  1.60it/s][A

Loading checkpoint shards:  40%|████      | 2/5 [00:01<00:02,  1.47it/s][A

Loading checkpoint shards:  60%|██████    | 3/5 [00:02<00:01,  1.38it/s][A

Loading checkpoint shards:  80%|████████  | 4/5 [00:03<00:00,  1.27it/s][A

Loading checkpoint shards: 100%|██████████| 5/5 [00:04<00:00,  1.11it/s][A
Loading checkpoint shards: 100%|██████████| 5/5 [00:04<00:00,  1.22it/s]

Loading pipeline components...:  50%|█████     | 2/4 [00:04<00:04,  2.16s/it]
Loading pipeline components...:  75%|███████▌  | 3/4 [00:06<00:02,  2.02s/it]
Loading pipeline components...: 100%|██████████| 4/4 [00:06<00:00,  1.55s/it]

  0%|          | 0/25 [00:00<?, ?it/s]
  4%|▍         | 1/25 [00:05<02:14,  5.61s/it]
  8%|▊         | 2/25 [00:07<01:24,  3.69s/it]
 12%|█▏        | 3/25 [00:10<01:09,  3.16s/it]
 16%|█▌        | 4/25 [00:12<00:59,  2.85s/it]
 20%|██        | 5/25 [00:15<00:54,  2.70s/it]
 24%|██▍       | 6/25 [00:17<00:49,  2.62s/it]
 28%|██▊       | 7/25 [00:20<00:46,  2.58s/it]
 32%|███▏      | 8/25 [00:22<00:43,  2.54s/it]
 36%|███▌      | 9/25 [00:25<00:40,  2.52s/it]
 40%|████      | 10/25 [00:27<00:37,  2.51s/it]
 44%|████▍     | 11/25 [00:30<00:34,  2.49s/it]
 48%|████▊     | 12/25 [00:32<00:32,  2.49s/it]
 52%|█████▏    | 13/25 [00:35<00:29,  2.48s/it]
 56%|█████▌    | 14/25 [00:37<00:27,  2.49s/it]
 60%|██████    | 15/25 [00:40<00:24,  2.49s/it]
 64%|██████▍   | 16/25 [00:42<00:22,  2.49s/it]
 68%|██████▊   | 17/25 [00:45<00:19,  2.48s/it]
 72%|███████▏  | 18/25 [00:47<00:17,  2.49s/it]
 76%|███████▌  | 19/25 [00:50<00:15,  2.51s/it]
 80%|████████  | 20/25 [00:52<00:12,  2.53s/it]
 84%|████████▍ | 21/25 [00:55<00:10,  2.54s/it]
 88%|████████▊ | 22/25 [00:57<00:07,  2.56s/it]
 92%|█████████▏| 23/25 [01:00<00:05,  2.58s/it]
 96%|█████████▌| 24/25 [01:03<00:02,  2.59s/it]
100%|██████████| 25/25 [01:05<00:00,  2.61s/it]
100%|██████████| 25/25 [01:05<00:00,  2.63s/it]
RESULTADO {"nome": "ac-horizontal-s71a", "modelo": "Wan-AI/Wan2.2-TI2V-5B-Diffusers", "modo": "i2v", "largura": 640, "dtype": "fp16", "lado": 224, "frames": 49, "passos": 25, "ultimo_quadro": true, "carga_s": 76.9, "geracao_s": 128.1, "vram_pico_gib": 12.33, "seed": 71, "cfg": 5.0, "negativo_proprio": true}
WAN_OK pecas=1
```
