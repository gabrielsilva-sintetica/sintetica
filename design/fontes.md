# Fontes da malha de design — as duas apostilas

> Lidas em 2026-10-24. Download e extração de texto feitos numa VM do Google Colab (sessão `fe-r07c`), não na máquina
> local; o texto ficou só no scratchpad e foi apagado na higiene. Aqui ficam o índice, o mapa capítulo → conceito e o
> que não foi usado. Nenhum trecho das apostilas foi copiado para o repositório.

## Por que estas duas

O pedido foi "duas apostilas grandes, recentes e confiáveis sobre design gráfico". Buscamos apostilas **abertas ou
gratuitas de forma legal** (sem PDF pirata) e **completas** (não um artigo):

| | Apostila 1 | Apostila 2 |
|---|---|---|
| Título | *Graphic Design and Print Production Fundamentals* | *Butterick's Practical Typography*, 2.ª edição |
| Autoria | Graphic Communications Open Textbook Collective (Wayne Collins, Alex Hass, Ken Jeffery, Alan Martin, Roberto Medeiros, Steve Tomljanovic) — BCcampus, Canadá | Matthew Butterick (tipógrafo, advogado, autor de fontes) |
| Onde | https://opentextbc.ca/graphicdesign/ (PDF também no archive.org) | https://practicaltypography.com/ |
| Licença | **CC BY 4.0** (pode copiar e adaptar com atribuição) | direitos reservados; leitura gratuita, sustentada por leitores |
| Tamanho | 72.700 palavras, 7 capítulos [MEDIDO: `wc -w` na VM] | 155 páginas web [MEDIDO: crawler na VM, pausa de 1,5 s] |
| Atualidade | 1.ª edição de 2015; os capítulos de fundamentos (1–3) não envelhecem, os de produção gráfica (5–7) sim | 2.ª edição, atualizada continuamente; comentários até "Typography 2024" |
| Confiabilidade | livro-texto revisado por docentes, usado em cursos; avaliado no Open Textbook Library | referência citada por designers e tipógrafos há uma década [INFERÊNCIA] |
| Limite | cor e tipografia são introdutórias; nada de interface | só tipografia e layout; opinião forte (ver tensões) |

**Não achamos** uma apostila aberta de design gráfico de 2022–2026 com a mesma abrangência [MEDIDO: 4 buscas, 2026-10-24].
Os títulos de referência recentes (Lupton, *Graphic Design: The New Basics*; *Thinking with Type*; *Graphic Design School*,
8.ª ed.) são pagos — estão na lista de compra, não aqui. Complemento recente e gratuito para interface: Material
Design 3 e Apple HIG (não lidos nesta rodada).

## Atribuição exigida (CC BY 4.0)

Partes de [conceitos/](conceitos/) resumem, com palavras próprias, conteúdo de *Graphic Design and Print Production
Fundamentals*, de Ken Jeffery e Graphic Communications Open Textbook Collective, BCcampus, licenciado sob CC BY 4.0.
Download gratuito em http://open.bccampus.ca.

## Mapa capítulo → conceito

### BCcampus (*Graphic Design and Print Production Fundamentals*)
| Seção | Conceito(s) | Uso |
|---|---|---|
| 1.1–1.9 História (Morris, Werkbund, Bauhaus, Dada, Estilo Internacional, Nova York, Pós-moderno) | [17](conceitos/17-historia-e-direcao-estetica.md), [15](conceitos/15-grid-e-sistemas.md) | lido, resumido |
| 2.1–2.7 Processo (definir, pesquisar, conceito, implementar, crítica) | [16](conceitos/16-processo-e-brief.md) | lido, resumido |
| 3.2 Elementos visuais: ponto, linha, plano | [01](conceitos/01-elementos-de-forma.md) | lido |
| 3.2 Cor (RGB × CMYK, ambiente) | [02](conceitos/02-cor.md) | lido |
| 3.2 Espaço negativo (figura/fundo estável, reversível, ambíguo) | [03](conceitos/03-espaco-negativo.md) | lido |
| 3.2 Textura e padrão | [04](conceitos/04-textura-e-padrao.md) | lido |
| 3.2 Tipografia (exibição × texto; 7 categorias) | [05](conceitos/05-tipografia.md) | lido |
| 3.3 Alinhamento | [06](conceitos/06-alinhamento.md) | lido |
| 3.3 Contraste e os 7 contrastes de cor de Itten | [07](conceitos/07-contraste.md), [02](conceitos/02-cor.md) | lido |
| 3.3 Ênfase | [08](conceitos/08-enfase-e-ponto-focal.md) | lido |
| 3.3 Movimento | [09](conceitos/09-movimento.md) (olhar), [18](conceitos/18-animacao-e-transicao.md) (animação, desde 2026-10-27) | lido |
| 3.3 Escala | [10](conceitos/10-escala-e-proporcao.md) | lido |
| 3.3 Proximidade e Gestalt (6 princípios) | [11](conceitos/11-gestalt.md) | lido |
| 3.3 Ritmo; Repetição | [12](conceitos/12-ritmo-e-repeticao.md); sistemas (§3.1) em [46](conceitos/46-sistema-de-design.md) desde 2026-10-27 | lido |
| 3.3 Equilíbrio; Simetria e ordem | [13](conceitos/13-equilibrio.md) | lido |
| 3.3 Hierarquia (3 níveis tipográficos) | [14](conceitos/14-hierarquia.md) | lido |
| 3.4 Princípios de organização (grades e 8 sistemas) | [15](conceitos/15-grid-e-sistemas.md), [13](conceitos/13-equilibrio.md) | lido |
| 4.2 Ciência da cor (tricromacia, oponência, CIELAB) | [02](conceitos/02-cor.md) | lido (ponte para OKLCH) |
| 4.3–4.12 Gestão de cor para impressão (perfis ICC, espectrofotômetro) | — | **fora**: produção gráfica, sem uso direto em front-end |
| 5–7 Pré-impressão, impressão digital, web-to-print | — | **fora**: produção gráfica |

