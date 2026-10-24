# Mapa da malha de design (gerado)

> Gerado por `node ferramentas/gerar-mapa-de-design.mjs` em 2026-10-24. Não edite à mão: mude o cabeçalho YAML do conceito e rode de novo.

| Conceito | Família | Tópicos | Docs | Repos (local) | Repos (VM, doc 33) | Ferramentas | Toolkits | Vizinhos |
|---|---|---|---|---|---|---|---|---|
| [Elementos de forma: ponto, linha, plano](conceitos/01-elementos-de-forma.md) | elemento | 10, 11, 14, 25, 12 | 15, 17, 33, 32 | 7 | 0 | — | geracao-de-imagens, sistema-de-ilustracao | espaco-negativo, textura-e-padrao, movimento, gestalt |
| [Cor](conceitos/02-cor.md) | elemento | 02, 21, 16, 34 | 16, 17, 29, 33 | 8 | 6 | detectar-pilha.js | direcao-de-design | contraste, enfase-e-ponto-focal, hierarquia, ritmo-e-repeticao |
| [Espaço negativo e figura/fundo](conceitos/03-espaco-negativo.md) | elemento | 02, 04, 28, 35, 19 | 15, 29, 33, 31 | 4 | 0 | — | geracao-de-imagens, direcao-de-design | elementos-de-forma, enfase-e-ponto-focal, gestalt, grid-e-sistemas |
| [Textura e padrão](conceitos/04-textura-e-padrao.md) | elemento | 10, 14, 18 | 29, 32, 33 | 2 | 2 | — | geracao-de-imagens, sistema-de-ilustracao | elementos-de-forma, cor, ritmo-e-repeticao, historia-e-direcao-estetica |
| [Tipografia](conceitos/05-tipografia.md) | elemento | 03, 18, 22, 16 | 18, 29, 30, 33 | 6 | 2 | detectar-pilha.js | direcao-de-design | hierarquia, contraste, escala-e-proporcao, grid-e-sistemas, historia-e-direcao-estetica |
| [Alinhamento](conceitos/06-alinhamento.md) | composicao | 04, 05, 22, 35, 32 | 17, 33, 35 | 5 | 0 | auditoria-tabelas-largas.py | — | grid-e-sistemas, gestalt, elementos-de-forma, ritmo-e-repeticao |
| [Contraste](conceitos/07-contraste.md) | composicao | 16, 02, 21, 29, 31 | 16, 29, 33, 31 | 5 | 2 | detectar-pilha.js, auditoria-botoes-campos.py | direcao-de-design | cor, hierarquia, enfase-e-ponto-focal, tipografia, escala-e-proporcao |
| [Ênfase e ponto focal](conceitos/08-enfase-e-ponto-focal.md) | composicao | 11, 18, 28, 35, 17, 26 | 25, 27, 29, 33, 30, 32, 35 | 3 | 2 | detectar-pilha.js, capturar-telas.mjs | geracao-de-imagens, direcao-de-design, pesquisa-na-vm | hierarquia, contraste, espaco-negativo, escala-e-proporcao, cor |
| [Movimento](conceitos/09-movimento.md) | composicao | 07, 08, 09, 13, 14, 15, 24, 12, 27 | 15, 16, 17, 29, 33, 30 | 17 | 3 | detectar-pilha.js | — | enfase-e-ponto-focal, ritmo-e-repeticao, gestalt, elementos-de-forma |
| [Escala e proporção](conceitos/10-escala-e-proporcao.md) | composicao | 03, 04, 05, 18 | 15, 29, 33 | 3 | 1 | — | direcao-de-design | hierarquia, contraste, tipografia, grid-e-sistemas, enfase-e-ponto-focal |
| [Gestalt](conceitos/11-gestalt.md) | percepcao | 06, 23, 35, 04 | 18, 21, 24, 33, 31 | 5 | 2 | auditoria-botoes-campos.py | — | espaco-negativo, alinhamento, ritmo-e-repeticao, elementos-de-forma, hierarquia |
| [Ritmo e repetição](conceitos/12-ritmo-e-repeticao.md) | composicao | 02, 22, 34, 36, 27 | 16, 17, 33, 31 | 16 | 6 | inventariar-biblioteca.py, gerar-manifesto-repos-ref.mjs | direcao-de-design, pesquisa-na-vm | gestalt, hierarquia, grid-e-sistemas, cor, tipografia, processo-e-brief |
| [Equilíbrio, simetria e assimetria](conceitos/13-equilibrio.md) | composicao | 04, 11, 28, 36 | 15, 29, 30 | 4 | 0 | capturar-telas.mjs | direcao-de-design | escala-e-proporcao, espaco-negativo, grid-e-sistemas, enfase-e-ponto-focal |
| [Hierarquia](conceitos/14-hierarquia.md) | composicao | 16, 20, 35, 28, 29, 32, 31 | 25, 27, 29, 31, 33, 35 | 3 | 3 | detectar-pilha.js, auditoria-botoes-campos.py | direcao-de-design | enfase-e-ponto-focal, contraste, escala-e-proporcao, tipografia, gestalt, ritmo-e-repeticao |
| [Grid e sistemas de organização](conceitos/15-grid-e-sistemas.md) | organizacao | 04, 05, 22, 36 | 10, 17, 29, 33, 30, 35 | 7 | 0 | detectar-pilha.js, auditoria-tabelas-largas.py | — | alinhamento, escala-e-proporcao, equilibrio, ritmo-e-repeticao, espaco-negativo, historia-e-direcao-estetica |
| [Processo de design e brief](conceitos/16-processo-e-brief.md) | processo | 28, 29, 33, 31 | 18, 21, 24, 26, 28, 31, 33 | 3 | 3 | capturar-telas.mjs, detectar-pilha.js | direcao-de-design, geracao-de-imagens, estudo-de-videos, pesquisa-na-vm | historia-e-direcao-estetica, hierarquia, ritmo-e-repeticao |
| [História e direção estética](conceitos/17-historia-e-direcao-estetica.md) | repertorio | 36, 34, 33 | 25, 27, 29, 30 | 3 | 2 | detectar-pilha.js, capturar-telas.mjs | direcao-de-design, geracao-de-imagens | processo-e-brief, tipografia, grid-e-sistemas, textura-e-padrao, equilibrio |

**Totais:** 17 conceitos · 34/36 tópicos ligados (fora do escopo de design: 30 — índice geral do repositório; 01 — escolha de stack e renderização) · 17 docs · 65 repositórios locais · 10 estudados na VM · 6 ferramentas · 5 toolkits · 415 ligações.
