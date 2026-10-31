# docs/comercial/modelos/ — rascunhos à mão e prévia

O gerador dos documentos (proposta facilitada e contrato de serviços) mora no agente: `services/agente/propostas/` (ver o README de lá). Esta pasta guarda só o que é de uso manual.

| Arquivo | O que faz |
|---|---|
| `rascunhos.mjs` | Os rascunhos de 30/10 (DOIZ, Piemonte, All Hands, FAENOL), um objeto por negócio no formato de `services/agente/propostas/modelos.mjs`. `~~texto~~` = estimativa, `[[campo]]` = falta preencher. |
| `gerar.mjs` | Gera os dois modelos em branco e os rascunhos: `node docs/comercial/modelos/gerar.mjs saida [modelos\|rascunhos\|tudo]` (da raiz, depois de `npm install`). A saída fica fora do Git. |
| `ferramentas/render.py` | Prévia: `python docs/comercial/modelos/ferramentas/render.py saida/x.docx saida/prev 70` (PDF pelo LibreOffice e um PNG por página). |

O caminho normal desde 30/10 é a **área Proposta do CRM** (método, seção 3c): o Vega gera e salva na pasta 02 do cliente.
