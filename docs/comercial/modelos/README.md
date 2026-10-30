# docs/comercial/modelos/ — gerador dos modelos SINTETICA

Gera em .docx a **proposta facilitada** e o **contrato de prestação de serviços** da SINTETICA, e os rascunhos dos negócios do CRM, com a identidade da marca e as fontes embutidas.

## Uso
```
cd docs/comercial/modelos
npm install                          # biblioteca docx
python ferramentas/baixar_fontes.py  # Montserrat e Inter (OFL) em fontes/, fora do Git
node gerar.js saida                  # modelos + rascunhos em saida/ (fora do Git)
node gerar.js saida modelos          # só os dois modelos
python ferramentas/render.py saida/modelo-contrato-servicos.docx saida/prev 70   # prévia PDF/PNG (LibreOffice)
```
Para subir ao Drive como Google Doc: upload do .docx com `mimeType: application/vnd.google-apps.document` (API REST com o OAuth do painel; ver `docs/memorias/2026-10-28--claude-code--drive-clientes.md`).

## Arquivos
| Arquivo | O que faz |
|---|---|
| `lib.js` | Paleta, fontes, página A4, marcação de texto (`[[campo]]`, `**negrito**`, `~~estimativa~~`), peças: rótulo, título, seção numerada, cláusula, tabela de preço, quadros, cronograma, duas listas, assinaturas, cabeçalho com marca d'água, rodapé, capa. |
| `modelos.js` | `proposta(dados)` e `contrato(dados)`. Sem dados, sai o modelo com os campos a preencher. |
| `rascunhos.js` | Um objeto por negócio (DOIZ, Piemonte, All Hands, FAENOL). Copie um para criar outro. |
| `gerar.js` | Gera os .docx e chama `ferramentas/embed_fonts.py`. |
| `assets/` | Logo, marca d'água, capa (ver `assets/README.md`). |
| `fontes/` | Licenças OFL; os .ttf são baixados por `baixar_fontes.py` (ver `fontes/README.md`). |
| `ferramentas/` | Embutir fontes, prévia e refazer os assets (ver `ferramentas/README.md`). |

## Cuidados
- Tabela com borda: usar `cell()`/`table()` da `lib.js` (largura em DXA nas colunas e nas células; funciona no Word, LibreOffice e Google Docs).
- Cabeçalho e rodapé são tabelas sem borda, não tabulação: o Google Docs perde a tabulação à direita.
- Proposta facilitada cabe em 2 páginas; com cronograma e três frentes, 3. Se a assinatura cair sozinha numa página, encurte o texto.
