"""Baixa as fontes da marca (Montserrat e Inter, licença OFL 1.1) dos repositórios oficiais para ../fontes/.
Os .ttf não entram no Git; o embed_fonts.py lê daqui e embute um subconjunto latino no .docx."""
import io, os, urllib.request, zipfile
DEST = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "fontes")
MONT = "https://github.com/JulietaUla/Montserrat/raw/master/fonts/ttf/Montserrat-{}.ttf"
INTER = "https://github.com/rsms/inter/releases/download/v4.1/Inter-4.1.zip"
os.makedirs(DEST, exist_ok=True)
for w in ("Light", "Medium", "SemiBold"):
    urllib.request.urlretrieve(MONT.format(w), os.path.join(DEST, f"Montserrat-{w}.ttf"))
z = zipfile.ZipFile(io.BytesIO(urllib.request.urlopen(INTER).read()))
for w in ("Regular", "Bold", "Italic"):
    open(os.path.join(DEST, f"Inter-{w}.ttf"), "wb").write(z.read(f"extras/ttf/Inter-{w}.ttf"))
print("fontes em", DEST)
