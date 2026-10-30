"""Embute fontes TrueType num .docx (ECMA-376 17.8.1: fonte ofuscada com a chave do GUID)."""
import sys, os, re, uuid, zipfile, io
from fontTools import subset
from fontTools.ttLib import TTFont
FD = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "fontes")  # rode baixar_fontes.py antes
FONTES = {  # nome no Word -> {slot: arquivo}
    "Inter": {"Regular": "Inter-Regular.ttf", "Bold": "Inter-Bold.ttf", "Italic": "Inter-Italic.ttf"},
    "Montserrat Light": {"Regular": "Montserrat-Light.ttf"},
    "Montserrat Medium": {"Regular": "Montserrat-Medium.ttf"},
    "Montserrat SemiBold": {"Regular": "Montserrat-SemiBold.ttf"},
}
UNI = "U+0020-007E,U+00A0-00FF,U+0100-017F,U+2010-2027,U+2030-203A,U+20AC,U+20A2,U+2122,U+2190-2193,U+2212,U+2022,U+25AA,U+00D7"
_cache = {}
def sub(fn):
    if fn in _cache: return _cache[fn]
    f = TTFont(os.path.join(FD, fn))
    o = subset.Options(); o.layout_features = ["*"]; o.name_IDs = ["*"]; o.name_languages = ["*"]; o.notdef_outline = True; o.glyph_names = False
    s = subset.Subsetter(o); s.populate(unicodes=subset.parse_unicodes(UNI)); s.subset(f)
    b = io.BytesIO(); f.save(b); _cache[fn] = b.getvalue(); return _cache[fn]
def ofusca(data, guid):
    h = guid.replace("-", "").replace("{", "").replace("}", "")
    key = bytes(int(h[i:i + 2], 16) for i in range(30, -1, -2))  # bytes do GUID em ordem inversa
    b = bytearray(data)
    for i in range(32): b[i] ^= key[i % 16]
    return bytes(b)
def embed(src, dst):
    zin = zipfile.ZipFile(src); files = {n: zin.read(n) for n in zin.namelist()}
    ft = files["word/fontTable.xml"].decode("utf-8")
    if 'xmlns:r=' not in ft[:600]:
        ft = ft.replace("<w:fonts ", '<w:fonts xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" ', 1)
    ft = ft.strip()
    if ft.endswith("/>") and "</w:fonts>" not in ft:
        ft = ft[:-2] + "></w:fonts>"
    rels = []; n = 0
    for nome, slots in FONTES.items():
        emb = ""
        for slot in ("Regular", "Bold", "Italic", "BoldItalic"):
            if slot not in slots: continue
            n += 1; guid = "{" + str(uuid.uuid4()).upper() + "}"; rid = f"rIdF{n}"; part = f"fonts/font{n}.odttf"
            files["word/" + part] = ofusca(sub(slots[slot]), guid)
            rels.append(f'<Relationship Id="{rid}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/font" Target="{part}"/>')
            emb += f'<w:embed{slot} r:id="{rid}" w:fontKey="{guid}"/>'
        pat = re.compile(r'<w:font w:name="' + re.escape(nome) + r'"\s*(/>|>(.*?)</w:font>)', re.S)
        m = pat.search(ft)
        bloco = f'<w:font w:name="{nome}"><w:charset w:val="00"/><w:family w:val="swiss"/><w:pitch w:val="variable"/>{emb}</w:font>'
        ft = pat.sub(lambda _: bloco, ft, 1) if m else ft.replace("</w:fonts>", bloco + "</w:fonts>")
    files["word/fontTable.xml"] = ft.encode("utf-8")
    files["word/_rels/fontTable.xml.rels"] = ('<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' + "".join(rels) + "</Relationships>").encode()
    ct = files["[Content_Types].xml"].decode()
    if 'Extension="odttf"' not in ct:
        ct = ct.replace("<Types xmlns=\"http://schemas.openxmlformats.org/package/2006/content-types\">", '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="odttf" ContentType="application/vnd.openxmlformats-officedocument.obfuscatedFont"/>', 1)
    files["[Content_Types].xml"] = ct.encode()
    st = files["word/settings.xml"].decode()
    if "embedTrueTypeFonts" not in st:
        if "<w:displayBackgroundShape/>" in st:
            st = st.replace("<w:displayBackgroundShape/>", "<w:displayBackgroundShape/><w:embedTrueTypeFonts/><w:saveSubsetFonts/>", 1)
        else:
            st = re.sub(r"(<w:settings[^>]*>)", r"\1<w:embedTrueTypeFonts/><w:saveSubsetFonts/>", st, count=1)
    files["word/settings.xml"] = st.encode()
    zout = zipfile.ZipFile(dst, "w", zipfile.ZIP_DEFLATED)
    order = ["[Content_Types].xml"] + [k for k in files if k != "[Content_Types].xml"]
    for k in order: zout.writestr(k, files[k])
    zout.close()
if __name__ == "__main__":
    embed(sys.argv[1], sys.argv[2]); print("fontes embutidas:", sys.argv[2])
