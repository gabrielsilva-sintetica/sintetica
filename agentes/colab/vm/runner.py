#!/usr/bin/env python3
"""Runner do Colab (roda DENTRO da VM; somente biblioteca padrão).

Lê um job (a2a.colab-job.v1), clona o repositório no ref, executa o script/comando, e durante toda a execução:
  * grava log em MD e JSON e um checkpoint no ramo de logs do GitHub (a VM é temporária);
  * emite eventos conforme painel/contratos/02 (eventos.jsonl e, se houver chave, direto no Supabase);
  * ao ser reiniciado, retoma do checkpoint empurrado antes da queda.
Segredos chegam por um arquivo .env temporário (apagado na leitura) e NÃO são repassados ao script do job.

Uso:  python runner.py --job /content/a2a/job.json
Variáveis: A2A_CONTENT_DIR (padrão /content), GITHUB_TOKEN, A2A_SUPABASE_URL, A2A_SUPABASE_KEY, A2A_REPORTER,
           A2A_HEARTBEAT_SECONDS e A2A_PUSH_SECONDS (testes), A2A_ENV_FILE.
"""
import argparse
import base64
import collections
import fnmatch
import hashlib
import json
import os
import shutil
import subprocess
import sys
import threading
import time
import urllib.error
import urllib.request
import uuid
from datetime import datetime, timezone
from pathlib import Path

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from job_check import erros_do_job  # noqa: E402

SEGREDOS = ("GITHUB_TOKEN", "A2A_SUPABASE_KEY", "A2A_SUPABASE_URL")


def agora():
    return datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")


def curto(texto, n):
    texto = " ".join(str(texto).split())
    return texto if len(texto) <= n else texto[: n - 1] + "…"


def gravar_json(caminho, dados):
    caminho = Path(caminho)
    caminho.parent.mkdir(parents=True, exist_ok=True)
    tmp = caminho.with_suffix(caminho.suffix + ".tmp")
    tmp.write_text(json.dumps(dados, ensure_ascii=False, indent=1), encoding="utf-8")
    os.replace(tmp, caminho)


def ler_json(caminho, padrao=None):
    try:
        return json.loads(Path(caminho).read_text(encoding="utf-8"))
    except (OSError, ValueError):
        return padrao


# ----------------------------------------------------------------------------- Git
class Git:
    """Chamadas ao git; o token vai por variável de ambiente (nunca na URL, nem em .git/config, nem em argumento)."""

    def __init__(self, token):
        self.token = token

    def executar(self, args, cwd, url=None, check=True):
        env = dict(os.environ, GIT_TERMINAL_PROMPT="0")
        if self.token and url and url.startswith("https://github.com/"):
            basic = base64.b64encode(f"x-access-token:{self.token}".encode()).decode()
            env.update(GIT_CONFIG_COUNT="1", GIT_CONFIG_KEY_0="http.extraheader",
                       GIT_CONFIG_VALUE_0=f"Authorization: Basic {basic}")
        r = subprocess.run(["git", *args], cwd=cwd, env=env, capture_output=True, text=True)
        if check and r.returncode != 0:
            raise RuntimeError(f"git {args[0]} falhou: {self._sem_token(r.stderr)[-300:]}")
        return r

    def _sem_token(self, texto):
        return texto.replace(self.token, "***") if self.token else texto


