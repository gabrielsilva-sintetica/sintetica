# Log do job `vid-abertos`

- **Projeto:** painel-a2a  ·  **Estado:** running  ·  **Fase:** executando
- **Execução (run_id):** `01eee834-b4ea-41e5-a580-1991a8a9a9f8`  ·  **Duração:** 15 min 9 s  ·  **Batimentos:** 3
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
torch.OutOfMemoryError: CUDA out of memory. Tried to allocate 10.34 GiB. GPU 0 has a total capacity of 14.56 GiB of which 10.06 GiB is free. Including non-PyTorch memory, this process has 4.50 GiB memory in use. Of the allocated memory 4.31 GiB is allocated by PyTorch, and 33.96 MiB is reserved by PyTorch but unallocated. If reserved but unallocated memory is large try setting PYTORCH_CUDA_ALLOC_C
RESULTADO {"nome": "hy-i2v-2s", "modelo": "hunyuan15", "frames": 49, "fps": 24, "passos": 12, "dtype": "fp16", "erro": "OutOfMemoryError: CUDA out of memory. Tried to allocate 10.34 GiB. GPU 0 has a total capacity of 14.56 GiB of which 10.06 GiB is free. Including non-PyTorch memory, this process has 4.50 GiB memory in use. Of the allocated memory 4.31 GiB is allocated by PyTorch, and 33.96 MiB is
/usr/local/lib/python3.13/dist-packages/huggingface_hub/utils/_validators.py:206: UserWarning: The `local_dir_use_symlinks` argument is deprecated and ignored in `hf_hub_download`. Downloading to a local directory does not use symlinks anymore.
  warnings.warn(

Fetching 7 files:   0%|          | 0/7 [00:00<?, ?it/s]
Fetching 7 files: 100%|██████████| 7/7 [00:00<00:00, 1011.27it/s]

Loading checkpoint shards:   0%|          | 0/7 [00:00<?, ?it/s]
Loading checkpoint shards:  14%|█▍        | 1/7 [00:17<01:46, 17.69s/it]
Loading checkpoint shards:  29%|██▊       | 2/7 [00:34<01:27, 17.43s/it]
Loading checkpoint shards:  43%|████▎     | 3/7 [00:52<01:09, 17.32s/it]
Loading checkpoint shards:  57%|█████▋    | 4/7 [01:09<00:52, 17.47s/it]
Loading checkpoint shards:  71%|███████▏  | 5/7 [01:26<00:34, 17.31s/it]
Loading checkpoint shards:  86%|████████▌ | 6/7 [01:44<00:17, 17.28s/it]
Loading checkpoint shards: 100%|██████████| 7/7 [01:56<00:00, 15.73s/it]
Loading checkpoint shards: 100%|██████████| 7/7 [01:56<00:00, 16.66s/it]
/usr/local/lib/python3.13/dist-packages/huggingface_hub/utils/_validators.py:206: UserWarning: The `local_dir_use_symlinks` argument is deprecated and ignored in `hf_hub_download`. Downloading to a local directory does not use symlinks anymore.
  warnings.warn(
Warning: You are sending unauthenticated requests to the HF Hub. Please set a HF_TOKEN to enable higher rate limits and faster downloads.
WARNING:huggingface_hub.utils._http:Warning: You are sending unauthenticated requests to the HF Hub. Please set a HF_TOKEN to enable higher rate limits and faster downloads.
Guiders are currently an experimental feature under active development. The API is subject to breaking changes in future releases.

Loading pipeline components...:   0%|          | 0/8 [00:00<?, ?it/s]

Loading weights:   0%|          | 0/111 [00:00<?, ?it/s][A

Loading weights:  22%|██▏       | 24/111 [00:00<00:00, 234.18it/s][A

Loading weights:  68%|██████▊   | 76/111 [00:00<00:00, 392.75it/s][A
Loading weights: 100%|██████████| 111/111 [00:00<00:00, 425.19it/s]

Loading pipeline components...:  12%|█▎        | 1/8 [00:00<00:02,  3.08it/s]
Loading pipeline components...:  50%|█████     | 4/8 [00:00<00:00,  7.84it/s]
Loading pipeline components...:  62%|██████▎   | 5/8 [00:01<00:00,  4.66it/s]

Loading weights:   0%|          | 0/338 [00:00<?, ?it/s][A

Loading weights:  16%|█▌        | 53/338 [00:00<00:00, 474.47it/s][A

Loading weights:  33%|███▎      | 110/338 [00:00<00:00, 519.39it/s][A

Loading weights:  48%|████▊     | 163/338 [00:00<00:00, 481.20it/s][A

Loading weights:  63%|██████▎   | 212/338 [00:00<00:00, 455.84it/s][A

Loading weights:  84%|████████▎ | 283/338 [00:00<00:00, 539.38it/s][A
Loading weights: 100%|██████████| 338/338 [00:00<00:00, 595.09it/s]

Loading pipeline components...: 100%|██████████| 8/8 [00:01<00:00,  4.45it/s]
Loading pipeline components...: 100%|██████████| 8/8 [00:01<00:00,  4.68it/s]

  0%|          | 0/50 [00:00<?, ?it/s]
```
