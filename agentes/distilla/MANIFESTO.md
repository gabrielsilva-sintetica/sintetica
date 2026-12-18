# MANIFESTO — para que este repositório REALMENTE serve

> Escrito em 2026-10-24 a pedido do humano, "para nunca haver confusão do objetivo". É o **primeiro** arquivo que
> qualquer agente lê aqui, antes do [RITUAIS.md](RITUAIS.md) e do [AGENTS.md](AGENTS.md). Se algum outro arquivo
> parecer contradizer este, este vence — e o outro precisa de errata.

---

## 1. O objetivo em uma frase

Montar um **repositório extremamente robusto de design de sites, apps e plataformas** — conceitos, evidências,
componentes, scripts e decisões, **todos conectados por um índice de conceitos** — que um dia alimente um **agente
especializado** (e o treino de um modelo) capaz de pegar o brandbook e o contexto de qualquer empresa, fazer
benchmarking dos concorrentes e **polir qualquer coisa que criarmos** até o nível das melhores marcas do mundo.

## 2. Os três pilares (o que "pronto" significa)

### Pilar 1 — Um índice de conceitos que cobre tudo o que decide a qualidade de uma interface
O índice é a espinha. Hoje ele existe como a malha [03_conhecimento/design/](03_conhecimento/design/README.md) (17 conceitos de **design gráfico**).
O objetivo é que ele cubra **todas** estas famílias, com o mesmo formato e as mesmas ligações:

| Família | Exemplos de conceito | Estado em 2026-10-28 |
|---|---|---|
| Design gráfico (`grafico`) | hierarquia, contraste, cor, tipografia, grid, Gestalt, espaço negativo, movimento, animação e transição | **17 conceitos** (15 prontos; 06 e 17 em rascunho) |
| Layout e composição de página (`layout`) | primeira dobra e herói, sequência de seções, densidade, grade responsiva, dados densos | **5 conceitos prontos** (19–23) |
| UX design (`ux`) | carga cognitiva, fluxo, formulários, estados e retorno, erro e recuperação, primeiro uso, busca e filtros, toque | **10 conceitos prontos** (24–33) |
| Qualidade e performance de front-end (`qualidade`) | LCP/INP/CLS, fronteira cliente/servidor, melhoria progressiva, acessibilidade, preferências, CSP, encontrabilidade | **10 conceitos prontos** (34–43) |
| Branding (`marca`) | identidade e assinatura visual, voz e tom, sistema de design (brandbook → tokens), consistência, imagem e iconografia | **5 conceitos prontos** (44–48) |
| Copywriting aplicado (`copy`) | título que diz o trabalho, especificidade, microcopy de ação, mensagens de erro e de sistema, objeção, texto escaneável | **6 conceitos prontos** (49–54) |
| Conversão e posicionamento (`conversao`) | ordem do argumento, chamada para ação, prova e confiança, preço e ancoragem, atrito, coerência de destino, experimentação | **7 conceitos prontos** (55–61) |
| Processo (`processo`, transversal) | processo e brief, benchmarking e repertório, pesquisa e teste com usuários, decisão registrada e medição | **4 conceitos prontos** (16, 62–64) |

Total: **64 conceitos** (63 prontos, 1 em rascunho: o 17), 8 famílias. Os arquivos ficam todos em `03_conhecimento/design/conceitos/NN-*.md`; a
família é o campo `familia` do YAML e há um índice por família em `03_conhecimento/design/familias/`. A tabela acima é conferida pelo
gerador (`node 04_recursos/ferramentas/gerar-mapa-de-design.mjs --conferir`); se divergir dele, vale o gerador.

Cada conceito responde sempre: **o que é** (com fonte), **como vira HTML/CSS/copy**, **qual token e qual componente o
carregam**, **onde está no repositório**, **como medir**, **como treinar**, **onde aplicar** — e liga, no cabeçalho YAML,
aos tópicos, docs, repositórios, ferramentas e toolkits.

### Pilar 2 — Tudo o que serve para construir em altíssimo nível, conectado ao índice
Componentes React, toolkits, scripts, HTMLs de referência, pedaços de repositórios clonados, MCPs, CLIs, links,
capturas, padrões de grandes marcas — **cada peça ligada ao conceito que justifica usá-la**. O agente nunca deve
escolher um componente "porque é bonito": deve saber **qual conceito ele realiza, qual problema resolve, quando não
usar e como medir que funcionou**. Peça sem conceito é peça órfã; conceito sem peça é teoria.

