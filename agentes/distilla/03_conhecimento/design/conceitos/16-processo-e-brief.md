---
id: processo-e-brief
titulo: "Processo de design e brief"
familia: processo
grupo: brief
pergunta: "qual problema, para quem, com que critério?"
estado: pronto
revisado: 2026-10-27
fontes:
  - "bc: 2.1–2.7 Design Process (define, research, develop concepts, implement; critique and iteration) — 2026-10-24"
  - "butterick: what is good typography (meaning of the text; utilitarian yardstick); how to work with a designer — 2026-10-24"
  - "doc 33 (brief .ui-craft do SmoothUI; skill frontend-design do Kokonut UI) — 2026-10-24"
  - "37signals (Basecamp), R. Singer, Shape Up, cap. 6 Write the Pitch, basecamp.com/shapeup/1.5-chapter-06 — 2026-10-27"
  - "GV, The Design Sprint (5 dias), gv.com/sprint — 2026-10-27"
medidas:
  - "o brief responde às 6 perguntas (propósito, usuário, princípios ordenados, métrica, fora de escopo, direção visual) | 04_recursos/toolkits/direcao-de-design/brief-de-design.md | seção Como medir"
  - "o pitch/brief tem os 5 ingredientes (problema, apetite, solução, buracos de coelho, fora de escopo) | leitura do brief | Shape Up cap. 6"
  - "apetite declarado em semanas antes da solução (2 semanas lote pequeno; 6 semanas projeto padrão) | leitura do brief | Shape Up cap. 6"
  - "cada decisão visual do PR cita um princípio do brief ou um conceito do índice | revisão do PR (skill revisao-de-design) | 04_recursos/toolkits/direcao-de-design"
topicos: [28, 29, 33, 31]
docs: [18, 21, 24, 26, 28, 31, 33]
repos: [web-interface-guidelines, agent-skills, getlayers-ai-design-vault]
vm: [educlopez/smoothui, kokonut-labs/kokonutui, saadeghi/daisyui]
ferramentas: [capturar-telas.mjs, detectar-pilha.js]
toolkits: [direcao-de-design, geracao-de-imagens, estudo-de-videos, pesquisa-na-vm]
conceitos: [historia-e-direcao-estetica, hierarquia, ritmo-e-repeticao, sistema-de-design, benchmarking-e-repertorio, decisao-registrada-e-medicao, experimentacao, pesquisa-e-teste-com-usuarios, voz-e-tom]
tensoes: []
---

# 16 — Processo de design e brief

## Em uma frase
Design é resolver um problema de comunicação para um público: **definir**, **pesquisar**, **gerar conceitos**,
**implementar** e **criticar** em ciclos. O brief é o documento que torna esse processo transmissível — para pessoas
e para agentes.

## Quando importa e quando não usar
- Importa no início de qualquer produto, tela ou campanha, ao receber o contexto de uma empresa, e sempre que duas
  decisões boas brigam (o brief desempata).
- Família `processo` (transversal) desde 2026-10-27: vale para todas as famílias. Os vizinhos de processo
  (benchmarking, pesquisa com usuários, decisão registrada) chegam na frente E (62–64).

## O que a evidência diz
- [LIDO 2026-10-24: BCcampus cap. 2] Quatro passos: (1) **definir** o problema (objetivos de negócio, público, mensagem, prazo,
  orçamento); (2) **pesquisar** (concorrência, observação de comportamento, mercado, co-criação com usuários, revisão
  do que já existe); (3) **desenvolver conceitos** (brainstorm, metáforas e figuras de linguagem para gerar ideias; um
  bom conceito vira moldura para todas as decisões seguintes); (4) **implementar** aplicando princípios de composição.
  A **crítica** regular mantém o projeto no rumo; o número de iterações depende da habilidade de criticar.
- [LIDO 2026-10-24: Butterick, "what is good typography?"] O critério é utilitário: bom é o que **reforça o sentido do texto**,
  não o que é bonito em abstrato. Quem entende o objetivo do texto acerta; quem não entende acerta por sorte.
- [LIDO 2026-10-24: doc 33] Brief como arquivo (`.ui-craft` do SmoothUI) e direção estética explícita antes de codar (skill
  `frontend-design`, que o Kokonut UI distribui).
- [LIDO 2026-10-27: Shape Up, cap. 6] O pitch da 37signals tem 5 ingredientes: **problema**, **apetite** (quanto tempo
  se quer gastar — não uma estimativa), **solução**, **buracos de coelho** (riscos já resolvidos no papel) e **fora de
  escopo** (no-gos). Problema e solução sempre juntos; o melhor problema é uma história concreta de por que o estado
  atual não funciona. Esboço de baixa fidelidade (breadboard, "fat marker") só nas partes que o leitor precisa ver;
  wireframe detalhado engessa quem desenha. Apetite nos exemplos: 6 semanas (projeto padrão) e 2 semanas (lote
  pequeno, dentro de um ciclo de 6).
