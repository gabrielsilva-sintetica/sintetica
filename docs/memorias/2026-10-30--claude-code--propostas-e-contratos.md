# Propostas e contratos da SINTETICA — memória do agente

- **Data:** 2026-10-30 · **Agente:** claude-code (chat "Painel | Propostas e contratos da Sintetica") · **Projeto/branch:** `claude/propostas-sintetica-6d31c3` → main

## 1. Estado em uma tela
- **Método** em `docs/comercial/propostas-e-contratos.md` (cópia em Google Doc `1kvap5O6TSBrXyUqvHnPdoJolU6u3VRw_pxXOXOAvkmg`) e **inventário** de tudo o que já foi proposto ou contratado em `docs/comercial/inventario-propostas-e-contratos.md`.
- **Dois modelos novos** (proposta facilitada e contrato de serviços), em .docx com fontes embutidas e em Google Doc, na pasta `SINTETICA SOLUTIONS › Modelos comerciais (propostas e contratos)` (`1SHwfLngsuMcJpI-g7HFj9n9KP2LwBehH`). O modelo de junho ficou intocado.
- **Gerador** em `docs/comercial/modelos/` (Node + `docx`): `npm install`, `python ferramentas/baixar_fontes.py`, `node gerar.js saida`.
- **Rascunhos** DOIZ (`SIN-P-2026-001`), Piemonte (`-002`), All Hands (`-003`) e FAENOL (contrato `SIN-C-2026-001`) nas pastas `02 Contratos e propostas`, com linha no `01 Índice` e atividade `proposal` no painel. Nada enviado.

## 2. Decisões e o porquê
- Dois jeitos de fechar: **facilitada** quando o dono decide sozinho e o serviço é recorrente; **contrato** quando há diretoria, conselho ou jurídico, dado sensível, permanência mínima, implantação alta ou NDA. É o critério observado nos documentos, não regra antiga.
- Marca d'água = **símbolo de quatro traços** (o Doc de identidade manda); logo = **SVG oficial do site** (E de três barras).
- Paleta 80/15/5 do Doc "SINTETICA Solutions — Identidade Visual da Marca": preto `#0D0F12`, grafite `#1A1D21`, off-white `#F3F1EC`, lavanda `#B8B1E8` e `#60549C`, champagne `#A7833C`.
- Itens marcados **[novo]** no método (reajuste IPCA, multa 2% + juros 1%, teto de responsabilidade, numeração `SIN-P/C-AAAA-NNN`, validade 15/30 dias) esperam o OK do Gabriel.
- Estimativa em itálico dourado nos documentos e nunca em `ticket_cents`.

## 3. O que aprendi (armadilhas, comandos, caminhos)
- **Prévia de .docx nesta máquina:** LibreOffice instalado em `C:\Program Files\LibreOffice` (winget). `ferramentas/render.py` converte e gera PNG. Se travar, `taskkill //F //IM soffice.bin`.
- **Fontes no Word:** o Word do Gabriel não tem Montserrat nem Inter; embutir no .docx (`ferramentas/embed_fonts.py`, ofuscação ECMA-376). O `docx` grava `<w:fonts …/>` vazio: abrir a tag antes de inserir.
- **Google Docs na conversão do .docx:** mantém fontes, marca d'água atrás do texto, capa de página inteira e numeração automática; perde tabulação à direita (usar tabela sem borda) e espaçamento entre letras; o texto da numeração em caixa alta precisa estar escrito em caixa alta.
- **Atualizar Google Doc existente** com novo .docx: `PATCH upload?uploadType=media` com o mimetype do .docx reconverte o Doc.
- **"01 Índice" no Drive:** o HTML exportado pelo Google tem `<thead>` sem fechar; ao inserir linhas, filtrar a tabela da seção pelo texto e conferir o texto exportado depois.
- **Banco:** `psycopg` (instalado) com `PAINEL_DATABASE_URL` de `~/.sintetica/painel-prod.env`; leitura e escrita em produção funcionaram sem bloqueio nesta sessão.
- Sintetica: CNPJ 25.551.205/0001-72; endereço da sede nunca foi preenchido nos contratos.

## 4. Como continuar (próximos passos exatos)
1. Nova proposta: copiar um objeto em `docs/comercial/modelos/rascunhos.js`, rodar `node gerar.js saida rascunhos`, subir .docx e Google Doc na pasta `02` da empresa, acrescentar a key em `supabase/scripts/propostas_atividades.py` e rodar.
2. Quando o Gabriel decidir os itens **[novo]**, ajustar `modelos.js` e o método, regenerar e atualizar os arquivos da pasta Modelos comerciais pelos ids da seção 5 do método (mesmo id, `update_media`).

## 5. Pendências e riscos
- Campos dos rascunhos: CNPJ, sede e representante da FAENOL; responsável e razão social da DOIZ e do Piemonte; comissão e exclusividade da All Hands.
- A tela do cliente no painel não foi aberta para ver as atividades (gravação conferida no banco).

## 6. Ligações
`[[2026-10-28--claude-code--drive-clientes]]`, `[[2026-10-28--claude-code--clientes-pesquisa]]`, `docs/diario/execucoes/C4-propostas-e-contratos--MD_EXECUCAO.md`, `docs/comercial/README.md`.
