# 03_conhecimento/design/ — índice de conceitos (o Pilar 1 do repositório)

> Sobe para: [índice geral](../../README.md). Objetivo: [MANIFESTO.md](../../MANIFESTO.md) §2 (Pilar 1).
> Criado em 2026-10-24 (rodada 7, doc 34) com 17 conceitos de design gráfico; formato final e 8 famílias desde
> 2026-10-27 (frente A do índice, [MD de execução](../../01_metodo/docs/diario/execucoes/indice-A-formato--MD_EXECUCAO.md)).

Este é o **índice de conceitos** que cobre tudo o que decide a qualidade de uma interface. Cada conceito responde: o
que é (com evidência), quando importa e quando não usar, **regras de decisão**, como vira interface, que token e
componente o carregam, o piso técnico, como medir, como treinar e onde aplicar — e liga, no cabeçalho YAML, aos
tópicos, docs, clones, ferramentas, toolkits, kits, links e MCPs do repositório.

## Como entrar (sempre pelo índice, nunca varrendo)

1. **Pelo problema** — "a página está sem hierarquia": ache a família abaixo, abra o índice de grupo da família e
   depois o conceito.
2. **Pelo artefato** — "vou usar o carrossel do Embla" ou "estou no tópico 07": abra o
   [índice reverso](indice-reverso.md) e veja que conceitos aquele artefato serve.
3. **Por máquina** — [grafo.json](grafo.json): famílias, conceitos (com pergunta, medidas, vizinhos, tensões),
   artefatos, arestas e lacunas.

Hierarquia: [índice geral](../../README.md) → **este arquivo** → [famílias](familias/README.md) (índice de grupo) →
[conceitos](conceitos/README.md) → conceito.

## Itens desta pasta

| Item | O que é | Quando ler ou usar |
|---|---|---|
| [conceitos/](conceitos/README.md) | um arquivo por conceito (`NN-slug.md`), com YAML e 13 seções | depois de achar o conceito pela família ou pelo índice reverso |
| [familias/](familias/README.md) | índice de grupo de cada família (gerado) | para ver os conceitos de uma família por grupo, com pergunta e medida |
| [modelo-de-conceito.md](modelo-de-conceito.md) | o formato de conceito, critério de `pronto`, numeração e o **padrão de índice** de todas as pastas | antes de criar ou editar um conceito ou um índice |
| [mapa.md](mapa.md) | conceito × artefato por família, totais, pendências e lacunas (gerado) | para ver cobertura e o que falta ligar |
| [indice-reverso.md](indice-reverso.md) | artefato → conceitos (gerado) | quando se parte de um tópico, doc, clone, ferramenta, kit, link ou MCP |
| [grafo.json](grafo.json) | o índice inteiro para agentes (gerado) | por máquina |
| [trilha-de-treino.md](trilha-de-treino.md) | exercícios em ordem, do olhar ao código | para treinar pessoa ou agente |
| [glossario.md](glossario.md) | termos PT-BR ↔ EN ↔ CSS | ao traduzir termo de fonte para código |
| [fontes.md](fontes.md) | as fontes de base (duas apostilas), capítulo → conceito, tensões | ao citar ou ampliar uma fonte |

## Os conceitos, por família

A tabela abaixo é **gerada** a partir do YAML (`pergunta`, `grupo`, `estado`). Números reservados para as famílias
novas: 19–23 layout · 24–33 UX · 34–43 qualidade · 44–48 marca · 49–54 copy · 55–61 conversão · 62–64 processo.

<!-- conceitos:inicio (gerado por 04_recursos/ferramentas/gerar-mapa-de-design.mjs; não editar à mão) -->

### Design gráfico (`grafico`)