class RepositorioDeLog:
    """Clone leve do ramo de logs; empurra só a pasta do job."""

    def __init__(self, git, url, ramo, pasta, relativo):
        self.git, self.url, self.ramo, self.pasta, self.relativo = git, url, ramo, Path(pasta), relativo
        self.ultimo_erro = None
        self.empurrado = False

    @property
    def destino(self):
        return self.pasta / self.relativo

    def preparar(self):
        self.pasta.mkdir(parents=True, exist_ok=True)
        g = self.git.executar
        g(["init", "-q"], self.pasta)
        g(["config", "user.name", "a2a-colab"], self.pasta)
        g(["config", "user.email", "a2a-colab@users.noreply.github.com"], self.pasta)
        g(["remote", "add", "origin", self.url], self.pasta, check=False)
        r = g(["fetch", "-q", "origin", self.ramo], self.pasta, url=self.url, check=False)
        if r.returncode == 0:
            g(["checkout", "-q", "-B", self.ramo, "FETCH_HEAD"], self.pasta)
            return True  # ramo já existia
        g(["checkout", "-q", "--orphan", self.ramo], self.pasta)
        return False

    def empurrar(self, mensagem):
        """Commit da pasta do job e push. Nunca levanta exceção: devolve True/False e guarda o erro."""
        try:
            g = self.git.executar
            g(["add", "-A", "--", self.relativo], self.pasta)
            if g(["diff", "--cached", "--quiet"], self.pasta, check=False).returncode != 0:
                g(["commit", "-q", "-m", curto(mensagem, 120)], self.pasta)
            for tentativa in (1, 2):
                r = g(["push", "-q", "origin", f"HEAD:refs/heads/{self.ramo}"], self.pasta, url=self.url, check=False)
                if r.returncode == 0:
                    self.empurrado, self.ultimo_erro = True, None
                    return True
                if tentativa == 1:
                    g(["fetch", "-q", "origin", self.ramo], self.pasta, url=self.url, check=False)
                    g(["rebase", "-q", "FETCH_HEAD"], self.pasta, check=False)
                else:
                    self.ultimo_erro = self.git._sem_token(r.stderr)[-200:]
            return False
        except Exception as exc:  # noqa: BLE001 — o log nunca derruba o job
            self.ultimo_erro = self.git._sem_token(str(exc))[-200:]
            return False


# ----------------------------------------------------------------------------- eventos
class Eventos:
    def __init__(self, job, run_id, jsonl, estado_envio):
        self.job, self.run_id = job, run_id
        self.jsonl, self.estado_envio = Path(jsonl), Path(estado_envio)
        self.seq = 0
        self.reporter = os.environ.get("A2A_REPORTER", "colab-vm")
        self.url = (os.environ.get("A2A_SUPABASE_URL") or "").rstrip("/")
        self.chave = os.environ.get("A2A_SUPABASE_KEY") or ""
        self.enviados = (ler_json(estado_envio, {}) or {}).get("enviados", 0)
        self.jsonl.parent.mkdir(parents=True, exist_ok=True)

    def emitir(self, tipo, resumo, data, severidade="info"):
        self.seq += 1
        ev = {
            "schema": "a2a.event.v1",
            "idempotency_key": f"colab:{self.run_id}:{tipo}:{self.seq}",
            "occurred_at": agora(),
            "reporter": {"agent": self.reporter, "host": "colab"},
            "agent": "colab-vm",
            "project": self.job["project"],
            "run_id": self.run_id,
            "type": tipo,
            "severity": severidade,
            "summary": curto(resumo, 280),
            "data": data,
        }
        if self.job.get("task_id"):
            ev["task_id"] = self.job["task_id"]
        with self.jsonl.open("a", encoding="utf-8") as f:
            f.write(json.dumps(ev, ensure_ascii=False) + "\n")
        return ev

    def enviar_pendentes(self):
        """Envia direto ao Supabase (RPC do contrato 01b) se houver chave; falha não derruba nada."""
        if not (self.url and self.chave):
            return "sem_chave"
        linhas = [ln for ln in self.jsonl.read_text(encoding="utf-8").splitlines() if ln.strip()]
        pendentes = linhas[self.enviados:]
        try:
            while pendentes:
                lote = pendentes[:50]
                req = urllib.request.Request(
                    f"{self.url}/rest/v1/rpc/ingest_events",
                    data=("[" + ",".join(lote) + "]").encode("utf-8"),
                    headers={"apikey": self.chave, "Authorization": f"Bearer {self.chave}",
                             "Content-Type": "application/json", "Content-Profile": "painel",
                             "Accept-Profile": "painel", "Prefer": "params=single-object"},
                    method="POST")
                with urllib.request.urlopen(req, timeout=20) as resp:
                    resp.read()
                self.enviados += len(lote)
                pendentes = pendentes[50:]
                gravar_json(self.estado_envio, {"enviados": self.enviados})
            return "ok"
        except (urllib.error.URLError, OSError, ValueError) as exc:
            return f"pendente ({type(exc).__name__})"


