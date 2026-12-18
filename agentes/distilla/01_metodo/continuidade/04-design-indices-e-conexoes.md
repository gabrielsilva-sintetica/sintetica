# 04 — Estudo de design: índices, conexões, explicativos e contextos

> Pedido do humano (2026-10-24): "não é só para ler e reescrever, isso é inútil; é para ler e montar índices e conexões
> e treinamentos e, o principal, conectar os conceitos de design com os repositórios e scripts e componentes… para dar o
> máximo de contexto artístico e funcional… tudo interconectado perfeitamente". Este arquivo explica **como** isso foi
> feito e **como continuar**. O produto está em [03_conhecimento/design/](../../03_conhecimento/design/README.md).

## 1. O princípio: cada coisa estudada vira um nó ligado
```
fonte (apostila, site, vídeo, repositório, biblioteca)
   → CONCEITO de design (o porquê, em palavras próprias, com a fonte)
   → como vira HTML/CSS (o como)
   → token e componente (onde mora no sistema)
   → artefato do repositório (tópico, doc, repos_ref, ferramenta, toolkit)
   → como medir (detector, axe, medir-repo, captura)
   → treino (exercício com entrega verificável)
   → onde aplicar (genérico: vitrine pública, área logada…)
```
Um estudo que não cria ou fortalece ligações não entrou na base — ficou só no doc.

## 2. As peças e quem gera cada uma
| Peça | Feita à mão | Gerada |
|---|---|---|
| `03_conhecimento/design/conceitos/NN-*.md` (17) | texto + **cabeçalho YAML** com `topicos`, `docs`, `repos`, `vm`, `ferramentas`, `toolkits`, `conceitos` | — |
| `03_conhecimento/design/mapa.md` | — | conceito × artefato, totais, pendências |
| `03_conhecimento/design/indice-reverso.md` | — | artefato → conceitos (tópicos, docs, repos, VM, ferramentas, toolkits) |
| `03_conhecimento/design/grafo.json` | — | nós e arestas para agentes |
| rodapé "Conceitos de design" em cada `03_conhecimento/topicos/NN-*.md` | — | entre `<!-- design:inicio -->` e `<!-- design:fim -->` |
| `03_conhecimento/design/fontes.md`, `glossario.md`, `trilha-de-treino.md` | sim | — |

Gerador: `node 04_recursos/ferramentas/gerar-mapa-de-design.mjs [--conferir] [--rodapes]`. `--conferir` falha se um caminho ligado
não existir ou se um tópico de design ficar sem conceito (exceções declaradas: tópicos 01 e 30).

## 3. Como acrescentar (o fluxo que mantém tudo ligado)
1. **Estudou algo novo?** Ache o conceito que ele realiza ou viola (`03_conhecimento/design/README.md`, tabela dos 17).
2. Acrescente o artefato no **YAML** do conceito (ex.: `docs: [.., 36]`, `repos: [.., novo-clone]`) e, no texto, uma
   linha com a evidência marcada ([MEDIDO: doc 36 §x]).
3. Rode o gerador com `--conferir --rodapes`. Zero pendências antes do commit.
4. **Conceito novo** só se não couber em nenhum dos 17; mesmo formato (seções fixas) e família.
5. **Tensão** entre fonte e repositório (ex.: Butterick contra escala modular)? Registre em `03_conhecimento/design/fontes.md`
   "Tensões", com proposta de resolução — nunca esconda divergência.

## 4. Como ler uma fonte de design (o ritual das apostilas)
1. Fonte legal e completa (aberta, CC, ou gratuita do autor). Baixar e extrair **na VM**.
2. **Índice primeiro**: capítulo → conceito (tabela em `fontes.md`); marcar o que fica de fora e por quê.
3. Ler só os capítulos úteis; anotar definição, regra, número (ex.: 45–90 caracteres por linha) e exemplo.
4. **Conectar**: cada regra vai para a seção "O que as apostilas dizem" do conceito **e** para "Como vira web" com a
   propriedade CSS, o token, o componente e o artefato do repositório.
5. **Tensões** com o que o repositório já faz.
6. **Treino** com entrega verificável e **glossário** PT-BR ↔ EN ↔ CSS.
7. Atribuição (CC BY) em `fontes.md`; nenhuma cópia de texto.

## 5. Como ler um site com olho de designer (ritual da rodada 7)
1. `detectar-pilha.js`: h1, landmarks, "pular", herói (`loading`, `fetchpriority`, `alt`), fontes, `@container`,
   `:has()`, `text-wrap`, movimento reduzido, View Transitions, terceiros, componentes.
2. Traduzir cada achado num conceito (ex.: herói com lazy → 08 ênfase/LCP; vários h1 → 14 hierarquia; fonte com
   fallback ajustado → 05 tipografia).
3. **Pilha → onde aprender**: cada ferramenta detectada aponta para repositório, tópico ou doc oficial (doc 29 §3.1).
4. Classificar a direção estética (conceito 17) e guardar 1440/375 no Drive para treino.

## 6. Contexto para agentes (o padrão aprendido nas bibliotecas, doc 33)
As bibliotecas de 2026 entregam, junto do código, um **pacote de contexto**: `llms.txt` (mapa) + `llms-full.txt` (tudo),
**MCP** (busca e exemplos sob demanda), **skills** (`SKILL.md` com regras e referências), `AGENTS.md`, **registry**
(instalação por nome) e **plugins por agente**. Este repositório segue o mesmo padrão para si:
| Peça das bibliotecas | Equivalente aqui |
|---|---|
| `llms.txt` | `AGENTS.md` + `README.md` + `03_conhecimento/design/README.md` (pendente: um `llms.txt` gerado — arquivo 05) |
| MCP de busca | `03_conhecimento/design/grafo.json` + índices gerados (um MCP local é passo do arquivo 05) |
| skills | `04_recursos/toolkits/direcao-de-design/skills/revisao-de-design`, skills locais fixas em `04_recursos/toolkits/` |
| brief e tokens em arquivo | `04_recursos/toolkits/direcao-de-design/brief-de-design.md` e `espinha-de-tokens.md` |
| taxonomia | `04_recursos/toolkits/direcao-de-design/taxonomia-de-componentes.md` (primitivo → template) |

## 7. Onde a malha está fraca (para a próxima rodada)
Veja os totais por conceito em `03_conhecimento/design/mapa.md`. Em 2026-10-24: hierarquia, movimento e ritmo têm muitas ligações; **cor,
textura e equilíbrio** têm menos e **nenhum site foi medido para cor**. Boas rodadas futuras: cor e tema (medir extensão
de cor nos prints do Drive), Material Design 3 e Apple HIG como fontes de interface, ilustração e iconografia ligadas a
`sistema-de-ilustracao`.