| # | Conceito | Grupo | Pergunta que ele responde | Estado |
|---|---|---|---|---|
| 01 | [Elementos de forma: ponto, linha, plano](conceitos/01-elementos-de-forma.md) | elemento | de que a tela é feita? | pronto |
| 02 | [Cor](conceitos/02-cor.md) | elemento | que cor, com que papel, em que espaço de cor? | pronto |
| 03 | [Espaço negativo e figura/fundo](conceitos/03-espaco-negativo.md) | elemento | o que respira e o que se destaca? | pronto |
| 04 | [Textura e padrão](conceitos/04-textura-e-padrao.md) | elemento | que superfície dá clima sem pesar? | pronto |
| 05 | [Tipografia](conceitos/05-tipografia.md) | elemento | que voz o texto tem e como ele se lê? | pronto |
| 06 | [Alinhamento](conceitos/06-alinhamento.md) | composicao | o que se relaciona com o quê? | pronto |
| 07 | [Contraste](conceitos/07-contraste.md) | composicao | o que é diferente precisa parecer diferente | pronto |
| 08 | [Ênfase e ponto focal](conceitos/08-enfase-e-ponto-focal.md) | composicao | onde o olho entra? | pronto |
| 09 | [Movimento](conceitos/09-movimento.md) | composicao | para onde o olho vai, sem nada se mexer? | pronto |
| 10 | [Escala e proporção](conceitos/10-escala-e-proporcao.md) | composicao | quanto maior, e por quê? | pronto |
| 11 | [Gestalt](conceitos/11-gestalt.md) | percepcao | o que o cérebro agrupa sozinho? | pronto |
| 12 | [Ritmo e repetição](conceitos/12-ritmo-e-repeticao.md) | composicao | o que se repete vira sistema; o que varia dá ritmo | pronto |
| 13 | [Equilíbrio, simetria e assimetria](conceitos/13-equilibrio.md) | composicao | estável ou tenso, de propósito? | pronto |
| 14 | [Hierarquia](conceitos/14-hierarquia.md) | composicao | o que se lê primeiro, segundo, terceiro? | pronto |
| 15 | [Grid e sistemas de organização](conceitos/15-grid-e-sistemas.md) | organizacao | qual estrutura sustenta a página? | pronto |
| 17 | [História e direção estética](conceitos/17-historia-e-direcao-estetica.md) | repertorio | de onde vem este visual e o que ele comunica? | rascunho |
| 18 | [Animação e transição](conceitos/18-animacao-e-transicao.md) | tempo | o que se mexe na tela, para quê, e funciona parado? | pronto |

### Layout e composição de página (`layout`)

| # | Conceito | Grupo | Pergunta que ele responde | Estado |
|---|---|---|---|---|
| 19 | [Primeira dobra e herói](conceitos/19-primeira-dobra-e-heroi.md) | pagina | na primeira tela, sem rolar, a pessoa entende o que é, para quem é e o que fazer? | pronto |
| 20 | [Estrutura e sequência de seções](conceitos/20-estrutura-e-sequencia-de-secoes.md) | pagina | depois da dobra, cada seção responde à próxima pergunta de quem lê, e dá para escanear a página pelos títulos? | pronto |
| 21 | [Densidade de informação](conceitos/21-densidade.md) | composicao | quanto valor esta tela entrega por espaço e por tempo — e para quem ela é densa demais ou de menos? | pronto |
| 22 | [Grade responsiva e adaptação](conceitos/22-grade-responsiva.md) | adaptacao | o layout muda quando o conteúdo pede, de 320 px a telas largas, sem perder nada nem esticar o texto? | pronto |
| 23 | [Dados densos: tabelas, gráficos e painéis](conceitos/23-dados-densos.md) | dados | a pessoa acha, compara e age sobre os dados sem se perder na linha, na coluna ou na cor? | pronto |

### UX design (`ux`)

