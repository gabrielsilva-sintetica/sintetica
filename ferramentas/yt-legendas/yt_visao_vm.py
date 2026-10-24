# yt_visao_vm.py — um modelo de visão pequeno, na VM com GPU, lê os quadros e devolve TEXTO (transcrição do que está
# na tela + descrição + resposta à pergunta do trecho). Quem estuda lê o texto e só abre a imagem quando precisar.
#
# Roda destacado na VM (colab_visao.sh dispara e acompanha). Entrada: /content/yv/quadros/<trecho>/q*.jpg e
# /content/yv/quadros/_perguntas.tsv. Saída: /content/yv/analise.jsonl (uma linha por quadro), log em /content/yv/log.txt,
# marca /content/yv/FIM ao terminar. Idempotente: pula quadro já analisado.
# Modelo padrão: Qwen2.5-VL-3B-Instruct (jan/2025; cabe numa T4 em fp16). Trocar com YV_MODELO.
import os, json, glob, time, traceback
import torch
from PIL import Image
from transformers import AutoProcessor, AutoModelForImageTextToText

MODELO = os.environ.get("YV_MODELO", "Qwen/Qwen2.5-VL-3B-Instruct")
BASE = "/content/yv"
Q = os.path.join(BASE, "quadros")
SAIDA = os.path.join(BASE, "analise.jsonl")
PROMPT = ("This is a frame from a web design / front-end conference talk. "
          "1) Transcribe ALL readable text and code on screen, exactly, keeping line breaks for code. "
          "2) Describe the visual layout in at most 60 words (what is shown, how it is arranged, colors that matter). "
          "3) Answer briefly, only from what is visible: {q}")
t0 = time.time()
perg = {}
pp = os.path.join(Q, "_perguntas.tsv")
if os.path.exists(pp):
    for ln in open(pp, encoding="utf-8"):
        if "\t" in ln:
            k, v = ln.rstrip("\n").split("\t", 1)
            perg[k] = v
def valida(txt):   # saída degenerada ("!!!!", vazia) ou erro conta como não feita
    return bool(txt) and not txt.startswith("ERRO") and txt.count("!") < len(txt) * 0.5


feitos = set()
if os.path.exists(SAIDA):
    feitos = {d["quadro"] for d in (json.loads(l) for l in open(SAIDA, encoding="utf-8") if l.strip())
              if valida(d.get("analise", ""))}
print(f"carregando {MODELO}", flush=True)
proc = AutoProcessor.from_pretrained(MODELO, min_pixels=256 * 28 * 28, max_pixels=1280 * 28 * 28)
# fp16 numa T4 estoura no Qwen2.5-VL e devolve só "!!!!" (~1 em 6 quadros, medido em 2026-10-24): bf16 onde a GPU
# suporta (L4, A100), senão fp32 (o 3B cabe na T4 de 15 GB)
DTYPE = torch.bfloat16 if torch.cuda.is_bf16_supported() else torch.float32
modelo = AutoModelForImageTextToText.from_pretrained(MODELO, torch_dtype=DTYPE, device_map="cuda")
print(f"modelo pronto em {time.time() - t0:.0f}s", flush=True)
quadros = sorted(glob.glob(os.path.join(Q, "*", "q*.jpg")))
with open(SAIDA, "a", encoding="utf-8") as out:
    for i, f in enumerate(quadros, 1):
        chave = os.path.relpath(f, Q).replace("\\", "/")
        if chave in feitos:
            continue
        trecho = chave.split("/")[0]
        try:
            msgs = [{"role": "user", "content": [
                {"type": "image", "image": Image.open(f).convert("RGB")},
                {"type": "text", "text": PROMPT.format(q=perg.get(trecho) or "What is the main point this frame shows?")}]}]
            ent = proc.apply_chat_template(msgs, add_generation_prompt=True, tokenize=True, return_dict=True,
                                           return_tensors="pt").to(modelo.device)
            with torch.no_grad():
                ids = modelo.generate(**ent, max_new_tokens=320, do_sample=False)
            txt = proc.batch_decode(ids[:, ent["input_ids"].shape[1]:], skip_special_tokens=True)[0].strip()
        except Exception as e:
            txt = "ERRO: " + "".join(traceback.format_exception_only(type(e), e)).strip()[:300]
        out.write(json.dumps({"quadro": chave, "trecho": trecho, "analise": txt}, ensure_ascii=False) + "\n")
        out.flush()
        print(f"{i}/{len(quadros)} {chave} {time.time() - t0:.0f}s", flush=True)
open(os.path.join(BASE, "FIM"), "w").write("ok")
print("FIM", flush=True)
