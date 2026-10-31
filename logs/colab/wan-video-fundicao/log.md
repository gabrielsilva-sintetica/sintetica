# Log do job `wan-teste`

- **Projeto:** painel-a2a  ·  **Estado:** failed  ·  **Fase:** finalizando
- **Execução (run_id):** `a9334367-99eb-4174-a7fc-bdf860cc094a`  ·  **Duração:** 1 min 31 s  ·  **Batimentos:** 0
- **Repositório:** `https://github.com/gabrielsilva-sintetica/sintetica.git` em `claude/videos-gratis-wan-1cdfbf`
- **Retomado de checkpoint:** 0 item(ns) já concluído(s)
- **Itens concluídos agora:** 0
- **Último passo informado:** gerando fundicao-fp16-ultimo  ·  **Percentual:** 0
- **Código de saída:** 1  ·  **Motivo:** -

## Artefatos (peso fica fora do Git)
- (nenhum)

## Últimas linhas da saída
```text
Loading pipeline components...: 100%|██████████| 5/5 [00:52<00:00, 10.40s/it]
Traceback (most recent call last):
  File "/content/a2a/wan-teste/repo/agentes/colab/receitas/wan_video.py", line 103, in <module>
    sys.exit(main())
             ~~~~^^
  File "/content/a2a/wan-teste/repo/agentes/colab/receitas/wan_video.py", line 85, in main
    quadros = pipe(**kw).frames[0]
              ~~~~^^^^^^
  File "/usr/local/lib/python3.13/dist-packages/torch/utils/_contextlib.py", line 124, in decorate_context
    return func(*args, **kwargs)
  File "/usr/local/lib/python3.13/dist-packages/diffusers/pipelines/wan/pipeline_wan_i2v.py", line 719, in __call__
    latents_outputs = self.prepare_latents(
        image,
    ...<9 lines>...
        last_image,
    )
  File "/usr/local/lib/python3.13/dist-packages/diffusers/pipelines/wan/pipeline_wan_i2v.py", line 458, in prepare_latents
    latent_condition = retrieve_latents(self.vae.encode(video_condition), sample_mode="argmax")
                                        ~~~~~~~~~~~~~~~^^^^^^^^^^^^^^^^^
  File "/usr/local/lib/python3.13/dist-packages/diffusers/utils/accelerate_utils.py", line 48, in wrapper
    self._hf_hook.pre_forward(self)
    ~~~~~~~~~~~~~~~~~~~~~~~~~^^^^^^
  File "/usr/local/lib/python3.13/dist-packages/accelerate/hooks.py", line 50, in wrapper
    return wrapper._compiled_fn(*args, **kwargs)
           ~~~~~~~~~~~~~~~~~~~~^^^^^^^^^^^^^^^^^
  File "/usr/local/lib/python3.13/dist-packages/torch/_dynamo/eval_frame.py", line 1263, in _fn
    return fn(*args, **kwargs)
  File "/usr/local/lib/python3.13/dist-packages/accelerate/hooks.py", line 763, in pre_forward
    module.to(self.execution_device)
    ~~~~~~~~~^^^^^^^^^^^^^^^^^^^^^^^
  File "/usr/local/lib/python3.13/dist-packages/diffusers/models/modeling_utils.py", line 1640, in to
    return super().to(*args, **kwargs)
           ~~~~~~~~~~^^^^^^^^^^^^^^^^^
  File "/usr/local/lib/python3.13/dist-packages/torch/nn/modules/module.py", line 1384, in to
    return self._apply(convert)
           ~~~~~~~~~~~^^^^^^^^^
  File "/usr/local/lib/python3.13/dist-packages/torch/nn/modules/module.py", line 934, in _apply
    module._apply(fn)
    ~~~~~~~~~~~~~^^^^
  File "/usr/local/lib/python3.13/dist-packages/torch/nn/modules/module.py", line 934, in _apply
    module._apply(fn)
    ~~~~~~~~~~~~~^^^^
  File "/usr/local/lib/python3.13/dist-packages/torch/nn/modules/module.py", line 934, in _apply
    module._apply(fn)
    ~~~~~~~~~~~~~^^^^
  [Previous line repeated 3 more times]
  File "/usr/local/lib/python3.13/dist-packages/torch/nn/modules/module.py", line 965, in _apply
    param_applied = fn(param)
  File "/usr/local/lib/python3.13/dist-packages/torch/nn/modules/module.py", line 1370, in convert
    return t.to(
           ~~~~^
        device,
        ^^^^^^^
        dtype if t.is_floating_point() or t.is_complex() else None,
        ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
        non_blocking,
        ^^^^^^^^^^^^^
    )
    ^
torch.OutOfMemoryError: CUDA out of memory. Tried to allocate 108.00 MiB. GPU 0 has a total capacity of 14.56 GiB of which 15.81 MiB is free. Including non-PyTorch memory, this process has 14.54 GiB memory in use. Of the allocated memory 14.38 GiB is allocated by PyTorch, and 34.40 MiB is reserved by PyTorch but unallocated. If reserved but unallocated memory is large try setting PYTORCH_CUDA_ALLO
```
