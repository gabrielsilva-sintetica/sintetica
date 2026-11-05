# Log do job `lps-gustavo-upscale`

- **Projeto:** painel-a2a  ·  **Estado:** succeeded  ·  **Fase:** finalizando
- **Execução (run_id):** `b1a2d0ef-d042-4d9f-9d7e-9aab6f4a274e`  ·  **Duração:** 2 min 52 s  ·  **Batimentos:** 0
- **Repositório:** `-` em `-`
- **Retomado de checkpoint:** 0 item(ns) já concluído(s)
- **Itens concluídos agora:** 4
- **Último passo informado:** pronto carros-panorama-original:realesrgan-x2  ·  **Percentual:** 100
- **Código de saída:** 0  ·  **Motivo:** -

## Artefatos (peso fica fora do Git)
- `carros-panorama-original__controle-lanczos__3840.png` — 4956364 bytes · sha256 `a69fbde12548…`
- `carros-panorama-original__realesrgan-x2__3840.png` — 7828432 bytes · sha256 `43af1c55af7f…`
- `carros-panorama-original__realesrgan-x4__3840.png` — 7837950 bytes · sha256 `564fa250fa60…`
- `carros-panorama-original__realesrnet-x4__3840.png` — 5728710 bytes · sha256 `a92adc409725…`
- `resultado.json` — 3425 bytes · sha256 `07ae1dbe42b7…`

## Últimas linhas da saída
```text
AMBIENTE {"torch": "2.11.0+cu130", "spandrel": "0.4.2", "gpu": "Tesla T4"}
RESULTADO {"foto": "carros-panorama-original", "modelo": "controle-lanczos", "saida": [3840, 1650], "psnr_consistencia_luma_db": 46.94, "tempo_s": 1.9}
PESOS realesrnet-x4 sha256=a820b9bde89a874d7599d545567308ce6c128fc8754a53208eda016d40aa81df
RESULTADO {"foto": "carros-panorama-original", "modelo": "realesrnet-x4", "saida": [3840, 1650], "psnr_consistencia_luma_db": 38.32, "tempo_s": 64.0}
PESOS realesrgan-x4 sha256=4fa0d38905f75ac06eb49a7951b426670021be3018265fd191d2125df9d682f1
RESULTADO {"foto": "carros-panorama-original", "modelo": "realesrgan-x4", "saida": [3840, 1650], "psnr_consistencia_luma_db": 33.16, "tempo_s": 69.4}
PESOS realesrgan-x2 sha256=49fafd45f8fd7aa8d31ab2a22d14d91b536c34494a5cfe31eb5d89c2fa266abb
RESULTADO {"foto": "carros-panorama-original", "modelo": "realesrgan-x2", "saida": [3840, 1650], "psnr_consistencia_luma_db": 34.99, "tempo_s": 21.0}
UPSCALE_OK itens=4
```
