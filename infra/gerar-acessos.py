#!/usr/bin/env python3
"""Gera o MD privado de acessos, chaves e tokens do painel (com os VALORES), a partir dos arquivos que já existem na máquina.
Nunca vai para o Git: a saída fica em ~/.sintetica/ACESSOS_E_CHAVES.md e em C:/dev/Sintetica/ACESSOS_E_CHAVES.local.md.
Uso: python infra/gerar-acessos.py   (rode de novo sempre que trocar uma chave; nada é apagado: o que sumiu dos arquivos continua na seção 'Valores antigos')."""
import glob
import json
import os
import re
import subprocess
import sys
from datetime import datetime
from pathlib import Path

HOME = Path.home()
SAIDAS = [HOME / ".sintetica" / "ACESSOS_E_CHAVES.md", Path("C:/dev/Sintetica/ACESSOS_E_CHAVES.local.md")]
HISTORICO = HOME / ".sintetica" / "valores-antigos.json"  # tudo que já apareceu, para nunca perder um valor
TRANSCRITOS = glob.glob(str(HOME / ".claude/projects/C--dev-Sintetica/*.jsonl"))

FONTES = [
    ("Produção: backend no Fly, interface na Vercel, login do painel", HOME / ".sintetica" / "painel-prod.env"),
    ("Grok Bot (entregue ao Grok)", Path("C:/dev/Sintetica/agentes/grokbot/.env.grok")),
    ("Supabase (branch do banco)", Path("C:/dev/Sintetica-wt/painel-supabase/.env.local")),
    ("Raiz do repositório (.env.local)", Path("C:/dev/Sintetica/.env.local")),
    ("Drive (branch B6)", Path("C:/dev/Sintetica-wt/painel-drive/.env.local")),
]


def ler_env(caminho: Path) -> dict:
    d = {}
    if not caminho.exists():
        return d
    for linha in caminho.read_text(encoding="utf-8", errors="replace").splitlines():
        linha = linha.strip()
        if linha and not linha.startswith("#") and "=" in linha:
            k, v = linha.split("=", 1)
            d[k.strip()] = v.strip().strip('"').strip("'")
    return d


def ler_wsl() -> dict:
    try:
        saida = subprocess.run(["wsl", "-e", "bash", "-lc", "cat ~/.config/a2a/colab.env"], capture_output=True, text=True, timeout=30, env={**os.environ, "MSYS_NO_PATHCONV": "1"}).stdout
    except Exception:
        return {}
    d = {}
    for linha in saida.splitlines():
        if "=" in linha and not linha.strip().startswith("#"):
            k, v = linha.split("=", 1)
            d[k.strip()] = v.strip().strip('"').strip("'")
    return d


def tokens_no_historico() -> set:
    achados = set()
    for t in TRANSCRITOS:
        try:
            achados.update(re.findall(r"github_pat_[A-Za-z0-9_]{20,}", Path(t).read_text(encoding="utf-8", errors="replace")))
        except Exception:
            pass
    return achados


