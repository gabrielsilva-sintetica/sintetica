---
id: pesquisa-e-teste-com-usuarios
titulo: "Pesquisa e teste com usuários"
familia: processo
grupo: pesquisa
pergunta: "o que as pessoas fazem de verdade com isto, e quantas precisamos observar para decidir?"
estado: pronto
revisado: 2026-10-28
fontes:
  - "NN/g, J. Nielsen, Why You Only Need to Test with 5 Users (2000-03-18), nngroup.com/articles/why-you-only-need-to-test-with-5-users — 2026-10-28"
  - "MeasuringU, J. Sauro, 10 Things to Know About the Single Ease Question (2012-10-30; média atualizada em 2019-05), measuringu.com/seq10 — 2026-10-28"
  - "GOV.UK Service Manual, Start by learning user needs (atualizado 2017-03-23), gov.uk/service-manual/user-research — 2026-10-28"
  - "Baymard Institute, Research methodology (4.400+ sessões 1:1 'pensar em voz alta', ~1 h cada), baymard.com/research/methodology — 2026-10-28"
  - "NN/g, T. Neusesser, Competitive Usability Evaluations (2024-01-05): 2–3 sites por participante — 2026-10-28"
  - "doc 31 R06 (teatro de UX), R07 (SEQ, SUS, SUPR-Q), R08 (precisão de IA na análise de UX), legendas — 2026-10-24"
  - "doc 30 M05 (validar o visual: 5 segundos, primeiro clique, preferência), legenda — 2026-10-24"
  - "conceito 16 (GV Design Sprint: teste com clientes no 5º dia) — 2026-10-27"
medidas:
  - "teste qualitativo com 5 pessoas por rodada e por grupo de usuário, 3 rodadas curtas em vez de 1 longa | plano de teste | NN/g (Nielsen 2000)"
  - "SEQ (1–7) depois de cada tarefa; tarefa com média < 5,3 entra como prioridade; nota < 5 pede o porquê | formulário pós-tarefa | MeasuringU"
  - "estudo quantitativo com ≥ 20 pessoas; ordenação de cartões com ≥ 15 | plano de teste | NN/g"
  - "cada estudo termina com decisão registrada e 1 mudança visível no roadmap | registro de decisão (conceito 64) | doc 31 R06"
topicos: [33, 29, 28]
docs: [18, 21, 24, 28, 30, 31]
repos: [posthog-js]
vm: []
ferramentas: [capturar-telas.mjs]
toolkits: [direcao-de-design, estudo-de-videos]
starter_kit: []
links: [ux-pesquisa.md]
mcp: []
conceitos: [processo-e-brief, benchmarking-e-repertorio, decisao-registrada-e-medicao, voz-e-tom, identidade-e-assinatura-visual, experimentacao, carga-cognitiva-e-decisao, fluxo-e-tarefa]
tensoes: []
---

# 63 — Pesquisa e teste com usuários

## Em uma frase
Observar pessoas reais fazendo tarefas reais — poucas por vez, muitas vezes — é o que transforma uma opinião de design
em evidência; o teste tem tamanho certo para cada pergunta (5 para achar problemas, 20+ para medir) e só conta se
termina numa decisão.

## Quando importa e quando não usar
- Importa antes de decidir algo caro ou incerto (fluxo novo, redesenho, nova voz ou identidade), depois de lançar
  (o que piorou?) e sempre que o time discorda sobre o que "o usuário quer".
- Sinais: decisões por gosto da reunião; pesquisa que não muda nada (teatro de UX); um estudo enorme por ano; IA
  "avaliando a UX" sem taxa de acerto.
- **Não use** teste qualitativo de 5 pessoas para afirmar números (taxa de conversão, preferência em %): isso é
  quantitativo (≥ 20) ou experimento — o A/B é o conceito experimentação (61, frente D). Não teste o que o benchmark ou
  uma diretriz consolidada já responde ([62](62-benchmarking-e-repertorio.md)).

