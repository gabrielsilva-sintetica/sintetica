#!/usr/bin/env python3
"""Converte o comando `run_colab_job` do painel (contrato 03) em um job do Colab (jobs/job.schema.json).

O Grok recebe o comando por `pull_commands`, roda este script e entrega o job a `a2a-colab.sh executar`.
Uso:  python comando_para_job.py comando.json [--project painel-a2a] [--timeout 120] [--requested-by grok-bot-1] > job.json
Aceita o comando inteiro (com "kind" e "payload") ou só o payload. Somente biblioteca padrão.
"""
import argparse
import json
import os
import sys

GPUS = {"t4": "T4", "l4": "L4", "g4": "G4", "h100": "H100", "a100": "A100"}


def gpu_de(texto):
    t = (texto or "cpu").lower().replace("gpu-", "").replace("gpu", "").strip("-_ ")
    return GPUS.get(t)


def converter(cmd, project="painel-a2a", timeout=120, requested_by=None):
    payload = cmd.get("payload", cmd)
    if cmd.get("kind") not in (None, "run_colab_job"):
        raise ValueError(f"o comando não é run_colab_job: {cmd.get('kind')}")
    for campo in ("session_name", "script"):
        if not payload.get(campo):
            raise ValueError(f"payload sem {campo}")
    repo = payload.get("repo")
    if repo and not repo.startswith(("http://", "https://", "/")) and ":" not in repo[:3]:
        repo = f"https://github.com/{repo}.git"
    nome = payload["session_name"]
    log_path = payload.get("log_path") or f"logs/colab/{nome}"
    if not log_path.startswith("logs/colab/"):
        log_path = "logs/colab/" + log_path.strip("/")
    job = {"schema": "a2a.colab-job.v1", "name": nome, "project": project}
    if requested_by or cmd.get("target", {}).get("agent"):
        job["requested_by"] = requested_by or cmd["target"]["agent"]
    if repo:
        job["repo"] = {"url": repo, "ref": payload.get("ref") or "main"}
    gpu = gpu_de(payload.get("runtime"))
    job["runtime"] = {"gpu": gpu} if gpu else {}
    job["run"] = {"script": payload["script"], "timeout_minutes": timeout}
    entradas = [{"local": p, "dest": "/content/in/" + os.path.basename(p.replace("\\", "/"))} for p in payload.get("inputs", [])]
    if entradas:
        job["inputs"] = entradas
    job["log"] = {"path": log_path}
    return job


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("comando")
    ap.add_argument("--project", default="painel-a2a")
    ap.add_argument("--timeout", type=int, default=120)
    ap.add_argument("--requested-by")
    a = ap.parse_args()
    with open(a.comando, encoding="utf-8") as f:
        job = converter(json.load(f), a.project, a.timeout, a.requested_by)
    json.dump(job, sys.stdout, ensure_ascii=False, indent=1)
    print()


if __name__ == "__main__":
    main()
