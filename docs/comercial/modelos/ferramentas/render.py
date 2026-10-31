"""docx -> pdf (LibreOffice) -> png por página (PyMuPDF)."""
import sys, os, subprocess, tempfile, pymupdf, pathlib
SOFFICE = r"C:\Program Files\LibreOffice\program\soffice.exe"
def render(docx, outdir, dpi=70):
    os.makedirs(outdir, exist_ok=True)
    prof = pathlib.Path(tempfile.mkdtemp(prefix="lo_prof_")).as_uri()
    subprocess.run([SOFFICE, f"-env:UserInstallation={prof}", "--headless", "--convert-to", "pdf", "--outdir", outdir, docx], check=True, capture_output=True, timeout=180)
    pdf = os.path.join(outdir, pathlib.Path(docx).stem + ".pdf")
    doc = pymupdf.open(pdf); outs = []
    for i, p in enumerate(doc):
        o = os.path.join(outdir, f"{pathlib.Path(docx).stem}_p{i+1:02d}.png"); p.get_pixmap(dpi=dpi).save(o); outs.append(o)
    print(pdf, len(doc), "páginas"); return pdf, outs
if __name__ == "__main__":
    render(sys.argv[1], sys.argv[2], int(sys.argv[3]) if len(sys.argv) > 3 else 70)