| # | Conceito | Grupo | Pergunta que ele responde | Estado |
|---|---|---|---|---|
| 24 | [Carga cognitiva e decisão](conceitos/24-carga-cognitiva-e-decisao.md) | decisao | quanto a pessoa precisa ler, lembrar e decidir de uma vez para dar o próximo passo? | pronto |
| 25 | [Arquitetura de informação e navegação](conceitos/25-arquitetura-de-informacao-e-navegacao.md) | estrutura | a pessoa sabe onde está, o que existe e como chegar lá — sem adivinhar? | pronto |
| 26 | [Fluxo e tarefa](conceitos/26-fluxo-e-tarefa.md) | fluxo | a sequência de telas leva a pessoa do começo ao fim da tarefa, com volta, revisão e saída, sem perder o que fez? | pronto |
| 27 | [Ações e affordance](conceitos/27-acoes-e-affordance.md) | acao | a pessoa vê o que dá para fazer, sabe o que cada ação faz e qual é a principal? | pronto |
| 28 | [Formulários](conceitos/28-formularios.md) | entrada | cada campo é fácil de entender, preencher, corrigir e enviar — no celular, no teclado e sem JS? | pronto |
| 29 | [Estados e retorno](conceitos/29-estados-e-retorno.md) | retorno | em cada momento, a tela diz a verdade sobre o que está acontecendo e o que a pessoa pode fazer? | pronto |
| 30 | [Erro e recuperação](conceitos/30-erro-e-recuperacao.md) | retorno | quando algo dá errado, a pessoa percebe, entende o que fazer e volta ao caminho sem perder o que fez? | pronto |
| 31 | [Primeiro uso](conceitos/31-primeiro-uso.md) | fluxo | quem acabou de chegar consegue fazer a primeira coisa de valor sem ler um tutorial? | pronto |
| 32 | [Busca e filtros](conceitos/32-busca-e-filtros.md) | estrutura | a pessoa acha o item que procura, entende o que está filtrado e sai de um resultado vazio? | pronto |
| 33 | [Toque e modos de entrada](conceitos/33-toque-e-modos-de-entrada.md) | entrada | cada controle funciona bem com o dedo, o mouse, o teclado e a voz — no tamanho, no lugar e no gesto? | pronto |

### Qualidade e performance de front-end (`qualidade`)

| # | Conceito | Grupo | Pergunta que ele responde | Estado |
|---|---|---|---|---|
| 34 | [Velocidade de carga e orçamento de peso](conceitos/34-velocidade-de-carga.md) | carga | o que aparece primeiro, e quanto pesa até lá? | pronto |
| 35 | [Resposta à interação (INP) e desempenho percebido](conceitos/35-resposta-a-interacao.md) | interacao | quando a pessoa toca, a tela responde em menos de 200 ms — e, se não der, ela sabe que algo está acontecendo? | pronto |
| 36 | [Estabilidade visual](conceitos/36-estabilidade-visual.md) | carga | alguma coisa na tela muda de lugar sem que a pessoa tenha pedido? | pronto |
| 37 | [Fronteira cliente/servidor e modo de renderização](conceitos/37-fronteira-cliente-servidor.md) | arquitetura | o que precisa mesmo rodar no navegador, e o que pode chegar pronto do servidor? | pronto |
| 38 | [Melhoria progressiva](conceitos/38-melhoria-progressiva.md) | resiliencia | se o JavaScript falhar, atrasar ou for bloqueado, a pessoa ainda lê e conclui a tarefa? | pronto |
| 39 | [Acessibilidade: semântica, estrutura e nomes](conceitos/39-semantica-e-nomes.md) | acessibilidade | a árvore de acessibilidade diz o mesmo que a tela: que página é, onde estão as partes, o que cada controle faz? | pronto |
| 40 | [Acessibilidade: teclado e foco](conceitos/40-teclado-e-foco.md) | acessibilidade | dá para fazer tudo só com o teclado, vendo sempre onde se está? | pronto |
| 41 | [Preferências do usuário: movimento, tema, contraste, tamanho e idioma](conceitos/41-preferencias-do-usuario.md) | acessibilidade | a interface obedece ao que a pessoa já configurou no aparelho? | pronto |
| 42 | [Segurança e terceiros](conceitos/42-seguranca-e-terceiros.md) | confianca | que código de fora roda nesta página, quem autorizou, e o que impede um script injetado de rodar? | pronto |
| 43 | [Encontrabilidade: SEO técnico e superfície para agentes](conceitos/43-encontrabilidade.md) | superficie | um buscador, um leitor de tela e um agente de IA conseguem ler, entender e citar esta página sem rodar JS? | pronto |

### Branding (`marca`)

