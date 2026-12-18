#!/usr/bin/env python3
"""gerar_imagem.py — gera UM asset de front-end com o Nano Banana (Gemini API, Interactions API) a partir de um pedido JSON.

Uso (num venv: pip install google-genai==2.29.0):
    GEMINI_API_KEY=... python -I gerar_imagem.py --pedido pedido.json --saida <pasta> [--previa]

Pedido (modelos em MODELOS_DE_PROMPT.md): {"nome": "hero-home", "modelo": "gemini-3-pro-image", "proporcao": "16:9",
  "tamanho": "2K", "prompt": "...", "referencias": ["ref1.png"], "evitar": ["..."]}
- proporção e tamanho vão como PARÂMETRO (response_format), nunca só no texto;
- o bloco "evitar" é acrescentado ao fim do prompt como "Avoid: ...";
- --previa imprime o que seria enviado e não chama a API.
Grava <saida>/<nome>.png e <saida>/<nome>.json (pedido, modelo, data, id da interação) para o registro da frente.

Estado: escrito a partir de ai.google.dev/gemini-api/docs/image-generation (2026-10-24); NÃO TESTADO (sem chave nesta máquina).
A chave só vem do ambiente; nunca de argumento nem de arquivo.
"""
import argparse, base64, datetime, json, mimetypes, os, sys

p = argparse.ArgumentParser()
p.add_argument("--pedido", required=True)
p.add_argument("--saida", required=True)
p.add_argument("--previa", action="store_true")
a = p.parse_args()

ped = json.load(open(a.pedido, encoding="utf-8"))
nome = ped.get("nome") or os.path.splitext(os.path.basename(a.pedido))[0]
modelo = ped.get("modelo", "gemini-nano-banana-2.1")
tamanho = ped.get("tamanho", "1K").upper()
if tamanho not in ("512", "1K", "2K", "4K"):
    sys.exit(f"tamanho inválido: {tamanho} (use 1K, 2K ou 4K, com K maiúsculo)")
texto = ped["prompt"].strip()
if ped.get("evitar"):
    texto += "\nAvoid: " + ", ".join(ped["evitar"]) + "."
base = os.path.dirname(os.path.abspath(a.pedido))
entrada = [{"type": "text", "text": texto}]
for ref in ped.get("referencias", []):
    caminho = ref if os.path.isabs(ref) else os.path.join(base, ref)
    entrada.append({"type": "image", "mime_type": mimetypes.guess_type(caminho)[0] or "image/png",
                    "data": base64.b64encode(open(caminho, "rb").read()).decode()})
formato = {"type": "image", "aspect_ratio": ped.get("proporcao", "1:1"), "image_size": tamanho}

if a.previa:
    print(json.dumps({"model": modelo, "response_format": formato, "texto": texto,
                      "referencias": len(entrada) - 1}, ensure_ascii=False, indent=2))
    sys.exit(0)
if not os.environ.get("GEMINI_API_KEY"):
    sys.exit("defina GEMINI_API_KEY no ambiente (nunca em arquivo)")

from google import genai  # noqa: E402

cliente = genai.Client()
it = cliente.interactions.create(model=modelo, input=entrada, response_format=formato)
img = getattr(it, "output_image", None)
if not img or not getattr(img, "data", None):
    sys.exit(f"sem imagem na resposta (status {getattr(it, 'status', '?')}): {getattr(it, 'output_text', '')[:300]}")
os.makedirs(a.saida, exist_ok=True)
ext = ".jpg" if "jpeg" in (getattr(img, "mime_type", "") or "") else ".png"
open(os.path.join(a.saida, nome + ext), "wb").write(base64.b64decode(img.data))
json.dump({"pedido": ped, "modelo": modelo, "response_format": formato, "interacao": getattr(it, "id", None),
           "gerado_em": datetime.datetime.now().isoformat(timespec="seconds"), "synthid": True},
          open(os.path.join(a.saida, nome + ".json"), "w", encoding="utf-8"), ensure_ascii=False, indent=2)
print(f"OK {os.path.join(a.saida, nome + ext)} (para editar, continue a conversa com previous_interaction_id={getattr(it, 'id', '?')})")