## O que a evidência diz
- [LIDO 2026-10-28: NN/g, Nielsen 2000] Com o modelo de Nielsen e Landauer, uma pessoa acha em média **31%** dos
  problemas; **5 pessoas acham cerca de 85%**; depois disso o retorno cai (seriam ~15 para achar todos). Melhor **3
  estudos de 5** do que 1 de 15: testar, corrigir, testar de novo. Grupos muito diferentes: **3–4 por grupo** (2 grupos)
  ou 3 por grupo (3+). Estudos quantitativos pedem ~**20** pessoas; ordenação de cartões, ~**15**.
- [LIDO 2026-10-28: MeasuringU, Sauro] **SEQ**: uma pergunta de 7 pontos depois de cada tarefa ("quão fácil foi?");
  em mais de 400 tarefas e 10 mil pessoas, a média fica entre **5,3 e 5,6**; o autor pede o porquê quando a nota é
  menor que **5**.
- [LIDO 2026-10-24: doc 31 R07, legenda] Pós-tarefa (SEQ, 1–3 perguntas sempre iguais) isola a tarefa problemática;
  pós-teste (SUS, 10 perguntas; SUPR-Q, 8, bom para site no ar) dá a impressão geral. Use os dois.
- [LIDO 2026-10-24: doc 31 R06, legenda] **Teatro de UX**: métodos sem resultado. Causas: objetivo vago, evidência
  fraca, achado mal aplicado, lançar sem testar. Remédio: estudo **melhor, não maior**; achado entregue **como decisão**
  (destaques, decisão em jogo, trocas, evidência, próximo passo); começar com um objetivo, um estudo, uma mudança
  visível.
- [LIDO 2026-10-24: doc 31 R08, legenda] IA para avaliar UX: no teste citado pela Baymard, um modelo geral acertou 20%
  de uma avaliação de especialistas; 70% de acerto ainda é ruim, porque não se sabe quais 30% erram. A arquitetura que
  funcionou deixa o gerativo "numa caixa" e decide por regras escritas por humanos. [NÃO CONFIRMADO 2026-10-24: estudo
  da Microsoft citado na conversa, não lido].
- [LIDO 2026-10-24: doc 30 M05, legenda] Validar o visual: teste de **5 segundos** (sem avisar o tempo), **primeiro
  clique** (uma tarefa, para no primeiro clique), **preferência** entre 2–3 variações com diferença que um leigo
  perceba; perguntas visuais **depois** da tarefa.
- [LIDO 2026-10-28: GOV.UK, Start by learning user needs] Pesquisar em **todas** as fases (descoberta, alfa, beta,
  serviço no ar); incluir quem tem mais dificuldade e quem atende os usuários (central, atendimento); começar pelo que
  já existe (analytics, buscas, chamados).
- [LIDO 2026-10-28: Baymard, Research methodology] A base das 818 diretrizes: 25 rodadas de teste 1:1 "pensar em voz
  alta", 4.400+ sessões de cerca de 1 hora, 240+ sites, em 5 regiões.
- [LIDO 2026-10-28: NN/g, Neusesser] Em teste competitivo, 2–3 sites por pessoa, com ordem randomizada.

## Regras de decisão
- **Achar problemas → 5 pessoas por rodada e por grupo de usuário**, e repetir: 3 rodadas de 5 depois de cada correção
  [LIDO 2026-10-28: NN/g, Nielsen 2000].
- **Grupos muito diferentes → 3–4 pessoas por grupo** (2 grupos) ou 3 por grupo (3 ou mais) [LIDO 2026-10-28: NN/g].
- **Medir (taxa, tempo, nota) → ≥ 20 pessoas**; ordenação de cartões → ≥ 15 [LIDO 2026-10-28: NN/g].
- **SEQ depois de cada tarefa**: média da tarefa < 5,3 → prioridade de correção; resposta < 5 → pergunte o porquê na
  hora [LIDO 2026-10-28: MeasuringU, Sauro].
- **Mudança visual ou de marca** → teste de 5 segundos e de primeiro clique com 5 pessoas antes do código; preferência
  só entre 2–3 variações visivelmente diferentes (doc 30 M05).
