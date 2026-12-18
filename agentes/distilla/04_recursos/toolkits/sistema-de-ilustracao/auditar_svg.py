#!/usr/bin/env python3
# auditar_svg.py — confere SVGs (gerados por agente, vetorizados do Nano Banana ou baixados de biblioteca) antes de
# entrarem num projeto com CSP estrita e acessibilidade: um arquivo ou uma pasta (conjunto de ícones/ilustrações).
#
# Uso:  python -I auditar_svg.py <arquivo.svg | pasta> [--icone] [--json]
#   --icone   aplica as regras de conjunto de ícones (mesmo viewBox, traço único, currentColor, poucos nós)
#   --json    imprime o relatório em JSON (para a VM ou para outro script)
# Saída: tabela por arquivo + regras de conjunto; código 1 se houver BLOQUEIO (script, on*, style inline, href externo,
# raster embutido, sem viewBox). Só lê os arquivos; não altera nada. Sem dependências além da biblioteca padrão.
import json, os, re, sys
import xml.etree.ElementTree as ET

NS = "{http://www.w3.org/2000/svg}"
XL = "{http://www.w3.org/1999/xlink}href"
COR = re.compile(r"#[0-9a-fA-F]{3,8}\b|rgba?\([^)]*\)|hsla?\([^)]*\)")


def local(tag):
    return tag.split("}", 1)[-1]


def audita(caminho):
    r = {"arquivo": os.path.basename(caminho), "bytes": os.path.getsize(caminho), "bloqueios": [], "avisos": []}
    try:
        raiz = ET.parse(caminho).getroot()
    except ET.ParseError as e:
        r["bloqueios"].append(f"XML inválido: {e}")
        return r
    els = list(raiz.iter())
    r["nos"] = len(els)
    r["viewBox"] = raiz.get("viewBox")
    r["tamanho_fixo"] = bool(raiz.get("width") and raiz.get("height"))
    filhos = {local(e.tag) for e in els}
    r["nomeado"] = bool(raiz.find(f"{NS}title") is not None or raiz.get("aria-label") or raiz.get("aria-labelledby"))
    r["decorativo"] = raiz.get("aria-hidden") == "true"
    cores, tracos = set(), set()
    for e in els:
        for at in ("fill", "stroke", "stop-color"):
            v = e.get(at)
            if v and v not in ("none", "currentColor", "inherit", "transparent"):
                cores.add(v.lower())
        if e.get("stroke-width"):
            tracos.add(e.get("stroke-width"))
        for k, v in e.attrib.items():
            if k.lower().startswith("on"):
                r["bloqueios"].append(f"atributo de evento {k} em <{local(e.tag)}>")
            if k == "style":
                r["bloqueios"].append(f"style inline em <{local(e.tag)}> (CSP sem 'unsafe-inline' bloqueia)")
            if k in ("href", XL) and v.startswith(("http:", "https:", "//")):
                r["bloqueios"].append(f"href externo em <{local(e.tag)}>: {v[:60]}")
            if k in ("href", XL) and v.startswith("data:image/") and local(e.tag) == "image":
                r["bloqueios"].append("raster embutido (<image href=data:...>): não é vetor de verdade")
    texto = open(caminho, encoding="utf-8", errors="replace").read()
    cores |= {c.lower() for c in COR.findall(" ".join(t.text or "" for t in els if local(t.tag) == "style"))}
    r["cores"] = sorted(cores)
    r["usa_currentColor"] = "currentColor" in texto
    r["tracos"] = sorted(tracos)
    tem_traco = any(e.get("stroke") not in (None, "none") for e in els)
    tem_preench = any(e.get("fill") not in (None, "none") for e in els) or not any(e.get("fill") or e.get("stroke") for e in els)
    r["estilo"] = "traço+preenchido" if tem_traco and tem_preench and any(e.get("fill") not in (None, "none") and local(e.tag) != "svg" for e in els) else ("traço" if tem_traco else "preenchido")
    r["ids"] = len([e for e in els if e.get("id")])
    r["gradientes_filtros"] = len([e for e in els if local(e.tag) in ("linearGradient", "radialGradient", "filter", "mask", "clipPath")])
    if "script" in filhos:
        r["bloqueios"].append("<script> dentro do SVG")
    if "foreignObject" in filhos:
        r["bloqueios"].append("<foreignObject> (HTML dentro do SVG)")
    if not r["viewBox"]:
        r["bloqueios"].append("sem viewBox (não escala)")
    if "style" in filhos:
        r["avisos"].append("<style> interno: precisa de nonce/hash na CSP ou virar atributos de apresentação")
    if not r["nomeado"] and not r["decorativo"]:
        r["avisos"].append("sem <title>/aria-label e sem aria-hidden: decidir se informa ou decora")
    if r["tamanho_fixo"]:
        r["avisos"].append("width/height fixos no <svg>: tirar e dimensionar por CSS (ou manter só para CLS em <img>)")
    if r["ids"]:
        r["avisos"].append(f"{r['ids']} id(s): risco de colisão ao inlinear vários SVGs na mesma página")
    if r["bytes"] > 40_000:
        r["avisos"].append(f"{r['bytes'] // 1024} KB: grande para SVG inline; usar <img> ou otimizar (svgo)")
    return r


