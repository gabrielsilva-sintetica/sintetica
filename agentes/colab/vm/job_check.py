"""Validação do job do Colab (somente biblioteca padrão; roda no computador e na VM).

Espelha jobs/job.schema.json nas regras que importam para não gastar unidades à toa.
Uso:  python job_check.py job.json          -> sai 0 se válido, 2 se inválido (erros em stderr)
      python job_check.py job.json CAMPO    -> imprime o campo (a.b.c) para o wrapper bash
"""
import json
import re
import sys

NAME_RE = re.compile(r"^[a-z0-9][a-z0-9-]{2,40}$")
LOG_PATH_RE = re.compile(r"^logs/colab/[a-z0-9._/-]+$")
LOG_BRANCH_RE = re.compile(r"^logs/[a-z0-9._/-]+$")
APT_RE = re.compile(r"^[a-z0-9][a-z0-9.+-]*$")
GPUS = {"T4", "L4", "G4", "H100", "A100"}
TOP = {"schema", "name", "project", "task_id", "requested_by", "repo", "runtime", "setup",
       "inputs", "run", "outputs", "log", "checkpoint", "events"}


def erros_do_job(job):
    e = []
    if not isinstance(job, dict):
        return ["o job deve ser um objeto JSON"]
    for k in job:
        if k not in TOP:
            e.append(f"campo desconhecido: {k}")
    if job.get("schema") != "a2a.colab-job.v1":
        e.append("schema deve ser 'a2a.colab-job.v1'")
    if not NAME_RE.match(str(job.get("name", ""))):
        e.append("name inválido (use a-z, 0-9 e '-', 3 a 41 caracteres)")
    if not job.get("project"):
        e.append("project é obrigatório")
    repo = job.get("repo")
    if repo is not None and not (isinstance(repo, dict) and repo.get("url") and repo.get("ref")):
        e.append("repo exige url e ref")
    rt = job.get("runtime", {})
    if rt.get("gpu") is not None and rt["gpu"] not in GPUS:
        e.append(f"runtime.gpu deve ser um de {sorted(GPUS)}")
    setup = job.get("setup", {})
    for pkg in setup.get("apt", []):
        if not APT_RE.match(pkg):
            e.append(f"setup.apt inválido: {pkg}")
    for pkg in setup.get("pip", []):
        if pkg.startswith("-") or " " in pkg.strip():
            e.append(f"setup.pip aceita só 'pacote==versão': {pkg}")
    for i, inp in enumerate(job.get("inputs", [])):
        if not (isinstance(inp, dict) and inp.get("local") and str(inp.get("dest", "")).startswith("/content/")):
            e.append(f"inputs[{i}] exige local e dest começando por /content/")
    run = job.get("run")
    if not isinstance(run, dict):
        e.append("run é obrigatório")
    else:
        if ("script" in run) == ("command" in run):
            e.append("run exige exatamente um entre script e command")
        t = run.get("timeout_minutes")
        if not (isinstance(t, int) and 1 <= t <= 720):
            e.append("run.timeout_minutes deve ser inteiro de 1 a 720")
        if "script" in run and ".." in run["script"].replace("\\", "/").split("/"):
            e.append("run.script não pode sair do repositório")
        if "script" in run and not repo:
            e.append("run.script exige repo (ou use run.command)")
    log = job.get("log")
    if not isinstance(log, dict) or not LOG_PATH_RE.match(str(log.get("path", ""))):
        e.append("log.path deve começar por logs/colab/ (a-z, 0-9, ., _, /, -)")
    elif ".." in log["path"].split("/"):
        e.append("log.path não pode conter '..'")
    if isinstance(log, dict) and "branch" in log and not LOG_BRANCH_RE.match(str(log["branch"])):
        e.append("log.branch deve começar por logs/")
    for sec in ("checkpoint", "events"):
        m = job.get(sec, {}).get("every_minutes")
        if m is not None and not (isinstance(m, int) and m >= 1):
            e.append(f"{sec}.every_minutes deve ser inteiro >= 1")
    return e


def campo(job, caminho):
    cur = job
    for parte in caminho.split("."):
        if not isinstance(cur, dict) or parte not in cur:
            return ""
        cur = cur[parte]
    if isinstance(cur, bool):
        return "sim" if cur else "nao"
    return cur if isinstance(cur, str) else json.dumps(cur, ensure_ascii=False)


def main(argv):
    if len(argv) < 2:
        print(__doc__)
        return 2
    with open(argv[1], encoding="utf-8") as f:
        job = json.load(f)
    if len(argv) == 3:
        print(campo(job, argv[2]))
        return 0
    erros = erros_do_job(job)
    for x in erros:
        print("job inválido:", x, file=sys.stderr)
    return 2 if erros else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv))