- **Todo estudo termina em decisão registrada** e em 1 mudança visível no roadmap; estudo sem decisão = teatro
  (doc 31 R06; [64](64-decisao-registrada-e-medicao.md)).
- **IA que avalia UX** só entra com taxa de acerto medida e publicada; a saída é hipótese, não achado (doc 31 R08).
- **Recrutamento**: inclua quem tem mais dificuldade (leitor de tela, pouca familiaridade digital, celular antigo)
  [LIDO 2026-10-28: GOV.UK].
- **Pergunta "por quê?"** → qualitativo; **"quanto?"** → quantitativo ou experimento (61); **"o que os outros
  fazem?"** → benchmark ([62](62-benchmarking-e-repertorio.md)).

## Como vira interface
- Protótipo ou página real com tarefas escritas como objetivo ("Você quer cancelar o plano; mostre como faria"), nunca
  com o nome do botão.
- Instrumentos prontos: roteiro (tarefas + SEQ + SUS no fim), planilha de achados (tarefa, quantas pessoas, gravidade,
  conceito do índice, decisão), e as perguntas de 5 s e de primeiro clique.
- Sinais de produto no ar como apoio: funil e sessões (PostHog — [posthog-js](https://github.com/PostHog/posthog-js), no
  `05_terceiros/repos_ref/MANIFESTO.md`; não clonado nesta máquina), sempre com consentimento ([tópico 19](../../topicos/19-terceiros-consent-analytics.md)).

## Tokens e componentes
- Não vira token. Vira **instrumento** (roteiro, SEQ, SUS) e **registro** (achado → decisão).
- Peças do repositório e para quê: checklist de QA antes do teste ([tópico 29](../../topicos/29-checklist-qa-final.md));
  receita de landing com o teste de 5 s ([tópico 28](../../topicos/28-receita-nova-landing-page.md)); métodos e
  referências de treino ([tópico 33](../../topicos/33-treinamento-links-referencias-e-metodos.md)); vídeos de pesquisa e
  teste estudados (docs 18, 21, 24, 28, 30, 31: só texto de fala; nenhuma regra deste conceito se apoia em tela,
  [SEM VISUAL 2026-10-28: não confirmado] para os exemplos de tela citados nesses vídeos); capturas das telas testadas
  (`04_recursos/ferramentas/capturar-telas.mjs`); estudo de vídeos de pesquisa sem baixar vídeo (`04_recursos/toolkits/estudo-de-videos`);
  revisão por conceito antes do teste (`04_recursos/toolkits/direcao-de-design/skills/revisao-de-design`); `04_recursos/links/ux-pesquisa.md`.

## Piso técnico
- Consentimento explícito para gravar; nada de dado pessoal real no repositório; gravações fora do Git.
- O protótipo testado já tem o piso (teclado, contraste, sem JS obrigatório): testar uma tela inacessível mede o
  defeito, não a ideia.
- Testar no celular (375 px) e no desktop; com pelo menos 1 pessoa usando tecnologia assistiva quando o público incluir.

## Evidência de mercado
- [LIDO 2026-10-28: Baymard, Research methodology] Diretrizes de comércio vindas de 4.400+ sessões de teste 1:1.
- [LIDO 2026-10-28: GOV.UK Service Manual] Pesquisa contínua em todas as fases como regra de serviço público.
- [LIDO 2026-10-28: MeasuringU] Média de referência do SEQ (5,3–5,6) em 400+ tarefas.
- [LIDO 2026-10-28: NN/g, Nielsen] O tamanho de 5 por rodada e o modelo de 31% por pessoa.
- [LIDO 2026-10-27: conceito 16, GV] Sprint de 5 dias termina em entrevistas com clientes sobre o protótipo.

## Como medir
1. **Plano:** pergunta escrita, tipo (qualitativo, quantitativo, preferência), tamanho pela regra (5 / 3–4 por grupo /
   ≥ 20), tarefas sem o nome do botão.
2. **Durante:** SEQ por tarefa; sucesso/fracasso por tarefa; SUS no fim.
3. **Depois:** tarefas com SEQ < 5,3 ordenadas; cada achado com conceito do índice e decisão; 1 mudança visível.
4. **Reteste:** rodada seguinte de 5 depois da correção; a média do SEQ da tarefa subiu?

## Treino
1. Escreva o roteiro de um teste de 5 pessoas para um checkout: 4 tarefas sem o nome dos botões, SEQ depois de cada,
   SUS no fim.
2. Faça um teste de 5 segundos e um de primeiro clique com 5 pessoas numa página inicial; registre o que lembraram e
   onde clicaram.
3. Transforme 5 achados de um relatório público (NN/g ou Baymard) em decisões no formato do [64](64-decisao-registrada-e-medicao.md).

## Tensões e erros comuns
- **Velocidade × evidência:** sem tempo para testar, teste 5 pessoas em 1 dia; nada de pular.
- **Qualitativo × número:** "3 de 5 preferiram" não é taxa; é sinal.
- Estudo grande e raro; achado em relatório que ninguém lê; tarefa que entrega a resposta; testar só com colegas;
  aceitar a avaliação de uma IA sem taxa de acerto.

## Onde aplicar
- **Landing:** 5 segundos + primeiro clique com 5 pessoas do público antes de publicar.
- **Loja:** teste de tarefa no checkout e na busca, com SEQ; diretrizes da Baymard como base.
- **SaaS/painel:** primeiro uso e tarefas frequentes, 3 rodadas de 5 por perfil (admin × usuário final).
- **App:** teste no aparelho, com notificações e permissões no momento real.

<!-- ligacoes:inicio (gerado por 04_recursos/ferramentas/gerar-mapa-de-design.mjs; não editar à mão) -->
## Ligações (gerado)

- **Tópicos:** [33](../../topicos/33-treinamento-links-referencias-e-metodos.md) · [29](../../topicos/29-checklist-qa-final.md) · [28](../../topicos/28-receita-nova-landing-page.md)
- **Docs:** [18](../../../02_estudos/05_videos-ux/18_videos_ux_estudados.md) · [21](../../../02_estudos/05_videos-ux/21_mais_videos_ux_estudados.md) · [24](../../../02_estudos/05_videos-ux/24_mais_videos_ux_estudados_r3.md) · [28](../../../02_estudos/05_videos-ux/28_rodada6_videos.md) · [30](../../../02_estudos/05_videos-ux/30_rodada7_videos.md) · [31](../../../02_estudos/05_videos-ux/31_rodada8_videos.md)
- **Clones (`05_terceiros/repos_ref/`, fora do Git):** [posthog-js](https://github.com/PostHog/posthog-js)
- **Ferramentas:** [capturar-telas.mjs](../../../04_recursos/ferramentas/capturar-telas.mjs)
- **Toolkits:** [direcao-de-design](../../../04_recursos/toolkits/direcao-de-design) · [estudo-de-videos](../../../04_recursos/toolkits/estudo-de-videos)
- **Links:** [ux-pesquisa.md](../../../04_recursos/links/ux-pesquisa.md)
- **Vizinhos:** [Processo de design e brief](16-processo-e-brief.md) · [Benchmarking e repertório](62-benchmarking-e-repertorio.md) · [Decisão registrada e medição](64-decisao-registrada-e-medicao.md) · [Voz e tom](45-voz-e-tom.md) · [Identidade e assinatura visual](44-identidade-e-assinatura-visual.md) · [Experimentação](61-experimentacao.md) · [Carga cognitiva e decisão](24-carga-cognitiva-e-decisao.md) · [Fluxo e tarefa](26-fluxo-e-tarefa.md)
- **Quem aponta para cá:** [Processo de design e brief](16-processo-e-brief.md) · [Carga cognitiva e decisão](24-carga-cognitiva-e-decisao.md) · [Fluxo e tarefa](26-fluxo-e-tarefa.md) · [Identidade e assinatura visual](44-identidade-e-assinatura-visual.md) · [Voz e tom](45-voz-e-tom.md) · [Experimentação](61-experimentacao.md) · [Benchmarking e repertório](62-benchmarking-e-repertorio.md) · [Decisão registrada e medição](64-decisao-registrada-e-medicao.md)
<!-- ligacoes:fim -->