def main():
    try:
        sys.stdout.reconfigure(encoding="utf-8")  # console do Windows em cp1252 estraga os acentos
    except AttributeError:
        pass
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    icone, como_json = "--icone" in sys.argv, "--json" in sys.argv
    if not args:
        print(__doc__ if __doc__ else open(__file__).read().split("\nimport")[0]); return 2
    alvo = args[0]
    arqs = [os.path.join(alvo, f) for f in sorted(os.listdir(alvo)) if f.lower().endswith(".svg")] if os.path.isdir(alvo) else [alvo]
    rel = [audita(a) for a in arqs]
    conjunto = []
    if len(rel) > 1:
        vbs = {x.get("viewBox") for x in rel}
        if len(vbs) > 1:
            conjunto.append(f"viewBox diferentes no conjunto: {sorted(map(str, vbs))[:5]}")
        todas = set().union(*(set(x.get("cores", [])) for x in rel))
        if len(todas) > 6:
            conjunto.append(f"{len(todas)} cores no conjunto: paleta solta (o sistema pede 2–6)")
    if icone:
        for x in rel:
            if not x.get("usa_currentColor") and x.get("cores"):
                x["avisos"].append("ícone com cor fixa: usar currentColor para herdar do texto e do tema")
            if x.get("nos", 0) > 40:
                x["avisos"].append(f"{x['nos']} nós: ícone pesado (ícone de traço costuma ter < 15)")
        tr = set().union(*(set(x.get("tracos", [])) for x in rel)) if rel else set()
        if len(tr) > 1:
            conjunto.append(f"espessuras de traço diferentes: {sorted(tr)} (um conjunto usa uma só)")
        estilos = {x.get("estilo") for x in rel if x.get("estilo")}
        if len(estilos) > 1:
            conjunto.append(f"estilos misturados: {sorted(estilos)} — " + ", ".join(f"{x['arquivo']}={x.get('estilo')}" for x in rel))
    if como_json:
        print(json.dumps({"arquivos": rel, "conjunto": conjunto}, ensure_ascii=False, indent=1))
    else:
        print("arquivo\tKB\tnós\tviewBox\tnomeado\tcores\tbloqueios/avisos")
        for x in rel:
            obs = "; ".join(["BLOQUEIO: " + b for b in x["bloqueios"]] + x["avisos"])
            print(f"{x['arquivo']}\t{x['bytes'] / 1024:.1f}\t{x.get('nos', '-')}\t{x.get('viewBox')}\t{'sim' if x.get('nomeado') else ('decor.' if x.get('decorativo') else 'não')}\t{len(x.get('cores', []))}\t{obs or 'ok'}")
        for c in conjunto:
            print("CONJUNTO:", c)
    return 1 if any(x["bloqueios"] for x in rel) else 0


if __name__ == "__main__":
    sys.exit(main())
