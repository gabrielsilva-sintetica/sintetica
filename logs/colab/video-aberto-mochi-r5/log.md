# Log do job `vid-abertos`

- **Projeto:** painel-a2a  ·  **Estado:** succeeded  ·  **Fase:** finalizando
- **Execução (run_id):** `fe4ff2d0-6efd-4ae3-959c-ab174d6e843d`  ·  **Duração:** 3 min 9 s  ·  **Batimentos:** 0
- **Repositório:** `https://github.com/gabrielsilva-sintetica/sintetica.git` em `claude/feat-videos-abertos-colab-20acaf`
- **Retomado de checkpoint:** 0 item(ns) já concluído(s)
- **Itens concluídos agora:** 1
- **Último passo informado:** pronto mochi-t2v-1s  ·  **Percentual:** 100
- **Código de saída:** 0  ·  **Motivo:** -

## Artefatos (peso fica fora do Git)
- `resultado.json` — 802 bytes · sha256 `50efae80f334…`

## Últimas linhas da saída
```text
                    ~~~~~~~~~~~~~~~^^^^^^^^^^^^^^^^^^^^
  File "/content/a2a/vid-abertos/repo/agentes/colab/receitas/video_aberto.py", line 209, in gerar_diffusers
    latentes = pipe(**kw).frames
               ~~~~^^^^^^
  File "/usr/local/lib/python3.13/dist-packages/torch/utils/_contextlib.py", line 124, in decorate_context
    return func(*args, **kwargs)
  File "/usr/local/lib/python3.13/dist-packages/diffusers/pipelines/mochi/pipeline_mochi.py", line 652, in __call__
    noise_pred = self.transformer(
                 ~~~~~~~~~~~~~~~~^
        hidden_states=latent_model_input,
        ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
    ...<4 lines>...
        return_dict=False,
        ^^^^^^^^^^^^^^^^^^
    )[0]
    ^
  File "/usr/local/lib/python3.13/dist-packages/torch/nn/modules/module.py", line 1779, in _wrapped_call_impl
    return self._call_impl(*args, **kwargs)
           ~~~~~~~~~~~~~~~^^^^^^^^^^^^^^^^^
  File "/usr/local/lib/python3.13/dist-packages/torch/nn/modules/module.py", line 1790, in _call_impl
    return forward_call(*args, **kwargs)
  File "/usr/local/lib/python3.13/dist-packages/diffusers/hooks/hooks.py", line 217, in new_forward
    output = function_reference.forward(*args, **kwargs)
  File "/usr/local/lib/python3.13/dist-packages/diffusers/hooks/hooks.py", line 217, in new_forward
    output = function_reference.forward(*args, **kwargs)
  File "/usr/local/lib/python3.13/dist-packages/diffusers/utils/peft_utils.py", line 323, in wrapper
    result = forward_fn(self, *args, **kwargs)
  File "/usr/local/lib/python3.13/dist-packages/diffusers/models/transformers/transformer_mochi.py", line 478, in forward
    hidden_states, encoder_hidden_states = block(
                                           ~~~~~^
        hidden_states=hidden_states,
        ^^^^^^^^^^^^^^^^^^^^^^^^^^^^
    ...<3 lines>...
        image_rotary_emb=image_rotary_emb,
        ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
    )
    ^
  File "/usr/local/lib/python3.13/dist-packages/torch/nn/modules/module.py", line 1779, in _wrapped_call_impl
    return self._call_impl(*args, **kwargs)
           ~~~~~~~~~~~~~~~^^^^^^^^^^^^^^^^^
  File "/usr/local/lib/python3.13/dist-packages/torch/nn/modules/module.py", line 1790, in _call_impl
    return forward_call(*args, **kwargs)
  File "/usr/local/lib/python3.13/dist-packages/diffusers/hooks/hooks.py", line 217, in new_forward
    output = function_reference.forward(*args, **kwargs)
  File "/usr/local/lib/python3.13/dist-packages/diffusers/hooks/hooks.py", line 217, in new_forward
    output = function_reference.forward(*args, **kwargs)
  File "/usr/local/lib/python3.13/dist-packages/diffusers/models/transformers/transformer_mochi.py", line 210, in forward
    norm_hidden_states, gate_msa, scale_mlp, gate_mlp = self.norm1(hidden_states, temb)
                                                        ~~~~~~~~~~^^^^^^^^^^^^^^^^^^^^^
  File "/usr/local/lib/python3.13/dist-packages/torch/nn/modules/module.py", line 1779, in _wrapped_call_impl
    return self._call_impl(*args, **kwargs)
           ~~~~~~~~~~~~~~~^^^^^^^^^^^^^^^^^
  File "/usr/local/lib/python3.13/dist-packages/torch/nn/modules/module.py", line 1790, in _call_impl
    return forward_call(*args, **kwargs)
  File "/usr/local/lib/python3.13/dist-packages/diffusers/models/transformers/transformer_mochi.py", line 112, in forward
    hidden_states = self.norm(hidden_states.to(torch.float32)) * (1 + scale_msa[:, None].to(torch.float32))
                              ~~~~~~~~~~~~~~~~^^^^^^^^^^^^^^^
torch.OutOfMemoryError: CUDA out of memory. Tried to allocate 224.00 MiB. GPU 0 has a total capacity of 14.56 GiB of which 83.81 MiB is free. Including non-PyTorch memory, this process has 14.48 GiB memory in use. Of the allocated memory 14.29 GiB is allocated by PyTorch, and 36.82 MiB is reserved by PyTorch but unallocated. If reserved but unallocated memory is large try setting PYTORCH_CUDA_ALLO
RESULTADO {"nome": "mochi-t2v-1s", "modelo": "mochi", "frames": 31, "fps": 30, "passos": 40, "dtype": "fp16", "erro": "OutOfMemoryError: CUDA out of memory. Tried to allocate 224.00 MiB. GPU 0 has a total capacity of 14.56 GiB of which 83.81 MiB is free. Including non-PyTorch memory, this process has 14.48 GiB memory in use. Of the allocated memory 14.29 GiB is allocated by PyTorch, and 36.82 MiB 
VIDEO_ABERTO_OK modelo=mochi pecas=1
```