| # | Conceito | Grupo | Pergunta que ele responde | Estado |
|---|---|---|---|---|
| 44 | [Identidade e assinatura visual](conceitos/44-identidade-e-assinatura-visual.md) | identidade | o que nesta tela só poderia ser desta marca, e isso aparece sempre igual? | pronto |
| 45 | [Voz e tom](conceitos/45-voz-e-tom.md) | voz | esta frase soa como a marca, no tom que a pessoa precisa agora? | pronto |
| 46 | [Sistema de design: do brandbook aos tokens](conceitos/46-sistema-de-design.md) | sistema | como a marca vira tokens e componentes que qualquer pessoa ou agente repete? | pronto |
| 47 | [Consistência e arquitetura de marca](conceitos/47-consistencia-e-arquitetura-de-marca.md) | arquitetura | esta página, este canal e esta submarca parecem a mesma família — e o que pode variar sem quebrar? | pronto |
| 48 | [Imagem, ilustração e iconografia](conceitos/48-imagem-ilustracao-e-iconografia.md) | imagem | esta imagem, ilustração ou ícone informa algo que o texto não diz — e pertence ao mesmo conjunto? | pronto |

### Copywriting aplicado (`copy`)

| # | Conceito | Grupo | Pergunta que ele responde | Estado |
|---|---|---|---|---|
| 49 | [Título que diz o trabalho](conceitos/49-titulo-que-diz-o-trabalho.md) | mensagem | em 5 segundos, quem chega sabe o que isto faz, para quem e o que fazer agora? | pronto |
| 50 | [Especificidade: número, data, custo](conceitos/50-especificidade.md) | mensagem | esta frase diz algo que só nós poderíamos dizer, com número, data ou custo verificável? | pronto |
| 51 | [Microcopy de ação e rótulo](conceitos/51-microcopy-de-acao.md) | interface | o rótulo diz o que vai acontecer depois do clique, com as palavras que a pessoa usa? | pronto |
| 52 | [Mensagens de erro e de sistema](conceitos/52-mensagens-de-erro-e-sistema.md) | interface | a mensagem diz o que aconteceu, por quê e como resolver, sem culpar e sem perder o que foi digitado? | pronto |
| 53 | [Objeção e resposta](conceitos/53-objecao-e-resposta.md) | argumento | que dúvida impede esta pessoa de agir agora, e onde a página responde, antes do botão? | pronto |
| 54 | [Texto escaneável e legível](conceitos/54-texto-escaneavel.md) | leitura | quem só lê títulos, negritos e a primeira linha de cada bloco entende a mensagem e acha a ação? | pronto |

### Conversão e posicionamento (`conversao`)

| # | Conceito | Grupo | Pergunta que ele responde | Estado |
|---|---|---|---|---|
| 55 | [Ordem do argumento](conceitos/55-ordem-do-argumento.md) | argumento | cada seção responde à pergunta que a anterior criou, até a ação parecer a conclusão óbvia? | pronto |
| 56 | [Chamada para ação](conceitos/56-chamada-para-acao.md) | acao | existe uma só ação principal, visível, que diz o ganho e o próximo passo, e funciona sem JS? | pronto |
| 57 | [Prova e confiança](conceitos/57-prova-e-confianca.md) | confianca | o que nesta página mostra (e não só afirma) que funciona, e é verificável por quem lê? | pronto |
| 58 | [Preço e ancoragem](conceitos/58-preco-e-ancoragem.md) | oferta | a pessoa entende quanto paga, pelo quê, comparado a quê, e qual o risco — antes de decidir? | pronto |
| 59 | [Atrito: pedir pouco](conceitos/59-atrito.md) | acao | o que estamos pedindo (campos, passos, dados, decisões) é o mínimo para entregar o valor agora? | pronto |
| 60 | [Coerência de destino](conceitos/60-coerencia-de-destino.md) | jornada | quem clicou encontra, na primeira tela, exatamente o que o anúncio, o assunto ou o link prometeu? | pronto |
| 61 | [Experimentação](conceitos/61-experimentacao.md) | medicao | temos tráfego, hipótese, métrica e amostra para que este teste responda algo — ou outro método decide melhor? | pronto |

### Processo (transversal) (`processo`)

