---
id: processo-e-brief
titulo: "Processo de design e brief"
familia: processo
fontes:
  - "bc: 2.1–2.7 Design Process (define, research, develop concepts, implement; critique and iteration)"
  - "butterick: what is good typography (meaning of the text; utilitarian yardstick); how to work with a designer"
topicos: [28, 29, 33, 31]
docs: [18, 21, 24, 26, 28, 31, 33]
repos: [web-interface-guidelines, agent-skills, getlayers-ai-design-vault]
vm: [educlopez/smoothui, kokonut-labs/kokonutui, saadeghi/daisyui]
ferramentas: [capturar-telas.mjs, detectar-pilha.js]
toolkits: [direcao-de-design, geracao-de-imagens, estudo-de-videos, pesquisa-na-vm]
conceitos: [historia-e-direcao-estetica, hierarquia, ritmo-e-repeticao]
---

# 16 — Processo de design e brief

## Em uma frase
Design é resolver um problema de comunicação para um público: **definir**, **pesquisar**, **gerar conceitos**,
**implementar** e **criticar** em ciclos. O brief é o documento que torna esse processo transmissível — para pessoas
e para agentes.

## O que as apostilas dizem (palavras próprias)
- [LIDO: BCcampus cap. 2] Quatro passos: (1) **definir** o problema (objetivos de negócio, público, mensagem, prazo,
  orçamento); (2) **pesquisar** (concorrência, observação de comportamento, mercado, co-criação com usuários, revisão
  do que já existe); (3) **desenvolver conceitos** (brainstorm, metáforas e figuras de linguagem para gerar ideias; um
  bom conceito vira moldura para todas as decisões seguintes); (4) **implementar** aplicando princípios de composição.
  A **crítica** regular mantém o projeto no rumo; o número de iterações depende da habilidade de criticar.
- [LIDO: Butterick, "what is good typography?"] O critério é utilitário: bom é o que **reforça o sentido do texto**,
  não o que é bonito em abstrato. Quem entende o objetivo do texto acerta; quem não entende acerta por sorte.

## Como vira prática neste repositório
- **Brief de design como arquivo** (padrão `.ui-craft` do SmoothUI): propósito do produto, usuário principal,
  **princípios em ordem de desempate** ("se P5 brigar com P1, P1 vence"), métrica de sucesso, fora de escopo e direção
  visual com decisões datadas. Ao lado, a **espinha de tokens** (auditoria por camada: neutros, marca, semântica,
  espaço, raio, tipo, sombra, movimento, z-index) [LIDO: doc 33]. Modelo em PT-BR: `toolkits/direcao-de-design/`.
- **Direção estética explícita antes de codar** (skill `frontend-design`, que o Kokonut UI distribui): propósito, tom
  (escolher um extremo: minimalista, maximalista, editorial, brutalista…), restrições e "o que vai ser lembrado"
  [LIDO: doc 33]. Combina com a etapa 3 da apostila.
- **Pesquisa** = as rodadas deste repositório (sites de marca, vídeos de UX, repositórios) e as capturas no Drive.
- **Crítica** = checklist ([tópico 29](../../topicos/29-checklist-qa-final.md)), detector e revisão por conceito
  (skill de revisão em `toolkits/direcao-de-design/`).

## No repositório
- Receita completa: [tópico 28](../../topicos/28-receita-nova-landing-page.md); treino e métodos: [tópico 33](../../topicos/33-treinamento-links-referencias-e-metodos.md).
- Vídeos de pesquisa e teste de UX: docs 18, 21, 24, 26, 28, 31.
- Skills de agente já clonadas: `repos_ref/agent-skills`; direção de arte paga estudada: `repos_ref/getlayers-ai-design-vault`.

## Como medir
- O brief responde às 6 perguntas (propósito, usuário, princípios ordenados, métrica, fora de escopo, direção visual)?
- Cada decisão visual do PR cita um princípio do brief ou um conceito desta pasta?

## Treino
1. Escreva o brief de uma tela da área logada no modelo do toolkit, com 5 princípios ordenados e um exemplo de desempate.
2. Gere 3 conceitos visuais (com metáfora diferente cada) antes de escolher um; registre por que os outros caíram.

## Tensões e erros comuns
- Pular a definição e ir direto para "deixa bonito": o resultado é bonito e não reforça a mensagem.
- Brief que lista estilos ("moderno, clean") sem princípios ordenados: não ajuda a decidir conflitos.

## Onde aplicar (exemplo genérico: vitrine pública e área logada)
Brief da área logada em arquivo, com princípios ordenados (ex.: "dados corretos antes de bonitos"; "sem JS
obrigatório"), lido por qualquer agente antes de mexer na interface.
