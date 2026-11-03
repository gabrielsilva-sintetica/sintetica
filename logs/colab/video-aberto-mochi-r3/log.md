# Log do job `vid-abertos`

- **Projeto:** painel-a2a  ·  **Estado:** succeeded  ·  **Fase:** finalizando
- **Execução (run_id):** `54343737-172d-4d1c-8aca-dbd2440b78b3`  ·  **Duração:** 3 min 51 s  ·  **Batimentos:** 0
- **Repositório:** `https://github.com/gabrielsilva-sintetica/sintetica.git` em `claude/feat-videos-abertos-colab-20acaf`
- **Retomado de checkpoint:** 0 item(ns) já concluído(s)
- **Itens concluídos agora:** 3
- **Último passo informado:** pronto mochi-t2v-1s  ·  **Percentual:** 100
- **Código de saída:** 0  ·  **Motivo:** -

## Artefatos (peso fica fora do Git)
- `ltx-i2v-2s.mp4` — 431536 bytes · sha256 `1de1b60ac1c6…`
- `ltx-t2v-2s.mp4` — 481922 bytes · sha256 `649679625e5b…`
- `resultado.json` — 1367 bytes · sha256 `4c5f4aff2d08…`

## Últimas linhas da saída
```text

Loading weights: 100%|██████████| 219/219 [01:09<00:00,  2.60it/s][A
Loading weights: 100%|██████████| 219/219 [01:09<00:00,  3.16it/s]

Loading pipeline components...:  60%|██████    | 3/5 [01:10<00:51, 25.98s/it]
Loading pipeline components...:  80%|████████  | 4/5 [01:10<00:17, 17.12s/it]
Loading pipeline components...: 100%|██████████| 5/5 [01:10<00:00, 14.13s/it]
[transformers] Token indices sequence length is longer than the specified maximum sequence length for this model (310 > 256). Running this sequence through the model will result in indexing errors
The following part of your input was truncated because `max_sequence_length` is set to  256 tokens: ['last frame identical to the first. AVOID: camera movement, zoom, rotation, cuts, a second gesture, morphing, new objects, stars, colored noise in the black background, text, logo, watermark, cartoon look, plastic texture.']
Traceback (most recent call last):
  File "/content/a2a/vid-abertos/repo/agentes/colab/receitas/video_aberto.py", line 273, in main
    quadros, info = gerar_diffusers(a.modelo, p, cache)
                    ~~~~~~~~~~~~~~~^^^^^^^^^^^^^^^^^^^^
  File "/content/a2a/vid-abertos/repo/agentes/colab/receitas/video_aberto.py", line 185, in gerar_diffusers
    pe, pm, npe, npm = pipe.encode_prompt(p["prompt"], neg, do_classifier_free_guidance=True,
                       ~~~~~~~~~~~~~~~~~~^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
                                          max_sequence_length=256, device=torch.device("cuda"),
                                          ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
                                          dtype=pipe.transformer.dtype)
                                          ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
  File "/usr/local/lib/python3.13/dist-packages/diffusers/pipelines/mochi/pipeline_mochi.py", line 327, in encode_prompt
    negative_prompt_embeds, negative_prompt_attention_mask = self._get_t5_prompt_embeds(
                                                             ~~~~~~~~~~~~~~~~~~~~~~~~~~^
        prompt=negative_prompt,
        ^^^^^^^^^^^^^^^^^^^^^^^
    ...<3 lines>...
        dtype=dtype,
        ^^^^^^^^^^^^
    )
    ^
  File "/usr/local/lib/python3.13/dist-packages/diffusers/pipelines/mochi/pipeline_mochi.py", line 240, in _get_t5_prompt_embeds
    prompt_embeds = self.text_encoder(text_input_ids.to(device), attention_mask=prompt_attention_mask)[0]
                    ~~~~~~~~~~~~~~~~~^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
  File "/usr/local/lib/python3.13/dist-packages/torch/nn/modules/module.py", line 1779, in _wrapped_call_impl
    return self._call_impl(*args, **kwargs)
           ~~~~~~~~~~~~~~~^^^^^^^^^^^^^^^^^
  File "/usr/local/lib/python3.13/dist-packages/torch/nn/modules/module.py", line 1790, in _call_impl
    return forward_call(*args, **kwargs)
  File "/usr/local/lib/python3.13/dist-packages/diffusers/hooks/hooks.py", line 216, in new_forward
    args, kwargs = function_reference.pre_forward(module, *args, **kwargs)
                   ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~^^^^^^^^^^^^^^^^^^^^^^^^^
  File "/usr/local/lib/python3.13/dist-packages/diffusers/hooks/group_offloading.py", line 401, in pre_forward
    self.group.onload_()
    ~~~~~~~~~~~~~~~~~~^^
  File "/usr/local/lib/python3.13/dist-packages/torch/_dynamo/eval_frame.py", line 1263, in _fn
    return fn(*args, **kwargs)
  File "/usr/local/lib/python3.13/dist-packages/diffusers/hooks/group_offloading.py", line 359, in onload_
    self._onload_from_memory()
    ~~~~~~~~~~~~~~~~~~~~~~~~^^
  File "/usr/local/lib/python3.13/dist-packages/diffusers/hooks/group_offloading.py", line 289, in _onload_from_memory
    self._process_tensors_from_modules(None)
    ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~^^^^^^
  File "/usr/local/lib/python3.13/dist-packages/diffusers/hooks/group_offloading.py", line 225, in _process_tensors_from_modules
    self._transfer_tensor_to_device(param, source, default_stream)
    ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
  File "/usr/local/lib/python3.13/dist-packages/diffusers/hooks/group_offloading.py", line 210, in _transfer_tensor_to_device
    moved = source_tensor.to(self.onload_device, non_blocking=self.non_blocking)
torch.OutOfMemoryError: CUDA out of memory. Tried to allocate 80.00 MiB. GPU 0 has a total capacity of 14.56 GiB of which 13.81 MiB is free. Including non-PyTorch memory, this process has 14.55 GiB memory in use. Of the allocated memory 14.38 GiB is allocated by PyTorch, and 25.26 MiB is reserved by PyTorch but unallocated. If reserved but unallocated memory is large try setting PYTORCH_CUDA_ALLOC
RESULTADO {"nome": "mochi-t2v-1s", "modelo": "mochi", "frames": 31, "fps": 30, "passos": 40, "dtype": "fp16", "erro": "OutOfMemoryError: CUDA out of memory. Tried to allocate 80.00 MiB. GPU 0 has a total capacity of 14.56 GiB of which 13.81 MiB is free. Including non-PyTorch memory, this process has 14.55 GiB memory in use. Of the allocated memory 14.38 GiB is allocated by PyTorch, and 25.26 MiB i
VIDEO_ABERTO_OK modelo=mochi pecas=3
```
