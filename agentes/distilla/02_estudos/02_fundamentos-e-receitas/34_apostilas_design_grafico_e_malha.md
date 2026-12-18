# 34 — Duas apostilas de design gráfico e a malha que liga design a código

> Estudo de 2026-10-24 (rodada 7). Pedido do humano: "busque 2 apostilas grandes, recentes e confiáveis sobre design
> gráfico… não é só para ler e reescrever… é para montar índices, conexões e treinamentos e, principalmente, conectar
> os conceitos de design com os repositórios, scripts e componentes… tudo interconectado".
>
> **O produto deste doc não é este texto: é a pasta [03_conhecimento/design/](../../03_conhecimento/design/README.md).** Aqui ficam o método, as escolhas e o
> que foi e não foi feito.

## 1. As apostilas
Detalhes, licença, atribuição e mapa capítulo → conceito em [03_conhecimento/design/fontes.md](../../03_conhecimento/design/fontes.md).

| | Graphic Design and Print Production Fundamentals (BCcampus, CC BY 4.0) | Butterick's Practical Typography, 2.ª ed. |
|---|---|---|
| Lido | caps. 1–4.2 (história, processo, elementos, princípios, organização, ciência da cor) | ~60 das 155 páginas: regras-chave, formatação, layout, web, responsivo, tela |
| Fora | caps. 4.3–7 (gestão de cor para impressão, pré-impressão, impressão, web-to-print) | ensaios de comentário, páginas de venda de fontes, recomendações de fontes pagas uma a uma |
| Obtido | PDF do opentextbc.ca → `pdftotext` **na VM do Colab** | 155 páginas por crawler educado (1,5 s) **na VM** |

**Recente?** O BCcampus é de 2015; não há apostila aberta de 2022–2026 com a mesma abrangência [MEDIDO: 4 buscas].
Compensamos com o Butterick (atualizado até 2024) e com fontes vivas de 2026 dentro da própria malha (skills das
bibliotecas do doc 33, Baseline do webstatus.dev, sites medidos no doc 29).

## 2. O que foi construído
| Arquivo | O que faz |
|---|---|
| [03_conhecimento/design/README.md](../../03_conhecimento/design/README.md) | porta de entrada: os 17 conceitos, como se ligam, regras para acrescentar |
| [03_conhecimento/design/conceitos/](../../03_conhecimento/design/conceitos/) (17 arquivos) | cada conceito: definição em palavras próprias com a fonte · como vira HTML/CSS · tokens e componentes · onde está no repositório · sites medidos · como medir · treino · tensões · aplicação num produto real. Cabeçalho YAML com as ligações |
| [03_conhecimento/design/mapa.md](../../03_conhecimento/design/mapa.md) | **gerado**: conceito × tópicos, docs, repositórios, ferramentas, toolkits, vizinhos |
| [03_conhecimento/design/indice-reverso.md](../../03_conhecimento/design/indice-reverso.md) | **gerado**: de cada tópico, doc, repositório, ferramenta e toolkit para os conceitos que ele serve |
| [03_conhecimento/design/grafo.json](../../03_conhecimento/design/grafo.json) | **gerado**: o mesmo grafo para agentes |
| bloco "Conceitos de design" no fim de **cada** `03_conhecimento/topicos/NN-*.md` | **gerado** entre marcadores; liga o guia de implementação de volta à malha |
| [03_conhecimento/design/trilha-de-treino.md](../../03_conhecimento/design/trilha-de-treino.md) | 4 níveis (ver, medir, fazer, decidir), 16 exercícios com entrega verificável |
| [03_conhecimento/design/glossario.md](../../03_conhecimento/design/glossario.md) | 40 termos PT-BR ↔ EN ↔ CSS, cada um com seu conceito |
| [03_conhecimento/design/fontes.md](../../03_conhecimento/design/fontes.md) | apostilas, atribuição CC BY, mapa capítulo → conceito, **tensões** entre fontes e repositório |
| `04_recursos/ferramentas/gerar-mapa-de-design.mjs` | lê os cabeçalhos, confere se cada caminho existe, gera mapa/índice/grafo e os rodapés (`--conferir`, `--rodapes`) |
| `04_recursos/toolkits/direcao-de-design/` | brief, espinha de tokens, taxonomia e skill de revisão por conceito (do doc 33) |