### Butterick (*Practical Typography*)
| Capítulo | Conceito(s) |
|---|---|
| Typography in ten minutes; Summary of key rules | [05](conceitos/05-tipografia.md) |
| What is good typography?; Where do the rules come from? | [16](conceitos/16-processo-e-brief.md) |
| Type composition (aspas, travessões, espaços, reticências…) | [05](conceitos/05-tipografia.md) (detalhes; ver [glossário](glossario.md)) |
| Text formatting: bold or italic, all caps, point size, headings, letterspacing, kerning, color, small caps, hierarchical headings, OpenType, mixing fonts | [05](conceitos/05-tipografia.md), [14](conceitos/14-hierarquia.md), [07](conceitos/07-contraste.md), [10](conceitos/10-escala-e-proporcao.md), [02](conceitos/02-cor.md) |
| Font recommendations; system fonts; free fonts | [05](conceitos/05-tipografia.md) |
| Page layout: centered/justified text, indents, space between paragraphs, line spacing, line length, margins, lists, tables, rules & borders, columns, grids, maxims | [05](conceitos/05-tipografia.md), [06](conceitos/06-alinhamento.md), [03](conceitos/03-espaco-negativo.md), [01](conceitos/01-elementos-de-forma.md), [15](conceitos/15-grid-e-sistemas.md), [08](conceitos/08-enfase-e-ponto-focal.md), [12](conceitos/12-ritmo-e-repeticao.md) |
| Sample documents: websites | [17](conceitos/17-historia-e-direcao-estetica.md) |
| Appendix: screen-reading considerations; responsive web design | [05](conceitos/05-tipografia.md), [15](conceitos/15-grid-e-sistemas.md) |
| Commentary (ensaios: e-book, Racket, fontes variáveis, Brave…) | — | fora: opinião sobre mercado e ferramentas |

## Tensões entre as fontes e o repositório (para não esconder divergência)

| Tema | Apostila diz | Repositório faz | Resolução proposta |
|---|---|---|---|
| Escala modular de títulos | Butterick: não; use o menor aumento visível | tópico 03 usa escala fluida (Utopia) | escala para consistência; ajuste final no olho ([05](conceitos/05-tipografia.md), [10](conceitos/10-escala-e-proporcao.md)) |
| Grade de linha de base na web | Butterick: pouco útil fora de multicoluna larga; BCcampus: base da grade modular | não usamos | manter ritmo vertical simples por tokens ([15](conceitos/15-grid-e-sistemas.md)) |
| Unidade `ch` para largura de linha | Butterick: mede o zero, não a média | tópicos usam `ch` em `max-width` | usar como aproximação e conferir na fonte real |
| Fontes "genéricas" (Inter, Roboto) | Butterick: evite fontes de sistema e grátis ruins; skill `frontend-design`: evite Inter | sites medidos (The Met) usam Inter bem | o erro é fonte sem papel, não a fonte em si ([05](conceitos/05-tipografia.md)) |
| Cor | BCcampus: RGB × CMYK, paleta robusta | bibliotecas novas: OKLCH e papéis semânticos | OKLCH é a versão web da ideia de CIELAB ([02](conceitos/02-cor.md)) |