- [LIDO 2026-10-27: GV, The Design Sprint] Sprint de 5 dias: segunda mapeia o problema e escolhe o alvo; terça esboça
  soluções concorrentes; quarta decide e faz o roteiro; quinta constrói um protótipo realista; sexta entrevista
  clientes com o protótipo. [NÃO CONFIRMADO 2026-10-27] "5 usuários no 5º dia" e o papel de "Decider" não estão na
  página (só no livro, não lido). [NÃO CONFIRMADO 2026-10-27] Design Sprint Kit do Google: a página não abriu como
  texto; o modelo de brief de sprint dele não foi lido.

## Regras de decisão
- Nenhuma tela começa sem brief com as 6 perguntas respondidas (propósito, usuário, princípios ordenados, métrica, fora de escopo, direção visual — brief `.ui-craft` do SmoothUI, doc 33).
- Princípios do brief em **ordem de desempate** ("se P5 brigar com P1, P1 vence"); lista de estilos sem ordem não vale.
- O brief tem os 5 ingredientes do pitch: problema (uma história concreta), apetite, solução, buracos de coelho e fora
  de escopo; faltou 1, o brief volta (Shape Up, cap. 6).
- O apetite vem antes da solução, em semanas: 2 semanas para ajuste pequeno, 6 semanas para projeto padrão; a solução
  cabe no apetite, não o contrário (Shape Up, cap. 6).
- Esboço no brief em baixa fidelidade (breadboard ou "fat marker"), com aviso de que o layout é livre; nada de
  maquete de alta fidelidade no brief (Shape Up, cap. 6).
- Gere ao menos 3 conceitos antes de escolher; registre por que os outros caíram [INFERÊNCIA 2026-10-24 a partir de
  BCcampus cap. 2, etapa 3].
- Decisão incerta e cara → ciclo de 5 dias até o teste com clientes reais no último dia (GV, The Design Sprint).
- Toda decisão visual cita um princípio do brief ou um conceito do índice; sem citação, é gosto.
- Crítica em ciclos curtos, com checklist ([tópico 29](../../topicos/29-checklist-qa-final.md)) e detector.

## Como vira interface
- **Brief de design como arquivo** (padrão `.ui-craft` do SmoothUI): propósito do produto, usuário principal,
  **princípios em ordem de desempate**, métrica de sucesso, fora de escopo e direção visual com decisões datadas. Ao
  lado, a **espinha de tokens** ([46](46-sistema-de-design.md)) [LIDO 2026-10-24: doc 33].
- **Direção estética explícita antes de codar**: propósito, tom (escolher um extremo: minimalista, maximalista,
  editorial, brutalista…), restrições e "o que vai ser lembrado" [LIDO 2026-10-24: doc 33]. Combina com a etapa 3 da apostila.
- **Pesquisa** = as rodadas deste repositório (sites de marca, vídeos de UX, repositórios) e as capturas no Drive.
- **Crítica** = checklist, detector e revisão por conceito (skill de revisão em `04_recursos/toolkits/direcao-de-design/`).

## Tokens e componentes
- Modelo em PT-BR: `04_recursos/toolkits/direcao-de-design/brief-de-design.md` e a skill `skills/revisao-de-design`.
- Peças do repositório e para quê: receita completa de landing ([tópico 28](../../topicos/28-receita-nova-landing-page.md));
  treino e métodos ([tópico 33](../../topicos/33-treinamento-links-referencias-e-metodos.md)); vídeos de pesquisa e
  teste de UX (docs 18, 21, 24, 26, 28, 31; só apontador, sem regra apoiada em exemplo visual; [SEM VISUAL 2026-10-28: não confirmado]); skills de agente clonadas (`05_terceiros/repos_ref/agent-skills`); direção de arte
  paga estudada (`05_terceiros/repos_ref/getlayers-ai-design-vault`); pesquisa e captura em lote (`04_recursos/toolkits/pesquisa-na-vm`,
  `04_recursos/ferramentas/capturar-telas.mjs`); estudo de vídeos (`04_recursos/toolkits/estudo-de-videos`); maquetes e imagens
  (`04_recursos/toolkits/geracao-de-imagens`).

## Piso técnico
- O brief declara o piso como princípio: acessível, rápido, sem JS obrigatório, CSP estrita — e ele vence estética
  em caso de conflito.

## Evidência de mercado
- [LIDO 2026-10-24: doc 33] **SmoothUI** publica o próprio brief no repositório (`.ui-craft`: propósito, princípios
  ordenados, tokens auditados); **Kokonut UI** distribui a skill `frontend-design`, que pede direção estética explícita
  antes do código.
- [LIDO 2026-10-27: Shape Up] **37signals (Basecamp)** publica o próprio processo: pitch com 5 ingredientes, apetite
  fixo e ciclos de 6 semanas — o brief vira contrato de escopo, não lista de desejos.
- [LIDO 2026-10-27: GV] **GV (Google Ventures)** publica o sprint de 5 dias usado com as empresas do portfólio: decide
  e testa com clientes em uma semana.