# ----------------------------------------------------------------------------- runner
class Runner:
    def __init__(self, job, base):
        self.job, self.base = job, Path(base)
        self.nome = job["name"]
        self.raiz = self.base / "a2a" / self.nome
        self.estado_arq = self.base / "a2a" / "state.json"
        self.run_id = str(uuid.uuid4())
        self.inicio = time.time()
        self.estado = "running"
        self.fase = "preparando"
        self.codigo = None
        self.motivo = None
        self.retomou_de = 0
        self.batimentos = 0
        self.saida = collections.deque(maxlen=3000)
        self.trava = threading.Lock()
        token = os.environ.get("GITHUB_TOKEN") or ""
        self.git = Git(token)
        log_cfg = job["log"]
        self.ramo = log_cfg.get("branch", "logs/colab")
        self.url_log = log_cfg.get("repo_url") or (job.get("repo") or {}).get("url") or ""
        self.relativo = log_cfg["path"]
        self.logrepo = RepositorioDeLog(self.git, self.url_log, self.ramo, self.raiz / "logrepo", self.relativo) if self.url_log else None
        self.pasta_log = (self.logrepo.destino if self.logrepo else self.raiz / "logs_locais" / self.relativo)
        self.pasta_log.mkdir(parents=True, exist_ok=True)
        self.saida_dir = self.raiz / "saida"
        self.saida_dir.mkdir(parents=True, exist_ok=True)
        self.checkpoint = self.raiz / "checkpoint.json"
        self.progresso = self.raiz / "progress.json"
        self.eventos = Eventos(job, self.run_id, self.pasta_log / "eventos.jsonl", self.raiz / "envio.json")
        self.hb = float(os.environ.get("A2A_HEARTBEAT_SECONDS") or job.get("events", {}).get("every_minutes", 5) * 60)
        self.cp_seg = float(os.environ.get("A2A_PUSH_SECONDS") or job.get("checkpoint", {}).get("every_minutes", 10) * 60)
        self.artefatos = []

    # ---- estado local (lido pelo wrapper `estado`/`trazer`)
    def salvar_estado(self):
        gravar_json(self.estado_arq, {
            "name": self.nome, "run_id": self.run_id, "state": self.estado, "phase": self.fase,
            "started_at": datetime.fromtimestamp(self.inicio, timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
            "updated_at": agora(), "exit_code": self.codigo, "reason": self.motivo,
            "log_dir": str(self.pasta_log), "output_dir": str(self.saida_dir),
            "log_pushed": bool(self.logrepo and self.logrepo.empurrado), "heartbeats": self.batimentos})

    # ---- log em MD e JSON
    def escrever_log(self, final=False):
        prog = ler_json(self.progresso, {}) or {}
        cp = ler_json(self.checkpoint, {}) or {}
        with self.trava:
            todas = list(self.saida)
        cauda = todas[-60:]
        dur = int(time.time() - self.inicio)
        linhas = [
            f"# Log do job `{self.nome}`", "",
            f"- **Projeto:** {self.job['project']}  ·  **Estado:** {self.estado}  ·  **Fase:** {self.fase}",
            f"- **Execução (run_id):** `{self.run_id}`  ·  **Duração:** {dur // 60} min {dur % 60} s  ·  **Batimentos:** {self.batimentos}",
            f"- **Repositório:** `{(self.job.get('repo') or {}).get('url', '-')}` em `{(self.job.get('repo') or {}).get('ref', '-')}`",
            f"- **Retomado de checkpoint:** {self.retomou_de} item(ns) já concluído(s)",
            f"- **Itens concluídos agora:** {len(cp.get('done', []))}",
            f"- **Último passo informado:** {prog.get('current_step') or '-'}  ·  **Percentual:** {prog.get('percent') if prog.get('percent') is not None else '-'}",
        ]
        if final:
            linhas += [f"- **Código de saída:** {self.codigo}  ·  **Motivo:** {self.motivo or '-'}"]
            linhas += ["", "## Artefatos (peso fica fora do Git)"]
            linhas += [f"- `{a['name']}` — {a['size']} bytes" + (f" · sha256 `{a['sha256'][:12]}…`" if a.get("sha256") else "")
                       for a in self.artefatos] or ["- (nenhum)"]
        linhas += ["", "## Últimas linhas da saída", "```text", *cauda, "```", ""]
        (self.pasta_log / "log.md").write_text("\n".join(linhas), encoding="utf-8")
        gravar_json(self.pasta_log / "log.json", {
            "schema": "a2a.colab-log.v1", "name": self.nome, "project": self.job["project"], "run_id": self.run_id,
            "state": self.estado, "phase": "encerrado" if final else self.fase, "exit_code": self.codigo, "reason": self.motivo,
            "duration_seconds": dur, "heartbeats": self.batimentos, "resumed_items": self.retomou_de,
            "items_done": len(cp.get("done", [])), "artifacts": self.artefatos, "updated_at": agora(),
            "log_pushed": bool(self.logrepo and self.logrepo.empurrado)})
        (self.pasta_log / "stdout.log").write_text("\n".join(todas) + "\n", encoding="utf-8")
        if self.checkpoint.exists():
            shutil.copyfile(self.checkpoint, self.pasta_log / "checkpoint.json")

    def empurrar(self, mensagem):
        self.escrever_log(final=self.estado in ("succeeded", "failed"))
        ok = self.logrepo.empurrar(mensagem) if self.logrepo else False
        self.eventos.enviar_pendentes()
        return ok

    # ---- etapas
    def preparar_retomada(self):
        if not self.logrepo:
            return
        existia = self.logrepo.preparar()
        antigo = ler_json(self.pasta_log / "checkpoint.json") if existia else None
        if antigo and antigo.get("done"):
            gravar_json(self.checkpoint, antigo)
            self.retomou_de = len(antigo["done"])
        # eventos de execuções anteriores já estão no ramo: não reenviar
        anterior = self.pasta_log / "eventos.jsonl"
        if anterior.exists() and not (self.raiz / "envio.json").exists():
            self.eventos.enviados = sum(1 for ln in anterior.read_text(encoding="utf-8").splitlines() if ln.strip())

    def clonar_repo(self):
        repo = self.job.get("repo")
        if not repo:
            (self.raiz / "trabalho").mkdir(parents=True, exist_ok=True)
            return self.raiz / "trabalho"
        destino = self.raiz / "repo"
        if destino.exists():
            shutil.rmtree(destino)
        destino.mkdir(parents=True)
        g = self.git.executar
        g(["init", "-q"], destino)
        g(["remote", "add", "origin", repo["url"]], destino)
        g(["fetch", "-q", "--depth", "1", "origin", repo["ref"]], destino, url=repo["url"])
        g(["checkout", "-q", "FETCH_HEAD"], destino)
        return destino

    def preparar_ambiente(self):
        setup = self.job.get("setup", {})
        if setup.get("apt"):
            subprocess.run(["apt-get", "install", "-y", "-qq", *setup["apt"]], check=True, capture_output=True)
        if setup.get("pip"):
            subprocess.run([sys.executable, "-m", "pip", "install", "-q", *setup["pip"]], check=True, capture_output=True)

    def montar_comando(self, cwd):
        run = self.job["run"]
        if "script" in run:
            return [sys.executable, "-u", str(Path(cwd) / run["script"]), *run.get("args", [])]
        return [*run["command"], *run.get("args", [])]

    def ambiente_do_job(self):
        env = {k: v for k, v in os.environ.items() if k not in SEGREDOS}
        base = str(self.base)
        env.update(A2A_CHECKPOINT_FILE=str(self.checkpoint), A2A_PROGRESS_FILE=str(self.progresso),
                   A2A_OUTPUT_DIR=str(self.saida_dir), A2A_CONTENT_DIR=base, A2A_JOB_NAME=self.nome,
                   PYTHONUNBUFFERED="1",
                   PYTHONPATH=os.pathsep.join(filter(None, [os.path.dirname(os.path.abspath(__file__)), env.get("PYTHONPATH", "")])))
        return env

    def batimento(self):
        self.batimentos += 1
        prog = ler_json(self.progresso, {}) or {}
        cp = ler_json(self.checkpoint, {}) or {}
        dados = {"state": "working", "tool": "colab",
                 "current_step": curto(prog.get("current_step") or f"executando {self.nome}", 400),
                 "percent": prog.get("percent"), "done": [curto(x, 300) for x in (prog.get("done") or [])][:30],
                 "next": [curto(x, 300) for x in (prog.get("next") or [])][:15],
                 "blockers": [curto(x, 300) for x in (prog.get("blockers") or [])][:10],
                 "evidence": [f"{self.ramo}:{self.relativo}/log.md"]}
        if dados["percent"] is not None:
            dados["percent"] = max(0, min(100, int(dados["percent"])))
        self.eventos.emitir("progress", f"{self.nome}: {dados['current_step']} ({len(cp.get('done', []))} itens)", dados)
        self.salvar_estado()

    def coletar_artefatos(self):
        padroes = self.job.get("outputs", {}).get("paths") or ["*"]
        limite = self.job.get("outputs", {}).get("max_artifact_mb", 2000) * 1024 * 1024
        for arq in sorted(p for p in self.saida_dir.rglob("*") if p.is_file()):
            rel = arq.relative_to(self.saida_dir).as_posix()
            if not any(fnmatch.fnmatch(rel, p) for p in padroes):
                continue
            tam = arq.stat().st_size
            item = {"name": rel, "size": tam}
            if tam <= 200 * 1024 * 1024:
                h = hashlib.sha256()
                with arq.open("rb") as f:
                    for bloco in iter(lambda: f.read(1 << 20), b""):
                        h.update(bloco)
                item["sha256"] = h.hexdigest()
            if tam > limite:
                item["warning"] = "acima de max_artifact_mb"
            self.artefatos.append(item)
        destino = self.job.get("outputs", {}).get("drive_copy_to")
        if destino and Path(destino).parent.exists():
            Path(destino).mkdir(parents=True, exist_ok=True)
            for a in self.artefatos:
                shutil.copy2(self.saida_dir / a["name"], Path(destino) / Path(a["name"]).name)

    def executar(self):
        try:
            self.salvar_estado()
            self.preparar_retomada()
            self.eventos.emitir("run_started", f"Job {self.nome} iniciado no Colab",
                                {"tool": "colab", "session_name": self.nome, "runtime": (self.job.get("runtime") or {}).get("gpu", "cpu"),
                                 "branch": (self.job.get("repo") or {}).get("ref", "")})
            self.eventos.emitir("colab_job", f"Job {self.nome} em execução",
                                {"session_name": self.nome, "state": "running",
                                 "runtime": (self.job.get("runtime") or {}).get("gpu", "cpu"),
                                 "repo_log_path": f"{self.ramo}:{self.relativo}"})
            self.fase = "clonando"
            self.salvar_estado()
            cwd = self.clonar_repo()
            run_cwd = Path(cwd) / self.job["run"].get("cwd", "") if self.job["run"].get("cwd") else Path(cwd)
            self.fase = "instalando"
            self.preparar_ambiente()
            self.fase = "executando"
            self.salvar_estado()
            self.empurrar(f"colab {self.nome}: início")
            cmd = self.montar_comando(cwd)
            proc = subprocess.Popen(cmd, cwd=run_cwd, env=self.ambiente_do_job(), stdout=subprocess.PIPE,
                                    stderr=subprocess.STDOUT, stdin=subprocess.DEVNULL, text=True, errors="replace", bufsize=1)

            def leitor():
                for linha in proc.stdout:
                    with self.trava:
                        self.saida.append(linha.rstrip("\n")[:400])

            leitura = threading.Thread(target=leitor, daemon=True)
            leitura.start()
            limite = self.inicio + self.job["run"]["timeout_minutes"] * 60
            proximo_hb, proximo_push = time.time() + self.hb, time.time() + self.cp_seg
            while proc.poll() is None:
                time.sleep(0.3)
                agora_t = time.time()
                if agora_t >= limite:
                    proc.kill()
                    self.motivo = "tempo limite do job"
                    break
                if agora_t >= proximo_hb:
                    self.batimento()
                    proximo_hb = agora_t + self.hb
                if agora_t >= proximo_push:
                    self.empurrar(f"colab {self.nome}: checkpoint")
                    proximo_push = agora_t + self.cp_seg
            proc.wait()
            leitura.join(timeout=3)
            self.codigo = proc.returncode
            self.estado = "succeeded" if self.codigo == 0 and not self.motivo else "failed"
        except Exception as exc:  # noqa: BLE001 — registrar e fechar o log mesmo assim
            self.estado, self.motivo = "failed", curto(self.git._sem_token(f"{type(exc).__name__}: {exc}"), 280)
            self.eventos.emitir("error", f"Runner falhou: {self.motivo}", {"kind": "runner"}, "error")
        finally:
            self.fase = "finalizando"
            try:
                self.coletar_artefatos()
            except Exception as exc:  # noqa: BLE001
                self.motivo = self.motivo or curto(f"artefatos: {exc}", 200)
            nomes = [f"{a['name']} ({a['size']} B)" for a in self.artefatos][:50]
            sev = "info" if self.estado == "succeeded" else "error"
            self.eventos.emitir("colab_job", f"Job {self.nome} {'concluído' if self.estado == 'succeeded' else 'falhou'}",
                                {"session_name": self.nome, "state": self.estado, "repo_log_path": f"{self.ramo}:{self.relativo}",
                                 "artifacts": nomes,
                                 "runtime": (self.job.get("runtime") or {}).get("gpu", "cpu")}, sev)
            self.eventos.emitir("run_ended", f"Job {self.nome} encerrado: {self.estado}",
                                {"tool": "colab", "exit_code": self.codigo, "state": self.estado, "reason": self.motivo or ""}, sev)
            ok = self.empurrar(f"colab {self.nome}: {self.estado}")
            self.fase = "encerrado"
            self.salvar_estado()
            print(f"A2A_RUNNER_DONE state={self.estado} exit={self.codigo} log_pushed={ok}", flush=True)
        return 0 if self.estado == "succeeded" else 1


def carregar_env_temporario():
    caminho = os.environ.get("A2A_ENV_FILE")
    if not caminho or not os.path.exists(caminho):
        return
    for linha in Path(caminho).read_text(encoding="utf-8").splitlines():
        if "=" in linha and not linha.lstrip().startswith("#"):
            k, v = linha.split("=", 1)
            os.environ.setdefault(k.strip(), v.strip())
    os.remove(caminho)  # o arquivo com segredos não fica na VM


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--job", required=True)
    args = ap.parse_args()
    carregar_env_temporario()
    job = ler_json(args.job)
    erros = erros_do_job(job) if job else ["não consegui ler o job"]
    if erros:
        print("job inválido:", "; ".join(erros), file=sys.stderr)
        return 2
    return Runner(job, os.environ.get("A2A_CONTENT_DIR", "/content")).executar()


if __name__ == "__main__":
    sys.exit(main())
