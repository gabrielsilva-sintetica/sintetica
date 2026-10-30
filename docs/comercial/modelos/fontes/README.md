# fontes/ — Montserrat e Inter

As fontes da marca nos documentos: **Montserrat** (Light, Medium, SemiBold) em títulos e rótulos, **Inter** (Regular, Bold, Italic) no corpo. Ambas na SIL Open Font License 1.1 (`OFL-Montserrat.txt`, `OFL-Inter.txt`), que permite embutir em documentos (`fsType 0`).

Os `.ttf` não entram no Git (`.gitignore`): `python ../ferramentas/baixar_fontes.py` baixa dos repositórios oficiais (JulietaUla/Montserrat e rsms/inter v4.1). O `embed_fonts.py` embute um subconjunto latino em cada .docx.