- **Lacuna:** nenhum site de marca medido neste repositório expõe o brief de uma tela; o benchmarking de processo
  (como as marcas decidem) fica para os conceitos 62–64 (frente E).

## Como medir
- O brief responde às 6 perguntas (propósito, usuário, princípios ordenados, métrica, fora de escopo, direção visual)?
- Tem os 5 ingredientes do pitch e o apetite em semanas, declarado antes da solução?
- Cada decisão visual do PR cita um princípio do brief ou um conceito desta pasta?

## Treino
1. Escreva o brief de uma tela de painel no modelo do toolkit, com 5 princípios ordenados e um exemplo de desempate.
2. Gere 3 conceitos visuais (com metáfora diferente cada) antes de escolher um; registre por que os outros caíram.

## Tensões e erros comuns
- Pular a definição e ir direto para "deixa bonito": o resultado é bonito e não reforça a mensagem.
- Brief que lista estilos ("moderno, clean") sem princípios ordenados: não ajuda a decidir conflitos.

## Onde aplicar
- **Qualquer produto:** brief em arquivo, com princípios ordenados (ex.: "dados corretos antes de bonitos"; "sem JS
  obrigatório"), lido por qualquer agente antes de mexer na interface.
- **Campanha e landing:** brief curto com métrica de conversão e fora de escopo explícito.

<!-- ligacoes:inicio (gerado por 04_recursos/ferramentas/gerar-mapa-de-design.mjs; não editar à mão) -->
## Ligações (gerado)

- **Tópicos:** [28](../../topicos/28-receita-nova-landing-page.md) · [29](../../topicos/29-checklist-qa-final.md) · [33](../../topicos/33-treinamento-links-referencias-e-metodos.md) · [31](../../topicos/31-padroes-ux-plataformas-colecionaveis-e-trading.md)
- **Docs:** [18](../../../02_estudos/05_videos-ux/18_videos_ux_estudados.md) · [21](../../../02_estudos/05_videos-ux/21_mais_videos_ux_estudados.md) · [24](../../../02_estudos/05_videos-ux/24_mais_videos_ux_estudados_r3.md) · [26](../../../02_estudos/05_videos-ux/26_rodada5_videos.md) · [28](../../../02_estudos/05_videos-ux/28_rodada6_videos.md) · [31](../../../02_estudos/05_videos-ux/31_rodada8_videos.md) · [33](../../../02_estudos/06_componentes-e-ferramentas/33_bibliotecas_componentes_cli_mcp.md)
- **Clones (`05_terceiros/repos_ref/`, fora do Git):** [web-interface-guidelines](https://github.com/vercel-labs/web-interface-guidelines) · [agent-skills](https://github.com/vercel-labs/agent-skills) · [getlayers-ai-design-vault](https://github.com/textura-agency/ai-design-vault)
- **Estudados na VM:** [educlopez/smoothui](https://github.com/educlopez/smoothui) · [kokonut-labs/kokonutui](https://github.com/kokonut-labs/kokonutui) · [saadeghi/daisyui](https://github.com/saadeghi/daisyui)
- **Ferramentas:** [capturar-telas.mjs](../../../04_recursos/ferramentas/capturar-telas.mjs) · [detectar-pilha.js](../../../04_recursos/ferramentas/detectar-pilha.js)
- **Toolkits:** [direcao-de-design](../../../04_recursos/toolkits/direcao-de-design) · [geracao-de-imagens](../../../04_recursos/toolkits/geracao-de-imagens) · [estudo-de-videos](../../../04_recursos/toolkits/estudo-de-videos) · [pesquisa-na-vm](../../../04_recursos/toolkits/pesquisa-na-vm)
- **Vizinhos:** [História e direção estética](17-historia-e-direcao-estetica.md) · [Hierarquia](14-hierarquia.md) · [Ritmo e repetição](12-ritmo-e-repeticao.md) · [Sistema de design: do brandbook aos tokens](46-sistema-de-design.md) · [Benchmarking e repertório](62-benchmarking-e-repertorio.md) · [Decisão registrada e medição](64-decisao-registrada-e-medicao.md) · [Experimentação](61-experimentacao.md) · [Pesquisa e teste com usuários](63-pesquisa-e-teste-com-usuarios.md) · [Voz e tom](45-voz-e-tom.md)
- **Quem aponta para cá:** [Ritmo e repetição](12-ritmo-e-repeticao.md) · [Hierarquia](14-hierarquia.md) · [História e direção estética](17-historia-e-direcao-estetica.md) · [Voz e tom](45-voz-e-tom.md) · [Sistema de design: do brandbook aos tokens](46-sistema-de-design.md) · [Experimentação](61-experimentacao.md) · [Benchmarking e repertório](62-benchmarking-e-repertorio.md) · [Pesquisa e teste com usuários](63-pesquisa-e-teste-com-usuarios.md) · [Decisão registrada e medição](64-decisao-registrada-e-medicao.md)
<!-- ligacoes:fim -->
