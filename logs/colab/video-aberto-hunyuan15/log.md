# Log do job `vid-abertos`

- **Projeto:** painel-a2a  ·  **Estado:** running  ·  **Fase:** executando
- **Execução (run_id):** `e2e0f978-4562-44da-b896-ec8fae2012c6`  ·  **Duração:** 5 min 11 s  ·  **Batimentos:** 1
- **Repositório:** `https://github.com/gabrielsilva-sintetica/sintetica.git` em `claude/feat-videos-abertos-colab-20acaf`
- **Retomado de checkpoint:** 0 item(ns) já concluído(s)
- **Itens concluídos agora:** 1
- **Último passo informado:** gerando hy-t2v-2s  ·  **Percentual:** 33

## Últimas linhas da saída
```text
  File "/usr/local/lib/python3.13/dist-packages/torch/nn/modules/conv.py", line 718, in _conv_forward
    return F.conv3d(
           ~~~~~~~~^
        input, weight, bias, self.stride, self.padding, self.dilation, self.groups
        ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
    )
    ^
RuntimeError: Expected all tensors to be on the same device, but got weight is on cpu, different from other tensors on cuda:0 (when checking argument in method wrapper_CUDA__slow_conv_dilated3d)
RESULTADO {"nome": "hy-i2v-2s", "modelo": "hunyuan15", "frames": 49, "fps": 24, "passos": 12, "dtype": "fp16", "erro": "RuntimeError: Expected all tensors to be on the same device, but got weight is on cpu, different from other tensors on cuda:0 (when checking argument in method wrapper_CUDA__slow_conv_dilated3d)", "vram_smi_gib": 2.44, "ram_pico_gib": 20.6, "duracao_s": 2.04}
/usr/local/lib/python3.13/dist-packages/huggingface_hub/utils/_validators.py:206: UserWarning: The `local_dir_use_symlinks` argument is deprecated and ignored in `hf_hub_download`. Downloading to a local directory does not use symlinks anymore.
  warnings.warn(

Fetching 7 files:   0%|          | 0/7 [00:00<?, ?it/s]
Fetching 7 files: 100%|██████████| 7/7 [00:00<00:00, 532.65it/s]

Loading checkpoint shards:   0%|          | 0/7 [00:00<?, ?it/s]
Loading checkpoint shards:  14%|█▍        | 1/7 [00:16<01:40, 16.77s/it]
Loading checkpoint shards:  29%|██▊       | 2/7 [00:33<01:23, 16.63s/it]
Loading checkpoint shards:  43%|████▎     | 3/7 [00:49<01:06, 16.59s/it]
Loading checkpoint shards:  57%|█████▋    | 4/7 [01:06<00:49, 16.54s/it]
Loading checkpoint shards:  71%|███████▏  | 5/7 [01:22<00:32, 16.47s/it]
Loading checkpoint shards:  86%|████████▌ | 6/7 [01:39<00:16, 16.54s/it]
Loading checkpoint shards: 100%|██████████| 7/7 [01:51<00:00, 15.15s/it]
Loading checkpoint shards: 100%|██████████| 7/7 [01:51<00:00, 15.94s/it]
/usr/local/lib/python3.13/dist-packages/huggingface_hub/utils/_validators.py:206: UserWarning: The `local_dir_use_symlinks` argument is deprecated and ignored in `hf_hub_download`. Downloading to a local directory does not use symlinks anymore.
  warnings.warn(
Warning: You are sending unauthenticated requests to the HF Hub. Please set a HF_TOKEN to enable higher rate limits and faster downloads.
WARNING:huggingface_hub.utils._http:Warning: You are sending unauthenticated requests to the HF Hub. Please set a HF_TOKEN to enable higher rate limits and faster downloads.
Guiders are currently an experimental feature under active development. The API is subject to breaking changes in future releases.

Loading pipeline components...:   0%|          | 0/8 [00:00<?, ?it/s]
Loading pipeline components...:  25%|██▌       | 2/8 [00:00<00:00,  7.35it/s]

Loading weights:   0%|          | 0/338 [00:00<?, ?it/s][A

Loading weights:  14%|█▍        | 47/338 [00:00<00:00, 455.65it/s][A

Loading weights:  29%|██▉       | 99/338 [00:00<00:00, 491.90it/s][A

Loading weights:  44%|████▍     | 149/338 [00:00<00:00, 493.15it/s][A

Loading weights:  62%|██████▏   | 209/338 [00:00<00:00, 528.48it/s][A

Loading weights:  78%|███████▊  | 262/338 [00:00<00:00, 483.09it/s][A

Loading weights:  92%|█████████▏| 311/338 [00:00<00:00, 465.31it/s][A
Loading weights: 100%|██████████| 338/338 [00:00<00:00, 520.36it/s]

Loading pipeline components...:  75%|███████▌  | 6/8 [00:01<00:00,  5.60it/s]
Loading pipeline components...:  88%|████████▊ | 7/8 [00:01<00:00,  4.32it/s]

Loading weights:   0%|          | 0/111 [00:00<?, ?it/s][A

Loading weights:  14%|█▍        | 16/111 [00:00<00:00, 159.89it/s][A

Loading weights:  41%|████      | 45/111 [00:00<00:00, 227.31it/s][A
Loading weights: 100%|██████████| 111/111 [00:00<00:00, 419.31it/s]

Loading pipeline components...: 100%|██████████| 8/8 [00:01<00:00,  3.94it/s]
Loading pipeline components...: 100%|██████████| 8/8 [00:01<00:00,  4.43it/s]
```
