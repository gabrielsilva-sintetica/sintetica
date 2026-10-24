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
O índice é a espinha. Hoje ele existe como a malha [design/](design/README.md) (17 conceitos de **design gráfico**).
O objetivo é que ele cubra **todas** estas famílias, com o mesmo formato e as mesmas ligações:

| Família | Exemplos de conceito | Estado em 2026-10-24 |
|---|---|---|
| Design gráfico | hierarquia, contraste, cor, tipografia, grid, Gestalt, espaço negativo, movimento | **17 conceitos prontos** |
| Layout e composição de página | dobra, ritmo de seções, densidade, herói, grade responsiva, área segura | parcial (dentro dos 17 e dos tópicos 04, 05, 28) |
| UX design | carga cognitiva, fluxo, estados vazios, erro e recuperação, onboarding, formulários, confiança | **a criar** (evidência existe: docs 18, 21, 24, 26, 28, 31; tópicos 23, 35) |
| Qualidade e performance de front-end | LCP/INP/CLS, peso, fronteira cliente/servidor, acessibilidade, sem JS obrigatório, CSP | **a criar** (evidência: docs 06–14, 35; tópicos 15–20, 26–29) |
| Branding | identidade, voz, assinatura visual, consistência, arquitetura de marca, brandbook → tokens | **a criar** (sementes: conceitos 12 e 17, `toolkits/direcao-de-design`) |
| Copywriting aplicado | título que diz o trabalho, prova, objeção, CTA, microcopy, tom, erro sério | **a criar** (evidência: docs 24, 26, 30, 31; tópico 36) |
| Conversão e posicionamento | ordem de argumento, prova social, preço, ancoragem, posição de elementos | **a criar** (evidência: docs 25, 26; tópico 36) |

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
   (`toolkits/direcao-de-design`);
2. **Faz benchmarking** dos concorrentes e das referências do setor (o método das rodadas: detector de pilha, grade de
   observação, capturas, padrões transversais);
3. **Decide e aplica** a melhor estrutura de design, layout, performance, copywriting, posição de elementos, cor e
   contraste — citando o conceito e a evidência de cada decisão;
4. **Mede** o resultado (acessibilidade, Web Vitals, contraste, hierarquia) e **itera**.
Com o tempo, esse uso gera os pares "situação → decisão → resultado medido" que treinam um modelo próprio de polimento.

## 3. O que este repositório NÃO é
- **Não é o repositório de um produto.** Nenhum estudo é feito "para a K2CON" ou para outro cliente. Produtos leem daqui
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
| `design/` (índice de conceitos) | Pilares 1, 2, 3 | é a ponte entre o porquê e o como; o agente raciocina por conceito |
| `NN_*.md` (docs de estudo) | Pilar 1 (evidência) | toda regra precisa de prova datada |
| `topicos/` (guias) | Pilar 2 | o "como fazer" de cada problema |
| `toolkits/`, `ferramentas/`, `mcp/`, `starter_kit/`, `repos_ref/` | Pilar 2 | a ação: componente, script, MCP, kit |
| `links/`, Drive (capturas) | Pilares 1 e 3 | o repertório e o benchmarking |
| `agente/`, `continuidade/05` | Pilar 3 | o caminho até o agente e o modelo |
| `RITUAIS.md`, `METODO_DE_PESQUISA.md` | todos | o jeito de crescer sem perder qualidade nem conexão |

## 5. A tarefa nº 1 do próximo agente
O índice de conceitos (`design/`) nasceu **no meio** dos estudos (rodada 7), depois de 30 docs e 35 tópicos. Por isso:
1. **Revisar o índice inteiro**: o que precisa mudar, ser preenchido, dividido ou fundido para a melhor leitura
   possível por um agente (formato, famílias, nomes, seções, ligações).
2. **Criar as famílias que faltam** (UX, performance e qualidade, branding, copywriting, conversão e posicionamento,
   layout de página) no mesmo formato, a partir da evidência que já existe nos docs e tópicos citados na tabela do
   §2.
3. **Ligar retroativamente** os docs 01–28 e todos os toolkits e clones aos conceitos (hoje a malha liga 17 docs e 65
   clones de 142).
4. **Rodar** `node ferramentas/gerar-mapa-de-design.mjs --conferir --rodapes` e deixar zero pendências.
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
[instrucoes/prompt-agente-novo.md](instrucoes/prompt-agente-novo.md).