def principal() -> None:
    historico = json.loads(HISTORICO.read_text(encoding="utf-8")) if HISTORICO.exists() else {}
    agora = datetime.now().strftime("%Y-%m-%d %H:%M")
    atuais = {}  # (nome, valor) em uso agora
    secoes = []
    todas = [(rot, ler_env(c), str(c)) for rot, c in FONTES] + [("Colab (dentro do WSL: ~/.config/a2a/colab.env)", ler_wsl(), "WSL ~/.config/a2a/colab.env")]
    for rotulo, vars_, origem in todas:
        if not vars_:
            continue
        linhas = [f"{k}={v}" for k, v in vars_.items()]
        for k, v in vars_.items():
            atuais[(k, v)] = origem
        secoes.append(f"### {rotulo}\nArquivo: `{origem}`\n```\n" + "\n".join(linhas) + "\n```\n")
    for pat in tokens_no_historico():
        historico.setdefault(f"GITHUB_TOKEN (fine-grained a2a-colab-logs, vencia em 2026-11-27)|{pat}", agora)
    for (k, v), origem in atuais.items():
        historico.setdefault(f"{k}|{v}", agora)
    em_uso = {f"{k}|{v}" for (k, v) in atuais}
    antigos = [(chave, quando) for chave, quando in historico.items() if chave not in em_uso]
    HISTORICO.parent.mkdir(parents=True, exist_ok=True)
    HISTORICO.write_text(json.dumps(historico, ensure_ascii=False, indent=1), encoding="utf-8")
    vids = {}
    try:
        vids = json.loads((HOME / ".sintetica" / "vercel-ids.json").read_text(encoding="utf-8"))
    except Exception:
        pass
    prod = ler_env(FONTES[0][1])
    md = f"""# Acessos, chaves e tokens da Sintetica (PRIVADO, fora do Git)

Gerado em {agora} por `infra/gerar-acessos.py`. Para atualizar depois de trocar qualquer chave: `python infra/gerar-acessos.py`.
Este arquivo tem valores reais. Não está no Git (fica em `~/.sintetica/` e em `C:\\dev\\Sintetica\\ACESSOS_E_CHAVES.local.md`, ignorado pelo Git).

## 1. Onde cada coisa mora
| O quê | Endereço / conta | Observação |
|---|---|---|
| **Painel no ar (interface)** | projeto Vercel `sintetica-painel`, time `sintetica-solutions` (id `{vids.get('teamId', '?')}`, projeto `{vids.get('projectId', '?')}`) | CLI: `vercel ... --global-config C:\\Users\\Gabriel\\.vercel-sintetica --scope sintetica-solutions` (nunca o login padrão do computador, que é da Áurea) |
| **Backend (API Rust + agente do chat)** | Fly app `sintetica-painel`, organização `personal`, região `gru`, https://sintetica-painel.fly.dev | login do flyctl: gabrielsilva@sinteticasolutions.com.br. Health: `/healthz` e `/readyz` |
| **Login do painel** | usuário `{prod.get('PAINEL_LOGIN_USER', '?')}` / senha `{prod.get('PAINEL_LOGIN_SENHA', '?')}` | trocar: `flyctl ssh console -a sintetica-painel -C "env PAINEL_SENHA=NOVA criar-usuario gabriel"` |
| **Supabase** | projeto `sintetica-painel`, ref `kjybgnhplzzqtutsbcdw`, https://kjybgnhplzzqtutsbcdw.supabase.co, São Paulo | schema `painel`: 22 tabelas, 39 funções; buckets `evidencias-agentes`, `logs-agentes`, `artefatos-painel`, `continuidade-agentes` |
| **GitHub** | conta `gabrielsilva-sintetica`; repositórios `sintetica` (monorepo do painel) e `aprendizado-frontend` (front-end, local em `C:\\dev\\aprendizado_frontend`) | token que não expira: o do `gh` (`gh auth token -u gabrielsilva-sintetica`), escopos repo, workflow, read:org, gist |
| **Google Drive** | conta `silva.gab.music539@gmail.com`; projeto Google Cloud `sintetica-painel-a2a`; app "Painel A2A Sintetica" em produção; cliente OAuth "Drive CLI Painel" (computador) | escopo `drive` (Drive inteiro). Pasta do painel: SINTETICA SOLUTIONS > painel-a2a (id em `GOOGLE_DRIVE_ROOT_FOLDER_ID`) |
| **Anthropic (API do Claude)** | workspace Painel A2A, chave `painel-dev` | a chave não tem expiração própria |
| **Colab** | CLI `colab` no WSL, já autenticada; segredos em `~/.config/a2a/colab.env` (WSL) | log vai para o ramo `logs/colab` do GitHub |
| **Grok Bot** | CLI `a2a` (`agentes/grokbot/cli`); `.env.grok` na máquina dele | fala com o Supabase por funções RPC |

## 2. Validades (o que expira de verdade)
- Token fine-grained antigo do GitHub (`a2a-colab-logs`): **vencia em 2026-11-27 15:01 UTC**. Já foi trocado pelo token do `gh`, que não expira. O antigo continua guardado na seção 4.
- Token do Fly do agente (`vega-agente`): validade de 100 anos.
- Chave da Anthropic: não expira; a data "2026-11-20" nos documentos era só uma regra de rotação.
- Refresh token do Google: o app está em produção, então não cai em 7 dias.
- O painel tem alerta de validade na tela Conexões e uma faixa quando falta pouco para vencer.

## 3. Valores em uso agora (por arquivo)
{chr(10).join(secoes)}
## 4. Valores antigos guardados (nada é apagado)
"""
    if antigos:
        md += "\n".join(f"- `{c.split('|', 1)[0]}` = `{c.split('|', 1)[1]}`  (visto em {q})" for c, q in antigos)
    else:
        md += "(nenhum)"
    md += "\n"
    for destino in SAIDAS:
        destino.parent.mkdir(parents=True, exist_ok=True)
        destino.write_text(md, encoding="utf-8", newline="\n")
    print("gerado:", ", ".join(str(s) for s in SAIDAS), "| variáveis em uso:", len(atuais), "| valores antigos guardados:", len(antigos))


if __name__ == "__main__":
    sys.exit(principal())
