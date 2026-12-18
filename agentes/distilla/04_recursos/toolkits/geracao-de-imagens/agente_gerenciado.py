#!/usr/bin/env python3
"""agente_gerenciado.py — manda UMA tarefa a um agente gerenciado do Gemini (o mesmo motor do Antigravity, por API), numa
sandbox Linux remota, e traz de volta o texto final e um .tar com os arquivos que o agente criou.

É a terceira rota de terceirização do repositório (as outras: VM do Colab em 04_recursos/toolkits/estudo-de-videos/vm.sh, e o
navegador). Serve para tarefas que pedem raciocínio + código + imagem (ex.: "gere 3 variações do hero, vetorize a
ilustração e escreva o <picture> com srcset"), sem abrir a IDE.

Uso (num venv: pip install google-genai==2.29.0):
    GEMINI_API_KEY=... python -I agente_gerenciado.py --tarefa tarefa.md --saida <pasta> [--arquivo f1 --arquivo f2] [--sem-rede]

- a tarefa é um .md (o pedido em linguagem natural); os --arquivo vão para /workspace/ como fonte inline (até 75 KB cada);
  por padrão o kit (README.md, MODELOS_DE_PROMPT.md e vetorizar.py) vai junto;
- a rede da sandbox fica restrita ao domínio da Gemini API, com a chave injetada pelo próprio serviço;
  --sem-rede desliga tudo (tarefa só com os arquivos enviados);
- grava <saida>/resposta.md, <saida>/passos.txt (ferramentas usadas) e <saida>/ambiente.tar (snapshot).

Estado: escrito a partir de github.com/google-gemini/cookbook, quickstarts/Get_started_managed_agents.ipynb (Apache-2.0,
lido em 2026-10-24). O agente "antigravity-preview-05-2026" é PRÉVIA. NÃO TESTADO (sem chave nesta máquina).
"""
import argparse, os, subprocess, sys

AGENTE = "antigravity-preview-05-2026"
AQUI = os.path.dirname(os.path.abspath(__file__))

p = argparse.ArgumentParser()
p.add_argument("--tarefa", required=True)
p.add_argument("--saida", required=True)
p.add_argument("--arquivo", action="append", default=[])
p.add_argument("--sem-rede", action="store_true")
p.add_argument("--sem-kit", action="store_true")
a = p.parse_args()
chave = os.environ.get("GEMINI_API_KEY")
if not chave:
    sys.exit("defina GEMINI_API_KEY no ambiente (nunca em arquivo)")

arquivos = list(a.arquivo)
if not a.sem_kit:
    arquivos += [os.path.join(AQUI, f) for f in ("README.md", "MODELOS_DE_PROMPT.md", "vetorizar.py")]
fontes = []
for f in arquivos:
    conteudo = open(f, encoding="utf-8").read()
    if len(conteudo.encode()) > 75_000:
        sys.exit(f"{f} passa de 75 KB (limite da fonte inline): use GCS ou um repositório")
    fontes.append({"type": "inline", "content": conteudo, "target": f"/workspace/{os.path.basename(f)}"})
ambiente = {"type": "remote", "sources": fontes,
            "network": "disabled" if a.sem_rede else {"allowlist": [
                {"domain": "generativelanguage.googleapis.com", "transform": [{"x-goog-api-key": chave}]}]}}

from google import genai  # noqa: E402

cliente = genai.Client(api_key=chave)
it = cliente.interactions.create(agent=AGENTE, input=open(a.tarefa, encoding="utf-8").read(), environment=ambiente)
os.makedirs(a.saida, exist_ok=True)
open(os.path.join(a.saida, "resposta.md"), "w", encoding="utf-8").write(it.output_text or "")
with open(os.path.join(a.saida, "passos.txt"), "w", encoding="utf-8") as f:
    for i, passo in enumerate(getattr(it, "steps", []) or []):
        f.write(f"{i:02d} {passo.type} {getattr(passo, 'name', '') or ''} {str(getattr(passo, 'arguments', ''))[:200]}\n")
# snapshot do ambiente (arquivos criados ou alterados) — a chave vai no cabeçalho, nunca na URL
url = f"https://generativelanguage.googleapis.com/v1beta/files/environment-{it.environment_id}:download?alt=media"
tar = os.path.join(a.saida, "ambiente.tar")
subprocess.run(["curl", "-L", "-s", "-o", tar, "-H", f"x-goog-api-key: {chave}", url], stdin=subprocess.DEVNULL)
print(f"status={it.status} ambiente={it.environment_id} tar={os.path.getsize(tar) if os.path.exists(tar) else 0} bytes")
print("Para continuar na MESMA sandbox: environment=<ambiente> numa nova chamada (arquivos e pacotes persistem).")
