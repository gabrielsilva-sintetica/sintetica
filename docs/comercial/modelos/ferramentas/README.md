# ferramentas/ — scripts de apoio do gerador

| Script | O que faz |
|---|---|
| `baixar_fontes.py` | Baixa Montserrat e Inter para `../fontes/`. |
| `embed_fonts.py <entrada.docx> <saida.docx>` | Embute as fontes no .docx (subconjunto latino, ofuscação da ECMA-376 com a chave do GUID; `w:embedTrueTypeFonts` no settings). Word e LibreOffice usam as fontes embutidas. |
| `render.py <arquivo.docx> <pasta> [dpi]` | Converte para PDF com o LibreOffice (`C:\Program Files\LibreOffice`) e gera um PNG por página. Se travar, encerre `soffice.bin` antes. |
| `assets.py` | Refaz as imagens de `../assets/` a partir do SVG do site e da geometria do símbolo. |
