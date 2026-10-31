# services/agente/propostas/ — gerador dos documentos comerciais

Gera em .docx a **proposta facilitada** e o **contrato de prestação de serviços** da SINTETICA, no modelo da marca (logo vetorial, marca d'água de quatro traços, capa no contrato, cabeçalho e rodapé, cláusulas numeradas, campos `[[ ]]` em lavanda, estimativas `~~ ~~` em itálico dourado, fontes Montserrat e Inter embutidas). Método: `docs/comercial/propostas-e-contratos.md`.

| Arquivo | O que faz |
|---|---|
| `gerar.mjs` (+ `gerar.d.mts`) | `gerarDocx("proposta" \| "contrato", dados)` → Buffer do .docx. Usado pela ferramenta `gerar_proposta` (`src/tools/propostas.ts`) e por `docs/comercial/modelos/gerar.mjs`. |
| `modelos.mjs` | `proposta(dados)` e `contrato(dados)`; sem dados, o modelo em branco. |
| `lib.mjs` | Paleta (80% neutros, 15% lavanda, 5% champagne), fontes, página A4, marcação de texto e as peças (seções, cláusulas, tabela de preço, quadros, cronograma, listas, assinaturas, cabeçalho com marca d'água, rodapé, capa). |
| `fontes.mjs` | Embute as fontes no .docx (ECMA-376: fonte ofuscada com a chave do GUID; `fflate` para o zip). |
| `assets/` | Logo (SVG do site recolorido), marca d'água, capa, símbolos. Refeitos por `assets.py` (precisa de `C:\dev\sintetica_site`). |
| `fontes/` | Montserrat (Light, Medium, SemiBold) e Inter (Regular, Bold, Italic) em subconjunto latino, com as licenças OFL 1.1 (sem nome reservado: subconjunto permitido). |

Entra na imagem do Fly (`infra/Dockerfile` e `.dockerignore`). Dependências: `docx` e `fflate` (package.json do agente).
