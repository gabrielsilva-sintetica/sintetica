"""Espelha os 2 MDs base de cada projeto com pasta no Drive na subpasta 05 da pasta da empresa (processo/11).

Uso: python scripts/worker/espelhar_no_drive.py [slug ...]   (sem slug, todos os que têm pasta 05)
Reaproveita as credenciais e o envio de scripts/pecas/drive_subir.py; arquivo de mesmo nome na pasta é substituído.
Os ids são das subpastas "05 Agentes e execução (cópias locais)" (docs/memorias/2026-10-28--claude-code--drive-clientes.md §7).
O Git continua a fonte da verdade: esta é uma cópia, que envelhece se o MD mudar sem novo envio.
"""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "pecas"))
import drive_subir as d  # noqa: E402

PASTA_05 = {
    "iocus": "1nw3vnaFpSKdHkr-tNo0096eCWTEXRlpw",
    "aurea-custodia": "1oBgW_3ZUC0bTu0sbVBt5kn6kgNgdJ3ug",
    "k2con": "1Ud3L8jKErqVewlBw6_an-EgMxrMEirzr",
    "fensor": "143zdv9PR4tl6VKXVo_TRTFlROWVygPvg",
    "via-permuta": "1uwARnHL0ldvHhpI96700ggkYT_cPJ6lm",
}
ARQUIVOS = ("contexto-da-empresa.md", "contexto-do-projeto.md")


def main():
    raiz = Path(__file__).resolve().parents[2]
    slugs = sys.argv[1:] or list(PASTA_05)
    tk = d.token(d.credenciais())
    for s in slugs:
        if s not in PASTA_05:
            print(f"{s}\tsem pasta 05 no Drive (só o espelho do painel)")
            continue
        for nome in ARQUIVOS:
            r = d.subir(tk, raiz / "contexto" / "projetos" / s / nome, PASTA_05[s])
            print(f"{s}\t{nome}\t{r['id']}\t{r.get('webViewLink', '')}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