### Pilar 3 — O que um agente especializado precisa para decidir sozinho
Eventualmente, um agente lê este repositório e:
1. **Absorve o brandbook e o contexto** da empresa (marca, público, oferta, tom, restrições técnicas) → brief e tokens
   (`04_recursos/toolkits/direcao-de-design`);
2. **Faz benchmarking** dos concorrentes e das referências do setor (o método das rodadas: detector de pilha, grade de
   observação, capturas, padrões transversais);
3. **Decide e aplica** a melhor estrutura de design, layout, performance, copywriting, posição de elementos, cor e
   contraste — citando o conceito e a evidência de cada decisão;
4. **Mede** o resultado (acessibilidade, Web Vitals, contraste, hierarquia) e **itera**.
Com o tempo, esse uso gera os pares "situação → decisão → resultado medido" que treinam um modelo próprio de polimento.

## 3. O que este repositório NÃO é
- **Não é o repositório de um produto.** Nenhum estudo é feito "para" um cliente ou produto específico. Produtos leem daqui
  e escolhem; os chats de cada produto fazem a ponte.
- **Não é um arquivo de resumos.** Ler e reescrever é inútil. De toda fonte sai índice, conexão, regra, treino e
  ferramenta.
- **Não é uma galeria de efeitos.** Efeito sem conceito, sem medida e sem movimento reduzido não entra como
  recomendação.
- **Não é depósito de código de terceiros.** Clones ficam fora do Git, como referência; o que entra é o que aprendemos
  e o que escrevemos.

## 4. Como cada parte serve ao objetivo
| Parte | Serve a | Por quê |
|---|---|---|
| `03_conhecimento/design/` (índice de conceitos) | Pilares 1, 2, 3 | é a ponte entre o porquê e o como; o agente raciocina por conceito |
| `NN_*.md` (docs de estudo) | Pilar 1 (evidência) | toda regra precisa de prova datada |
| `03_conhecimento/topicos/` (guias) | Pilar 2 | o "como fazer" de cada problema |
| `04_recursos/toolkits/`, `04_recursos/ferramentas/`, `04_recursos/mcp/`, `04_recursos/starter_kit/`, `05_terceiros/repos_ref/` | Pilar 2 | a ação: componente, script, MCP, kit |
| `04_recursos/links/`, Drive (capturas) | Pilares 1 e 3 | o repertório e o benchmarking |
| `06_agente/`, `continuidade/05` | Pilar 3 | o caminho até o agente e o modelo |
| `RITUAIS.md`, `METODO_DE_PESQUISA.md` | todos | o jeito de crescer sem perder qualidade nem conexão |

## 5. A tarefa nº 1 do próximo agente
O índice de conceitos (`03_conhecimento/design/`) nasceu **no meio** dos estudos (rodada 7), depois de 30 docs e 35 tópicos. Por isso:
1. **Revisar o índice inteiro**: o que precisa mudar, ser preenchido, dividido ou fundido para a melhor leitura
   possível por um agente (formato, famílias, nomes, seções, ligações).
2. **Criar as famílias que faltam** (UX, performance e qualidade, branding, copywriting, conversão e posicionamento,
   layout de página) no mesmo formato, a partir da evidência que já existe nos docs e tópicos citados na tabela do
   §2.
3. **Ligar retroativamente** os docs 01–28 e todos os toolkits e clones aos conceitos (hoje a malha liga 17 docs e 65
   clones de 142).
4. **Rodar** `node 04_recursos/ferramentas/gerar-mapa-de-design.mjs --conferir --rodapes` e deixar zero pendências.
Só depois disso as rodadas novas voltam a ser a prioridade — e cada rodada nova passa a alimentar o índice desde o
primeiro item.

## 6. Critério de qualidade de tudo o que entra
1. **Conectado**: liga a pelo menos um conceito do índice (e o conceito liga de volta).
2. **Com evidência**: marca ([LIDO], [MEDIDO], [OBSERVADO]…) e fonte datada.
3. **Acionável**: diz como fazer (HTML/CSS/copy/componente) e como medir.
4. **Geral**: serve para qualquer site, app ou plataforma, não para um cliente.
5. **Piso técnico**: acessível, rápido, sem JS obrigatório onde der, compatível com CSP estrita.
6. **Transferível**: outro agente continua sem conversa (MD de execução, índices gerados, rituais).

## 7. Prompt para entregar a qualquer agente
O prompt longo que explica tudo isto a um agente novo está em
[instrucoes/prompt-agente-novo.md](01_metodo/instrucoes/prompt-agente-novo.md).
