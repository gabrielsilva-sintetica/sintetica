# yt_marcar_trechos_vm.py — lê as legendas já baixadas e sugere os TRECHOS em que a fala aponta para a tela.
#
# Roda na VM (colab_legendas.sh chama depois das legendas) ou em qualquer lugar: python -I yt_marcar_trechos_vm.py [pasta]
# Entrada: <pasta>/out/<ID>.txt (formato do yt_legendas_vm.py: linhas "[mm:ss] texto" em blocos de ~30 s)
# Saída:   <pasta>/out/_trechos_sugeridos.tsv  —  ID, ini, fim, pontos, pistas, começo da fala
#
# Ideia: a legenda diz QUANDO o visual importa ("as you can see", "look at this", "here's the code"). Só esses trechos
# viram quadros (extração local) e só esses quadros vão para o modelo de visão. O resto do vídeo nunca é baixado.
import os, re, sys, glob

# no `colab exec -f` o sys.argv traz os argumentos do kernel ("-f …"): só aceita argumento que seja pasta
BASE = sys.argv[1] if len(sys.argv) > 1 and os.path.isdir(sys.argv[1]) else "/content/yl"
OUT = os.path.join(BASE, "out")
MAX_POR_VIDEO = 4
PISTAS = re.compile(
    r"\b(as you (can )?see|you can see|you'll see|look at|take a look|let'?s look|have a look|notice|"
    r"here (is|are|we|you)|right here|over here|this (one|slide|demo|example|layout|design|image|page)|"
    r"on (the )?screen|let me show|i'?ll show|show you|demo|code ?pen|the code|devtools|inspector|"
    r"before and after|compare|side by side|example)\b", re.I)


def seg(t):
    p = [int(x) for x in t.split(":")]
    return sum(v * 60 ** i for i, v in enumerate(reversed(p)))


def mmss(s):
    return f"{s // 60:02d}:{s % 60:02d}" if s < 3600 else f"{s // 3600}:{s % 3600 // 60:02d}:{s % 60:02d}"


linhas_saida = []
for arq in sorted(glob.glob(os.path.join(OUT, "*.txt"))):
    vid = os.path.basename(arq)[:-4]
    blocos = []
    for ln in open(arq, encoding="utf-8"):
        m = re.match(r"\[(\d+(?::\d+){1,2})\] (.*)", ln)
        if m:
            blocos.append((seg(m.group(1)), m.group(2)))
    pont = []
    for i, (t, tx) in enumerate(blocos):
        achadas = [a.group(0).lower() for a in PISTAS.finditer(tx)]
        fim = blocos[i + 1][0] if i + 1 < len(blocos) else t + 30
        pont.append((t, fim, len(achadas), achadas, tx))
    # junta blocos vizinhos com pista em janelas; nota = soma das pistas
    janelas, atual = [], None
    for t, fim, n, ach, tx in pont:
        if n:
            if atual and t <= atual[1] + 1:
                atual[1] = fim; atual[2] += n; atual[3] += ach
            else:
                atual = [t, fim, n, ach, tx]; janelas.append(atual)
        else:
            atual = None
    for j in sorted(janelas, key=lambda j: -j[2])[:MAX_POR_VIDEO]:
        ini, fim = j[0], min(j[1], j[0] + 240)   # no máximo 4 min por trecho
        pistas = ",".join(sorted(set(j[3])))[:80]
        linhas_saida.append(f"{vid}\t{mmss(ini)}\t{mmss(fim)}\t{j[2]}\t{pistas}\t{j[4][:110]}")

with open(os.path.join(OUT, "_trechos_sugeridos.tsv"), "w", encoding="utf-8") as f:
    f.write("id\tini\tfim\tpontos\tpistas\tfala\n" + "\n".join(linhas_saida) + "\n")
print(f"TRECHOS {len(linhas_saida)}")