| # | Conceito | Grupo | Pergunta que ele responde | Estado |
|---|---|---|---|---|
| 16 | [Processo de design e brief](conceitos/16-processo-e-brief.md) | brief | qual problema, para quem, com que critério? | pronto |
| 62 | [Benchmarking e repertório](conceitos/62-benchmarking-e-repertorio.md) | pesquisa | com quem estamos nos comparando, medindo o quê, do mesmo jeito em todos? | pronto |
| 63 | [Pesquisa e teste com usuários](conceitos/63-pesquisa-e-teste-com-usuarios.md) | pesquisa | o que as pessoas fazem de verdade com isto, e quantas precisamos observar para decidir? | pronto |
| 64 | [Decisão registrada e medição](conceitos/64-decisao-registrada-e-medicao.md) | decisao | o que decidimos, por quê, quem decidiu, como saberemos se deu certo — e deu? | pronto |
<!-- conceitos:fim -->

## Como os arquivos se ligam

```
conceito (03_conhecimento/design/conceitos/NN-*.md, cabeçalho YAML)
  ├── fontes, medidas ... evidência e limiar (texto)
  ├── topicos ........... 03_conhecimento/topicos/NN-*.md  (guias de implementação)
  ├── docs .............. NN_*.md na raiz  (estudos de rodada: sites, repos, vídeos)
  ├── repos ............. clone em 05_terceiros/repos_ref/ (conferido contra 05_terceiros/repos_ref/MANIFESTO.md) · vm: estudado na VM
  ├── ferramentas ....... 04_recursos/ferramentas/<script>
  ├── toolkits .......... 04_recursos/toolkits/<pasta>
  ├── starter_kit ....... 04_recursos/starter_kit/<kit>
  ├── links, mcp ........ 04_recursos/links/<arquivo>.md · nome em 04_recursos/mcp/catalogo.md
  └── conceitos, tensoes  vizinhos (ligam de volta) e conflitos
        ↓ node 04_recursos/ferramentas/gerar-mapa-de-design.mjs --conferir --rodapes
  mapa.md · indice-reverso.md · grafo.json · familias/*.md · conceitos/README.md · tabela acima
  + seção "Ligações (gerado)" em cada conceito
  + rodapé "Conceitos do índice" em cada 03_conhecimento/topicos/NN-*.md e em cada doc NN_*.md (entre marcadores, regravável)
```

**Conexões com outras pastas:** recebe evidência dos docs `NN_*.md` e de `03_conhecimento/topicos/`; aponta para `04_recursos/toolkits/`,
`04_recursos/ferramentas/`, `04_recursos/starter_kit/`, `04_recursos/links/`, `04_recursos/mcp/` e `05_terceiros/repos_ref/`; é lido pelo agente de `06_agente/` e pela skill
`04_recursos/toolkits/direcao-de-design/skills/revisao-de-design`.

## Como acrescentar

1. Conceito novo só se não couber em nenhum existente; use o número reservado da família e o
   [modelo](modelo-de-conceito.md). Prefira acrescentar ligação no YAML de um conceito existente.
2. Toda ligação nova vai no **cabeçalho YAML** (é ele que o gerador lê); o texto explica o porquê e "para quê".
3. Rode `node 04_recursos/ferramentas/gerar-mapa-de-design.mjs --conferir --rodapes` no fim da frente: falha com **pendência**
   (caminho inexistente, campo ou seção faltando, família inválida, tópico sem conceito). **Lacunas** (artefato sem
   conceito, vizinho sem volta) aparecem no `mapa.md`; `--estrito` falha com elas (a frente F zera). `--seco` confere sem
   gravar.
4. Marcas de evidência como no resto do repositório: [LIDO], [MEDIDO], [OBSERVADO], [INFERÊNCIA], [NÃO CONFIRMADO].
5. Direitos: palavras próprias. Das apostilas, no máximo uma citação curta por fonte em todo o repositório (hoje: nenhuma).
6. Índices: siga o padrão de índice do [modelo](modelo-de-conceito.md) e rode `node 04_recursos/ferramentas/conferir-indices.mjs`.
