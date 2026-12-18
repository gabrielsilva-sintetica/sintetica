# Trilha de treino — do olhar ao código

> Para pessoas e agentes. Cada etapa junta conceitos da malha com ferramentas do repositório e termina num artefato
> verificável. Os exercícios curtos de cada conceito estão no próprio arquivo (seção "Treino"); aqui ficam a ordem e
> os marcos.

## Nível 1 — Ver (sem código)
| # | Exercício | Conceitos | Ferramenta | Entrega |
|---|---|---|---|---|
| 1.1 | Redesenhar 3 prints `r07-*` só com ponto, linha e plano cinza | [01](conceitos/01-elementos-de-forma.md), [03](conceitos/03-espaco-negativo.md) | prints no Drive (`capturas/`) | 3 esquemas + 1 frase cada sobre o que sobrou de hierarquia |
| 1.2 | Teste do borrão e dos 5 segundos em 5 sites | [11](conceitos/11-gestalt.md), [08](conceitos/08-enfase-e-ponto-focal.md) | prints 1440 e 375 | tabela "o que se viu primeiro" |
| 1.3 | Classificar os 20 sites da rodada 7 por direção estética | [17](conceitos/17-historia-e-direcao-estetica.md) | doc 29 | tabela com 2 medidas do detector por site |
| 1.4 | Classificar as fontes medidas nas 7 categorias históricas | [05](conceitos/05-tipografia.md) | doc 29 §3 | tabela |

## Nível 2 — Medir
| # | Exercício | Conceitos | Ferramenta | Entrega |
|---|---|---|---|---|
| 2.1 | Rodar o detector em 3 sites e transformar cada achado em conceito violado/atendido | [14](conceitos/14-hierarquia.md), [18](conceitos/18-animacao-e-transicao.md), [08](conceitos/08-enfase-e-ponto-focal.md) | `04_recursos/ferramentas/detectar-pilha.js` | 3 fichas "achado → conceito → correção" |
| 2.2 | Contraste de todos os pares fundo/conteúdo em claro e escuro | [07](conceitos/07-contraste.md), [02](conceitos/02-cor.md) | axe (`05_terceiros/repos_ref/axe-core-npm`), DevTools | lista de pares abaixo de 4,5:1 |
| 2.3 | Inventariar uma biblioteca de componentes | [46](conceitos/46-sistema-de-design.md) | `04_recursos/ferramentas/inventariar-biblioteca.py` (na VM do Colab) | JSON + 5 linhas de leitura |
| 2.4 | Medir movimento reduzido de 3 bibliotecas | [18](conceitos/18-animacao-e-transicao.md) | `04_recursos/ferramentas/medir-repo.py` | tabela como a do conceito 18 |

## Nível 3 — Fazer
| # | Exercício | Conceitos | Base no repositório | Entrega |
|---|---|---|---|---|
| 3.1 | Corpo de texto pelas 4 decisões (tamanho, entrelinha, largura, fonte) + fallback ajustado | [05](conceitos/05-tipografia.md) | tópicos 03 e 18, `05_terceiros/repos_ref/fontaine` | página antes/depois + CLS medido |
| 3.2 | Rampa OKLCH de 11 passos + papéis semânticos com par fundo/conteúdo | [02](conceitos/02-cor.md), [07](conceitos/07-contraste.md) | tópico 02, tweakcn, daisyUI | arquivo de tokens + contraste conferido |
| 3.3 | Herói axial com imagem gerada (espaço reservado para o título HTML) | [13](conceitos/13-equilibrio.md), [08](conceitos/08-enfase-e-ponto-focal.md), [03](conceitos/03-espaco-negativo.md) | `04_recursos/toolkits/geracao-de-imagens` | herói com LCP < 2,5 s e contraste no pior ponto |
| 3.4 | Cartões com `subgrid` + `container queries` | [06](conceitos/06-alinhamento.md), [15](conceitos/15-grid-e-sistemas.md) | tópicos 04 e 05, `05_terceiros/repos_ref/cq-demos` | demo em 375/768/1440 |
| 3.5 | Animação de entrada com propósito em CSS (`animation-timeline`) + fallback parado | [18](conceitos/18-animacao-e-transicao.md) | tópicos 07, 09 e 15 | demo com "reduzir movimento" ligado e desligado |

## Nível 4 — Decidir e documentar
| # | Exercício | Conceitos | Base | Entrega |
|---|---|---|---|---|
| 4.1 | Brief de design com princípios ordenados + espinha de tokens | [16](conceitos/16-processo-e-brief.md), [46](conceitos/46-sistema-de-design.md) | `04_recursos/toolkits/direcao-de-design` | `brief.md` + `tokens.md` |
| 4.2 | Revisão de um PR de interface citando conceitos | todos | skill `revisao-de-design` do toolkit | comentário com "achado → conceito → correção" |
| 4.3 | Três conceitos visuais com metáforas diferentes para a mesma tela | [16](conceitos/16-processo-e-brief.md), [17](conceitos/17-historia-e-direcao-estetica.md) | Nano Banana (Antigravity ou API) | 3 maquetes + justificativa da escolhida |

## Critério de "aprendeu"
Diante de um site novo, a pessoa (ou o agente) consegue, em 15 minutos: rodar o detector, nomear 5 conceitos
atendidos ou violados com evidência, apontar o artefato do repositório que corrige cada violação e dizer em uma linha
a direção estética do site.
