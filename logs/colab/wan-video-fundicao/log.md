# Log do job `wan-teste`

- **Projeto:** painel-a2a  ·  **Estado:** failed  ·  **Fase:** finalizando
- **Execução (run_id):** `4e5dbba7-49b3-4b65-8a27-36f4ee3b82f5`  ·  **Duração:** 1 min 30 s  ·  **Batimentos:** 0
- **Repositório:** `https://github.com/gabrielsilva-sintetica/sintetica.git` em `claude/videos-gratis-wan-1cdfbf`
- **Retomado de checkpoint:** 0 item(ns) já concluído(s)
- **Itens concluídos agora:** 0
- **Último passo informado:** gerando fundicao-bf16-ultimo  ·  **Percentual:** 0
- **Código de saída:** 1  ·  **Motivo:** -

## Artefatos (peso fica fora do Git)
- (nenhum)

## Últimas linhas da saída
```text
    output = func(self, *args, **kwargs)
  File "/usr/local/lib/python3.13/dist-packages/transformers/utils/output_capturing.py", line 287, in wrapper
    outputs = func(self, *args, **kwargs)
  File "/usr/local/lib/python3.13/dist-packages/transformers/models/umt5/modeling_umt5.py", line 717, in forward
    hidden_states = layer_module(
        hidden_states,
    ...<4 lines>...
        **kwargs,
    )
  File "/usr/local/lib/python3.13/dist-packages/transformers/modeling_layers.py", line 111, in __call__
    return super().__call__(*args, **kwargs)
           ~~~~~~~~~~~~~~~~^^^^^^^^^^^^^^^^^
  File "/usr/local/lib/python3.13/dist-packages/torch/nn/modules/module.py", line 1779, in _wrapped_call_impl
    return self._call_impl(*args, **kwargs)
           ~~~~~~~~~~~~~~~^^^^^^^^^^^^^^^^^
  File "/usr/local/lib/python3.13/dist-packages/torch/nn/modules/module.py", line 1790, in _call_impl
    return forward_call(*args, **kwargs)
  File "/usr/local/lib/python3.13/dist-packages/transformers/models/umt5/modeling_umt5.py", line 453, in forward
    hidden_states, _ = self.layer[0](
                       ~~~~~~~~~~~~~^
        hidden_states,
        ^^^^^^^^^^^^^^
    ...<2 lines>...
        **kwargs,
        ^^^^^^^^^
    )
    ^
  File "/usr/local/lib/python3.13/dist-packages/torch/nn/modules/module.py", line 1779, in _wrapped_call_impl
    return self._call_impl(*args, **kwargs)
           ~~~~~~~~~~~~~~~^^^^^^^^^^^^^^^^^
  File "/usr/local/lib/python3.13/dist-packages/torch/nn/modules/module.py", line 1790, in _call_impl
    return forward_call(*args, **kwargs)
  File "/usr/local/lib/python3.13/dist-packages/transformers/models/umt5/modeling_umt5.py", line 392, in forward
    attention_output = self.SelfAttention(
        normed_hidden_states,
    ...<2 lines>...
        **kwargs,
    )
  File "/usr/local/lib/python3.13/dist-packages/torch/nn/modules/module.py", line 1779, in _wrapped_call_impl
    return self._call_impl(*args, **kwargs)
           ~~~~~~~~~~~~~~~^^^^^^^^^^^^^^^^^
  File "/usr/local/lib/python3.13/dist-packages/torch/nn/modules/module.py", line 1790, in _call_impl
    return forward_call(*args, **kwargs)
  File "/usr/local/lib/python3.13/dist-packages/transformers/models/umt5/modeling_umt5.py", line 355, in forward
    attn_output, attn_weights = attention_interface(
                                ~~~~~~~~~~~~~~~~~~~^
        self,
        ^^^^^
    ...<7 lines>...
        **kwargs,
        ^^^^^^^^^
    )
    ^
  File "/usr/local/lib/python3.13/dist-packages/transformers/integrations/sdpa_attention.py", line 174, in sdpa_attention_forward
    attn_output = torch.nn.functional.scaled_dot_product_attention(
        query,
    ...<6 lines>...
        **sdpa_kwargs,
    )
torch.OutOfMemoryError: CUDA out of memory. Tried to allocate 64.00 MiB. GPU 0 has a total capacity of 14.56 GiB of which 39.81 MiB is free. Including non-PyTorch memory, this process has 14.52 GiB memory in use. Of the allocated memory 14.37 GiB is allocated by PyTorch, and 24.07 MiB is reserved by PyTorch but unallocated. If reserved but unallocated memory is large try setting PYTORCH_CUDA_ALLOC
```