## 3. Como a interconexão funciona (e se mantém)
- **Uma fonte de verdade**: o cabeçalho YAML de cada conceito. O resto é gerado.
- **Ida e volta**: conceito → artefato (mapa) e artefato → conceito (índice reverso + rodapé nos tópicos).
- **Conferência automática**: `node 04_recursos/ferramentas/gerar-mapa-de-design.mjs --conferir` falha se um repositório, tópico,
  doc, ferramenta ou toolkit ligado não existir, ou se um tópico de design ficar sem conceito (exceções declaradas:
  01 stack e 30 índice).
- **Números desta geração** (2026-10-24): ver o rodapé de [03_conhecimento/design/mapa.md](../../03_conhecimento/design/mapa.md) — 17 conceitos, 34 de 36
  tópicos ligados (01 e 30 fora do escopo), dezenas de repositórios locais e os 10 estudados na VM.

## 4. O que a malha revelou (achados)
1. **Tensões reais** entre as apostilas e o repositório (escala modular, grade de linha de base, unidade `ch`, "fonte
   genérica") — registradas em [fontes.md](../../03_conhecimento/design/fontes.md) com proposta de resolução, em vez de escondidas.
2. **OKLCH é a ponte** entre a ciência da cor da apostila (CIELAB, oponência) e as bibliotecas de 2026 (conceito 02).
3. **Hierarquia é o conceito mais violado** nos 20 sites da rodada 7: 3 sem `h1`, 1 com `h1` vazio, 5 com vários `h1`,
   2 sem landmarks, 1 "pular" para o lugar errado (conceito 14, dados do doc 29).
4. **Ponto focal = LCP**: a ênfase da apostila e a métrica de desempenho medem a mesma coisa; o Louvre adia o próprio
   ponto focal com `loading="lazy"` (conceito 08).
5. As **skills das bibliotecas** (daisyUI, Nuxt UI, Chakra, Kokonut) já são design gráfico escrito como regra — por
   isso entram como evidência nos conceitos, ao lado da apostila.

## 5. Lições gerais para aplicar a malha em um produto (reescrita de 2026-10-28)
> **Nota de edição (2026-10-28):** esta seção era a aplicação a um produto específico; saíram o inventário e os identificadores dele (MANIFESTO §3). Ficam as recomendações, válidas para qualquer produto com área logada. Antes/depois no MD de execução da frente F.

- **(a)** Ler `03_conhecimento/design/conceitos/14-hierarquia.md` e `08-enfase-e-ponto-focal.md` contra as páginas da área logada de um
  produto real (52 no caso estudado, [MEDIDO] 2026-10-24): um `h1` real por página e uma ação `primary` por tela.
- **(b)** Brief de design em arquivo (`04_recursos/toolkits/direcao-de-design/brief-de-design.md`), com princípios ordenados
  ("dado certo antes de bonito", "sem JS obrigatório"…).
- **(c)** A skill `revisao-de-design` como passo de revisão antes de aceitar branch de interface feita por agente.
- **(d)** Vitrine pública com direção editorial contida e área logada com linguagem suíça (conceito 17), no mesmo
  sistema de tokens.

## 6. Limites
- Nenhuma apostila paga foi lida; os clássicos (Lupton, Bringhurst, Müller-Brockmann) aparecem só citados pela BCcampus.
- Material Design 3 e Apple HIG ficaram para uma rodada própria (são guias de interface, não apostilas de design gráfico).
- Os exercícios da trilha não foram aplicados ainda a um projeto real.

## 7. Fontes (acessadas em 2026-10-24)
- https://opentextbc.ca/graphicdesign/ (PDF; CC BY 4.0) · https://practicaltypography.com/ (2.ª ed.).
- Open Textbook Library (avaliações do BCcampus) · buscas de apostilas abertas recentes (sem resultado melhor).

<!-- indice:inicio (gerado por 04_recursos/ferramentas/gerar-mapa-de-design.mjs; não editar à mão) -->
## Conceitos do índice

O que este doc realiza ou estuda, em conceitos do índice ([03_conhecimento/design/](../../03_conhecimento/design/README.md)):

- [Decisão registrada e medição (os pares do treino)](../../03_conhecimento/design/conceitos/64-decisao-registrada-e-medicao.md) — Processo (transversal)
<!-- indice:fim -->
