#!/usr/bin/env python3
# vm_links.py — roda NA VM do Colab: para cada URL, status, URL final, data de atualização, tamanho, e o que o
# domínio oferece a agentes (/llms.txt, /llms-full.txt) e o que o /robots.txt diz dos robôs de IA.
# Entrada: /content/pv/links.txt (uma URL por linha; # ignora). Saída: /content/pv/links.tsv
import re, time, urllib.parse
import requests

UA = {"User-Agent": "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/150.0 Safari/537.36"}
ROBOS_IA = ("GPTBot", "Google-Extended", "ClaudeBot", "CCBot", "PerplexityBot", "Applebot-Extended")


def pega(url, so_cabeca=False):
    try:
        r = requests.get(url, headers=UA, timeout=25, allow_redirects=True, stream=so_cabeca)
        tam = int(r.headers.get("content-length") or 0) if so_cabeca else len(r.content)
        return r.status_code, r.url, r.headers.get("last-modified", ""), tam, ("" if so_cabeca else r.text)
    except Exception as e:
        return "ERRO", url, "", 0, str(e)[:120]


def main():
    urls = [l.strip() for l in open("/content/pv/links.txt", encoding="utf-8") if l.strip() and not l.startswith("#")]
    out = open("/content/pv/links.tsv", "w")
    out.write("url\tstatus\turl_final\tlast_modified\tbytes\tllms_txt\tllms_full\trobos_ia_bloqueados\n")
    for u in urls:
        st, fin, lm, tam, _ = pega(u)
        raiz = "{0.scheme}://{0.netloc}".format(urllib.parse.urlparse(fin if isinstance(fin, str) else u))
        l1 = pega(raiz + "/llms.txt")
        l2 = pega(raiz + "/llms-full.txt", so_cabeca=True)
        rb = pega(raiz + "/robots.txt")
        bloq = []
        if rb[0] == 200:
            for bloco in re.split(r"\n\s*\n", rb[4]):
                agentes = re.findall(r"(?im)^user-agent:\s*(\S+)", bloco)
                if re.search(r"(?im)^disallow:\s*/\s*$", bloco):
                    bloq += [a for a in agentes if a in ROBOS_IA]
        llms = f"{l1[0]} ({l1[3]} B)" if l1[0] == 200 and not l1[4].lstrip().lower().startswith("<!doctype") else str(l1[0])
        out.write(f"{u}\t{st}\t{fin}\t{lm}\t{tam}\t{llms}\t{l2[0]}\t{','.join(sorted(set(bloq)))}\n")
        out.flush()
        print("ok", st, u, flush=True)
        time.sleep(1.5)
    print("LINKS_FIM", flush=True)


if __name__ == "__main__":
    main()
